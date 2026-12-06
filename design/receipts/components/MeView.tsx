import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SealedCall } from '../types';
import { WalletConnectionState } from '../utils/phantom';
import { computeDirectionalPnlPct, formatSignedPct } from '../utils/solana';
import { PhantomLogo } from './PhantomWalletModal';
import { SealyMascot } from './SealyMascot';

interface MeViewProps {
  walletHandle: string;
  wallet: WalletConnectionState;
  devnetSol: number;
  resolvedCalls: SealedCall[];
  pushEnabled: boolean;
  widgetEnabled: boolean;
  onOpenPhantomModal: () => void;
  onRequestAirdrop: () => void;
  onTogglePush: () => void;
  onToggleWidget: () => void;
  onTriggerTestPush: () => void;
  onOpenWidgetModal: () => void;
  onOpenDailyRecap: () => void;
  onShareReceipt: (call: SealedCall) => void;
}

export const MeView: React.FC<MeViewProps> = ({
  walletHandle,
  wallet,
  devnetSol,
  resolvedCalls,
  pushEnabled,
  widgetEnabled,
  onOpenPhantomModal,
  onRequestAirdrop,
  onTogglePush,
  onToggleWidget,
  onTriggerTestPush,
  onOpenWidgetModal,
  onOpenDailyRecap,
  onShareReceipt,
}) => {
  const [section, setSection] = useState<'overview' | 'settings'>('overview');
  const [airdropSent, setAirdropSent] = useState(false);

  const handleAirdropClick = () => {
    onRequestAirdrop();
    setAirdropSent(true);
    setTimeout(() => setAirdropSent(false), 1800);
  };

  const myResolved = resolvedCalls.filter((c) => c.isMine);
  const winsCount = myResolved.filter((c) => c.outcome !== 'SEALED MISS').length;
  const totalN = 20 + myResolved.length;
  const totalWins = 14 + winsCount;
  const winRatePct = totalN > 0 ? (totalWins / totalN) * 100 : 70.0;

  const scoredCalls = myResolved.map((call) => ({
    call,
    pnl: computeDirectionalPnlPct(
      call.side,
      call.entryPrice,
      call.exitPrice ?? call.currentPrice
    ),
  }));
  const bestCallEntry = scoredCalls.reduce(
    (acc, cur) => (!acc || cur.pnl > acc.pnl ? cur : acc),
    scoredCalls[0]
  );

  // SVG Ring math
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(100, Math.max(0, winRatePct)) / 100);

  return (
    <div className="flex flex-col pb-8">
      {/* Clean Minimal Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/80 backdrop-blur-2xl border-b border-light-outline-variant/45 px-4 py-3 lg:rounded-t-xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <SealyMascot variant="stamp" size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h1 className="font-headline text-title-lg text-light-on-surface truncate">
                  @{walletHandle}
                </h1>
                <span
                  className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                  aria-hidden="true"
                >
                  verified
                </span>
              </div>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                Rank #28 · 0 Deletes
              </p>
            </div>
          </div>

          {/* Phantom Wallet Status Pill */}
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={onOpenPhantomModal}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border shadow-sm cursor-pointer transition-colors ${
              wallet.connected
                ? 'bg-[#AB9FF2]/18 border-[#AB9FF2]/55 text-[#512DA8]'
                : 'bg-[#512DA8] border-[#512DA8] text-white'
            }`}
          >
            <PhantomLogo className="w-4 h-4 rounded-sm shrink-0" />
            <span className="font-mono text-[11px] font-bold whitespace-nowrap">
              {wallet.connected ? wallet.shortAddress : 'Connect Phantom'}
            </span>
          </motion.button>
        </div>
      </header>

      <div className="relative z-10 px-4 pt-4 flex flex-col gap-5">
        {/* Clean 2-Tab Segmented Switcher (Reduces visual overload) */}
        <div
          role="tablist"
          aria-label="Profile sections"
          className="grid grid-cols-2 p-1 rounded-full bg-light-surface-container/75 backdrop-blur-lg border border-light-outline-variant/50 gap-1"
        >
          {(
            [
              { id: 'overview', label: 'Resumen' },
              { id: 'settings', label: 'Wallet & Ajustes' },
            ] as const
          ).map((tab) => {
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSection(tab.id)}
                className={`relative py-2 rounded-full font-label text-label-lg transition-colors cursor-pointer ${
                  active
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="profileSectionPill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-light-surface-container-lowest shadow-sm -z-10"
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {section === 'overview' ? (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-4"
            >
              {/* Single Airy Hero Performance Card with Animated Win-Rate Ring */}
              <motion.article
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                className="relative overflow-hidden rounded-2xl bg-light-surface-container-lowest/85 backdrop-blur-2xl border border-crimson/20 p-5 shadow-[0_14px_38px_rgba(147,0,25,0.08)] flex items-center justify-between gap-4"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-24 bg-light-surface-bright/45 blur-md animate-sheen z-0"
                />

                {/* Animated Circular Win Rate Gauge */}
                <div className="relative z-10 flex items-center gap-4">
                  <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90">
                      <circle
                        cx="40"
                        cy="40"
                        r={radius}
                        fill="none"
                        stroke="#FBE3E2"
                        strokeWidth="7"
                      />
                      <motion.circle
                        cx="40"
                        cy="40"
                        r={radius}
                        fill="none"
                        stroke="#15803D"
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: dashOffset }}
                        transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-mono text-[15px] font-bold text-success tabular-nums leading-none">
                        {winRatePct.toFixed(0)}%
                      </span>
                      <span className="font-mono text-[9px] text-light-on-surface-variant mt-0.5">
                        WIN
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-[10px] tracking-wider text-light-primary uppercase">
                      Onchain Record · N={totalN}
                    </span>
                    <p className="font-headline text-[22px] leading-tight text-light-on-surface">
                      4W Streak
                    </p>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant">
                      Avg Safety A- · +6.4% edge
                    </p>
                  </div>
                </div>
              </motion.article>

              {/* Best Call Spotlight with 1-tap Collectible Share Card CTA */}
              {bestCallEntry && (
                <motion.article
                  whileHover={{ y: -2 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                  className="rounded-2xl bg-gradient-to-br from-light-surface-container-lowest/90 to-crimson-soft/45 backdrop-blur-xl border border-crimson/20 p-4 shadow-sm flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] tracking-wider text-success font-bold uppercase">
                      Top Sealed Call
                    </span>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <h2 className="font-headline text-headline-md text-light-on-surface truncate">
                        ${bestCallEntry.call.ticker}
                      </h2>
                      <span className="font-mono text-title-md font-bold text-success tabular-nums">
                        {formatSignedPct(bestCallEntry.pnl)}
                      </span>
                    </div>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant">
                      {bestCallEntry.call.side} · {bestCallEntry.call.horizon} · Memo {bestCallEntry.call.memoHash}
                    </p>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    onClick={() => onShareReceipt(bestCallEntry.call)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-primary text-light-on-primary shadow-[0_8px_20px_rgba(147,0,25,0.24)] font-label text-label-sm cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      ios_share
                    </span>
                    <span>Card</span>
                  </motion.button>
                </motion.article>
              )}

              {/* Compact Recent Sealed Receipts (Tap any to share card) */}
              {myResolved.length > 0 && (
                <section aria-label="Recent sealed receipts" className="flex flex-col gap-2">
                  <div className="flex items-center justify-between px-1">
                    <h2 className="font-headline text-title-md text-light-on-surface">
                      Recibos Recientes
                    </h2>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      Toca para compartir
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    {myResolved.slice(0, 3).map((call, idx) => {
                      const pnl = computeDirectionalPnlPct(
                        call.side,
                        call.entryPrice,
                        call.exitPrice ?? call.currentPrice
                      );
                      const isPositive = pnl >= 0;
                      return (
                        <motion.button
                          key={call.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.06 }}
                          whileTap={{ scale: 0.98 }}
                          type="button"
                          onClick={() => onShareReceipt(call)}
                          className="w-full text-left rounded-xl bg-light-surface-container-lowest/80 backdrop-blur-xl border border-light-outline-variant/55 p-3.5 hover:border-crimson/35 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="font-headline text-title-md text-light-on-surface truncate">
                              ${call.ticker} · {call.side} {call.horizon}
                            </p>
                            <p className="font-mono text-mono-sm text-light-on-surface-variant">
                              {call.outcome} · {call.memoHash}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`font-mono text-title-md font-bold tabular-nums ${
                                isPositive ? 'text-success' : 'text-light-primary'
                              }`}
                            >
                              {formatSignedPct(pnl)}
                            </span>
                            <span
                              className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
                              aria-hidden="true"
                            >
                              ios_share
                            </span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </section>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-4"
            >
              {/* Dedicated Phantom Wallet Card */}
              <article className="rounded-2xl bg-light-surface-container-lowest/85 backdrop-blur-xl border border-[#AB9FF2]/45 p-4 shadow-sm flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <PhantomLogo className="w-9 h-9 rounded-xl shadow-sm" />
                    <div>
                      <p className="font-headline text-title-md text-light-on-surface">
                        Phantom Wallet
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {wallet.connected
                          ? `${wallet.shortAddress} · ${devnetSol.toFixed(2)} SOL`
                          : 'No conectada · Devnet listo'}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    onClick={onOpenPhantomModal}
                    className="px-3.5 py-1.5 rounded-full bg-[#512DA8] text-white font-label text-label-sm cursor-pointer"
                  >
                    {wallet.connected ? 'Gestionar' : 'Conectar'}
                  </motion.button>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant/40">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    Saldo Devnet: {devnetSol.toFixed(2)} SOL
                  </span>
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    onClick={handleAirdropClick}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-crimson-soft text-light-primary font-label text-label-sm cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      water_drop
                    </span>
                    {airdropSent ? 'Enviado +1 SOL!' : '+1 Devnet SOL'}
                  </motion.button>
                </div>
              </article>

              {/* Clean Preferences List */}
              <article className="rounded-2xl bg-light-surface-container-lowest/80 backdrop-blur-xl border border-light-outline-variant/60 p-4 shadow-sm flex flex-col gap-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-primary"
                      aria-hidden="true"
                    >
                      notifications_active
                    </span>
                    <span className="font-label text-label-lg text-light-on-surface">
                      5m Resolve Push
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onTriggerTestPush}
                      className="font-mono text-mono-sm text-light-primary hover:underline cursor-pointer"
                    >
                      Test
                    </button>
                    <motion.button
                      whileTap={{ scale: 0.92 }}
                      type="button"
                      onClick={onTogglePush}
                      className={`px-2.5 py-0.5 rounded-full font-mono text-mono-sm cursor-pointer ${
                        pushEnabled
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {pushEnabled ? 'ON' : 'OFF'}
                    </motion.button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-light-outline-variant/40">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-primary"
                      aria-hidden="true"
                    >
                      widgets
                    </span>
                    <span className="font-label text-label-lg text-light-on-surface">
                      Android PnL Widget
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onOpenWidgetModal}
                      className="font-mono text-mono-sm text-light-primary hover:underline cursor-pointer"
                    >
                      Preview
                    </button>
                    <motion.button
                      whileTap={{ scale: 0.92 }}
                      type="button"
                      onClick={onToggleWidget}
                      className={`px-2.5 py-0.5 rounded-full font-mono text-mono-sm cursor-pointer ${
                        widgetEnabled
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {widgetEnabled ? 'ON' : 'OFF'}
                    </motion.button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-light-outline-variant/40">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-primary"
                      aria-hidden="true"
                    >
                      summarize
                    </span>
                    <span className="font-label text-label-lg text-light-on-surface">
                      00:00 UTC Daily Recap
                    </span>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    type="button"
                    onClick={onOpenDailyRecap}
                    className="px-3 py-0.5 rounded-full bg-crimson-soft text-light-primary font-mono text-mono-sm cursor-pointer"
                  >
                    Ver
                  </motion.button>
                </div>
              </article>
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="pt-1 text-center">
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Data by CoinGecko · Solana + Phantom · 0 Deletes
          </p>
        </footer>
      </div>
    </div>
  );
};
