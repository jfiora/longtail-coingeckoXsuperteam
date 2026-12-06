import React, { useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { SealedCall } from '../types';
import {
  computeDirectionalPnlPct,
  formatAssetPrice,
  formatSignedPct,
} from '../utils/solana';

type ShareCardTheme = 'orange' | 'crimson' | 'edgar';
type ParodyMode = '8k' | 'saylor' | 'plan21';

interface ShareReceiptModalProps {
  call: SealedCall;
  walletConnected: boolean;
  onClose: () => void;
  onReCallAsset?: (assetId: string) => void;
}

const THEMES: {
  id: ShareCardTheme;
  label: string;
  swatch: string;
  bgStyle: string;
  borderHex: string;
  textPrimary: string;
  textMuted: string;
  hairlineClass: string;
  accentHex: string;
  brandBlockBg: string;
  brandBlockText: string;
  canvasBgStart: string;
  canvasBgMid: string;
  canvasBgEnd: string;
  canvasFlare: string;
  canvasText: string;
  canvasMuted: string;
  canvasHairline: string;
  isLight: boolean;
}[] = [
  {
    id: 'orange',
    label: 'Strategy₿',
    swatch: '#F7931A',
    bgStyle: 'linear-gradient(155deg, #12100E 0%, #09090B 56%, #1D0F04 100%)',
    borderHex: 'rgba(247, 147, 26, 0.42)',
    textPrimary: 'text-[#FFFFFF]',
    textMuted: 'text-white/58',
    hairlineClass: 'border-white/12',
    accentHex: '#F7931A',
    brandBlockBg: '#F7931A',
    brandBlockText: '#09090B',
    canvasBgStart: '#14110D',
    canvasBgMid: '#09090B',
    canvasBgEnd: '#1E1004',
    canvasFlare: 'rgba(247, 147, 26, 0.24)',
    canvasText: '#FFFFFF',
    canvasMuted: 'rgba(255, 255, 255, 0.58)',
    canvasHairline: 'rgba(255, 255, 255, 0.14)',
    isLight: false,
  },
  {
    id: 'crimson',
    label: 'Form 8-K',
    swatch: '#DC143C',
    bgStyle: 'linear-gradient(155deg, #7A0018 0%, #240108 55%, #0A0103 100%)',
    borderHex: 'rgba(255, 130, 152, 0.36)',
    textPrimary: 'text-[#FFF8F8]',
    textMuted: 'text-[#FFD5DF]/65',
    hairlineClass: 'border-white/14',
    accentHex: '#FF335C',
    brandBlockBg: '#FF335C',
    brandBlockText: '#FFFFFF',
    canvasBgStart: '#85001A',
    canvasBgMid: '#290109',
    canvasBgEnd: '#090103',
    canvasFlare: 'rgba(255, 51, 92, 0.28)',
    canvasText: '#FFF8F8',
    canvasMuted: 'rgba(255, 213, 223, 0.68)',
    canvasHairline: 'rgba(255, 255, 255, 0.16)',
    isLight: false,
  },
  {
    id: 'edgar',
    label: 'EDGAR Press',
    swatch: '#FAF7F4',
    bgStyle: 'linear-gradient(155deg, #FFFFFF 0%, #FAF7F4 62%, #F3ECE6 100%)',
    borderHex: 'rgba(20, 14, 15, 0.18)',
    textPrimary: 'text-[#110C0D]',
    textMuted: 'text-[#5C4E50]',
    hairlineClass: 'border-black/12',
    accentHex: '#D90429',
    brandBlockBg: '#F7931A',
    brandBlockText: '#FFFFFF',
    canvasBgStart: '#FFFFFF',
    canvasBgMid: '#FAF7F4',
    canvasBgEnd: '#F2EAE4',
    canvasFlare: 'rgba(247, 147, 26, 0.14)',
    canvasText: '#110C0D',
    canvasMuted: '#5C4E50',
    canvasHairline: 'rgba(17, 12, 13, 0.14)',
    isLight: true,
  },
];

const PARODY_MODES: { id: ParodyMode; label: string }[] = [
  { id: '8k', label: 'Form 8-K' },
  { id: 'saylor', label: 'Saylor Dispatch' },
  { id: 'plan21', label: '21/21 Plan' },
];

function buildMiniQrCells(seed: string): boolean[][] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const grid: boolean[][] = [];
  for (let r = 0; r < 7; r += 1) {
    const row: boolean[] = [];
    for (let c = 0; c < 7; c += 1) {
      const isCorner =
        (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
      if (isCorner) {
        row.push(true);
      } else {
        h = Math.imul(h ^ (r * 31 + c * 17), 16777619);
        row.push(Math.abs(h) % 10 > 4);
      }
    }
    grid.push(row);
  }
  return grid;
}

function buildTrajectoryPoints(
  entry: number,
  exit: number,
  seed: string
): number[] {
  const pts: number[] = [];
  let h = 1337;
  for (let i = 0; i < seed.length; i += 1) {
    h = (h * 31 + seed.charCodeAt(i)) % 997;
  }
  const delta = exit - entry;
  const steps = 16;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const wave =
      Math.sin(t * Math.PI * 2.5 + h) *
      (Math.abs(delta) * 0.22 + entry * 0.004) *
      Math.sin(t * Math.PI);
    pts.push(entry + delta * t + wave);
  }
  pts[0] = entry;
  pts[steps] = exit;
  return pts;
}

