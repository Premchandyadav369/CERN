'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useGlobalStore, UserLevel, OPERATOR_MISSIONS } from '@/lib/store';
import {
  Search,
  Eye,
  Award,
  Volume2,
  VolumeX,
  Clock,
  Compass,
  Activity,
  ChevronDown,
  Zap,
  SlidersHorizontal,
  BookOpen,
} from 'lucide-react';
import { AppLogo } from '@/components/ui/AppLogo';
import { playTemPadClick } from '@/lib/sonifier';

const LEVEL_OPTIONS: { id: UserLevel; shortLabel: string; fullLabel: string }[] = [
  { id: 'BEGINNER', shortLabel: '101', fullLabel: 'Beginner (School / 101 Intuition)' },
  { id: 'UNDERGRAD', shortLabel: 'BSc', fullLabel: 'Undergraduate Physics' },
  { id: 'RESEARCHER', shortLabel: 'PhD', fullLabel: 'Researcher Equations' },
];

interface NavGroup {
  id: string;
  label: string;
  href: string;
  matches: string[];
  subLinks?: { href: string; label: string }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    href: '/',
    matches: ['/', '/portfolio'],
    subLinks: [
      { href: '/', label: 'Control Center Overview' },
      { href: '/portfolio', label: 'CERN Recruiter & Tech Dossier' },
    ],
  },
  {
    id: 'accelerators',
    label: 'Accelerators',
    href: '/accelerators',
    matches: ['/accelerators', '/engineering', '/projects'],
    subLinks: [
      { href: '/accelerators', label: 'Accelerator Complex' },
      { href: '/engineering', label: 'Cryo, Vacuum & RF' },
      { href: '/projects', label: '3D Tunnel & 22 Projects' },
    ],
  },
  {
    id: 'detectors',
    label: 'Detectors & Data',
    href: '/detectors',
    matches: ['/detectors', '/experiments', '/open-data', '/research'],
    subLinks: [
      { href: '/detectors', label: '3D Detector Twins' },
      { href: '/research', label: 'All CERN Research (Up to Today)' },
      { href: '/experiments', label: 'Experiments (ATLAS–QTI)' },
      { href: '/open-data', label: 'Real CERN Open Data' },
    ],
  },
  {
    id: 'simulations',
    label: 'Simulations',
    href: '/simulations',
    matches: ['/simulations', '/future-tech', '/frontiers', '/ai-lab', '/computing'],
    subLinks: [
      { href: '/simulations', label: '42 Interactive Physics & Chem Hubs' },
      { href: '/frontiers', label: '12 Unsolved Science & Breakthroughs' },
      { href: '/simulations?module=applied-frontier', label: 'Applied Spin-Offs, Cryo-Quantum & GW' },
      { href: '/simulations?module=cern-partners', label: 'CERN Partners, BL4S & Competitions' },
      { href: '/future-tech', label: 'Future Space Habitats & Megastructures (2D)' },
      { href: '/simulations?module=chemistry-lab', label: 'Chemistry Suite (Acids, VSEPR, Redox)' },
      { href: '/simulations?module=planetary-survival', label: 'Planet Suit Survival & ISRU (H₂O/O₂/H₂)' },
      { href: '/simulations?module=physics-playground', label: 'Interactive Playground (6 Toys)' },
      { href: '/simulations?module=mission-exam', label: 'Challenges & 150s Exam' },
      { href: '/simulations?module=cern-frontiers', label: 'CERN Frontiers (FASER/SHiP/g-2)' },
      { href: '/simulations?module=event-player', label: 'Run 3 / HL-LHC Event Player' },
      { href: '/simulations?module=quantum-nuclear', label: 'Quantum, ITER Fusion & PET' },
      { href: '/simulations?module=space-missions', label: 'Mars Porkchop, Moon & JWST' },
      { href: '/simulations?module=waves-earth', label: 'Fourier, Chaos & Earth CFD' },
      { href: '/simulations?module=solar-system', label: 'Solar System Simulator (NASA)' },
      { href: '/simulations?module=rocket-aero&sub=landing', label: 'Starship Catch & Booster Landing' },
      { href: '/simulations?module=rocket-aero', label: 'Rockets & Propellant Test Stand' },
      { href: '/simulations?module=universe-laws', label: 'Black Holes, Wormholes & Space' },
      { href: '/ai-lab', label: 'AI TriggerMind & Copilot' },
      { href: '/computing', label: 'WLCG Computing Grid' },
    ],
  },
  {
    id: 'challenges',
    label: 'Challenges',
    href: '/challenges',
    matches: ['/challenges'],
  },
  {
    id: 'learn',
    label: 'Learn',
    href: '/learn',
    matches: ['/learn', '/methodology', '/brand', '/about'],
    subLinks: [
      { href: '/learn', label: 'Glossary & Particles' },
      { href: '/research', label: 'All CERN Research (2026+)' },
      { href: '/methodology', label: 'Methodology & Equations' },
      { href: '/portfolio', label: 'CERN Technical Dossier' },
      { href: '/brand', label: 'Logo & App Icons' },
      { href: '/about', label: 'Governance & Sources' },
    ],
  },
];

