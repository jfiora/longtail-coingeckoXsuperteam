import React, { useState } from 'react';
import { SEALY_STAMP_IMG, SEALY_WAVE_IMG } from '../data/seedData';

interface SealyMascotProps {
  variant?: 'wave' | 'stamp';
  size?: 'sm' | 'md' | 'lg';
  orbit?: boolean;
  className?: string;
}

export const SealyMascot: React.FC<SealyMascotProps> = ({
  variant = 'wave',
  size = 'md',
  orbit = true,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const src = variant === 'stamp' ? SEALY_STAMP_IMG : SEALY_WAVE_IMG;

  const wrapperDims =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-20 h-20' : 'w-11 h-11';
  const innerDims =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-16 h-16' : 'w-9 h-9';

  return (
    <div
      className={`relative ${wrapperDims} flex items-center justify-center shrink-0 ${className}`}
    >
      {orbit && (
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-dashed border-crimson/45 animate-orbit"
        />
      )}
      <div
        className={`${innerDims} rounded-full bg-light-surface-container-lowest border border-light-outline-variant/70 shadow-sm overflow-hidden animate-sealy flex items-center justify-center`}
      >
        {!imgError ? (
          <img
            src={src}
            alt={variant === 'stamp' ? 'Sealy holding wax stamp' : 'Sealy the MacroStrategy mascot'}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full bg-crimson-soft flex items-center justify-center text-light-primary">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              verified
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
