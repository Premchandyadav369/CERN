import React from 'react';

export type EmblemId =
  // Core CERN / Physics
  | 'lhc-ring'
  | 'feynman-vertex'
  | 'higgs-wave'
  | 'atom-orbital'
  | 'radiation'
  | 'black-hole'
  | 'rocket-arc'
  | 'mobius-loop'
  // Marvel-inspired geometric motifs (original vector art)
  | 'shield-rings'
  | 'stormbreaker-axe'
  | 'pym-nested'
  | 'falcon-delta'
  | 'war-reticle'
  | 'panther-slash'
  | 'spider-web'
  | 'sling-portal'
  | 'cosmic-board'
  | 'optic-visor'
  | 'triple-claws'
  | 'chaos-hex'
  | 'mach-chevron'
  | 'binary-star'
  | 'quad-rotor'
  | 'fusion-arms'
  | 'lightning-bolt'
  // DC-inspired geometric motifs (original vector art)
  | 'speed-bolt'
  | 'solar-diamond'
  | 'stealth-wing'
  | 'lantern-band'
  | 'boom-vortex'
  | 'ocean-trident'
  | 'lasso-knot'
  | 'hydrogen-mark'
  | 'crystal-shard';

interface UniverseEmblemProps {
  id: EmblemId;
  className?: string;
  size?: number;
}

/**
 * Original geometric vector emblems representing CERN physics concepts and
 * fan-inspired superhero science motifs. (Not official trademarked studio logos.)
 */
