import React, { useState } from 'react';
import { CallSide, SealedCall } from '../types';
import { formatAssetPrice, formatCountdown } from '../utils/solana';
import { SealyMascot } from './SealyMascot';

interface FadeCosignModalProps {
  call: SealedCall;
  onClose: () => void;
  onCommitStance: (callId: string, stance: 'cosign' | 'fade') => string;
}

export const FadeCosignModal: React.FC<FadeCosignModalProps> = ({
  call,
  onClose,
  onCommitStance,
}) => {
  const [sealedInfo, setSealedInfo] = useState<{ label: string; memo: string } | null>(
    null
  );

  const oppositeSide: CallSide = call.side === 'BULL' ? 'BEAR' : 'BULL';
  const totalVotes = Math.max(1, call.coSigns + call.fades);
  const coSignPct = Math.round((call.coSigns / totalVotes) * 100);

  const handleAction = (stance: 'cosign' | 'fade') => {
    const memo = onCommitStance(call.id, stance);
    setSealedInfo({
      label: stance === 'cosign' ? 'CO-SIGNED · SEALED' : 'FADED · SEALED',
      memo,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Fade or Co-sign call"
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-background/35 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <article
        onClick={(e) => e.stopPropagation()}
        className="relative overflow-hidden w-full max-w-[360px] rounded-xl bg-light-surface-container-lowest/95 backdrop-blur-2xl border-2 border-crimson/30 p-4 shadow-[0_18px_44px_rgba(147,0,25,0.18)] flex flex-col gap-3.5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-24 bg-light-surface-bright/50 blur-md animate-sheen z-0"
        />

        {/* Target Caller Header */}
        <header className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <SealyMascot variant="stamp" size="md" orbit={false} />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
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
              </div>
              <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate">
                {call.ticker} · {call.side} {call.horizon} ·{' '}
                {formatAssetPrice(call.entryPrice)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2 py-0.5 rounded-full bg-crimson-soft text-light-primary font-mono text-mono-sm tabular-nums">
              {formatCountdown(call.remainingSecs)}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-7 h-7 rounded-full bg-light-surface-container-low text-light-on-surface-variant flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </header>

        {/* Visual Tug-of-War Bar */}
        <div className="relative z-10 flex flex-col gap-1.5 rounded-md bg-light-surface-container-low/75 p-3">
          <div className="flex items-center justify-between font-mono text-mono-sm tabular-nums">
            <span className="text-success">{call.coSigns} CO-SIGNS</span>
            <span className="text-light-primary">{call.fades} FADES</span>
          </div>
          <div className="w-full h-2 rounded-full bg-crimson-soft overflow-hidden flex">
            <div
              className="h-full bg-success rounded-l-full transition-all duration-300"
              style={{ width: `${coSignPct}%` }}
            />
          </div>
        </div>

        {/* 1-Tap Action Buttons */}
        <div className="relative z-10 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleAction('cosign')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-full bg-success text-on-success shadow-sm active:scale-[0.97] transition-transform cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              handshake
            </span>
            <span className="font-label text-label-lg">Co-sign</span>
          </button>

          <button
            type="button"
            onClick={() => handleAction('fade')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-full bg-light-primary text-light-on-primary shadow-[0_8px_20px_rgba(147,0,25,0.22)] active:scale-[0.97] transition-transform cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              bolt
            </span>
            <span className="font-label text-label-lg">Fade → {oppositeSide}</span>
          </button>
        </div>

        {/* Sealed Feedback */}
        {sealedInfo && (
          <div className="relative z-10 animate-stamp rounded-md bg-light-surface-container-lowest border-2 border-crimson px-3 py-2 flex items-center justify-between">
            <span className="font-headline text-title-md text-crimson">
              {sealedInfo.label}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              Memo {sealedInfo.memo}
            </span>
          </div>
        )}
      </article>
    </div>
  );
};
