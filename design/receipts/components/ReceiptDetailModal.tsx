import React from 'react';
import { motion } from 'motion/react';
import { SealedCall } from '../types';
import {
  computeDirectionalPnlPct,
  formatAssetPrice,
  formatSignedPct,
} from '../utils/solana';

interface ReceiptDetailModalProps {
  call: SealedCall;
  onClose: () => void;
  onShareCard: (call: SealedCall) => void;
  onReCallAsset: (assetId: string) => void;
}

export const ReceiptDetailModal: React.FC<ReceiptDetailModalProps> = ({
  call,
  onClose,
  onShareCard,
  onReCallAsset,
}) => {
  const exitPrice = call.exitPrice ?? call.currentPrice;
  const pnl = computeDirectionalPnlPct(call.side, call.entryPrice, exitPrice);
  const isWin = call.outcome !== 'SEALED MISS';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Sealed Receipt Card"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-background/35 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.article
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 18 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="relative overflow-hidden w-full max-w-[380px] rounded-2xl bg-light-surface-container-lowest/95 backdrop-blur-2xl border-2 border-crimson/35 p-5 shadow-[0_20px_50px_rgba(147,0,25,0.18)] flex flex-col gap-3.5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-24 bg-light-surface-bright/50 blur-md animate-sheen z-0"
        />

        <header className="relative z-10 flex items-center justify-between gap-2">
          <div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              @{call.callerHandle} · Verified Onchain
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {call.ticker} · {call.side} {call.horizon}
            </h2>
          </div>
          <motion.div
            initial={{ scale: 1.7, opacity: 0, rotate: -14 }}
            animate={{ scale: 1, opacity: 1, rotate: -4 }}
            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
            className={`shrink-0 px-3 py-1 rounded-sm border-2 font-headline text-label-sm ${
              isWin
                ? 'border-crimson bg-crimson-soft text-crimson'
                : 'border-light-primary bg-light-error-container text-light-primary'
            }`}
          >
            {call.outcome}
          </motion.div>
        </header>

        <div className="relative z-10 grid grid-cols-3 gap-2 rounded-xl bg-light-surface-container-low/80 p-3">
          <div>
            <p className="font-mono text-mono-sm text-light-on-surface-variant">SEALED</p>
            <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {formatAssetPrice(call.entryPrice)}
            </p>
          </div>
          <div>
            <p className="font-mono text-mono-sm text-light-on-surface-variant">EXIT</p>
            <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {formatAssetPrice(exitPrice)}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-mono-sm text-light-on-surface-variant">PNL</p>
            <p
              className={`font-mono text-mono-md tabular-nums ${
                pnl >= 0 ? 'text-success' : 'text-light-primary'
              }`}
            >
              {formatSignedPct(pnl)}
            </p>
          </div>
        </div>

        {/* Solana Devnet Memo Proof */}
        <div className="relative z-10 rounded-xl bg-light-surface-container-low/60 border border-light-outline-variant/50 p-3 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-sm text-light-primary">
              SOLANA DEVNET MEMO
            </span>
            <span className="font-mono text-mono-sm text-success">VERIFIED ✓</span>
          </div>
          <p className="font-mono text-mono-sm text-light-on-surface break-all">
            {call.txSignature}
          </p>
          <p className="font-mono text-mono-sm text-light-on-surface-variant">
            Band ±{call.atrBandPct}% · {call.conviction}x Seal · Data by CoinGecko
          </p>
        </div>

        <footer className="relative z-10 flex items-center gap-2 pt-2 border-t border-light-outline-variant/40">
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => {
              onClose();
              onShareCard(call);
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary shadow-[0_6px_16px_rgba(147,0,25,0.22)] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              ios_share
            </span>
            <span className="font-label text-label-lg">Abrir Share Card</span>
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => {
              onClose();
              onReCallAsset(call.assetId);
            }}
            className="px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-on-surface cursor-pointer"
          >
            <span className="font-label text-label-lg">Re-call</span>
          </motion.button>
        </footer>
      </motion.article>
    </motion.div>
  );
};
