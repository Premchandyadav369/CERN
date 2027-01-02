'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useGlobalStore, UserLevel, OPERATOR_MISSIONS, type FontScalePct } from '@/lib/store';
import { computeScientistRank, getDailyQuestsForDate, getTodayIsoDate } from '@/lib/gamification';
import type { UnitSystem } from '@/lib/units';
import { LOCALE_CATALOG, getLocaleStrings, type LocaleCode } from '@/lib/i18n';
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
  Menu,
  X,
  Bot,
  Accessibility,
  Globe,
  Gauge,
  Trophy,
} from 'lucide-react';
import { AppLogo } from '@/components/ui/AppLogo';
import { playTemPadClick } from '@/lib/sonifier';

const LEVEL_OPTIONS: { id: UserLevel; shortLabel: string; fullLabel: string }[] = [
  { id: 'BEGINNER', shortLabel: '101', fullLabel: 'Beginner (School / 101 Intuition)' },
  { id: 'UNDERGRAD', shortLabel: 'BSc', fullLabel: 'Undergraduate Physics' },
  { id: 'RESEARCHER', shortLabel: 'PhD', fullLabel: 'Researcher Equations' },
];

interface NavLinkItem {
  href: string;
  label: string;
  hint?: string;
}

interface NavColumn {
  heading: string;
  accent: string;
  items: NavLinkItem[];
}

