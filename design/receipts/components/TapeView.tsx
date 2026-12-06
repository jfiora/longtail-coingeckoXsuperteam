import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Asset, LensFilter, MarqueeEvent } from '../types';
import { WalletConnectionState } from '../utils/phantom';
import { buildSparklinePath, formatAssetPrice } from '../utils/solana';
import { PhantomLogo } from './PhantomWalletModal';
import { SealyMascot } from './SealyMascot';

interface TapeViewProps {
  assets: Asset[];
  marqueeEvents: MarqueeEvent[];
  walletHandle: string;
  wallet: WalletConnectionState;
  devnetSol: number;
  lastTickPriceId: string | null;
  favoriteIds: string[];
  onToggleFavorite: (assetId: string) => void;
  onSelectAsset: (assetId: string) => void;
  onOpenScanner: () => void;
  onOpenPhantomModal: () => void;
  onLookupCustomMint: (query: string) => void;
}

const LENS_OPTIONS: { id: LensFilter; label: string; icon?: string }[] = [
  { id: 'trending', label: 'Trending' },
  { id: 'stocks', label: 'Stocks & RWA' },
  { id: 'called', label: 'Most Called', icon: 'local_fire_department' },
  { id: 'new', label: 'New <24h' },
  { id: 'majors', label: 'Majors' },
];

