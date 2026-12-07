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
    title: '03 · Rockets, Propellant Test Stand & Aero',
    subtitle: 'O/F chemistry static fire through 2-stage LEO payloads, air-breathing jets & Mach cones',
    badge: 'Aerospace',
    accent: 'text-amber-300 border-amber-300',
    icon: Rocket,
    nodes: [
      { label: 'Static-Fire Mixtures', href: '/simulations?module=rocket-aero&sub=test-stand', matchPath: '/simulations', matchModule: 'rocket-aero', matchSub: 'test-stand' },
      { label: 'Rocket & Payload Hub', href: '/simulations?module=rocket-aero&sub=rockets', matchPath: '/simulations', matchModule: 'rocket-aero', matchSub: 'rockets' },
      { label: 'Jets (Fan→Scramjet)', href: '/simulations?module=rocket-aero&sub=jets', matchPath: '/simulations', matchModule: 'rocket-aero', matchSub: 'jets' },
      { label: 'Mach Wind Tunnel', href: '/simulations?module=rocket-aero&sub=aero', matchPath: '/simulations', matchModule: 'rocket-aero', matchSub: 'aero' },
      { label: 'Rocket Formulas & Glossary', href: '/learn?tab=formulas&formula=rocket', matchPath: '/learn' },
    ],
  },
  {
    id: 'space-relativity',
    title: '04 · Deep Space, Wormholes, Kerr & Orbits',
    subtitle: 'General Relativity starlight bending, Doppler Black Holes, Kerr spin, Wormholes & Lagrange L2',
    badge: 'Relativity',
    accent: 'text-purple-400 border-purple-400',
    icon: Orbit,
    nodes: [
      { label: 'Gravity Bends Light', href: '/simulations?module=universe-laws&sub=lensing', matchPath: '/simulations', matchModule: 'universe-laws', matchSub: 'lensing' },
      { label: 'Doppler Black Hole', href: '/simulations?module=universe-laws&sub=black-hole', matchPath: '/simulations', matchModule: 'universe-laws', matchSub: 'black-hole' },
      { label: 'Kerr Spin & Penrose', href: '/simulations?module=universe-laws&sub=kerr-bh', matchPath: '/simulations', matchModule: 'universe-laws', matchSub: 'kerr-bh' },
      { label: 'Andromeda Wormhole', href: '/simulations?module=universe-laws&sub=wormhole', matchPath: '/simulations', matchModule: 'universe-laws', matchSub: 'wormhole' },
      { label: 'Lagrange L1–L5 & LIGO', href: '/simulations?module=universe-laws&sub=lagrange-orbits', matchPath: '/simulations', matchModule: 'universe-laws', matchSub: 'lagrange-orbits' },
      { label: 'Relativity Glossary', href: '/learn?tab=glossary&term=wormhole-bridge', matchPath: '/learn' },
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
