import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { SealyMascot } from './SealyMascot';

interface SplashScreenProps {
  onFinish: () => void;
}

const LOADING_STEPS = [
  'Connecting Solana 400ms RPC...',
  'Syncing CoinGecko RWA & Stocks...',
  'Initializing Phantom Wallet Adapter...',
  'Ready to Seal Onchain',
];

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const t1 = setTimeout(() => {
      setStepIndex(1);
      setProgress(48);
    }, 480);
    const t2 = setTimeout(() => {
      setStepIndex(2);
      setProgress(80);
    }, 1020);
    const t3 = setTimeout(() => {
      setStepIndex(3);
      setProgress(100);
    }, 1520);
    const t4 = setTimeout(() => {
      onFinish();
    }, 2050);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onFinish]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      onClick={onFinish}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-light-background bg-cyber-dots overflow-hidden px-6 select-none cursor-pointer"
    >
      {/* Ambient Animated Crimson & Phantom Glows */}
      <motion.div
        animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0.72, 0.45] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute w-80 h-80 rounded-full bg-crimson-soft blur-3xl"
      />
      <motion.div
        animate={{ scale: [1.1, 0.92, 1.1], x: [-20, 24, -20] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute w-64 h-64 rounded-full bg-[#AB9FF2]/25 blur-3xl translate-y-24"
      />

      {/* Center Stage: Expanding Radar Rings + Sealy Seal Drop-in */}
      <div className="relative flex flex-col items-center gap-6 z-10">
        <div className="relative flex items-center justify-center w-36 h-36">
          {/* Concentric Pulsing Radar Rings */}
          {[0, 1, 2].map((ring) => (
            <motion.span
              key={ring}
              initial={{ scale: 0.65, opacity: 0.65 }}
              animate={{ scale: 1.95, opacity: 0 }}
              transition={{
                duration: 2.1,
                delay: ring * 0.55,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              className="absolute inset-4 rounded-full border-2 border-crimson/35"
            />
          ))}

          {/* Spinning Dashed Outer Seal */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-2 rounded-full border-2 border-dashed border-crimson/45"
          />

          {/* Mascot Emblem Spring Entrance */}
          <motion.div
            initial={{ scale: 0.4, rotate: -18, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.1 }}
            className="relative p-2.5 rounded-full bg-light-surface-container-lowest/95 shadow-[0_18px_45px_rgba(147,0,25,0.22)] border-2 border-crimson/30"
          >
            <SealyMascot variant="stamp" size="lg" orbit={false} />
          </motion.div>
        </div>

        {/* Brand Lockup + Wax Seal Slam */}
        <div className="flex flex-col items-center gap-2 text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22, duration: 0.4 }}
            className="flex items-center gap-2"
          >
            <h1 className="font-headline text-[32px] leading-none font-bold tracking-tight text-light-on-surface flex items-start gap-1">
              <span>MacroStrategy</span>
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-[4px] bg-[#F7931A] text-white font-mono text-[11px] font-bold leading-none mt-0.5">
                M
              </span>
            </h1>
            <motion.span
              initial={{ scale: 1.9, opacity: 0, rotate: -14 }}
              animate={{ scale: 1, opacity: 1, rotate: -5 }}
              transition={{ type: 'spring', stiffness: 360, damping: 18, delay: 0.45 }}
              className="px-2 py-0.5 rounded-sm border-2 border-crimson bg-crimson-soft text-crimson font-mono text-[10px] font-bold tracking-wider"
            >
              FORM 8-K
            </motion.span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="font-mono text-mono-sm text-light-on-surface-variant tracking-wide"
          >
            CONVICTION TREASURY · 0 DELETES · SOLANA + PHANTOM
          </motion.p>
        </div>

        {/* Animated Progress Rail */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="w-64 flex flex-col items-center gap-2.5 mt-2"
        >
          <div className="w-full h-2 rounded-full bg-crimson-soft/90 overflow-hidden border border-crimson/15 p-0.5">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-light-primary via-crimson to-[#AB9FF2] relative overflow-hidden"
              initial={{ width: '10%' }}
              animate={{ width: `${progress}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            />
          </div>

          <motion.p
            key={stepIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="font-mono text-[11px] text-light-primary tabular-nums"
          >
            {LOADING_STEPS[stepIndex]}
          </motion.p>
        </motion.div>
      </div>

      {/* Bottom Tap Hint */}
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ delay: 0.8 }}
        className="absolute bottom-8 font-mono text-[10px] text-light-on-surface-variant tracking-widest uppercase"
      >
        Solana Devnet · Data by CoinGecko
      </motion.span>
    </motion.div>
  );
};