interface NavGroup {
  id: string;
  label: string;
  href: string;
  matches: string[];
  columns?: NavColumn[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    href: '/',
    matches: ['/', '/portfolio', '/notebook', '/compare'],
    columns: [
      {
        heading: 'Platform & Tools',
        accent: '#00E5FF',
        items: [
          { href: '/', label: 'Control Center Home', hint: 'Hero beamline & live physics bench' },
          { href: '/profile', label: 'Scientist Profile & Badges', hint: 'Clearance seals, 12 medallions & XP' },
          { href: '/notebook', label: 'Lab Notebook', hint: 'Saved snapshots & PDF/MD export' },
          { href: '/compare', label: 'Compare Mode', hint: 'Side-by-side scenario diffs' },
          { href: '/portfolio', label: 'Technical Dossier', hint: 'Benchmarks, resume brief & proof' },
        ],
      },
    ],
  },
  {
    id: 'accelerators',
    label: 'Accelerators',
    href: '/accelerators',
    matches: ['/accelerators', '/engineering', '/projects'],
    columns: [
      {
        heading: 'Collider Engineering',
        accent: '#00E5FF',
        items: [
          { href: '/accelerators', label: 'Accelerator Complex', hint: 'Linac4 → LHC → FCC & Parton PDFs' },
          { href: '/engineering', label: 'Cryo, Vacuum & RF', hint: '1.9 K magnets & cavities' },
          { href: '/projects', label: '3D Tunnel & 22 Projects', hint: 'Geneva underground atlas' },
        ],
      },
    ],
  },
  {
    id: 'detectors',
    label: 'Detectors',
    href: '/detectors',
    matches: ['/detectors', '/experiments', '/open-data', '/research'],
    columns: [
      {
        heading: 'Detectors & Research',
        accent: '#00FF66',
        items: [
          { href: '/detectors', label: '3D Detector Twins', hint: 'ATLAS & CMS layered cutaways' },
          { href: '/research', label: 'CERN Research (2026+)', hint: 'Run 3, HL-LHC, FCC & arXiv' },
          { href: '/experiments', label: 'Experiments (ATLAS–QTI)', hint: 'Collaborations & physics scope' },
          { href: '/open-data', label: 'Real CERN Open Data', hint: '13 TeV dimuon & diphoton peaks' },
        ],
      },
    ],
  },
  {
    id: 'simulations',
    label: 'Simulations',
    href: '/simulations',
    matches: ['/simulations', '/studio', '/future-tech', '/frontiers', '/ai-lab', '/computing', '/nasa'],
    columns: [
      {
        heading: 'CERN & Colliders',
        accent: '#00E5FF',
        items: [
          { href: '/studio', label: 'Multiphysics Studio Sandbox', hint: 'Spawn & slingshot particles, B & BH' },
          { href: '/simulations', label: 'All 45 Physics Hubs', hint: 'Complete simulation directory' },
          { href: '/simulations?module=sweep-oscilloscope', label: 'Oscilloscope & Sweep Lab', hint: 'Multi-trace curves, dy/dx & R² fits' },
          { href: '/simulations?module=core-physics', label: 'Core Physics Bench', hint: 'FODO, optics, thermo & LEDs' },
          { href: '/simulations?module=cern-frontiers', label: 'FASER, SHiP, NA62 & g−2', hint: 'Forward & precision labs' },
          { href: '/simulations?module=cern-partners', label: 'BL4S, SESAME, LUXE & DUNE', hint: 'Partner labs & competitions' },
          { href: '/simulations?module=event-player', label: 'Run 3 / HL-LHC Player', hint: 'Live collision event stream' },
          { href: '/ai-lab', label: 'AI TriggerMind Lab', hint: 'Browser ML trigger inference' },
          { href: '/computing', label: 'WLCG Computing Grid', hint: 'Tier-0/1/2 exascale routing' },
        ],
      },
      {
        heading: 'Quantum, Fusion & Chem',
        accent: '#00FF66',
        items: [
          { href: '/simulations?module=quantum-nuclear', label: 'Quantum, ITER & Binding', hint: 'Bloch, BEC, ⁵⁶Fe & fusion' },
          { href: '/simulations?module=applied-frontier', label: 'FLASH, Cryo-Q & LIGO', hint: 'Medical, qubits & GW waves' },
          { href: '/frontiers', label: '12 Unsolved Mysteries', hint: 'Quantum gravity to Riemann' },
          { href: '/simulations?module=chemistry-lab', label: '9-in-1 Chemistry Suite', hint: 'pH, VSEPR, Redox & spectra' },
          { href: '/simulations?module=waves-earth', label: 'Fourier, Chaos & CFD', hint: 'Lorenz, seismic & airfoils' },
        ],
      },
      {
        heading: 'Space & Future Tech',
        accent: '#FBBF24',
        items: [
          { href: '/nasa', label: 'NASA Exploration Centre', hint: 'Orrery, Artemis, JWST, Mars & Rockets' },
          { href: '/future-tech', label: 'Future Space Habitats', hint: 'O’Neill, Dyson & elevators' },
          { href: '/simulations?module=solar-system', label: 'Solar System Orrery', hint: 'NASA JPL planetary orbits' },
          { href: '/simulations?module=space-missions', label: 'Mars, Moon & JWST', hint: 'Porkchop C3 & Artemis' },
          { href: '/simulations?module=planetary-survival', label: 'Suit Survival & ISRU', hint: 'H₂O / O₂ / H₂ reactors' },
          { href: '/simulations?module=rocket-aero&sub=landing', label: 'Starship Catch & Landing', hint: 'Booster aero & propulsion' },
          { href: '/simulations?module=universe-laws', label: 'Black Holes & Warp', hint: 'Schwarzschild & Alcubierre' },
        ],
      },
      {
        heading: 'Marvel, DC & Play',
        accent: '#C084FC',
        items: [
          { href: '/simulations?module=mcu-avengers', label: 'Avengers & MCU (26 Labs)', hint: 'Pym, Stormbreaker, Spider-Man…' },
          { href: '/simulations?module=dc-universe', label: 'DC Physics Hub (9 Labs)', hint: 'Flash, Superman, Lantern…' },
          { href: '/simulations?module=stark-arc-reactor', label: 'Stark Arc Reactor Lab', hint: 'Fusion core & repulsor physics' },
          { href: '/simulations?module=physics-playground', label: '6 Direct-Play Sandboxes', hint: 'Cyclotron, golf & ripple tank' },
          { href: '/simulations?module=mission-exam', label: '150s Exam & Challenges', hint: 'Earn Beam Credits & cert' },
        ],
      },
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
    columns: [
      {
        heading: 'Knowledge & Docs',
        accent: '#FFE600',
        items: [
          { href: '/learn', label: 'Glossary & 19 Formulas', hint: '51 terms · ELI5 to PhD' },
          { href: '/methodology', label: 'Methodology & Solver', hint: 'Verification & KaTeX specs' },
          { href: '/brand', label: 'Logo & App Icons', hint: 'Minimal SVG brand studio' },
          { href: '/about', label: 'Governance & Sources', hint: 'Integrity & non-affiliation' },
        ],
      },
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
  const aiDrawerOpen = useGlobalStore((s) => s.aiDrawerOpen);
  const toggleAiDrawer = useGlobalStore((s) => s.toggleAiDrawer);
  const xp = useGlobalStore((s) => s.xp);
  const progressionOpen = useGlobalStore((s) => s.progressionOpen);
  const toggleProgression = useGlobalStore((s) => s.toggleProgression);
  const gameHudEnabled = useGlobalStore((s) => s.gameHudEnabled);
  const claimedDailyQuests = useGlobalStore((s) => s.claimedDailyQuests);
  const dailyProgress = useGlobalStore((s) => s.dailyProgress);
  const exploredLabs = useGlobalStore((s) => s.exploredLabs);
  const completedChallenges = useGlobalStore((s) => s.completedChallenges);
  const testedLawViolations = useGlobalStore((s) => s.testedLawViolations);
  const betStreak = useGlobalStore((s) => s.betStreak);
  const settledBets = useGlobalStore((s) => s.settledBets);
  const aiSimsExecuted = useGlobalStore((s) => s.aiSimsExecuted);
  const notebookSaves = useGlobalStore((s) => s.notebookSaves);
  const progressionHydrated = useGlobalStore((s) => s.progressionHydrated);
  const highContrast = useGlobalStore((s) => s.highContrast);
  const setHighContrast = useGlobalStore((s) => s.setHighContrast);
  const colorblindSafe = useGlobalStore((s) => s.colorblindSafe);
  const setColorblindSafe = useGlobalStore((s) => s.setColorblindSafe);
  const fontScale = useGlobalStore((s) => s.fontScale);
  const setFontScale = useGlobalStore((s) => s.setFontScale);
  const dyslexiaFriendly = useGlobalStore((s) => s.dyslexiaFriendly);
  const setDyslexiaFriendly = useGlobalStore((s) => s.setDyslexiaFriendly);
  const audioCaptions = useGlobalStore((s) => s.audioCaptions);
  const setAudioCaptions = useGlobalStore((s) => s.setAudioCaptions);
  const unitSystem = useGlobalStore((s) => s.unitSystem);
  const setUnitSystem = useGlobalStore((s) => s.setUnitSystem);
  const locale = useGlobalStore((s) => s.locale);
  const setLocale = useGlobalStore((s) => s.setLocale);
  const tLoc = getLocaleStrings(locale);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [lhcStatusOpen, setLhcStatusOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentSearch, setCurrentSearch] = useState('');

  const headerRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    hydrateBets();
  }, [hydrateBets]);

  useEffect(() => {
    if (typeof window !== 'undefined') setCurrentSearch(window.location.search);
    setOpenMenuId(null);
    setMobileOpen(false);
    setControlsOpen(false);
    setLhcStatusOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
        setControlsOpen(false);
        setLhcStatusOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenuId(null);
        setControlsOpen(false);
        setLhcStatusOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const scheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setOpenMenuId(null), 160);
  };

  const openMenu = (id: string) => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (typeof window !== 'undefined') setCurrentSearch(window.location.search);
    setOpenMenuId(id);
    setControlsOpen(false);
    setLhcStatusOpen(false);
  };