export const TapeView: React.FC<TapeViewProps> = ({
  assets,
  marqueeEvents,
  walletHandle,
  wallet,
  devnetSol,
  lastTickPriceId,
  favoriteIds,
  onToggleFavorite,
  onSelectAsset,
  onOpenScanner,
  onOpenPhantomModal,
  onLookupCustomMint,
}) => {
  const [activeLens, setActiveLens] = useState<LensFilter>('trending');
  const [searchQuery, setSearchQuery] = useState('');
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  // Contrarian assets where crowd & engine diverge or high-heat RWA/meme action
  const spotlightAssets = useMemo(() => {
    const divergent = assets.filter((a) => {
      const eng = a.engineByTf['15m'].side;
      const crowdSide = a.crowdBullPct >= 60 ? 'BULL' : a.crowdBullPct <= 40 ? 'BEAR' : 'RANGE';
      return eng !== crowdSide;
    });
    return divergent.length > 0 ? divergent : assets.slice(0, 2);
  }, [assets]);

  const spotlight = spotlightAssets[spotlightIndex % spotlightAssets.length] || assets[0];

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toUpperCase();
    let list = assets.filter((asset) => {
      const lensMatch = activeLens === 'trending' ? true : asset.tags.includes(activeLens);
      const queryMatch =
        !q ||
        asset.ticker.toUpperCase().includes(q) ||
        asset.name.toUpperCase().includes(q) ||
        asset.mint.toUpperCase().includes(q);
      return lensMatch && queryMatch;
    });

    if (activeLens === 'called') {
      list = [...list].sort((a, b) => b.heatCalls15m - a.heatCalls15m);
    } else if (activeLens === 'stocks') {
      list = [...list].sort((a, b) => (a.category === 'stock' ? -1 : 1) - (b.category === 'stock' ? -1 : 1));
    }

    return list;
  }, [assets, activeLens, searchQuery]);

  const isCustomMintSearch = useMemo(() => {
    const q = searchQuery.trim();
    return q.length >= 6 && filteredAssets.length === 0;
  }, [searchQuery, filteredAssets.length]);

  const gradeBadgeClass = (grade: Asset['safety']['grade']) => {
    if (grade === 'A' || grade === 'B') return 'bg-success-container text-on-success-container';
    if (grade === 'C') return 'bg-warning-container text-on-warning-container';
    return 'bg-light-error-container text-light-on-error-container';
  };

  const avatarTintClass = (asset: Asset) => {
    if (asset.safety.grade === 'F') {
      return 'bg-light-error-container border-light-error/20 text-light-on-error-container';
    }
    if (asset.category === 'stock' || asset.category === 'rwa') {
      return 'bg-crimson-soft border-crimson/20 text-light-primary';
    }
    if (asset.category === 'major') {
      return 'bg-warning-container border-warning/20 text-on-warning-container';
    }
    return 'bg-light-tertiary-container border-light-tertiary/20 text-light-on-tertiary-container';
  };

  const spotlightEngine = spotlight.engineByTf['15m'];
  const spotlightBearPct = 100 - spotlight.crowdBullPct;

  return (
    <div className="flex flex-col">
      {/* Sticky Frosted Glass Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/75 backdrop-blur-2xl border-b border-light-outline-variant/50 px-4 py-3 lg:rounded-t-xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SealyMascot variant="wave" size="md" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-headline text-title-lg font-bold tracking-tight text-light-on-surface">
                  MacroStrategy
                </span>
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-[3px] bg-[#F7931A] text-white font-mono text-[9px] font-bold leading-none">
                  M
                </span>
              </div>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                SOLANA · 400ms
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={onOpenPhantomModal}
              title={
                wallet.connected
                  ? `Phantom Connected · ${devnetSol.toFixed(2)} SOL`
                  : 'Connect Phantom Wallet'
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full border shadow-sm cursor-pointer transition-colors ${
                wallet.connected
                  ? 'bg-[#AB9FF2]/18 border-[#AB9FF2]/55 text-[#512DA8]'
                  : 'bg-[#512DA8] border-[#512DA8] text-white'
              }`}
            >
              <PhantomLogo className="w-4 h-4 rounded-sm shrink-0" />
              <span className="font-mono text-mono-sm tabular-nums whitespace-nowrap font-bold">
                {wallet.connected ? wallet.shortAddress || walletHandle : 'Phantom'}
              </span>
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={onOpenScanner}
              aria-label="Scan token QR"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/80 backdrop-blur-xl border border-light-outline-variant/60 text-light-on-surface shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                qr_code_scanner
              </span>
            </motion.button>
          </div>
        </div>

        {/* Universal Search Bar */}
        <div className="mt-3">
          <label htmlFor="tape-search" className="sr-only">
            Search token, stock, RWA, ticker, or Solana mint
          </label>
          <div className="relative flex items-center rounded-full bg-light-surface-container-lowest/85 backdrop-blur-xl border border-light-outline-variant/60 px-3 py-1.5 shadow-[0_4px_16px_rgba(147,0,25,0.04)]">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant mr-2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="tape-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ticker, stock (NVDAx), or mint..."
              className="w-full bg-transparent border-none p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="text-light-on-surface-variant hover:text-light-primary px-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  close
                </span>
              </button>
            ) : (
              <span className="font-mono text-mono-sm text-light-primary px-1 shrink-0">
                SOL
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Live Marquee Ticker Strip */}
      <div className="relative z-10 overflow-hidden bg-light-surface-container-low/75 backdrop-blur-md border-b border-light-outline-variant/40 py-1.5">
        <div className="flex whitespace-nowrap animate-ticker gap-6 w-max">
          {[...marqueeEvents, ...marqueeEvents].map((ev, idx) => (
            <span
              key={`${ev.id}-${idx}`}
              className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-on-surface-variant tabular-nums"
            >
              <span
                className={`font-bold ${
                  ev.tone === 'success' ? 'text-on-success-container' : 'text-light-primary'
                }`}
              >
                {ev.tag}
              </span>
              <span>{ev.text}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 px-4 pt-4 flex flex-col gap-4">
        {/* Lenses Filter Chips */}
        <section
          aria-label="Tape lenses"
          className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          {LENS_OPTIONS.map((lens) => {
            const selected = activeLens === lens.id;
            return (
              <button
                key={lens.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveLens(lens.id)}
                className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'bg-light-primary text-light-on-primary shadow-[0_4px_12px_rgba(147,0,25,0.18)]'
                    : lens.id === 'called'
                    ? 'bg-crimson-soft/90 border border-crimson/20 text-light-primary'
                    : 'bg-light-surface-container-lowest/75 backdrop-blur-md border border-light-outline-variant/60 text-light-on-surface hover:bg-light-surface-container-lowest'
                }`}
              >
                {lens.icon && (
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    {lens.icon}
                  </span>
                )}
                <span className="font-label text-label-sm">{lens.label}</span>
              </button>
            );
          })}
        </section>

        {/* Contrarian Spotlight: Crowd vs Engine */}
        <section aria-label="Crowd versus Engine spotlight">
          <AnimatePresence mode="wait">
          <motion.article
            key={spotlight.id}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            whileHover={{ y: -2 }}
            className="relative overflow-hidden rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-2xl border border-crimson/25 p-4 shadow-[0_12px_36px_rgba(147,0,25,0.09)] flex flex-col gap-2.5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-24 bg-light-surface-bright/50 blur-md animate-sheen z-0"
            />

            <header className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span
                  className="material-symbols-outlined text-[16px] text-light-primary"
                  aria-hidden="true"
                >
                  bolt
                </span>
                <span className="font-label text-label-sm text-light-primary uppercase">
                  Crowd vs Engine
                </span>
                {spotlightAssets.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSpotlightIndex((i) => (i + 1) % spotlightAssets.length)}
                    className="ml-1 font-mono text-mono-sm text-light-on-surface-variant hover:text-light-primary underline decoration-dotted cursor-pointer"
                  >
                    Next ({(spotlightIndex % spotlightAssets.length) + 1}/{spotlightAssets.length})
                  </button>
                )}
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {spotlight.heatCalls15m} calls · 15m
              </span>
            </header>

            <div className="relative z-10 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-headline text-headline-lg-mobile text-light-on-surface">
                    ${spotlight.ticker}
                  </h2>
                  {spotlight.rwaSpreadLabel && (
                    <span className="font-mono text-mono-sm text-light-tertiary">
                      RWA
                    </span>
                  )}
                </div>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  Engine: {spotlightEngine.side} · {spotlight.name}
                </span>
              </div>
              <div className="text-right">
                <p
                  className={`font-mono text-headline-md text-light-on-surface tabular-nums ${
                    lastTickPriceId === spotlight.id ? 'animate-tick-pop' : ''
                  }`}
                >
                  {formatAssetPrice(spotlight.price)}
                </p>
                <p
                  className={`font-mono text-mono-sm tabular-nums ${
                    spotlight.changePct >= 0 ? 'text-success' : 'text-light-primary'
                  }`}
                >
                  {spotlight.changePct >= 0 ? '+' : ''}
                  {spotlight.changePct.toFixed(2)}%
                </p>
              </div>
            </div>

            {/* Visual Bull vs Bear Split Bar */}
            <div className="relative z-10 flex flex-col gap-1">
              <div className="flex items-center justify-between font-mono text-mono-sm tabular-nums">
                <span className="text-success">{spotlight.crowdBullPct}% BULL</span>
                <span className="text-light-primary">{spotlightBearPct}% BEAR</span>
              </div>
              <div className="w-full h-2 rounded-full bg-crimson-soft overflow-hidden flex">
                <div
                  className="h-full bg-success rounded-l-full transition-all duration-300"
                  style={{ width: `${spotlight.crowdBullPct}%` }}
                />
              </div>
            </div>

            <footer className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/40">
              <div className="flex items-center gap-1.5 min-w-0">
                <SealyMascot variant="stamp" size="sm" orbit={false} />
                <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {spotlight.sealyQuote}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectAsset(spotlight.id)}
                className="shrink-0 px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary shadow-sm active:scale-[0.97] transition-transform cursor-pointer"
              >
                <span className="font-label text-label-sm whitespace-nowrap">
                  Check &amp; Call
                </span>
              </button>
            </footer>
          </motion.article>
          </AnimatePresence>
        </section>

        {/* Live Tape List */}
        <section aria-label="Live Solana and RWA pools" className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h1 className="font-headline text-title-lg text-light-on-surface">
              {activeLens === 'stocks' ? 'Tokenized Stocks & RWAs' : 'Live Tape'}
            </h1>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              LIVE · 12s
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {filteredAssets.map((asset, idx) => {
              const sparkPath = buildSparklinePath(asset.sparkPoints);
              const isUp = asset.changePct >= 0;
              return (
                <motion.button
                  key={asset.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.04, 0.28), type: 'spring', stiffness: 380, damping: 28 }}
                  whileHover={{ y: -1.5, scale: 1.005 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => onSelectAsset(asset.id)}
                  className="w-full text-left rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/60 p-3 shadow-[0_6px_24px_rgba(147,0,25,0.05)] hover:bg-light-surface-container-lowest hover:border-crimson/35 transition-colors cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-full border flex items-center justify-center font-headline text-title-md shrink-0 ${avatarTintClass(
                        asset
                      )}`}
                    >
                      {asset.ticker.slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-headline text-title-md text-light-on-surface truncate">
                          {asset.ticker}
                        </span>
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded-full font-label text-label-sm ${gradeBadgeClass(
                            asset.safety.grade
                          )}`}
                        >
                          {asset.safety.grade}
                        </span>
                        {(asset.category === 'stock' || asset.category === 'rwa') && (
                          <span className="font-mono text-mono-sm text-light-tertiary">
                            {asset.category === 'stock' ? 'STOCK' : 'RWA'}
                          </span>
                        )}
                      </div>
                      <p
                        className={`font-mono text-mono-sm tabular-nums truncate ${
                          asset.safety.grade === 'F'
                            ? 'text-light-error'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {asset.safety.grade === 'F'
                          ? `Mint active · ${asset.safety.poolAgeLabel}`
                          : `${asset.liquidityLabel} · ${asset.heatCalls15m}🔥 ${asset.crowdBullPct}%`}
                      </p>
                    </div>
                  </div>

                  {/* Mini Sparkline */}
                  <svg viewBox="0 0 64 24" className="w-16 h-6 shrink-0" aria-hidden="true">
                    <path
                      d={sparkPath}
                      fill="none"
                      stroke={isUp ? '#15803D' : '#930019'}
                      strokeWidth="2"
                      strokeLinecap="round"
                      className="animate-spark"
                    />
                  </svg>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <p
                        className={`font-mono text-mono-md text-light-on-surface tabular-nums ${
                          lastTickPriceId === asset.id ? 'animate-tick-pop' : ''
                        }`}
                      >
                        {formatAssetPrice(asset.price)}
                      </p>
                      <p
                        className={`font-mono text-mono-sm tabular-nums ${
                          isUp ? 'text-success' : 'text-light-primary'
                        }`}
                      >
                        {isUp ? '+' : ''}
                        {asset.changePct.toFixed(1)}%
                      </p>
                    </div>
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label={
                        favoriteIds.includes(asset.id)
                          ? `Remove ${asset.ticker} from Brief`
                          : `Pin ${asset.ticker} to Brief`
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(asset.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          onToggleFavorite(asset.id);
                        }
                      }}
                      className={`p-1 rounded-full transition-transform active:scale-90 ${
                        favoriteIds.includes(asset.id)
                          ? 'text-light-primary'
                          : 'text-light-on-surface-variant/40 hover:text-light-primary/70'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-[18px]"
                        style={
                          favoriteIds.includes(asset.id)
                            ? { fontVariationSettings: "'FILL' 1" }
                            : undefined
                        }
                        aria-hidden="true"
                      >
                        star
                      </span>
                    </span>
                  </div>
                </motion.button>
              );
            })}

            {isCustomMintSearch && (
              <div className="rounded-lg bg-light-surface-container-lowest/85 border border-crimson/25 p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-headline text-title-md text-light-on-surface truncate">
                    Scan Mint "{searchQuery.trim()}"
                  </p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant">
                    Run 3-second CoinGecko SPL safety check
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onLookupCustomMint(searchQuery.trim())}
                  className="shrink-0 px-3.5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                >
                  Check Mint
                </button>
              </div>
            )}

            {filteredAssets.length === 0 && !isCustomMintSearch && (
              <div className="rounded-lg bg-light-surface-container-lowest/75 border border-light-outline-variant/60 p-6 text-center">
                <p className="font-headline text-title-md text-light-on-surface">
                  No pools match "{searchQuery}"
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  Try NVDAx, TSLAx, ONDO, WIF, or paste a Solana mint address.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Minimal Attribution */}
        <footer className="pt-1 pb-4 text-center">
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Data by CoinGecko · Paper calls · Not financial advice
          </p>
        </footer>
      </div>
    </div>
  );
};
