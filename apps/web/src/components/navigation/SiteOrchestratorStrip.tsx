'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Compass, Layers, Orbit, Rocket, Zap } from 'lucide-react';

interface TrackNode {
  label: string;
  href: string;
  matchPath: string;
  matchModule?: string;
  matchSub?: string;
}

interface OrchestratorTrack {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  accent: string;
  icon: typeof Zap;
  nodes: TrackNode[];
}

const TRACKS: OrchestratorTrack[] = [
  {
    id: 'collider-chain',
    title: '01 · Collider Chain: Proton → 5σ Discovery',
    subtitle: 'Full CERN physics workflow from H⁻ gas bottle to Higgs discovery & real CMS/ATLAS Open Data',
    badge: 'CERN Core',
    accent: 'text-cern-cyan border-cern-cyan',
    icon: Zap,
    nodes: [
      { label: 'Injector & Partons', href: '/accelerators', matchPath: '/accelerators' },
      { label: 'LHC 6.8 TeV Ring', href: '/simulations?module=lhc', matchPath: '/simulations', matchModule: 'lhc' },
      { label: '3D Detector Twins', href: '/detectors', matchPath: '/detectors' },
      { label: 'TriggerMind AI', href: '/ai-lab', matchPath: '/ai-lab' },
      { label: 'Real Open Data', href: '/open-data', matchPath: '/open-data' },
      { label: '5σ Mass Peak', href: '/simulations?module=discovery', matchPath: '/simulations', matchModule: 'discovery' },
      { label: 'Formula & Glossary', href: '/learn?tab=formulas&formula=discovery', matchPath: '/learn' },
    ],
  },
  {
    id: 'frontiers-quantum-missions',
    title: '05 · Frontiers, Quantum, Fusion, Space Missions & Exams',
    subtitle: 'Run 3/HL-LHC Event Player, FASER/SHiP, Double-Slit, ITER Q≥10 Fusion, Mars Porkchop, Chaos & Mission Exams',
    badge: 'New 24 Labs',
    accent: 'text-[#00FF66] border-[#00FF66]',
    icon: Orbit,
    nodes: [
      { label: 'Run 3 Event Player', href: '/simulations?module=event-player', matchPath: '/simulations', matchModule: 'event-player' },
      { label: 'Physics Playground (6 Toys)', href: '/simulations?module=physics-playground', matchPath: '/simulations', matchModule: 'physics-playground' },
      { label: 'CERN Frontiers', href: '/simulations?module=cern-frontiers', matchPath: '/simulations', matchModule: 'cern-frontiers' },
      { label: 'Quantum & ITER', href: '/simulations?module=quantum-nuclear', matchPath: '/simulations', matchModule: 'quantum-nuclear' },
      { label: 'Porkchop & JWST', href: '/simulations?module=space-missions', matchPath: '/simulations', matchModule: 'space-missions' },
      { label: 'Planet Survival & ISRU', href: '/simulations?module=planetary-survival', matchPath: '/simulations', matchModule: 'planetary-survival' },
      { label: 'Chemistry Suite (9-in-1)', href: '/simulations?module=chemistry-lab', matchPath: '/simulations', matchModule: 'chemistry-lab' },
      { label: 'Chaos & Earth CFD', href: '/simulations?module=waves-earth', matchPath: '/simulations', matchModule: 'waves-earth' },
      { label: '12 Missions & Exam', href: '/simulations?module=mission-exam', matchPath: '/simulations', matchModule: 'mission-exam' },
    ],
  },
  {
    id: 'hllhc-engineering',
    title: '02 · 2026 Run 3 → HL-LHC (2030) Engineering',
    subtitle: 'Superfluid 1.9 K cryogenics, Nb₃Sn magnets, WLCG computing & live PDG verification benchmarks',
    badge: 'Up to 2030',
    accent: 'text-emerald-400 border-emerald-400',
    icon: Layers,
    nodes: [
      { label: 'CERN 2026+ Hub', href: '/research', matchPath: '/research' },
      { label: '1.9 K Cryo & RF', href: '/engineering', matchPath: '/engineering' },
      { label: 'HL-LHC Crab Cavity', href: '/simulations?module=crab', matchPath: '/simulations', matchModule: 'crab' },
      { label: 'WLCG Exascale Grid', href: '/computing', matchPath: '/computing' },
      { label: '10/10 Tech Dossier', href: '/portfolio', matchPath: '/portfolio' },
    ],
  },
  {
    id: 'rockets-propellants',
    title: '03 · Rockets, Starship Catch, Re-entry & Ion Propulsion',
    subtitle: 'Starship Mechazilla catch & F9 ASDS landing, O/F static fire, 2-stage payloads, gravity assists, plasma re-entry & Hall Ion',
    badge: 'Aerospace',
    accent: 'text-amber-300 border-amber-300',
    icon: Rocket,
    nodes: [
      { label: 'Starship Catch & F9 Landing', href: '/simulations?module=rocket-aero&sub=landing', matchPath: '/simulations', matchModule: 'rocket-aero', matchSub: 'landing' },
      { label: 'Static-Fire Mixtures', href: '/simulations?module=rocket-aero&sub=test-stand', matchPath: '/simulations', matchModule: 'rocket-aero', matchSub: 'test-stand' },
      { label: 'Rocket & Payload Hub', href: '/simulations?module=rocket-aero&sub=rockets', matchPath: '/simulations', matchModule: 'rocket-aero', matchSub: 'rockets' },
      { label: 'Gravity Assist & Oberth', href: '/simulations?module=rocket-aero&sub=slingshot', matchPath: '/simulations', matchModule: 'rocket-aero', matchSub: 'slingshot' },
      { label: 'Re-entry Heat Shield', href: '/simulations?module=rocket-aero&sub=reentry', matchPath: '/simulations', matchModule: 'rocket-aero', matchSub: 'reentry' },
      { label: 'Ion, NERVA & Solar Sail', href: '/simulations?module=rocket-aero&sub=deep-propulsion', matchPath: '/simulations', matchModule: 'rocket-aero', matchSub: 'deep-propulsion' },
      { label: 'Rocket Formulas & Sim', href: '/learn?tab=formulas&formula=oberth-slingshot', matchPath: '/learn' },
    ],
  },
  {
    id: 'space-relativity',
    title: '04 · Deep Space: Black Holes, Wormholes, Exoplanets & Storms',
    subtitle: 'Schwarzschild/Kerr horizons, Wormholes, Supernovae, Spaghettification, Exoplanets, Warp & CME Auroras',
    badge: 'Deep Space',
    accent: 'text-purple-400 border-purple-400',
    icon: Orbit,
    nodes: [
      { label: 'Solar System Orrery', href: '/simulations?module=solar-system', matchPath: '/simulations', matchModule: 'solar-system' },
      { label: 'Doppler Black Hole', href: '/simulations?module=universe-laws&sub=black-hole', matchPath: '/simulations', matchModule: 'universe-laws', matchSub: 'black-hole' },
      { label: 'Andromeda Wormhole', href: '/simulations?module=universe-laws&sub=wormhole', matchPath: '/simulations', matchModule: 'universe-laws', matchSub: 'wormhole' },
      { label: 'Supernovae & Remnants', href: '/simulations?module=universe-laws&sub=supernova', matchPath: '/simulations', matchModule: 'universe-laws', matchSub: 'supernova' },
      { label: 'Spaghettification', href: '/simulations?module=universe-laws&sub=spaghettification', matchPath: '/simulations', matchModule: 'universe-laws', matchSub: 'spaghettification' },
      { label: 'Exoplanet Transits', href: '/simulations?module=universe-laws&sub=exoplanets', matchPath: '/simulations', matchModule: 'universe-laws', matchSub: 'exoplanets' },
      { label: 'Solar CME & Kessler', href: '/simulations?module=universe-laws&sub=space-weather', matchPath: '/simulations', matchModule: 'universe-laws', matchSub: 'space-weather' },
      { label: '47-Term Space Glossary', href: '/learn?tab=glossary&term=propulsive-landing-catch', matchPath: '/learn' },
    ],
  },
];

