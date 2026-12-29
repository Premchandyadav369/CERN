'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useGlobalStore } from '@/lib/store';
import { UniverseEmblem, type EmblemId } from '@/components/ui/UniverseEmblems';
import { SCIENCE_ORGS, TECH_LOGOS, TechBrandSvg } from '@/components/ui/TechAndOrgMarks';

interface RibbonItem {
  id: EmblemId;
  label: string;
  href: string;
  color: string;
}

const EMBLEM_ROW: RibbonItem[] = [
  { id: 'lhc-ring', label: 'LHC 27 km', href: '/accelerators', color: '#00E5FF' },
  { id: 'shield-rings', label: 'Vibranium', href: '/simulations?module=mcu-avengers&sub=vibranium', color: '#38BDF8' },
  { id: 'speed-bolt', label: 'Flash IMP', href: '/simulations?module=dc-universe&sub=flash-imp', color: '#FFE600' },
  { id: 'atom-orbital', label: 'Quantum Lab', href: '/simulations?module=quantum-nuclear', color: '#00E5FF' },
  { id: 'stormbreaker-axe', label: 'Stormbreaker', href: '/simulations?module=mcu-avengers&sub=stormbreaker', color: '#38BDF8' },
  { id: 'solar-diamond', label: 'Solar Spectrum', href: '/simulations?module=dc-universe&sub=superman-solar', color: '#60A5FA' },
  { id: 'stealth-wing', label: 'Bat-Glide', href: '/simulations?module=dc-universe&sub=batman-cape', color: '#FBBF24' },
  { id: 'pym-nested', label: 'Pym Particles', href: '/simulations?module=mcu-avengers&sub=pym-particles', color: '#FF0055' },
  { id: 'lantern-band', label: '300 MW/N', href: '/simulations?module=dc-universe&sub=green-lantern', color: '#22C55E' },
  { id: 'spider-web', label: 'Web Tension', href: '/simulations?module=mcu-avengers&sub=spider-web', color: '#FF1744' },
  { id: 'hydrogen-mark', label: 'Cherenkov H¹', href: '/simulations?module=dc-universe&sub=dr-manhattan', color: '#38BDF8' },
  { id: 'black-hole', label: 'Frontiers (12)', href: '/frontiers', color: '#FDE047' },
  { id: 'chaos-hex', label: 'Hex Potential', href: '/simulations?module=mcu-avengers&sub=scarlet-witch', color: '#EC4899' },
  { id: 'ocean-trident', label: 'Hadal 1100 bar', href: '/simulations?module=dc-universe&sub=aquaman-trench', color: '#06B6D4' },
  { id: 'sling-portal', label: 'Sling Ring', href: '/simulations?module=mcu-avengers&sub=sling-ring', color: '#FFB300' },
  { id: 'boom-vortex', label: 'Boom Tube', href: '/simulations?module=dc-universe&sub=cyborg-boom', color: '#C084FC' },
  { id: 'rocket-arc', label: 'Starship Catch', href: '/simulations?module=rocket-aero&sub=landing', color: '#00E5FF' },
  { id: 'crystal-shard', label: 'Kryptonite Pb', href: '/simulations?module=dc-universe&sub=kryptonite-decay', color: '#4ADE80' },
];

/**
 * Scroll-linked 3-row parallax ribbon above the global footer:
 *  1) Real technology brand SVGs (Simple Icons MIT/CC0)
 *  2) Clean typographic badges for referenced science & space organizations
 *  3) Clickable physics, Marvel & DC motif emblems
 */
export const ScrollSymbolRibbon: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const xLeft = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const xRight = useTransform(scrollYProgress, [0, 1], ['-16%', '0%']);
  const xLeftSlow = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden border-t-2 border-black bg-[#040812] py-4 space-y-2.5 select-none"
      aria-label="Technologies, referenced science organizations, and interactive simulator emblems"
    >
      {/* Row 1: Real Tech Stack Logos (Simple Icons) */}
      <motion.div
        style={reduceMotion ? undefined : { x: xLeft }}
        className="flex items-center gap-2.5 w-max px-4"
      >
        {[...TECH_LOGOS, ...TECH_LOGOS].map((tech, idx) => {
          const isExternal = tech.href.startsWith('http');
          const inner = (
            <>
              <span
                className="w-6 h-6 flex items-center justify-center border border-black bg-[#081224] transition-transform duration-200 group-hover:scale-110"
                style={{ color: tech.color }}
              >
                <TechBrandSvg path={tech.path} className="w-4 h-4" />
              </span>
              <span className="font-mono text-[11px] font-semibold text-white whitespace-nowrap">
                {tech.label}
              </span>
            </>
          );
          const cls =
            'group shrink-0 inline-flex items-center gap-2 px-3 py-1.5 bg-canvas-surface border-2 border-black shadow-[2px_2px_0px_#000] hover:border-cern-cyan transition-transform duration-150 hover:-translate-y-0.5';
          return isExternal ? (
            <a key={`tech-${idx}-${tech.id}`} href={tech.href} target="_blank" rel="noreferrer" className={cls}>
              {inner}
            </a>
          ) : (
            <Link key={`tech-${idx}-${tech.id}`} href={tech.href} className={cls}>
              {inner}
            </Link>
          );
        })}
      </motion.div>

      {/* Row 2: Referenced Science & Space Organizations */}
      <motion.div
        style={reduceMotion ? undefined : { x: xRight }}
        className="flex items-center gap-2.5 w-max px-4"
      >
        {[...SCIENCE_ORGS, ...SCIENCE_ORGS].map((org, idx) => (
          <Link
            key={`org-${idx}-${org.code}`}
            href={org.href}
            className="group shrink-0 inline-flex items-center gap-2 px-3 py-1.5 bg-[#071120] border-2 border-black shadow-[2px_2px_0px_#000] hover:border-white transition-transform duration-150 hover:-translate-y-0.5"
          >
            <span
              className="w-2 h-2 shrink-0"
              style={{ backgroundColor: org.accent }}
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] font-black tracking-wide whitespace-nowrap" style={{ color: org.accent }}>
              {org.code}
            </span>
            <span className="font-mono text-[10px] text-text-muted group-hover:text-text-secondary whitespace-nowrap">
              {org.subtitle}
            </span>
          </Link>
        ))}
      </motion.div>

      {/* Row 3: Physics & Hero Motif Emblems */}
      <motion.div
        style={reduceMotion ? undefined : { x: xLeftSlow }}
        className="flex items-center gap-2.5 w-max px-4"
      >
        {[...EMBLEM_ROW, ...EMBLEM_ROW].map((item, idx) => (
          <Link
            key={`em-${idx}-${item.id}`}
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
        ))}
      </motion.div>

      <p className="text-center font-mono text-[10px] text-text-muted px-4 pt-0.5">
        Tech logos: Simple Icons (MIT/CC0) · Science &amp; space organizations shown as educational references only (no official affiliation or endorsement) · Hero icons: original geometric motifs
      </p>
    </div>
  );
};