export const UniverseEmblem: React.FC<UniverseEmblemProps> = ({
  id,
  className = 'w-4 h-4',
  size,
}) => {
  const dim = size ? { width: size, height: size } : undefined;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={dim}
      aria-hidden="true"
    >
      {id === 'lhc-ring' && (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="5" strokeDasharray="3 2" />
          <circle cx="12" cy="3.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="12" cy="20.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="3.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="20.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </>
      )}
      {id === 'feynman-vertex' && (
        <>
          <path d="M3 5l6 7-6 7" />
          <path d="M9 12c1.2-2 2.4 2 3.6 0s2.4 2 3.6 0" />
          <path d="M16.2 12L21 5M16.2 12L21 19" />
          <circle cx="9" cy="12" r="1.3" fill="currentColor" stroke="none" />
        </>
      )}
      {id === 'higgs-wave' && (
        <>
          <path d="M2.5 5c2.2 13 4.2 14.5 6.2 12.2 1.8-2 2.3-5.2 3.3-5.2s1.5 3.2 3.3 5.2c2 2.3 4 .8 6.2-12.2" />
          <line x1="2.5" y1="12" x2="21.5" y2="12" strokeDasharray="2 2" opacity={0.45} />
        </>
      )}
      {id === 'atom-orbital' && (
        <>
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-60 12 12)" />
          <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
        </>
      )}
      {id === 'radiation' && (
        <>
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
          <path d="M12 10L8.2 3.8A9 9 0 0 1 15.8 3.8Z" fill="currentColor" fillOpacity={0.22} />
          <path d="M10.2 13L6.4 19.2A9 9 0 0 1 3 12Z" fill="currentColor" fillOpacity={0.22} />
          <path d="M13.8 13L21 12A9 9 0 0 1 17.6 19.2Z" fill="currentColor" fillOpacity={0.22} />
        </>
      )}
      {id === 'black-hole' && (
        <>
          <circle cx="12" cy="12" r="4.2" fill="currentColor" fillOpacity={0.35} />
          <ellipse cx="12" cy="12" rx="10" ry="3.2" transform="rotate(-18 12 12)" />
          <path d="M5 10.5A7.5 7.5 0 0 1 19 9.5" opacity={0.55} />
        </>
      )}
      {id === 'rocket-arc' && (
        <>
          <path d="M12 3c2.5 2.8 3.5 6 3.5 10.5L12 16l-3.5-2.5C8.5 9 9.5 5.8 12 3z" />
          <path d="M8.5 13.5l-2.5 3.5 3.5-1M15.5 13.5l2.5 3.5-3.5-1" />
          <path d="M10.5 17.5l1.5 3.5 1.5-3.5" fill="currentColor" fillOpacity={0.3} />
        </>
      )}
      {id === 'mobius-loop' && (
        <path d="M7.5 16.5C4.5 16.5 2.5 14.5 2.5 12S4.5 7.5 7.5 7.5c4 0 5 9 9 9 3 0 5-2 5-4.5s-2-4.5-5-4.5c-4 0-5 9-9 9z" />
      )}
      {id === 'shield-rings' && (
        <>
          <circle cx="12" cy="12" r="9.2" />
          <circle cx="12" cy="12" r="6.2" />
          <path d="M12 8.2l1.1 2.7 2.9.2-2.2 1.9.7 2.8L12 14.3 9.5 15.8l.7-2.8-2.2-1.9 2.9-.2z" fill="currentColor" fillOpacity={0.3} />
        </>
      )}
      {id === 'stormbreaker-axe' && (
        <>
          <line x1="12" y1="3.5" x2="12" y2="21" />
          <path d="M12 5.5c-3.5-2-6.5-1-8 2.2 1.8 1 3.2 2.4 3.8 4.2 1.8-1 3.2-1.8 4.2-2" fill="currentColor" fillOpacity={0.28} />
          <rect x="12" y="5.5" width="4.8" height="4.2" rx="0.5" fill="currentColor" fillOpacity={0.22} />
        </>
      )}
      {id === 'pym-nested' && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="3" opacity={0.45} />
          <rect x="6.5" y="6.5" width="11" height="11" rx="2" opacity={0.75} />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        </>
      )}
      {id === 'falcon-delta' && (
        <>
          <path d="M12 6.5L2.5 14l4.5 1.5L12 11l5 4.5 4.5-1.5L12 6.5z" fill="currentColor" fillOpacity={0.24} />
          <path d="M12 11v6.5M9.5 18l2.5-1 2.5 1" />
        </>
      )}
      {id === 'war-reticle' && (
        <>
          <circle cx="12" cy="12" r="7.5" />
          <line x1="12" y1="2.5" x2="12" y2="7" />
          <line x1="12" y1="17" x2="12" y2="21.5" />
          <line x1="2.5" y1="12" x2="7" y2="12" />
          <line x1="17" y1="12" x2="21.5" y2="12" />
          <rect x="10.2" y="10.2" width="3.6" height="3.6" fill="currentColor" fillOpacity={0.35} />
        </>
      )}
      {id === 'panther-slash' && (
        <>
          <path d="M5 17.5L11.5 4.5M9.5 19.5L16 5.5M14.5 18.5L19.5 8" />
          <polygon points="12,2.5 21,9 12,21.5 3,9" opacity={0.3} />
        </>
      )}
      {id === 'spider-web' && (
        <>
          <polygon points="12,2.5 19,6.5 21,14 16,20.5 8,20.5 3,14 5,6.5" opacity={0.5} />
          <polygon points="12,6.5 16,8.8 17,13 14.2,16.5 9.8,16.5 7,13 8,8.8" />
          <path d="M12 2.5v18M5 6.5l14 14M19 6.5l-14 14M3 14h18" strokeWidth={1.1} opacity={0.75} />
        </>
      )}
      {id === 'sling-portal' && (
        <>
          <circle cx="12" cy="12" r="7.5" strokeDasharray="3.2 2.2" />
          <circle cx="12" cy="12" r="4.5" opacity={0.55} />
          <path d="M12 2.5l1 2M21.5 12l-2 1M12 21.5l-1-2M2.5 12l2-1" />
        </>
      )}
      {id === 'cosmic-board' && (
        <>
          <ellipse cx="12" cy="12" rx="10" ry="3.2" transform="rotate(-24 12 12)" fill="currentColor" fillOpacity={0.22} />
          <circle cx="17.5" cy="7.5" r="2" fill="currentColor" stroke="none" />
        </>
      )}
      {id === 'optic-visor' && (
        <>
          <rect x="2.5" y="8" width="19" height="8" rx="3" />
          <line x1="5" y1="12" x2="19" y2="12" strokeWidth={2.5} />
          <path d="M12 8v8" opacity={0.35} />
        </>
      )}
      {id === 'triple-claws' && (
        <>
          <path d="M6 20L9 4M12 20L12 3M18 20L15 4" strokeWidth={2} />
          <line x1="5" y1="20" x2="19" y2="20" opacity={0.4} />
        </>
      )}
      {id === 'chaos-hex' && (
        <>
          <polygon points="12,2.5 20.5,7.2 20.5,16.8 12,21.5 3.5,16.8 3.5,7.2" />
          <polygon points="12,6.5 16.8,9.2 16.8,14.8 12,17.5 7.2,14.8 7.2,9.2" fill="currentColor" fillOpacity={0.22} />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </>
      )}
      {id === 'mach-chevron' && (
        <>
          <path d="M4.5 6l7.5 6-7.5 6" />
          <path d="M11 6l7.5 6-7.5 6" opacity={0.7} />
        </>
      )}
      {id === 'binary-star' && (
        <>
          <path d="M12 2.2l2.1 6.7 6.9-.1-5.6 4.1 2.2 6.8L12 15.5l-5.6 4.2 2.2-6.8-5.6-4.1 6.9.1z" fill="currentColor" fillOpacity={0.25} />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        </>
      )}
      {id === 'quad-rotor' && (
        <>
          <rect x="8.5" y="9" width="7" height="6" rx="1" fill="currentColor" fillOpacity={0.2} />
          <circle cx="6" cy="6.5" r="2.8" />
          <circle cx="18" cy="6.5" r="2.8" />
          <circle cx="6" cy="17.5" r="2.8" />
          <circle cx="18" cy="17.5" r="2.8" />
        </>
      )}
      {id === 'fusion-arms' && (
        <>
          <circle cx="12" cy="12" r="3.4" fill="currentColor" fillOpacity={0.35} />
          <path d="M4 4l5.5 5.5M20 4l-5.5 5.5M4 20l5.5-5.5M20 20l-5.5-5.5" />
          <circle cx="4" cy="4" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="20" cy="4" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="4" cy="20" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="20" cy="20" r="1.2" fill="currentColor" stroke="none" />
        </>
      )}
      {(id === 'lightning-bolt' || id === 'speed-bolt') && (
        <polygon points="13.5,2.2 5,13 11.2,13 9.8,21.8 19,10.5 12.6,10.5" fill="currentColor" fillOpacity={0.32} />
      )}
      {id === 'solar-diamond' && (
        <>
          <polygon points="12,3 20.5,8.5 12,21 3.5,8.5" fill="currentColor" fillOpacity={0.18} />
          <path d="M8.5 10.2c1.2-1.2 5.8-1.2 5.8.8 0 2-4.8 1.5-4.8 3.6 0 1.4 2.8 2 4.6 1.2" />
        </>
      )}
      {id === 'stealth-wing' && (
        <path
          d="M12 10.5L13.2 8l1.6 2.5L21.5 8l-3 5.5-3.3.2L12 17.2l-3.2-3.5-3.3-.2L2.5 8l6.7 2.5L10.8 8z"
          fill="currentColor"
          fillOpacity={0.28}
        />
      )}
      {id === 'lantern-band' && (
        <>
          <circle cx="12" cy="12" r="5" />
          <line x1="5" y1="4.5" x2="19" y2="4.5" strokeWidth={2.2} />
          <line x1="5" y1="19.5" x2="19" y2="19.5" strokeWidth={2.2} />
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        </>
      )}
      {id === 'boom-vortex' && (
        <>
          <rect x="4" y="4" width="16" height="16" rx="2" opacity={0.45} />
          <circle cx="12" cy="12" r="5.5" />
          <path d="M12 6.5a5.5 5.5 0 0 1 5.5 5.5" strokeWidth={2.4} />
          <circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
        </>
      )}
      {id === 'ocean-trident' && (
        <>
          <line x1="12" y1="3" x2="12" y2="21" />
          <path d="M6.5 5.5v4c0 2.5 2.5 3.5 5.5 3.5s5.5-1 5.5-3.5v-4" />
          <path d="M12 3l-1.5 2.5M12 3l1.5 2.5" />
        </>
      )}
      {id === 'lasso-knot' && (
        <>
          <ellipse cx="12" cy="12" rx="8" ry="4.5" transform="rotate(-12 12 12)" />
          <path d="M16 15.5l4.5 4.5" strokeWidth={2} />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </>
      )}
      {id === 'hydrogen-mark' && (
        <>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
          <circle cx="12" cy="4" r="1.8" fill="currentColor" stroke="none" />
        </>
      )}
      {id === 'crystal-shard' && (
        <>
          <polygon points="12,2.5 17.5,8.5 14.5,21.5 9.5,21.5 6.5,8.5" fill="currentColor" fillOpacity={0.28} />
          <line x1="12" y1="2.5" x2="12" y2="21.5" opacity={0.55} />
        </>
      )}
    </svg>
  );
};