export const SiteOrchestratorStrip: React.FC<{ defaultTrackId?: string }> = ({
  defaultTrackId = 'collider-chain',
}) => {
  const pathname = usePathname();
  const [urlQuery, setUrlQuery] = useState<{ mod: string | null; sub: string | null }>({
    mod: null,
    sub: null,
  });
  const [selectedTrackId, setSelectedTrackId] = useState<string>(defaultTrackId);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = new URLSearchParams(window.location.search);
    const mod = p.get('module');
    const sub = p.get('sub');
    setUrlQuery({ mod, sub });

    if (mod === 'rocket-aero') setSelectedTrackId('rockets-propellants');
    else if (mod === 'universe-laws') setSelectedTrackId('space-relativity');
    else if (
      pathname.startsWith('/research') ||
      pathname.startsWith('/engineering') ||
      pathname.startsWith('/computing') ||
      pathname.startsWith('/portfolio') ||
      mod === 'crab'
    ) {
      setSelectedTrackId('hllhc-engineering');
    }
  }, [pathname]);

  const activeTrack = useMemo(
    () => TRACKS.find((t) => t.id === selectedTrackId) ?? TRACKS[0],
    [selectedTrackId]
  );

  const activeIdx = useMemo(() => {
    return activeTrack.nodes.findIndex((n) => {
      if (n.matchModule) {
        if (urlQuery.mod !== n.matchModule) return false;
        if (n.matchSub) return (urlQuery.sub || '') === n.matchSub;
        return true;
      }
      return n.matchPath === pathname;
    });
  }, [activeTrack, pathname, urlQuery]);

  const nextNode =
    activeIdx >= 0 && activeIdx < activeTrack.nodes.length - 1
      ? activeTrack.nodes[activeIdx + 1]
      : activeTrack.nodes[0];

  return (
    <section
      aria-label="End-to-End Platform Orchestrator"
      className="p-4 sm:p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b-2 border-black pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-cern-cyan font-bold">
            <Compass className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>End-to-End Concept &amp; Simulator Orchestrator</span>
          </div>
          <p className="text-xs text-text-secondary font-sans">{activeTrack.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
          {TRACKS.map((t) => {
            const Icon = t.icon;
            const active = t.id === activeTrack.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTrackId(t.id)}
                className={`px-2.5 py-1.5 border-2 border-black inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-cern-cyan text-black font-bold shadow-[2px_2px_0px_#000]'
                    : 'bg-canvas-sub text-text-secondary hover:text-white hover:bg-canvas-raised'
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{t.badge}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Breadcrumb Chain */}
      <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
        {activeTrack.nodes.map((node, i) => {
          const isCurrent = i === activeIdx;
          return (
            <React.Fragment key={node.href}>
              <Link
                href={node.href}
                className={`px-2.5 py-1.5 border-2 border-black transition-colors inline-flex items-center gap-1.5 ${
                  isCurrent
                    ? 'bg-emerald-400 text-black font-bold shadow-[2px_2px_0px_#000]'
                    : 'bg-canvas-sub hover:bg-canvas-raised text-white'
                }`}
              >
                <span className="opacity-70 text-[10px]">0{i + 1}</span>
                <span>{node.label}</span>
              </Link>
              {i < activeTrack.nodes.length - 1 && (
                <ArrowRight className="w-3.5 h-3.5 text-text-muted shrink-0" />
              )}
            </React.Fragment>
          );
        })}

        <Link
          href={nextNode.href}
          className="ml-auto px-3 py-1.5 bg-amber-300 hover:bg-amber-400 text-black font-bold border-2 border-black shadow-[2px_2px_0px_#000] inline-flex items-center gap-1.5"
        >
          <span>{activeIdx >= 0 ? 'Next in Pipeline:' : 'Start Track:'} {nextNode.label}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
};
