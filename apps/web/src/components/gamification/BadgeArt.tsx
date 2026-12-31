'use client';

import React, { useId } from 'react';
import type { BadgeRarity } from '@/lib/gamification';

export const RARITY_STYLE: Record<
  BadgeRarity,
  { label: string; bg: string; text: string; border: string }
> = {
  Common: { label: 'Common', bg: '#1E293B', text: '#94A3B8', border: '#475569' },
  Uncommon: { label: 'Uncommon', bg: '#083344', text: '#00E5FF', border: '#06B6D4' },
  Rare: { label: 'Rare', bg: '#1E1B4B', text: '#C084FC', border: '#A855F7' },
  Epic: { label: 'Epic', bg: '#422006', text: '#FFE600', border: '#F59E0B' },
  Mythic: { label: 'Mythic', bg: '#052E16', text: '#00FF66', border: '#22C55E' },
};

interface RankSealProps {
  level: number;
  size?: number;
  className?: string;
}

/**
 * Custom physics-authentic vector crest for each Scientist Clearance Tier (Levels 1-6).
 */
export const RankSealSvg: React.FC<RankSealProps> = ({ level, size = 64, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `rank-g-${level}-${uid}`;

  const palettes: Record<number, { primary: string; secondary: string; plate: string }> = {
    1: { primary: '#94A3B8', secondary: '#CBD5E1', plate: '#0B1324' },
    2: { primary: '#00E5FF', secondary: '#38BDF8', plate: '#061A2B' },
    3: { primary: '#38BDF8', secondary: '#818CF8', plate: '#0A1933' },
    4: { primary: '#FFE600', secondary: '#FB923C', plate: '#211906' },
    5: { primary: '#FF0055', secondary: '#00E5FF', plate: '#250715' },
    6: { primary: '#00FF66', secondary: '#FFE600', plate: '#072214' },
  };
  const pal = palettes[level] || palettes[1];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="8" x2="72" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={pal.primary} stopOpacity="0.95" />
          <stop offset="100%" stopColor={pal.secondary} stopOpacity="0.85" />
        </linearGradient>
      </defs>

      {/* Outer Octagonal Structural Housing */}
      <polygon
        points="26,6 54,6 74,26 74,54 54,74 26,74 6,54 6,26"
        fill="#050912"
        stroke="#000000"
        strokeWidth="3"
      />
      <polygon
        points="27,9 53,9 71,27 71,53 53,71 27,71 9,53 9,27"
        fill={pal.plate}
        stroke={`url(#${gradId})`}
        strokeWidth="2.2"
      />
      {/* Corner Calibration Rivets */}
      <circle cx="29" cy="13" r="1.4" fill={pal.primary} opacity="0.7" />
      <circle cx="51" cy="13" r="1.4" fill={pal.primary} opacity="0.7" />
      <circle cx="29" cy="67" r="1.4" fill={pal.primary} opacity="0.7" />
      <circle cx="51" cy="67" r="1.4" fill={pal.primary} opacity="0.7" />

      {level === 1 && (
        <g>
          {/* 1σ Gaussian bell curve + H⁻ Trainee Aperture */}
          <circle cx="40" cy="40" r="19" stroke={pal.primary} strokeWidth="1.4" strokeDasharray="3 3" />
          <path
            d="M19 52 C26 52, 31 24, 40 24 C49 24, 54 52, 61 52"
            stroke={pal.secondary}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line x1="40" y1="20" x2="40" y2="56" stroke={pal.primary} strokeWidth="1.2" opacity="0.6" />
          <circle cx="40" cy="38" r="3.5" fill={pal.secondary} />
        </g>
      )}

      {level === 2 && (
        <g>
          {/* Linac4 RFQ 4-Vane Cross Section + H- Bunch */}
          <path d="M40 16 L40 28 M40 52 L40 64 M16 40 L28 40 M52 40 L64 40" stroke={pal.primary} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="40" cy="29" r="3" fill={pal.primary} />
          <circle cx="40" cy="51" r="3" fill={pal.primary} />
          <circle cx="29" cy="40" r="3" fill={pal.primary} />
          <circle cx="51" cy="40" r="3" fill={pal.primary} />
          <circle cx="40" cy="40" r="6" fill="#FFFFFF" stroke={pal.primary} strokeWidth="2" />
          <circle cx="40" cy="40" r="2.2" fill="#00E5FF" />
        </g>
      )}

      {level === 3 && (
        <g>
          {/* 1.9 K Cryo Superconductor Doublet Coil + Wave */}
          <rect x="21" y="24" width="14" height="32" rx="4" stroke={pal.primary} strokeWidth="2.5" fill="#061224" />
          <rect x="45" y="24" width="14" height="32" rx="4" stroke={pal.secondary} strokeWidth="2.5" fill="#061224" />
          <line x1="16" y1="40" x2="64" y2="40" stroke="#00FF66" strokeWidth="1.6" strokeDasharray="2 2" />
          <path d="M23 36 Q28 30 33 36 T43 36 T53 36" stroke={pal.primary} strokeWidth="2" fill="none" />
          <circle cx="40" cy="40" r="3.5" fill={pal.primary} />
        </g>
      )}

      {level === 4 && (
        <g>
          {/* Dual Counter-Rotating 27 km LHC Beam Rings */}
          <ellipse cx="40" cy="40" rx="22" ry="12" transform="rotate(-24 40 40)" stroke={pal.primary} strokeWidth="2.4" />
          <ellipse cx="40" cy="40" rx="22" ry="12" transform="rotate(24 40 40)" stroke={pal.secondary} strokeWidth="2.4" />
          <circle cx="40" cy="40" r="5" fill="#FFE600" stroke="#000" strokeWidth="1.5" />
          <circle cx="23" cy="30" r="2.4" fill="#FFFFFF" />
          <circle cx="57" cy="50" r="2.4" fill="#FFFFFF" />
        </g>
      )}

      {level === 5 && (
        <g>
          {/* 5σ HL-LHC 4-Lepton Jet Vertex Inside Calorimeter Ring */}
          <circle cx="40" cy="40" r="21" stroke={pal.primary} strokeWidth="2" strokeDasharray="5 2" />
          <circle cx="40" cy="40" r="14" stroke={pal.secondary} strokeWidth="1.5" />
          <line x1="40" y1="40" x2="58" y2="22" stroke="#FFE600" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="40" y1="40" x2="22" y2="22" stroke="#00E5FF" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="40" y1="40" x2="57" y2="57" stroke="#00E5FF" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="40" y1="40" x2="22" y2="58" stroke="#FFE600" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="40" cy="40" r="4.5" fill="#FFFFFF" stroke={pal.primary} strokeWidth="2" />
        </g>
      )}

      {level >= 6 && (
        <g>
          {/* Grand 5σ Laureate Winged Medallion + Higgs Sombrero Well */}
          <circle cx="40" cy="40" r="22" stroke={pal.secondary} strokeWidth="2" />
          <path d="M18 52 C14 40, 16 26, 25 19" stroke={pal.primary} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M62 52 C66 40, 64 26, 55 19" stroke={pal.primary} strokeWidth="2.6" strokeLinecap="round" />
          <path
            d="M23 46 Q29 53 34 38 Q40 46 46 38 Q51 53 57 46"
            stroke="#FFE600"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          <polygon points="40,17 42.8,24 50,24 44.2,28.5 46.4,35.5 40,31.2 33.6,35.5 35.8,28.5 30,24 37.2,24" fill="#00FF66" stroke="#000" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
};

interface AchievementBadgeEmblemProps {
  badgeId: string;
  accent: string;
  secondary: string;
  unlocked: boolean;
  size?: number;
  className?: string;
}

/**
 * Custom engraved physics badge SVG crafted uniquely for each of the 12 PARTON badges.
 */
export const AchievementBadgeEmblem: React.FC<AchievementBadgeEmblemProps> = ({
  badgeId,
  accent,
  secondary,
  unlocked,
  size = 56,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `b-${badgeId}-${uid}`;
  const fg = unlocked ? accent : '#475569';
  const fg2 = unlocked ? secondary : '#64748B';
  const bg = unlocked ? '#081020' : '#060A12';
  const frameStroke = unlocked ? `url(#${gradId})` : '#334155';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="6" y1="6" x2="74" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={fg} />
          <stop offset="100%" stopColor={fg2} />
        </linearGradient>
      </defs>

      {/* Subtle unlocked ambient core highlight */}
      {unlocked && (
        <circle cx="40" cy="40" r="29" fill={fg} opacity="0.1" />
      )}

      {/* Badge Chassis Silhouette by Archetype */}
      {badgeId === 'challenge-master' || badgeId === 'law-breaker' ? (
        <>
          <path
            d="M40 6 L68 16 V42 C68 57 54 68 40 74 C26 68 12 57 12 42 V16 Z"
            fill="#04070D"
            stroke="#000000"
            strokeWidth="3"
          />
          <path
            d="M40 9.5 L65 18.5 V41.5 C65 55 52.5 64.5 40 70 C27.5 64.5 15 55 15 41.5 V18.5 Z"
            fill={bg}
            stroke={frameStroke}
            strokeWidth="2.4"
          />
        </>
      ) : badgeId === 'ai-pilot' || badgeId === 'nobel-sigma' ? (
        <>
          <polygon
            points="40,4 76,40 40,76 4,40"
            fill="#04070D"
            stroke="#000000"
            strokeWidth="3"
          />
          <polygon
            points="40,8.5 71.5,40 40,71.5 8.5,40"
            fill={bg}
            stroke={frameStroke}
            strokeWidth="2.4"
          />
        </>
      ) : badgeId === 'explorer-5' || badgeId === 'mission-vet' || badgeId === 'matter-alchemist' ? (
        <>
          <polygon
            points="40,6 70,22 70,58 40,74 10,58 10,22"
            fill="#04070D"
            stroke="#000000"
            strokeWidth="3"
          />
          <polygon
            points="40,9.5 66.5,24 66.5,56 40,70.5 13.5,56 13.5,24"
            fill={bg}
            stroke={frameStroke}
            strokeWidth="2.4"
          />
        </>
      ) : (
        <>
          <circle cx="40" cy="40" r="34" fill="#04070D" stroke="#000000" strokeWidth="3" />
          <circle cx="40" cy="40" r="30.5" fill={bg} stroke={frameStroke} strokeWidth="2.4" />
          <circle cx="40" cy="40" r="26" stroke={fg} strokeWidth="0.9" strokeDasharray="2 3" opacity={unlocked ? 0.55 : 0.25} />
        </>
      )}

      {/* Custom Per-Badge Physics Artwork */}
      {badgeId === 'first-beam' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Collimator jaws + colliding particle bunches */}
          <rect x="17" y="29" width="7" height="22" fill={bg} stroke={fg} strokeWidth="2" />
          <rect x="56" y="29" width="7" height="22" fill={bg} stroke={fg2} strokeWidth="2" />
          <line x1="24" y1="40" x2="36" y2="40" stroke={fg} strokeWidth="3" strokeLinecap="round" />
          <line x1="56" y1="40" x2="44" y2="40" stroke={fg2} strokeWidth="3" strokeLinecap="round" />
          <line x1="40" y1="24" x2="40" y2="56" stroke={fg} strokeWidth="1.2" strokeDasharray="2 2" />
          <circle cx="40" cy="40" r="5" fill={unlocked ? '#FFFFFF' : '#475569'} stroke={fg} strokeWidth="2" />
          <circle cx="40" cy="40" r="10" stroke={fg2} strokeWidth="1.3" />
        </g>
      )}

      {badgeId === 'explorer-5' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* 5 Lit Octant Sectors */}
          <circle cx="40" cy="40" r="17" stroke={fg} strokeWidth="2" strokeDasharray="4 2" />
          <circle cx="40" cy="23" r="3" fill={fg2} />
          <circle cx="56" cy="34" r="3" fill={fg2} />
          <circle cx="50" cy="54" r="3" fill={fg} />
          <circle cx="30" cy="54" r="3" fill={fg} />
          <circle cx="24" cy="34" r="3" fill={fg2} />
          <line x1="33" y1="40" x2="47" y2="40" stroke="#FFF" strokeWidth="1.6" />
          <line x1="40" y1="33" x2="40" y2="47" stroke="#FFF" strokeWidth="1.6" />
        </g>
      )}

      {badgeId === 'explorer-15' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Nested PS -> SPS -> LHC -> FCC Accelerator Complex */}
          <circle cx="34" cy="45" r="5" stroke={fg2} strokeWidth="1.8" />
          <circle cx="37" cy="43" r="10" stroke={fg} strokeWidth="1.8" />
          <circle cx="41" cy="41" r="16" stroke={fg2} strokeWidth="2" />
          <circle cx="43" cy="39" r="22" stroke={fg} strokeWidth="2" strokeDasharray="5 2" />
          <line x1="25" y1="46" x2="57" y2="26" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.7" />
        </g>
      )}

      {badgeId === 'bet-sharpshooter' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* 5-Sigma Invariant Mass Bump Curve + 3 Streak Pips */}
          <path d="M18 53 L29 50 Q40 24 46 48 L62 53" stroke={fg} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <line x1="18" y1="53" x2="62" y2="53" stroke={fg2} strokeWidth="1.4" />
          <polygon points="31,26 34,29 31,32 28,29" fill={fg2} />
          <polygon points="40,19 43.5,23 40,27 36.5,23" fill={unlocked ? '#FFE600' : '#64748B'} />
          <polygon points="49,26 52,29 49,32 46,29" fill={fg2} />
        </g>
      )}

      {badgeId === 'law-breaker' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Fractured Conservation Barrier & Speed-of-Light Split Arrow */}
          <path d="M40 20 L36 33 L45 38 L37 51 L41 61" stroke={fg} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="22" y1="41" x2="34" y2="41" stroke={fg2} strokeWidth="2.2" />
          <line x1="46" y1="35" x2="58" y2="35" stroke={fg2} strokeWidth="2.2" />
          <circle cx="40" cy="39" r="14" stroke={fg2} strokeWidth="1.5" strokeDasharray="3 3" />
        </g>
      )}

      {badgeId === 'challenge-master' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Precision Calipers & Delta-p Vector Crosshairs */}
          <path d="M27 52 L40 22 L53 52" stroke={fg} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M25 38 L55 38" stroke={fg2} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40" cy="22" r="3.5" fill={fg2} />
          <circle cx="40" cy="46" r="4" stroke="#FFFFFF" strokeWidth="1.8" />
        </g>
      )}

      {badgeId === 'mission-vet' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Triple Barrel Muon Calorimeter Chevrons */}
          <polygon points="40,19 57,28 57,49 40,58 23,49 23,28" stroke={fg} strokeWidth="2.2" fill="none" />
          <polygon points="40,26 50,32 50,45 40,51 30,45 30,32" stroke={fg2} strokeWidth="2" fill="none" />
          <path d="M33 41 L40 47 L49 34" stroke={unlocked ? '#00FF66' : '#64748B'} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {badgeId === 'ai-pilot' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Tensor Physics Mesh */}
          <circle cx="40" cy="23" r="3" fill={fg} />
          <circle cx="24" cy="40" r="3" fill={fg2} />
          <circle cx="56" cy="40" r="3" fill={fg2} />
          <circle cx="40" cy="57" r="3" fill={fg} />
          <line x1="40" y1="23" x2="24" y2="40" stroke={fg} strokeWidth="1.8" />
          <line x1="40" y1="23" x2="56" y2="40" stroke={fg2} strokeWidth="1.8" />
          <line x1="24" y1="40" x2="40" y2="57" stroke={fg2} strokeWidth="1.8" />
          <line x1="56" y1="40" x2="40" y2="57" stroke={fg} strokeWidth="1.8" />
          <circle cx="40" cy="40" r="6.5" fill={bg} stroke={fg} strokeWidth="2.4" />
          <circle cx="40" cy="40" r="2.2" fill="#FFFFFF" />
        </g>
      )}

      {badgeId === 'archivist' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Hardbound Lab Dossier + Reproducible Wax Seal */}
          <rect x="24" y="21" width="30" height="38" rx="2" fill={bg} stroke={fg} strokeWidth="2.2" />
          <line x1="29" y1="29" x2="48" y2="29" stroke={fg2} strokeWidth="2" />
          <line x1="29" y1="35" x2="45" y2="35" stroke={fg} strokeWidth="1.8" />
          <line x1="29" y1="41" x2="41" y2="41" stroke={fg} strokeWidth="1.8" />
          <circle cx="49" cy="49" r="6.5" fill={fg2} stroke="#000" strokeWidth="1.8" />
          <circle cx="49" cy="49" r="2.2" fill="#000" />
        </g>
      )}

      {badgeId === 'cosmos-voyager' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Orbital Transfer Arc + Ringed World */}
          <circle cx="40" cy="40" r="10" fill={bg} stroke={fg} strokeWidth="2.4" />
          <ellipse cx="40" cy="40" rx="23" ry="8.5" transform="rotate(-28 40 40)" stroke={fg2} strokeWidth="2.2" />
          <circle cx="57" cy="28" r="3" fill={fg} />
        </g>
      )}

      {badgeId === 'matter-alchemist' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Molecular Hexagon + Elliptical Electron Shell */}
          <polygon points="40,24 53,31.5 53,48.5 40,56 27,48.5 27,31.5" stroke={fg} strokeWidth="2.2" fill="none" />
          <ellipse cx="40" cy="40" rx="20" ry="7" transform="rotate(60 40 40)" stroke={fg2} strokeWidth="1.5" />
          <ellipse cx="40" cy="40" rx="20" ry="7" transform="rotate(-60 40 40)" stroke={fg2} strokeWidth="1.5" />
          <circle cx="40" cy="40" r="3.6" fill={fg} />
        </g>
      )}

      {badgeId === 'nobel-sigma' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Grand 5σ Laureate Winged Star Crest */}
          <polygon
            points="40,18 45.5,31 59.5,31.5 48.5,40.5 52.5,54 40,46.2 27.5,54 31.5,40.5 20.5,31.5 34.5,31"
            fill={unlocked ? fg : '#1E293B'}
            stroke={fg2}
            strokeWidth="2"
          />
          <circle cx="40" cy="39" r="5" fill={bg} stroke="#FFFFFF" strokeWidth="1.6" />
          <circle cx="40" cy="39" r="2" fill="#00FF66" />
        </g>
      )}
    </svg>
  );
};