function buildFilingNumber(seed: string): string {
  let h = 4201;
  for (let i = 0; i < seed.length; i += 1) {
    h = (h * 33 + seed.charCodeAt(i)) % 8999;
  }
  return `MS-${1000 + h}`;
}

function getParodyDispatch(
  mode: ParodyMode,
  call: SealedCall,
  pnl: number,
  isMiss: boolean
): { headline: string; footnote: string } {
  if (mode === 'saylor') {
    if (isMiss) {
      return {
        headline: `"Volatility is vitality. Even when it humbles the treasury."`,
        footnote: `Item 8.01 — @${call.callerHandle} refuses to delete losing filings. History will study this discipline.`,
      };
    }
    return {
      headline: `"There is no second best. Volatility is a gift to the faithful."`,
      footnote: `Item 8.01 — @${call.callerHandle} sealed pure $${call.ticker} conviction on Solana. Zero edits permitted.`,
    };
  }

  if (mode === 'plan21') {
    if (isMiss) {
      return {
        headline: `"21/21 Conviction Plan absorbs drawdown. Issuance continues."`,
        footnote: `Treasury Desk Notice — Filed irrevocably on Solana. No edit button exists on this balance sheet.`,
      };
    }
    return {
      headline: `"21/21 Conviction Plan in effect. Acquired $${call.ticker} alpha at market."`,
      footnote: `Board of Conviction Resolution — Permanently notarized on Solana & audited by CoinGecko.`,
    };
  }

  // Default: Form 8-K deadpan corporate comedy tailored to outcome
  if (isMiss) {
    return {
      headline: `"Unrealized humility formally filed. We do not delete Form 8-Ks."`,
      footnote: `SEC-SOL Filing — @${call.callerHandle} took the L onchain like a sovereign treasury.`,
    };
  }
  if (call.outcome === 'OPEN') {
    return {
      headline: `"MacroStrategy has initiated a ${call.conviction}x ${call.side} position in $${call.ticker}."`,
      footnote: `Form 8-K Live Disclosure — Locked on Solana. Selling conviction is not in the charter.`,
    };
  }
  if (pnl >= 8) {
    return {
      headline: `"Acquired maximum conviction on $${call.ticker}. No second best."`,
      footnote: `Form 8-K Settlement — Audited by CoinGecko. Critics remain severely under-allocated.`,
    };
  }
  return {
    headline: `"Treasury thesis confirmed on $${call.ticker}. Zero deletes on record."`,
    footnote: `Form 8-K Settlement — Immutable Solana memo proof. Audited live by CoinGecko.`,
  };
}

