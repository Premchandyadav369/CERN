'use client';

import React from 'react';

export type PartonLogoVariant = 'minimal' | 'full' | 'monochrome';

interface AppLogoProps {
  className?: string;
  size?: number;
  variant?: PartonLogoVariant;
}

const PATH_SYNCHRO_P =
  'M 43.33 27.50 A 11.5 11.5 0 1 1 32.00 14.00 M 20.50 25.50 V 48.50';

/**
 * Generates clean, architectural SVG markup for the PARTON monogram.
 * Design: Optical Swiss Synchrotron-P storage ring + single orbital particle at -40 deg.
 * 3 primitives total — razor-sharp from 16px browser tabs to 512px PWA icons.
 */
export function buildPartonSvgMarkup(variant: PartonLogoVariant = 'minimal'): string {
  if (variant === 'monochrome') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512">
  <rect x="2" y="2" width="60" height="60" rx="15" fill="#060A14" stroke="#334155" stroke-width="1.75"/>
  <path d="${PATH_SYNCHRO_P}" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
  <circle cx="40.81" cy="18.11" r="4.25" fill="#FFFFFF"/>
</svg>`;
  }

  if (variant === 'full') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512">
  <rect x="2" y="2" width="60" height="60" rx="15" fill="#060A14" stroke="#1C2C48" stroke-width="1.75"/>
  <path d="M 9 25.5 H 14.5 M 49.5 25.5 H 55 M 32 7.5 V 10.5 M 32 41.5 V 46" fill="none" stroke="#334155" stroke-width="1.5" stroke-linecap="round"/>
  <circle cx="40.81" cy="18.11" r="6.8" fill="none" stroke="#00E5FF" stroke-opacity="0.35" stroke-width="1.25"/>
  <path d="${PATH_SYNCHRO_P}" fill="none" stroke="#F8FAFC" stroke-width="6" stroke-linecap="round"/>
  <circle cx="40.81" cy="18.11" r="4.25" fill="#00E5FF"/>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512">
  <rect x="2" y="2" width="60" height="60" rx="15" fill="#060A14" stroke="#1C2C48" stroke-width="1.75"/>
  <path d="${PATH_SYNCHRO_P}" fill="none" stroke="#F8FAFC" stroke-width="6" stroke-linecap="round"/>
  <circle cx="40.81" cy="18.11" r="4.25" fill="#00E5FF"/>
</svg>`;
}

/**
 * PARTON inline SVG mark: minimal Swiss Synchrotron-P storage ring + orbital cyan particle.
 */
export const AppLogo: React.FC<AppLogoProps> = ({
  className = '',
  size = 28,
  variant = 'minimal',
}) => {
  const isMono = variant === 'monochrome';
  const showTicks = variant === 'full';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-150 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="15"
          fill="#060A14"
          stroke={isMono ? '#334155' : '#1C2C48'}
          strokeWidth="1.75"
        />
        {showTicks && (
          <>
            <path
              d="M 9 25.5 H 14.5 M 49.5 25.5 H 55 M 32 7.5 V 10.5 M 32 41.5 V 46"
              fill="none"
              stroke="#334155"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle
              cx="40.81"
              cy="18.11"
              r="6.8"
              fill="none"
              stroke="#00E5FF"
              strokeOpacity="0.35"
              strokeWidth="1.25"
            />
          </>
        )}
        <path
          d={PATH_SYNCHRO_P}
          fill="none"
          stroke={isMono ? '#FFFFFF' : '#F8FAFC'}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="40.81" cy="18.11" r="4.25" fill={isMono ? '#FFFFFF' : '#00E5FF'} />
      </svg>
    </div>
  );
};
