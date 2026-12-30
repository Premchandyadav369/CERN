'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  calculateBlackHolePhysics,
  calculateGravitationalLensing,
  calculateSolarLimbDeflectionArcsec,
  calculateWormholePhysics,
  calculateCosmicExpansion,
  calculateGravitationalWaveMerger,
  calculateNeutronStarPhysics,
  calculateKerrBlackHolePhysics,
  calculateOrbitalAndLagrangePhysics,
  calculateSupernovaPhysics,
  calculateTidalDisruptionPhysics,
  calculateExoplanetTransitPhysics,
  calculateAlcubierreWarpPhysics,
  calculateSpaceWeatherPhysics,
  calculateKesslerCascadePhysics,
  type TidalObjectType,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  Orbit,
  Eye,
  GitMerge,
  Sparkles,
  Waves,
  Radio,
  Atom,
  EyeOff,
  Flame,
  Rocket,
  Compass,
  Play,
  Pause,
  Crosshair,
  ShieldCheck,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';

const CosmicHistoryLab = dynamic(() => import('./CosmicHistoryLab').then((m) => m.CosmicHistoryLab));
const DarkMatterHaloscope = dynamic(() => import('./DarkMatterHaloscope').then((m) => m.DarkMatterHaloscope));
const AntimatterSimulator = dynamic(() => import('./AntimatterSimulator').then((m) => m.AntimatterSimulator));
const SolarSystemLab = dynamic(() => import('./SolarSystemLab').then((m) => m.SolarSystemLab));

export type UniverseMode =
  | 'solar-system'
  | 'black-hole'
  | 'wormhole'
  | 'lensing'
  | 'kerr-bh'
  | 'lagrange-orbits'
  | 'supernova'
  | 'spaghettification'
  | 'exoplanets'
  | 'alcubierre'
  | 'space-weather'
  | 'kessler'
  | 'gw-merger'
  | 'pulsar-stars'
  | 'cosmos-hawking'
  | 'cosmic'
  | 'dark-matter'
  | 'antimatter';

const UNIVERSE_MODES: { id: UniverseMode; subtitle: string; label: string; group: 'native' | 'cern-space'; icon: LucideIcon }[] = [
  { id: 'solar-system', subtitle: 'NASA JPL Orrery & 2026 Fleet', label: 'Solar System Simulator', group: 'native', icon: Orbit },
  { id: 'black-hole', subtitle: 'Schwarzschild & Doppler Disk', label: 'Black Holes & Horizons', group: 'native', icon: Orbit },
  { id: 'wormhole', subtitle: 'Morris-Thorne Portal', label: 'Wormholes & Exotic Energy', group: 'native', icon: GitMerge },
  { id: 'lensing', subtitle: 'Curved Geodesics', label: 'Why Gravity Bends Light', group: 'native', icon: Eye },
  { id: 'kerr-bh', subtitle: 'Spin a* · Ergosphere Jets', label: 'Kerr Black Holes & Penrose', group: 'native', icon: Sparkles },
  { id: 'lagrange-orbits', subtitle: 'L1–L5 · JWST Halo · Hohmann', label: 'Lagrange Points & Orbits', group: 'native', icon: Compass },
  { id: 'supernova', subtitle: 'Chandrasekhar · Remnants', label: 'Supernovae & Star Fates', group: 'native', icon: Flame },
  { id: 'spaghettification', subtitle: 'Roche Limit · Tidal Tear', label: 'Spaghettification (TDE)', group: 'native', icon: GitMerge },
  { id: 'exoplanets', subtitle: 'Transit Dip · Goldilocks HZ', label: 'Exoplanets & Biosignatures', group: 'native', icon: Eye },
  { id: 'alcubierre', subtitle: 'Warp Bubble · Negative Energy', label: 'Alcubierre Warp Drive', group: 'native', icon: Rocket },
  { id: 'space-weather', subtitle: 'CME Bow Shock · Auroras', label: 'Solar CME & Magnetosphere', group: 'native', icon: Radio },
  { id: 'kessler', subtitle: 'LEO Shell · Runaway R₀', label: 'Kessler Debris Cascade', group: 'native', icon: AlertTriangle },
  { id: 'gw-merger', subtitle: 'LIGO Chirp & Ripples', label: 'Gravitational Waves', group: 'native', icon: Waves },
  { id: 'pulsar-stars', subtitle: 'Teaspoon Density & c', label: 'Pulsars & Neutron Stars', group: 'native', icon: Radio },
  { id: 'cosmos-hawking', subtitle: 'Hawking & Redshift', label: 'Expanding Space & Pairs', group: 'native', icon: Flame },
  { id: 'cosmic', subtitle: 'Early Universe', label: 'Big Bang Time Machine', group: 'cern-space', icon: Flame },
  { id: 'dark-matter', subtitle: 'Galactic Halos', label: 'Dark Matter & Axions', group: 'cern-space', icon: EyeOff },
  { id: 'antimatter', subtitle: 'Space Asymmetry', label: 'Antimatter & Gravity Drop', group: 'cern-space', icon: Atom },
];

