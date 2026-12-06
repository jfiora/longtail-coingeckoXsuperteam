import React, { useEffect, useMemo, useState } from 'react';
import {
  AnimatePresence,
  motion,
  PanInfo,
  useMotionValue,
  useTransform,
} from 'motion/react';
import { getAssetIntelligence } from '../data/intelligenceData';
import { fetchLiveCoinGeckoChart, formatCompactUsd } from '../services/coingecko';
import { Asset, Timeframe } from '../types';
import { formatAssetPrice } from '../utils/solana';

interface FavoritesViewProps {
  assets: Asset[];
  favoriteIds: string[];
  lastTickPriceId: string | null;
  isImmersive: boolean;
  onSetImmersive: (immersive: boolean) => void;
  onToggleFavorite: (assetId: string) => void;
  onSelectAssetToCall: (assetId: string) => void;
  onOpenPhantomModal: () => void;
  phantomConnected: boolean;
}

const TF_OPTIONS: Timeframe[] = ['15m', '1h', '4h', '1d'];

const cardSwipeVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 310 : -310,
    opacity: 0,
    scale: 0.9,
    rotate: direction > 0 ? 5 : -5,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    rotate: 0,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -310 : 310,
    opacity: 0,
    scale: 0.9,
    rotate: direction > 0 ? -5 : 5,
  }),
};