  const isLinkActive = (href: string): boolean => {
    const [path, query] = href.split('?');
    if (!query) return pathname === path && (!currentSearch || path !== '/simulations');
    return pathname === path && currentSearch.includes(query);
  };

  const activeGroup =
    NAV_GROUPS.find((g) =>
      g.matches.some((m) => (m === '/' ? pathname === '/' : pathname.startsWith(m)))
    ) || NAV_GROUPS[0];

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full border-b-2 border-black bg-[#060A12] shadow-[0_4px_16px_rgba(0,0,0,0.65)]"
      onMouseLeave={scheduleClose}
    >
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 px-3 lg:px-5 h-14 relative">
        {/* Left: Brand Wordmark + LHC Live Telemetry Chip */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <AppLogo size={26} variant="minimal" />
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-bold text-[16px] tracking-[0.06em] text-white group-hover:text-cern-cyan transition-colors">
                PARTON
              </span>
              <span className="hidden 2xl:inline font-mono text-[9px] uppercase tracking-[0.18em] text-text-muted">
                Lab
              </span>
            </div>
          </Link>

          <div className="relative hidden xl:block">
            <button
              type="button"
              onClick={() => {
                setLhcStatusOpen((o) => !o);
                setControlsOpen(false);
                setOpenMenuId(null);
              }}
              aria-expanded={lhcStatusOpen}
              className="flex items-center gap-1.5 px-2 py-1 bg-[#0B1324] hover:bg-[#121D34] border border-emerald-500/30 text-[10px] font-mono text-emerald-400 font-semibold whitespace-nowrap cursor-pointer transition-colors tabular-nums"
              title="LHC Run 3 Nominal Cycle Telemetry"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              <span>6.8 TeV</span>
              <ChevronDown className="w-2.5 h-2.5 text-text-muted" strokeWidth={2} />
            </button>

            {lhcStatusOpen && (
              <div className="absolute left-0 top-full mt-2 w-72 bg-[#0B1220] border-2 border-cern-cyan/40 shadow-[6px_6px_0px_#000] p-3.5 text-xs font-mono space-y-2.5 z-50">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.75} />
                    CERN Run 3 → LS3 Era
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 bg-emerald-400 text-black font-bold">
                    ~550 fb⁻¹
                  </span>
                </div>
                <div className="space-y-1.5 text-[11px] tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Run 3 Energy √s</span>
                    <span className="text-cern-cyan font-semibold">13.6 TeV</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Upgrade Path</span>
                    <span className="text-white">LS3 Nb₃Sn → HL-LHC</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Cryostat Bath</span>
                    <span className="text-cern-cyan font-semibold">1.90 K (He-II)</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <Link
                    href="/simulations?module=lhc-fill"
                    onClick={() => setLhcStatusOpen(false)}
                    className="block text-center py-1.5 bg-cern-cyan hover:bg-[#5df0ff] text-black font-semibold border border-black text-[11px]"
                  >
                    24h Fill Lab
                  </Link>
                  <Link
                    href="/research"
                    onClick={() => setLhcStatusOpen(false)}
                    className="block text-center py-1.5 bg-canvas-raised hover:bg-black text-white font-semibold border border-black text-[11px]"
                  >
                    2026+ Research
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Clean Inter Primary Navigation with Structured Mega-Menus */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-0.5 xl:gap-1 font-sans min-w-0 h-full">
          {NAV_GROUPS.map((group) => {
            const isActive = activeGroup.id === group.id;
            const isOpen = openMenuId === group.id;
            const hasMenu = Boolean(group.columns?.length);
            const isMega = (group.columns?.length ?? 0) > 1;

            return (
              <div
                key={group.id}
                className={`${isMega ? 'static' : 'relative'} h-full flex items-center`}
                onMouseEnter={() => (hasMenu ? openMenu(group.id) : setOpenMenuId(null))}
              >
                <Link
                  href={group.href}
                  aria-current={isActive ? 'page' : undefined}
                  aria-expanded={hasMenu ? isOpen : undefined}
                  aria-haspopup={hasMenu ? 'menu' : undefined}
                  onClick={() => setOpenMenuId(null)}
                  onKeyDown={(e) => {
                    if (!hasMenu) return;
                    if (e.key === 'ArrowDown' || (e.key === 'Enter' && !isOpen)) {
                      e.preventDefault();
                      openMenu(group.id);
                    }
                  }}
                  className={`parton-top-nav-link relative h-full whitespace-nowrap px-2 xl:px-2.5 text-[12.5px] font-medium tracking-[-0.01em] transition-colors flex items-center gap-1 ${
                    isActive || isOpen
                      ? 'text-white'
                      : 'text-text-secondary hover:text-white'
                  }`}
                >
                  <span>{group.label}</span>
                  {hasMenu && (
                    <ChevronDown
                      className={`w-3 h-3 text-text-muted transition-transform duration-150 ${isOpen ? 'rotate-180 text-cern-cyan' : ''}`}
                      strokeWidth={2}
                    />
                  )}
                  {isActive && (
                    <span
                      className="absolute left-2.5 right-2.5 bottom-0 h-[2px] bg-cern-cyan shadow-[0_0_8px_#00E5FF]"
                      aria-hidden="true"
                    />
                  )}
                </Link>

                {/* Hover-Bridged Solid Opaque Dropdown / Centered 4-Column Mega-Menu */}
                {hasMenu && isOpen && (
                  <div
                    role="menu"
                    onMouseEnter={() => openMenu(group.id)}
                    onMouseLeave={scheduleClose}
                    className={`absolute top-full z-50 pt-1 ${
                      isMega
                        ? 'left-1/2 -translate-x-1/2 w-[min(96vw,1060px)]'
                        : 'left-0 w-72'
                    }`}
                  >
                    <div
                      className={`bg-[#09101E] border-2 border-black ring-1 ring-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.85),6px_6px_0px_#000] p-4 max-h-[calc(100vh-76px)] overflow-y-auto ${
                        isMega
                          ? 'grid grid-cols-2 lg:grid-cols-4 gap-5'
                          : 'space-y-2'
                      }`}
                    >
                      {group.columns!.map((col) => (
                        <div key={col.heading} className="space-y-2">
                          <div className="flex items-center gap-1.5 border-b border-white/10 pb-1.5">
                            <span
                              className="w-1.5 h-1.5 shrink-0"
                              style={{ backgroundColor: col.accent }}
                              aria-hidden="true"
                            />
                            <span
                              className="font-mono text-[10px] font-bold uppercase tracking-[0.12em]"
                              style={{ color: col.accent }}
                            >
                              {col.heading}
                            </span>
                          </div>
                          <ul className="space-y-0.5">
                            {col.items.map((item) => {
                              const subActive = isLinkActive(item.href);
                              return (
                                <li key={item.href}>
                                  <Link
                                    href={item.href}
                                    role="menuitem"
                                    onClick={() => setOpenMenuId(null)}
                                    className={`block px-2 py-1.5 transition-colors border-l-2 ${
                                      subActive
                                        ? 'bg-cern-cyan/10 border-cern-cyan text-white'
                                        : 'border-transparent text-text-secondary hover:text-white hover:bg-white/5 hover:border-white/30'
                                    }`}
                                  >
                                    <span className="block text-[12.5px] font-medium leading-snug">
                                      {item.label}
                                    </span>
                                    {item.hint && (
                                      <span className="block text-[10.5px] text-text-muted leading-tight mt-0.5">
                                        {item.hint}
                                      </span>
                                    )}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right: Focused, Balanced Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Search ⌘K */}
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-sans font-medium bg-[#0D1628] hover:bg-[#142038] border border-white/15 text-text-secondary hover:text-white transition-colors cursor-pointer"
            title="Search labs, formulas & particles (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5 text-cern-cyan" strokeWidth={1.75} />
            <span className="hidden 2xl:inline">Search</span>
            <kbd className="hidden 2xl:inline-block px-1 py-0.5 bg-black/70 border border-white/15 font-mono text-[9.5px] text-text-muted leading-none">
              ⌘K
            </kbd>
          </button>

          {/* Depth Switcher (101 / BSc / PhD) */}
          <div
            role="group"
            aria-label="Physics depth level"
            className="hidden sm:flex items-center p-0.5 bg-[#0D1628] border border-white/15 text-[10.5px] font-mono"
          >
            {LEVEL_OPTIONS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setUserLevel(lvl.id)}
                className={`px-2 py-1 font-semibold transition-colors cursor-pointer ${
                  userLevel === lvl.id
                    ? 'bg-cern-cyan text-black'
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
            aria-pressed={eli5Mode}
            className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
              eli5Mode
                ? 'bg-amber-300 text-black border-black shadow-[2px_2px_0px_#000]'
                : 'bg-[#0D1628] text-text-secondary border-white/15 hover:text-white hover:bg-[#142038]'
            }`}
            title={eli5Mode ? 'ELI5 plain-English explanations active on all labs' : 'Turn on ELI5 plain-English explanations'}
          >
            <BookOpen className="w-3.5 h-3.5" strokeWidth={2} />
            <span>ELI5</span>
          </button>

          {/* Scientist Rank, Daily Quests & XP Hub (Shift+R) */}
          {(() => {
            const rank = computeScientistRank(xp);
            const todayIso = getTodayIsoDate();
            const quests = getDailyQuestsForDate(todayIso);
            const wonBetsCount = Object.values(settledBets).filter((b) => b.won).length;
            const stats = {
              xp,
              exploredLabs,
              completedMissions,
              completedChallenges,
              testedLawViolations,
              betStreak,
              wonBetsCount,
              aiSimsExecuted,
              notebookSaves,
            };
            const readyQuestsCount = quests.filter(
              (q) =>
                !claimedDailyQuests.includes(`${todayIso}:${q.id}`) &&
                q.progress(dailyProgress, stats) >= q.target
            ).length;

            return (
              <button
                type="button"
                onClick={() => {
                  playTemPadClick();
                  toggleProgression();
                }}
                aria-expanded={progressionOpen}
                aria-label={`Scientist Clearance Level ${rank.level} (${xp} XP) — Open Quests and Badges`}
                className={`relative flex items-center gap-1 px-2 py-1.5 text-[11px] font-mono font-bold border transition-colors cursor-pointer shrink-0 ${
                  progressionOpen
                    ? 'bg-[#FFE600] text-black border-black shadow-[2px_2px_0px_#000]'
                    : 'bg-[#0D1628] text-[#FFE600] border-white/15 hover:text-white hover:bg-[#142038]'
                }`}
                title={`Level ${rank.level} · ${rank.title} (${xp} XP) — Daily Quests & Badges (Shift+R)`}
              >
                <Trophy className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                {gameHudEnabled && (
                  <>
                    <span className="hidden lg:inline tabular-nums">L{rank.level}</span>
                    <span className="hidden 2xl:inline text-[10px] opacity-85 tabular-nums">
                      · {xp} XP
                    </span>
                  </>
                )}
                {progressionHydrated && readyQuestsCount > 0 && gameHudEnabled && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"
                    aria-label={`${readyQuestsCount} daily quest ready to claim`}
                  />
                )}
              </button>
            );
          })()}

          {/* AI Physics & End-to-End Sim Chatbot Button (Shift+A) */}
          <button
            type="button"
            onClick={() => {
              playTemPadClick();
              toggleAiDrawer();
            }}
            aria-expanded={aiDrawerOpen}
            aria-label={tLoc.askAiLabel}
            className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
              aiDrawerOpen
                ? 'bg-cern-cyan text-black border-black shadow-[2px_2px_0px_#000]'
                : 'bg-[#0D1628] text-cern-cyan border-cern-cyan/40 hover:bg-[#142038]'
            }`}
            title="AI Physics & End-to-End Simulator Bot (Shift+A)"
          >
            <Bot className="w-3.5 h-3.5" strokeWidth={2} />
            <span className="hidden md:inline">AI Sim</span>
          </button>

          {/* Lab Controls, Accessibility, Units & Language Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setControlsOpen((o) => !o);
                setOpenMenuId(null);
                setLhcStatusOpen(false);
              }}
              aria-expanded={controlsOpen}
              className={`p-1.5 border transition-colors cursor-pointer flex items-center gap-1 ${
                controlsOpen || highContrast || colorblindSafe
                  ? 'bg-cern-cyan text-black border-black'
                  : 'bg-[#0D1628] text-text-secondary border-white/15 hover:text-white hover:bg-[#142038]'
              }`}
              aria-label={tLoc.a11yMenuLabel}
              title="Accessibility (AAA Contrast, Colorblind, Font Scale), Units, Language & Lab Controls"
            >
              <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} />
            </button>

            {controlsOpen && (
              <div className="absolute right-0 top-full mt-2 w-[310px] max-h-[82vh] overflow-y-auto bg-[#0B1220] border-2 border-black ring-1 ring-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.85),6px_6px_0px_#000] p-3 text-xs font-mono space-y-2.5 z-50">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-[11px] font-semibold text-white flex items-center gap-1.5">
                    <Accessibility className="w-3.5 h-3.5 text-cern-cyan" />
                    A11y, Units &amp; Lab Controls
                  </span>
                  <Link
                    href="/challenges"
                    onClick={() => setControlsOpen(false)}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 text-[10.5px] font-bold tabular-nums"
                  >
                    <Zap className="w-3 h-3" />
                    {betCredits} CR
                  </Link>
                </div>

                {/* WCAG Accessibility Suite */}
                <div className="space-y-1.5 pb-2 border-b border-white/10">
                  <div className="text-[10px] uppercase tracking-wider text-cern-cyan font-bold">
                    Accessibility (WCAG 2.2)
                  </div>
                  <button
                    type="button"
                    aria-pressed={highContrast}
                    onClick={() => setHighContrast(!highContrast)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-white/10 text-white cursor-pointer"
                  >
                    <span>High-Contrast AAA</span>
                    <span className={highContrast ? 'text-[#FFE600] font-bold' : 'text-text-muted'}>
                      {highContrast ? 'On' : 'Off'}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={colorblindSafe}
                    onClick={() => setColorblindSafe(!colorblindSafe)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-white/10 text-white cursor-pointer"
                  >
                    <span>Colorblind-Safe (Okabe-Ito)</span>
                    <span className={colorblindSafe ? 'text-cern-cyan font-bold' : 'text-text-muted'}>
                      {colorblindSafe ? 'On' : 'Off'}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={dyslexiaFriendly}
                    onClick={() => setDyslexiaFriendly(!dyslexiaFriendly)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-white/10 text-white cursor-pointer"
                  >
                    <span>Dyslexia Reading Spacing</span>
                    <span className={dyslexiaFriendly ? 'text-cern-cyan font-bold' : 'text-text-muted'}>
                      {dyslexiaFriendly ? 'On' : 'Off'}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={audioCaptions}
                    onClick={() => setAudioCaptions(!audioCaptions)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-white/10 text-white cursor-pointer"
                  >
                    <span>Visual Audio Captions</span>
                    <span className={audioCaptions ? 'text-emerald-400 font-bold' : 'text-text-muted'}>
                      {audioCaptions ? 'On' : 'Off'}
                    </span>
                  </button>

                  <div className="space-y-1 pt-0.5">
                    <span className="text-[10.5px] text-text-muted block">Text Scale</span>
                    <div className="grid grid-cols-3 gap-1">
                      {([100, 115, 130] as FontScalePct[]).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          aria-pressed={fontScale === sz}
                          onClick={() => setFontScale(sz)}
                          className={`py-1 text-[11px] font-bold border cursor-pointer ${
                            fontScale === sz ? 'bg-cern-cyan text-black border-white ring-1 ring-white' : 'bg-canvas-raised text-text-secondary border-black hover:text-white'
                          }`}
                        >
                          {sz}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Global Units & Multi-Language */}
                <div className="space-y-1.5 pb-2 border-b border-white/10">
                  <div className="text-[10px] uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1">
                    <Gauge className="w-3 h-3" /> Units &amp; <Globe className="w-3 h-3" /> Language
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {([
                      { id: 'SI' as UnitSystem, label: 'SI' },
                      { id: 'AEROSPACE' as UnitSystem, label: 'Aero' },
                      { id: 'NATURAL' as UnitSystem, label: 'c=ħ=1' },
                    ]).map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        aria-pressed={unitSystem === u.id}
                        onClick={() => setUnitSystem(u.id)}
                        className={`py-1 text-[10.5px] font-bold border cursor-pointer ${
                          unitSystem === u.id ? 'bg-[#FFE600] text-black border-white ring-1 ring-white' : 'bg-canvas-raised text-text-secondary border-black hover:text-white'
                        }`}
                      >
                        {u.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {(['en', 'fr', 'hi', 'es'] as LocaleCode[]).map((lc) => (
                      <button
                        key={lc}
                        type="button"
                        aria-pressed={locale === lc}
                        onClick={() => setLocale(lc)}
                        title={LOCALE_CATALOG[lc].nativeName}
                        className={`py-1 text-[10.5px] font-bold border uppercase cursor-pointer ${
                          locale === lc ? 'bg-emerald-400 text-black border-white ring-1 ring-white' : 'bg-canvas-raised text-text-secondary border-black hover:text-white'
                        }`}
                      >
                        {lc}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile Depth Switcher */}
                <div className="sm:hidden space-y-1 pb-2 border-b border-white/10">
                  <div className="text-[10.5px] text-text-muted">Explanation depth</div>
                  <div className="grid grid-cols-3 gap-1">
                    {LEVEL_OPTIONS.map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setUserLevel(lvl.id)}
                        className={`py-1.5 text-[11px] font-semibold border border-black cursor-pointer ${
                          userLevel === lvl.id ? 'bg-cern-cyan text-black' : 'bg-canvas-raised text-text-secondary'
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
                    playTemPadClick();
                    toggleCompanion();
                    setControlsOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-white/10 text-white cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Compass className="w-3.5 h-3.5 text-cern-cyan" />
                    Lab guide companion
                  </span>
                  <span className={companionOpen ? 'text-cern-cyan font-semibold' : 'text-text-muted'}>
                    {companionOpen ? 'On' : 'Off'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMissionsOpen(true);
                    setControlsOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-white/10 text-white cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Award className="w-3.5 h-3.5 text-amber-300" />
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
                  className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-white/10 text-white cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#FFB000]" />
                    TVA retro theme
                  </span>
                  <span className={tvaMode ? 'text-[#FFB000] font-semibold' : 'text-text-muted'}>
                    {tvaMode ? 'On' : 'Off'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setReduceMotion(!reduceMotion)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-white/10 text-white cursor-pointer"
                >
                  <span>Reduced motion</span>
                  <span className={reduceMotion ? 'text-amber-300 font-semibold' : 'text-text-muted'}>
                    {reduceMotion ? 'On' : 'Off'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleSoundEnabled}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-white/10 text-white cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-cern-cyan" /> : <VolumeX className="w-3.5 h-3.5 text-text-muted" />}
                    Collider audio
                  </span>
                  <span className={soundEnabled ? 'text-cern-cyan font-semibold' : 'text-text-muted'}>
                    {soundEnabled ? 'On' : 'Off'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setDataClassOverlay(!dataClassOverlay)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 bg-canvas-raised hover:bg-black border border-white/10 text-white cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Eye className="w-3.5 h-3.5 text-emerald-400" />
                    Provenance overlay
                  </span>
                  <span className={dataClassOverlay ? 'text-emerald-400 font-semibold' : 'text-text-muted'}>
                    {dataClassOverlay ? 'On' : 'Off'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-1.5 bg-[#0D1628] border border-white/15 text-white hover:bg-[#142038] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Clean Slide-Down Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden max-h-[78vh] overflow-y-auto border-t border-white/10 bg-[#080F1D] px-4 py-4 space-y-4 font-sans"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.id} className="space-y-2 border-b border-white/10 pb-3 last:border-b-0">
              <Link
                href={group.href}
                onClick={() => setMobileOpen(false)}
                className={`block font-display text-[15px] font-semibold ${
                  activeGroup.id === group.id ? 'text-cern-cyan' : 'text-white'
                }`}
              >
                {group.label}
              </Link>
              {group.columns && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-1">
                  {group.columns.map((col) => (
                    <div key={col.heading} className="space-y-1">
                      <span
                        className="block font-mono text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: col.accent }}
                      >
                        {col.heading}
                      </span>
                      {col.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className="block py-1 text-[13px] text-text-secondary hover:text-white"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      )}
    </header>
  );
};
