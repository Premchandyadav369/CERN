'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useGlobalStore } from '@/lib/store';
import { UniverseEmblem, type EmblemId } from '@/components/ui/UniverseEmblems';

interface RibbonItem {
  id: EmblemId;
  label: string;
  href: string;
  color: string;
}

const ROW_ONE: RibbonItem[] = [
  { id: 'lhc-ring', label: 'LHC 27 km', href: '/accelerators', color: '#00E5FF' },
  { id: 'shield-rings', label: 'Vibranium', href: '/simulations?module=mcu-avengers&sub=vibranium', color: '#38BDF8' },
  { id: 'speed-bolt', label: 'Flash IMP', href: '/simulations?module=dc-universe&sub=flash-imp', color: '#FFE600' },
  { id: 'atom-orbital', label: 'Quantum Lab', href: '/simulations?module=quantum-nuclear', color: '#00E5FF' },
  { id: 'stormbreaker-axe', label: 'Stormbreaker', href: '/simulations?module=mcu-avengers&sub=stormbreaker', color: '#38BDF8' },
  { id: 'solar-diamond', label: 'Solar Spectrum', href: '/simulations?module=dc-universe&sub=superman-solar', color: '#60A5FA' },
  { id: 'higgs-wave', label: 'Higgs EWSB', href: '/simulations?module=discovery', color: '#FFE600' },
  { id: 'stealth-wing', label: 'Bat-Glide', href: '/simulations?module=dc-universe&sub=batman-cape', color: '#FBBF24' },
  { id: 'pym-nested', label: 'Pym Particles', href: '/simulations?module=mcu-avengers&sub=pym-particles', color: '#FF0055' },
  { id: 'lantern-band', label: '300 MW/N', href: '/simulations?module=dc-universe&sub=green-lantern', color: '#22C55E' },
  { id: 'feynman-vertex', label: 'Feynman S-Matrix', href: '/simulations?module=feynman', color: '#00FF66' },
  { id: 'spider-web', label: 'Web Tension', href: '/simulations?module=mcu-avengers&sub=spider-web', color: '#FF1744' },
];

const ROW_TWO: RibbonItem[] = [
  { id: 'hydrogen-mark', label: 'Cherenkov H¹', href: '/simulations?module=dc-universe&sub=dr-manhattan', color: '#38BDF8' },
  { id: 'black-hole', label: 'Frontiers (12)', href: '/frontiers', color: '#FDE047' },
  { id: 'chaos-hex', label: 'Hex Potential', href: '/simulations?module=mcu-avengers&sub=scarlet-witch', color: '#EC4899' },
  { id: 'ocean-trident', label: 'Hadal 1100 bar', href: '/simulations?module=dc-universe&sub=aquaman-trench', color: '#06B6D4' },
  { id: 'sling-portal', label: 'Sling Ring', href: '/simulations?module=mcu-avengers&sub=sling-ring', color: '#FFB300' },
  { id: 'boom-vortex', label: 'Boom Tube', href: '/simulations?module=dc-universe&sub=cyborg-boom', color: '#C084FC' },
  { id: 'rocket-arc', label: 'Starship Catch', href: '/simulations?module=rocket-aero&sub=landing', color: '#00E5FF' },
  { id: 'triple-claws', label: 'Adamantium', href: '/simulations?module=mcu-avengers&sub=wolverine-adamantium', color: '#FACC15' },
  { id: 'lasso-knot', label: 'Lasso Wave', href: '/simulations?module=dc-universe&sub=wonder-woman', color: '#FACC15' },
  { id: 'crystal-shard', label: 'Kryptonite Pb', href: '/simulations?module=dc-universe&sub=kryptonite-decay', color: '#4ADE80' },
  { id: 'mobius-loop', label: 'Quantum GPS', href: '/simulations?module=mcu-avengers&sub=avengers-quantum', color: '#C084FC' },
  { id: 'quad-rotor', label: 'Helicarrier', href: '/simulations?module=mcu-avengers&sub=helicarrier', color: '#00E5FF' },
];

/**
 * Scroll-linked dual-row geometric SVG emblem ribbon above the global footer.
 * Translates smoothly left/right with scroll position while respecting reduceMotion.
 */
export const ScrollSymbolRibbon: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const xLeft = useTransform(scrollYProgress, [0, 1], ['0%', '-16%']);
  const xRight = useTransform(scrollYProgress, [0, 1], ['-16%', '0%']);

  const renderChip = (item: RibbonItem, key: string) => (
    <Link
      key={key}
      href={item.href}
      className="group shrink-0 inline-flex items-center gap-2 px-3 py-1.5 bg-canvas-surface border-2 border-black shadow-[2px_2px_0px_#000] hover:border-cern-cyan transition-transform duration-150 hover:-translate-y-0.5"
    >
      <span
        className="w-6 h-6 flex items-center justify-center border border-black bg-[#040914] transition-transform duration-300 group-hover:rotate-12"
        style={{ color: item.color }}
      >
        <UniverseEmblem id={item.id} className="w-4 h-4" />
      </span>
      <span className="font-mono text-[11px] font-semibold text-text-secondary group-hover:text-white whitespace-nowrap">
        {item.label}
      </span>
    </Link>
  );

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden border-t-2 border-black bg-[#040812] py-4 space-y-2.5 select-none"
      aria-label="Scroll-linked physics and hero motif emblems"
    >
      <motion.div
        style={reduceMotion ? undefined : { x: xLeft }}
        className="flex items-center gap-2.5 w-max px-4"
      >
        {[...ROW_ONE, ...ROW_ONE].map((item, idx) => renderChip(item, `r1-${idx}-${item.id}`))}
      </motion.div>

      <motion.div
        style={reduceMotion ? undefined : { x: xRight }}
        className="flex items-center gap-2.5 w-max px-4"
      >
        {[...ROW_TWO, ...ROW_TWO].map((item, idx) => renderChip(item, `r2-${idx}-${item.id}`))}
      </motion.div>

      <p className="text-center font-mono text-[10px] text-text-muted px-4 pt-0.5">
        Click any emblem to launch its physics simulator · Original geometric motif SVGs (not official studio/CERN trademarks)
      </p>
    </div>
  );
};
