'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SOLAR_SYSTEM_PROBES } from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { LabExportBar } from '@/components/ui/LabExportBar';
import { LiveSpaceWeatherStrip } from '@/components/research/LiveSpaceWeatherStrip';
import {
  NasaRealTimeSimLab,
  type NasaLivePayload,
} from '@/components/nasa/NasaRealTimeSimLab';
import { TechnicalTermDeck } from '@/components/ui/TechTermInfo';
import {
  Activity,
  ArrowRight,
  Compass,
  ExternalLink,
  Flame,
  Globe2,
  Orbit,
  Radio,
  Rocket,
  Search,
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
  const [liveData, setLiveData] = useState<NasaLivePayload | null>(null);
  const [loadingLive, setLoadingLive] = useState<boolean>(true);
  const [imageQuery, setImageQuery] = useState<string>('Artemis');

  const fetchLive = useCallback((q = imageQuery) => {
    setLoadingLive(true);
    fetch(`/api/nasa-live?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d: NasaLivePayload) => setLiveData(d))
      .catch(() => {})
      .finally(() => setLoadingLive(false));
  }, [imageQuery]);

  useEffect(() => {
    fetchLive('Artemis');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
              REAL-TIME NASA TELEMETRY · ARTEMIS · JWST · MARS · DART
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
            NASA Exploration &amp; Real-Time Deep Space Centre
          </h1>
          <p className="text-sm text-text-secondary font-sans leading-relaxed">
            Unified command hub combining live public NASA feeds (DSCOVR EPIC L1 Earth imagery,
            today&apos;s NeoWs Near-Earth Asteroids, EONET live Earth hazards, and NOAA SWPC Kp space
            weather) directly with PARTON&apos;s 60 FPS animated spacecraft, planetary survival, rocket
            re-landing, and orbital mechanics simulators.
          </p>
        </div>

        {/* Live Telemetry Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1 font-mono text-xs tabular-nums">
          <div className="p-3 bg-canvas-sub border-2 border-black">
            <span className="text-[10px] text-text-muted block uppercase">DSCOVR EPIC L1 Range</span>
            <span className="text-cern-cyan font-bold text-base">
              {(liveData?.epic.distanceKm ?? 1495000).toLocaleString()} km
            </span>
            <span className="text-[10px] text-emerald-400 block">
              {liveData?.liveSources.epic ? 'LIVE EPIC TELEMETRY' : 'L1 Nominal Reference'}
            </span>
          </div>

          <div className="p-3 bg-canvas-sub border-2 border-black">
            <span className="text-[10px] text-text-muted block uppercase">NEOs Passing Earth Today</span>
            <span className="text-[#FFE600] font-bold text-base">
              {liveData?.neoCount ?? 3} Asteroids
            </span>
            <span className="text-[10px] text-text-secondary block truncate">
              {liveData?.neos[0]
                ? `Closest: ${liveData.neos[0].name} (${liveData.neos[0].missLunar} LD)`
                : 'Loading NeoWs...'}
            </span>
          </div>

          <div className="p-3 bg-canvas-sub border-2 border-black">
            <span className="text-[10px] text-text-muted block uppercase">Live EONET Earth Events</span>
            <span className="text-emerald-400 font-bold text-base">
              {liveData?.eonet.length ?? 0} Active Feeds
            </span>
            <span className="text-[10px] text-text-secondary block truncate">
              {liveData?.eonet[0]?.title ?? 'Monitoring Earth Observatory...'}
            </span>
          </div>

          <div className="p-3 bg-canvas-sub border-2 border-black">
            <span className="text-[10px] text-text-muted block uppercase">NOAA Geomagnetic Kp</span>
            <span className="text-white font-bold text-base">
              Kp {liveData ? liveData.kp.latestKp.toFixed(2) : '2.33'}
            </span>
            <span className="text-[10px] text-sky-300 block">
              {liveData?.kp.stormState ?? 'QUIET MAGNETOSPHERE'} · F10.7 {liveData?.kp.solarFluxSfu ?? 140} sfu
            </span>
          </div>
        </div>

        {/* 9-Feed Live Status Strip */}
        <div className="p-2.5 bg-canvas-sub border-2 border-black flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px]">
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'DSCOVR EPIC', ok: liveData?.liveSources.epic },
              { label: 'NeoWs Asteroids', ok: liveData?.liveSources.neo },
              { label: 'JPL SBDB CAD', ok: liveData?.liveSources.jplCad },
              { label: 'EONET Earth', ok: liveData?.liveSources.eonet },
              { label: 'Exoplanet Archive', ok: liveData?.liveSources.exoplanets },
              { label: 'DONKI CME', ok: liveData?.liveSources.donkiCme },
              { label: 'NASA Images', ok: liveData?.liveSources.images },
              { label: 'NOAA Kp', ok: liveData?.liveSources.noaaKp },
              { label: 'NOAA F10.7', ok: liveData?.liveSources.solarF107 },
            ].map((feed) => (
              <span
                key={feed.label}
                className={`px-2 py-0.5 border border-black font-semibold ${
                  feed.ok
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                    : 'bg-amber-950/60 text-amber-200 border-amber-500/40'
                }`}
              >
                {feed.ok ? '● LIVE ' : '◐ REF '}
                {feed.label}
              </span>
            ))}
          </div>
          <span className="text-cern-cyan font-bold shrink-0">
            {liveData
              ? `${Object.values(liveData.liveSources).filter(Boolean).length}/9 LIVE TELEMETRY`
              : 'SYNCING FEEDS...'}
          </span>
        </div>

        <div className="p-3 bg-amber-300/10 border-l-4 border-amber-300 text-xs font-sans text-text-secondary">
          <strong className="font-mono text-amber-300 mr-1.5">Educational Notice:</strong>
          Independent educational simulation suite powered by public NASA/NOAA data APIs and open aerospace physics. Not affiliated with or endorsed by NASA.
        </div>
      </header>

      {/* ELI5 Card */}
      <Eli5Card
        betContextId="nasa-centre"
        title="ELI5: How NASA Tracks Asteroids, Watches Earth From L1 & Flies Artemis to the Moon"
        analogy="Think of NASA as a planetary air-traffic tower watching the whole Solar System: one camera sits a million miles toward the Sun taking Earth selfies (DSCOVR), radar telescopes track passing asteroids every day, and rockets fly precise figure-8 arcs to reach the Moon and Mars!"
        keyPoints={[
          'Use the live Real-Time NASA Simulator directly below to deflect today’s actual asteroids with DART, test Voyager-range DSN radio links, or scrub an end-to-end Artemis lunar mission!',
          'Below that, switch across all 5 full-scale NASA Directorate labs (Solar System Orrery, Mars/JWST, xEMU Suit & ISRU, Rockets & Re-Landing, and Exoplanets/CMEs).',
        ]}
        whatToTry="Pick one of today’s real asteroids from the NeoWs dropdown right below and slide DART impulse Δv to see how much its trajectory shifts!"
        citationLabel="NASA EPIC · NeoWs · EONET · JPL Planetary Fact Sheet · SP-125"
      />

      {/* Primary Real-Time Data-Driven Animated NASA Simulator */}
      <NasaRealTimeSimLab data={liveData} loading={loadingLive} onRefresh={() => fetchLive(imageQuery)} />

      {/* Live NASA Image & Mission Archive Browser (images-api.nasa.gov) */}
      <section className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Search className="w-4 h-4 text-cern-cyan" />
              <span>Live NASA Image &amp; Mission Archive Explorer</span>
            </h2>
            <p className="text-xs text-text-muted font-mono">
              Direct live search across images-api.nasa.gov (JWST, Artemis, Mars, Voyager, Hubble)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
            {['Artemis', 'James Webb', 'Perseverance Mars', 'Europa Clipper', 'Voyager', 'Saturn'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setImageQuery(preset);
                  fetchLive(preset);
                }}
                className={`px-2.5 py-1 border border-black cursor-pointer ${
                  imageQuery === preset ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-text-secondary hover:text-white'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchLive(imageQuery);
          }}
          className="flex gap-2 font-mono text-xs"
        >
          <input
            type="text"
            value={imageQuery}
            onChange={(e) => setImageQuery(e.target.value)}
            placeholder="Search NASA archive (e.g. Orion Nebula, SLS launch, Apollo 11)..."
            className="flex-1 px-3 py-2 bg-canvas-sub border-2 border-black text-white focus:border-cern-cyan focus:outline-none"
          />
          <button
            type="submit"
            disabled={loadingLive}
            className="px-4 py-2 bg-cern-cyan hover:bg-[#5df0ff] text-black font-bold border-2 border-black cursor-pointer"
          >
            Search NASA
          </button>
        </form>

        {(liveData?.images ?? []).length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {liveData!.images.map((item) => (
              <a
                key={item.nasaId || item.thumbUrl}
                href={item.detailUrl}
                target="_blank"
                rel="noreferrer"
                className="bg-canvas-sub border-2 border-black hover:border-cern-cyan transition-colors flex flex-col overflow-hidden group"
              >
                <img
                  src={item.thumbUrl}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-40 object-cover bg-black border-b-2 border-black"
                />
                <div className="p-3 space-y-1">
                  <div className="flex items-center justify-between font-mono text-[10px] text-cern-cyan">
                    <span>{item.center}</span>
                    <span>{item.dateCreated}</span>
                  </div>
                  <div className="font-sans text-xs font-semibold text-white group-hover:text-cern-cyan line-clamp-2">
                    {item.title}
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Live NOAA SWPC Space Weather Sparkline */}
      <LiveSpaceWeatherStrip />

      {/* Live NASA EONET Earth Hazards + Dec 2026 Deep-Space Fleet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Live NASA EONET Earth Hazards Feed */}
        <section className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-emerald-400" />
              <span>Live NASA EONET Earth Events</span>
            </h2>
            <span className="font-mono text-[10px] px-2 py-0.5 bg-canvas-sub text-emerald-400 border border-black">
              {liveData?.liveSources.eonet ? 'LIVE EONET v3' : 'NOMINAL'}
            </span>
          </div>
          <div className="space-y-2">
            {(liveData?.eonet ?? []).map((ev) => {
              const cat = ev.category.toLowerCase();
              const catCls = cat.includes('fire')
                ? 'bg-orange-950 text-orange-300 border-orange-500/50'
                : cat.includes('storm') || cat.includes('cyclone')
                ? 'bg-sky-950 text-sky-300 border-sky-500/50'
                : cat.includes('volcan')
                ? 'bg-red-950 text-red-300 border-red-500/50'
                : 'bg-emerald-950 text-emerald-300 border-emerald-500/50';
              return (
                <div
                  key={ev.id}
                  className="p-2.5 bg-canvas-sub border border-black flex items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="font-mono font-bold text-white truncate">{ev.title}</div>
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] tabular-nums">
                      <span className={`px-1.5 py-0.5 border font-bold ${catCls}`}>{ev.category}</span>
                      <span className="text-text-secondary">{ev.date}</span>
                      {ev.lat !== null && ev.lon !== null && (
                        <span className="text-cern-cyan font-semibold">
                          ({ev.lat.toFixed(1)}°, {ev.lon.toFixed(1)}°)
                        </span>
                      )}
                    </div>
                  </div>
                  <Activity className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                </div>
              );
            })}
          </div>
        </section>

        {/* Active 2026 Deep-Space Fleet Snapshot */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-cern-cyan" />
              <span>Active 2026 Deep Space &amp; NASA/Partner Fleet</span>
            </h2>
            <Link
              href="/simulations?module=solar-system"
              className="font-mono text-xs text-cern-cyan hover:underline flex items-center gap-1"
            >
              <span>Open 60 FPS Orrery</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SOLAR_SYSTEM_PROBES.map((probe, idx) => {
              const isOddLast = SOLAR_SYSTEM_PROBES.length % 2 === 1 && idx === SOLAR_SYSTEM_PROBES.length - 1;
              return (
                <div
                  key={probe.id}
                  className={`p-3.5 bg-canvas-surface border-2 border-black shadow-[3px_3px_0px_#000] space-y-1 ${
                    isOddLast ? 'sm:col-span-2 bg-gradient-to-r from-canvas-surface via-[#071529] to-canvas-surface border-cern-cyan/60' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="px-2 py-0.5 bg-canvas-sub border border-white/15 text-sky-300 font-bold">
                      {probe.agency}
                    </span>
                    <span className="text-emerald-400 tabular-nums">
                      {probe.distanceAu.toFixed(2)} AU · {probe.lightTimeLabel}
                    </span>
                  </div>
                  <div className="font-display font-bold text-sm text-white">{probe.name}</div>
                  <p className={`text-[11px] text-text-secondary font-sans leading-relaxed ${isOddLast ? '' : 'line-clamp-2'}`}>
                    {probe.milestone2026}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Interactive 5-Directorate Full-Suite Simulator Switcher */}
      <section className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-white">
            Full-Scale NASA Mission Directorate Laboratories
          </h2>
          <span className="font-mono text-xs text-cern-cyan">5 End-to-End Suites</span>
        </div>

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

        <div>
          {directorate === 'solar-system' && <SolarSystemLab />}
          {directorate === 'missions' && <SpaceMissionsLab />}
          {directorate === 'survival-isru' && <PlanetarySurvivalLab />}
          {directorate === 'propulsion' && <RocketAeroLab />}
          {directorate === 'deep-space' && <UniverseLawsLab />}
        </div>
      </section>

      {/* Quick Jump Matrix Across All NASA-Focused Sub-Labs */}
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
        contextId="nasa-centre"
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
