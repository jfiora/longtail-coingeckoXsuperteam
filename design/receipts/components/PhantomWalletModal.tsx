import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  buildPhantomBrowseDeepLink,
  getPhantomProvider,
  WalletConnectionState,
} from '../utils/phantom';

interface PhantomWalletModalProps {
  wallet: WalletConnectionState;
  walletHandle: string;
  devnetSol: number;
  onClose: () => void;
  onConnectPhantom: () => Promise<{ ok: boolean; error?: string }>;
  onConnectPreviewSession: () => void;
  onDisconnect: () => void;
  onRequestAirdrop: () => void;
}

export const PhantomLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 128 128" fill="none" className={className} aria-hidden="true">
    <rect width="128" height="128" rx="32" fill="#AB9FF2" />
    <path
      d="M100.6 66.2C97.8 84.1 81.9 97 62.6 97H35.5C32.7 97 30.6 94.4 31.2 91.7C35.8 70.1 52.8 31 76.2 31C92.5 31 103.5 47.4 100.6 66.2Z"
      fill="#FFFDF8"
    />
    <ellipse cx="64.5" cy="59.5" rx="4.5" ry="6.5" fill="#1F1A2E" />
    <ellipse cx="81.5" cy="59.5" rx="4.5" ry="6.5" fill="#1F1A2E" />
  </svg>
);

export const PhantomWalletModal: React.FC<PhantomWalletModalProps> = ({
  wallet,
  walletHandle,
  devnetSol,
  onClose,
  onConnectPhantom,
  onConnectPreviewSession,
  onDisconnect,
  onRequestAirdrop,
}) => {
  const [connecting, setConnecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const hasExtension = Boolean(getPhantomProvider());
  const deepLink = buildPhantomBrowseDeepLink();

  const handleConnectClick = async () => {
    setErrorMsg(null);
    setConnecting(true);
    const res = await onConnectPhantom();
    setConnecting(false);
    if (!res.ok) {
      setErrorMsg(
        res.error === 'PHANTOM_NOT_FOUND'
          ? 'Extensión Phantom no detectada en este navegador. Abre en Phantom Mobile o usa sesión Devnet.'
          : res.error || 'No se pudo conectar con Phantom.'
      );
    }
  };

  const handleCopyAddress = () => {
    if (!wallet.publicKey) return;
    navigator.clipboard?.writeText(wallet.publicKey).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Phantom Wallet"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-light-on-background/40 backdrop-blur-md p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[380px] rounded-2xl bg-light-surface-container-lowest/95 backdrop-blur-2xl border border-[#AB9FF2]/45 p-5 shadow-[0_24px_60px_rgba(81,45,168,0.2)] flex flex-col gap-4"
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <motion.div
              animate={{ rotate: [0, -6, 6, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <PhantomLogo className="w-10 h-10 shadow-md rounded-xl" />
            </motion.div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Phantom Wallet
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-[#AB9FF2]/25 text-[#512DA8] font-mono text-[10px] font-bold">
                  SOLANA
                </span>
              </div>
              <p className="font-mono text-mono-sm text-light-on-surface-variant">
                {wallet.connected
                  ? wallet.isLiveExtension
                    ? 'Live Extension Connected'
                    : 'Devnet Session Active'
                  : 'Sign onchain Memo seals'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close wallet dialog"
            className="w-8 h-8 rounded-full bg-light-surface-container flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {wallet.connected && wallet.publicKey ? (
          <div className="flex flex-col gap-3">
            {/* Connected Account Card */}
            <div className="rounded-xl bg-[#AB9FF2]/12 border border-[#AB9FF2]/35 p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  <span className="font-mono text-mono-sm text-[#512DA8] font-bold">
                    @{walletHandle}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant hover:text-[#512DA8] cursor-pointer"
                >
                  <span>{copied ? 'Copiado ✓' : wallet.shortAddress}</span>
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    content_copy
                  </span>
                </button>
              </div>

              <div className="flex items-baseline justify-between pt-2 border-t border-[#AB9FF2]/25">
                <div>
                  <p className="font-mono text-[10px] text-light-on-surface-variant">
                    DEVNET BALANCE
                  </p>
                  <p className="font-mono text-headline-md text-light-on-surface tabular-nums">
                    {devnetSol.toFixed(2)} SOL
                  </p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={onRequestAirdrop}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-[#AB9FF2]/45 text-[#512DA8] font-label text-label-sm shadow-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    water_drop
                  </span>
                  +1 Devnet SOL
                </motion.button>
              </div>
            </div>

            <div className="rounded-lg bg-light-surface-container-low/80 px-3 py-2.5 flex items-center justify-between">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Memo Program v2 · 0.01 SOL seal fee
              </span>
              <span className="font-mono text-mono-sm text-success font-bold">READY</span>
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => {
                onDisconnect();
                onClose();
              }}
              className="w-full py-2.5 rounded-full border border-light-error/30 bg-light-error-container/50 text-light-primary font-label text-label-lg cursor-pointer"
            >
              Disconnect Phantom
            </motion.button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="rounded-xl bg-light-surface-container-low/75 p-3.5 flex flex-col gap-1.5">
              <p className="font-body text-body-sm text-light-on-surface">
                Conecta tu Phantom Wallet para firmar cada call directamente en Solana Memo con prueba criptográfica inmutable.
              </p>
              <div className="flex items-center gap-3 pt-1 font-mono text-[11px] text-light-on-surface-variant">
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-success">check_circle</span>
                  Sin custodia
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-success">bolt</span>
                  400ms Solana
                </span>
              </div>
            </div>

            {errorMsg && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-lg bg-crimson-soft/80 border border-crimson/25 px-3 py-2 font-body text-body-sm text-light-primary"
              >
                {errorMsg}
              </motion.p>
            )}

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              disabled={connecting}
              onClick={handleConnectClick}
              className="w-full py-3 rounded-full bg-[#512DA8] hover:bg-[#4527A0] text-white shadow-[0_10px_28px_rgba(81,45,168,0.28)] flex items-center justify-center gap-2 font-label text-label-lg cursor-pointer disabled:opacity-60"
            >
              <PhantomLogo className="w-5 h-5 rounded-md" />
              <span>
                {connecting
                  ? 'Conectando Phantom...'
                  : hasExtension
                  ? 'Connect Phantom Extension'
                  : 'Connect Phantom Wallet'}
              </span>
            </motion.button>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={deepLink}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 text-light-on-surface font-label text-label-sm flex items-center justify-center gap-1 hover:border-[#AB9FF2]"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  open_in_new
                </span>
                Phantom App
              </a>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => {
                  onConnectPreviewSession();
                  onClose();
                }}
                className="py-2.5 px-3 rounded-full bg-crimson-soft text-light-primary font-label text-label-sm cursor-pointer"
              >
                Sesión Devnet
              </motion.button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
