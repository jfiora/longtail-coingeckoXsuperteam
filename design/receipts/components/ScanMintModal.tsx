import React, { useState } from 'react';
import { Asset } from '../types';
import { formatAssetPrice } from '../utils/solana';
import { SealyMascot } from './SealyMascot';

interface ScanMintModalProps {
  assets: Asset[];
  onClose: () => void;
  onCheckToken: (assetId: string) => void;
  onLookupCustomMint: (mintOrTicker: string) => void;
}

export const ScanMintModal: React.FC<ScanMintModalProps> = ({
  assets,
  onClose,
  onCheckToken,
  onLookupCustomMint,
}) => {
  const [flashOn, setFlashOn] = useState(false);
  const [showPasteInput, setShowPasteInput] = useState(false);
  const [mintInput, setMintInput] = useState('');
  const [detectedAsset, setDetectedAsset] = useState<Asset>(assets[0]);

  const recentAssets = assets.slice(0, 4);

  const handleChipClick = (asset: Asset) => {
    setDetectedAsset(asset);
  };

  const handleSimulateQrCapture = () => {
    const idx = assets.findIndex((a) => a.id === detectedAsset.id);
    const next = assets[(idx + 1) % assets.length];
    setDetectedAsset(next);
  };

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = mintInput.trim();
    if (!q) return;
    const match = assets.find(
      (a) =>
        a.ticker.toLowerCase() === q.toLowerCase() ||
        a.mint.toLowerCase() === q.toLowerCase() ||
        a.mint.toLowerCase().startsWith(q.toLowerCase().slice(0, 4))
    );
    if (match) {
      setDetectedAsset(match);
      setShowPasteInput(false);
      setMintInput('');
    } else {
      onLookupCustomMint(q);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Scan Mint QR"
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-background/35 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-md rounded-xl bg-light-background bg-cyber-dots border border-light-outline-variant/70 shadow-[0_24px_60px_rgba(147,0,25,0.20)] overflow-hidden">
        {/* Contextual Header */}
        <header className="sticky top-0 z-30 bg-light-surface-container-lowest/85 backdrop-blur-2xl border-b border-light-outline-variant/50 px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to Live Tape"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/80 border border-light-outline-variant/60 text-light-on-surface active:scale-[0.95] transition-transform cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Scan Mint
              </h2>
              <p className="font-mono text-mono-sm text-light-on-surface-variant">
                SOLANA SPL · 3s CHECK
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFlashOn((v) => !v)}
            aria-label="Toggle camera flash"
            aria-pressed={flashOn}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full border shadow-[0_4px_16px_rgba(147,0,25,0.06)] active:scale-[0.95] transition-all cursor-pointer ${
              flashOn
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-container-lowest/75 backdrop-blur-xl border-light-outline-variant/60 text-light-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {flashOn ? 'flashlight_off' : 'flashlight_on'}
            </span>
          </button>
        </header>

        <div className="p-4 flex flex-col gap-4">
          {/* Futuristic Frosted Camera Viewfinder */}
          <button
            type="button"
            onClick={handleSimulateQrCapture}
            aria-label="Tap viewfinder to simulate scanning next QR"
            className={`relative rounded-xl backdrop-blur-xl border border-light-outline-variant/70 p-6 shadow-[0_14px_40px_rgba(147,0,25,0.08)] flex flex-col items-center justify-center min-h-[240px] overflow-hidden cursor-pointer transition-colors ${
              flashOn ? 'bg-light-surface-container-lowest/90' : 'bg-light-surface-container-lowest/60'
            }`}
          >
            {/* Sweeping Crimson Laser Line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-6 left-8 right-8 h-0.5 bg-crimson shadow-[0_0_12px_rgba(184,29,43,0.75)] animate-scan z-10"
            />

            {/* Corner Reticles */}
            <div
              aria-hidden="true"
              className="absolute top-5 left-5 w-7 h-7 border-t-2 border-l-2 border-crimson rounded-tl-md"
            />
            <div
              aria-hidden="true"
              className="absolute top-5 right-5 w-7 h-7 border-t-2 border-r-2 border-crimson rounded-tr-md"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-5 left-5 w-7 h-7 border-b-2 border-l-2 border-crimson rounded-bl-md"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-5 right-5 w-7 h-7 border-b-2 border-r-2 border-crimson rounded-br-md"
            />

            <div className="relative flex flex-col items-center gap-2 z-0">
              <SealyMascot variant="wave" size="lg" />
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                ALIGN TOKEN QR · TAP TO SCAN
              </span>
            </div>
          </button>

          {/* Paste Mint & Recent Scans */}
          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                RECENT SCANS
              </span>
              <button
                type="button"
                onClick={() => setShowPasteInput((v) => !v)}
                className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  content_paste
                </span>
                <span>Paste mint</span>
              </button>
            </div>

            {showPasteInput && (
              <form onSubmit={handlePasteSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={mintInput}
                  onChange={(e) => setMintInput(e.target.value)}
                  placeholder="Enter ticker or Solana mint..."
                  className="flex-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/70 px-3 py-1.5 font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-crimson"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                >
                  Scan
                </button>
              </form>
            )}

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {recentAssets.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleChipClick(item)}
                  className={`shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full border active:scale-[0.97] transition-all cursor-pointer ${
                    detectedAsset.id === item.id
                      ? 'bg-crimson-soft border-crimson/35 text-light-primary'
                      : 'bg-light-surface-container-lowest/75 border-light-outline-variant/60 text-light-on-surface'
                  }`}
                >
                  <span className="font-mono text-mono-sm">${item.ticker}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Instant Detected Token Preview */}
          <article className="relative overflow-hidden rounded-lg bg-light-surface-container-lowest/80 backdrop-blur-2xl border border-crimson/25 p-4 shadow-[0_12px_36px_rgba(147,0,25,0.09)] flex flex-col gap-3">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-24 bg-light-surface-bright/50 blur-md animate-sheen z-0"
            />

            <header className="relative z-10 flex items-center justify-between gap-2">
              <div>
                <span className="font-mono text-mono-sm text-success">QR DETECTED</span>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  ${detectedAsset.ticker} · Safety {detectedAsset.safety.grade}
                </h3>
              </div>
              <p className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {formatAssetPrice(detectedAsset.price)}
              </p>
            </header>

            <footer className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/40">
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {detectedAsset.liquidityLabel} ·{' '}
                {detectedAsset.safety.mintRevoked ? 'Mint ✓' : 'Mint ⚠'}
              </span>
              <button
                type="button"
                onClick={() => onCheckToken(detectedAsset.id)}
                className="px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary shadow-sm active:scale-[0.97] transition-transform cursor-pointer"
              >
                <span className="font-label text-label-sm">Check &amp; Call</span>
              </button>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );
};
