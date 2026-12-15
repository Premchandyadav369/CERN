'use client';

import React from 'react';

export type PartonLogoVariant = 'minimal' | 'full' | 'monochrome';

interface AppLogoProps {
  className?: string;
  size?: number;
  variant?: PartonLogoVariant;
}

/**
 * Generates clean, architectural SVG markup for the PARTON monogram.
 * Design: Minimal Swiss geometric storage-ring "P" + focal collision vertex.
 * Three primitives total—razor-sharp from 16 px browser favicons to 512 px icons.
 */
export function buildPartonSvgMarkup(variant: PartonLogoVariant = 'minimal'): string {
  if (variant === 'monochrome') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512">
  <rect x="2" y="2" width="60" height="60" rx="12" fill="#070B14" stroke="#334155" stroke-width="2"/>
  <path d="M 21 50 V 26 A 11 11 0 1 1 32 37 H 21" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linejoin="miter"/>
  <circle cx="32" cy="26" r="3.75" fill="#FFFFFF"/>
</svg>`;
  }

  if (variant === 'full') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512">
  <rect x="2" y="2" width="60" height="60" rx="12" fill="#070B14" stroke="#1E293B" stroke-width="2"/>
  <path d="M 9 26 H 16 M 48 26 H 55 M 32 9 V 13" fill="none" stroke="#334155" stroke-width="1.5"/>
  <path d="M 21 50 V 26 A 11 11 0 1 1 32 37 H 21" fill="none" stroke="#F8FAFC" stroke-width="5.5" stroke-linejoin="miter"/>
  <circle cx="32" cy="26" r="3.75" fill="#00E5FF"/>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512">
  <rect x="2" y="2" width="60" height="60" rx="12" fill="#070B14" stroke="#1E293B" stroke-width="2"/>
  <path d="M 21 50 V 26 A 11 11 0 1 1 32 37 H 21" fill="none" stroke="#F8FAFC" stroke-width="5.5" stroke-linejoin="miter"/>
  <circle cx="32" cy="26" r="3.75" fill="#00E5FF"/>
</svg>`;
}

/**
 * PARTON inline SVG mark: minimal Swiss storage-ring "P" + collision vertex.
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
          rx="12"
          fill="#070B14"
          stroke={isMono ? '#334155' : '#1E293B'}
          strokeWidth="2"
        />
        {showTicks && (
          <path
            d="M 9 26 H 16 M 48 26 H 55 M 32 9 V 13"
            fill="none"
            stroke="#334155"
            strokeWidth="1.5"
          />
        )}
        <path
          d="M 21 50 V 26 A 11 11 0 1 1 32 37 H 21"
          fill="none"
          stroke={isMono ? '#FFFFFF' : '#F8FAFC'}
          strokeWidth="5.5"
          strokeLinejoin="miter"
        />
        <circle cx="32" cy="26" r="3.75" fill={isMono ? '#FFFFFF' : '#00E5FF'} />
      </svg>
    </div>
  );
};
