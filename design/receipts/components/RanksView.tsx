import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CallHorizon, CallerProfile } from '../types';
import { SealyMascot } from './SealyMascot';

interface RanksViewProps {
  callers: CallerProfile[];
  myStats: {
    handle: string;
    accuracyPct: number;
    edgePct: number;
    totalN: number;
    rank: number;
  };
  followedIds: string[];
  onToggleFollow: (callerId: string) => void;
  onSelectAsset: (assetId: string) => void;
}

const HORIZONS: { id: CallHorizon | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: '15m', label: '15m' },
  { id: '1h', label: '1h' },
  { id: '4h', label: '4h' },
  { id: '24h', label: '24h' },
];

export const RanksView: React.FC<RanksViewProps> = ({
  callers,
  myStats,
  followedIds,
  onToggleFollow,
  onSelectAsset,
}) => {
  const [seekerOnly, setSeekerOnly] = useState(true);
  const [selectedHorizon, setSelectedHorizon] = useState<CallHorizon | 'all'>('all');
  const [activeCaller, setActiveCaller] = useState<CallerProfile | null>(null);

  const visibleCallers = useMemo(() => {
    const filtered = seekerOnly
      ? callers.filter((c) => c.isSeekerVerified)
      : callers;
    return [...filtered].sort(
      (a, b) =>
        b.byHorizon[selectedHorizon].accuracyPct -
        a.byHorizon[selectedHorizon].accuracyPct
    );
  }, [callers, seekerOnly, selectedHorizon]);

  const badgeRankColor = (idx: number, isBot?: boolean) => {
    if (isBot) return 'bg-light-tertiary text-light-on-tertiary';
    if (idx === 0) return 'bg-light-primary text-light-on-primary';
    if (idx === 1) return 'bg-crimson-soft text-light-primary';
    return 'bg-light-surface-container text-light-on-surface-variant';
  };

  return (
    <div className="flex flex-col pb-6">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/75 backdrop-blur-2xl border-b border-light-outline-variant/50 px-4 py-3 lg:rounded-t-xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SealyMascot variant="wave" size="md" />
            <div>
              <h1 className="font-headline text-title-lg text-light-on-surface">Ranks</h1>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                WEEK 49 · RESETS MON
              </p>
            </div>
          </div>

          {/* Seeker Verified Filter Toggle */}
          <button
            type="button"
            aria-pressed={seekerOnly}
            onClick={() => setSeekerOnly((v) => !v)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full active:scale-[0.97] transition-all cursor-pointer ${
              seekerOnly
                ? 'bg-light-primary text-light-on-primary shadow-[0_4px_12px_rgba(147,0,25,0.18)]'
                : 'bg-light-surface-container-lowest/80 border border-light-outline-variant/60 text-light-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              verified
            </span>
            <span className="font-label text-label-sm whitespace-nowrap">Seeker Only</span>
          </button>
        </div>
      </header>

      <div className="relative z-10 px-4 pt-4 flex flex-col gap-4">
        {/* Horizon Filter Chips */}
        <section
          aria-label="Leaderboard horizons"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
        >
          {HORIZONS.map((hr) => (
            <button
              key={hr.id}
              type="button"
              onClick={() => setSelectedHorizon(hr.id)}
              className={`px-3 py-1.5 rounded-full font-mono text-mono-sm cursor-pointer transition-colors ${
                selectedHorizon === hr.id
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest/75 border border-light-outline-variant/60 text-light-on-surface'
              }`}
            >
              {hr.label}
            </button>
          ))}
        </section>

        {/* Your Edge vs Engine Spotlight */}
        <section aria-label="Your rank and edge versus Engine" className="animate-enter-1">
          <article className="relative overflow-hidden rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-2xl border border-crimson/25 p-4 shadow-[0_12px_36px_rgba(147,0,25,0.09)] flex flex-col gap-2.5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-24 bg-light-surface-bright/50 blur-md animate-sheen z-0"
            />

            <header className="relative z-10 flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                @{myStats.handle} · #{myStats.rank}
              </span>
              <span className="font-mono text-mono-sm text-success tabular-nums">
                ▲ 13 today
              </span>
            </header>

            <div className="relative z-10 grid grid-cols-3 gap-2 rounded-md bg-light-surface-container-low/75 p-3">
              <div>
                <p className="font-mono text-mono-sm text-light-on-surface-variant">
                  ACCURACY
                </p>
                <p className="font-mono text-headline-md text-light-on-surface tabular-nums">
                  {myStats.accuracyPct.toFixed(1)}%
                </p>
              </div>
              <div>
                <p className="font-mono text-mono-sm text-light-on-surface-variant">
                  EDGE
                </p>
                <p
                  className={`font-mono text-headline-md tabular-nums ${
                    myStats.edgePct >= 0 ? 'text-success' : 'text-light-primary'
                  }`}
                >
                  {myStats.edgePct >= 0 ? '+' : ''}
                  {myStats.edgePct.toFixed(1)}%
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-mono-sm text-light-on-surface-variant">
                  CALLS
                </p>
                <p className="font-mono text-headline-md text-light-on-surface tabular-nums">
                  N={myStats.totalN}
                </p>
              </div>
            </div>
          </article>
        </section>

        {/* Leaderboard Rows */}
        <section aria-label="Top callers" className="flex flex-col gap-2">
          {visibleCallers.map((caller, idx) => {
            const stats = caller.byHorizon[selectedHorizon];
            const isFollowing = followedIds.includes(caller.id);
            const isBot = Boolean(caller.isBot);

            return (
              <motion.div
                key={caller.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.045, type: 'spring', stiffness: 360, damping: 28 }}
                className="flex flex-col gap-1.5"
              >
                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.985 }}
                  type="button"
                  onClick={() =>
                    setActiveCaller((prev) => (prev?.id === caller.id ? null : caller))
                  }
                  className={`w-full text-left rounded-md backdrop-blur-xl p-3 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    isBot
                      ? 'bg-light-tertiary-container/45 border border-light-tertiary/30'
                      : idx === 0
                      ? 'bg-light-surface-container-lowest/80 border border-crimson/25 shadow-[0_6px_24px_rgba(147,0,25,0.06)]'
                      : 'bg-light-surface-container-lowest/75 border border-light-outline-variant/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-mono-sm tabular-nums shrink-0 ${badgeRankColor(
                        idx,
                        isBot
                      )}`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="font-headline text-title-md text-light-on-surface truncate">
                          {caller.displayAddress}
                        </span>
                        {caller.isSeekerVerified && !isBot && (
                          <span
                            className="material-symbols-outlined text-[14px] text-light-primary"
                            aria-hidden="true"
                          >
                            verified
                          </span>
                        )}
                        {isBot && (
                          <span className="px-1.5 py-0.5 rounded-full bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-sm">
                            BOT
                          </span>
                        )}
                        {isFollowing && (
                          <span className="font-mono text-mono-sm text-success">
                            · Following
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        N={stats.n} ·{' '}
                        {isBot ? '24/7 oracle' : `${caller.streakW}W streak`}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`font-mono text-mono-md tabular-nums ${
                        stats.edgePct > 0
                          ? 'text-success'
                          : isBot
                          ? 'text-light-on-surface'
                          : 'text-light-on-surface'
                      }`}
                    >
                      {stats.accuracyPct.toFixed(1)}%
                    </p>
                    <p
                      className={`font-mono text-mono-sm tabular-nums ${
                        stats.edgePct > 0
                          ? 'text-success'
                          : stats.edgePct < 0
                          ? 'text-light-primary'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {isBot
                        ? '0.0% base'
                        : `${stats.edgePct >= 0 ? '+' : ''}${stats.edgePct.toFixed(1)}% edge`}
                    </p>
                  </div>
                </motion.button>

                {/* Inline Caller Quick Drawer */}
                <AnimatePresence>
                  {activeCaller?.id === caller.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -6 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden rounded-md bg-light-surface-container-low/85 border border-light-outline-variant/60 p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-mono-sm text-light-on-surface-variant">
                          Avg Safety {caller.avgGrade} · Calls:{' '}
                          {caller.favoriteAssets.join(', ')}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {caller.favoriteAssets.slice(0, 2).map((tk) => (
                            <button
                              key={tk}
                              type="button"
                              onClick={() => onSelectAsset(tk.toLowerCase())}
                              className="font-mono text-mono-sm text-light-primary hover:underline cursor-pointer"
                            >
                              Check ${tk} →
                            </button>
                          ))}
                        </div>
                      </div>
                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        type="button"
                        onClick={() => onToggleFollow(caller.id)}
                        className={`shrink-0 px-3.5 py-1.5 rounded-full font-label text-label-sm cursor-pointer ${
                          isFollowing
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-light-primary text-light-on-primary'
                        }`}
                      >
                        {isFollowing ? 'Following ✓' : 'Follow'}
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </section>

        <footer className="pt-1 text-center">
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Min N=10 · Data by CoinGecko
          </p>
        </footer>
      </div>
    </div>
  );
};
