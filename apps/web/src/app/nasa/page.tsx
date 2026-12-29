'use client';

import React, { Suspense, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SOLAR_SYSTEM_PROBES } from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { LabExportBar } from '@/components/ui/LabExportBar';
import { LiveSpaceWeatherStrip } from '@/components/research/LiveSpaceWeatherStrip';
import { TechnicalTermDeck } from '@/components/ui/TechTermInfo';
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Flame,
  Orbit,
  Radio,
  Rocket,
  ShieldCheck,
  Sparkles,
  Telescope,
  type LucideIcon,
} from 'lucide-react';

const SimLoading = () => (
  <div className="w-full h-72 bg-canvas-sub border-2 border-black shadow-[4px_4px_0px_#000] flex items-center justify-center font-mono text-xs text-cern-cyan">
    INITIALIZING NASA SIMULATION MODULE...
  </div>
);

const SolarSystemLab = dynamic(
  () => import('@/components/simulations/SolarSystemLab').then((m) => m.SolarSystemLab),
  { loading: SimLoading }
);
const SpaceMissionsLab = dynamic(
  () => import('@/components/simulations/SpaceMissionsLab').then((m) => m.SpaceMissionsLab),
  { loading: SimLoading }
);
const PlanetarySurvivalLab = dynamic(
  () => import('@/components/simulations/PlanetarySurvivalLab').then((m) => m.PlanetarySurvivalLab),
  { loading: SimLoading }
);
const RocketAeroLab = dynamic(
  () => import('@/components/simulations/RocketAeroLab').then((m) => m.RocketAeroLab),
  { loading: SimLoading }
);
const UniverseLawsLab = dynamic(
  () => import('@/components/simulations/UniverseLawsLab').then((m) => m.UniverseLawsLab),
  { loading: SimLoading }
);

type NasaDirectorateId =
  | 'solar-system'
  | 'missions'
  | 'survival-isru'
  | 'propulsion'
  | 'deep-space';

interface DirectorateTab {
  id: NasaDirectorateId;
  label: string;
  subtitle: string;
  icon: LucideIcon;
  moduleHref: string;
}

const DIRECTORATES: DirectorateTab[] = [
  {
    id: 'solar-system',
    label: 'Solar System & 2026 Fleet',
    subtitle: 'JPL Orrery, Kepler 2nd Law, Moons & Voyager 1 (1 Light-Day)',
    icon: Compass,
    moduleHref: '/simulations?module=solar-system',
  },
  {
    id: 'missions',
    label: 'Artemis · Mars · JWST',
    subtitle: 'Mars C3 Porkchop, Artemis Lunar Descent, ISS Phasing & 5-Layer Shield',
    icon: Telescope,
    moduleHref: '/simulations?module=space-missions',
  },
  {
    id: 'survival-isru',
    label: 'xEMU Suit & ISRU Chemistry',
    subtitle: '10-World Survival Hours + MOXIE O₂ & Sabatier H₂O/CH₄ Reactors',
    icon: ShieldCheck,
    moduleHref: '/simulations?module=planetary-survival',
  },
  {
    id: 'propulsion',
    label: 'Rockets, Re-Landing & Re-Entry',
    subtitle: 'RS-25, F-1, Merlin/Raptor, Static-Fire Stand, Slingshot & Heat Shields',
    icon: Rocket,
    moduleHref: '/simulations?module=rocket-aero',
  },
  {
    id: 'deep-space',
    label: 'Exoplanets, CME & Deep Space',
    subtitle: 'Transit Photometry, Solar Storms, Kessler Rule & Black Holes',
    icon: Orbit,
    moduleHref: '/simulations?module=universe-laws',
  },
];

const NASA_DEEP_LINKS = [
  {
    tag: 'ARTEMIS & MOON',
    title: 'Artemis Lunar Transfer & Descent',
    desc: 'Inspect translunar injection Δv, NRHO lunar orbit insertion, and terminal hover fuel margins.',
    href: '/simulations?module=space-missions&sub=artemis-lunar',
  },
  {
    tag: 'MARS & DEEP SPACE',
    title: 'Mars 2D C3 Porkchop & Transit',
    desc: 'Explore 26-month Earth–Mars synodic launch windows and hyperbolic excess velocity C3 contours.',
    href: '/simulations?module=space-missions&sub=porkchop',
  },
  {
    tag: 'JWST & ROMAN L2',
    title: 'JWST 5-Layer Sunshield (383 K → 39 K)',
    desc: 'Model radiative Kapton layer blocking + 6.7 K MIRI cryocooler performance at Sun–Earth L2.',
    href: '/simulations?module=space-missions&sub=jwst-shield',
  },
  {
    tag: 'HUMAN LIFE SUPPORT',
    title: 'NASA xEMU Suit & Mars MOXIE / ISRU',
    desc: 'Compare bare-exposure seconds vs xEMU suit hours and produce H₂O, O₂, and H₂ off-world.',
    href: '/simulations?module=planetary-survival',
  },
  {
    tag: 'HEAVY LIFT & SLINGSHOT',
    title: 'SLS RS-25 · Apollo F-1 · Gravity Assist',
    desc: 'Static-fire LOX/LH2 mixtures, fly Jupiter slingshot Oberth burns, and model Orion lunar re-entry.',
    href: '/simulations?module=rocket-aero&sub=test-stand',
  },
  {
    tag: 'ORBITAL SAFETY & RAD',
    title: 'Kessler 5-Year Rule · CMEs · Exoplanets',
    desc: 'Test debris shell cascade limits, Chapman-Ferraro magnetopause storms, and transit photometry.',
    href: '/simulations?module=universe-laws&sub=exoplanets',
  },
];