function buildSparkGeometry(pts: number[], w: number, h: number, padX = 4, padY = 10) {
  const safePts = pts.length >= 2 ? pts : [1, 1.02, 1.01, 1.04];
  const min = Math.min(...safePts);
  const max = Math.max(...safePts);
  const range = max - min || 1;

  const coords = safePts.map((v, i) => {
    const x = padX + (i / Math.max(1, safePts.length - 1)) * (w - padX * 2);
    const y = padY + (h - padY * 2) - ((v - min) / range) * (h - padY * 2);
    return { x, y };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)} ${h} L${coords[0].x.toFixed(1)} ${h} Z`;

  return {
    linePath,
    areaPath,
    lastPt: coords[coords.length - 1],
  };
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  assets,
  favoriteIds,
  lastTickPriceId,
  isImmersive,
  onSetImmersive,
  onToggleFavorite,
  onSelectAssetToCall,
  onOpenPhantomModal,
  phantomConnected,
}) => {
  const favoriteAssets = useMemo(() => {
    const list = favoriteIds
      .map((id) => assets.find((a) => a.id === id))
      .filter((a): a is Asset => Boolean(a));
    return list.length > 0
      ? list
      : assets.filter((a) => a.category === 'stock' || a.category === 'rwa').slice(0, 4);
  }, [assets, favoriteIds]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [swipeDir, setSwipeDir] = useState(1);
  const [timeframe, setTimeframe] = useState<Timeframe>('1h');
  const [showManageDrawer, setShowManageDrawer] = useState(false);
  const [pickerFilter, setPickerFilter] = useState<'stocks' | 'all'>('stocks');
  const [liveChartPoints, setLiveChartPoints] = useState<Record<string, number[]>>({});

  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-220, 0, 220], [-7, 0, 7]);
  const flareScale = useTransform(dragY, [-140, 0, 80], [1.26, 1, 0.94]);

  const safeIndex = activeIndex % Math.max(1, favoriteAssets.length);
  const activeAsset = favoriteAssets[safeIndex] || assets[0];
  const prevAsset =
    favoriteAssets[(safeIndex - 1 + favoriteAssets.length) % favoriteAssets.length];
  const nextAsset = favoriteAssets[(safeIndex + 1) % favoriteAssets.length];

  const intel = useMemo(() => getAssetIntelligence(activeAsset), [activeAsset]);
  const signal = activeAsset.engineByTf[timeframe] || activeAsset.engineByTf['15m'];
  const isUp = activeAsset.changePct >= 0;

  useEffect(() => {
    if (activeIndex >= favoriteAssets.length && favoriteAssets.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, favoriteAssets.length]);

  // Close immersive mode on Escape key
  useEffect(() => {
    if (!isImmersive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSetImmersive(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isImmersive, onSetImmersive]);

  // Fetch real live CoinGecko chart series when Immersive Brief is opened or timeframe changes
  useEffect(() => {
    if (!isImmersive) return;
    const days: '1' | '7' | '30' =
      timeframe === '1d' ? '30' : timeframe === '4h' ? '7' : '1';
    const key = `${activeAsset.id}:${days}`;
    if (liveChartPoints[key]?.length) return;

    let cancelled = false;
    fetchLiveCoinGeckoChart(activeAsset.id, days).then((res) => {
      if (!cancelled && res && res.points.length >= 4) {
        setLiveChartPoints((prev) => ({ ...prev, [key]: res.points }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isImmersive, activeAsset.id, timeframe, liveChartPoints]);

  const stepCard = (delta: number) => {
    if (favoriteAssets.length <= 1) return;
    setSwipeDir(delta > 0 ? 1 : -1);
    setActiveIndex((cur) => (cur + delta + favoriteAssets.length) % favoriteAssets.length);
  };

  const jumpToIndex = (targetIdx: number) => {
    if (targetIdx === safeIndex) return;
    setSwipeDir(targetIdx > safeIndex ? 1 : -1);
    setActiveIndex(targetIdx);
  };

  // Unified 2D swipe handler: horizontal -> next/prev asset, vertical UP -> Immersive Brief
  const handleHeroCardDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const absX = Math.abs(info.offset.x);
    const absY = Math.abs(info.offset.y);

    if (
      (info.offset.y < -52 && absY >= absX * 0.85) ||
      (info.velocity.y < -360 && Math.abs(info.velocity.y) > Math.abs(info.velocity.x))
    ) {
      onSetImmersive(true);
      return;
    }

    const swipeThreshold = 52;
    const velocityThreshold = 320;
    if (info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold) {
      stepCard(1);
    } else if (info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold) {
      stepCard(-1);
    }
  };

  const handleImmersiveHeaderDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 55 || info.velocity.y > 320) {
      onSetImmersive(false);
    }
  };

  const chartDaysKey = `${activeAsset.id}:${
    timeframe === '1d' ? '30' : timeframe === '4h' ? '7' : '1'
  }`;

  const heroSparkPoints =
    activeAsset.sparkPoints.length >= 6 ? activeAsset.sparkPoints : signal.chartPoints;

  const chartPointsToRender =
    liveChartPoints[chartDaysKey] && liveChartPoints[chartDaysKey].length >= 4
      ? liveChartPoints[chartDaysKey]
      : heroSparkPoints;

  const heroSpark = useMemo(
    () => buildSparkGeometry(heroSparkPoints, 320, 82, 4, 12),
    [heroSparkPoints]
  );

  const immersiveChart = useMemo(() => {
    const geom = buildSparkGeometry(chartPointsToRender, 340, 148, 8, 22);
    return {
      ...geom,
      invalidY: signal.side === 'BEAR' ? 24 : 124,
      targetY: signal.side === 'BEAR' ? 124 : 24,
    };
  }, [chartPointsToRender, signal.side]);

  const pickerAssets = useMemo(() => {
    if (pickerFilter === 'stocks') {
      return assets.filter((a) => a.category === 'stock' || a.category === 'rwa');
    }
    return assets;
  }, [assets, pickerFilter]);

  const stanceAccentText =
    signal.side === 'BULL'
      ? 'text-[#5DF2A2]'
      : signal.side === 'BEAR'
      ? 'text-[#FF6B81]'
      : 'text-[#FFB84D]';

  const stanceGlowHex =
    signal.side === 'BULL'
      ? '#E11D48'
      : signal.side === 'BEAR'
      ? '#DC0A2D'
      : '#C81E38';

  const categoryLabel =
    activeAsset.category === 'stock'
      ? 'TOKENIZED STOCK'
      : activeAsset.category === 'rwa'
      ? 'RWA ASSET'
      : 'SOLANA POOL';

  const volumeDisplay = activeAsset.liveVolume24hUsd
    ? formatCompactUsd(activeAsset.liveVolume24hUsd)
    : intel.volumeDelta24h;

  const marketCapDisplay = activeAsset.liveMarketCapUsd
    ? formatCompactUsd(activeAsset.liveMarketCapUsd)
    : activeAsset.liquidityLabel;

  const paddedIdx = String(safeIndex + 1).padStart(2, '0');
  const paddedTotal = String(favoriteAssets.length).padStart(2, '0');

  return (
    <div className="relative h-[calc(100vh-108px)] lg:h-[820px] flex flex-col justify-between bg-[#090103] text-[#FFF8F8] px-4 sm:px-6 pt-3.5 pb-4 overflow-hidden select-none">
      {/* Explosive Radial Crimson Spotlight Stage */}
      <motion.div
        aria-hidden="true"
        style={{ scale: flareScale }}
        animate={{
          opacity: [0.78, 0.96, 0.78],
        }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full blur-[90px]"
        initial={{ opacity: 0.8 }}
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            background: `radial-gradient(circle, ${stanceGlowHex} 0%, rgba(147,0,25,0.55) 42%, rgba(9,1,3,0) 74%)`,
          }}
        />
      </motion.div>

      {/* Subtle Diagonal Crimson Rim Flare */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#FF1F4B]/22 blur-[84px]"
      />

      {/* ULTRA-MINIMAL TOP BAR */}
      <header className="relative z-20 flex items-center justify-between">
        <div className="flex items-baseline gap-2.5">
          <span className="font-headline text-[15px] font-bold tracking-[0.18em] uppercase text-white">
            BRIEF
          </span>
          <span className="font-mono text-[11px] tracking-[0.14em] tabular-nums text-[#FFB3C1]/70">
            {paddedIdx} / {paddedTotal}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={onOpenPhantomModal}
            aria-label={phantomConnected ? 'Phantom Connected' : 'Connect Phantom'}
            className="min-h-[44px] px-3 flex items-center justify-center font-mono text-[11px] font-bold tracking-[0.08em] uppercase text-[#FFD4DC]/80 hover:text-white transition-colors cursor-pointer"
          >
            {phantomConnected ? 'Phantom ✓' : 'Wallet'}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => setShowManageDrawer(true)}
            className="min-h-[44px] px-3.5 rounded-full bg-white text-[#7A0016] font-headline text-[12px] font-bold tracking-tight flex items-center gap-1 shadow-[0_10px_28px_rgba(220,20,60,0.42)] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              add
            </span>
            <span>Tickers</span>
          </motion.button>
        </div>
      </header>

      {/* SINGLE CENTERED EXPLOSIVE MONOLITH CARD */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center">
        {favoriteAssets.length > 1 && (
          <>
            <button
              type="button"
              aria-label={`Previous asset ${prevAsset.ticker}`}
              onClick={() => stepCard(-1)}
              className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/8 hover:bg-white/16 border border-white/15 items-center justify-center text-white/80 hover:text-white transition-colors z-30 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">chevron_left</span>
            </button>
            <button
              type="button"
              aria-label={`Next asset ${nextAsset.ticker}`}
              onClick={() => stepCard(1)}
              className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/8 hover:bg-white/16 border border-white/15 items-center justify-center text-white/80 hover:text-white transition-colors z-30 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">chevron_right</span>
            </button>
          </>
        )}

        {/* Sculptural Deck Depth Silhouette */}
        {favoriteAssets.length > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[88%] max-w-[348px] h-[406px] rounded-[30px] bg-gradient-to-b from-[#6E0016]/50 to-[#180105]/80 border border-[#FF99AD]/14 scale-[0.93] translate-y-3.5"
          />
        )}

        <div className="relative w-full max-w-[376px] min-h-[420px] flex items-center justify-center">
          <AnimatePresence initial={false} custom={swipeDir} mode="popLayout">
            <motion.article
              key={activeAsset.id}
              custom={swipeDir}
              variants={cardSwipeVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 330, damping: 28 }}
              style={{ x: dragX, y: dragY, rotate: dragRotate }}
              drag
              dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
              dragElastic={{ left: 0.48, right: 0.48, top: 0.56, bottom: 0.1 }}
              onDragEnd={handleHeroCardDragEnd}
              whileDrag={{ scale: 0.985, cursor: 'grabbing' }}
              className="relative w-full overflow-hidden rounded-[30px] bg-gradient-to-br from-[#C8062B] via-[#8F001B] to-[#230108] border border-[#FFB8C6]/28 p-6 shadow-[0_34px_90px_rgba(215,12,52,0.42),0_12px_32px_rgba(0,0,0,0.65)] flex flex-col justify-between gap-4 cursor-grab touch-none"
            >
              {/* Crisp Specular Top Edge Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/65 to-transparent"
              />

              {/* Subtle Explosive Core Glow Inside Monolith */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-12 w-52 h-52 rounded-full bg-[#FF335C]/38 blur-3xl"
              />

              {/* 1. UNBOXED QUIET KICKER LINE */}
              <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#FFD5DF]/80">
                <span className="truncate">
                  {categoryLabel} · GRADE {activeAsset.safety.grade}
                </span>
                <span className="shrink-0 text-white/90 font-bold">
                  {activeAsset.isLiveCoinGecko ? 'LIVE CG' : intel.rwaOraclePeg}
                </span>
              </div>

              {/* 2. MONUMENTAL TICKER + TABULAR PRICE HERO */}
              <div className="relative z-10 flex flex-col gap-2">
                <div className="flex items-end justify-between gap-3">
                  <h1 className="font-headline text-[46px] sm:text-[50px] leading-[0.92] font-bold tracking-[-0.045em] text-white">
                    ${activeAsset.ticker}
                  </h1>
                  <div className="text-right shrink-0 pb-0.5">
                    <span
                      className={`font-mono text-[13px] font-bold tracking-[0.12em] uppercase ${stanceAccentText}`}
                    >
                      {signal.side} {intel.confidencePct}%
                    </span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-body text-[13px] text-[#FFD5DF]/78 truncate">
                    {activeAsset.name}
                  </p>
                  <div className="flex items-baseline gap-2 shrink-0">
                    <span
                      className={`font-mono text-[24px] leading-none font-bold tracking-[-0.03em] tabular-nums text-white ${
                        lastTickPriceId === activeAsset.id ? 'animate-tick-pop' : ''
                      }`}
                    >
                      {formatAssetPrice(activeAsset.price)}
                    </span>
                    <span
                      className={`font-mono text-[12px] font-bold tabular-nums ${
                        isUp ? 'text-[#5DF2A2]' : 'text-[#FF8FA3]'
                      }`}
                    >
                      {isUp ? '+' : ''}
                      {activeAsset.changePct.toFixed(2)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. FULL-BLEED KINETIC LIVE SPARKLINE WAVE (NO BOX CONTAINER) */}
              <div className="relative z-10 -mx-6 h-[82px]">
                <svg
                  viewBox="0 0 320 82"
                  preserveAspectRatio="none"
                  className="w-full h-full overflow-visible"
                >
                  <defs>
                    <linearGradient id={`heroWave-${activeAsset.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={heroSpark.areaPath} fill={`url(#heroWave-${activeAsset.id})`} />
                  <motion.path
                    key={`spark-${activeAsset.id}`}
                    d={heroSpark.linePath}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <circle
                    cx={heroSpark.lastPt.x}
                    cy={heroSpark.lastPt.y}
                    r="8"
                    fill="#FF4D6D"
                    opacity="0.45"
                  />
                  <circle cx={heroSpark.lastPt.x} cy={heroSpark.lastPt.y} r="3.8" fill="#FFFFFF" />
                </svg>
              </div>

              {/* 4. SHARP UNBOXED VERDICT PROSE */}
              <p className="relative z-10 font-headline text-[16px] leading-[1.32] font-semibold tracking-[-0.01em] text-white/95 line-clamp-2">
                {intel.verdictHeadline}
              </p>

              {/* 5. RAZOR-CLEAN HAIRLINE 3-COLUMN METRICS (ZERO INNER BOXES) */}
              <div className="relative z-10 grid grid-cols-3 border-t border-white/14 pt-3.5 divide-x divide-white/12">
                <div className="pr-2.5">
                  <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#5DF2A2]/90">
                    TARGET
                  </p>
                  <p className="font-mono text-[14px] font-bold text-white mt-1 truncate tabular-nums">
                    {intel.targetPrice.split(' ')[0]}
                  </p>
                </div>
                <div className="px-2.5">
                  <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#FFB84D]">
                    INVALID
                  </p>
                  <p className="font-mono text-[14px] font-bold text-white mt-1 truncate tabular-nums">
                    {intel.invalidationPrice.split(' ')[0]}
                  </p>
                </div>
                <div className="pl-2.5">
                  <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#FFD5DF]/75">
                    24H VOL
                  </p>
                  <p className="font-mono text-[14px] font-bold text-white mt-1 truncate tabular-nums">
                    {volumeDisplay}
                  </p>
                </div>
              </div>

              {/* 6. HIGH-CONTRAST PRIMARY CTA */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectAssetToCall(activeAsset.id);
                }}
                className="relative z-10 w-full h-12 rounded-2xl bg-[#FFF8F8] text-[#7D0016] font-headline text-[14px] font-bold tracking-tight shadow-[0_14px_34px_rgba(0,0,0,0.42)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  verified
                </span>
                <span>Seal Call on ${activeAsset.ticker}</span>
              </motion.button>
            </motion.article>
          </AnimatePresence>
        </div>

        {/* RAZOR-THIN PROGRESS TICKS */}
        <div className="mt-4 flex items-center gap-1.5">
          {favoriteAssets.map((asset, idx) => {
            const isCurrent = idx === safeIndex;
            return (
              <button
                key={asset.id}
                type="button"
                onClick={() => jumpToIndex(idx)}
                aria-label={`Switch to ${asset.ticker}`}
                className="py-2 px-0.5 cursor-pointer"
              >
                <span
                  className={`block h-[3px] rounded-full transition-all duration-300 ${
                    isCurrent ? 'w-9 bg-white' : 'w-3 bg-white/25 hover:bg-white/45'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* MINIMAL KINETIC SWIPE-UP TRIGGER (UNBOXED) */}
      <motion.div
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.5, bottom: 0.05 }}
        onDragEnd={(_, info) => {
          if (info.offset.y < -35 || info.velocity.y < -250) onSetImmersive(true);
        }}
        className="relative z-20 flex justify-center"
      >
        <motion.button
          type="button"
          onClick={() => onSetImmersive(true)}
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
          className="min-h-[44px] px-4 flex flex-col items-center justify-center gap-0.5 text-white/85 hover:text-white cursor-pointer"
        >
          <span
            className="material-symbols-outlined text-[18px] leading-none text-[#FF6B81]"
            aria-hidden="true"
          >
            keyboard_double_arrow_up
          </span>
          <span className="font-mono text-[10px] font-bold tracking-[0.22em] uppercase">
            Swipe up for full brief
          </span>
        </motion.button>
      </motion.div>

      {/* EXPLOSIVE MINIMALIST FULL-SCREEN IMMERSIVE BRIEF */}
      <AnimatePresence>
        {isImmersive && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Immersive Brief for ${activeAsset.ticker}`}
            initial={{ y: '100%', opacity: 0.7 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.6 }}
            transition={{ type: 'spring', stiffness: 320, damping: 33 }}
            className="fixed inset-0 z-50 bg-[#090103] text-[#FFF8F8] flex flex-col overflow-hidden"
          >
            {/* Top Crimson Lightwash Bleed */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[560px] h-[340px] rounded-full bg-[#DC143C]/26 blur-[100px]"
            />

            {/* Swipe-Down Dismissible Minimal Sticky Header */}
            <motion.header
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.05, bottom: 0.55 }}
              onDragEnd={handleImmersiveHeaderDragEnd}
              className="relative z-20 shrink-0 bg-[#0D0104]/85 backdrop-blur-2xl border-b border-white/10 px-4 sm:px-6 pt-2.5 pb-3 cursor-grab touch-none"
            >
              <div className="mx-auto max-w-2xl flex flex-col gap-2">
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => onSetImmersive(false)}
                    aria-label="Swipe down or close immersive brief"
                    className="w-11 h-1 rounded-full bg-white/30 hover:bg-white/60 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2.5 min-w-0">
                    <h2 className="font-headline text-[20px] font-bold tracking-tight text-white">
                      ${activeAsset.ticker}
                    </h2>
                    <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#FFB8C6]/75 truncate">
                      {activeAsset.isLiveCoinGecko ? 'COINGECKO LIVE' : intel.rwaOraclePeg}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {favoriteAssets.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => stepCard(-1)}
                          aria-label="Previous asset"
                          className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            chevron_left
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => stepCard(1)}
                          aria-label="Next asset"
                          className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            chevron_right
                          </span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onSetImmersive(false)}
                      aria-label="Exit immersive mode"
                      className="w-10 h-10 rounded-full bg-white text-[#6E0014] flex items-center justify-center cursor-pointer font-bold"
                    >
                      <span className="material-symbols-outlined text-[19px]">close</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.header>

            {/* Editorial Scrollable Immersive Body */}
            <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 pt-6 pb-28">
              <div className="mx-auto max-w-2xl flex flex-col gap-8">
                {/* 1. MONUMENTAL PRICE + LIVE FULL-BLEED CHART */}
                <section className="flex flex-col gap-5">
                  <div className="flex items-end justify-between gap-4 flex-wrap">
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#FFB3C1]/75">
                        {categoryLabel} · {activeAsset.name}
                      </p>
                      <div className="flex items-baseline gap-3 mt-1.5">
                        <span className="font-mono text-[40px] sm:text-[46px] leading-none font-bold tracking-[-0.04em] tabular-nums text-white">
                          {formatAssetPrice(activeAsset.price)}
                        </span>
                        <span
                          className={`font-mono text-[14px] font-bold tabular-nums ${
                            isUp ? 'text-[#5DF2A2]' : 'text-[#FF6B81]'
                          }`}
                        >
                          {isUp ? '+' : ''}
                          {activeAsset.changePct.toFixed(2)}%
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 border-b border-white/12 pb-1">
                      {TF_OPTIONS.map((tf) => {
                        const active = timeframe === tf;
                        return (
                          <button
                            key={tf}
                            type="button"
                            onClick={() => setTimeframe(tf)}
                            className={`relative pb-1.5 font-mono text-[11px] font-bold tracking-[0.1em] uppercase cursor-pointer transition-colors ${
                              active ? 'text-white' : 'text-white/45 hover:text-white/75'
                            }`}
                          >
                            {tf}
                            {active && (
                              <motion.span
                                layoutId="immersiveTfUnderline"
                                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                                className="absolute inset-x-0 -bottom-[5px] h-[2px] bg-[#FF335C]"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Edge-to-Edge Live Chart */}
                  <div className="relative flex flex-col gap-2">
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em] uppercase">
                      <span className="text-[#5DF2A2]">TARGET {intel.targetPrice}</span>
                      <span className={stanceAccentText}>
                        {signal.side} · {intel.confidencePct}% CONF
                      </span>
                    </div>

                    <svg viewBox="0 0 340 148" className="w-full h-44 overflow-visible">
                      <defs>
                        <linearGradient id="immersiveCrimsonWave" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#FF2E55" stopOpacity="0.42" />
                          <stop offset="100%" stopColor="#FF2E55" stopOpacity="0" />
                        </linearGradient>
                      </defs>

                      <line
                        x1="6"
                        y1={immersiveChart.targetY}
                        x2="334"
                        y2={immersiveChart.targetY}
                        stroke="#5DF2A2"
                        strokeOpacity="0.55"
                        strokeWidth="1.2"
                        strokeDasharray="4 6"
                      />

                      <rect
                        x="116"
                        y="56"
                        width="126"
                        height="26"
                        rx="4"
                        fill="#DC143C"
                        fillOpacity="0.22"
                        stroke="#FF7A94"
                        strokeOpacity="0.35"
                        strokeDasharray="3 4"
                      />
                      <text
                        x="124"
                        y="72"
                        fill="#FFD5DF"
                        fontSize="8.5"
                        fontFamily="Space Mono, monospace"
                      >
                        FVG {signal.fvgRange}
                      </text>

                      <line
                        x1="6"
                        y1={immersiveChart.invalidY}
                        x2="334"
                        y2={immersiveChart.invalidY}
                        stroke="#FFB84D"
                        strokeOpacity="0.92"
                        strokeWidth="1.6"
                        strokeDasharray="6 4"
                      />
                      <text
                        x="8"
                        y={immersiveChart.invalidY - 5}
                        fill="#FFB84D"
                        fontSize="8.5"
                        fontWeight="700"
                        fontFamily="Space Mono, monospace"
                      >
                        INVALIDATION {intel.invalidationPrice}
                      </text>

                      <path d={immersiveChart.areaPath} fill="url(#immersiveCrimsonWave)" />
                      <motion.path
                        key={`${activeAsset.id}-${timeframe}-${chartPointsToRender.length}`}
                        d={immersiveChart.linePath}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                      />

                      <circle
                        cx={immersiveChart.lastPt.x}
                        cy={immersiveChart.lastPt.y}
                        r="10"
                        fill="#FF2E55"
                        opacity="0.38"
                      />
                      <circle
                        cx={immersiveChart.lastPt.x}
                        cy={immersiveChart.lastPt.y}
                        r="4.5"
                        fill="#FFFFFF"
                      />
                    </svg>

                    {activeAsset.liveHigh24h && activeAsset.liveLow24h && (
                      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.1em] text-white/55 tabular-nums">
                        <span>24H LOW {formatAssetPrice(activeAsset.liveLow24h)}</span>
                        <span>24H HIGH {formatAssetPrice(activeAsset.liveHigh24h)}</span>
                      </div>
                    )}
                  </div>

                  {/* HIGH-IMPACT INVALIDATION STATEMENT */}
                  <div className="rounded-2xl bg-gradient-to-r from-[#3D040F] to-[#1A0206] border border-[#FFB84D]/45 p-4 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold tracking-[0.18em] uppercase text-[#FFB84D]">
                        Setup Invalidation Trigger
                      </span>
                      <span className="font-mono text-[15px] font-bold text-white tabular-nums">
                        {intel.invalidationPrice}
                      </span>
                    </div>
                    <p className="font-body text-[13.5px] leading-relaxed text-white/88">
                      {intel.invalidationCondition}
                    </p>
                  </div>
                </section>

                {/* 2. UNBOXED TECHNICAL & ONCHAIN MATRIX */}
                <section className="flex flex-col gap-5">
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase text-[#FF6B81]">
                      Technical &amp; Onchain Telemetry
                    </h3>
                    <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#5DF2A2]">
                      GRADE {activeAsset.safety.grade} · {activeAsset.heatCalls15m} CALLS
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 border-y border-white/12">
                    <div className="py-4 pr-3 border-b border-white/10 sm:border-b-0 sm:border-r">
                      <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-white/50">
                        STRUCTURE ({timeframe})
                      </p>
                      <p className="font-mono text-[14px] font-bold text-white mt-1">
                        {signal.bosDeltaPct} · {signal.wyckoffPhase.split(' ')[0]}
                      </p>
                      <p className="font-mono text-[10px] text-white/55 mt-0.5 truncate">
                        MSS {signal.mssPrice}
                      </p>
                    </div>

                    <div className="py-4 pl-3 sm:px-3 border-b border-white/10 sm:border-b-0 sm:border-r">
                      <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-white/50">
                        RSI 14 · ATR
                      </p>
                      <p
                        className={`font-mono text-[14px] font-bold mt-1 tabular-nums ${
                          intel.rsi14 >= 68
                            ? 'text-[#FFB84D]'
                            : intel.rsi14 >= 50
                            ? 'text-[#5DF2A2]'
                            : 'text-[#FF6B81]'
                        }`}
                      >
                        {intel.rsi14.toFixed(1)} · ±{signal.atrBandPct}%
                      </p>
                      <p className="font-mono text-[10px] text-white/55 mt-0.5">
                        {intel.rsi14 >= 68 ? 'Overbought' : intel.rsi14 >= 50 ? 'Healthy' : 'Weak'}
                      </p>
                    </div>

                    <div className="py-4 pr-3 sm:px-3 border-r border-white/10">
                      <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-white/50">
                        24H VOLUME
                      </p>
                      <p className="font-mono text-[14px] font-bold text-white mt-1 tabular-nums">
                        {volumeDisplay}
                      </p>
                      <p className="font-mono text-[10px] text-[#5DF2A2] mt-0.5 truncate">
                        {intel.institutionalFlow.replace('Net Inflow ', '')}
                      </p>
                    </div>

                    <div className="py-4 pl-3">
                      <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-white/50">
                        MARKET CAP
                      </p>
                      <p className="font-mono text-[14px] font-bold text-white mt-1 tabular-nums">
                        {marketCapDisplay}
                      </p>
                      <p className="font-mono text-[10px] text-white/55 mt-0.5">
                        Spread {activeAsset.safety.poolDispersionPct}%
                      </p>
                    </div>
                  </div>

                  {/* Key Levels + Razor-Thin Order Flow Line */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-white/50">
                        KEY SUPPORTS
                      </p>
                      <p className="font-mono text-[14px] font-bold text-[#5DF2A2] mt-1 tabular-nums">
                        {intel.supportLevels.join(' · ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-white/50">
                        RESISTANCES
                      </p>
                      <p className="font-mono text-[14px] font-bold text-[#FF6B81] mt-1 tabular-nums">
                        {intel.resistanceLevels.join(' · ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                      <span className="text-[#5DF2A2] font-bold">
                        BUY {activeAsset.safety.buyPressurePct}%
                      </span>
                      <span className="text-white/45 tracking-[0.14em] uppercase text-[10px]">
                        ORDER FLOW
                      </span>
                      <span className="text-[#FF6B81] font-bold">
                        SELL {100 - activeAsset.safety.buyPressurePct}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#FF2E55]/30 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${activeAsset.safety.buyPressurePct}%` }}
                        transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                        className="h-full bg-[#5DF2A2] rounded-full"
                      />
                    </div>
                  </div>
                </section>

                {/* 3. EDITORIAL NEWS & CATALYSTS WIRE */}
                <section className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between pb-2 border-b border-white/12">
                    <h3 className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase text-[#FF6B81]">
                      Catalysts &amp; News Wire
                    </h3>
                    <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/50">
                      ${activeAsset.ticker} DESK
                    </span>
                  </div>

                  <div className="divide-y divide-white/10">
                    {intel.news.map((item) => {
                      const impactText =
                        item.impact === 'BULLISH'
                          ? 'text-[#5DF2A2]'
                          : item.impact === 'RISK'
                          ? 'text-[#FFB84D]'
                          : 'text-white/65';
                      return (
                        <article key={item.id} className="py-4 flex flex-col gap-1.5">
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] uppercase">
                            <span className="text-white/55">
                              {item.source} · {item.timeAgo}
                            </span>
                            <span className={`font-bold ${impactText}`}>{item.impact}</span>
                          </div>
                          <h4 className="font-headline text-[16px] leading-snug font-bold text-white">
                            {item.title}
                          </h4>
                          <p className="font-body text-[13px] leading-relaxed text-white/70">
                            {item.takeaway}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>

            {/* Sticky Bottom Seal CTA */}
            <div className="fixed bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#090103] via-[#090103]/95 to-transparent px-4 sm:px-6 pt-6 pb-5">
              <div className="mx-auto max-w-2xl flex items-center gap-3">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => {
                    onSetImmersive(false);
                    onSelectAssetToCall(activeAsset.id);
                  }}
                  className="flex-1 h-12 rounded-2xl bg-[#FFF8F8] text-[#7D0016] font-headline text-[15px] font-bold tracking-tight shadow-[0_14px_38px_rgba(220,20,60,0.4)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                    verified
                  </span>
                  <span>Seal Call on ${activeAsset.ticker}</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SLEEK OBSIDIAN-CRIMSON TICKER MANAGER SHEET */}
      <AnimatePresence>
        {showManageDrawer && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Manage Brief Tickers"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowManageDrawer(false)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[400px] max-h-[82vh] overflow-hidden rounded-[28px] bg-[#130206] border border-[#FF99AD]/22 shadow-[0_32px_90px_rgba(0,0,0,0.75)] flex flex-col text-white"
            >
              <header className="px-5 pt-5 pb-4 border-b border-white/10 flex items-center justify-between">
                <div>
                  <h2 className="font-headline text-[19px] font-bold tracking-tight">
                    Your Brief Deck
                  </h2>
                  <p className="font-mono text-[10.5px] tracking-[0.06em] text-white/60 mt-0.5">
                    Pin Stocks, RWAs, or Solana pools
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowManageDrawer(false)}
                  aria-label="Close"
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/18 flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </header>

              <div className="px-5 pt-3 pb-2 flex items-center gap-5 border-b border-white/10">
                {(
                  [
                    { id: 'stocks', label: 'Stocks & RWA' },
                    { id: 'all', label: 'All Assets' },
                  ] as const
                ).map((f) => {
                  const active = pickerFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setPickerFilter(f.id)}
                      className={`pb-2 font-mono text-[11px] font-bold tracking-[0.12em] uppercase border-b-2 transition-colors cursor-pointer ${
                        active
                          ? 'border-[#FF335C] text-white'
                          : 'border-transparent text-white/45 hover:text-white/75'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>

              <div className="overflow-y-auto px-5 divide-y divide-white/8">
                {pickerAssets.map((asset) => {
                  const isFav = favoriteIds.includes(asset.id);
                  return (
                    <motion.button
                      key={asset.id}
                      whileTap={{ scale: 0.99 }}
                      type="button"
                      onClick={() => {
                        onToggleFavorite(asset.id);
                        if (!isFav) setActiveIndex(0);
                      }}
                      className="w-full py-3.5 flex items-center justify-between gap-3 cursor-pointer text-left"
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="font-headline text-[16px] font-bold text-white">
                            ${asset.ticker}
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#FF7A94]">
                            {asset.category}
                          </span>
                        </div>
                        <p className="font-body text-[12px] text-white/55 truncate mt-0.5">
                          {asset.name}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-[12.5px] font-bold text-white/90 tabular-nums">
                          {formatAssetPrice(asset.price)}
                        </span>
                        <span
                          className={`material-symbols-outlined text-[22px] ${
                            isFav ? 'text-[#FF335C]' : 'text-white/30'
                          }`}
                          style={isFav ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        >
                          star
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
