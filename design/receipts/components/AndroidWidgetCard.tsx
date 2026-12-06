import React from 'react';
import { SealedCall } from '../types';
import {
  computeDirectionalPnlPct,
  formatCountdown,
  formatSignedPct,
} from '../utils/solana';
import { SealyMascot } from './SealyMascot';

interface AndroidWidgetCardProps {
  openCalls: SealedCall[];
  walletHandle: string;
  onSelectCallAsset: (assetId: string) => void;
  onClose?: () => void;
}

export const AndroidWidgetCard: React.FC<AndroidWidgetCardProps> = ({
  openCalls,
  walletHandle,
  onSelectCallAsset,
  onClose,
}) => {
  return (
    <article className="relative overflow-hidden w-full max-w-[360px] rounded-xl bg-light-surface-container-lowest/85 backdrop-blur-2xl border border-crimson/25 p-4 shadow-[0_14px_38px_rgba(147,0,25,0.12)] flex flex-col gap-3">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-24 bg-light-surface-bright/50 blur-md animate-sheen z-0"
      />

      {/* Widget Header */}
      <header className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <SealyMascot variant="wave" size="sm" orbit={false} />
          <span className="font-headline text-title-md font-bold text-light-on-surface">
            MacroStrategy
          </span>
          <span className="inline-flex items-center justify-center w-4 h-4 rounded-[3px] bg-[#F7931A] text-white font-mono text-[9px] font-bold leading-none">
            M
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {openCalls.length} OPEN
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close widget preview"
              className="w-6 h-6 rounded-full bg-light-surface-container-low text-light-on-surface-variant flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>
      </header>

      {/* Open Calls Compact Rows */}
      <div className="relative z-10 flex flex-col gap-1.5">
        {openCalls.slice(0, 3).map((call) => {
          const pnl = computeDirectionalPnlPct(
            call.side,
            call.entryPrice,
            call.currentPrice
          );
          return (
            <button
              key={call.id}
              type="button"
              onClick={() => onSelectCallAsset(call.assetId)}
              className="w-full text-left rounded-md bg-light-surface-container-low/80 border border-light-outline-variant/40 px-3 py-2 flex items-center justify-between hover:border-crimson/35 transition-colors cursor-pointer"
            >
              <div>
                <p className="font-headline text-title-md text-light-on-surface">
                  {call.ticker} · {call.side}
                </p>
                <p className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {formatCountdown(call.remainingSecs)}
                </p>
              </div>
              <p
                className={`font-mono text-headline-md tabular-nums ${
                  pnl >= 0 ? 'text-success' : 'text-light-primary'
                }`}
              >
                {formatSignedPct(pnl)}
              </p>
            </button>
          );
        })}

        {openCalls.length === 0 && (
          <div className="rounded-md bg-light-surface-container-low/75 px-3 py-3 text-center">
            <p className="font-mono text-mono-sm text-light-on-surface-variant">
              No active calls in widget
            </p>
          </div>
        )}
      </div>

      <footer className="relative z-10 flex items-center justify-between pt-2 border-t border-light-outline-variant/40">
        <span className="font-mono text-mono-sm text-light-on-surface-variant">
          @{walletHandle}
        </span>
        <span className="font-mono text-mono-sm text-light-on-surface-variant">
          CoinGecko · Android Widget
        </span>
      </footer>
    </article>
  );
};