function NasaCentreContent() {
  const searchParams = useSearchParams();
  const [directorate, setDirectorate] = useState<NasaDirectorateId>('solar-system');

  useEffect(() => {
    const dir = searchParams.get('directorate') as NasaDirectorateId | null;
    if (dir && DIRECTORATES.some((d) => d.id === dir)) {
      setDirectorate(dir);
    }
  }, [searchParams]);

  const handleDirectorateChange = (id: NasaDirectorateId) => {
    setDirectorate(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('directorate', id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  const activeDir = DIRECTORATES.find((d) => d.id === directorate) ?? DIRECTORATES[0];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <header className="p-6 md:p-8 bg-canvas-surface border-2 border-black shadow-[6px_6px_0px_#000] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase">
            <span className="px-2.5 py-1 bg-[#0B3D91] text-white border-2 border-black font-bold">
              PARTON NASA EXPLORATION CENTRE
            </span>
            <span className="px-2.5 py-1 bg-canvas-sub text-cern-cyan border border-black font-bold">
              SOLAR SYSTEM · ARTEMIS · JWST · MARS · PROPULSION
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LabExportBar title={`PARTON-NASA-${directorate}`} shareQuery={{ directorate }} />
            <Link
              href={activeDir.moduleHref}
              className="px-3 py-1.5 bg-cern-cyan hover:bg-[#5df0ff] text-black font-mono font-bold text-xs border-2 border-black shadow-[2px_2px_0px_#000] flex items-center gap-1.5"
            >
              <span>Open Standalone Lab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="space-y-2 max-w-4xl">
          <h1 className="font-display font-bold text-3xl md:text-4xl text-white tracking-tight">
            NASA Exploration &amp; Deep Space Simulation Centre
          </h1>
          <p className="text-sm text-text-secondary font-sans leading-relaxed">
            Unified command hub for every NASA, JPL, Artemis, JWST, Mars ISRU, spacesuit survival,
            and planetary physics simulator across PARTON—driven live by deterministic orbital mechanics,
            thermodynamics, radiative shields, and Tsiolkovsky propulsion solvers in{' '}
            <code className="font-mono text-cern-cyan">@cern-x/sim-core</code>.
          </p>
        </div>

        <div className="p-3 bg-amber-300/10 border-l-4 border-amber-300 text-xs font-sans text-text-secondary">
          <strong className="font-mono text-amber-300 mr-1.5">Educational Notice:</strong>
          Independent educational simulation suite inspired by public NASA/JPL missions and open textbooks. Not affiliated with or endorsed by NASA.
        </div>
      </header>

      {/* ELI5 Card */}
      <Eli5Card
        title="ELI5: How NASA Plans Trips to the Moon, Mars, Jupiter & Beyond"
        analogy="Sending a spacecraft is like throwing a dart from a spinning carousel onto another moving carousel miles away! Engineers balance rocket fuel weight, wait for planetary launch windows every 26 months, shield frozen telescopes behind foil umbrellas, and recycle astronauts' air and water on other worlds."
        keyPoints={[
          'Explore real 2026 milestones: Voyager 1 crossing 1 full Light-Day (~25.9B km), Nancy Grace Roman & JWST at Sun–Earth L2, Artemis II crewed lunar flyby, and Europa Clipper gravity assists.',
          'All 5 NASA directorate tabs below run live interactive simulators—zero static mockups.',
          'Every mission links to exact orbital, thermodynamic, chemical, and radiation formulas.',
        ]}
        whatToTry="Switch between the 5 Directorate tabs below to fly the Solar System Orrery, design Mars Porkchop trajectories, test xEMU spacesuits on Venus vs Mars, or fire RS-25 / F-1 / Raptor rocket engines!"
        citationLabel="NASA JPL Planetary Fact Sheet · SP-125 · Artemis / JWST Public Briefs"
      />

      {/* Live NOAA SWPC Space Weather Strip */}
      <LiveSpaceWeatherStrip />

      {/* Dec 2026 Deep-Space Fleet Telemetry Strip */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-cern-cyan" />
            <span>Active 2026 Deep Space &amp; NASA/Partner Fleet Snapshot</span>
          </h2>
          <Link
            href="/simulations?module=solar-system"
            className="font-mono text-xs text-cern-cyan hover:underline flex items-center gap-1"
          >
            <span>Track Live in 60 FPS Orrery</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SOLAR_SYSTEM_PROBES.map((probe) => (
            <div
              key={probe.id}
              className="p-4 bg-canvas-surface border-2 border-black shadow-[3px_3px_0px_#000] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                <span className="px-2 py-0.5 bg-canvas-sub border border-white/15 text-sky-300 font-bold">
                  {probe.agency}
                </span>
                <span className="text-emerald-400 tabular-nums">
                  {probe.distanceAu.toFixed(2)} AU · 1-way {probe.lightTimeLabel}
                </span>
              </div>
              <div className="font-display font-bold text-sm text-white">{probe.name}</div>
              <p className="text-xs text-text-secondary font-sans leading-relaxed">
                {probe.milestone2026}
              </p>
              <div className="pt-1 font-mono text-[11px] text-amber-300 tabular-nums">
                Speed: {probe.speedKmS.toFixed(1)} km/s
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive 5-Directorate Simulator Switcher */}
      <section className="space-y-4">
        <div className="p-3 bg-canvas-sub border-2 border-black shadow-[4px_4px_0px_#000] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {DIRECTORATES.map((tab) => {
            const Icon = tab.icon;
            const active = directorate === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleDirectorateChange(tab.id)}
                className={`p-3 text-left border-2 border-black transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                  active
                    ? 'bg-cern-cyan text-black font-bold shadow-[3px_3px_0px_#000]'
                    : 'bg-canvas-surface text-text-secondary hover:text-white hover:bg-canvas-raised'
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-xs font-bold">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </div>
                <span
                  className={`text-[10px] font-sans leading-snug ${
                    active ? 'text-black/80' : 'text-text-muted'
                  }`}
                >
                  {tab.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Live Simulator Viewport */}
        <div>
          {directorate === 'solar-system' && <SolarSystemLab />}
          {directorate === 'missions' && <SpaceMissionsLab />}
          {directorate === 'survival-isru' && <PlanetarySurvivalLab />}
          {directorate === 'propulsion' && <RocketAeroLab />}
          {directorate === 'deep-space' && <UniverseLawsLab />}
        </div>
      </section>

      {/* Quick Jump Matrix Across All NASA-Related Sub-Labs */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <h2 className="font-display font-bold text-lg text-white">
            All NASA-Focused Mission Sub-Labs &amp; Related Pages
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {NASA_DEEP_LINKS.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="p-4 bg-canvas-surface hover:bg-canvas-raised border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between gap-3 group"
            >
              <div className="space-y-1.5">
                <span className="inline-block px-2 py-0.5 bg-canvas-sub border border-white/15 font-mono text-[10px] text-cern-cyan font-bold">
                  {item.tag}
                </span>
                <h3 className="font-display font-bold text-base text-white group-hover:text-cern-cyan transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-text-secondary font-sans leading-relaxed">{item.desc}</p>
              </div>
              <span className="font-mono text-xs text-cern-cyan flex items-center gap-1">
                <span>Launch Mission Sim</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          ))}
        </div>

        {/* Cross Links to Future Habitats, Compare & Resources */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 font-mono text-xs">
          <Link
            href="/future-tech"
            className="p-4 bg-canvas-sub hover:bg-canvas-surface border-2 border-black flex items-center justify-between"
          >
            <span className="flex items-center gap-2 text-white font-bold">
              <Flame className="w-4 h-4 text-amber-300" />
              Future Space Habitats &amp; Megastructures
            </span>
            <ArrowRight className="w-4 h-4 text-cern-cyan" />
          </Link>
          <Link
            href="/compare?preset=survival"
            className="p-4 bg-canvas-sub hover:bg-canvas-surface border-2 border-black flex items-center justify-between"
          >
            <span className="text-white font-bold">Compare Mars vs Venus Survival</span>
            <ArrowRight className="w-4 h-4 text-emerald-400" />
          </Link>
          <a
            href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/"
            target="_blank"
            rel="noreferrer"
            className="p-4 bg-canvas-sub hover:bg-canvas-surface border-2 border-black flex items-center justify-between"
          >
            <span className="text-sky-300 font-bold">NASA NSSDC Planetary Fact Sheet</span>
            <ExternalLink className="w-4 h-4 text-sky-300" />
          </a>
        </div>
      </section>

      <TechnicalTermDeck
        contextId="solar-system"
        heading="Astrodynamics, Orbital Windows & Propulsion Terms"
      />
    </div>
  );
}

export default function NasaPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-7xl mx-auto px-4 py-16 text-center font-mono text-xs text-text-muted">
          Loading NASA Exploration Centre...
        </div>
      }
    >
      <NasaCentreContent />
    </Suspense>
  );
}