export const TopBar: React.FC = () => {
  const pathname = usePathname();
  const userLevel = useGlobalStore((s) => s.userLevel);
  const setUserLevel = useGlobalStore((s) => s.setUserLevel);
  const eli5Mode = useGlobalStore((s) => s.eli5Mode);
  const toggleEli5Mode = useGlobalStore((s) => s.toggleEli5Mode);
  const dataClassOverlay = useGlobalStore((s) => s.dataClassOverlay);
  const setDataClassOverlay = useGlobalStore((s) => s.setDataClassOverlay);
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const setReduceMotion = useGlobalStore((s) => s.setReduceMotion);
  const soundEnabled = useGlobalStore((s) => s.soundEnabled);
  const toggleSoundEnabled = useGlobalStore((s) => s.toggleSoundEnabled);
  const tvaMode = useGlobalStore((s) => s.tvaMode);
  const toggleTvaMode = useGlobalStore((s) => s.toggleTvaMode);
  const setMissionsOpen = useGlobalStore((s) => s.setMissionsOpen);
  const completedMissions = useGlobalStore((s) => s.completedMissions);
  const betCredits = useGlobalStore((s) => s.betCredits);
  const hydrateBets = useGlobalStore((s) => s.hydrateBets);
  const companionOpen = useGlobalStore((s) => s.companionOpen);
  const toggleCompanion = useGlobalStore((s) => s.toggleCompanion);
  const setCommandPaletteOpen = useGlobalStore((s) => s.setCommandPaletteOpen);

  const [lhcStatusOpen, setLhcStatusOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const controlsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    hydrateBets();
  }, [hydrateBets]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (controlsRef.current && !controlsRef.current.contains(e.target as Node)) {
        setControlsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const activeGroup =
    NAV_GROUPS.find((g) =>
      g.matches.some((m) => (m === '/' ? pathname === '/' : pathname.startsWith(m)))
    ) || NAV_GROUPS[0];

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-black bg-canvas/95 backdrop-blur-md shadow-[0_3px_0_0_#000]">
      {/* Primary Brand, 6-Pillar Navigation & Focused Controls */}
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 px-3 lg:px-5 h-14 overflow-visible">
        {/* Left: Final PARTON Logo + Wordmark + LHC Status */}
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <AppLogo size={26} variant="minimal" />
            <span className="font-display font-semibold text-[15px] tracking-tight text-white">
              PARTON
            </span>
          </Link>

          <div className="relative hidden 2xl:block">
            <button
              type="button"
              onClick={() => setLhcStatusOpen((o) => !o)}
              aria-expanded={lhcStatusOpen}
              className="flex items-center gap-1.5 px-2 py-1 bg-canvas-surface hover:bg-canvas-raised border border-black text-[11px] font-mono text-emerald-400 font-medium whitespace-nowrap cursor-pointer transition-colors duration-150 tabular-nums"
              title="View LHC Run 3 Nominal Cycle Telemetry"
            >
              <span className="w-1.5 h-1.5 bg-emerald-400" aria-hidden="true" />
              <span>6.8 TeV</span>
              <ChevronDown className="w-3 h-3 text-text-muted" strokeWidth={1.5} />
            </button>

            {lhcStatusOpen && (
              <div className="absolute left-0 top-full mt-2 w-72 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] p-3 text-xs font-mono space-y-2 z-50">
                <div className="flex items-center justify-between border-b border-black pb-1.5">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.5} />
                    CERN Run 3 → LS3 Era
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 bg-emerald-400 text-black font-semibold">
                    ~550 fb⁻¹
                  </span>
                </div>
                <div className="space-y-1 text-[11px] tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Run 3 Energy √s:</span>
                    <span className="text-cern-cyan font-medium">13.6 TeV (2×6.8)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Current Upgrade:</span>
                    <span className="text-white">LS3 Nb₃Sn → 2030 HL-LHC</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Cryostat bath temp:</span>
                    <span className="text-cern-cyan font-medium">1.90 K (He-II)</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <Link
                    href="/simulations?module=lhc-fill"
                    onClick={() => setLhcStatusOpen(false)}
                    className="block text-center py-1.5 bg-cern-cyan hover:bg-[#5df0ff] text-black font-semibold border border-black text-[11px] transition-colors duration-150"
                  >
                    24h Fill Lab
                  </Link>
                  <Link
                    href="/research"
                    onClick={() => setLhcStatusOpen(false)}
                    className="block text-center py-1.5 bg-canvas-raised hover:bg-black text-white font-semibold border border-black text-[11px] transition-colors duration-150"
                  >
                    2026+ Research
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Clean 6-Pillar Desktop Navigation */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-0.5 xl:gap-1 font-mono min-w-0">
          {NAV_GROUPS.map((group) => {
            const isActive = activeGroup.id === group.id;
            return (
              <Link
                key={group.id}
                href={group.href}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap px-2 xl:px-2.5 py-1.5 text-[11px] xl:text-xs font-medium border transition-colors duration-150 ${
                  isActive
                    ? 'bg-canvas-raised border-cern-cyan text-white'
                    : 'border-transparent text-text-secondary hover:text-white hover:bg-canvas-surface'
                }`}
              >
                {group.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Focused Utility Controls */}
        <div className="flex items-center gap-1 xl:gap-1.5 shrink-0">
          {/* Search ⌘K */}
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="flex items-center gap-1 px-2 py-1 text-xs font-mono font-medium bg-canvas-surface hover:bg-canvas-raised border-2 border-black shadow-[2px_2px_0px_#000] text-text-secondary hover:text-white transition-colors duration-150 cursor-pointer"
            title="Search pages, particles, datasets (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5 text-cern-cyan" strokeWidth={1.5} />
            <span className="hidden xl:inline">Search</span>
            <kbd className="hidden 2xl:inline-block px-1 bg-black border border-white/15 text-[10px] text-text-muted">
              ⌘K
            </kbd>
          </button>

          {/* Depth Switcher (101 / BSc / PhD) */}
          <div
            role="group"
            aria-label="Physics depth level"
            className="hidden sm:flex items-center p-0.5 bg-canvas-surface border-2 border-black shadow-[2px_2px_0px_#000] text-[11px] font-mono"
          >
            {LEVEL_OPTIONS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setUserLevel(lvl.id)}
                className={`px-2 py-0.5 font-medium transition-colors duration-150 cursor-pointer ${
                  userLevel === lvl.id
                    ? 'bg-cern-cyan text-black font-semibold'
                    : 'text-text-muted hover:text-white'
                }`}
                aria-label={lvl.fullLabel}
                title={lvl.fullLabel}
              >
                {lvl.shortLabel}
              </button>
            ))}
          </div>

          {/* Simple ELI5 Mode Toggle */}
          <button
            type="button"
            onClick={toggleEli5Mode}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-mono font-semibold border-2 border-black shadow-[2px_2px_0px_#000] transition-colors duration-150 cursor-pointer ${
              eli5Mode
                ? 'bg-amber-300 text-black'
                : 'bg-canvas-surface text-text-secondary hover:text-white hover:bg-canvas-raised'
            }`}
            title={eli5Mode ? 'Simple ELI5 explanations active' : 'Enable simple ELI5 explanations'}
          >
            <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>ELI5</span>
          </button>

          {/* Beam Credits */}
          <Link
            href="/challenges"
            className="hidden md:flex items-center gap-1 px-2 py-1 text-xs font-mono font-semibold border-2 border-black bg-canvas-surface text-emerald-400 shadow-[2px_2px_0px_#000] hover:bg-canvas-raised transition-colors duration-150 tabular-nums"
            title="Beam Credits earned from Physics Challenges and Bets"
          >
            <Zap className="w-3.5 h-3.5 text-cern-cyan" strokeWidth={1.5} />
            <span>{betCredits} CR</span>
          </Link>

          {/* Contextual Guide */}
          <button
            type="button"
            onClick={() => {
              playTemPadClick();
              toggleCompanion();
            }}
            aria-expanded={companionOpen}
            className={`flex items-center gap-1 px-2 py-1 text-xs font-mono font-semibold border-2 border-black shadow-[2px_2px_0px_#000] transition-colors duration-150 cursor-pointer ${
              companionOpen
                ? 'bg-cern-cyan text-black'
                : 'bg-canvas-surface text-white hover:bg-canvas-raised'
            }`}
            title="Open contextual lab guide"
          >
            <Compass className="w-3.5 h-3.5 text-cern-cyan" strokeWidth={1.5} />
            <span className="hidden xl:inline">Guide</span>
          </button>

          {/* Compact Lab Controls Popover (Missions, TVA, Motion, Audio, Provenance) */}
          <div className="relative" ref={controlsRef}>
            <button
              type="button"
              onClick={() => setControlsOpen((o) => !o)}
              aria-expanded={controlsOpen}
              className="p-1.5 bg-canvas-surface hover:bg-canvas-raised text-text-secondary hover:text-white border-2 border-black shadow-[2px_2px_0px_#000] transition-colors duration-150 cursor-pointer"
              aria-label="Lab controls and accessibility settings"
              title="Missions, TVA theme, motion, audio & data overlay"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>

            {controlsOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] p-3 text-xs font-mono space-y-2 z-50">
                <div className="text-[11px] text-text-muted font-medium border-b border-black pb-1.5">
                  Lab controls &amp; modes
                </div>

                {/* Mobile Depth Switcher (visible when top-bar switcher is hidden < 640px) */}
                <div className="sm:hidden space-y-1 pb-1.5 border-b border-black">
                  <div className="text-[11px] text-text-muted">Explanation depth</div>
                  <div className="grid grid-cols-3 gap-1">
                    {LEVEL_OPTIONS.map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setUserLevel(lvl.id)}
                        className={`py-1.5 text-[11px] font-medium border border-black cursor-pointer ${
                          userLevel === lvl.id
                            ? 'bg-cern-cyan text-black font-semibold'
                            : 'bg-canvas-raised text-text-secondary'
                        }`}
                      >
                        {lvl.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMissionsOpen(true);
                    setControlsOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-black text-white cursor-pointer transition-colors duration-150"
                >
                  <span className="flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.5} />
                    Operator missions
                  </span>
                  <span className="text-amber-300 tabular-nums">
                    {completedMissions.length}/{OPERATOR_MISSIONS.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playTemPadClick();
                    toggleTvaMode();
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-black text-white cursor-pointer transition-colors duration-150"
                >
                  <span className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#FFB000]" strokeWidth={1.5} />
                    TVA retro theme
                  </span>
                  <span className={tvaMode ? 'text-[#FFB000] font-semibold' : 'text-text-muted'}>
                    {tvaMode ? 'On' : 'Off'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setReduceMotion(!reduceMotion)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-black text-white cursor-pointer transition-colors duration-150"
                >
                  <span>Reduced motion</span>
                  <span className={reduceMotion ? 'text-amber-300 font-semibold' : 'text-text-muted'}>
                    {reduceMotion ? 'On' : 'Off'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleSoundEnabled}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-black text-white cursor-pointer transition-colors duration-150"
                >
                  <span className="flex items-center gap-2">
                    {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-cern-cyan" strokeWidth={1.5} /> : <VolumeX className="w-3.5 h-3.5 text-text-muted" strokeWidth={1.5} />}
                    Collider audio
                  </span>
                  <span className={soundEnabled ? 'text-cern-cyan font-semibold' : 'text-text-muted'}>
                    {soundEnabled ? 'On' : 'Off'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setDataClassOverlay(!dataClassOverlay)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-black text-white cursor-pointer transition-colors duration-150"
                >
                  <span className="flex items-center gap-2">
                    <Eye className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.5} />
                    Provenance overlay
                  </span>
                  <span className={dataClassOverlay ? 'text-emerald-400 font-semibold' : 'text-text-muted'}>
                    {dataClassOverlay ? 'On' : 'Off'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Primary Nav Strip (when lg nav is hidden) */}
      <nav
        aria-label="Mobile primary"
        className="flex lg:hidden items-center overflow-x-auto gap-1 px-3 py-1.5 border-t border-black bg-canvas-surface text-xs font-mono scrollbar-none"
      >
        {NAV_GROUPS.map((group) => {
          const isActive = activeGroup.id === group.id;
          return (
            <Link
              key={group.id}
              href={group.href}
              aria-current={isActive ? 'page' : undefined}
              className={`whitespace-nowrap px-2.5 py-1 border text-[11px] font-medium shrink-0 transition-colors duration-150 ${
                isActive
                  ? 'bg-canvas-raised border-cern-cyan text-white'
                  : 'border-transparent text-text-secondary hover:text-white'
              }`}
            >
              {group.label}
            </Link>
          );
        })}
      </nav>

      {/* Contextual Sub-Navigation Strip for Clubbed Sections */}
      {activeGroup.subLinks && (
        <div className="border-t border-black bg-canvas-sub">
          <div className="max-w-7xl mx-auto flex items-center overflow-x-auto gap-1 px-3 lg:px-6 py-1.5 text-[11px] font-mono scrollbar-none">
            <span className="text-text-muted mr-2 shrink-0">{activeGroup.label}:</span>
            {activeGroup.subLinks.map((sub) => {
              const isSubActive = pathname === sub.href || (sub.href !== '/' && pathname.startsWith(sub.href));
              return (
                <Link
                  key={sub.href}
                  href={sub.href}
                  aria-current={isSubActive ? 'page' : undefined}
                  className={`whitespace-nowrap px-2.5 py-0.5 border shrink-0 transition-colors duration-150 ${
                    isSubActive
                      ? 'bg-cern-cyan text-black border-black font-semibold'
                      : 'border-transparent text-text-secondary hover:text-white hover:bg-canvas-surface'
                  }`}
                >
                  {sub.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
