'use client';

import React from 'react';

export type PartonLogoVariant = 'full' | 'minimal' | 'monochrome';

interface AppLogoProps {
  className?: string;
  size?: number;
  variant?: PartonLogoVariant;
}

/**
 * Generates a standalone downloadable SVG markup string for PARTON brand marks.
 * Design: Collider ring + opposing beam path + central parton vertex.
 * Pure flat geometry (no gradients, no glows, no decorative clutter).
 */
export function buildPartonSvgMarkup(variant: PartonLogoVariant = 'full'): string {
  if (variant === 'minimal') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect x="24" y="24" width="464" height="464" rx="104" fill="#060A12" stroke="#1E293B" stroke-width="16"/>
  <circle cx="256" cy="256" r="144" fill="none" stroke="#E2E8F0" stroke-width="24"/>
  <line x1="96" y1="256" x2="416" y2="256" stroke="#00E5FF" stroke-width="24" stroke-linecap="round"/>
  <circle cx="256" cy="256" r="36" fill="#00E5FF"/>
</svg>`;
  }

  if (variant === 'monochrome') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect x="24" y="24" width="464" height="464" rx="104" fill="#060A12" stroke="#FFFFFF" stroke-width="16"/>
  <circle cx="256" cy="256" r="144" fill="none" stroke="#FFFFFF" stroke-width="24"/>
  <line x1="96" y1="256" x2="416" y2="256" stroke="#FFFFFF" stroke-width="24" stroke-linecap="round"/>
  <circle cx="256" cy="256" r="36" fill="#FFFFFF"/>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect x="24" y="24" width="464" height="464" rx="104" fill="#060A12" stroke="#00E5FF" stroke-width="16"/>
  <circle cx="256" cy="256" r="148" fill="none" stroke="#1E293B" stroke-width="24"/>
  <path d="M 108 256 A 148 148 0 0 1 256 108" fill="none" stroke="#FFFFFF" stroke-width="24" stroke-linecap="round"/>
  <path d="M 404 256 A 148 148 0 0 1 256 404" fill="none" stroke="#FFFFFF" stroke-width="24" stroke-linecap="round"/>
  <line x1="88" y1="256" x2="424" y2="256" stroke="#00E5FF" stroke-width="20" stroke-linecap="round"/>
  <circle cx="256" cy="256" r="34" fill="#060A12" stroke="#00E5FF" stroke-width="18"/>
  <circle cx="256" cy="256" r="14" fill="#FFFFFF"/>
</svg>`;
}

/**
 * PARTON inline SVG mark: clean geometric collider ring + beam axis + central parton vertex.
 */
export const AppLogo: React.FC<AppLogoProps> = ({
  className = '',
  size = 36,
  variant = 'full',
}) => {
  if (variant === 'minimal') {
    return (
      <div
        className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-150 ${className}`}
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 512 512" width={size} height={size} className="w-full h-full" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="24" y="24" width="464" height="464" rx="104" fill="#060A12" stroke="#1E293B" strokeWidth="16" />
          <circle cx="256" cy="256" r="144" fill="none" stroke="#E2E8F0" strokeWidth="24" />
          <line x1="96" y1="256" x2="416" y2="256" stroke="#00E5FF" strokeWidth="24" strokeLinecap="round" />
          <circle cx="256" cy="256" r="36" fill="#00E5FF" />
        </svg>
      </div>
    );
  }

  if (variant === 'monochrome') {
    return (
      <div
        className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-150 ${className}`}
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 512 512" width={size} height={size} className="w-full h-full" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="24" y="24" width="464" height="464" rx="104" fill="#060A12" stroke="#FFFFFF" strokeWidth="16" />
          <circle cx="256" cy="256" r="144" fill="none" stroke="#FFFFFF" strokeWidth="24" />
          <line x1="96" y1="256" x2="416" y2="256" stroke="#FFFFFF" strokeWidth="24" strokeLinecap="round" />
          <circle cx="256" cy="256" r="36" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform duration-150 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 512 512" width={size} height={size} className="w-full h-full" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="24" y="24" width="464" height="464" rx="104" fill="#060A12" stroke="#00E5FF" strokeWidth="16" />
        <circle cx="256" cy="256" r="148" fill="none" stroke="#1E293B" strokeWidth="24" />
        <path d="M 108 256 A 148 148 0 0 1 256 108" fill="none" stroke="#FFFFFF" strokeWidth="24" strokeLinecap="round" />
        <path d="M 404 256 A 148 148 0 0 1 256 404" fill="none" stroke="#FFFFFF" strokeWidth="24" strokeLinecap="round" />
        <line x1="88" y1="256" x2="424" y2="256" stroke="#00E5FF" strokeWidth="20" strokeLinecap="round" />
        <circle cx="256" cy="256" r="34" fill="#060A12" stroke="#00E5FF" strokeWidth="18" />
        <circle cx="256" cy="256" r="14" fill="#FFFFFF" />
      </svg>
    </div>
  );
};