export const ShareReceiptModal: React.FC<ShareReceiptModalProps> = ({
  call,
  walletConnected,
  onClose,
  onReCallAsset,
}) => {
  const [themeId, setThemeId] = useState<ShareCardTheme>('orange');
  const [parodyMode, setParodyMode] = useState<ParodyMode>('8k');
  const [copiedState, setCopiedState] = useState<'idle' | 'copied' | 'saved' | 'shared'>('idle');
  const cardRef = useRef<HTMLDivElement>(null);

  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const exitPrice = call.exitPrice ?? call.currentPrice;
  const pnl = computeDirectionalPnlPct(call.side, call.entryPrice, exitPrice);
  const isPositive = pnl >= 0;
  const isMiss = call.outcome === 'SEALED MISS';
  const convictionYieldPct = pnl * call.conviction;
  const filingCode = useMemo(() => buildFilingNumber(call.id + call.memoHash), [call.id, call.memoHash]);
  const dispatch = useMemo(
    () => getParodyDispatch(parodyMode, call, pnl, isMiss),
    [parodyMode, call, pnl, isMiss]
  );

  // Interactive 3D perspective tilt springs + live specular spotlight
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const smoothX = useSpring(mouseX, { stiffness: 230, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 230, damping: 24 });
  const rotateX = useTransform(smoothY, [0, 1], [9, -9]);
  const rotateY = useTransform(smoothX, [0, 1], [-9, 9]);
  const glarePctX = useTransform(smoothX, [0, 1], [0, 100]);
  const glarePctY = useTransform(smoothY, [0, 1], [0, 100]);
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glarePctX}% ${glarePctY}%, rgba(255,255,255,0.18), transparent 56%)`;

  const qrCells = useMemo(() => buildMiniQrCells(call.txSignature), [call.txSignature]);

  const { svgLinePath, svgAreaPath, endCoords, entryY } = useMemo(() => {
    const pts = buildTrajectoryPoints(call.entryPrice, exitPrice, call.id);
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const range = max - min || 1;
    const w = 316;
    const h = 76;
    const padX = 6;
    const padY = 11;
    const coords = pts.map((val, i) => {
      const x = padX + (i / (pts.length - 1)) * (w - padX * 2);
      const y = padY + (h - padY * 2) - ((val - min) / range) * (h - padY * 2);
      return { x, y };
    });
    const line = coords
      .map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
    const area = `${line} L${coords[coords.length - 1].x.toFixed(1)} ${h} L${coords[0].x.toFixed(1)} ${h} Z`;
    return {
      svgLinePath: line,
      svgAreaPath: area,
      endCoords: coords[coords.length - 1],
      entryY: coords[0].y,
    };
  }, [call.entryPrice, exitPrice, call.id]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(Math.max(0, Math.min(1, x)));
    mouseY.set(Math.max(0, Math.min(1, y)));
  };

  const handlePointerLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const buildXShareText = () =>
    `FORM 8-K · MacroStrategy Filing #${filingCode}\n\n$${call.ticker} ${call.side} (${call.horizon}) → ${formatSignedPct(
      pnl
    )} | Conviction Yield: ${formatSignedPct(convictionYieldPct)}\n${dispatch.headline}\n\nEntry ${formatAssetPrice(
      call.entryPrice
    )} → ${formatAssetPrice(exitPrice)} · Deletes: 0 · Solana Memo ${call.memoHash}\nAudited by CoinGecko · #MacroStrategy`;

  const xIntentHref = `https://x.com/intent/tweet?text=${encodeURIComponent(buildXShareText())}`;

  const renderCardToPngBlob = async (): Promise<Blob | null> => {
    const canvas = document.createElement('canvas');
    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // 1. Background Gradient
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, theme.canvasBgStart);
    grad.addColorStop(0.55, theme.canvasBgMid);
    grad.addColorStop(1, theme.canvasBgEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // 2. Explosive Radial Spotlight
    const glow = ctx.createRadialGradient(W * 0.78, H * 0.2, 40, W * 0.78, H * 0.2, 560);
    glow.addColorStop(0, theme.canvasFlare);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 3. Outer Institutional Hairline Frame
    ctx.strokeStyle = theme.accentHex;
    ctx.globalAlpha = theme.isLight ? 0.28 : 0.45;
    ctx.lineWidth = 3;
    ctx.strokeRect(44, 44, W - 88, H - 88);
    ctx.globalAlpha = 1;

    // 4. Masthead: MacroStrategy [M] + Form 8-K
    ctx.fillStyle = theme.canvasText;
    ctx.font = '700 54px "Space Grotesk", sans-serif';
    ctx.fillText('MacroStrategy', 88, 134);

    // Square M Block Logo (Strategy₿ parody mark)
    const brandWidth = ctx.measureText('MacroStrategy').width;
    ctx.fillStyle = theme.brandBlockBg;
    ctx.fillRect(88 + brandWidth + 14, 92, 40, 40);
    ctx.fillStyle = theme.brandBlockText;
    ctx.font = '700 26px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('M', 88 + brandWidth + 34, 121);
    ctx.textAlign = 'left';

    ctx.fillStyle = theme.canvasMuted;
    ctx.font = '700 22px "Space Mono", monospace';
    ctx.fillText(`FORM 8-K · ONCHAIN FILING #${filingCode}`, 88, 178);

    // Verdict Stamp
    ctx.save();
    ctx.translate(W - 210, 140);
    ctx.rotate(-0.07);
    const stampColor = isMiss ? '#FF5266' : theme.accentHex;
    ctx.strokeStyle = stampColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(-124, -34, 248, 68);
    ctx.fillStyle = stampColor;
    ctx.font = '700 24px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(call.outcome === 'OPEN' ? 'ACTIVE 8-K' : call.outcome, 0, 9);
    ctx.restore();
    ctx.textAlign = 'left';

    // Top Hairline
    ctx.strokeStyle = theme.canvasHairline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(88, 218);
    ctx.lineTo(W - 88, 218);
    ctx.stroke();

    // 5. Monumental Ticker + Direction + Giant PnL
    ctx.fillStyle = theme.canvasText;
    ctx.font = '700 84px "Space Grotesk", sans-serif';
    ctx.fillText(`$${call.ticker}`, 88, 326);

    ctx.fillStyle = theme.accentHex;
    ctx.font = '700 28px "Space Mono", monospace';
    ctx.fillText(
      `${call.side} · ${call.horizon} · ${call.conviction}X CONVICTION · GRADE ${call.safetyGrade}`,
      88,
      376
    );

    const pnlHex = isPositive
      ? theme.isLight
        ? '#15803D'
        : '#5DF2A2'
      : theme.isLight
      ? '#C8062B'
      : '#FF6B81';

    ctx.fillStyle = pnlHex;
    ctx.font = '700 154px "Space Mono", monospace';
    ctx.fillText(formatSignedPct(pnl), 84, 558);

    // 6. Deadpan MacroStrategy Parody Quote
    ctx.fillStyle = theme.canvasText;
    ctx.font = '600 32px "Space Grotesk", sans-serif';
    const words = dispatch.headline.split(' ');
    let line1 = '';
    let line2 = '';
    for (const word of words) {
      const candidate = line1 ? `${line1} ${word}` : word;
      if (ctx.measureText(candidate).width < W - 180) {
        line1 = candidate;
      } else {
        line2 = line2 ? `${line2} ${word}` : word;
      }
    }
    ctx.fillText(line1, 88, 636);
    if (line2) ctx.fillText(line2, 88, 678);

    // 7. Full-Bleed Trajectory Curve
    const pts = buildTrajectoryPoints(call.entryPrice, exitPrice, call.id);
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const range = max - min || 1;
    const chartX = 88;
    const chartY = 720;
    const chartW = W - 176;
    const chartH = 190;

    // Dotted Entry Baseline
    const startPy = chartY + chartH - ((pts[0] - min) / range) * chartH;
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = theme.canvasHairline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(chartX, startPy);
    ctx.lineTo(chartX + chartW, startPy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Area + Line
    ctx.beginPath();
    pts.forEach((v, idx) => {
      const px = chartX + (idx / (pts.length - 1)) * chartW;
      const py = chartY + chartH - ((v - min) / range) * chartH;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = pnlHex;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    const lastPy = chartY + chartH - ((pts[pts.length - 1] - min) / range) * chartH;
    ctx.fillStyle = pnlHex;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.arc(chartX + chartW, lastPy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(chartX + chartW, lastPy, 10, 0, Math.PI * 2);
    ctx.fill();

    // 8. 4-Column Institutional Ledger Strip
    ctx.strokeStyle = theme.canvasHairline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(88, 960);
    ctx.lineTo(W - 88, 960);
    ctx.moveTo(88, 1106);
    ctx.lineTo(W - 88, 1106);
    ctx.stroke();

    const cols = [
      { label: 'ENTRY', val: formatAssetPrice(call.entryPrice), color: theme.canvasText },
      {
        label: call.outcome === 'OPEN' ? 'LIVE MARK' : 'EXIT',
        val: formatAssetPrice(exitPrice),
        color: theme.canvasText,
      },
      {
        label: 'CONVICTION YIELD',
        val: formatSignedPct(convictionYieldPct),
        color: pnlHex,
      },
      { label: 'DELETES', val: '0', color: theme.accentHex },
    ];
    const colW = (W - 176) / 4;
    cols.forEach((col, i) => {
      const cx = 88 + i * colW;
      ctx.fillStyle = theme.canvasMuted;
      ctx.font = '700 20px "Space Mono", monospace';
      ctx.fillText(col.label, cx, 1012);
      ctx.fillStyle = col.color;
      ctx.font = '700 34px "Space Mono", monospace';
      ctx.fillText(col.val, cx, 1068);
    });

    // 9. Footer Proof + Crisp QR
    ctx.fillStyle = theme.canvasText;
    ctx.font = '700 24px "Space Mono", monospace';
    ctx.fillText(`@${call.callerHandle} · SOLANA MEMO ${call.memoHash}`, 88, 1178);

    ctx.fillStyle = theme.canvasMuted;
    ctx.font = '400 21px "Space Mono", monospace';
    ctx.fillText(`AUDITED BY COINGECKO · ZERO EDITS · ${call.resolvedAtLabel || call.createdAtLabel}`, 88, 1222);
    ctx.fillText(`MACROSTRATEGY TREASURY · #MACROSTRATEGY`, 88, 1262);

    const qrSize = 112;
    const qrX = W - 88 - qrSize;
    const qrY = 1146;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);
    const cell = qrSize / 7;
    ctx.fillStyle = '#09090B';
    qrCells.forEach((row, r) => {
      row.forEach((filled, c) => {
        if (filled) {
          ctx.fillRect(qrX + c * cell, qrY + r * cell, cell - 2, cell - 2);
        }
      });
    });

    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
  };

  const handleDownloadPng = async () => {
    const blob = await renderCardToPngBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `macrostrategy-${call.ticker.toLowerCase()}-${filingCode.toLowerCase()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setCopiedState('saved');
    setTimeout(() => setCopiedState('idle'), 2200);
  };

  const handleNativeShare = async () => {
    const text = buildXShareText();
    try {
      if (navigator.share) {
        const blob = await renderCardToPngBlob();
        const file = blob
          ? new File([blob], `macrostrategy-${call.ticker.toLowerCase()}.png`, {
              type: 'image/png',
            })
          : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `MacroStrategy Form 8-K: $${call.ticker} ${formatSignedPct(pnl)}`,
            text,
            files: [file],
          });
        } else {
          await navigator.share({
            title: `MacroStrategy Form 8-K: $${call.ticker} ${formatSignedPct(pnl)}`,
            text,
          });
        }
        setCopiedState('shared');
        setTimeout(() => setCopiedState('idle'), 2200);
        return;
      }
    } catch {
      // Fallback to clipboard copy
    }
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedState('copied');
    setTimeout(() => setCopiedState('idle'), 2200);
  };

  const handleCopyText = () => {
    navigator.clipboard?.writeText(buildXShareText()).catch(() => {});
    setCopiedState('copied');
    setTimeout(() => setCopiedState('idle'), 2000);
  };

  const pnlColorClass = isPositive
    ? theme.isLight
      ? 'text-[#15803D]'
      : 'text-[#5DF2A2]'
    : theme.isLight
    ? 'text-[#C8062B]'
    : 'text-[#FF6B81]';

  const strokeColor = isPositive
    ? theme.isLight
      ? '#15803D'
      : '#5DF2A2'
    : theme.isLight
    ? '#C8062B'
    : '#FF6B81';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Share MacroStrategy Form 8-K Card"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-xl p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0, y: 34, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[408px] flex flex-col gap-3 my-auto"
      >
        {/* Top Controls: Collector Edition Selector + Close */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-white/8 backdrop-blur-xl rounded-full p-1 border border-white/14">
            {THEMES.map((t) => {
              const active = themeId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeId(t.id)}
                  className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-full font-mono text-[10.5px] font-bold tracking-tight transition-colors cursor-pointer ${
                    active ? 'text-[#09090B]' : 'text-white/70 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="macroShareThemePill"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white -z-10"
                    />
                  )}
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/25 shrink-0"
                    style={{ backgroundColor: t.swatch }}
                  />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={onClose}
            aria-label="Close share card"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/18 border border-white/14 text-white flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </motion.button>
        </div>

        {/* Parody Filing Tone Selector */}
        <div className="flex items-center justify-center gap-4 px-1">
          {PARODY_MODES.map((m) => {
            const active = parodyMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setParodyMode(m.id)}
                className={`pb-1 font-mono text-[10.5px] font-bold tracking-[0.14em] uppercase border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#F7931A] text-white'
                    : 'border-transparent text-white/45 hover:text-white/80'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* 3D INTERACTIVE MACROSTRATEGY FORM 8-K SHARE CARD */}
        <div style={{ perspective: 1100 }}>
          <motion.article
            ref={cardRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{
              rotateX,
              rotateY,
              background: theme.bgStyle,
              borderColor: theme.borderHex,
              transformStyle: 'preserve-3d',
            }}
            className="relative overflow-hidden rounded-[26px] border p-5 sm:p-6 shadow-[0_34px_90px_rgba(0,0,0,0.68)] flex flex-col gap-4 select-none"
          >
            {/* Dynamic Interactive Specular Glare */}
            <motion.div
              aria-hidden="true"
              style={{ background: glareBg }}
              className="pointer-events-none absolute inset-0 z-10 mix-blend-overlay"
            />

            {/* Explosive Corner Treasury Flare */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full blur-3xl"
              style={{ backgroundColor: theme.canvasFlare }}
            />

            {/* 1. INSTITUTIONAL MASTHEAD + FORM 8-K STAMP */}
            <header className={`relative z-10 flex items-start justify-between gap-2 pb-3.5 border-b ${theme.hairlineClass}`}>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`font-headline text-[21px] leading-none font-bold tracking-[-0.03em] ${theme.textPrimary}`}
                  >
                    MacroStrategy
                  </span>
                  <span
                    className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-[4px] font-mono text-[10px] font-bold leading-none shrink-0"
                    style={{
                      backgroundColor: theme.brandBlockBg,
                      color: theme.brandBlockText,
                    }}
                  >
                    M
                  </span>
                </div>
                <p className={`font-mono text-[9.5px] tracking-[0.14em] uppercase mt-1 ${theme.textMuted}`}>
                  FORM 8-K · FILING #{filingCode}
                </p>
              </div>

              <motion.div
                key={`${call.id}-${themeId}-${parodyMode}`}
                initial={{ scale: 1.7, opacity: 0, rotate: -14 }}
                animate={{ scale: 1, opacity: 1, rotate: -4 }}
                transition={{ type: 'spring', stiffness: 330, damping: 18, delay: 0.08 }}
                className="shrink-0 px-2.5 py-1 rounded-[4px] border-2 font-mono text-[9.5px] font-bold tracking-[0.16em] uppercase"
                style={{
                  borderColor: isMiss ? '#FF5266' : theme.accentHex,
                  color: isMiss ? '#FF5266' : theme.accentHex,
                }}
              >
                {call.outcome === 'OPEN' ? 'ACTIVE 8-K' : call.outcome}
              </motion.div>
            </header>

            {/* 2. MONUMENTAL TICKER + LUMINOUS PNL */}
            <div className="relative z-10 flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-2">
                <h2
                  className={`font-headline text-[34px] leading-none font-bold tracking-[-0.04em] ${theme.textPrimary}`}
                >
                  ${call.ticker}
                </h2>
                <span
                  className="font-mono text-[10.5px] font-bold tracking-[0.14em] uppercase"
                  style={{ color: theme.accentHex }}
                >
                  {call.side} · {call.horizon} · {call.conviction}X
                </span>
              </div>

              <motion.p
                key={`pnl-${themeId}`}
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className={`font-mono text-[54px] leading-[0.95] font-bold tracking-[-0.04em] tabular-nums mt-1 ${pnlColorClass}`}
              >
                {formatSignedPct(pnl)}
              </motion.p>

              {/* Deadpan MicroStrategy Parody Headline */}
              <p
                className={`font-headline text-[14.5px] leading-[1.3] font-semibold tracking-[-0.01em] mt-2 ${theme.textPrimary}`}
              >
                {dispatch.headline}
              </p>
            </div>

            {/* 3. FULL-BLEED TRAJECTORY WAVE (NO BOX CLUTTER) */}
            <div className="relative z-10 -mx-5 sm:-mx-6 h-[76px]">
              <svg
                viewBox="0 0 316 76"
                preserveAspectRatio="none"
                className="w-full h-full overflow-visible"
              >
                <defs>
                  <linearGradient id={`macroGrad-${themeId}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={strokeColor} stopOpacity="0.3" />
                    <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <line
                  x1="0"
                  y1={entryY}
                  x2="316"
                  y2={entryY}
                  stroke={theme.isLight ? '#110C0D' : '#FFFFFF'}
                  strokeOpacity="0.16"
                  strokeWidth="1"
                  strokeDasharray="4 5"
                />
                <path d={svgAreaPath} fill={`url(#macroGrad-${themeId})`} />
                <motion.path
                  key={`line-${themeId}-${call.id}`}
                  d={svgLinePath}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                />
                <circle cx={endCoords.x} cy={endCoords.y} r="9" fill={strokeColor} opacity="0.28" />
                <circle cx={endCoords.x} cy={endCoords.y} r="4.2" fill={strokeColor} />
              </svg>
            </div>

            {/* 4. HAIRLINE 4-COLUMN TREASURY LEDGER */}
            <div
              className={`relative z-10 grid grid-cols-4 border-y ${theme.hairlineClass} py-3 gap-2`}
            >
              <div>
                <p className={`font-mono text-[8.5px] tracking-[0.12em] uppercase ${theme.textMuted}`}>
                  ENTRY
                </p>
                <p className={`font-mono text-[12px] font-bold tabular-nums mt-0.5 truncate ${theme.textPrimary}`}>
                  {formatAssetPrice(call.entryPrice)}
                </p>
              </div>
              <div>
                <p className={`font-mono text-[8.5px] tracking-[0.12em] uppercase ${theme.textMuted}`}>
                  {call.outcome === 'OPEN' ? 'MARK' : 'EXIT'}
                </p>
                <p className={`font-mono text-[12px] font-bold tabular-nums mt-0.5 truncate ${theme.textPrimary}`}>
                  {formatAssetPrice(exitPrice)}
                </p>
              </div>
              <div>
                <p className={`font-mono text-[8.5px] tracking-[0.12em] uppercase ${theme.textMuted}`}>
                  YIELD
                </p>
                <p className={`font-mono text-[12px] font-bold tabular-nums mt-0.5 truncate ${pnlColorClass}`}>
                  {formatSignedPct(convictionYieldPct)}
                </p>
              </div>
              <div className="text-right">
                <p className={`font-mono text-[8.5px] tracking-[0.12em] uppercase ${theme.textMuted}`}>
                  DELETES
                </p>
                <p
                  className="font-mono text-[12px] font-bold tabular-nums mt-0.5"
                  style={{ color: theme.accentHex }}
                >
                  0
                </p>
              </div>
            </div>

            {/* 5. CORPORATE FOOTNOTE + ONCHAIN SOLANA STUB + QR */}
            <footer className="relative z-10 flex items-end justify-between gap-3">
              <div className="min-w-0 flex flex-col gap-1">
                <p className={`font-body text-[11px] leading-snug ${theme.textMuted}`}>
                  {dispatch.footnote}
                </p>
                <div className="flex items-center gap-1.5 pt-0.5">
                  <span
                    className="material-symbols-outlined text-[13px]"
                    style={{ color: theme.accentHex }}
                    aria-hidden="true"
                  >
                    verified
                  </span>
                  <span className={`font-mono text-[9.5px] font-bold truncate ${theme.textPrimary}`}>
                    @{call.callerHandle} · {walletConnected ? 'PHANTOM' : 'SOLANA'} · {call.memoHash}
                  </span>
                </div>
                <p className={`font-mono text-[8.5px] tracking-[0.1em] uppercase ${theme.textMuted}`}>
                  AUDITED BY COINGECKO · GRADE {call.safetyGrade} · {call.resolvedAtLabel || call.createdAtLabel}
                </p>
              </div>

              <div
                aria-label="Onchain verification QR"
                className="shrink-0 p-1.5 rounded-lg bg-white shadow-sm border border-black/10"
              >
                <div className="grid grid-cols-7 gap-[1.5px] w-11 h-11">
                  {qrCells.flatMap((row, r) =>
                    row.map((filled, c) => (
                      <span
                        key={`${r}-${c}`}
                        className={filled ? 'bg-[#09090B] rounded-[1px]' : 'bg-transparent'}
                      />
                    ))
                  )}
                </div>
              </div>
            </footer>
          </motion.article>
        </div>

        {/* BUILT-FOR-X SHARE ACTIONS */}
        <div className="grid grid-cols-5 gap-2">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleDownloadPng}
            className="col-span-2 h-12 rounded-2xl bg-white/10 hover:bg-white/16 border border-white/16 text-white font-mono text-[11.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px] text-[#F7931A]" aria-hidden="true">
              download
            </span>
            <span>{copiedState === 'saved' ? 'Saved PNG ✓' : 'Save X PNG'}</span>
          </motion.button>

          <motion.a
            whileTap={{ scale: 0.96 }}
            href={xIntentHref}
            target="_blank"
            rel="noopener noreferrer"
            className="col-span-3 h-12 rounded-2xl bg-white text-[#09090B] font-headline text-[14px] font-bold shadow-[0_14px_34px_rgba(247,147,26,0.28)] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="font-mono text-[15px] font-bold leading-none">𝕏</span>
            <span>Post Filing on X</span>
          </motion.a>
        </div>

        {/* Secondary Native Share / Copy / Re-call */}
        <div className="flex items-center justify-center gap-5 pt-0.5">
          <button
            type="button"
            onClick={handleNativeShare}
            className="font-mono text-[11px] text-white/75 hover:text-white underline decoration-dotted cursor-pointer"
          >
            {copiedState === 'shared' ? 'Shared ✓' : 'Share Image'}
          </button>
          <button
            type="button"
            onClick={handleCopyText}
            className="font-mono text-[11px] text-white/75 hover:text-white underline decoration-dotted cursor-pointer"
          >
            {copiedState === 'copied' ? 'Copied Filing ✓' : 'Copy X Text'}
          </button>
          {onReCallAsset && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onReCallAsset(call.assetId);
              }}
              className="font-mono text-[11px] text-[#F7931A] hover:text-white underline decoration-dotted cursor-pointer"
            >
              File New ${call.ticker} →
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