export const UniverseLawsLab: React.FC<{ initialMode?: UniverseMode }> = ({ initialMode = 'black-hole' }) => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [mode, setModeState] = useState<UniverseMode>(initialMode);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Sync deep-linked sub-tab (?sub=wormhole, kerr-bh, lagrange-orbits, etc.)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sub = new URLSearchParams(window.location.search).get('sub') as UniverseMode | null;
    if (sub && UNIVERSE_MODES.some((m) => m.id === sub)) {
      setModeState(sub);
    }
  }, []);

  const setMode = (nextMode: UniverseMode) => {
    setModeState(nextMode);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('sub', nextMode);
      window.history.replaceState(null, '', url.toString());
    }
  };

  // 1. Gravitational Lensing (Why gravity bends light)
  const [impactParamRs, setImpactParamRs] = useState<number>(3.4);
  const [lensMassSolar, setLensMassSolar] = useState<number>(10);
  const [showNewtonComparison, setShowNewtonComparison] = useState<boolean>(true);

  // 2. Black Hole & Time Dilation
  const [bhMassSolar, setBhMassSolar] = useState<number>(10);
  const [observerRadiusRs, setObserverRadiusRs] = useState<number>(2.0);

  // 3. Wormhole & Exotic Matter
  const [throatRadiusKm, setThroatRadiusKm] = useState<number>(2.5);
  const [exoticEnergyPct, setExoticEnergyPct] = useState<number>(115);
  const [bridgeSepLy, setBridgeSepLy] = useState<number>(25000);

  // 4. Expanding Universe & Hawking Radiation
  const [scaleFactorA, setScaleFactorA] = useState<number>(0.55);
  const [quantumBhSolarMass, setQuantumBhSolarMass] = useState<number>(1.5);

  // 5. LIGO Gravitational Waves & Binary Mergers
  const [gwMass1Solar, setGwMass1Solar] = useState<number>(36);
  const [gwMass2Solar, setGwMass2Solar] = useState<number>(29);
  const [gwSepKm, setGwSepKm] = useState<number>(480);

  // 6. Pulsars, Neutron Stars & Relativistic Escape Velocity
  const [pulsarMassSolar, setPulsarMassSolar] = useState<number>(1.4);
  const [pulsarRadiusKm, setPulsarRadiusKm] = useState<number>(11.0);
  const [pulsarSpinHz, setPulsarSpinHz] = useState<number>(180);

  // 7. Kerr Rotating Black Hole Frame-Dragging & Penrose Extraction
  const [kerrMassSolar, setKerrMassSolar] = useState<number>(15);
  const [kerrSpinAStar, setKerrSpinAStar] = useState<number>(0.92);

  // 8. Orbital Mechanics, Hohmann Transfers & Lagrange Points
  const [startOrbitKm, setStartOrbitKm] = useState<number>(400);
  const [targetOrbitKm, setTargetOrbitKm] = useState<number>(35786);

  // 9. Supernova & Stellar Fates
  const [starMassSolar, setStarMassSolar] = useState<number>(15.0);

  // 10. Tidal Spaghettification (TDE)
  const [tidalBhSolar, setTidalBhSolar] = useState<number>(10);
  const [tidalDistKm, setTidalDistKm] = useState<number>(1400);
  const [tidalObj, setTidalObj] = useState<TidalObjectType>('astronaut');

  // 11. Exoplanets & Goldilocks Zone
  const [exoStarSolar, setExoStarSolar] = useState<number>(1.0);
  const [exoPlanetRe, setExoPlanetRe] = useState<number>(2.4);
  const [exoPeriodDays, setExoPeriodDays] = useState<number>(365);

  // 12. Alcubierre Warp Bubble
  const [warpFactorC, setWarpFactorC] = useState<number>(12.0);
  const [warpSigmaM, setWarpSigmaM] = useState<number>(6.0);

  // 13. Space Weather CME & Magnetosphere
  const [cmeSpeedKmS, setCmeSpeedKmS] = useState<number>(1450);
  const [cmeDensityCm3, setCmeDensityCm3] = useState<number>(28);
  const [bzSouthNt, setBzSouthNt] = useState<number>(-22);

  // 14. Kessler Syndrome Debris Cascade
  const [kesslerAltKm, setKesslerAltKm] = useState<number>(780);
  const [kesslerSats, setKesslerSats] = useState<number>(18000);
  const [kesslerDeorbitYrs, setKesslerDeorbitYrs] = useState<number>(45);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);
  const pulseRef = useRef<number>(1);

  const triggerPulse = () => {
    pulseRef.current = 1.0;
  };

  // Verified @cern-x/sim-core Physics Outputs
  const lensing = useMemo(() => calculateGravitationalLensing(impactParamRs), [impactParamRs]);
  const solarEddingtonArcsec = useMemo(
    () => calculateSolarLimbDeflectionArcsec(lensMassSolar, 1.0),
    [lensMassSolar]
  );
  const bh = useMemo(
    () => calculateBlackHolePhysics(bhMassSolar, observerRadiusRs),
    [bhMassSolar, observerRadiusRs]
  );
  const wormhole = useMemo(
    () => calculateWormholePhysics(throatRadiusKm, bridgeSepLy, exoticEnergyPct),
    [throatRadiusKm, bridgeSepLy, exoticEnergyPct]
  );
  const expansion = useMemo(() => calculateCosmicExpansion(scaleFactorA), [scaleFactorA]);
  const hawkingBh = useMemo(
    () => calculateBlackHolePhysics(quantumBhSolarMass, 3.0),
    [quantumBhSolarMass]
  );
  const gw = useMemo(
    () => calculateGravitationalWaveMerger(gwMass1Solar, gwMass2Solar, gwSepKm),
    [gwMass1Solar, gwMass2Solar, gwSepKm]
  );
  const pulsar = useMemo(
    () => calculateNeutronStarPhysics(pulsarMassSolar, pulsarRadiusKm, pulsarSpinHz),
    [pulsarMassSolar, pulsarRadiusKm, pulsarSpinHz]
  );
  const kerr = useMemo(
    () => calculateKerrBlackHolePhysics(kerrMassSolar, kerrSpinAStar),
    [kerrMassSolar, kerrSpinAStar]
  );
  const lagrange = useMemo(
    () => calculateOrbitalAndLagrangePhysics(startOrbitKm, targetOrbitKm),
    [startOrbitKm, targetOrbitKm]
  );
  const supernova = useMemo(() => calculateSupernovaPhysics(starMassSolar), [starMassSolar]);
  const tidal = useMemo(
    () => calculateTidalDisruptionPhysics(tidalBhSolar, tidalDistKm, tidalObj),
    [tidalBhSolar, tidalDistKm, tidalObj]
  );
  const exoplanet = useMemo(
    () => calculateExoplanetTransitPhysics(exoStarSolar, exoPlanetRe, exoPeriodDays, 89.6, Math.pow(exoPlanetRe, 2.1)),
    [exoStarSolar, exoPlanetRe, exoPeriodDays]
  );
  const warp = useMemo(
    () => calculateAlcubierreWarpPhysics(warpFactorC, 100, warpSigmaM),
    [warpFactorC, warpSigmaM]
  );
  const spaceWeather = useMemo(
    () => calculateSpaceWeatherPhysics(cmeSpeedKmS, cmeDensityCm3, bzSouthNt),
    [cmeSpeedKmS, cmeDensityCm3, bzSouthNt]
  );
  const kessler = useMemo(
    () => calculateKesslerCascadePhysics(kesslerAltKm, kesslerSats, 5, kesslerDeorbitYrs),
    [kesslerAltKm, kesslerSats, kesslerDeorbitYrs]
  );

  // Live Quantitative SVG Curve for Left Control Deck
  const curveSvg = useMemo(() => {
    const pts: string[] = [];
    if (mode === 'lensing') {
      for (let i = 0; i <= 30; i++) {
        const b = 1.6 + (i / 30) * 6.4;
        const deg = calculateGravitationalLensing(b).deflectionDeg;
        const x = 14 + ((b - 1.6) / 6.4) * 252;
        const y = 84 - Math.min(72, (deg / 75) * 72);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'GR Deflection α = 2 r_s / b vs Impact Parameter',
        legend: `${lensing.deflectionDeg.toFixed(1)}°`,
        path: pts.join(' '),
        dotX: 14 + ((impactParamRs - 1.6) / 6.4) * 252,
        dotY: 84 - Math.min(72, (lensing.deflectionDeg / 75) * 72),
        threshX: 14 + ((2.598 - 1.6) / 6.4) * 252,
        threshLabel: '2.60 r_s Capture',
        xLabels: ['1.6 r_s', '4.8', '8.0 r_s'] as [string, string, string],
        yLabels: ['0°', '37°', '75°'] as [string, string, string],
      };
    }
    if (mode === 'black-hole') {
      for (let i = 0; i <= 30; i++) {
        const r = 1.02 + (i / 30) * 8.98;
        const tick = Math.sqrt(1 - 1 / r);
        const x = 14 + ((r - 1.02) / 8.98) * 252;
        const y = 84 - tick * 70;
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'Clock Tick Rate √(1 − r_s/r) vs Orbit Radius',
        legend: `dτ/dt ${bh.timeDilationFactor.toFixed(3)}`,
        path: pts.join(' '),
        dotX: 14 + ((observerRadiusRs - 1.02) / 8.98) * 252,
        dotY: 84 - bh.timeDilationFactor * 70,
        threshX: 14 + ((1.5 - 1.02) / 8.98) * 252,
        threshLabel: '1.5 r_s Photon',
        xLabels: ['1.0 r_s', '5.5', '10.0 r_s'] as [string, string, string],
        yLabels: ['0.0', '0.5', '1.0×'] as [string, string, string],
      };
    }
    if (mode === 'wormhole') {
      for (let i = 0; i <= 30; i++) {
        const l = -5 + (i / 30) * 10;
        const rProfile = Math.sqrt(throatRadiusKm * throatRadiusKm + l * l);
        const maxR = Math.sqrt(throatRadiusKm * throatRadiusKm + 25);
        const x = 14 + (i / 30) * 252;
        const y = 84 - ((rProfile / maxR) * 62 + 8);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: `Morris-Thorne Flare r(l) = √(b₀² + l²)`,
        legend: `b₀ = ${throatRadiusKm.toFixed(1)} km`,
        path: pts.join(' '),
        dotX: 140,
        dotY: 84 - ((throatRadiusKm / Math.sqrt(throatRadiusKm * throatRadiusKm + 25)) * 62 + 8),
        threshX: 140,
        threshLabel: 'Neck l = 0',
        xLabels: ['-5 km', '0', '+5 km'] as [string, string, string],
        yLabels: ['0', 'mid', 'r_max'] as [string, string, string],
      };
    }
    if (mode === 'gw-merger') {
      for (let i = 0; i <= 30; i++) {
        const sep = 220 + (i / 30) * 980;
        const f = calculateGravitationalWaveMerger(gwMass1Solar, gwMass2Solar, sep).frequencyHz;
        const x = 14 + ((sep - 220) / 980) * 252;
        const y = 84 - Math.min(72, (f / 260) * 72);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'GW Chirp Frequency f_GW vs Binary Separation',
        legend: `${gw.frequencyHz.toFixed(1)} Hz`,
        path: pts.join(' '),
        dotX: 14 + ((gwSepKm - 220) / 980) * 252,
        dotY: 84 - Math.min(72, (gw.frequencyHz / 260) * 72),
        threshX: 14 + ((Math.max(220, Math.min(1150, gw.iscoSeparationKm)) - 220) / 980) * 252,
        threshLabel: 'ISCO Merge',
        xLabels: ['220 km', '710', '1200 km'] as [string, string, string],
        yLabels: ['0', '130', '260 Hz'] as [string, string, string],
      };
    }
    if (mode === 'pulsar-stars') {
      for (let i = 0; i <= 30; i++) {
        const m = 0.5 + (i / 30) * 2.3;
        const beta = calculateNeutronStarPhysics(m, pulsarRadiusKm, pulsarSpinHz).escapeFractionC;
        const x = 14 + ((m - 0.5) / 2.3) * 252;
        const y = 84 - Math.min(72, beta * 72);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: `Escape Speed v_esc / c (R = ${pulsarRadiusKm} km)`,
        legend: `${(pulsar.escapeFractionC * 100).toFixed(0)}% c`,
        path: pts.join(' '),
        dotX: 14 + ((pulsarMassSolar - 0.5) / 2.3) * 252,
        dotY: 84 - Math.min(72, pulsar.escapeFractionC * 72),
        threshX: 14 + ((2.17 - 0.5) / 2.3) * 252,
        threshLabel: '2.17 M☉ TOV',
        xLabels: ['0.5 M☉', '1.6', '2.8 M☉'] as [string, string, string],
        yLabels: ['0.0 c', '0.5 c', '1.0 c'] as [string, string, string],
      };
    }
    if (mode === 'kerr-bh') {
      for (let i = 0; i <= 30; i++) {
        const a = (i / 30) * 0.998;
        const iscoRg = calculateKerrBlackHolePhysics(kerrMassSolar, a).progradeIscoRg;
        const x = 14 + (a / 0.998) * 252;
        const y = 84 - Math.min(72, (iscoRg / 6.5) * 70);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'Prograde ISCO Shrinkage r_ISCO / r_g vs Spin a*',
        legend: `${kerr.progradeIscoRg.toFixed(2)} r_g`,
        path: pts.join(' '),
        dotX: 14 + (kerrSpinAStar / 0.998) * 252,
        dotY: 84 - Math.min(72, (kerr.progradeIscoRg / 6.5) * 70),
        threshX: 14 + (0.9 / 0.998) * 252,
        threshLabel: 'a* = 0.90 Rapid',
        xLabels: ['0.0', '0.5', '1.0 a*'] as [string, string, string],
        yLabels: ['0', '3.2', '6.5 r_g'] as [string, string, string],
      };
    }
    if (mode === 'lagrange-orbits') {
      for (let i = 0; i <= 30; i++) {
        const alt = 200 + (i / 30) * 35586;
        const dv = calculateOrbitalAndLagrangePhysics(400, alt).hohmannTotalDeltaVKmS;
        const x = 14 + ((alt - 200) / 35586) * 252;
        const y = 84 - Math.min(72, (dv / 4.6) * 70);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'Hohmann Transfer Total Δv from LEO vs Target Altitude',
        legend: `${lagrange.hohmannTotalDeltaVKmS.toFixed(2)} km/s`,
        path: pts.join(' '),
        dotX: 14 + ((Math.max(200, targetOrbitKm) - 200) / 35586) * 252,
        dotY: 84 - Math.min(72, (lagrange.hohmannTotalDeltaVKmS / 4.6) * 70),
        threshX: 14 + ((35786 - 200) / 35586) * 252,
        threshLabel: 'GEO 35,786km',
        xLabels: ['200 km', '18k', '35.8k km'] as [string, string, string],
        yLabels: ['0', '2.3', '4.6 km/s'] as [string, string, string],
      };
    }
    if (mode === 'supernova') {
      for (let i = 0; i <= 30; i++) {
        const m = 0.8 + (i / 30) * 39.2;
        const rm = calculateSupernovaPhysics(m).remnantMassSolar;
        const x = 14 + ((m - 0.8) / 39.2) * 252;
        const y = 84 - Math.min(72, (rm / 15) * 70);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'Compact Remnant Mass (WD -> NS -> BH) vs Star Mass',
        legend: `${supernova.remnantMassSolar.toFixed(1)} M☉`,
        path: pts.join(' '),
        dotX: 14 + ((Math.min(40, starMassSolar) - 0.8) / 39.2) * 252,
        dotY: 84 - Math.min(72, (supernova.remnantMassSolar / 15) * 70),
        threshX: 14 + ((8.0 - 0.8) / 39.2) * 252,
        threshLabel: '8 M☉ SN Trigger',
        xLabels: ['0.8 M☉', '20', '40 M☉'] as [string, string, string],
        yLabels: ['0', '7.5', '15 M☉'] as [string, string, string],
      };
    }
    if (mode === 'spaghettification') {
      for (let i = 0; i <= 30; i++) {
        const d = Math.max(40, tidal.schwarzschildRadiusKm * 1.1) + (i / 30) * 9000;
        const gGrad = Math.log10(Math.max(1, calculateTidalDisruptionPhysics(tidalBhSolar, d, tidalObj).tidalGradientG));
        const x = 14 + (i / 30) * 252;
        const y = 84 - Math.min(72, (gGrad / 7) * 70);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'Log10 Tidal Acceleration Gradient (1/r³) vs Distance',
        legend: `${tidal.tidalGradientG.toFixed(0)} g`,
        path: pts.join(' '),
        dotX: 14 + Math.min(1, tidalDistKm / 9000) * 252,
        dotY: 84 - Math.min(72, (Math.log10(Math.max(1, tidal.tidalGradientG)) / 7) * 70),
        threshX: 14 + Math.min(1, tidal.rocheLimitKm / 9000) * 252,
        threshLabel: 'Tidal Disruption',
        xLabels: ['0 km', '4.5k', '9.0k km'] as [string, string, string],
        yLabels: ['1 g', '10³', '10⁷ g'] as [string, string, string],
      };
    }
    if (mode === 'exoplanets') {
      for (let i = 0; i <= 30; i++) {
        const rp = 0.5 + (i / 30) * 11.5;
        const depth = calculateExoplanetTransitPhysics(exoStarSolar, rp, exoPeriodDays).transitDepthPct;
        const x = 14 + ((rp - 0.5) / 11.5) * 252;
        const y = 84 - Math.min(72, (depth / 2.5) * 70);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'Starlight Transit Dip ΔF = (Rp/R*)² vs Planet Radius',
        legend: `${exoplanet.transitDepthPct.toFixed(3)}% Dip`,
        path: pts.join(' '),
        dotX: 14 + ((Math.min(12, exoPlanetRe) - 0.5) / 11.5) * 252,
        dotY: 84 - Math.min(72, (exoplanet.transitDepthPct / 2.5) * 70),
        threshX: 14 + ((1.0 - 0.5) / 11.5) * 252,
        threshLabel: '1.0 R⊕ Earth',
        xLabels: ['0.5 R⊕', '6.2', '12 R⊕'] as [string, string, string],
        yLabels: ['0%', '1.2%', '2.5%'] as [string, string, string],
      };
    }
    if (mode === 'alcubierre') {
      for (let i = 0; i <= 30; i++) {
        const wc = 1 + (i / 30) * 49;
        const days = calculateAlcubierreWarpPhysics(wc, 100, warpSigmaM).proximaCentauriDays;
        const x = 14 + ((wc - 1) / 49) * 252;
        const y = 84 - Math.min(72, (days / 1600) * 70);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'Proxima Centauri (4.25 ly) Transit Days vs Warp Factor',
        legend: `${Math.round(warp.proximaCentauriDays)} days`,
        path: pts.join(' '),
        dotX: 14 + ((Math.min(50, warpFactorC) - 1) / 49) * 252,
        dotY: 84 - Math.min(72, (warp.proximaCentauriDays / 1600) * 70),
        threshX: 14 + ((10 - 1) / 49) * 252,
        threshLabel: '10c Cruise',
        xLabels: ['1 c', '25 c', '50 c'] as [string, string, string],
        yLabels: ['0 d', '800', '1600 d'] as [string, string, string],
      };
    }
    if (mode === 'space-weather') {
      for (let i = 0; i <= 30; i++) {
        const v = 300 + (i / 30) * 2700;
        const rmp = calculateSpaceWeatherPhysics(v, cmeDensityCm3, bzSouthNt).magnetopauseEarthRadii;
        const x = 14 + ((v - 300) / 2700) * 252;
        const y = 84 - Math.min(72, (rmp / 13) * 70);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'Magnetopause Standoff (R_E) vs CME Solar Wind Speed',
        legend: `${spaceWeather.magnetopauseEarthRadii.toFixed(1)} R_E`,
        path: pts.join(' '),
        dotX: 14 + ((Math.min(3000, cmeSpeedKmS) - 300) / 2700) * 252,
        dotY: 84 - Math.min(72, (spaceWeather.magnetopauseEarthRadii / 13) * 70),
        threshX: 14 + ((1800 - 300) / 2700) * 252,
        threshLabel: '6.6 R_E GEO Danger',
        xLabels: ['300 km/s', '1.6k', '3.0k'] as [string, string, string],
        yLabels: ['0', '6.5', '13 R_E'] as [string, string, string],
      };
    }
    if (mode === 'kessler') {
      for (let i = 0; i <= 30; i++) {
        const sats = 1000 + (i / 30) * 39000;
        const r0 = calculateKesslerCascadePhysics(kesslerAltKm, sats, 5, kesslerDeorbitYrs).reproductionNumberR0;
        const x = 14 + ((sats - 1000) / 39000) * 252;
        const y = 84 - Math.min(72, (r0 / 4.0) * 70);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'Debris Reproduction Factor R₀ vs Satellite Count',
        legend: `R₀ = ${kessler.reproductionNumberR0.toFixed(2)}`,
        path: pts.join(' '),
        dotX: 14 + ((Math.min(40000, kesslerSats) - 1000) / 39000) * 252,
        dotY: 84 - Math.min(72, (kessler.reproductionNumberR0 / 4.0) * 70),
        threshX: 140,
        threshLabel: 'R₀ = 1.0 Runaway',
        xLabels: ['1k sats', '20k', '40k'] as [string, string, string],
        yLabels: ['0', '2.0', '4.0 R₀'] as [string, string, string],
      };
    }
    // cosmos-hawking: H(a) evolution
    for (let i = 0; i <= 30; i++) {
      const a = 0.25 + (i / 30) * 1.45;
      const hRate = calculateCosmicExpansion(a).hubbleRateKmSMpc;
      const x = 14 + ((a - 0.25) / 1.45) * 252;
      const y = 84 - Math.min(72, (hRate / 320) * 72);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return {
      title: 'Friedmann Expansion H(a) vs Scale Factor a',
      legend: `${expansion.hubbleRateKmSMpc.toFixed(1)} km/s/Mpc`,
      path: pts.join(' '),
      dotX: 14 + ((scaleFactorA - 0.25) / 1.45) * 252,
      dotY: 84 - Math.min(72, (expansion.hubbleRateKmSMpc / 320) * 72),
      threshX: 14 + ((1.0 - 0.25) / 1.45) * 252,
      threshLabel: 'Today a=1.0',
      xLabels: ['0.25 a', '0.98', '1.70 a'] as [string, string, string],
      yLabels: ['0', '160', '320'] as [string, string, string],
    };
  }, [
    mode,
    impactParamRs,
    lensing.deflectionDeg,
    observerRadiusRs,
    bh.timeDilationFactor,
    throatRadiusKm,
    scaleFactorA,
    expansion.hubbleRateKmSMpc,
    gwMass1Solar,
    gwMass2Solar,
    gwSepKm,
    gw.frequencyHz,
    gw.iscoSeparationKm,
    pulsarRadiusKm,
    pulsarSpinHz,
    pulsarMassSolar,
    pulsar.escapeFractionC,
    kerrMassSolar,
    kerrSpinAStar,
    kerr.progradeIscoRg,
    targetOrbitKm,
    lagrange.hohmannTotalDeltaVKmS,
    starMassSolar,
    supernova.remnantMassSolar,
    tidalBhSolar,
    tidalDistKm,
    tidalObj,
    tidal.tidalGradientG,
    tidal.rocheLimitKm,
    tidal.schwarzschildRadiusKm,
    exoStarSolar,
    exoPlanetRe,
    exoPeriodDays,
    exoplanet.transitDepthPct,
    warpFactorC,
    warpSigmaM,
    warp.proximaCentauriDays,
    cmeSpeedKmS,
    cmeDensityCm3,
    bzSouthNt,
    spaceWeather.magnetopauseEarthRadii,
    kesslerAltKm,
    kesslerSats,
    kesslerDeorbitYrs,
    kessler.reproductionNumberR0,
  ]);

  // First-Grade HiDPI 60 FPS Universe Canvas using shared @/lib/cernVisuals
  useEffect(() => {
    if (
      mode !== 'lensing' &&
      mode !== 'black-hole' &&
      mode !== 'kerr-bh' &&
      mode !== 'wormhole' &&
      mode !== 'lagrange-orbits' &&
      mode !== 'supernova' &&
      mode !== 'spaghettification' &&
      mode !== 'exoplanets' &&
      mode !== 'alcubierre' &&
      mode !== 'space-weather' &&
      mode !== 'kessler' &&
      mode !== 'gw-merger' &&
      mode !== 'pulsar-stars' &&
      mode !== 'cosmos-hawking'
    ) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    let isVisible = true;
    const cleanupVis = observeOffscreenVisibility(canvas, (v) => {
      isVisible = v;
    });

    let raf = 0;

    const render = () => {
      if (isPlaying && !reduceMotion) {
        raf = requestAnimationFrame(render);
      }
      if (!isVisible) return;
      if (isPlaying && !reduceMotion) {
        phaseRef.current += 0.028;
        pulseRef.current = Math.max(0.15, pulseRef.current * 0.972);
      }

      const vp = setupHiDpiCanvas(canvas, 620, 340);
      if (!vp) return;
      const { ctx, width: w, height: h } = vp;
      const t = phaseRef.current;
      const pulse = pulseRef.current;

      drawCernGridBackdrop(ctx, w, h, {
        accentColor:
          mode === 'wormhole'
            ? 'rgba(192, 132, 252, 0.08)'
            : mode === 'cosmos-hawking'
            ? 'rgba(255, 0, 85, 0.075)'
            : 'rgba(0, 229, 255, 0.08)',
        bgInner: mode === 'wormhole' ? '#130A26' : mode === 'cosmos-hawking' ? '#180B1C' : '#071226',
        bgOuter: '#03060D',
        gridStep: 26,
        showScanlines: true,
        showCrosshair: false,
      });

      // Subtle background starfield
      ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
      for (let s = 0; s < 32; s++) {
        const sx = ((s * 97.3 + 41) % w);
        const sy = ((s * 53.7 + 29) % (h - 70));
        ctx.fillRect(sx, sy, s % 4 === 0 ? 1.8 : 1.1, s % 4 === 0 ? 1.8 : 1.1);
      }

      const cx = w * 0.52;
      const cy = h * 0.45;

      if (mode === 'lensing') {
        const rsPx = 16;
        const shadowPx = rsPx * 2.598; // ~41.5 px critical shadow
        const massGlowR = shadowPx * 1.45;

        // 1. Curved 2D Spacetime Coordinate Lattice (Horizontal + Vertical gravitational well warp)
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.22)';
        ctx.lineWidth = 1;
        const wellStrength = 30 + Math.min(36, (lensMassSolar / 50) * 30);
        for (let row = -4; row <= 4; row++) {
          const baseY = cy + row * 26;
          ctx.beginPath();
          for (let x = 24; x <= w - 24; x += 10) {
            const dx = x - cx;
            const dy = baseY - cy;
            const dist = Math.hypot(dx, dy);
            const warp = (wellStrength * 48) / (dist * dist + 860);
            const wy = baseY + warp * (row === 0 ? 0.15 : -Math.sign(row) * 0.9);
            if (x === 24) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.stroke();
        }
        for (let col = -6; col <= 6; col++) {
          const baseX = cx + col * 36;
          ctx.beginPath();
          for (let y = 32; y <= h - 68; y += 10) {
            const dx = baseX - cx;
            const dy = y - cy;
            const dist = Math.hypot(dx, dy);
            const warp = (wellStrength * 34) / (dist * dist + 860);
            const wx = baseX + warp * (col === 0 ? 0.1 : -Math.sign(col) * 0.75);
            if (y === 32) ctx.moveTo(wx, y);
            else ctx.lineTo(wx, y);
          }
          ctx.stroke();
        }
        ctx.restore();

        // 2. Central Gravity Mass & Critical Photon-Capture Shadow (2.598 r_s)
        drawAdditiveGlowDot(ctx, cx, cy, massGlowR, '255, 190, 60', 0.56);
        ctx.fillStyle = '#020408';
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy, rsPx, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Critical Capture Shadow dashed perimeter + outer Einstein halo shimmer
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = 'rgba(255, 0, 85, 0.78)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, shadowPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 3. Multi-Ray Null-Geodesic Bundle + Symmetric Einstein Ring Companion Rays
        const bPx = Math.min(115, impactParamRs * rsPx);
        const startX = 36;
        const tracePhoton = (impactOffsetPx: number, grFactor: number, isCapturing: boolean) => {
          const pts: { x: number; y: number }[] = [];
          let px = startX;
          let py = cy - impactOffsetPx;
          let vx = 6.5;
          let vy = 0;

          for (let step = 0; step < 98; step++) {
            pts.push({ x: px, y: py });
            const dx = cx - px;
            const dy = cy - py;
            const r = Math.hypot(dx, dy);
            if (isCapturing && grFactor === 1.0 && r < rsPx + 2) break;
            if (px > w - 26 || py < 26 || py > h - 72) break;

            const accel = grFactor * ((isCapturing ? 2.45 : 1.72) * 520) / Math.max(160, r * r);
            vx += (dx / Math.max(1, r)) * accel;
            vy += (dy / Math.max(1, r)) * accel;
            const speedNorm = Math.hypot(vx, vy) / 6.5;
            vx /= speedNorm;
            vy /= speedNorm;
            px += vx;
            py += vy;
          }
          return pts;
        };

        // Ambient companion starlight rays for visual Einstein-lensing fan
        for (const mult of [-1.45, -1.0, 1.45]) {
          const ray = tracePhoton(bPx * mult, 1.0, false);
          drawPhosphorCurve(ctx, ray, 'rgba(0, 229, 255, 0.72)', 1.35, 0.52);
          if (ray.length > 2) {
            const pIdx = Math.floor(((t * 32 + Math.abs(mult) * 18) % ray.length));
            const nd = ray[Math.min(ray.length - 1, pIdx)];
            drawAdditiveGlowDot(ctx, nd.x, nd.y, 7, '0, 229, 255', 0.75);
          }
        }

        const mainRay = tracePhoton(bPx, 1.0, lensing.capturesPhoton);
        drawPhosphorCurve(ctx, mainRay, lensing.capturesPhoton ? '#FF0055' : '#FFE600', 2.6, 1.0);

        // Dual animated light wavepackets sliding along primary curved geodesic
        if (mainRay.length > 4) {
          for (const shift of [0, 0.5]) {
            const pIdx = Math.floor((((t * 0.42 + shift) % 1) * mainRay.length));
            const pNode = mainRay[Math.min(mainRay.length - 1, pIdx)];
            drawAdditiveGlowDot(ctx, pNode.x, pNode.y, 12 + pulse * 5, lensing.capturesPhoton ? '255, 0, 85' : '255, 230, 0', 0.95);
          }
        }

        // Optional Newtonian (1/2 deflection) dashed ghost comparison
        if (showNewtonComparison) {
          const newtonPts = tracePhoton(bPx, 0.5, false);
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          newtonPts.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();
          ctx.restore();
        }

        // Bottom HUD Info Strip (Separated header + bar)
        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.9)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = lensing.capturesPhoton ? '#FF0055' : '#FFE600';
        ctx.font = '600 10px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          lensing.capturesPhoton
            ? `PHOTON CAPTURED INSIDE 2.598 r_s SHADOW (b = ${impactParamRs.toFixed(2)} r_s) -> FORMS BLACK HOLE SHADOW`
            : `GR BEND: ${lensing.deflectionDeg.toFixed(1)}° (2× NEWTON ${ (lensing.deflectionDeg / 2).toFixed(1)}°) · EINSTEIN RING PATH CURVED BY SPACETIME`,
          24,
          stripTop + 23
        );
      } else if (mode === 'black-hole') {
        const rsPx = Math.max(18, Math.min(44, 22 + Math.log10(Math.max(1, bhMassSolar)) * 6));
        const photonR = rsPx * 1.5; // 40.5 px
        const shadowR = rsPx * 2.598; // ~70 px critical shadow

        // 1. Back-Half Secondary Gravitationally Lensed Halo Arches (bent over north & under south!)
        for (let band = 0; band < 4; band++) {
          const haloR = photonR + 6 + band * 5.5;
          const northPts = Array.from({ length: 40 }, (_, i) => {
            const a = Math.PI + (i / 39) * Math.PI;
            const warp = Math.sin(a * 3 + t * 2.4 + band) * 1.6;
            return { x: cx + Math.cos(a) * (haloR * 1.15), y: cy + Math.sin(a) * (haloR * 0.92 + warp) };
          });
          const southPts = Array.from({ length: 40 }, (_, i) => {
            const a = (i / 39) * Math.PI;
            return { x: cx + Math.cos(a) * (haloR * 1.12), y: cy + Math.sin(a) * (haloR * 0.62) };
          });
          drawPhosphorCurve(ctx, northPts, band < 2 ? '#FBBF24' : '#38BDF8', 2.4 - band * 0.35, 0.85 - band * 0.14);
          drawPhosphorCurve(ctx, southPts, '#FB923C', 1.8 - band * 0.25, 0.68 - band * 0.12);
        }

        // 2. Relativistic Polar Synchrotron Jets (Helical Magnetic Funnel Cones)
        for (const pole of [-1, 1] as const) {
          const jetLen = 88 + pulse * 26;
          const jetPts = Array.from({ length: 24 }, (_, idx) => {
            const u = idx / 23;
            const dist = rsPx + u * jetLen;
            const helix = Math.sin(u * 14 - t * 9 * pole) * (3 + u * 8);
            return { x: cx + helix, y: cy + pole * dist };
          });
          drawPhosphorCurve(ctx, jetPts, pole === -1 ? '#7DF9FF' : '#38BDF8', 2.0, 0.78);
          drawAdditiveGlowDot(ctx, cx, cy + pole * (rsPx + 14), 15, '0, 229, 255', 0.85);
        }

        // 3. Back Half of 6-Ring Differential Keplerian Accretion Vortex (behind shadow)
        for (let ring = 0; ring < 6; ring++) {
          const rOrbit = shadowR * 0.92 + ring * 17;
          const omega = 2.4 / Math.pow(1 + ring * 0.45, 1.35);
          for (let s = 0; s < 18; s++) {
            const ang = (s / 18) * Math.PI * 2 + t * omega + ring * 0.7;
            const sinA = Math.sin(ang);
            if (sinA >= 0) continue; // front half drawn after shadow
            const ox = cx + Math.cos(ang) * rOrbit * 1.32;
            const oy = cy + sinA * rOrbit * 0.31;
            const approaching = Math.cos(ang) < 0;
            const color = approaching ? '125, 249, 255' : '249, 115, 22';
            drawAdditiveGlowDot(ctx, ox, oy, approaching ? 10 : 6.5, color, approaching ? 0.88 : 0.46);
          }
        }

        // 4. Photon Sphere Dashed Ring (1.5 r_s) + ISCO (3.0 r_s) + Event Horizon Shadow
        drawAdditiveGlowDot(ctx, cx, cy, shadowR * 1.15, '251, 191, 36', 0.28 + pulse * 0.14);
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, photonR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(0, 255, 102, 0.45)';
        ctx.beginPath();
        ctx.arc(cx, cy, rsPx * 3.0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        drawCanvasTag(ctx, cx + rsPx * 3.0 + 4, cy - 22, '3.0 r_s ISCO', '#00FF66', 'left');

        ctx.fillStyle = '#000000';
        ctx.strokeStyle = '#FFE600';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy, rsPx, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Infalling Luminous Tidal Gas Filaments spiraling into r_s!
        for (let f = 0; f < 3; f++) {
          const spiralPts = Array.from({ length: 18 }, (_, i) => {
            const u = i / 17;
            const ang = f * ((Math.PI * 2) / 3) + t * 1.8 + u * 2.8;
            const rad = rsPx + (1 - u) * 58;
            return { x: cx + Math.cos(ang) * rad * 1.15, y: cy + Math.sin(ang) * rad * 0.42 };
          });
          drawPhosphorCurve(ctx, spiralPts, '#F59E0B', 1.2, 0.55);
        }

        // 5. Front Half of Doppler-Beamed Accretion Disk (blazing Cyan left, warm Ember right)
        for (let ring = 0; ring < 6; ring++) {
          const rOrbit = shadowR * 0.92 + ring * 17;
          const omega = 2.4 / Math.pow(1 + ring * 0.45, 1.35);
          for (let s = 0; s < 18; s++) {
            const ang = (s / 18) * Math.PI * 2 + t * omega + ring * 0.7;
            const sinA = Math.sin(ang);
            if (sinA < 0) continue;
            const ox = cx + Math.cos(ang) * rOrbit * 1.32;
            const oy = cy + sinA * rOrbit * 0.31;
            const approaching = Math.cos(ang) < 0;
            const color = approaching ? '0, 229, 255' : '251, 146, 60';
            drawAdditiveGlowDot(ctx, ox, oy, approaching ? 12.5 - ring * 0.8 : 7.5, color, approaching ? 0.96 : 0.58);
          }
        }

        // 6. Orbiting Probe with Time-Dilation Trail
        const probeOrbitPx = Math.min(w * 0.42, observerRadiusRs * rsPx);
        const probeAng = t * 0.8 * bh.timeDilationFactor;
        const probeX = cx + Math.cos(probeAng) * probeOrbitPx;
        const probeY = cy + Math.sin(probeAng) * probeOrbitPx * 0.48;
        drawAdditiveGlowDot(ctx, probeX, probeY, 13, '0, 255, 102', 0.96);
        const lblX = Math.max(24, Math.min(w - 110, probeX >= cx ? probeX + 12 : probeX - 102));
        const lblY = probeY >= cy ? probeY + 14 : probeY - 12;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.88)';
        ctx.fillRect(lblX - 3, lblY - 10, 96, 14);
        ctx.fillStyle = '#00FF66';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`Probe (${observerRadiusRs.toFixed(2)} r_s)`, lblX, lblY);

        // 7. Dual Clocks Strip Comparing Local Horizon Time vs Earth Time
        const oscTop = h - 66;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, oscTop, w - 32, 50);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(16, oscTop, w - 32, 50);

        const drawDial = (dx: number, dy: number, rate: number, label: string, color: string) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(dx, dy, 16, 0, Math.PI * 2);
          ctx.stroke();
          const handAng = t * 2.2 * rate - Math.PI / 2;
          ctx.beginPath();
          ctx.moveTo(dx, dy);
          ctx.lineTo(dx + Math.cos(handAng) * 12, dy + Math.sin(handAng) * 12);
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.font = '600 9px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(label, dx + 22, dy + 3);
        };

        drawDial(44, oscTop + 25, bh.timeDilationFactor, `NEAR HORIZON CLOCK: ${(bh.timeDilationFactor * 100).toFixed(1)}% SPEED`, '#00E5FF');
        drawDial(w * 0.54, oscTop + 25, 1.0, 'EARTH FAR OBSERVER: 100.0% SPEED', '#FFE600');
      } else if (mode === 'kerr-bh') {
        // Kerr Spinning Black Hole Ergosphere Vortex + Penrose Extraction Jets
        const rgPx = Math.max(13, Math.min(26, 15 + Math.log10(Math.max(1, kerrMassSolar)) * 3.5));
        const horizonR = rgPx * (1 + Math.sqrt(Math.max(0, 1 - kerrSpinAStar * kerrSpinAStar)));
        const ergoRx = rgPx * 2.15;
        const ergoRy = rgPx * (2.15 - kerrSpinAStar * 0.42); // Oblate frame-dragged ergosphere

        // 1. Frame-Dragged Swirl Grid Twisted Inside Ergosphere!
        ctx.save();
        for (let arm = 0; arm < 12; arm++) {
          const baseAng = (arm / 12) * Math.PI * 2 + t * 0.4;
          const pts = Array.from({ length: 24 }, (_, i) => {
            const u = i / 23;
            const r = horizonR + 4 + u * 115;
            const dragTwist = (kerrSpinAStar * 2.8) / Math.pow(r / rgPx, 1.25);
            const ang = baseAng - dragTwist + t * kerrSpinAStar * 1.4;
            return { x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r * 0.78 };
          });
          drawPhosphorCurve(ctx, pts, arm % 2 === 0 ? 'rgba(0, 229, 255, 0.55)' : 'rgba(192, 132, 252, 0.45)', 1.3, 0.72);
        }
        ctx.restore();

        // 2. Prograde Shrinking ISCO Gold Orbit Ring
        const iscoPx = kerr.progradeIscoRg * rgPx;
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, iscoPx, iscoPx * 0.78, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 3. Static Limit Ergosphere Boundary (Dashed Violet)
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#C084FC';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(cx, cy, ergoRx, ergoRy * 0.78, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 4. Penrose Particle Split inside Ergosphere (Negative E falls into r_+, Boosted E escapes!)
        const pProg = (t * 0.52) % 1;
        const penroseOutX = cx + ergoRx * 0.85 + pProg * 125;
        const penroseOutY = cy - pProg * 54;
        const penroseInR = horizonR + (1 - pProg) * (ergoRx - horizonR);
        drawAdditiveGlowDot(ctx, penroseOutX, penroseOutY, 11 + pulse * 4, '0, 255, 102', 0.95);
        drawAdditiveGlowDot(ctx, cx - Math.cos(t * 2) * penroseInR * 0.8, cy + Math.sin(t * 2) * penroseInR * 0.4, 8, '239, 68, 68', 0.8);

        // 5. Spinning Inner Event Horizon Shadow (r_+)
        ctx.fillStyle = '#000000';
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(cx, cy, horizonR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.4)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = '#C084FC';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `SPIN a* = ${kerrSpinAStar.toFixed(3)} · PROGRADE ISCO = ${kerr.progradeIscoRg.toFixed(2)} r_g · MAX PENROSE YIELD = ${kerr.penroseExtractablePct.toFixed(1)}% Mc²`,
          24,
          stripTop + 23
        );
      } else if (mode === 'wormhole') {
        // Cinema-Grade 3D Morris-Thorne Dual-Sheet Embedding Funnel + Live Interior Andromeda Portal!
        const pinch = wormhole.stableThroat ? 1.0 : Math.max(0.22, exoticEnergyPct / 100);
        const throatHalfW = (32 + throatRadiusKm * 5.8) * pinch;
        const neckY = cy - 4;
        const upperY = cy - 82;
        const lowerY = cy + 74;

        // 1. Continuous Flared 3D Hyperbolic Funnel Walls & Multi-Row Curved Coordinate Sheets
        const buildWall = (side: -1 | 1) =>
          Array.from({ length: 28 }, (_, i) => {
            const u = (i / 27) * 2 - 1;
            const py = neckY + u * 78;
            const flare = throatHalfW + Math.pow(Math.abs(u), 2.15) * 62;
            return { x: cx + side * flare, y: py };
          });
        const throatCol = wormhole.stableThroat ? '#C084FC' : '#EF4444';
        drawPhosphorCurve(ctx, buildWall(-1), throatCol, 2.4, 0.95);
        drawPhosphorCurve(ctx, buildWall(1), throatCol, 2.4, 0.95);

        // Rotating 3D Wireframe Longitude Meridians & Parallel Funnel Rings
        for (let m = -4; m <= 4; m++) {
          const meridian = Array.from({ length: 25 }, (_, idx) => {
            const u = (idx / 24) * 2 - 1;
            const py = neckY + u * 78;
            const flare = throatHalfW + Math.pow(Math.abs(u), 2.15) * 62;
            const phaseOffset = Math.sin(t * 1.15 + m * 0.45) * 0.24;
            return { x: cx + (m / 4.2 + phaseOffset * (1 - Math.abs(u))) * flare, y: py };
          });
          drawPhosphorCurve(ctx, meridian, wormhole.stableThroat ? 'rgba(192, 132, 252, 0.55)' : 'rgba(239, 68, 68, 0.5)', 1.1, 0.55);
        }
        for (const rFrac of [-0.95, -0.68, -0.35, 0.35, 0.68, 0.95]) {
          const flare = throatHalfW + Math.pow(Math.abs(rFrac), 2.15) * 62;
          ctx.strokeStyle = wormhole.stableThroat ? 'rgba(0, 229, 255, 0.34)' : 'rgba(239, 68, 68, 0.35)';
          ctx.lineWidth = Math.abs(rFrac) > 0.8 ? 1.4 : 1.0;
          ctx.beginPath();
          ctx.ellipse(cx, neckY + rFrac * 78, flare, Math.abs(rFrac) > 0.8 ? 12 : 8, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Outer Curved Spacetime Sheet Grid Lines smoothly feeding upper/lower funnel rims
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.25)';
        ctx.lineWidth = 1.0;
        for (const sheetY of [upperY, lowerY]) {
          ctx.beginPath();
          ctx.moveTo(24, sheetY);
          ctx.lineTo(cx - throatHalfW - 62, sheetY);
          ctx.moveTo(cx + throatHalfW + 62, sheetY);
          ctx.lineTo(w - 24, sheetY);
          ctx.stroke();
        }

        // 2. Interior Interstellar Portal Lens Peeking Into Distant Andromeda Sector!
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, neckY, Math.max(8, throatHalfW - 2), 14, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = '#07031A';
        ctx.fillRect(cx - throatHalfW, neckY - 16, throatHalfW * 2, 32);
        // Rotating miniature spiral galaxy & bright Andromeda starlight inside the throat!
        for (let g = 0; g < 18; g++) {
          const gAng = t * 1.6 + (g / 18) * Math.PI * 4;
          const gRad = (g / 18) * (throatHalfW * 0.78);
          const gx = cx + Math.cos(gAng) * gRad;
          const gy = neckY + Math.sin(gAng) * (gRad * 0.28);
          drawAdditiveGlowDot(ctx, gx, gy, 4.5, g % 2 === 0 ? '0, 229, 255' : '251, 191, 36', 0.9);
        }
        ctx.restore();

        // Pulsing Casimir Negative-Energy Throat Lock Rings
        for (const ringW of [throatHalfW, throatHalfW + 7 + Math.sin(t * 4) * 2.5]) {
          ctx.strokeStyle = wormhole.stableThroat ? '#00E5FF' : '#EF4444';
          ctx.lineWidth = wormhole.stableThroat ? 2.1 : 2.5;
          ctx.beginPath();
          ctx.ellipse(cx, neckY, ringW, 14, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        drawAdditiveGlowDot(ctx, cx, neckY, 22 + pulse * 10, wormhole.stableThroat ? '0, 229, 255' : '239, 68, 68', 0.65);

        // 3. Smooth Spline Spacecraft Shortcut Transit & Competing Outer-Space Photon
        const shortcutPts = Array.from({ length: 28 }, (_, i) => {
          const u = i / 27; // 0 (top-left) -> 0.5 (neck) -> 1 (bot-right)
          const px = cx - throatHalfW - 72 + u * (throatHalfW * 2 + 144);
          const py = neckY + Math.sin((u - 0.5) * Math.PI) * 78;
          return { x: px, y: py };
        });
        drawPhosphorCurve(ctx, shortcutPts, '#00FF66', 1.9, 0.82);

        const sProg = (t * 0.42) % 1;
        const pNode = shortcutPts[Math.min(shortcutPts.length - 1, Math.floor(sProg * shortcutPts.length))];
        drawAdditiveGlowDot(ctx, pNode.x, pNode.y, 12 + pulse * 4, '0, 255, 102', 0.98);
        // Second return wavepacket (traversable 2-way proof when stable!)
        if (wormhole.stableThroat) {
          const retNode = shortcutPts[Math.min(shortcutPts.length - 1, Math.floor(((1 - sProg + 0.5) % 1) * shortcutPts.length))];
          drawAdditiveGlowDot(ctx, retNode.x, retNode.y, 9, '0, 229, 255', 0.9);
        }

        // Competing slow normal-space light photon on far right outer edge
        const outerY = upperY + sProg * (lowerY - upperY);
        drawAdditiveGlowDot(ctx, w - 34, outerY, 8, '255, 230, 0', 0.85);

        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('UNIVERSE A (EARTH SECTOR)', 26, upperY - 10);
        ctx.fillText('UNIVERSE B (ANDROMEDA EXIT)', 26, lowerY + 18);

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = wormhole.stableThroat ? '#00FF66' : '#EF4444';
        ctx.fillText(
          wormhole.stableThroat
            ? `2-WAY PORTAL OPEN (${exoticEnergyPct}%) · TRANSIT: ${wormhole.wormholeTransitSeconds.toFixed(2)} s VS ${bridgeSepLy.toLocaleString()} YR NORMAL`
            : `THROAT PINCHING SHUT (${exoticEnergyPct}% < 100%) · POSITIVE GRAVITY COLLAPSES WORMHOLE TO BLACK HOLE`,
          24,
          stripTop + 23
        );
      } else if (mode === 'lagrange-orbits') {
        // Rotating Sun-Earth Lagrange Points (L1..L5) + JWST Lissajous Halo + Hohmann Elliptical Transfer
        drawAdditiveGlowDot(ctx, cx - 90, cy, 34, '251, 191, 36', 0.95);
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(cx - 90, cy, 18, 0, Math.PI * 2);
        ctx.fill();

        const sunX = cx - 90;
        const earthOrbitR = 128;
        const sysAng = t * 0.32;
        const earthX = sunX + Math.cos(sysAng) * earthOrbitR;
        const earthY = cy + Math.sin(sysAng) * earthOrbitR * 0.72;

        // Earth Reference Orbit Ring
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(sunX, cy, earthOrbitR, earthOrbitR * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();

        // L1, L2, L3, L4, L5 Positions
        const dirX = Math.cos(sysAng);
        const dirY = Math.sin(sysAng) * 0.72;
        const lPoints = [
          { id: 'L1', x: sunX + dirX * (earthOrbitR * 0.80), y: cy + dirY * (earthOrbitR * 0.80), col: '#00E5FF' },
          { id: 'L2 (JWST)', x: sunX + dirX * (earthOrbitR * 1.22), y: cy + dirY * (earthOrbitR * 1.22), col: '#00FF66' },
          { id: 'L3', x: sunX - dirX * earthOrbitR, y: cy - dirY * earthOrbitR, col: '#94A3B8' },
          { id: 'L4', x: sunX + Math.cos(sysAng + Math.PI / 3) * earthOrbitR, y: cy + Math.sin(sysAng + Math.PI / 3) * earthOrbitR * 0.72, col: '#C084FC' },
          { id: 'L5', x: sunX + Math.cos(sysAng - Math.PI / 3) * earthOrbitR, y: cy + Math.sin(sysAng - Math.PI / 3) * earthOrbitR * 0.72, col: '#C084FC' },
        ];

        // Earth
        drawAdditiveGlowDot(ctx, earthX, earthY, 14, '56, 189, 248', 0.92);
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(earthX, earthY, 6.5, 0, Math.PI * 2);
        ctx.fill();

        // Sun–Earth–L4 & Sun–Earth–L5 60° Trojan Stability Equilateral Lines
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.32)';
        ctx.lineWidth = 1;
        [lPoints[3], lPoints[4]].forEach((lp) => {
          ctx.beginPath();
          ctx.moveTo(sunX, cy);
          ctx.lineTo(lp.x, lp.y);
          ctx.lineTo(earthX, earthY);
          ctx.stroke();
        });
        ctx.restore();

        // Lagrange Markers + JWST Lissajous Halo Loop around L2 + Crisp Pill Labels
        lPoints.forEach((lp) => {
          drawAdditiveGlowDot(ctx, lp.x, lp.y, 7, lp.id.startsWith('L2') ? '0, 255, 102' : '0, 229, 255', 0.8);
          drawCanvasTag(ctx, lp.x + 10, lp.y, lp.id, lp.col, 'left', 'rgba(15, 23, 42, 0.9)');
          if (lp.id.startsWith('L2')) {
            ctx.strokeStyle = 'rgba(0, 255, 102, 0.55)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.ellipse(lp.x, lp.y, 13, 8, sysAng, 0, Math.PI * 2);
            ctx.stroke();
            const jwstX = lp.x + Math.cos(t * 4.5) * 13;
            const jwstY = lp.y + Math.sin(t * 4.5) * 8;
            drawAdditiveGlowDot(ctx, jwstX, jwstY, 9, '255, 230, 0', 0.95);
          }
        });

        // Hohmann Transfer Arc Illustration from Low Earth Orbit -> High GEO/L2 Target
        const transferProg = (t * 0.4) % 1;
        const tx = earthX + Math.cos(sysAng + transferProg * Math.PI) * 28 * transferProg;
        const ty = earthY + Math.sin(sysAng + transferProg * Math.PI) * 22 * transferProg;
        drawAdditiveGlowDot(ctx, tx, ty, 7, '255, 230, 0', 0.9);

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = '#00FF66';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `SUN-EARTH L2 = ${lagrange.sunEarthL2DistanceMillionKm.toFixed(2)}M km · v_orb(${startOrbitKm}km) = ${lagrange.orbitalVelocityKmS.toFixed(2)} km/s · HOHMANN Δv = ${lagrange.hohmannTotalDeltaVKmS.toFixed(2)} km/s`,
          24,
          stripTop + 23
        );
      } else if (mode === 'cosmos-hawking') {
        // cosmos-hawking: Left = Hawking Virtual Pairs at Horizon | Right = Expanding Comoving Spacetime Grid
        const splitX = w * 0.46;

        // Divider line
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.beginPath();
        ctx.moveTo(splitX, 34);
        ctx.lineTo(splitX, h - 72);
        ctx.stroke();

        // LEFT: Black Hole Horizon Hawking Pair Creation
        const bhX = splitX * 0.45;
        const bhR = 32;
        drawAdditiveGlowDot(ctx, bhX, cy, bhR + 24, quantumBhSolarMass < 0.5 ? '255, 0, 85' : '0, 229, 255', 0.55);
        ctx.fillStyle = '#000000';
        ctx.strokeStyle = '#FF0055';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bhX, cy, bhR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Virtual Pair splitting loops around horizon rim
        const pairPhase = (t * 0.9) % 1;
        for (let p = 0; p < 3; p++) {
          const ang = -0.6 + p * 0.65;
          const rimX = bhX + Math.cos(ang) * (bhR + 5);
          const rimY = cy + Math.sin(ang) * (bhR + 5);
          const escX = rimX + Math.cos(ang) * pairPhase * 68;
          const escY = rimY + Math.sin(ang) * pairPhase * 68;
          const inX = rimX - Math.cos(ang) * pairPhase * 22;
          const inY = rimY - Math.sin(ang) * pairPhase * 22;
          drawAdditiveGlowDot(ctx, escX, escY, 9, '0, 229, 255', 1 - pairPhase * 0.4);
          drawAdditiveGlowDot(ctx, inX, inY, 7, '255, 0, 85', 1 - pairPhase);
        }
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('HAWKING VIRTUAL PAIRS', bhX, 46);

        // RIGHT: Expanding Friedmann Comoving Grid + Redshifted Photon Wave
        const rxCenter = splitX + (w - splitX) * 0.5;
        const cellSpacing = 18 + scaleFactorA * 22;
        ctx.strokeStyle = 'rgba(0, 255, 102, 0.25)';
        ctx.lineWidth = 1;
        for (let gx = -2; gx <= 2; gx++) {
          const xLine = rxCenter + gx * cellSpacing;
          if (xLine > splitX + 12 && xLine < w - 18) {
            ctx.beginPath();
            ctx.moveTo(xLine, 58);
            ctx.lineTo(xLine, h - 78);
            ctx.stroke();
          }
        }
        for (let gy = -2; gy <= 2; gy++) {
          const yLine = cy + gy * (cellSpacing * 0.72);
          if (yLine > 52 && yLine < h - 76) {
            ctx.beginPath();
            ctx.moveTo(splitX + 20, yLine);
            ctx.lineTo(w - 22, yLine);
            ctx.stroke();
          }
        }

        // Photon wave stretched by scaleFactorA
        const wavePts: { x: number; y: number }[] = [];
        const wavelengthFactor = Math.max(0.05, 0.22 / scaleFactorA);
        const waveHex = scaleFactorA < 0.7 ? '#38BDF8' : scaleFactorA < 1.1 ? '#00FF66' : '#FF0055';
        for (let wx = splitX + 26; wx <= w - 26; wx += 3) {
          wavePts.push({
            x: wx,
            y: cy + Math.sin((wx - t * 90) * wavelengthFactor) * 14,
          });
        }
        drawPhosphorCurve(ctx, wavePts, waveHex, 2.2, 0.95);
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`COSMIC SCALE a=${scaleFactorA.toFixed(2)} (z=${expansion.redshiftZ.toFixed(2)})`, rxCenter, 46);

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = 'rgba(255, 0, 85, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = '#00E5FF';
        ctx.textAlign = 'left';
        ctx.fillText(
          `T_Hawking = ${hawkingBh.hawkingTempK.toExponential(2)} K · PHOTON λ STRETCH = ${expansion.wavelengthStretchRatio.toFixed(2)}× · ${expansion.eraLabel.toUpperCase()}`,
          24,
          stripTop + 23
        );
      } else if (mode === 'gw-merger') {
        // Binary Merger Orbital Inspiral + Stretching Quadrupole Lattice + Spiral Wakes
        const sepPx = Math.max(16, Math.min(72, (gwSepKm / 1200) * 72));
        const orbSpeed = 1.4 + (1200 / Math.max(220, gwSepKm)) * 1.8;
        const orbAng = t * orbSpeed;

        // Live Quadrupole Strain Grid Distorting Across Spacetime!
        const strainX = 1 + 0.055 * Math.cos(orbAng * 2);
        const strainY = 1 - 0.055 * Math.cos(orbAng * 2);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.14)';
        ctx.lineWidth = 1;
        for (let gx = -5; gx <= 5; gx++) {
          const xLine = cx + gx * 36 * strainX;
          ctx.beginPath();
          ctx.moveTo(xLine, 34);
          ctx.lineTo(xLine, h - 72);
          ctx.stroke();
        }
        for (let gy = -3; gy <= 3; gy++) {
          const yLine = cy + gy * 28 * strainY;
          ctx.beginPath();
          ctx.moveTo(24, yLine);
          ctx.lineTo(w - 24, yLine);
          ctx.stroke();
        }

        // Expanding Quadrupole Gravitational Wave Ripples
        for (let rIdx = 0; rIdx < 7; rIdx++) {
          const waveProg = ((t * 0.72 + rIdx / 7) % 1);
          const baseR = 24 + waveProg * 165;
          const alpha = (1 - waveProg) * 0.6;
          const ripplePts: { x: number; y: number }[] = [];
          for (let aIdx = 0; aIdx <= 48; aIdx++) {
            const a = (aIdx / 48) * Math.PI * 2;
            const distort = 1 + 0.08 * Math.cos(2 * (a - orbAng + waveProg * 4));
            ripplePts.push({
              x: cx + Math.cos(a) * baseR * distort,
              y: cy + Math.sin(a) * baseR * 0.68 * distort,
            });
          }
          drawPhosphorCurve(ctx, ripplePts, gw.isMerging ? '#FF0055' : '#00E5FF', 1.4, alpha);
        }

        // Inspiraling Archimedean Trailing Wakes behind Black Hole 1 & 2
        for (const sgn of [-1, 1]) {
          const wake = Array.from({ length: 20 }, (_, i) => {
            const backA = orbAng - i * 0.22;
            const r = sepPx + i * 1.4;
            return {
              x: cx + sgn * Math.cos(backA) * r,
              y: cy + sgn * Math.sin(backA) * r * 0.68,
            };
          });
          drawPhosphorCurve(ctx, wake, sgn === 1 ? '#00E5FF' : '#FF0055', 1.5, 0.48);
        }

        // Orbiting Compact Binaries (BH/BH or NS/NS)
        const b1x = cx + Math.cos(orbAng) * sepPx;
        const b1y = cy + Math.sin(orbAng) * sepPx * 0.68;
        const b2x = cx - Math.cos(orbAng) * sepPx;
        const b2y = cy - Math.sin(orbAng) * sepPx * 0.68;

        drawAdditiveGlowDot(ctx, b1x, b1y, 16 + pulse * 6, '0, 229, 255', 0.9);
        drawAdditiveGlowDot(ctx, b2x, b2y, 14 + pulse * 6, '255, 0, 85', 0.9);
        ctx.fillStyle = '#000000';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(b1x, b1y, 7 + Math.min(6, gwMass1Solar / 12), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(b2x, b2y, 6 + Math.min(5, gwMass2Solar / 12), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Bottom LIGO Chirp Oscillogram (Separated header)
        const oscTop = h - 66;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, oscTop, w - 32, 50);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(16, oscTop, w - 32, 50);
        ctx.beginPath();
        ctx.moveTo(16, oscTop + 16);
        ctx.lineTo(w - 16, oscTop + 16);
        ctx.stroke();

        ctx.fillStyle = gw.isMerging ? '#FF0055' : '#00E5FF';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `LIGO STRAIN CHIRP h(t) · M_chirp=${gw.chirpMassSolar.toFixed(1)} M☉ · f_GW=${gw.frequencyHz.toFixed(1)} Hz · h≈${gw.strainAt100Mpc.toExponential(1)}`,
          24,
          oscTop + 11
        );

        const chirpPts: { x: number; y: number }[] = [];
        for (let i = 0; i <= 90; i++) {
          const u = i / 90;
          const env = u < 0.78 ? 0.25 + Math.pow(u / 0.78, 2.2) * 0.75 : Math.exp(-(u - 0.78) * 14);
          const chirpFreq = 12 + u * (gw.isMerging ? 55 : 28);
          chirpPts.push({
            x: 20 + u * (w - 40),
            y: oscTop + 33 + Math.sin(u * chirpFreq - t * 9) * 11 * env,
          });
        }
        drawPhosphorCurve(ctx, chirpPts, gw.isMerging ? '#FF0055' : '#00E5FF', 1.6, 0.95);
      } else if (mode === 'pulsar-stars') {
        // Rotating Magnetized Millisecond Pulsar OR TOV Black Hole Collapse
        const spinAng = t * Math.min(8.5, 0.8 + pulsarSpinHz / 75);
        const tilt = Math.sin(spinAng) * 0.85;
        const beamAng = spinAng * 0.55;

        if (pulsar.collapsesToBlackHole) {
          drawAdditiveGlowDot(ctx, cx, cy, 42 + pulse * 14, '239, 68, 68', 0.85);
          ctx.fillStyle = '#000000';
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(cx, cy, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          // Dipole Magnetic Field Loops
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
          ctx.lineWidth = 1.2;
          for (const side of [-1, 1]) {
            for (const rad of [42, 64]) {
              ctx.beginPath();
              ctx.ellipse(
                cx + Math.cos(beamAng + Math.PI / 2) * side * (rad * 0.45),
                cy + Math.sin(beamAng + Math.PI / 2) * side * (rad * 0.45),
                rad * 0.6,
                rad * 0.42,
                beamAng,
                0,
                Math.PI * 2
              );
              ctx.stroke();
            }
          }

          // Twin Volumetric Synchrotron Lighthouse Jets + Searchlight Cones + Radio Dish Pulse!
          for (const dir of [-1, 1]) {
            const jetPts = Array.from({ length: 18 }, (_, i) => {
              const dist = 16 + i * 7.5;
              const wobble = Math.sin(t * 10 + i * 0.7) * 2.2;
              return {
                x: cx + Math.cos(beamAng) * dir * dist + Math.sin(beamAng) * wobble,
                y: cy + Math.sin(beamAng) * dir * dist - Math.cos(beamAng) * wobble,
              };
            });
            drawPhosphorCurve(ctx, jetPts, dir === 1 ? '#00E5FF' : '#C084FC', 2.4, 0.95);
            const tip = jetPts[jetPts.length - 1];
            drawAdditiveGlowDot(ctx, tip.x, tip.y, 14 + Math.abs(tilt) * 8, '0, 229, 255', 0.85);
          }

          // Earth Radio Dish Detector flashing in sync whenever lighthouse beam sweeps across!
          const beamHit = Math.abs(Math.sin(beamAng)) < 0.28;
          const dishX = w - 58;
          drawAdditiveGlowDot(ctx, dishX, cy, beamHit ? 22 : 8, beamHit ? '0, 255, 102' : '56, 189, 248', beamHit ? 0.95 : 0.45);
          ctx.strokeStyle = beamHit ? '#00FF66' : '#64748B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(dishX + 8, cy, 18, Math.PI * 0.65, Math.PI * 1.35);
          ctx.stroke();
          ctx.fillStyle = beamHit ? '#00FF66' : '#94A3B8';
          ctx.font = '600 8.5px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(beamHit ? 'PULSE RX!' : 'EARTH DISH', dishX, cy + 28);

          // Super-dense Neutron Star Core
          drawAdditiveGlowDot(ctx, cx, cy, 28, '56, 189, 248', 0.95);
          ctx.fillStyle = '#E0F2FE';
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(10, pulsarRadiusKm * 1.15), 0, Math.PI * 2);
          ctx.fill();
        }

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = pulsar.collapsesToBlackHole ? 'rgba(239, 68, 68, 0.5)' : 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = pulsar.collapsesToBlackHole ? '#EF4444' : '#00E5FF';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          pulsar.collapsesToBlackHole
            ? `TOV MASS LIMIT EXCEEDED (${pulsarMassSolar.toFixed(2)} > 2.17 M☉) -> COLLAPSES INTO BLACK HOLE!`
            : `v_escape = ${(pulsar.escapeFractionC * 100).toFixed(1)}% c (${Math.round(pulsar.escapeSpeedKmS).toLocaleString()} km/s) · 1 TEASPOON = ${(pulsar.teaspoonMetricTons / 1e9).toFixed(2)} BILLION TONS`,
          24,
          stripTop + 23
        );
      } else if (mode === 'supernova') {
        const cx = w * 0.5;
        const cy = h * 0.45;
        const burst = ((t * 0.28) % 1);

        if (!supernova.triggersCoreCollapse) {
          // Gentle Red Giant shedding Emerald/Cyan Planetary Nebula around White Dwarf
          const shellR = 38 + burst * 110;
          drawAdditiveGlowDot(ctx, cx, cy, shellR, '56, 189, 248', 0.35 * (1 - burst * 0.5));
          ctx.strokeStyle = 'rgba(0, 255, 102, 0.5)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx, cy, shellR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          drawAdditiveGlowDot(ctx, cx, cy, 18, '224, 242, 254', 0.95);
          ctx.beginPath();
          ctx.arc(cx, cy, 8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Onion-shell pre-collapse phase (burst < 0.25) -> Violent Shockwave + Crab Nebula Filaments
          if (burst < 0.25) {
            const shellColors = ['#38BDF8', '#00FF66', '#FBBF24', '#F97316', '#EF4444'];
            for (let s = 4; s >= 0; s--) {
              ctx.fillStyle = shellColors[s];
              ctx.beginPath();
              ctx.arc(cx, cy, 18 + s * 13 * (1 - burst * 2.2), 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = '#94A3B8';
            ctx.font = '600 9px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('IRON CORE REACHING 1.44 M☉ CHANDRASEKHAR LIMIT...', cx, cy - 82);
          } else {
            const shockP = (burst - 0.25) / 0.75;
            const shockR = 14 + shockP * 145;
            const isBh = supernova.remnantType === 'STELLAR BLACK HOLE';
            drawAdditiveGlowDot(ctx, cx, cy, shockR * 1.15, isBh ? '168, 85, 247' : '56, 189, 248', 0.55 * (1 - shockP * 0.4));

            // Expanding Supernova Nebula Filaments + Turbulent Multi-Element Knots & Pulsar Jet!
            for (let f = 0; f < 16; f++) {
              const ang = (f * Math.PI) / 8 + Math.sin(t + f) * 0.08;
              ctx.strokeStyle = f % 2 === 0 ? 'rgba(0, 229, 255, 0.72)' : 'rgba(251, 146, 60, 0.68)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(cx + Math.cos(ang) * (shockR * 0.45), cy + Math.sin(ang) * (shockR * 0.45));
              ctx.lineTo(cx + Math.cos(ang) * shockR, cy + Math.sin(ang) * shockR);
              ctx.stroke();
              drawAdditiveGlowDot(
                ctx,
                cx + Math.cos(ang) * (shockR * 0.88),
                cy + Math.sin(ang) * (shockR * 0.88),
                6,
                f % 3 === 0 ? '251, 146, 60' : f % 3 === 1 ? '0, 229, 255' : '192, 132, 252',
                0.78 * (1 - shockP * 0.5)
              );
            }

            if (isBh) {
              ctx.fillStyle = '#000';
              ctx.strokeStyle = '#A855F7';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(cx, cy, 14, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            } else {
              // Sweeping Newborn Crab Pulsar Beams!
              const beamA = t * 5.2;
              for (const sgn of [-1, 1]) {
                ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + Math.cos(beamA) * sgn * 88, cy + Math.sin(beamA) * sgn * 88);
                ctx.stroke();
              }
              ctx.lineWidth = 1.5;
              drawAdditiveGlowDot(ctx, cx, cy, 16, '0, 229, 255', 0.98);
              ctx.fillStyle = '#FFFFFF';
              ctx.beginPath();
              ctx.arc(cx, cy, 7, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.45)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = '#FBBF24';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `STAR ${starMassSolar.toFixed(1)} M☉ -> REMNANT: ${supernova.remnantType} (${supernova.remnantMassSolar.toFixed(2)} M☉) · BLAST ${Math.round(supernova.shockSpeedKmS).toLocaleString()} km/s`,
          24,
          stripTop + 23
        );
      } else if (mode === 'spaghettification') {
        const bhX = w * 0.25;
        const cy = h * 0.46;
        const bhR = 34;

        // Horizon + Roche / Tensile Disruption Boundary Ring
        const rochePx = tidal.spaghettifiesOutsideHorizon ? 148 : 26;
        ctx.strokeStyle = tidal.spaghettifiesOutsideHorizon ? '#EF4444' : '#38BDF8';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(bhX, cy, rochePx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = tidal.spaghettifiesOutsideHorizon ? '#EF4444' : '#38BDF8';
        ctx.font = '600 8.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(tidal.spaghettifiesOutsideHorizon ? 'TIDAL TEAR LIMIT (OUTSIDE HORIZON!)' : 'SMBH: CROSSES HORIZON INTACT', bhX + 22, cy - rochePx + 14);

        drawAdditiveGlowDot(ctx, bhX, cy, 62, '168, 85, 247', 0.6);
        ctx.fillStyle = '#000';
        ctx.strokeStyle = '#FF0055';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(bhX, cy, bhR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Infaling object (Astronaut / Probe / Star) stretching longitudinally into spaghetti filaments
        const distNorm = Math.min(1, Math.max(0.05, tidalDistKm / 5000));
        const objX = bhX + bhR + 24 + distNorm * (w - bhX - 150);
        const stretchFactor = tidal.disruptionActive ? 4.8 : Math.min(3.5, 1 + Math.log10(Math.max(1, tidal.tidalGradientG)) * 0.75);
        const baseColor = tidalObj === 'star' ? '251, 191, 36' : tidalObj === 'probe' ? '0, 229, 255' : '248, 113, 113';

        if (tidal.disruptionActive) {
          // Luminous tidal stream spiraling into black hole
          for (let k = 0; k < 28; k++) {
            const u = k / 27;
            const sx = objX - u * (objX - bhX - bhR);
            const sy = cy + Math.sin(u * 4 + t * 4) * (12 * (1 - u));
            drawAdditiveGlowDot(ctx, sx, sy, 6 + (1 - u) * 5, baseColor, 0.85);
          }
        }
        ctx.save();
        ctx.translate(objX, cy);
        ctx.scale(stretchFactor, 1 / Math.sqrt(stretchFactor));
        drawAdditiveGlowDot(ctx, 0, 0, 22, baseColor, 0.9);
        ctx.fillStyle = tidalObj === 'star' ? '#FBBF24' : '#E2E8F0';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = tidal.disruptionActive ? 'rgba(239, 68, 68, 0.55)' : 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = tidal.disruptionActive ? '#EF4444' : '#00E5FF';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `${tidal.regime} · TIDAL GRADIENT = ${tidal.tidalGradientG > 1000 ? tidal.tidalGradientG.toExponential(1) : tidal.tidalGradientG.toFixed(1)} g · ROCHE = ${Math.round(tidal.rocheLimitKm).toLocaleString()} km`,
          24,
          stripTop + 23
        );
      } else if (mode === 'exoplanets') {
        const cx = w * 0.36;
        const cy = h * 0.42;
        const starR = 26 * Math.min(1.5, Math.pow(exoStarSolar, 0.5));
        const starRgb = exoStarSolar < 0.6 ? '248, 113, 113' : exoStarSolar > 1.3 ? '147, 197, 253' : '251, 191, 36';

        // Habitable Goldilocks Ring
        const hzInnerPx = 56 * Math.sqrt(exoplanet.habitableInnerAu);
        const hzOuterPx = 66 * Math.sqrt(exoplanet.habitableOuterAu);
        ctx.strokeStyle = 'rgba(0, 255, 102, 0.25)';
        ctx.lineWidth = Math.max(8, hzOuterPx - hzInnerPx);
        ctx.beginPath();
        ctx.arc(cx, cy, (hzInnerPx + hzOuterPx) * 0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1.5;

        const orbitPx = Math.min(145, Math.max(36, exoplanet.semiMajorAxisAu * 60));
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, orbitPx, orbitPx * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Wobble Star around barycenter with realistic Limb Darkening
        const orbAng = t * 1.1;
        const wobX = cx - Math.cos(orbAng) * 3;
        drawAdditiveGlowDot(ctx, wobX, cy, starR * 1.85, starRgb, 0.9);
        const limbGrad = ctx.createRadialGradient(wobX - starR * 0.2, cy - starR * 0.2, 2, wobX, cy, starR);
        limbGrad.addColorStop(0, '#FFFFFF');
        limbGrad.addColorStop(0.55, exoStarSolar < 0.6 ? '#FCA5A5' : '#FEF08A');
        limbGrad.addColorStop(1, exoStarSolar < 0.6 ? '#991B1B' : '#B45309');
        ctx.fillStyle = limbGrad;
        ctx.beginPath();
        ctx.arc(wobX, cy, starR, 0, Math.PI * 2);
        ctx.fill();

        const px = cx + Math.cos(orbAng) * orbitPx;
        const py = cy + Math.sin(orbAng) * orbitPx * 0.28;
        const planetR = Math.max(3.5, Math.min(13, 2.5 + exoPlanetRe * 0.75));
        const transitingNow = Math.sin(orbAng) > 0 && Math.abs(px - wobX) < starR + planetR;
        if (Math.sin(orbAng) >= 0) {
          ctx.fillStyle = exoplanet.habitabilityZone.includes('GOLDILOCKS') ? '#38BDF8' : '#94A3B8';
          ctx.beginPath();
          ctx.arc(px, py, planetR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Right Panel: Live Photometric Transit Light Curve + Moving Scan Head + JWST Biosignatures
        const lcX = w * 0.66;
        const lcW = w * 0.3;
        const lcPts: { x: number; y: number }[] = [];
        for (let i = 0; i <= 40; i++) {
          const u = i / 40;
          const phase = (u - 0.5) * 2;
          const inDip = Math.abs(phase) < 0.22;
          const dipFrac = inDip ? Math.cos((phase / 0.22) * Math.PI * 0.5) : 0;
          const dipPx = Math.min(55, 8 + dipFrac * exoplanet.transitDepthPct * 26);
          lcPts.push({ x: lcX + u * lcW, y: 86 + dipPx });
        }
        drawPhosphorCurve(ctx, lcPts, '#00E5FF', 2.2);
        const scanU = (((orbAng % (Math.PI * 2)) / (Math.PI * 2)) + 1) % 1;
        const scanIdx = Math.min(lcPts.length - 1, Math.floor(scanU * (lcPts.length - 1)));
        drawAdditiveGlowDot(ctx, lcPts[scanIdx].x, lcPts[scanIdx].y, 7, '255, 230, 0', 0.95);

        ctx.fillStyle = '#94A3B8';
        ctx.font = '600 8.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('TRANSIT LIGHT CURVE (ΔF)', lcX, 66);
        ctx.fillStyle = transitingNow ? '#FFE600' : '#00FF66';
        ctx.fillText(transitingNow ? '● TRANSIT DIP LIVE!' : 'OUT OF TRANSIT (100% FLUX)', lcX, 162);

        // JWST Infrared Absorption Bars (H2O / CO2 / CH4)
        const hzActive = exoplanet.habitabilityZone.includes('GOLDILOCKS');
        ctx.fillStyle = '#94A3B8';
        ctx.fillText('JWST IR BIOSIGNATURE SPECTRUM:', lcX, 186);
        ['H2O', 'CO2', 'CH4', 'O3'].forEach((mol, mIdx) => {
          const mx = lcX + mIdx * 44;
          const barH = hzActive ? 14 + (mIdx % 2) * 8 + Math.sin(t * 2 + mIdx) * 3 : 6;
          ctx.fillStyle = hzActive ? '#00FF66' : '#475569';
          ctx.fillRect(mx, 212 - barH, 24, barH);
          ctx.fillStyle = '#CBD5E1';
          ctx.fillText(mol, mx + 2, 224);
        });

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = 'rgba(0, 255, 102, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = '#00FF66';
        ctx.font = '600 9.5px monospace';
        ctx.fillText(
          `${exoplanet.habitabilityZone} · T_eq=${Math.round(exoplanet.equilibriumTempK)} K · DIP=${exoplanet.transitDepthPpm.toFixed(0)} ppm`,
          24,
          stripTop + 23
        );
      } else if (mode === 'alcubierre') {
        const cx = w * 0.5;
        const cy = h * 0.45;
        const shipLen = 42;

        // Flowing Spacetime Grid compressed ahead (+x) & expanded behind (-x)
        for (let gx = 0; gx < 22; gx++) {
          const rawX = (((gx / 22) - ((t * 0.16 * Math.min(4, warpFactorC * 0.25)) % 1)) + 1) % 1;
          const x = 24 + rawX * (w - 48);
          const dx = (x - cx) / 75;
          const warpCompress = Math.exp(-dx * dx) * 14 * (dx > 0 ? -1 : 1);
          const pts: { x: number; y: number }[] = [];
          for (let iy = 0; iy <= 14; iy++) {
            const y = 38 + (iy / 14) * (h - 110);
            const dy = (y - cy) / 70;
            const pinch = Math.exp(-(dx * dx + dy * dy)) * 18;
            pts.push({ x: x + warpCompress + (dx > 0 ? -pinch : pinch) * 0.4, y });
          }
          drawPhosphorCurve(ctx, pts, 'rgba(56, 189, 248, 0.42)', 1.1, 0.6);
        }

        // Negative-Energy Warp Torus Ring surrounding flat local ship bubble
        drawAdditiveGlowDot(ctx, cx, cy, 86, '168, 85, 247', 0.45);
        ctx.strokeStyle = '#A855F7';
        ctx.lineWidth = Math.max(2, Math.min(7, 14 / Math.max(1, warpSigmaM)));
        ctx.beginPath();
        ctx.ellipse(cx, cy, 78, 52, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        drawCanvasTag(ctx, cx + 88, cy - 12, 'CONTRACT (-)', '#00E5FF', 'left');
        drawCanvasTag(ctx, cx - 88, cy - 12, 'EXPAND (+)', '#FF0055', 'right');

        // Starship sitting inside flat center (zero local G-force!)
        ctx.fillStyle = '#E2E8F0';
        ctx.beginPath();
        ctx.moveTo(cx + shipLen * 0.65, cy);
        ctx.lineTo(cx - shipLen * 0.45, cy - 14);
        ctx.lineTo(cx - shipLen * 0.25, cy);
        ctx.lineTo(cx - shipLen * 0.45, cy + 14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#00E5FF';
        ctx.font = '600 8.5px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('LOCAL FLAT BUBBLE (dτ/dt = 1.000)', cx, cy - 64);

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.45)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = '#C084FC';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `WARP ${warpFactorC.toFixed(1)}c · PROXIMA CENTAURI = ${Math.round(warp.proximaCentauriDays)} DAYS · |ρ_exotic| = ${warp.negativeEnergyDensityJm3.toExponential(1)} J/m³`,
          24,
          stripTop + 23
        );
      } else if (mode === 'space-weather') {
        const sunX = 54;
        const earthX = w * 0.72;
        const cy = h * 0.45;

        // Flaring Sun on Left + CME Plasma Wave Fronts
        drawAdditiveGlowDot(ctx, sunX, cy, 46, '251, 146, 60', 0.95);
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(sunX, cy, 24, 0, Math.PI * 2);
        ctx.fill();

        const mpDistPx = 42 + spaceWeather.magnetopauseEarthRadii * 11;
        for (let p = 0; p < 24; p++) {
          const frac = ((t * (0.45 + cmeSpeedKmS / 2500) + p * 0.13) % 1);
          const px = sunX + 26 + frac * (earthX - mpDistPx - sunX - 18);
          const py = cy + Math.sin(p * 1.9 + t * 2) * (18 + frac * 72);
          drawAdditiveGlowDot(ctx, px, py, 6, spaceWeather.geoSatExposed ? '239, 68, 68' : '251, 191, 36', 0.75);
        }

        // Bow Shock & Compressed Magnetopause Parabolic Arc
        ctx.strokeStyle = spaceWeather.geoSatExposed ? '#EF4444' : '#00E5FF';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(earthX + mpDistPx * 0.35, cy, mpDistPx * 1.25, Math.PI * 0.65, Math.PI * 1.35);
        ctx.stroke();
        ctx.lineWidth = 1.5;

        // Dipolar Field Loops & Shimmering Polar Aurora Curtains
        for (const sign of [-1, 1]) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.beginPath();
          ctx.ellipse(earthX, cy + sign * 24, 28, 18, 0, 0, Math.PI * 2);
          ctx.stroke();
          drawAdditiveGlowDot(ctx, earthX, cy + sign * 20, 14 + spaceWeather.kpIndex * 1.4, '0, 255, 102', 0.85);
        }

        // Earth Core
        ctx.fillStyle = '#0284C7';
        ctx.beginPath();
        ctx.arc(earthX, cy, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38BDF8';
        ctx.stroke();

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = spaceWeather.geoSatExposed ? 'rgba(239, 68, 68, 0.55)' : 'rgba(0, 255, 102, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = spaceWeather.geoSatExposed ? '#EF4444' : '#00FF66';
        ctx.font = '600 9.5px monospace';
        ctx.fillText(
          `${spaceWeather.stormScale} · Kp=${spaceWeather.kpIndex.toFixed(1)} · MAGNETOPAUSE=${spaceWeather.magnetopauseEarthRadii.toFixed(1)} R_E · AURORA=${Math.round(spaceWeather.auroraLatitudeDeg)}° LAT`,
          24,
          stripTop + 23
        );
      } else if (mode === 'kessler') {
        const cx = w * 0.5;
        const cy = h * 0.45;
        const earthR = 44;

        drawAdditiveGlowDot(ctx, cx, cy, 62, '56, 189, 248', 0.45);
        ctx.fillStyle = '#0369A1';
        ctx.beginPath();
        ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38BDF8';
        ctx.stroke();

        const shellR = earthR + 22 + Math.min(82, (kesslerAltKm / 2000) * 58);
        ctx.strokeStyle = kessler.kesslerRunaway ? 'rgba(239, 68, 68, 0.45)' : 'rgba(0, 255, 102, 0.35)';
        ctx.beginPath();
        ctx.arc(cx, cy, shellR, 0, Math.PI * 2);
        ctx.stroke();

        const visSats = Math.min(48, Math.max(8, Math.round(kesslerSats / 650)));
        for (let i = 0; i < visSats; i++) {
          const ang = (i / visSats) * Math.PI * 2 + t * (0.65 + (i % 3) * 0.14);
          const sx = cx + Math.cos(ang) * shellR;
          const sy = cy + Math.sin(ang) * (shellR * 0.62);
          ctx.fillStyle = '#00FF66';
          ctx.fillRect(sx - 2, sy - 2, 4, 4);
        }

        const fragCount = kessler.kesslerRunaway ? 46 : 10;
        for (let f = 0; f < fragCount; f++) {
          const ang = (f / fragCount) * Math.PI * 2 - t * (0.95 + (f % 4) * 0.15);
          const rJit = shellR + Math.sin(f * 3.1 + t) * (kessler.kesslerRunaway ? 24 : 8);
          const fx = cx + Math.cos(ang) * rJit;
          const fy = cy + Math.sin(ang) * (rJit * 0.62);
          drawAdditiveGlowDot(ctx, fx, fy, kessler.kesslerRunaway ? 6 : 4, '239, 68, 68', 0.85);
          if (kessler.kesslerRunaway && f % 9 === 0 && Math.sin(t * 7 + f) > 0.72) {
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(fx, fy, 9, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = kessler.kesslerRunaway ? 'rgba(239, 68, 68, 0.55)' : 'rgba(0, 255, 102, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = kessler.kesslerRunaway ? '#EF4444' : '#00FF66';
        ctx.font = '600 9.5px monospace';
        ctx.fillText(
          `${kessler.kesslerRunaway ? 'KESSLER RUNAWAY' : 'STABLE SHELL'} · R₀=${kessler.reproductionNumberR0.toFixed(2)} · 20-YR FRAGS=${kessler.projectedFragmentsYear20.toLocaleString()} · IMPACT=${kessler.meanCollisionVelocityKmS.toFixed(1)} km/s`,
          24,
          stripTop + 23
        );
      }

      // Top Left Telemetry Badge
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`PARTON × GENERAL RELATIVITY ENGINE // ${mode.toUpperCase()}`, 18, 22);
    };

    render();
    return () => {
      cancelAnimationFrame(raf);
      cleanupVis();
    };
  }, [
    mode,
    isPlaying,
    impactParamRs,
    lensMassSolar,
    showNewtonComparison,
    lensing,
    bhMassSolar,
    observerRadiusRs,
    bh,
    throatRadiusKm,
    exoticEnergyPct,
    bridgeSepLy,
    wormhole,
    scaleFactorA,
    quantumBhSolarMass,
    expansion,
    hawkingBh,
    gwMass1Solar,
    gwMass2Solar,
    gwSepKm,
    gw,
    pulsarMassSolar,
    pulsarRadiusKm,
    pulsarSpinHz,
    pulsar,
    kerrMassSolar,
    kerrSpinAStar,
    kerr,
    startOrbitKm,
    targetOrbitKm,
    lagrange,
    starMassSolar,
    supernova,
    tidalBhSolar,
    tidalDistKm,
    tidalObj,
    tidal,
    exoStarSolar,
    exoPlanetRe,
    exoPeriodDays,
    exoplanet,
    warpFactorC,
    warpSigmaM,
    warp,
    cmeSpeedKmS,
    cmeDensityCm3,
    bzSouthNt,
    spaceWeather,
    kesslerAltKm,
    kesslerSats,
    kesslerDeorbitYrs,
    kessler,
    reduceMotion,
  ]);

  const showNativeCanvas =
    mode === 'lensing' ||
    mode === 'black-hole' ||
    mode === 'kerr-bh' ||
    mode === 'wormhole' ||
    mode === 'lagrange-orbits' ||
    mode === 'supernova' ||
    mode === 'spaghettification' ||
    mode === 'exoplanets' ||
    mode === 'alcubierre' ||
    mode === 'space-weather' ||
    mode === 'kessler' ||
    mode === 'gw-merger' ||
    mode === 'pulsar-stars' ||
    mode === 'cosmos-hawking';

  return (
    <div className="space-y-5">
      {/* Mode Selector Bar (Dedicated Deep Space, General Relativity & CERN Cosmos Hub) */}
      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-semibold text-white">
              Deep Space, Solar System &amp; Relativity Hub (18 Integrated Labs)
            </span>
            <span className="px-2 py-0.5 bg-canvas-sub border border-black text-[10px] font-mono text-cern-cyan">
              15 Space/Solar Labs + 3 CERN Cosmos Labs
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/simulations?module=rocket-aero"
              className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised border border-black text-[11px] font-mono text-amber-300 inline-flex items-center gap-1.5"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Open Separate Rockets &amp; Propellant Test Stand →</span>
            </Link>
            <FidelityBadge type="ANALYTIC" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs font-mono">
          {UNIVERSE_MODES.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`p-2.5 border-2 border-black text-left cursor-pointer transition-colors duration-150 flex flex-col gap-1 ${
                  active
                    ? 'bg-cern-cyan text-black font-semibold shadow-[2px_2px_0px_#000]'
                    : 'bg-canvas-sub text-text-secondary hover:text-white hover:bg-canvas-raised'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 text-[10px] opacity-85">
                  <span className="inline-flex items-center gap-1">
                    <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                    <span>{m.subtitle}</span>
                  </span>
                  {m.group !== 'cern-space' && !active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cern-cyan" />
                  )}
                </div>
                <span className="text-[11px] leading-tight">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Simulator OR Embedded Aerospace / CERN Space Sub-Labs */}
      {showNativeCanvas ? (
      <div className="space-y-5">
      <Eli5Card
        betContextId="universe-laws"
        title={
          mode === 'lensing'
            ? 'ELI5: Why Gravity Bends Light (Even Though Photons Have Zero Mass!)'
            : mode === 'black-hole'
            ? 'ELI5: Black Holes, Doppler Accretion & Slow-Motion Clocks'
            : mode === 'kerr-bh'
            ? 'ELI5: Spinning Black Holes Twisting Space Itself (Frame-Dragging!)'
            : mode === 'wormhole'
            ? 'ELI5: Wormholes & Why Exotic Negative Energy Stops Collapse'
            : mode === 'lagrange-orbits'
            ? 'ELI5: Lagrange Points (Cosmic Parking Spots) & Orbital Hohmann Transfers'
            : mode === 'supernova'
            ? 'ELI5: Stellar Fusion Onion Shells & Supernova Explosions'
            : mode === 'spaghettification'
            ? 'ELI5: Tidal Spaghettification (Stretched Like Noodle Dough!)'
            : mode === 'exoplanets'
            ? 'ELI5: Hunting Exoplanets by Tiny Starlight Shadows (Transits!)'
            : mode === 'alcubierre'
            ? 'ELI5: Alcubierre Warp Bubble (Shrinking Space Ahead, Stretching Behind)'
            : mode === 'space-weather'
            ? 'ELI5: Solar Storms (CMEs) & Earth’s Invisible Magnetic Shield'
            : mode === 'kessler'
            ? 'ELI5: Kessler Syndrome (The Cosmic Space-Junk Domino Chain)'
            : mode === 'gw-merger'
            ? 'ELI5: LIGO Gravitational Waves (Ripples in Spacetime Itself!)'
            : mode === 'pulsar-stars'
            ? 'ELI5: Neutron Stars (1 Teaspoon = 2 Billion Tons!) & Cosmic Lighthouses'
            : 'ELI5: Hawking Radiation & Expanding Space Stretching Light'
        }
        analogy={
          mode === 'lensing'
            ? 'Put a heavy brass pot or bowling ball on a stretched trampoline and roll a marble nearby: even though the marble wants to go straight, the curved sheet steers it! Massless light obeys the same rule in curved 4D spacetime—bending 2× Newton’s prediction!'
            : mode === 'black-hole'
            ? 'Imagine swimming up a river waterfall where water speeds up past your top swimming speed: past the Event Horizon, even light cannot swim back out, hot gas glows blue rushing toward you and orange rushing away, and wristwatches slow down!'
            : mode === 'kerr-bh'
            ? 'Stir honey with a spinning marble: the honey right around the marble gets dragged around too! Almost every real black hole spins rapidly, twisting spacetime inside its Ergosphere so nothing can stand still—letting rockets steal up to 29% of the black hole’s mass energy!'
            : mode === 'wormhole'
            ? 'Draw two dots at opposite ends of a sheet of paper: normally you walk all the way across. Fold the paper and poke a short pencil tunnel between them—you can literally look through the tunnel mouth into another galaxy, needing negative quantum energy so gravity doesn’t slam it shut!'
            : mode === 'lagrange-orbits'
            ? 'Between two giant tugging magnets (Sun and Earth), there are 5 special balance pockets (L1–L5) where a telescope like James Webb can park using almost zero fuel! To jump between orbits efficiently, rockets ride an elliptical Hohmann bridge using just two short engine burns.'
            : mode === 'supernova'
            ? 'Stars burn heavier elements in onion layers just to hold back their own crushing weight. Once a giant star fuses Silicon into Iron (> 1.44 Suns Chandrasekhar limit), Iron cannot make energy—so the core collapses in milliseconds and blasts its outer layers out faster than 10,000 km/s!'
            : mode === 'spaghettification'
            ? 'Gravity pulls harder on your feet than your head if your feet are closer to a black hole! Near a small black hole, that difference stretches an astronaut or whole star into a glowing spaghetti stream OUTSIDE the horizon—whereas a giant galactic black hole lets you cross smoothly intact!'
            : mode === 'exoplanets'
            ? 'We cannot easily see a dim planet next to a blinding star light-years away—but when the planet passes right in front of its star like a tiny moth flying past a stadium floodlight, telescopes measure the tiny 0.01%–1% dip in brightness!'
            : mode === 'alcubierre'
            ? 'Even if a runner cannot sprint faster than light on a treadmill, what if the treadmill carpet itself shrinks in front of you and stretches behind you? Inside the calm flat bubble center, passengers feel ZERO g-force and their clocks tick normally!'
            : mode === 'space-weather'
            ? 'Every so often the Sun hurls billion-ton ionized magnetic plasma clouds (CMEs) at Earth at millions of km/h. Earth’s magnetic dipole catches the blast like a cosmic umbrella—channeling charged particles to the poles to paint neon-green Auroras!'
            : mode === 'kessler'
            ? 'At 28,000 km/h in Low Earth Orbit, even a 1 cm aluminum bolt hits with hand-grenade energy! If dense satellite shells let junk linger too long (R₀ ≥ 1), each crash spawns hundreds more bullets in a runaway orbital chain reaction!'
            : mode === 'gw-merger'
            ? 'Drop two spinning stones closer and closer together on a still lake: the water ripples faster and faster until splash! When two black holes collide, they ripple actual distances across Earth by a fraction of a proton width!'
            : mode === 'pulsar-stars'
            ? 'Crush the entire Sun down to the size of a single city (~22 km across)! Atoms collapse into pure neutrons—one teaspoon weighs ~2 billion tons, and its magnetic jets sweep past Earth hundreds of times per second!'
            : 'Imagine baking raisin bread: as dough expands, every raisin stays put while gaps stretch between all raisins—stretching passing blue light waves into deeper red infrared!'
        }
        keyPoints={[
          mode === 'lensing'
            ? 'Einstein proved gravity bends light twice as strongly as Newton predicted (1.75″ at the Sun during the 1919 eclipse).'
            : mode === 'kerr-bh'
            ? 'Rapid spin (a* → 0.998) shrinks the stable inner orbit from 6 r_g all the way down to 1.24 r_g!'
            : mode === 'lagrange-orbits'
            ? 'Sun–Earth L2 sits 1.50 million km behind Earth—protecting JWST from Sun & Earth heat simultaneously.'
            : mode === 'supernova'
            ? 'Sub-8 M☉ stars shed gentle Planetary Nebulae & White Dwarfs; ≥8 M☉ collapse at 1.44 M☉ Chandrasekhar limit!'
            : mode === 'spaghettification'
            ? 'Tidal force gradient drops steeply with black hole horizon size: supermassive BHs have gentle horizon tides!'
            : mode === 'exoplanets'
            ? 'Transit depth ΔF = (Rp / R*)² measures planet radius; Habitable Zone glows emerald where liquid water survives!'
            : mode === 'alcubierre'
            ? 'Locally v = 0 inside bubble core (no special relativity violation), but walls demand negative Casimir energy density.'
            : mode === 'space-weather'
            ? 'Magnetopause compresses inward under solar ram pressure ρv²—threatening GEO satellites inside 6.6 R_E!'
            : mode === 'kessler'
            ? 'Keeping de-orbit lifetime short (<5 yr at low LEO) keeps R₀ < 1 and prevents self-sustaining debris cascades!'
            : mode === 'gw-merger'
            ? 'LIGO hears binary mergers as rising frequency "chirps" carrying 10⁴⁹ Watts of pure spacetime wave energy.'
            : 'Every parameter below computes live relativistic metrics directly inside @cern-x/sim-core.',
        ]}
        whatToTry="Drag sliders or click Presets below—watch the live spacetime CAD canvas and quantitative chart update instantaneously!"
        citationLabel="Einstein GR (1915), Kerr (1963), Penrose (1969), Lagrange (1772), LIGO GW150914, EHT M87* & Morris-Thorne (1988)"
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Controls, Presets & Live Curve */}
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted block">
              Astrophysical Calibration Presets
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono">
              {mode === 'lensing' && (
                <>
                  <button
                    type="button"
                    onClick={() => { setImpactParamRs(6.5); setLensMassSolar(1); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-white cursor-pointer"
                  >
                    Weak Lens
                  </button>
                  <button
                    type="button"
                    onClick={() => { setImpactParamRs(3.1); setLensMassSolar(15); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer"
                  >
                    Einstein Ring
                  </button>
                  <button
                    type="button"
                    onClick={() => { setImpactParamRs(2.2); setLensMassSolar(30); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer"
                  >
                    Horizon Capture
                  </button>
                </>
              )}
              {mode === 'black-hole' && (
                <>
                  <button
                    type="button"
                    onClick={() => { setBhMassSolar(10); setObserverRadiusRs(1.08); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer"
                  >
                    Near Horizon
                  </button>
                  <button
                    type="button"
                    onClick={() => { setBhMassSolar(4154000); setObserverRadiusRs(2.0); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer"
                  >
                    Sgr A* Milky Way
                  </button>
                  <button
                    type="button"
                    onClick={() => { setBhMassSolar(10); setObserverRadiusRs(6.0); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-emerald-400 cursor-pointer"
                  >
                    Safe Orbit
                  </button>
                </>
              )}
              {mode === 'wormhole' && (
                <>
                  <button
                    type="button"
                    onClick={() => { setExoticEnergyPct(60); setThroatRadiusKm(1.5); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer"
                  >
                    Collapse Neck
                  </button>
                  <button
                    type="button"
                    onClick={() => { setExoticEnergyPct(115); setThroatRadiusKm(2.5); setBridgeSepLy(25000); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer"
                  >
                    Stable Tunnel
                  </button>
                  <button
                    type="button"
                    onClick={() => { setExoticEnergyPct(150); setThroatRadiusKm(5.0); setBridgeSepLy(2500000); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-emerald-400 cursor-pointer"
                  >
                    Andromeda Jump
                  </button>
                </>
              )}
              {mode === 'cosmos-hawking' && (
                <>
                  <button
                    type="button"
                    onClick={() => { setScaleFactorA(0.35); setQuantumBhSolarMass(0.1); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer"
                  >
                    Early Universe
                  </button>
                  <button
                    type="button"
                    onClick={() => { setScaleFactorA(1.0); setQuantumBhSolarMass(1.5); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-emerald-400 cursor-pointer"
                  >
                    Today (a=1)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setScaleFactorA(1.8); setQuantumBhSolarMass(1.5); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer"
                  >
                    Dark Energy Era
                  </button>
                </>
              )}
              {mode === 'gw-merger' && (
                <>
                  <button
                    type="button"
                    onClick={() => { setGwMass1Solar(1.4); setGwMass2Solar(1.4); setGwSepKm(380); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-white cursor-pointer"
                  >
                    Neutron Pair
                  </button>
                  <button
                    type="button"
                    onClick={() => { setGwMass1Solar(36); setGwMass2Solar(29); setGwSepKm(720); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer"
                  >
                    GW150914 BH
                  </button>
                  <button
                    type="button"
                    onClick={() => { setGwMass1Solar(36); setGwMass2Solar(29); setGwSepKm(520); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer"
                  >
                    Merger Chirp!
                  </button>
                </>
              )}
              {mode === 'pulsar-stars' && (
                <>
                  <button
                    type="button"
                    onClick={() => { setPulsarMassSolar(1.4); setPulsarRadiusKm(11.0); setPulsarSpinHz(30); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-white cursor-pointer"
                  >
                    Crab Pulsar
                  </button>
                  <button
                    type="button"
                    onClick={() => { setPulsarMassSolar(1.8); setPulsarRadiusKm(10.5); setPulsarSpinHz(716); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer"
                  >
                    716 Hz Max Spin
                  </button>
                  <button
                    type="button"
                    onClick={() => { setPulsarMassSolar(2.5); setPulsarRadiusKm(10.0); setPulsarSpinHz(180); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer"
                  >
                    TOV Collapse
                  </button>
                </>
              )}
              {mode === 'kerr-bh' && (
                <>
                  <button
                    type="button"
                    onClick={() => { setKerrSpinAStar(0.0); setKerrMassSolar(10); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-white cursor-pointer"
                  >
                    Static Schwarzschild
                  </button>
                  <button
                    type="button"
                    onClick={() => { setKerrSpinAStar(0.90); setKerrMassSolar(6500000000); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer"
                  >
                    M87* EHT (0.90)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setKerrSpinAStar(0.998); setKerrMassSolar(15); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-emerald-400 cursor-pointer"
                  >
                    Extremal (0.998)
                  </button>
                </>
              )}
              {mode === 'lagrange-orbits' && (
                <>
                  <button
                    type="button"
                    onClick={() => { setStartOrbitKm(400); setTargetOrbitKm(35786); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer"
                  >
                    ISS → GEO (35.8k km)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setStartOrbitKm(400); setTargetOrbitKm(20200); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-white cursor-pointer"
                  >
                    ISS → GPS Ring
                  </button>
                  <button
                    type="button"
                    onClick={() => { setStartOrbitKm(250); setTargetOrbitKm(400); triggerPulse(); }}
                    className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-emerald-400 cursor-pointer"
                  >
                    Crew Rendezvous
                  </button>
                </>
              )}
              {mode === 'supernova' && (
                <>
                  <button type="button" onClick={() => { setStarMassSolar(1.0); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-emerald-400 cursor-pointer">Sun (1 M☉ WD)</button>
                  <button type="button" onClick={() => { setStarMassSolar(15.0); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer">Crab SN (15 M☉)</button>
                  <button type="button" onClick={() => { setStarMassSolar(34.0); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-purple-400 cursor-pointer">Hypernova BH (34 M☉)</button>
                </>
              )}
              {mode === 'spaghettification' && (
                <>
                  <button type="button" onClick={() => { setTidalBhSolar(10); setTidalDistKm(900); setTidalObj('astronaut'); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-red-400 cursor-pointer">Astronaut Noodle</button>
                  <button type="button" onClick={() => { setTidalBhSolar(100000); setTidalDistKm(2e5); setTidalObj('star'); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer">Star TDE Shred</button>
                  <button type="button" onClick={() => { setTidalBhSolar(4300000); setTidalDistKm(1.4e7); setTidalObj('astronaut'); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-emerald-400 cursor-pointer">Sgr A* Safe Cross</button>
                </>
              )}
              {mode === 'exoplanets' && (
                <>
                  <button type="button" onClick={() => { setExoStarSolar(1.0); setExoPlanetRe(1.0); setExoPeriodDays(365); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-emerald-400 cursor-pointer">Earth Twin</button>
                  <button type="button" onClick={() => { setExoStarSolar(0.18); setExoPlanetRe(1.1); setExoPeriodDays(11); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer">TRAPPIST-1e</button>
                  <button type="button" onClick={() => { setExoStarSolar(1.15); setExoPlanetRe(13.5); setExoPeriodDays(3.5); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer">Hot Jupiter</button>
                </>
              )}
              {mode === 'alcubierre' && (
                <>
                  <button type="button" onClick={() => { setWarpFactorC(2.0); setWarpSigmaM(20); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer">2c Thick Torus</button>
                  <button type="button" onClick={() => { setWarpFactorC(12.0); setWarpSigmaM(6); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-purple-400 cursor-pointer">12c Proxima (~129d)</button>
                  <button type="button" onClick={() => { setWarpFactorC(45.0); setWarpSigmaM(2); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer">45c Thin Wall</button>
                </>
              )}
              {mode === 'space-weather' && (
                <>
                  <button type="button" onClick={() => { setCmeSpeedKmS(420); setCmeDensityCm3(5); setBzSouthNt(2); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-emerald-400 cursor-pointer">Quiet Wind</button>
                  <button type="button" onClick={() => { setCmeSpeedKmS(1200); setCmeDensityCm3(22); setBzSouthNt(-18); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer">G3 Aurora Storm</button>
                  <button type="button" onClick={() => { setCmeSpeedKmS(2400); setCmeDensityCm3(55); setBzSouthNt(-42); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-red-400 cursor-pointer">1859 Carrington G5</button>
                </>
              )}
              {mode === 'kessler' && (
                <>
                  <button type="button" onClick={() => { setKesslerAltKm(450); setKesslerSats(5000); setKesslerDeorbitYrs(5); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-emerald-400 cursor-pointer">5-Yr Deorbit Safe</button>
                  <button type="button" onClick={() => { setKesslerAltKm(850); setKesslerSats(18000); setKesslerDeorbitYrs(45); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer">Busy 850km LEO</button>
                  <button type="button" onClick={() => { setKesslerAltKm(950); setKesslerSats(36000); setKesslerDeorbitYrs(180); triggerPulse(); }} className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-red-400 cursor-pointer">Kessler Runaway!</button>
                </>
              )}
            </div>
          </div>

          {mode === 'lensing' && (
            <>
              <ThresholdSlider
                label="Photon Impact Parameter (b)"
                value={impactParamRs}
                min={1.6}
                max={8.0}
                step={0.1}
                unit="r_s"
                onChange={setImpactParamRs}
                thresholdValue={2.6}
                thresholdLabel="2.598 r_s Shadow"
                zones={[
                  { upTo: 2.59, label: 'Photon Capture', tone: 'critical', meaning: 'Inside 2.598 r_s, light spirals inward and can NEVER escape to telescopes!' },
                  { upTo: 4.5, label: 'Einstein Ring', tone: 'discovery', meaning: 'Extreme spacetime curvature bends distant starlight around the mass into luminous arcs!' },
                  { upTo: 8.0, label: 'Weak Deflection', tone: 'nominal', meaning: 'Follows Einstein α = 4GM/(c²b) — exactly 2× Newtonian bending!' },
                ]}
              />
              <ThresholdSlider
                label="Central Deflector Mass"
                value={lensMassSolar}
                min={1}
                max={50}
                step={1}
                unit="M☉"
                onChange={setLensMassSolar}
                zones={[
                  { upTo: 50, label: 'Solar-Limb Test', tone: 'nominal', meaning: `At solar radius, α = ${solarEddingtonArcsec.toFixed(2)} arcsec (Eddington 1919 eclipse proved 1.75″ for 1 M☉!).` },
                ]}
              />
              <label className="flex items-center gap-2 text-xs font-mono text-text-secondary cursor-pointer p-2 bg-canvas-sub border border-black">
                <input
                  type="checkbox"
                  checked={showNewtonComparison}
                  onChange={(e) => setShowNewtonComparison(e.target.checked)}
                  className="accent-cern-cyan"
                />
                <span>Overlay Newtonian (1×) Dashed Ghost Ray vs Einstein GR (2×)</span>
              </label>
            </>
          )}

          {mode === 'black-hole' && (
            <>
              <ThresholdSlider
                label="Observer Distance from Center (r)"
                value={observerRadiusRs}
                min={1.02}
                max={10.0}
                step={0.05}
                unit="r_s"
                onChange={setObserverRadiusRs}
                thresholdValue={1.5}
                thresholdLabel="1.5 r_s Photon"
                zones={[
                  { upTo: 1.49, label: 'Extreme Dilation', tone: 'critical', meaning: `Clocks run at only ${(bh.timeDilationFactor * 100).toFixed(1)}% of Earth rate; no stable circular orbits!` },
                  { upTo: 3.0, label: 'Unstable Band', tone: 'caution', meaning: 'Between Photon Sphere (1.5 r_s) and ISCO (3.0 r_s) — rockets needed to avoid spiraling in.' },
                  { upTo: 10.0, label: 'Stable Orbit', tone: 'nominal', meaning: 'Beyond 3.0 r_s (ISCO), matter orbits smoothly inside the accretion disk.' },
                ]}
              />
              <ThresholdSlider
                label="Black Hole Mass (M)"
                value={bhMassSolar}
                min={3}
                max={5000000}
                step={50}
                unit="M☉"
                onChange={setBhMassSolar}
                zones={[
                  { upTo: 100, label: 'Stellar BH', tone: 'discovery', meaning: 'Intense tidal gravity gradients stretch falling objects near the horizon!' },
                  { upTo: 5000000, label: 'Supermassive', tone: 'nominal', meaning: `Event horizon radius reaches ${(bh.schwarzschildRadiusKm / 1e6).toFixed(2)} million km with gentle surface tides!` },
                ]}
              />
            </>
          )}

          {mode === 'wormhole' && (
            <>
              <ThresholdSlider
                label="Exotic Negative Energy Supply"
                value={exoticEnergyPct}
                min={20}
                max={160}
                step={5}
                unit="%"
                onChange={setExoticEnergyPct}
                thresholdValue={100}
                thresholdLabel="100% Casimir Lock"
                zones={[
                  { upTo: 99, label: 'Throat Collapsing', tone: 'critical', meaning: 'Positive gravity pinches the throat shut faster than light can cross it!' },
                  { upTo: 160, label: 'Traversable', tone: 'nominal', meaning: 'Negative stress-energy (ρ + p < 0) props open the two-way spacetime shortcut!' },
                ]}
              />
              <ThresholdSlider
                label="Throat Radius (b₀)"
                value={throatRadiusKm}
                min={0.5}
                max={8.0}
                step={0.5}
                unit="km"
                onChange={setThroatRadiusKm}
                zones={[
                  { upTo: 8.0, label: 'Metric Tunnel', tone: 'discovery', meaning: `Requires ${wormhole.exoticEnergyDensityJm3.toExponential(2)} J/m³ negative energy density to sustain.` },
                ]}
              />
            </>
          )}

          {mode === 'cosmos-hawking' && (
            <>
              <ThresholdSlider
                label="Cosmic Scale Factor a(t)"
                value={scaleFactorA}
                min={0.25}
                max={1.8}
                step={0.05}
                unit="a₀"
                onChange={setScaleFactorA}
                thresholdValue={1.0}
                thresholdLabel="Present Day"
                zones={[
                  { upTo: 0.99, label: 'Younger Universe', tone: 'discovery', meaning: `Light emitted back then arrives redshifted by z = ${expansion.redshiftZ.toFixed(2)}!` },
                  { upTo: 1.8, label: 'Dark Energy Era', tone: 'nominal', meaning: 'Λ-CDM vacuum energy accelerates cosmic expansion exponentially!' },
                ]}
              />
              <ThresholdSlider
                label="Black Hole Mass for Hawking T"
                value={quantumBhSolarMass}
                min={0.05}
                max={20.0}
                step={0.05}
                unit="M☉"
                onChange={setQuantumBhSolarMass}
                zones={[
                  { upTo: 20.0, label: 'Quantum Evaporation', tone: 'nominal', meaning: `T_H = ${hawkingBh.hawkingTempK.toExponential(2)} K — smaller black holes radiate faster & hotter!` },
                ]}
              />
            </>
          )}

          {mode === 'gw-merger' && (
            <>
              <ThresholdSlider
                label="Primary Black Hole Mass (M₁)"
                value={gwMass1Solar}
                min={1.4}
                max={60}
                step={0.5}
                unit="M☉"
                onChange={setGwMass1Solar}
                zones={[
                  { upTo: 60, label: 'Chirp Mass', tone: 'nominal', meaning: `Binary Chirp Mass ℳ = ${gw.chirpMassSolar.toFixed(1)} M☉ sets gravitational waveform pitch!` },
                ]}
              />
              <ThresholdSlider
                label="Binary Orbital Separation (r)"
                value={gwSepKm}
                min={220}
                max={1200}
                step={20}
                unit="km"
                onChange={setGwSepKm}
                thresholdValue={Math.round(gw.iscoSeparationKm)}
                thresholdLabel="ISCO Merger"
                zones={[
                  { upTo: Math.max(240, gw.iscoSeparationKm * 1.15), label: 'Coalescence!', tone: 'critical', meaning: 'Spacetime radiates ~10⁴⁹ W (outshining every star in the observable universe combined for milliseconds)!' },
                  { upTo: 1200, label: 'Inspiral', tone: 'discovery', meaning: `Emits ${gw.frequencyHz.toFixed(1)} Hz spacetime ripples detectable on Earth by LIGO laser arms!` },
                ]}
              />
            </>
          )}

          {mode === 'pulsar-stars' && (
            <>
              <ThresholdSlider
                label="Star Mass (M)"
                value={pulsarMassSolar}
                min={0.5}
                max={2.8}
                step={0.05}
                unit="M☉"
                onChange={setPulsarMassSolar}
                thresholdValue={2.17}
                thresholdLabel="2.17 M☉ TOV Limit"
                zones={[
                  { upTo: 2.17, label: 'Neutron Star', tone: 'nominal', meaning: 'Supported by quantum neutron degeneracy pressure against gravity!' },
                  { upTo: 2.8, label: 'BH Collapse', tone: 'critical', meaning: 'Exceeds the 2.17 M☉ TOV limit—not even nuclear repulsion stops collapse to a Black Hole!' },
                ]}
              />
              <ThresholdSlider
                label="Pulsar Spin Rate"
                value={pulsarSpinHz}
                min={5}
                max={750}
                step={15}
                unit="Hz"
                onChange={setPulsarSpinHz}
                zones={[
                  { upTo: 750, label: 'Cosmic Lighthouse', tone: 'discovery', meaning: `Sweeps twin radio beams ${pulsarSpinHz}× per second with v_esc = ${(pulsar.escapeFractionC * 100).toFixed(1)}% c!` },
                ]}
              />
            </>
          )}

          {mode === 'kerr-bh' && (
            <>
              <ThresholdSlider
                label="Dimensionless Spin (a* = Jc/GM²)"
                value={kerrSpinAStar}
                min={0}
                max={0.998}
                step={0.01}
                unit="a*"
                onChange={setKerrSpinAStar}
                thresholdValue={0.9}
                thresholdLabel="0.90 Rapid Kerr"
                zones={[
                  { upTo: 0.4, label: 'Slow Spin', tone: 'nominal', meaning: `Mild spacetime swirl; ISCO stays near ${(kerr.progradeIscoRg).toFixed(2)} r_g.` },
                  { upTo: 0.89, label: 'Ergosphere Drag', tone: 'discovery', meaning: `Space itself rotates with horizon inside 2 r_g—extracting up to ${kerr.penroseExtractablePct.toFixed(1)}% Mc²!` },
                  { upTo: 0.998, label: 'Max Thorne Spin', tone: 'critical', meaning: `Thorne 0.998 spin shrinks ISCO to ${kerr.progradeIscoRg.toFixed(2)} r_g & unlocks maximum Penrose jets!` },
                ]}
              />
              <ThresholdSlider
                label="Kerr Black Hole Mass (M)"
                value={kerrMassSolar}
                min={3}
                max={100000}
                step={50}
                unit="M☉"
                onChange={setKerrMassSolar}
                zones={[
                  { upTo: 100000, label: 'Horizon Geometry', tone: 'nominal', meaning: `Outer event horizon r_+ = ${kerr.outerHorizonKm.toFixed(1)} km inside equatorial ergosphere (${kerr.ergosphereEqKm.toFixed(1)} km).` },
                ]}
              />
            </>
          )}

          {mode === 'lagrange-orbits' && (
            <>
              <ThresholdSlider
                label="Parking / Start Orbit Altitude"
                value={startOrbitKm}
                min={200}
                max={2000}
                step={25}
                unit="km"
                onChange={setStartOrbitKm}
                zones={[
                  { upTo: 2000, label: 'Circular Speed', tone: 'nominal', meaning: `Orbital velocity = ${lagrange.orbitalVelocityKmS.toFixed(2)} km/s (${lagrange.orbitalPeriodHours.toFixed(2)} h/orbit).` },
                ]}
              />
              <ThresholdSlider
                label="Target Transfer Orbit Altitude"
                value={targetOrbitKm}
                min={400}
                max={35786}
                step={250}
                unit="km"
                onChange={setTargetOrbitKm}
                thresholdValue={20200}
                thresholdLabel="GPS / GEO Band"
                zones={[
                  { upTo: 35786, label: 'Hohmann Δv', tone: 'discovery', meaning: `Two-burn Hohmann transfer requires Δv = ${lagrange.hohmannTotalDeltaVKmS.toFixed(2)} km/s total.` },
                ]}
              />
            </>
          )}

          {mode === 'supernova' && (
            <ThresholdSlider
              label="Initial Star Mass"
              value={starMassSolar}
              min={0.8}
              max={42.0}
              step={0.4}
              unit="M☉"
              onChange={setStarMassSolar}
              thresholdValue={8.0}
              thresholdLabel="8 M☉ SN Trigger"
              zones={[
                { upTo: 7.9, label: 'Planetary Nebula', tone: 'nominal', meaning: `Becomes ${supernova.remnantMassSolar.toFixed(2)} M☉ White Dwarf after ${Math.round(supernova.mainSequenceLifetimeMyr).toLocaleString()} Myr.` },
                { upTo: 19.9, label: 'Supernova → Pulsar', tone: 'discovery', meaning: `Iron core hits 1.44 M☉ Chandrasekhar limit, blasting outward at ${Math.round(supernova.shockSpeedKmS).toLocaleString()} km/s!` },
                { upTo: 42.0, label: 'Hypernova → BH', tone: 'critical', meaning: `Collapses directly into ${supernova.remnantMassSolar.toFixed(1)} M☉ Black Hole!` },
              ]}
            />
          )}

          {mode === 'spaghettification' && (
            <>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                {(['astronaut', 'probe', 'star'] as TidalObjectType[]).map((ob) => (
                  <button
                    key={ob}
                    type="button"
                    onClick={() => setTidalObj(ob)}
                    className={`py-1.5 border border-black uppercase cursor-pointer ${tidalObj === ob ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}
                  >
                    {ob}
                  </button>
                ))}
              </div>
              <ThresholdSlider
                label="Black Hole Mass"
                value={tidalBhSolar}
                min={5}
                max={10000000}
                step={50}
                unit="M☉"
                onChange={setTidalBhSolar}
                zones={[
                  { upTo: 10000000, label: 'Tidal Geometry', tone: 'discovery', meaning: tidal.spaghettifiesOutsideHorizon ? 'Shreds object BEFORE reaching the horizon!' : 'Supermassive horizon swallows object before lethal tides!' },
                ]}
              />
              <ThresholdSlider
                label="Approach Distance"
                value={tidalDistKm}
                min={60}
                max={20000000}
                step={50}
                unit="km"
                onChange={setTidalDistKm}
                zones={[
                  { upTo: 20000000, label: tidal.regime, tone: tidal.disruptionActive ? 'critical' : 'nominal', meaning: `Tidal pull difference = ${tidal.tidalGradientG > 1000 ? tidal.tidalGradientG.toExponential(1) : tidal.tidalGradientG.toFixed(1)} g.` },
                ]}
              />
            </>
          )}

          {mode === 'exoplanets' && (
            <>
              <ThresholdSlider
                label="Host Star Mass (Spectral Class)"
                value={exoStarSolar}
                min={0.15}
                max={1.8}
                step={0.05}
                unit="M☉"
                onChange={setExoStarSolar}
                zones={[
                  { upTo: 1.8, label: 'Goldilocks HZ Shift', tone: 'nominal', meaning: `Star temp = ${Math.round(exoplanet.starTempK)} K · HZ spans ${exoplanet.habitableInnerAu.toFixed(2)}–${exoplanet.habitableOuterAu.toFixed(2)} AU.` },
                ]}
              />
              <ThresholdSlider
                label="Planet Radius"
                value={exoPlanetRe}
                min={0.5}
                max={15.0}
                step={0.2}
                unit="R⊕"
                onChange={setExoPlanetRe}
                zones={[
                  { upTo: 15, label: 'Transit Signal', tone: 'discovery', meaning: `Dims star by ${exoplanet.transitDepthPpm.toFixed(0)} ppm (${exoplanet.transitDepthPct.toFixed(3)}%).` },
                ]}
              />
              <ThresholdSlider
                label="Orbital Period (Year Length)"
                value={exoPeriodDays}
                min={2}
                max={500}
                step={3}
                unit="d"
                onChange={setExoPeriodDays}
                zones={[
                  { upTo: 500, label: exoplanet.habitabilityZone, tone: exoplanet.habitabilityZone.includes('GOLDILOCKS') ? 'nominal' : 'caution', meaning: `Orbit radius a = ${exoplanet.semiMajorAxisAu.toFixed(2)} AU · T_eq = ${Math.round(exoplanet.equilibriumTempK)} K.` },
                ]}
              />
            </>
          )}

          {mode === 'alcubierre' && (
            <>
              <ThresholdSlider
                label="Coordinate Warp Speed Factor"
                value={warpFactorC}
                min={0.5}
                max={60.0}
                step={0.5}
                unit="c"
                onChange={setWarpFactorC}
                zones={[
                  { upTo: 60, label: 'Proxima Sprint', tone: 'discovery', meaning: `Reaches Alpha/Proxima Centauri in ${Math.round(warp.proximaCentauriDays)} Earth & Ship days!` },
                ]}
              />
              <ThresholdSlider
                label="Warp Wall Thickness (σ)"
                value={warpSigmaM}
                min={1.0}
                max={30.0}
                step={0.5}
                unit="m"
                onChange={setWarpSigmaM}
                zones={[
                  { upTo: 30, label: 'White Torus Tune', tone: 'nominal', meaning: 'Thicker wall lowers exotic negative-energy gradient steeply (~1/σ²)!' },
                ]}
              />
            </>
          )}

          {mode === 'space-weather' && (
            <>
              <ThresholdSlider
                label="Solar CME Plasma Speed"
                value={cmeSpeedKmS}
                min={300}
                max={3000}
                step={50}
                unit="km/s"
                onChange={setCmeSpeedKmS}
                thresholdValue={1800}
                thresholdLabel="GEO Compress"
                zones={[
                  { upTo: 3000, label: spaceWeather.stormScale, tone: spaceWeather.geoSatExposed ? 'critical' : 'nominal', meaning: `Magnetopause pushed to ${spaceWeather.magnetopauseEarthRadii.toFixed(1)} R_E (Kp ${spaceWeather.kpIndex.toFixed(1)}).` },
                ]}
              />
              <ThresholdSlider
                label="IMF Southward Field (Bz)"
                value={bzSouthNt}
                min={-50}
                max={15}
                step={1}
                unit="nT"
                onChange={setBzSouthNt}
                zones={[
                  { upTo: 15, label: 'Magnetic Reconnection', tone: bzSouthNt < -15 ? 'critical' : 'nominal', meaning: `Aurora oval drops down to ±${Math.round(spaceWeather.auroraLatitudeDeg)}° latitude!` },
                ]}
              />
            </>
          )}

          {mode === 'kessler' && (
            <>
              <ThresholdSlider
                label="Active Satellite Count"
                value={kesslerSats}
                min={1000}
                max={45000}
                step={500}
                unit="sats"
                onChange={setKesslerSats}
                zones={[
                  { upTo: 45000, label: kessler.kesslerRunaway ? 'Runaway R₀≥1' : 'Managed Shell', tone: kessler.kesslerRunaway ? 'critical' : 'nominal', meaning: `Reproduction R₀ = ${kessler.reproductionNumberR0.toFixed(2)}.` },
                ]}
              />
              <ThresholdSlider
                label="Orbit Shell Altitude"
                value={kesslerAltKm}
                min={350}
                max={2000}
                step={25}
                unit="km"
                onChange={setKesslerAltKm}
                thresholdValue={650}
                thresholdLabel="Self-Clean Limit"
                zones={[
                  { upTo: 2000, label: 'Orbital Speed', tone: 'discovery', meaning: `Impact speed = ${kessler.meanCollisionVelocityKmS.toFixed(1)} km/s; 20-yr fragments ~ ${kessler.projectedFragmentsYear20.toLocaleString()}.` },
                ]}
              />
              <ThresholdSlider
                label="Post-Mission Deorbit Rule"
                value={kesslerDeorbitYrs}
                min={1}
                max={150}
                step={2}
                unit="yr"
                onChange={setKesslerDeorbitYrs}
                thresholdValue={5}
                thresholdLabel="FCC 5-Yr Rule"
                zones={[
                  { upTo: 150, label: 'Compliance', tone: kesslerDeorbitYrs <= 5 ? 'nominal' : 'caution', meaning: 'Faster deorbit drains debris before collisions multiply!' },
                ]}
              />
            </>
          )}

          {/* Calibrated Quantitative Telemetry Plot */}
          <div className="p-2.5 bg-canvas-sub border border-black space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono">
              <span className="text-text-secondary font-semibold truncate">{curveSvg.title}</span>
              <span className="text-cern-cyan font-bold shrink-0">{curveSvg.legend}</span>
            </div>
            <svg viewBox="0 0 318 112" className="w-full h-32 bg-[#030712] border border-black block">
              <defs>
                <linearGradient id="universe-chart-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.30" />
                  <stop offset="100%" stopColor="#00E5FF" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[
                { y: 12, label: curveSvg.yLabels[2] },
                { y: 48, label: curveSvg.yLabels[1] },
                { y: 84, label: curveSvg.yLabels[0] },
              ].map((tk) => (
                <g key={tk.y}>
                  <line x1={44} y1={tk.y} x2={296} y2={tk.y} stroke="rgba(148,163,184,0.14)" strokeWidth="0.8" />
                  <text x={40} y={tk.y + 3} textAnchor="end" fill="#94A3B8" fontSize="7.5" fontFamily="monospace">{tk.label}</text>
                </g>
              ))}
              {[
                { x: 44, label: curveSvg.xLabels[0], anchor: 'start' as const },
                { x: 170, label: curveSvg.xLabels[1], anchor: 'middle' as const },
                { x: 296, label: curveSvg.xLabels[2], anchor: 'end' as const },
              ].map((tk) => (
                <g key={tk.x}>
                  <line x1={tk.x} y1={12} x2={tk.x} y2={84} stroke="rgba(148,163,184,0.12)" strokeWidth="0.8" />
                  <text x={tk.x} y={98} textAnchor={tk.anchor} fill="#94A3B8" fontSize="7.5" fontFamily="monospace">{tk.label}</text>
                </g>
              ))}
              <rect x={44} y={12} width={252} height={72} fill="none" stroke="rgba(0,229,255,0.35)" strokeWidth="1" />
              <g transform="translate(30, 0)">
                <path d={`${curveSvg.path} L 266 84 L 14 84 Z`} fill="url(#universe-chart-fill)" />
                <line
                  x1={curveSvg.threshX}
                  y1={12}
                  x2={curveSvg.threshX}
                  y2={84}
                  stroke="#FF0055"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={curveSvg.threshX > 185 ? curveSvg.threshX - 4 : curveSvg.threshX + 4}
                  y={21}
                  textAnchor={curveSvg.threshX > 185 ? 'end' : 'start'}
                  fill="#FF0055"
                  fontSize="7.5"
                  fontFamily="monospace"
                >
                  {curveSvg.threshLabel}
                </text>
                <line x1={curveSvg.dotX} y1={12} x2={curveSvg.dotX} y2={84} stroke="rgba(255,230,0,0.32)" strokeWidth="0.9" strokeDasharray="2 2" />
                <path d={curveSvg.path} fill="none" stroke="#00E5FF" strokeWidth="2.1" strokeLinecap="round" />
                <circle cx={curveSvg.dotX} cy={curveSvg.dotY} r="6" fill="rgba(255,230,0,0.22)" />
                <circle cx={curveSvg.dotX} cy={curveSvg.dotY} r="3.8" fill="#FFE600" stroke="#000" strokeWidth="1.2" />
              </g>
            </svg>
          </div>

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula
              tex={
                mode === 'lensing'
                  ? '\\alpha_{\\text{GR}} = \\frac{4GM}{c^2 b} = 2\\,\\alpha_{\\text{Newton}}, \\qquad b_{\\text{crit}} = \\frac{3\\sqrt{3}}{2}r_s'
                  : mode === 'black-hole'
                  ? 'r_s = \\frac{2GM}{c^2}, \\qquad d\\tau = dt\\sqrt{1 - \\frac{r_s}{r}}'
                  : mode === 'kerr-bh'
                  ? 'r_+ = r_g\\!\\left(1+\\sqrt{1-a_*^2}\\right), \\qquad \\Delta E_{\\text{Penrose}} \\le 29\\%\\,Mc^2'
                  : mode === 'wormhole'
                  ? 'ds^2 = -c^2 dt^2 + dl^2 + (b_0^2 + l^2)\\,d\\Omega^2'
                  : mode === 'lagrange-orbits'
                  ? 'v_{\\text{orb}} = \\sqrt{\\frac{\\mu}{r}}, \\qquad R_H \\approx a\\!\\left(\\frac{M_2}{3M_1}\\right)^{1/3}'
                  : mode === 'supernova'
                  ? 'M_{\\text{Ch}} = 1.44\\,M_\\odot, \\qquad E_{\\nu} \\approx 3\\times 10^{46}\\text{ J}'
                  : mode === 'spaghettification'
                  ? '\\Delta a_{\\text{tidal}} = \\frac{2GM\\,\\Delta r}{r^3}, \\qquad r_R \\approx 2.44\\!\\left(\\frac{3M}{4\\pi\\rho}\\right)^{1/3}'
                  : mode === 'exoplanets'
                  ? '\\Delta F = \\left(\\frac{R_p}{R_*}\\right)^2, \\qquad P^2 = \\frac{4\\pi^2}{GM_*}a^3'
                  : mode === 'alcubierre'
                  ? 'ds^2 = -c^2 dt^2 + (dx - v_s f(r_s)\\,dt)^2 + dy^2 + dz^2'
                  : mode === 'space-weather'
                  ? 'r_{\\text{mp}} = R_E\\!\\left(\\frac{(2B_0)^2}{2\\mu_0\\,\\rho v^2}\\right)^{1/6}'
                  : mode === 'kessler'
                  ? 'R_0 = \\sigma_{\\text{shell}}\\,v_{\\text{rel}}\\,N_{\\text{sat}}\\,\\tau_{\\text{deorbit}} \\ge 1'
                  : mode === 'gw-merger'
                  ? 'f_{\\text{GW}} = \\frac{1}{\\pi}\\sqrt{\\frac{G(M_1+M_2)}{r^3}}, \\qquad \\mathcal{M}_c = \\frac{(M_1 M_2)^{3/5}}{(M_1+M_2)^{1/5}}'
                  : mode === 'pulsar-stars'
                  ? 'v_{\\text{esc}} = \\sqrt{\\frac{2GM}{R}}, \\qquad M_{\\text{TOV}} \\approx 2.17\\,M_\\odot'
                  : 'T_H = \\frac{\\hbar c^3}{8\\pi G M k_B}, \\qquad 1 + z = \\frac{a_0}{a(t)}'
              }
              displayMode
            />
          </div>
        </div>

        {/* Right CAD Viewport + Telemetry + End-to-End Learning Cross-Links */}
        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-black text-xs font-mono">
              <span className="text-white font-semibold">
                {mode === 'lensing' && 'Spacetime Null-Geodesic & Gravitational Lensing Scope'}
                {mode === 'black-hole' && 'Schwarzschild Horizon, Doppler Accretion & Time Dilation Twin'}
                {mode === 'kerr-bh' && 'Rotating Kerr Ergosphere Frame-Dragging & Penrose Extractor'}
                {mode === 'wormhole' && 'Morris-Thorne Interstellar Portal & Stress-Energy Verifier'}
                {mode === 'lagrange-orbits' && 'Sun–Earth Lagrange L1–L5 Balance & Hohmann Transfer Lab'}
                {mode === 'supernova' && 'Stellar Evolution & Chandrasekhar Core-Collapse Supernova'}
                {mode === 'spaghettification' && 'Tidal Disruption Radius & Relativistic Spaghettification'}
                {mode === 'exoplanets' && 'Kepler/JWST Transit Photometry & Goldilocks Biosignature Lab'}
                {mode === 'alcubierre' && 'Alcubierre Spacetime Warp Metric & Negative-Energy Torus'}
                {mode === 'space-weather' && 'Solar CME Plasma Ram Pressure & Aurora Magnetosphere'}
                {mode === 'kessler' && 'LEO/MEO Orbital Shell & Kessler Debris Cascade Simulator'}
                {mode === 'gw-merger' && 'LIGO Binary Coalescence & Quadrupole Ripples'}
                {mode === 'pulsar-stars' && 'Millisecond Pulsar & TOV Collapse Horizon'}
                {mode === 'cosmos-hawking' && 'Horizon Quantum Pair Evaporation & Expanding Grid'}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={triggerPulse}
                  className="px-2.5 py-1 bg-cern-cyan hover:bg-sky-300 text-black font-semibold border border-black cursor-pointer inline-flex items-center gap-1"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Emit Pulse</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-white border border-black cursor-pointer inline-flex items-center gap-1"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
              </div>
            </div>

            <div className="border-2 border-black bg-[#03060D] overflow-hidden">
              <canvas ref={canvasRef} className="w-full h-[340px] block" />
            </div>

            {/* 4-Card Live Telemetry Readouts */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
              {mode === 'lensing' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">GR Bend Angle</span>
                    <span className="text-cern-cyan font-semibold">{lensing.deflectionDeg.toFixed(1)}°</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Solar Limb α ({lensMassSolar} M☉)</span>
                    <span className="text-white font-semibold">{solarEddingtonArcsec.toFixed(2)}″</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">GR / Newton Ratio</span>
                    <span className="text-amber-300 font-semibold">2.00× (Proven)</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Shadow Capture</span>
                    <span className={lensing.capturesPhoton ? 'text-red-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                      {lensing.capturesPhoton ? 'TRAPPED' : 'ESCAPES'}
                    </span>
                  </div>
                </>
              )}
              {mode === 'black-hole' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Horizon Radius r_s</span>
                    <span className="text-cern-cyan font-semibold">
                      {bh.schwarzschildRadiusKm > 10000
                        ? `${(bh.schwarzschildRadiusKm / 1e6).toFixed(2)}M km`
                        : `${bh.schwarzschildRadiusKm.toFixed(1)} km`}
                    </span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Clock Tick Rate</span>
                    <span className="text-white font-semibold">{(bh.timeDilationFactor * 100).toFixed(1)}%</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Photon Sphere</span>
                    <span className="text-amber-300 font-semibold">1.50 r_s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Tidal Gradient</span>
                    <span className="text-emerald-400 font-semibold">{bh.tidalGradientAccelPerM.toExponential(1)} /s²</span>
                  </div>
                </>
              )}
              {mode === 'wormhole' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Tunnel Transit</span>
                    <span className="text-cern-cyan font-semibold">{wormhole.wormholeTransitSeconds.toFixed(2)} s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Normal Space Detour</span>
                    <span className="text-white font-semibold">{bridgeSepLy.toLocaleString()} yr</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Exotic Energy Needed</span>
                    <span className="text-amber-300 font-semibold">{wormhole.exoticEnergyDensityJm3.toExponential(1)} J/m³</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Bridge State</span>
                    <span className={wormhole.stableThroat ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                      {wormhole.stableThroat ? 'OPEN' : 'COLLAPSED'}
                    </span>
                  </div>
                </>
              )}
              {mode === 'cosmos-hawking' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Cosmic Redshift (z)</span>
                    <span className="text-cern-cyan font-semibold">{expansion.redshiftZ.toFixed(2)}</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Wavelength Stretch</span>
                    <span className="text-white font-semibold">{expansion.wavelengthStretchRatio.toFixed(2)}×</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Hubble Rate H(a)</span>
                    <span className="text-amber-300 font-semibold">{expansion.hubbleRateKmSMpc.toFixed(1)} km/s/Mpc</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Hawking Temp</span>
                    <span className="text-emerald-400 font-semibold">{hawkingBh.hawkingTempK.toExponential(1)} K</span>
                  </div>
                </>
              )}
              {mode === 'gw-merger' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Chirp Mass ℳ</span>
                    <span className="text-cern-cyan font-semibold">{gw.chirpMassSolar.toFixed(1)} M☉</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Wave Frequency</span>
                    <span className="text-white font-semibold">{gw.frequencyHz.toFixed(1)} Hz</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">GW Power Out</span>
                    <span className="text-amber-300 font-semibold">{gw.gwLuminosityWatts.toExponential(1)} W</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Earth Strain (100 Mpc)</span>
                    <span className="text-emerald-400 font-semibold">{gw.strainAt100Mpc.toExponential(1)}</span>
                  </div>
                </>
              )}
              {mode === 'pulsar-stars' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Escape Velocity</span>
                    <span className="text-cern-cyan font-semibold">{(pulsar.escapeFractionC * 100).toFixed(1)}% c</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">1 Teaspoon Mass</span>
                    <span className="text-white font-semibold">{(pulsar.teaspoonMetricTons / 1e9).toFixed(2)}B tons</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Light Cylinder</span>
                    <span className="text-amber-300 font-semibold">{Math.round(pulsar.lightCylinderKm).toLocaleString()} km</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">TOV Stability</span>
                    <span className={pulsar.collapsesToBlackHole ? 'text-red-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                      {pulsar.collapsesToBlackHole ? 'BLACK HOLE!' : 'STABLE NS'}
                    </span>
                  </div>
                </>
              )}
              {mode === 'kerr-bh' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Outer Horizon r_+</span>
                    <span className="text-cern-cyan font-semibold">{kerr.outerHorizonKm.toFixed(1)} km</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Prograde ISCO</span>
                    <span className="text-amber-300 font-semibold">{kerr.progradeIscoRg.toFixed(2)} r_g</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Penrose Max Yield</span>
                    <span className="text-emerald-400 font-semibold">{kerr.penroseExtractablePct.toFixed(1)}% Mc²</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Eq. Ergosphere</span>
                    <span className="text-purple-400 font-semibold">2.00 r_g</span>
                  </div>
                </>
              )}
              {mode === 'lagrange-orbits' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Orbital Speed</span>
                    <span className="text-cern-cyan font-semibold">{lagrange.orbitalVelocityKmS.toFixed(2)} km/s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Escape Velocity</span>
                    <span className="text-white font-semibold">{lagrange.escapeVelocityKmS.toFixed(2)} km/s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Hohmann Total Δv</span>
                    <span className="text-emerald-400 font-semibold">{lagrange.hohmannTotalDeltaVKmS.toFixed(2)} km/s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Sun–Earth L2</span>
                    <span className="text-amber-300 font-semibold">{lagrange.sunEarthL2DistanceMillionKm.toFixed(2)}M km</span>
                  </div>
                </>
              )}
              {mode === 'supernova' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Remnant Outcome</span>
                    <span className="text-cern-cyan font-semibold">{supernova.remnantType}</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Remnant Mass</span>
                    <span className="text-white font-semibold">{supernova.remnantMassSolar.toFixed(2)} M☉</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Ejecta Speed</span>
                    <span className="text-amber-300 font-semibold">{Math.round(supernova.shockSpeedKmS).toLocaleString()} km/s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Neutrino Flash</span>
                    <span className="text-emerald-400 font-semibold">{supernova.neutrinoEnergy10e46J.toFixed(1)}×10⁴⁶ J</span>
                  </div>
                </>
              )}
              {mode === 'spaghettification' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Tidal Δa Gradient</span>
                    <span className="text-amber-300 font-semibold">{tidal.tidalGradientG > 1000 ? tidal.tidalGradientG.toExponential(1) : tidal.tidalGradientG.toFixed(1)} g</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Disruption Limit</span>
                    <span className="text-white font-semibold">{Math.round(tidal.rocheLimitKm).toLocaleString()} km</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Horizon Size (r_s)</span>
                    <span className="text-cern-cyan font-semibold">{Math.round(tidal.schwarzschildRadiusKm).toLocaleString()} km</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Tidal Verdict</span>
                    <span className={tidal.disruptionActive ? 'text-red-400 font-semibold' : 'text-emerald-400 font-semibold'}>{tidal.regime}</span>
                  </div>
                </>
              )}
              {mode === 'exoplanets' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Transit Depth (ΔF)</span>
                    <span className="text-cern-cyan font-semibold">{exoplanet.transitDepthPpm.toFixed(0)} ppm</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Equilibrium Temp</span>
                    <span className="text-white font-semibold">{Math.round(exoplanet.equilibriumTempK)} K</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Orbit Distance (a)</span>
                    <span className="text-amber-300 font-semibold">{exoplanet.semiMajorAxisAu.toFixed(2)} AU</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Wobble Signal K</span>
                    <span className="text-emerald-400 font-semibold">{exoplanet.radialVelocityWobbleMS.toFixed(2)} m/s</span>
                  </div>
                </>
              )}
              {mode === 'alcubierre' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Effective Speed</span>
                    <span className="text-purple-400 font-semibold">{warp.warpFactorC.toFixed(1)}c</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Proxima Centauri</span>
                    <span className="text-cern-cyan font-semibold">{Math.round(warp.proximaCentauriDays)} d</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Negative Energy |ρ|</span>
                    <span className="text-amber-300 font-semibold">{warp.negativeEnergyDensityJm3.toExponential(1)}</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Crew Clock dτ/dt</span>
                    <span className="text-emerald-400 font-semibold">1.000 (Flat Core)</span>
                  </div>
                </>
              )}
              {mode === 'space-weather' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Magnetopause Standoff</span>
                    <span className={spaceWeather.geoSatExposed ? 'text-red-400 font-semibold' : 'text-cern-cyan font-semibold'}>{spaceWeather.magnetopauseEarthRadii.toFixed(1)} R_E</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">CME Ram Pressure</span>
                    <span className="text-white font-semibold">{spaceWeather.ramPressureNPa.toFixed(1)} nPa</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Geomagnetic Kp</span>
                    <span className="text-amber-300 font-semibold">{spaceWeather.kpIndex.toFixed(1)} / 9</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Aurora Oval Lat</span>
                    <span className="text-emerald-400 font-semibold">±{Math.round(spaceWeather.auroraLatitudeDeg)}°</span>
                  </div>
                </>
              )}
              {mode === 'kessler' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Reproduction R₀</span>
                    <span className={kessler.kesslerRunaway ? 'text-red-400 font-semibold' : 'text-emerald-400 font-semibold'}>{kessler.reproductionNumberR0.toFixed(2)}</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Impact Velocity</span>
                    <span className="text-cern-cyan font-semibold">{kessler.meanCollisionVelocityKmS.toFixed(1)} km/s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Annual Risk</span>
                    <span className="text-amber-300 font-semibold">{kessler.annualCollisionProbPct.toFixed(1)}%</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">20-Yr Debris</span>
                    <span className="text-white font-semibold">{kessler.projectedFragmentsYear20.toLocaleString()}</span>
                  </div>
                </>
              )}
            </div>

            {/* Scientific Intuition & Principle Verdict */}
            <div
              className={`p-3 border-2 border-black text-xs font-sans flex items-start gap-2 ${
                (mode === 'lensing' && lensing.capturesPhoton) ||
                (mode === 'wormhole' && !wormhole.stableThroat) ||
                (mode === 'spaghettification' && tidal.disruptionActive) ||
                (mode === 'space-weather' && spaceWeather.geoSatExposed) ||
                (mode === 'kessler' && kessler.kesslerRunaway) ||
                (mode === 'pulsar-stars' && pulsar.collapsesToBlackHole)
                  ? 'bg-amber-950/85 text-amber-100'
                  : 'bg-emerald-950/85 text-emerald-100'
              }`}
            >
              {(mode === 'lensing' && lensing.capturesPhoton) ||
              (mode === 'wormhole' && !wormhole.stableThroat) ||
              (mode === 'spaghettification' && tidal.disruptionActive) ||
              (mode === 'space-weather' && spaceWeather.geoSatExposed) ||
              (mode === 'kessler' && kessler.kesslerRunaway) ||
              (mode === 'pulsar-stars' && pulsar.collapsesToBlackHole) ? (
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <div>
                <strong className="font-mono block mb-0.5">
                  {mode === 'lensing' && 'Why Zero-Mass Light Bends Around Stars & Black Holes'}
                  {mode === 'black-hole' && 'Einstein Time Dilation & Relativistic Doppler Beaming'}
                  {mode === 'kerr-bh' && 'Kerr Frame-Dragging & Blandford-Znajek / Penrose Jet Energy'}
                  {mode === 'wormhole' &&
                    (wormhole.stableThroat
                      ? 'Exotic Negative Energy Keeps the Morris-Thorne Portal Traversable'
                      : 'Positive-Energy Instability: Throat Pinches Into Black Hole')}
                  {mode === 'lagrange-orbits' && 'Five Cosmic Balance Points (L1–L5) & Two-Burn Hohmann Efficiency'}
                  {mode === 'supernova' && `Chandrasekhar Iron-Core Fate: ${supernova.remnantType}`}
                  {mode === 'spaghettification' && `Tidal Horizon Check: ${tidal.regime}`}
                  {mode === 'exoplanets' && `Photometric Transit Detection: ${exoplanet.habitabilityZone}`}
                  {mode === 'alcubierre' && 'Contract Ahead, Expand Behind: Local Flat Bubble Geometry'}
                  {mode === 'space-weather' && `Geomagnetic Shield Status: ${spaceWeather.stormScale}`}
                  {mode === 'kessler' && (kessler.kesslerRunaway ? 'KESSLER CASCADE RUNAWAY THRESHOLD EXCEEDED (R₀ ≥ 1)' : 'Orbital Debris Shell Below Cascade Threshold')}
                  {mode === 'gw-merger' && 'Quadrupole Spacetime Ripples Confirmed by LIGO'}
                  {mode === 'pulsar-stars' &&
                    (pulsar.collapsesToBlackHole
                      ? 'TOV Mass Limit Exceeded (> 2.17 M☉): Collapses Into Black Hole!'
                      : 'Neutron Degeneracy Supports Rapid Millisecond Pulsar')}
                  {mode === 'cosmos-hawking' && 'Quantum Vacuum Fluctuations & Expanding Metric Redshift'}
                </strong>
                <span>
                  {mode === 'lensing' &&
                    'Light always flies as straight as possible—but massive stars warp spacetime itself, so "straight" paths curve inward. Half the bend comes from slowed time; the other half from curved space!'}
                  {mode === 'black-hole' &&
                    `At ${observerRadiusRs.toFixed(2)} r_s, 1 second on your wristwatch equals ${(1 / Math.max(0.01, bh.timeDilationFactor)).toFixed(2)} seconds back on Earth!`}
                  {mode === 'kerr-bh' &&
                    `Spinning at a* = ${kerrSpinAStar.toFixed(3)} shrinks the prograde stable disk edge down to ${kerr.progradeIscoRg.toFixed(2)} r_g and makes ${kerr.penroseExtractablePct.toFixed(1)}% of total rotational mass energy extractable from the Ergosphere!`}
                  {mode === 'wormhole' &&
                    'General Relativity allows wormhole tunnels math-wise, yet ordinary positive energy pinches them shut before anything crosses—demanding quantum negative stress-energy (ρ + p < 0).'}
                  {mode === 'lagrange-orbits' &&
                    `Circular speed at ${startOrbitKm} km is ${lagrange.orbitalVelocityKmS.toFixed(2)} km/s (${lagrange.orbitalPeriodHours.toFixed(2)} h orbit); hopping via elliptical Hohmann transfer to ${targetOrbitKm.toLocaleString()} km costs Δv = ${lagrange.hohmannTotalDeltaVKmS.toFixed(2)} km/s, while JWST hovers at Sun–Earth L2 (${lagrange.sunEarthL2DistanceMillionKm.toFixed(2)}M km).`}
                  {mode === 'supernova' &&
                    `A ${starMassSolar.toFixed(1)} M☉ star burns ${Math.round(supernova.mainSequenceLifetimeMyr).toLocaleString()} Myr before yielding a ${supernova.remnantMassSolar.toFixed(2)} M☉ ${supernova.remnantType} (${supernova.triggersCoreCollapse ? `blast ~${Math.round(supernova.shockSpeedKmS).toLocaleString()} km/s` : 'gentle outer envelope shedding'}).`}
                  {mode === 'spaghettification' &&
                    `At ${Math.round(tidalDistKm).toLocaleString()} km from a ${tidalBhSolar.toLocaleString()} M☉ hole, differential 1/r³ pull is ${tidal.tidalGradientG > 1000 ? tidal.tidalGradientG.toExponential(1) : tidal.tidalGradientG.toFixed(1)} g across the ${tidalObj} (disruption occurs ${tidal.spaghettifiesOutsideHorizon ? 'OUTSIDE' : 'safely INSIDE'} r_s = ${Math.round(tidal.schwarzschildRadiusKm).toLocaleString()} km).`}
                  {mode === 'exoplanets' &&
                    `Orbiting at ${exoplanet.semiMajorAxisAu.toFixed(2)} AU dims the star by ${exoplanet.transitDepthPpm.toFixed(0)} ppm while inducing ${exoplanet.radialVelocityWobbleMS.toFixed(2)} m/s star wobble (Goldilocks band: ${exoplanet.habitableInnerAu.toFixed(2)}–${exoplanet.habitableOuterAu.toFixed(2)} AU).`}
                  {mode === 'alcubierre' &&
                    `Riding an effective ${warp.warpFactorC.toFixed(1)}c bubble with ${warpSigmaM.toFixed(1)} m wall thickness cuts Proxima Centauri to ${Math.round(warp.proximaCentauriDays)} days while preserving dτ/dt = 1.000 flat local time.`}
                  {mode === 'space-weather' &&
                    `At ${cmeSpeedKmS} km/s and Bz = ${bzSouthNt} nT, CME ram pressure (${spaceWeather.ramPressureNPa.toFixed(1)} nPa) compresses Earth’s magnetopause to ${spaceWeather.magnetopauseEarthRadii.toFixed(1)} R_E and expands Auroras to ±${Math.round(spaceWeather.auroraLatitudeDeg)}° latitude.`}
                  {mode === 'kessler' &&
                    `With ${kesslerSats.toLocaleString()} satellites at ${kesslerAltKm} km (${kesslerDeorbitYrs}-yr deorbit rule), reproduction ratio R₀ = ${kessler.reproductionNumberR0.toFixed(2)} projects ~${kessler.projectedFragmentsYear20.toLocaleString()} fragments over 20 years.`}
                  {mode === 'gw-merger' &&
                    `As two black holes spiral inward at ${gwSepKm} km, spacetime itself ripples at ${gw.frequencyHz.toFixed(1)} Hz—radiating ${gw.gwLuminosityWatts.toExponential(1)} W while stretching Earth mirrors by ΔL/L ≈ ${gw.strainAt100Mpc.toExponential(1)}.`}
                  {mode === 'pulsar-stars' &&
                    `Compressing ${pulsarMassSolar.toFixed(2)} Suns into ${pulsarRadiusKm} km packs ${(pulsar.teaspoonMetricTons / 1e9).toFixed(2)} billion tons per teaspoon with escape speed ${(pulsar.escapeFractionC * 100).toFixed(1)}% of c!`}
                  {mode === 'cosmos-hawking' &&
                    'Galaxies do not blast through empty space—space stretches between them, lengthening photon wavelengths into the infrared while black holes slowly evaporate via virtual pairs.'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black text-[11px] font-mono text-text-muted">
            <Link href="/learn?tab=glossary&term=gravitational-lensing" className="text-cern-cyan hover:underline flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> Read Full End-to-End Glossary Dossiers
            </Link>
            <button
              type="button"
              onClick={() => setMode('cosmic')}
              className="text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Open Early Universe Big-Bang QGP inside this Hub</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
      </div>
      ) : (
        <div>
          {mode === 'solar-system' && <SolarSystemLab />}
          {mode === 'cosmic' && <CosmicHistoryLab />}
          {mode === 'dark-matter' && <DarkMatterHaloscope />}
          {mode === 'antimatter' && <AntimatterSimulator />}
        </div>
      )}
    </div>
  );
};
