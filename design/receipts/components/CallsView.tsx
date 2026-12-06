import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SealedCall } from '../types';
import {
  computeDirectionalPnlPct,
  formatAssetPrice,
  formatCountdown,
  formatSignedPct,
} from '../utils/solana';
import { SealyMascot } from './SealyMascot';

interface CallsViewProps {
  calls: SealedCall[];
  walletHandle: string;
  streakW: number;
  edgePct: number;
  onSelectCallForFade: (call: SealedCall) => void;
  onResolveCallNow: (callId: string) => void;
  onInspectReceipt: (call: SealedCall) => void;
  onShareReceipt: (call: SealedCall) => void;
  onReCallAsset: (assetId: string) => void;
}

export const CallsView: React.FC<CallsViewProps> = ({
  calls,
  walletHandle,
  streakW,
  edgePct,
  onSelectCallForFade,
  onResolveCallNow,
  onInspectReceipt,
  onShareReceipt,
  onReCallAsset,
}) => {
  const [activeTab, setActiveTab] = useState<'open' | 'resolved'>('open');

  const myOpenCalls = calls.filter((c) => c.isMine && c.outcome === 'OPEN');
  const communityOpenCalls = calls.filter((c) => !c.isMine && c.outcome === 'OPEN');
  const resolvedCalls = calls.filter((c) => c.outcome !== 'OPEN');
  const featuredResolved = resolvedCalls[0];

  const handleShareReceipt = (call: SealedCall) => {
    onShareReceipt(call);
  };

  return (
    <div className="flex flex-col pb-6">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/75 backdrop-blur-2xl border-b border-light-outline-variant/50 px-4 py-3 lg:rounded-t-xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SealyMascot variant="stamp" size="md" />
            <div>
              <h1 className="font-headline text-title-lg text-light-on-surface">Calls</h1>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {streakW}W streak · {edgePct >= 0 ? '+' : ''}
                {edgePct.toFixed(1)}% edge
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-surface-container-lowest/80 border border-light-outline-variant/60 font-mono text-mono-sm text-light-on-surface tabular-nums">
            {walletHandle}
          </span>
        </div>
      </header>

      <div className="relative z-10 px-4 pt-4 flex flex-col gap-4">
        {/* Tabs: Open vs Resolved */}
        <div className="w-full">
          <div
            role="tablist"
            aria-label="Call status"
            className="grid grid-cols-2 p-1 rounded-full bg-light-surface-container/70 backdrop-blur-lg border border-light-outline-variant/50 gap-1"
          >
            {(
              [
                { id: 'open', label: `Open (${myOpenCalls.length})` },
                { id: 'resolved', label: `Resolved (${resolvedCalls.length})` },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-1.5 rounded-full transition-colors cursor-pointer ${
                    active
                      ? 'text-light-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="callsTabPill"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-light-surface-container-lowest shadow-sm -z-10"
                    />
                  )}
                  <span className="font-label text-label-lg">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'open' ? (
              <motion.div
                key="calls-open"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="mt-4 flex flex-col gap-3"
              >
                {myOpenCalls.map((call, idx) => {
                  const pnl = computeDirectionalPnlPct(
                    call.side,
                    call.entryPrice,
                    call.currentPrice
                  );
                  const isPositive = pnl >= 0;
                  return (
                    <motion.article
                      key={call.id}
                      initial={{ opacity: 0, y: 14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: idx * 0.05, type: 'spring', stiffness: 360, damping: 28 }}
                      whileHover={{ y: -2 }}
                      className="rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-2xl border border-light-outline-variant/60 p-4 shadow-[0_8px_32px_rgba(147,0,25,0.08)] flex flex-col gap-3"
                    >
                      <header className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="relative inline-flex items-center justify-center w-2.5 h-2.5 shrink-0"
                            aria-hidden="true"
                          >
                            <span className="absolute inline-flex h-full w-full rounded-full bg-success animate-pulse-ring" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
                          </span>
                          <h2 className="font-headline text-title-lg text-light-on-surface truncate">
                            {call.ticker} · {call.side} {call.horizon}
                          </h2>
                        </div>
                        <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                          {formatCountdown(call.remainingSecs)}
                        </span>
                      </header>

                      <div className="flex items-baseline justify-between">
                        <div>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            LIVE PNL
                          </p>
                          <p
                            className={`font-mono text-display-lg-mobile tabular-nums ${
                              isPositive ? 'text-success' : 'text-light-primary'
                            }`}
                          >
                            {formatSignedPct(pnl)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                            {formatAssetPrice(call.entryPrice)}
                          </p>
                          <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                            → {formatAssetPrice(call.currentPrice)}
                          </p>
                        </div>
                      </div>

                      <footer className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/40">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {call.coSigns} co-signs · {call.fades} fades · {call.conviction}x Seal
                        </span>
                        <div className="flex items-center gap-1.5">
                          <motion.button
                            whileTap={{ scale: 0.92 }}
                            type="button"
                            onClick={() => handleShareReceipt(call)}
                            aria-label="Share receipt card"
                            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-surface-container-low border border-light-outline-variant/50 text-light-primary hover:bg-crimson-soft cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                              ios_share
                            </span>
                          </motion.button>
                          <motion.button
                            whileTap={{ scale: 0.94 }}
                            type="button"
                            onClick={() => onResolveCallNow(call.id)}
                            className="px-2.5 py-1 rounded-full bg-crimson-soft text-light-primary font-label text-label-sm hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer"
                          >
                            Resolve Now
                          </motion.button>
                        </div>
                      </footer>
                    </motion.article>
                  );
                })}

                {myOpenCalls.length === 0 && (
                  <div className="rounded-lg bg-light-surface-container-lowest/75 border border-light-outline-variant/60 p-5 text-center">
                    <p className="font-headline text-title-md text-light-on-surface">
                      No open calls yet
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                      Pick a stock, RWA, or token from the Tape to seal your next call.
                    </p>
                  </div>
                )}

                {/* Community Open Calls to Fade / Co-sign */}
                {communityOpenCalls.length > 0 && (
                  <section aria-label="Community calls to fade or co-sign" className="pt-1 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-headline text-title-md text-light-on-surface">
                        Active Crowd Calls
                      </h3>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        Tap to Fade / Co-sign
                      </span>
                    </div>
                    {communityOpenCalls.map((call, idx) => {
                      const pnl = computeDirectionalPnlPct(
                        call.side,
                        call.entryPrice,
                        call.currentPrice
                      );
                      return (
                        <motion.button
                          key={call.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.98 }}
                          type="button"
                          onClick={() => onSelectCallForFade(call)}
                          className="w-full text-left rounded-md bg-light-surface-container-lowest/80 backdrop-blur-xl border border-light-outline-variant/60 p-3 hover:border-crimson/35 transition-colors cursor-pointer flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-headline text-title-md text-light-on-surface truncate">
                                @{call.callerHandle}
                              </span>
                              {call.callerVerified && (
                                <span
                                  className="material-symbols-outlined text-[14px] text-light-primary"
                                  aria-hidden="true"
                                >
                                  verified
                                </span>
                              )}
                              {call.userStance && (
                                <span className="font-mono text-mono-sm text-light-primary">
                                  · {call.userStance === 'cosign' ? 'Co-signed' : 'Faded'}
                                </span>
                              )}
                            </div>
                            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                              {call.ticker} · {call.side} {call.horizon} · {call.coSigns} vs {call.fades}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <span
                              className={`font-mono text-mono-md tabular-nums ${
                                pnl >= 0 ? 'text-success' : 'text-light-primary'
                              }`}
                            >
                              {formatSignedPct(pnl)}
                            </span>
                            <p className="font-mono text-mono-sm text-light-primary">
                              Fade / Co-sign
                            </p>
                          </div>
                        </motion.button>
                      );
                    })}
                  </section>
                )}

                {/* Featured Resolved Receipt Preview */}
                {featuredResolved && (
                  <div className="pt-1">
                    <motion.article
                      whileHover={{ y: -2 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                      className="relative overflow-hidden rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-2xl border-2 border-crimson/35 p-4 shadow-[0_14px_40px_rgba(147,0,25,0.12)] flex flex-col gap-3"
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 w-24 bg-light-surface-bright/50 blur-md animate-sheen z-0"
                      />

                      {/* Crimson Wax-Seal Stamp */}
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                            @{featuredResolved.callerHandle} · Verified
                          </span>
                          <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5 truncate">
                            {featuredResolved.ticker} · {featuredResolved.side}{' '}
                            {featuredResolved.horizon}
                          </h3>
                        </div>
                        <motion.div
                          initial={{ scale: 1.5, rotate: -14 }}
                          animate={{ scale: 1, rotate: -4 }}
                          transition={{ type: 'spring', stiffness: 340, damping: 18 }}
                          className={`shrink-0 px-3 py-1 rounded-sm border-2 font-headline text-label-sm tracking-wide shadow-sm ${
                            featuredResolved.outcome === 'SEALED MISS'
                              ? 'border-light-primary bg-light-error-container text-light-primary'
                              : 'border-crimson bg-crimson-soft text-crimson'
                          }`}
                        >
                          {featuredResolved.outcome}
                        </motion.div>
                      </div>

                      <div className="relative z-10 grid grid-cols-3 gap-2 rounded-md bg-light-surface-container-low/75 p-3">
                        <div>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            SEALED
                          </p>
                          <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
                            {formatAssetPrice(featuredResolved.entryPrice)}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            EXIT
                          </p>
                          <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
                            {formatAssetPrice(
                              featuredResolved.exitPrice ?? featuredResolved.currentPrice
                            )}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            PNL
                          </p>
                          {(() => {
                            const pnl = computeDirectionalPnlPct(
                              featuredResolved.side,
                              featuredResolved.entryPrice,
                              featuredResolved.exitPrice ?? featuredResolved.currentPrice
                            );
                            return (
                              <p
                                className={`font-mono text-mono-md tabular-nums ${
                                  pnl >= 0 ? 'text-success' : 'text-light-primary'
                                }`}
                              >
                                {formatSignedPct(pnl)}
                              </p>
                            );
                          })()}
                        </div>
                      </div>

                      <div className="relative z-10 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => onInspectReceipt(featuredResolved)}
                          className="font-mono text-mono-sm text-light-primary hover:underline tabular-nums cursor-pointer"
                        >
                          Memo {featuredResolved.memoHash} ↗
                        </button>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant">
                          CoinGecko
                        </span>
                      </div>

                      <footer className="relative z-10 flex items-center gap-2 pt-2 border-t border-light-outline-variant/40">
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => handleShareReceipt(featuredResolved)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary shadow-[0_6px_16px_rgba(147,0,25,0.22)] cursor-pointer"
                        >
                          <span
                            className="material-symbols-outlined text-[18px]"
                            aria-hidden="true"
                          >
                            ios_share
                          </span>
                          <span className="font-label text-label-lg">
                            Share Receipt Card
                          </span>
                        </motion.button>
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => onReCallAsset(featuredResolved.assetId)}
                          className="px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface cursor-pointer"
                        >
                          <span className="font-label text-label-lg">Re-call</span>
                        </motion.button>
                      </footer>
                    </motion.article>
                  </div>
                )}
              </motion.div>
            ) : (
              /* Resolved History Panel */
              <motion.div
                key="calls-resolved"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="mt-4 flex flex-col gap-2"
              >
                {resolvedCalls.map((call, idx) => {
                  const pnl = computeDirectionalPnlPct(
                    call.side,
                    call.entryPrice,
                    call.exitPrice ?? call.currentPrice
                  );
                  const isWin = call.outcome !== 'SEALED MISS';
                  return (
                    <motion.div
                      key={call.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      whileHover={{ y: -1 }}
                      className="w-full rounded-md bg-light-surface-container-lowest/75 backdrop-blur-xl border border-light-outline-variant/60 p-3 flex items-center justify-between gap-2 hover:border-crimson/35 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onInspectReceipt(call)}
                        className="flex-1 text-left cursor-pointer"
                      >
                        <h3 className="font-headline text-title-md text-light-on-surface">
                          {call.ticker} · {call.side} {call.horizon}
                        </h3>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {call.resolvedAtLabel || call.createdAtLabel} · Memo {call.memoHash}
                        </p>
                      </button>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="text-right">
                          <span
                            className={`font-label text-label-sm ${
                              isWin ? 'text-success' : 'text-light-primary'
                            }`}
                          >
                            {call.outcome}
                          </span>
                          <p
                            className={`font-mono text-mono-md tabular-nums ${
                              isWin ? 'text-success' : 'text-light-primary'
                            }`}
                          >
                            {formatSignedPct(pnl)}
                          </p>
                        </div>
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          type="button"
                          onClick={() => handleShareReceipt(call)}
                          aria-label={`Share ${call.ticker} receipt card`}
                          className="w-8 h-8 rounded-full bg-crimson-soft text-light-primary flex items-center justify-center cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            ios_share
                          </span>
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className="pt-1 text-center">
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Data by CoinGecko · Paper calls · 0 Deletes
          </p>
        </footer>
      </div>
    </div>
  );
};
