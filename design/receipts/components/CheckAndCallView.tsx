import React, { useRef, useState } from 'react';
import {
  Asset,
  CallHorizon,
  CallSide,
  ConvictionLevel,
  SealedCall,
  Timeframe,
} from '../types';
import {
  buildChartSvgPath,
  computeAtrDeadbandText,
  formatAssetPrice,
} from '../utils/solana';
import { SealyMascot } from './SealyMascot';

interface CheckAndCallViewProps {
  asset: Asset;
  devnetSol: number;
  onBack: () => void;
  onRequestAirdrop: () => void;
  onSignCall: (params: {
    asset: Asset;
    side: CallSide;
    horizon: CallHorizon;
    conviction: ConvictionLevel;
  }) => SealedCall | null;
  onGoToCalls: () => void;
}

const TIMEFRAMES: Timeframe[] = ['5m', '15m', '1h', '4h', '1d'];
const HORIZONS: CallHorizon[] = ['15m', '1h', '4h', '24h'];
const CONVICTIONS: ConvictionLevel[] = [1, 2, 3];

export const CheckAndCallView: React.FC<CheckAndCallViewProps> = ({
  asset,
  devnetSol,
  onBack,
  onRequestAirdrop,
  onSignCall,
  onGoToCalls,
}) => {
  const [tf, setTf] = useState<Timeframe>('15m');
  const [proMode, setProMode] = useState(false);
  const [showSafetyDetail, setShowSafetyDetail] = useState(false);

  const [selectedSide, setSelectedSide] = useState<CallSide>('BULL');
  const [selectedHorizon, setSelectedHorizon] = useState<CallHorizon>('1h');
  const [conviction, setConviction] = useState<ConvictionLevel>(1);

  const [sealedReceipt, setSealedReceipt] = useState<SealedCall | null>(null);
  const [balanceError, setBalanceError] = useState(false);

  // Swipe gesture state for direction pad
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const [dragHint, setDragHint] = useState<string | null>(null);

  const signal = asset.engineByTf[tf];
  const { path, lastX, lastY } = buildChartSvgPath(signal.chartPoints);

  const gradeBadgeStyle =
    asset.safety.grade === 'A' || asset.safety.grade === 'B'
      ? 'bg-success-container text-on-success-container'
      : asset.safety.grade === 'C'
      ? 'bg-warning-container text-on-warning-container'
      : 'bg-light-error-container text-light-on-error-container';

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (dy < -24) setDragHint('Swiping Up → BULL');
    else if (dy > 24) setDragHint('Swiping Down → BEAR');
    else if (Math.abs(dx) > 24) setDragHint('Swipe Horizontal → RANGE');
    else setDragHint(null);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (dy < -26) {
      setSelectedSide('BULL');
    } else if (dy > 26) {
      setSelectedSide('BEAR');
    } else if (Math.abs(dx) > 32) {
      setSelectedSide('RANGE');
    }
    dragStartRef.current = null;
    setDragHint(null);
  };

  const handleSign = () => {
    if (devnetSol < 0.01) {
      setBalanceError(true);
      return;
    }
    setBalanceError(false);
    const created = onSignCall({
      asset,
      side: selectedSide,
      horizon: selectedHorizon,
      conviction,
    });
    if (created) {
      setSealedReceipt(created);
    }
  };

  const formatLiquidity = (usd: number) => {
    if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(2)}M`;
    if (usd >= 1_000) return `$${Math.round(usd / 1_000)}k`;
    return `$${usd}`;
  };

  return (
    <div className="flex flex-col pb-6">
      {/* Contextual Detail Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/75 backdrop-blur-2xl border-b border-light-outline-variant/50 px-4 py-3 flex items-center justify-between gap-2 lg:rounded-t-xl">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Live Tape"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/80 border border-light-outline-variant/60 text-light-on-surface active:scale-[0.95] transition-transform shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="font-headline text-title-lg text-light-on-surface truncate">
                ${asset.ticker}
              </h1>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full font-label text-label-sm ${gradeBadgeStyle}`}
              >
                Safety {asset.safety.grade}
              </span>
            </div>
            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {formatAssetPrice(asset.price)} · {asset.changePct >= 0 ? '+' : ''}
              {asset.changePct.toFixed(2)}%
            </p>
          </div>
        </div>

        <a
          href={`https://jup.ag/swap/SOL-${asset.mint}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-lowest/85 border border-light-outline-variant/60 text-light-on-surface shadow-sm active:scale-[0.97] transition-transform shrink-0"
        >
          <span className="font-label text-label-sm">Jupiter</span>
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            open_in_new
          </span>
        </a>
      </header>

      <div className="relative z-10 px-4 pt-4 flex flex-col gap-4">
        {/* Layer 1: 3-Second Visual Safety Check */}
        <section aria-label="3-second safety check" className="flex flex-col gap-2">
          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => setShowSafetyDetail((v) => !v)}
              className="rounded-md bg-light-surface-container-lowest/80 backdrop-blur-xl border border-light-outline-variant/60 p-2 flex flex-col items-center text-center gap-1 shadow-sm cursor-pointer"
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  asset.safety.mintRevoked ? 'text-success' : 'text-light-error'
                }`}
                aria-hidden="true"
              >
                {asset.safety.mintRevoked ? 'verified_user' : 'warning'}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface">
                {asset.safety.mintRevoked ? 'Mint ✓' : 'Mint ⚠'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowSafetyDetail((v) => !v)}
              className="rounded-md bg-light-surface-container-lowest/80 backdrop-blur-xl border border-light-outline-variant/60 p-2 flex flex-col items-center text-center gap-1 shadow-sm cursor-pointer"
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  asset.safety.freezeRevoked ? 'text-success' : 'text-light-error'
                }`}
                aria-hidden="true"
              >
                {asset.safety.freezeRevoked ? 'ac_unit' : 'lock_open'}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface">
                {asset.safety.freezeRevoked ? 'Frz ✓' : 'Frz ⚠'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowSafetyDetail((v) => !v)}
              className="rounded-md bg-light-surface-container-lowest/80 backdrop-blur-xl border border-light-outline-variant/60 p-2 flex flex-col items-center text-center gap-1 shadow-sm cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-[18px] text-light-primary"
                aria-hidden="true"
              >
                pie_chart
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {asset.safety.top10Percent !== null ? `${asset.safety.top10Percent}%` : '—'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowSafetyDetail((v) => !v)}
              className="rounded-md bg-light-surface-container-lowest/80 backdrop-blur-xl border border-light-outline-variant/60 p-2 flex flex-col items-center text-center gap-1 shadow-sm cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-[18px] text-light-tertiary"
                aria-hidden="true"
              >
                water_drop
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {formatLiquidity(asset.safety.liquidityUsd)}
              </span>
            </button>
          </div>

          {asset.safety.grade === 'F' && (
            <div className="rounded-md bg-light-error-container border border-light-error/30 px-3 py-2 flex items-center gap-2 text-light-on-error-container">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                report
              </span>
              <span className="font-label text-label-sm">
                Calling a likely rug — your immutable record will show Grade F.
              </span>
            </div>
          )}

          {showSafetyDetail && (
            <div className="rounded-md bg-light-surface-container-low/85 border border-light-outline-variant/50 p-3 text-body-sm flex flex-col gap-1">
              <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface">
                <span>Pool Age: {asset.safety.poolAgeLabel}</span>
                <span>Buy Pressure: {asset.safety.buyPressurePct}%</span>
              </div>
              <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface-variant">
                <span>Pool Dispersion: {asset.safety.poolDispersionPct}%</span>
                <span>Mint: {asset.mint.slice(0, 6)}...{asset.mint.slice(-4)}</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant pt-1">
                {asset.safety.summaryNote}
              </p>
            </div>
          )}
        </section>

        {/* Layer 2: Read — Engine Verdict + SMC Chart */}
        <section aria-label="Engine verdict and chart">
          <article className="rounded-lg bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/60 p-4 shadow-[0_8px_32px_rgba(147,0,25,0.06)] flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-headline text-title-md text-light-on-surface">
                    Engine · {tf}
                  </h2>
                  {asset.rwaSpreadLabel && (
                    <span className="font-mono text-mono-sm text-light-tertiary truncate">
                      {asset.rwaSpreadLabel}
                    </span>
                  )}
                </div>
                <p className="font-body text-body-sm text-light-primary text-balance">
                  {signal.summarySimple}
                </p>
              </div>
              <div className="inline-flex p-0.5 rounded-full bg-light-surface-container border border-light-outline-variant/50 shrink-0">
                <button
                  type="button"
                  onClick={() => setProMode(false)}
                  className={`px-2.5 py-0.5 rounded-full font-label text-label-sm cursor-pointer ${
                    !proMode
                      ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  Simple
                </button>
                <button
                  type="button"
                  onClick={() => setProMode(true)}
                  className={`px-2.5 py-0.5 rounded-full font-label text-label-sm cursor-pointer ${
                    proMode
                      ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  Pro
                </button>
              </div>
            </header>

            {/* Timeframe Selector */}
            <div className="flex items-center gap-1.5">
              {TIMEFRAMES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTf(item)}
                  className={`px-2.5 py-1 rounded-full font-mono text-mono-sm cursor-pointer transition-colors ${
                    tf === item
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            {/* Clean Glass Chart with SMC FVG & Sweep Marks + Pulsing Radar Dot */}
            <div className="relative rounded-md bg-light-surface-container-low/65 border border-light-outline-variant/40 p-3">
              <svg
                viewBox="0 0 320 110"
                className="w-full h-28 overflow-visible"
                role="img"
                aria-label="Price chart with SMC Fair Value Gap and Sweep marks"
              >
                <rect
                  x={signal.fvgBox.x}
                  y={signal.fvgBox.y}
                  width={signal.fvgBox.width}
                  height={signal.fvgBox.height}
                  rx="4"
                  fill="#FFDAD8"
                  fillOpacity="0.65"
                  stroke="#B81D2B"
                  strokeOpacity="0.35"
                  strokeDasharray="3 3"
                />
                <text
                  x={signal.fvgBox.x + 6}
                  y={signal.fvgBox.y + 13}
                  fill="#930019"
                  fontSize="9"
                  fontFamily="Space Mono, monospace"
                  fontWeight="700"
                >
                  FVG
                </text>
                <line
                  x1="16"
                  y1={signal.sweepLineY}
                  x2="300"
                  y2={signal.sweepLineY}
                  stroke="#930019"
                  strokeOpacity="0.4"
                  strokeDasharray="4 4"
                />
                <text
                  x="20"
                  y={Math.max(11, signal.sweepLineY - 5)}
                  fill="#930019"
                  fontSize="9"
                  fontFamily="Space Mono, monospace"
                >
                  {signal.sweepLabel}
                </text>
                <path
                  key={`${asset.id}-${tf}`}
                  d={path}
                  fill="none"
                  stroke="#930019"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-chart"
                />
                <circle
                  cx={lastX}
                  cy={lastY}
                  r="8"
                  fill="#B81D2B"
                  fillOpacity="0.25"
                  style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                  className="animate-pulse-ring"
                />
                <circle cx={lastX} cy={lastY} r="4" fill="#B81D2B" />
              </svg>
              <div className="flex items-center justify-between pt-1.5 border-t border-light-outline-variant/30">
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Engine {signal.accuracyPct}% right on {tf} (N={signal.sampleN})
                </span>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  BOS {signal.bosDeltaPct}
                </span>
              </div>
            </div>

            {/* Pro Breakdown */}
            {proMode && (
              <div className="rounded-sm bg-light-surface-container-low/80 p-3 flex flex-col gap-1 border border-light-outline-variant/40">
                <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface tabular-nums">
                  <span>Sweep: {signal.sweepPrice}</span>
                  <span>MSS: {signal.mssPrice}</span>
                </div>
                <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  <span>Zone: {signal.zoneLabel}</span>
                  <span>FVG: {signal.fvgRange}</span>
                </div>
                <p className="font-mono text-mono-sm text-light-primary">
                  Wyckoff: {signal.wyckoffPhase}
                </p>
              </div>
            )}
          </article>
        </section>

        {/* Layer 3: Call — Swipe / Tap Bull / Bear / Range & Sign with MWA */}
        <section aria-label="Make a sealed call">
          <article className="relative overflow-hidden rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-2xl border border-crimson/25 p-4 shadow-[0_12px_36px_rgba(147,0,25,0.10)] flex flex-col gap-3.5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-24 bg-light-surface-bright/50 blur-md animate-sheen z-0"
            />

            <header className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SealyMascot variant="stamp" size="md" />
                <div>
                  <h2 className="font-headline text-title-lg text-light-on-surface">
                    Seal Call
                  </h2>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant">
                    MWA · Devnet · Swipe or tap
                  </p>
                </div>
              </div>
              {/* Conviction Seals */}
              <div className="flex items-center gap-1" aria-label="Conviction seals">
                {CONVICTIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setConviction(c)}
                    className={`px-2.5 py-1 rounded-full font-mono text-mono-sm cursor-pointer transition-colors ${
                      conviction === c
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {c}x
                  </button>
                ))}
              </div>
            </header>

            {/* Swipe / Tap Direction Picker */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="relative z-10 touch-pan-x select-none"
            >
              {dragHint && (
                <div className="mb-1.5 text-center font-mono text-mono-sm text-light-primary">
                  {dragHint}
                </div>
              )}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSide('BULL')}
                  className={`rounded-md p-3 flex flex-col items-center gap-1 active:scale-[0.96] transition-all cursor-pointer ${
                    selectedSide === 'BULL'
                      ? 'bg-success-container border-2 border-success text-on-success-container shadow-sm'
                      : 'bg-light-surface-container-low/80 border border-light-outline-variant/60 text-light-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    trending_up
                  </span>
                  <span className="font-headline text-title-md">BULL</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedSide('RANGE')}
                  className={`rounded-md p-3 flex flex-col items-center gap-1 active:scale-[0.96] transition-all cursor-pointer ${
                    selectedSide === 'RANGE'
                      ? 'bg-warning-container border-2 border-warning text-on-warning-container shadow-sm'
                      : 'bg-light-surface-container-low/80 border border-light-outline-variant/60 text-light-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    drag_handle
                  </span>
                  <span className="font-headline text-title-md">RANGE</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedSide('BEAR')}
                  className={`rounded-md p-3 flex flex-col items-center gap-1 active:scale-[0.96] transition-all cursor-pointer ${
                    selectedSide === 'BEAR'
                      ? 'bg-light-error-container border-2 border-light-primary text-light-primary shadow-sm'
                      : 'bg-light-surface-container-low/80 border border-light-outline-variant/60 text-light-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    trending_down
                  </span>
                  <span className="font-headline text-title-md">BEAR</span>
                </button>
              </div>
            </div>

            {/* Horizon Selector */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                HORIZON
              </span>
              <div className="flex items-center gap-1.5">
                {HORIZONS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setSelectedHorizon(h)}
                    className={`px-2.5 py-1 rounded-full font-mono text-mono-sm cursor-pointer transition-colors ${
                      selectedHorizon === h
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            {/* ATR Deadband Preview */}
            <div className="relative z-10 rounded-md bg-crimson-soft/75 border border-crimson/20 px-3 py-2 flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                {computeAtrDeadbandText(selectedSide, selectedHorizon, signal.atrBandPct)}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                ATR · {conviction}x
              </span>
            </div>

            {balanceError && (
              <div className="relative z-10 rounded-md bg-light-error-container border border-light-error/30 p-3 flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-error-container">
                  0 Devnet SOL — airdrop needed to sign Memo.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onRequestAirdrop();
                    setBalanceError(false);
                  }}
                  className="shrink-0 px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                >
                  +1 Devnet SOL
                </button>
              </div>
            )}

            {/* Primary Sign CTA */}
            <button
              type="button"
              onClick={handleSign}
              className="relative z-10 w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary shadow-[0_8px_20px_rgba(147,0,25,0.24)] hover:bg-light-primary-container active:scale-[0.97] transition-transform cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                verified
              </span>
              <span className="font-label text-label-lg whitespace-nowrap">
                Sign {selectedSide} {selectedHorizon} on Solana
              </span>
            </button>

            {/* Sealed Confirmation Banner */}
            {sealedReceipt && (
              <div className="relative z-10 animate-stamp rounded-md bg-light-surface-container-lowest border-2 border-crimson px-3 py-2.5 flex items-center justify-between gap-2 shadow-md">
                <div className="flex items-center gap-1.5">
                  <span
                    className="material-symbols-outlined text-[18px] text-crimson"
                    aria-hidden="true"
                  >
                    workspace_premium
                  </span>
                  <span className="font-headline text-title-md text-crimson">
                    SEALED ON SOLANA
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {sealedReceipt.memoHash}
                  </span>
                  <button
                    type="button"
                    onClick={onGoToCalls}
                    className="px-2.5 py-1 rounded-full bg-crimson-soft text-light-primary font-label text-label-sm cursor-pointer"
                  >
                    View Call
                  </button>
                </div>
              </div>
            )}
          </article>
        </section>

        <footer className="pt-1 text-center">
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Data by CoinGecko · Paper calls · Not financial advice
          </p>
        </footer>
      </div>
    </div>
  );
};
