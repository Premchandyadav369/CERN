'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  LiveDonkiCme,
  LiveEpicFrame,
  LiveEonetEvent,
  LiveExoplanetItem,
  LiveNasaImageItem,
  LiveNeoItem,
} from '@/app/api/nasa-live/route';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { TelemetryChart } from '@/components/ui/TelemetryChart';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import { formatSpeed, formatTempFromC } from '@/lib/units';
import { handleTablistKeyDown } from '@/lib/a11y';
import {
  drawAdditiveGlowDot,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawLuminousStarfield,
  drawPhosphorCurve,
  drawVectorArrow,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  Flame,
  Orbit,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Rocket,
  ShieldAlert,
  Sparkles,
  Telescope,
} from 'lucide-react';

export interface NasaLivePayload {
  status: string;
  fetchedAt: string;
  imageQuery: string;
  liveSources: {
    epic: boolean;
    neo: boolean;
    jplCad: boolean;
    eonet: boolean;
    exoplanets: boolean;
    donkiCme: boolean;
    images: boolean;
    noaaKp: boolean;
    solarF107: boolean;
  };
  epic: LiveEpicFrame;
  neoCount: number;
  neos: LiveNeoItem[];
  eonet: LiveEonetEvent[];
  exoplanets: LiveExoplanetItem[];
  cmes: LiveDonkiCme[];
  images: LiveNasaImageItem[];
  kp: {
    latestKp: number;
    solarFluxSfu: number;
    stormState: string;
  };
}

type SimMode = 'neo-defense' | 'donki-cme' | 'exoplanet-live' | 'dscovr-dsn' | 'artemis-end-to-end';

const RF_BANDS = [
  { id: 'S', label: 'S-Band (2.25 GHz)', freqGhz: 2.25, color: '#FBBF24', rgb: '251, 191, 36' },
  { id: 'X', label: 'X-Band (8.40 GHz)', freqGhz: 8.4, color: '#00E5FF', rgb: '0, 229, 255' },
  { id: 'Ka', label: 'Ka-Band (32.0 GHz)', freqGhz: 32.0, color: '#C084FC', rgb: '192, 132, 252' },
] as const;

const ARTEMIS_PHASES = [
  { min: 0, max: 14, name: '01 · SLS Core + Solid Boosters Liftoff', altKm: 85, speedKmS: 4.8, state: 'MAX-Q ASCENT' },
  { min: 14, max: 30, name: '02 · ICPS Translunar Injection (TLI)', altKm: 2400, speedKmS: 10.85, state: 'TLI BURN' },
  { min: 30, max: 52, name: '03 · Cislunar Coast → Moon Gravity Well', altKm: 265000, speedKmS: 1.45, state: 'COAST ARC' },
  { min: 52, max: 70, name: '04 · NRHO Halo & HLS Lunar Descent', altKm: 384400, speedKmS: 1.68, state: 'LUNAR OPS' },
  { min: 70, max: 86, name: '05 · Trans-Earth Injection (TEI Return)', altKm: 190000, speedKmS: 3.1, state: 'RETURN LEG' },
  { min: 86, max: 101, name: '06 · Orion Skip Re-Entry & Splashdown', altKm: 75, speedKmS: 11.08, state: '11.1 KM/S PLASMA' },
];

/** Renders a realistic limb-darkened star / Sun with animated corona loops & rays */
function drawRealisticStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  t: number,
  palette: { core: string; mid: string; rim: string; glowRgb: string }
) {
  ctx.save();
  drawAdditiveGlowDot(ctx, x, y, r * 2.5, palette.glowRgb, 0.72);
  // Subtle rotating solar corona streamers
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2 + t * 0.22;
    const tip = r * (1.28 + 0.18 * Math.sin(t * 2.4 + i * 1.9));
    ctx.strokeStyle = `rgba(${palette.glowRgb}, 0.28)`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(ang) * r * 0.92, y + Math.sin(ang) * r * 0.92);
    ctx.lineTo(x + Math.cos(ang) * tip, y + Math.sin(ang) * tip);
    ctx.stroke();
  }
  const grad = ctx.createRadialGradient(x - r * 0.15, y - r * 0.15, r * 0.08, x, y, r);
  grad.addColorStop(0, palette.core);
  grad.addColorStop(0.58, palette.mid);
  grad.addColorStop(0.92, palette.rim);
  grad.addColorStop(1, 'rgba(234, 88, 12, 0.95)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Renders Earth with ocean gradient, clipped landmass silhouettes, and Rayleigh atmosphere rim */
function drawEarthSphere(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save();
  drawAdditiveGlowDot(ctx, x, y, r * 1.75, '56, 189, 248', 0.45);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();

  const ocean = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.08, x, y, r);
  ocean.addColorStop(0, '#BAE6FD');
  ocean.addColorStop(0.28, '#0EA5E9');
  ocean.addColorStop(0.75, '#0369A1');
  ocean.addColorStop(1, '#082F49');
  ctx.fillStyle = ocean;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);

  // Subtle stylized landmass bands + clouds
  ctx.fillStyle = 'rgba(52, 211, 153, 0.36)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.28, y - r * 0.18, r * 0.34, r * 0.22, -0.35, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.26, y + r * 0.22, r * 0.28, r * 0.3, 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
  ctx.beginPath();
  ctx.ellipse(x + r * 0.1, y - r * 0.45, r * 0.48, r * 0.11, 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Soft night terminator shading on lower-right limb
  const night = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  night.addColorStop(0, 'rgba(0,0,0,0)');
  night.addColorStop(0.65, 'rgba(2,6,23,0.12)');
  night.addColorStop(1, 'rgba(2,6,23,0.68)');
  ctx.fillStyle = night;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();

  // Crisp Rayleigh atmospheric limb ring
  ctx.save();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.78)';
  ctx.lineWidth = Math.max(1.2, r * 0.08);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Renders Moon with highland/mare shading */
function drawMoonSphere(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save();
  const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.08, x, y, r);
  grad.addColorStop(0, '#F8FAFC');
  grad.addColorStop(0.45, '#CBD5E1');
  grad.addColorStop(1, '#334155');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Maria dark patches
  ctx.fillStyle = 'rgba(51, 65, 85, 0.45)';
  ctx.beginPath();
  ctx.arc(x - r * 0.25, y - r * 0.15, r * 0.22, 0, Math.PI * 2);
  ctx.arc(x + r * 0.18, y + r * 0.2, r * 0.16, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(226, 232, 240, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export const NasaRealTimeSimLab: React.FC<{
  data: NasaLivePayload | null;
  loading: boolean;
  onRefresh: () => void;
}> = ({ data, loading, onRefresh }) => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const unitSystem = useGlobalStore((s) => s.unitSystem);
  const [simMode, setSimMode] = useState<SimMode>('neo-defense');
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const modeParam = new URLSearchParams(window.location.search).get('mode') as SimMode | null;
    if (modeParam && ['neo-defense', 'donki-cme', 'exoplanet-live', 'dscovr-dsn', 'artemis-end-to-end'].includes(modeParam)) {
      setSimMode(modeParam);
    }
  }, []);

  const handleSimModeChange = (next: SimMode) => {
    setSimMode(next);
    if (typeof window !== 'undefined') {
      const u = new URL(window.location.href);
      u.searchParams.set('mode', next);
      window.history.replaceState(null, '', u.toString());
    }
  };

  // 1) NEO + JPL CAD Defense
  const neos = useMemo(() => data?.neos ?? [], [data?.neos]);
  const [selectedNeoIdx, setSelectedNeoIdx] = useState(0);
  const activeNeo = neos[selectedNeoIdx] ?? neos[0];
  const [diamM, setDiamM] = useState(72);
  const [velKmS, setVelKmS] = useState(11.1);
  const [missLd, setMissLd] = useState(12.0);
  const [dartDvMmS, setDartDvMmS] = useState(2.8);
  const [leadYears, setLeadYears] = useState(4.5);

  useEffect(() => {
    if (!activeNeo) return;
    setDiamM(Math.max(10, Math.min(500, Math.round((activeNeo.diameterMinM + activeNeo.diameterMaxM) * 0.5))));
    setVelKmS(Math.max(5, Math.min(45, activeNeo.velocityKmS)));
    setMissLd(Math.min(120, Math.max(0.1, activeNeo.missLunar)));
  }, [activeNeo]);

  const neoMetrics = useMemo(() => {
    const r = Math.max(1, diamM) * 0.5;
    const massKg = (4 / 3) * Math.PI * r ** 3 * 2600;
    const kineticJ = 0.5 * massKg * (velKmS * 1000) ** 2;
    const energyMtTnt = kineticJ / 4.184e15;
    const deflectionKm = (3 * (dartDvMmS * 1e-3) * (leadYears * 365.25 * 86400)) / 1000;
    const baseMissKm = missLd * 384400;
    return { massKg, energyMtTnt, deflectionKm, baseMissKm };
  }, [diamM, velKmS, missLd, dartDvMmS, leadYears]);

  // 2) Live NASA DONKI CME Propagation
  const cmes = useMemo(() => data?.cmes ?? [], [data?.cmes]);
  const [selectedCmeIdx, setSelectedCmeIdx] = useState(0);
  const activeCme = cmes[selectedCmeIdx] ?? cmes[0];
  const [cmeSpeedKmS, setCmeSpeedKmS] = useState(420);
  const [cmeHalfAngleDeg, setCmeHalfAngleDeg] = useState(22);
  const [cmeDensityCm3, setCmeDensityCm3] = useState(14);

  useEffect(() => {
    if (!activeCme) return;
    setCmeSpeedKmS(Math.max(250, Math.min(2600, activeCme.speedKmS)));
    setCmeHalfAngleDeg(Math.max(8, Math.min(60, activeCme.halfAngleDeg)));
  }, [activeCme]);

  const cmeMetrics = useMemo(() => {
    const transitHours = 149_597_871 / (Math.max(200, cmeSpeedKmS) * 3600);
    const ramPressureNpa = (cmeDensityCm3 * 1e6) * 1.6726e-27 * (cmeSpeedKmS * 1000) ** 2 * 1e9;
    const standoffRe = Math.max(4.2, Math.min(13.5, 10.7 * Math.pow(2.0 / Math.max(0.4, ramPressureNpa), 1 / 6)));
    const geoCompressed = standoffRe <= 6.6;
    return { transitHours, ramPressureNpa, standoffRe, geoCompressed };
  }, [cmeSpeedKmS, cmeDensityCm3]);

  // 3) Live NASA Exoplanet Archive (TESS / JWST)
  const exoplanets = useMemo(() => data?.exoplanets ?? [], [data?.exoplanets]);
  const [selectedExoIdx, setSelectedExoIdx] = useState(0);
  const activeExo = exoplanets[selectedExoIdx] ?? exoplanets[0];
  const [exoRadiusRe, setExoRadiusRe] = useState(1.39);
  const [starRadiusRsun, setStarRadiusRsun] = useState(1.0);
  const [exoPeriodDays, setExoPeriodDays] = useState(5.85);
  const [exoEqTempK, setExoEqTempK] = useState(1338);

  useEffect(() => {
    if (!activeExo) return;
    setExoRadiusRe(Math.max(0.5, Math.min(20, activeExo.radiusEarth)));
    setExoPeriodDays(Math.max(0.5, Math.min(400, activeExo.periodDays)));
    setExoEqTempK(Math.max(120, Math.min(2400, activeExo.eqTempK)));
  }, [activeExo]);

  const exoMetrics = useMemo(() => {
    const ratio = exoRadiusRe / (starRadiusRsun * 109.1);
    const transitDipPct = ratio ** 2 * 100;
    const transitPpm = ratio ** 2 * 1e6;
    const isHabitableTemp = exoEqTempK >= 180 && exoEqTempK <= 320;
    return { transitDipPct, transitPpm, isHabitableTemp };
  }, [exoRadiusRe, starRadiusRsun, exoEqTempK]);

  // 4) DSCOVR L1 + Deep Space Network RF Link
  const [distAu, setDistAu] = useState(0.01);
  const [bandId, setBandId] = useState<'S' | 'X' | 'Ka'>('X');
  const [dishMeters, setDishMeters] = useState<34 | 70>(70);
  const [txWatts, setTxWatts] = useState(40);

  const computeDsnStats = (dAu: number, bId: 'S' | 'X' | 'Ka', dMeters: 34 | 70, txW: number) => {
    const band = RF_BANDS.find((b) => b.id === bId) ?? RF_BANDS[1];
    const distKm = Math.max(400, dAu * 149_597_870.7);
    const oneWaySec = distKm / 299792.458;
    const lambdaM = 299792458 / (band.freqGhz * 1e9);
    const fsplDb = 20 * Math.log10((4 * Math.PI * distKm * 1000) / lambdaM);
    const rxGainDb = 10 * Math.log10(0.62 * ((Math.PI * dMeters) / lambdaM) ** 2);
    const rxPowerDbm =
      10 * Math.log10(txW * 1000) + (band.id === 'Ka' ? 48 : band.id === 'X' ? 42 : 34) + rxGainDb - fsplDb;
    const snrMarginHz = rxPowerDbm - (-174 + 10 * Math.log10(25 / 290)) - 6;
    const bitrateBps = Math.max(40, Math.min(150_000_000, Math.pow(10, snrMarginHz / 10)));
    return { band, distKm, oneWaySec, fsplDb, bitrateBps };
  };

  const dsnMetrics = useMemo(
    () => computeDsnStats(distAu, bandId, dishMeters, txWatts),
    [distAu, bandId, dishMeters, txWatts]
  );

  // 5) Artemis End-to-End Flight Director
  const [missionPct, setMissionPct] = useState(38);
  const [tliDvKmS, setTliDvKmS] = useState(3.15);
  const [autoAdvanceMission, setAutoAdvanceMission] = useState(true);
  const kpNow = data?.kp.latestKp ?? 2.33;

  const artemisMetrics = useMemo(() => {
    const phase =
      ARTEMIS_PHASES.find((p) => missionPct >= p.min && missionPct < p.max) ??
      ARTEMIS_PHASES[ARTEMIS_PHASES.length - 1];
    const tliSufficient = tliDvKmS >= 3.08;
    const radMsvHr = 0.045 * (1 + Math.max(0, kpNow - 2) * 0.45) * (phase.altKm > 40000 ? 1.5 : 0.4);
    const heatFluxWcm2 =
      missionPct >= 86
        ? Math.max(120, Math.round(980 * Math.sin(((missionPct - 86) / 15) * Math.PI)))
        : 0;
    return { phase, tliSufficient, radMsvHr, heatFluxWcm2 };
  }, [missionPct, tliDvKmS, kpNow]);

  // Calibrated mode-specific TelemetryChart data below the animated viewport
  const chartModel = useMemo(() => {
    if (simMode === 'neo-defense') {
      const pts = Array.from({ length: 24 }, (_, i) => {
        const yrs = 0.5 + (i / 23) * 14.5;
        const db = (3 * (dartDvMmS * 1e-3) * (yrs * 365.25 * 86400)) / 1000;
        return { x: yrs, y: Math.min(20000, db) };
      });
      return {
        title: 'DART Deflection Shift Δb (km) vs Warning Lead Time',
        legend: `Δb = +${neoMetrics.deflectionKm.toFixed(0)} km`,
        points: pts,
        xRange: [0.5, 15] as [number, number],
        yRange: [0, 15000] as [number, number],
        xTicks: [
          { value: 0.5, label: '0.5y' },
          { value: 4, label: '4y' },
          { value: 8, label: '8y' },
          { value: 12, label: '12y' },
          { value: 15, label: '15y' },
        ],
        yTicks: [
          { value: 0, label: '0' },
          { value: 6371, label: '6.4k' },
          { value: 10000, label: '10k' },
          { value: 15000, label: '15k' },
        ],
        xUnit: 'Lead Time (yr)',
        yUnit: 'km',
        logX: false,
        threshold: { y: 6371, label: '1 R⊕ (6,371 km Earth Radius)', color: '#00FF66' },
        cursor: {
          x: leadYears,
          y: Math.min(15000, neoMetrics.deflectionKm),
          label: `${leadYears}y → ${neoMetrics.deflectionKm.toFixed(0)} km`,
        },
        color: '#00E5FF',
      };
    }

    if (simMode === 'donki-cme') {
      const pts = Array.from({ length: 28 }, (_, i) => {
        const v = 250 + (i / 27) * 2350;
        const pRam = (cmeDensityCm3 * 1e6) * 1.6726e-27 * (v * 1000) ** 2 * 1e9;
        const rMp = Math.max(4.0, Math.min(13.5, 10.7 * Math.pow(2.0 / Math.max(0.4, pRam), 1 / 6)));
        return { x: v, y: rMp };
      });
      return {
        title: 'Magnetopause Standoff Radius R_mp vs CME Shock Speed',
        legend: `R_mp = ${cmeMetrics.standoffRe.toFixed(2)} R⊕`,
        points: pts,
        xRange: [250, 2600] as [number, number],
        yRange: [4, 13.5] as [number, number],
        xTicks: [
          { value: 300, label: '300' },
          { value: 900, label: '900' },
          { value: 1500, label: '1500' },
          { value: 2100, label: '2100' },
          { value: 2600, label: '2600' },
        ],
        yTicks: [
          { value: 4, label: '4 R⊕' },
          { value: 6.6, label: '6.6 GEO' },
          { value: 10, label: '10 R⊕' },
          { value: 13.5, label: '13.5' },
        ],
        xUnit: 'CME Speed (km/s)',
        yUnit: 'R⊕',
        logX: false,
        threshold: { y: 6.6, label: 'GEO Ring Danger (6.6 R⊕)', color: '#FF0055' },
        cursor: {
          x: cmeSpeedKmS,
          y: cmeMetrics.standoffRe,
          label: `${cmeSpeedKmS} km/s · ${cmeMetrics.standoffRe.toFixed(1)} R⊕`,
        },
        color: '#FBBF24',
      };
    }

    if (simMode === 'exoplanet-live') {
      // Auto-scaled transit dip chart in ppm drop so tiny 160 ppm dips & giant 10,000 ppm dips both fill cleanly!
      const dipPpm = Math.max(10, exoMetrics.transitPpm);
      const scaleMaxPpm = Math.max(100, Math.ceil((dipPpm * 1.35) / 10) * 10);
      const pts = Array.from({ length: 65 }, (_, i) => {
        const phase = -0.18 + (i / 64) * 0.36;
        const dNorm = Math.abs(phase) / 0.058;
        const fluxDropPpm = dipPpm * Math.exp(-Math.pow(dNorm, 4.2));
        return { x: phase, y: -fluxDropPpm };
      });
      return {
        title: `Auto-Scaled TESS/JWST Photometric Transit Curve (ΔF = ${dipPpm.toFixed(0)} ppm)`,
        legend: `${activeExo?.name ?? 'Exoplanet'} · ${(exoMetrics.transitDipPct).toFixed(4)}%`,
        points: pts,
        xRange: [-0.18, 0.18] as [number, number],
        yRange: [-scaleMaxPpm, Math.round(scaleMaxPpm * 0.12)] as [number, number],
        xTicks: [
          { value: -0.15, label: '-0.15' },
          { value: -0.06, label: 'T1' },
          { value: 0, label: '0.0 Mid' },
          { value: 0.06, label: 'T4' },
          { value: 0.15, label: '+0.15' },
        ],
        yTicks: [
          { value: -scaleMaxPpm, label: `-${scaleMaxPpm}` },
          { value: -Math.round(scaleMaxPpm * 0.5), label: `-${Math.round(scaleMaxPpm * 0.5)}` },
          { value: 0, label: '0 ppm' },
        ],
        xUnit: 'Orbital Phase',
        yUnit: 'ΔFlux (ppm)',
        logX: false,
        threshold: { y: 0, label: 'Stellar Baseline (1.0000 Flux)', color: '#94A3B8' },
        cursor: {
          x: 0,
          y: -dipPpm,
          label: `Mid-Transit -${dipPpm.toFixed(0)} ppm`,
        },
        color: '#34D399',
      };
    }

    if (simMode === 'dscovr-dsn') {
      const pts = Array.from({ length: 28 }, (_, i) => {
        const dAu = Math.pow(10, -2 + (i / 27) * 4.24); // 0.01 -> 173.8 AU
        const stats = computeDsnStats(dAu, bandId, dishMeters, txWatts);
        return { x: dAu, y: Math.log10(Math.max(10, stats.bitrateBps)) };
      });
      return {
        title: `DSN ${dishMeters}m ${bandId}-Band Downlink Bitrate (log10 bps) vs Range`,
        legend:
          dsnMetrics.bitrateBps >= 1e6
            ? `${(dsnMetrics.bitrateBps / 1e6).toFixed(2)} Mbps`
            : dsnMetrics.bitrateBps >= 1e3
            ? `${(dsnMetrics.bitrateBps / 1e3).toFixed(1)} kbps`
            : `${dsnMetrics.bitrateBps.toFixed(0)} bps`,
        points: pts,
        xRange: [0.01, 175] as [number, number],
        yRange: [1.5, 8.3] as [number, number],
        xTicks: [
          { value: 0.01, label: '0.01 L1' },
          { value: 0.1, label: '0.1' },
          { value: 1, label: '1 AU' },
          { value: 10, label: '10' },
          { value: 173, label: '173 V1' },
        ],
        yTicks: [
          { value: 2, label: '100 bps' },
          { value: 4, label: '10 kbps' },
          { value: 6, label: '1 Mbps' },
          { value: 8, label: '100M' },
        ],
        xUnit: 'Range (log AU)',
        yUnit: 'Rate',
        logX: true,
        threshold: { y: 3, label: 'Telemetry Lock Floor (~1 kbps)', color: '#FBBF24' },
        cursor: {
          x: distAu,
          y: Math.log10(Math.max(10, dsnMetrics.bitrateBps)),
          label: `${distAu} AU`,
        },
        color: RF_BANDS.find((b) => b.id === bandId)?.color ?? '#00E5FF',
      };
    }

    // Artemis End-to-End Mission Speed Profile
    const pts = Array.from({ length: 35 }, (_, i) => {
      const pct = (i / 34) * 100;
      const spd =
        pct < 14
          ? 1.2 + (pct / 14) * 6.6
          : pct < 26
          ? 7.8 + Math.sin(((pct - 14) / 12) * Math.PI) * 3.1
          : pct < 54
          ? Math.max(1.4, 7.6 - (pct - 26) * 0.22)
          : pct < 72
          ? 1.68
          : pct < 88
          ? 1.68 + ((pct - 72) / 16) * 9.4
          : Math.max(0.2, 11.08 * (1 - (pct - 88) / 13));
      return { x: pct, y: spd };
    });
    return {
      title: 'Artemis Orion Mission Speed Profile (0% Launch → 100% Splashdown)',
      legend: `${artemisMetrics.phase.speedKmS.toFixed(2)} km/s`,
      points: pts,
      xRange: [0, 100] as [number, number],
      yRange: [0, 12] as [number, number],
      xTicks: [
        { value: 0, label: '0%' },
        { value: 20, label: 'TLI' },
        { value: 58, label: 'NRHO' },
        { value: 88, label: 'Entry' },
        { value: 100, label: '100%' },
      ],
      yTicks: [
        { value: 0, label: '0' },
        { value: 4, label: '4' },
        { value: 8, label: '8' },
        { value: 11.2, label: '11.2' },
      ],
      xUnit: 'Mission Elapsed (%)',
      yUnit: 'km/s',
      logX: false,
      threshold: { y: 11.0, label: 'Skip Re-Entry Corridor (11.1 km/s)', color: '#FF5500' },
      cursor: {
        x: missionPct,
        y: artemisMetrics.phase.speedKmS,
        label: `MET ${Math.round(missionPct)}%`,
      },
      color: '#00E5FF',
    };
  }, [
    simMode,
    dartDvMmS,
    leadYears,
    neoMetrics.deflectionKm,
    cmeDensityCm3,
    cmeSpeedKmS,
    cmeMetrics.standoffRe,
    exoMetrics.transitPpm,
    exoMetrics.transitDipPct,
    activeExo?.name,
    bandId,
    dishMeters,
    txWatts,
    distAu,
    dsnMetrics.bitrateBps,
    artemisMetrics.phase.speedKmS,
    missionPct,
  ]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);
  const stateRef = useRef({
    simMode,
    isPlaying,
    reduceMotion,
    neoMetrics,
    diamM,
    velKmS,
    missLd,
    dartDvMmS,
    cmeSpeedKmS,
    cmeHalfAngleDeg,
    cmeMetrics,
    activeExo,
    exoRadiusRe,
    exoPeriodDays,
    starRadiusRsun,
    exoEqTempK,
    exoMetrics,
    dsnMetrics,
    epic: data?.epic ?? null,
    missionPct,
    autoAdvanceMission,
    artemisMetrics,
  });
  stateRef.current = {
    simMode,
    isPlaying,
    reduceMotion,
    neoMetrics,
    diamM,
    velKmS,
    missLd,
    dartDvMmS,
    cmeSpeedKmS,
    cmeHalfAngleDeg,
    cmeMetrics,
    activeExo,
    exoRadiusRe,
    exoPeriodDays,
    starRadiusRsun,
    exoEqTempK,
    exoMetrics,
    dsnMetrics,
    epic: data?.epic ?? null,
    missionPct,
    autoAdvanceMission,
    artemisMetrics,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      visible = v;
    });

    let raf = 0;
    let lastTs = performance.now();
    let missionAcc = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      raf = requestAnimationFrame(frame);
      if (!visible) return;

      const s = stateRef.current;
      if (s.isPlaying && !s.reduceMotion) {
        phaseRef.current += dt;
        if (s.simMode === 'artemis-end-to-end' && s.autoAdvanceMission) {
          missionAcc += dt;
          if (missionAcc > 0.08) {
            missionAcc = 0;
            setMissionPct((prev) => (prev >= 100 ? 0 : Number((prev + 0.35).toFixed(2))));
          }
        }
      }

      const vp = setupHiDpiCanvas(canvas, 700, 390);
      if (!vp) return;
      const { ctx, width, height } = vp;
      const t = phaseRef.current;

      drawCernGridBackdrop(ctx, width, height, { showCrosshair: false, gridStep: 32, showScanlines: true });
      drawLuminousStarfield(ctx, 10, 10, width - 20, height - 20, t * 0.45, 72, 2026);

      if (s.simMode === 'neo-defense') {
        const cx = width * 0.38;
        const cy = height * 0.54;
        const moonOrbitR = Math.min(width, height) * 0.35;
        ctx.save();

        // Gravity well & Moon 1.0 LD orbit ring
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.14)';
        ctx.lineWidth = 1;
        for (const frac of [0.38, 0.68]) {
          ctx.beginPath();
          ctx.arc(cx, cy, moonOrbitR * frac, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, moonOrbitR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        drawEarthSphere(ctx, cx, cy, 22);
        drawCanvasTag(ctx, cx, cy + 34, 'EARTH (R⊕ = 6,371 km)', '#E0F2FE', 'center', 'rgba(56,189,248,0.45)');

        const mAng = t * 0.35 - 0.6;
        const mx = cx + Math.cos(mAng) * moonOrbitR;
        const my = cy + Math.sin(mAng) * moonOrbitR;
        drawMoonSphere(ctx, mx, my, 8.5);
        drawCanvasTag(ctx, mx + (Math.cos(mAng) >= 0 ? 12 : -12), my, 'MOON (1.0 LD)', '#CBD5E1', Math.cos(mAng) >= 0 ? 'left' : 'right');

        const normBase = Math.min(1.38, Math.max(0.16, Math.log10(s.missLd + 1.2) * 0.72));
        const shiftNorm = Math.min(0.42, (s.neoMetrics.deflectionKm / Math.max(4000, s.neoMetrics.baseMissKm)) * 0.8 + s.dartDvMmS * 0.035);
        const yPassBase = cy - moonOrbitR * normBase * 0.72;
        const yPassDefl = yPassBase - moonOrbitR * shiftNorm;

        // Approach Uncertainty Corridor Cone
        ctx.fillStyle = 'rgba(251, 191, 36, 0.08)';
        ctx.beginPath();
        ctx.moveTo(30, yPassBase + 54);
        ctx.quadraticCurveTo(cx, yPassBase - 26, width - 25, yPassBase - 42);
        ctx.lineTo(width - 25, yPassBase - 8);
        ctx.quadraticCurveTo(cx, yPassBase + 4, 30, yPassBase + 72);
        ctx.closePath();
        ctx.fill();

        // Nominal Un-deflected Trajectory
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(30, yPassBase + 62);
        ctx.quadraticCurveTo(cx, yPassBase - 12, width - 25, yPassBase - 24);
        ctx.stroke();
        ctx.setLineDash([]);

        // Post-DART Deflected Phosphor Trajectory
        const deflPts = Array.from({ length: 28 }, (_, i) => {
          const u = i / 27;
          const p0x = 30, p0y = yPassBase + 62;
          const p1x = cx, p1y = yPassDefl - 18;
          const p2x = width - 25, p2y = yPassDefl - 56;
          return {
            x: (1 - u) ** 2 * p0x + 2 * (1 - u) * u * p1x + u ** 2 * p2x,
            y: (1 - u) ** 2 * p0y + 2 * (1 - u) * u * p1y + u ** 2 * p2y,
          };
        });
        drawPhosphorCurve(ctx, deflPts, '#00E5FF', 2.4, 0.95);

        // Moving NEO + DART Impact Intercept Flash
        const u = (t * (0.14 + s.velKmS * 0.008)) % 1;
        const p0x = 30, p0y = yPassBase + 62;
        const p1x = cx, p1y = yPassDefl - 18;
        const p2x = width - 25, p2y = yPassDefl - 56;
        const ax = (1 - u) ** 2 * p0x + 2 * (1 - u) * u * p1x + u ** 2 * p2x;
        const ay = (1 - u) ** 2 * p0y + 2 * (1 - u) * u * p1y + u ** 2 * p2y;

        // DART intercept pulse ring near u = 0.28
        const dartIx = (1 - 0.26) ** 2 * p0x + 2 * (1 - 0.26) * 0.26 * p1x + 0.26 ** 2 * p2x;
        const dartIy = (1 - 0.26) ** 2 * p0y + 2 * (1 - 0.26) * 0.26 * p1y + 0.26 ** 2 * p2y;
        const pulseR = 6 + ((t * 14) % 16);
        ctx.strokeStyle = `rgba(0, 255, 102, ${Math.max(0, 1 - (pulseR - 6) / 16)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(dartIx, dartIy, pulseR, 0, Math.PI * 2);
        ctx.stroke();
        drawCanvasTag(ctx, dartIx, dartIy + 18, `DART NUDGE (${s.dartDvMmS.toFixed(1)} mm/s)`, '#00FF66', 'center');

        drawAdditiveGlowDot(ctx, ax, ay, Math.max(9, Math.min(20, 6 + Math.log10(s.diamM) * 4)), '255, 210, 40', 1.15);
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath();
        ctx.arc(ax, ay, 4.2, 0, Math.PI * 2);
        ctx.fill();

        drawVectorArrow(ctx, cx, yPassBase - 2, cx, yPassDefl - 4, '#00FF66', 2.2, 6);
        drawCanvasTag(ctx, cx + 10, (yPassBase + yPassDefl) * 0.5, `Δb +${s.neoMetrics.deflectionKm.toFixed(0)} km`, '#00FF66', 'left', '#00FF66');

        const eLabel =
          s.neoMetrics.energyMtTnt < 0.1
            ? `${(s.neoMetrics.energyMtTnt * 1000).toFixed(0)} kt TNT`
            : `${s.neoMetrics.energyMtTnt.toFixed(1)} MT TNT`;
        drawCanvasTag(ctx, 18, 22, `NEAR-EARTH FLYBY · Ø ${s.diamM} m · E_kin ≈ ${eLabel}`, '#FFE600', 'left', '#FFE600');
        ctx.restore();
      } else if (s.simMode === 'donki-cme') {
        const sunX = width * 0.14;
        const sunY = height * 0.52;
        const earthX = width * 0.80;
        const earthY = height * 0.52;
        ctx.save();

        // Solar Magnetic Parker Spiral Wind Streams
        for (let arm = -2; arm <= 2; arm++) {
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.16)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          for (let i = 0; i <= 24; i++) {
            const frac = i / 24;
            const px = sunX + frac * (earthX - sunX + 55);
            const py = sunY + arm * 34 * frac + Math.sin(frac * 5 - t * 2.5 + arm) * 9 * frac;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }

        drawRealisticStar(ctx, sunX, sunY, 32, t, {
          core: '#FFFBEB',
          mid: '#FDE047',
          rim: '#F59E0B',
          glowRgb: '251, 191, 36',
        });
        drawCanvasTag(ctx, sunX, sunY + 48, 'SUN · DONKI', '#FEF08A', 'center', 'rgba(251,191,36,0.45)');

        const halfRad = (s.cmeHalfAngleDeg * Math.PI) / 180;
        const waveProg = (t * (s.cmeSpeedKmS / 1200)) % 1;
        const waveR = 40 + waveProg * (earthX - sunX + 20);

        // CME Volumetric Plasma Wedge + Bright Shock Front
        const coneGrad = ctx.createRadialGradient(sunX, sunY, Math.max(10, waveR * 0.4), sunX, sunY, waveR);
        coneGrad.addColorStop(0, 'rgba(251, 191, 36, 0)');
        coneGrad.addColorStop(0.75, s.cmeMetrics.geoCompressed ? 'rgba(255, 0, 85, 0.16)' : 'rgba(251, 191, 36, 0.14)');
        coneGrad.addColorStop(1, s.cmeMetrics.geoCompressed ? 'rgba(255, 0, 85, 0.42)' : 'rgba(253, 224, 71, 0.36)');
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(sunX, sunY);
        ctx.arc(sunX, sunY, waveR, -halfRad, halfRad);
        ctx.closePath();
        ctx.fill();

        const shockPts = Array.from({ length: 24 }, (_, k) => {
          const ang = -halfRad + (k / 23) * (halfRad * 2);
          return { x: sunX + Math.cos(ang) * waveR, y: sunY + Math.sin(ang) * waveR };
        });
        drawPhosphorCurve(ctx, shockPts, s.cmeMetrics.geoCompressed ? '#FF0055' : '#FBBF24', 2.8, 0.95);

        // Earth Dipolar Magnetosphere & Nightside Magnetotail
        const bowR = 16 + s.cmeMetrics.standoffRe * 3.8;
        ctx.strokeStyle = s.cmeMetrics.geoCompressed ? 'rgba(255, 85, 85, 0.85)' : 'rgba(0, 229, 255, 0.72)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(earthX + 82, earthY - bowR * 0.9);
        ctx.quadraticCurveTo(earthX - bowR * 1.15, earthY, earthX + 82, earthY + bowR * 0.9);
        ctx.stroke();

        // Inner dipolar field loops
        for (const scale of [0.55, 0.8]) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(earthX - bowR * scale * 0.2, earthY, bowR * scale * 0.75, bowR * scale * 0.55, 0, Math.PI * 0.4, Math.PI * 1.6);
          ctx.stroke();
        }

        // GEO Ring (6.6 R_Earth)
        const geoR = 16 + 6.6 * 3.8;
        ctx.strokeStyle = s.cmeMetrics.geoCompressed ? 'rgba(255, 0, 85, 0.75)' : 'rgba(148, 163, 184, 0.45)';
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(earthX, earthY, geoR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        drawEarthSphere(ctx, earthX, earthY, 18);
        // Aurora oval pulse on poles
        drawAdditiveGlowDot(ctx, earthX, earthY - 15, s.cmeMetrics.geoCompressed ? 11 : 7, '0, 255, 102', 0.85);
        drawAdditiveGlowDot(ctx, earthX, earthY + 15, s.cmeMetrics.geoCompressed ? 11 : 7, '0, 255, 102', 0.85);

        drawCanvasTag(
          ctx,
          earthX,
          earthY + geoR + 18,
          `MP ${s.cmeMetrics.standoffRe.toFixed(1)} R_E (GEO 6.6)`,
          s.cmeMetrics.geoCompressed ? '#FF5555' : '#00E5FF',
          'center',
          s.cmeMetrics.geoCompressed ? '#FF0055' : 'rgba(0,229,255,0.5)'
        );

        drawCanvasTag(
          ctx,
          18,
          22,
          `CME ${s.cmeSpeedKmS} km/s · 1 AU TRANSIT ${s.cmeMetrics.transitHours.toFixed(1)} hr · ${s.cmeMetrics.geoCompressed ? 'GEO COMPRESSED!' : 'SHIELD HOLDING'}`,
          s.cmeMetrics.geoCompressed ? '#FF0055' : '#FFE600',
          'left',
          s.cmeMetrics.geoCompressed ? '#FF0055' : '#FFE600'
        );
        ctx.restore();
      } else if (s.simMode === 'exoplanet-live') {
        const starX = width * 0.5;
        const starY = height * 0.46;
        const starR = Math.max(30, Math.min(68, 42 * s.starRadiusRsun));
        ctx.save();

        // Host Star Palette based on Radius / Class
        const starPal =
          s.starRadiusRsun < 0.55
            ? { core: '#FEF2F2', mid: '#FB923C', rim: '#DC2626', glowRgb: '249, 115, 22' }
            : s.starRadiusRsun > 1.4
            ? { core: '#F8FAFC', mid: '#BAE6FD', rim: '#0284C7', glowRgb: '56, 189, 248' }
            : { core: '#FFFBEB', mid: '#FDE047', rim: '#F59E0B', glowRgb: '253, 224, 71' };

        // Inclined Elliptical Planetary Orbit + Habitable Band Cue
        const orbRx = width * 0.34;
        const orbRy = starR * 0.55 + 22;
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(starX, starY, orbRx, orbRy, 0, Math.PI, Math.PI * 2);
        ctx.stroke();

        const orbAng = t * (0.65 + Math.min(1.6, 4 / Math.max(1, s.exoPeriodDays)));
        const px = starX + Math.cos(orbAng) * orbRx;
        const py = starY + Math.sin(orbAng) * orbRy;
        const inFront = Math.sin(orbAng) >= 0;
        const pRad = Math.max(5, Math.min(20, (s.exoRadiusRe / 109.1) * starR * 9));
        const inTransit = inFront && Math.abs(px - starX) < starR + pRad * 0.6;

        const drawPlanet = () => {
          const pGlow = s.exoMetrics.isHabitableTemp ? '52, 211, 153' : s.exoEqTempK > 900 ? '251, 113, 133' : '56, 189, 248';
          drawAdditiveGlowDot(ctx, px, py, pRad * 2.2, pGlow, 0.75);
          const pGrad = ctx.createRadialGradient(px - pRad * 0.3, py - pRad * 0.3, pRad * 0.1, px, py, pRad);
          pGrad.addColorStop(0, inTransit ? '#0F172A' : '#FFFFFF');
          pGrad.addColorStop(0.45, inTransit ? '#1E293B' : s.exoMetrics.isHabitableTemp ? '#10B981' : '#FB7185');
          pGrad.addColorStop(1, '#020617');
          ctx.fillStyle = pGrad;
          ctx.beginPath();
          ctx.arc(px, py, pRad, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = s.exoMetrics.isHabitableTemp ? '#34D399' : '#FDA4AF';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        };

        if (!inFront) drawPlanet();
        drawRealisticStar(ctx, starX, starY, starR, t, starPal);

        // Front half of orbit ellipse in front of star
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.48)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(starX, starY, orbRx, orbRy, 0, 0, Math.PI);
        ctx.stroke();
        ctx.setLineDash([]);

        if (inFront) drawPlanet();

        // Live Photometric Flux Meter inside Canvas bottom
        const liveDip = inTransit ? s.exoMetrics.transitDipPct : 0;
        drawCanvasTag(
          ctx,
          starX,
          height - 24,
          `${s.activeExo?.name ?? 'EXOPLANET'} · T_eq ${s.exoEqTempK} K · Stellar Flux ${(100 - liveDip).toFixed(4)}%`,
          inTransit ? '#00FF66' : '#CBD5E1',
          'center',
          inTransit ? '#00FF66' : 'rgba(148,163,184,0.35)'
        );

        drawCanvasTag(
          ctx,
          18,
          22,
          `TESS/JWST TRANSIT · R_p ${s.exoRadiusRe.toFixed(1)} R⊕ · ΔF=${s.exoMetrics.transitPpm.toFixed(0)} ppm`,
          inTransit ? '#00FF66' : '#FFE600',
          'left',
          inTransit ? '#00FF66' : '#FFE600'
        );
        ctx.restore();
      } else if (s.simMode === 'dscovr-dsn') {
        const ex = width * 0.22;
        const ey = height * 0.56;
        const sx = width * 0.78;
        const sy = height * 0.44;
        ctx.save();

        drawEarthSphere(ctx, ex, ey, 36);

        // 70m / 34m DSN Parabolic Antenna Silhouette anchored near limb
        const dishX = ex + 26;
        const dishY = ey - 24;
        ctx.strokeStyle = '#00FF66';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(dishX, dishY, 13, Math.PI * 0.65, Math.PI * 1.45);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(dishX, dishY);
        ctx.lineTo(dishX + 10, dishY - 6);
        ctx.stroke();
        drawCanvasTag(ctx, ex, ey + 52, 'EARTH + DSN 70M COMPLEX', '#00FF66', 'center', 'rgba(0,255,102,0.4)');

        // DSCOVR L1 Halo Lissajous Ring + Probe
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.45)';
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.ellipse(sx, sy, 22, 32, 0.15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        const haloX = sx + Math.cos(t * 1.1) * 22;
        const haloY = sy + Math.sin(t * 1.1) * 32;
        drawAdditiveGlowDot(ctx, haloX, haloY, 13, s.dsnMetrics.band.rgb, 1.0);
        // Spacecraft solar panels glyph
        ctx.fillStyle = '#00E5FF';
        ctx.fillRect(haloX - 11, haloY - 2, 7, 4);
        ctx.fillRect(haloX + 4, haloY - 2, 7, 4);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(haloX - 3, haloY - 3, 6, 6);

        const epicCoords = s.epic ? `L1 EPIC (${s.epic.lat.toFixed(1)}°, ${s.epic.lon.toFixed(1)}°)` : 'L1 SPACECRAFT';
        drawCanvasTag(ctx, sx, sy + 52, epicCoords, '#E2E8F0', 'center', 'rgba(192,132,252,0.45)');

        // RF Telemetry Beam Cone + Wavefront Arcs
        ctx.fillStyle = `${s.dsnMetrics.band.color}18`;
        ctx.beginPath();
        ctx.moveTo(haloX, haloY);
        ctx.lineTo(dishX - 6, dishY + 24);
        ctx.lineTo(dishX + 6, dishY - 12);
        ctx.closePath();
        ctx.fill();

        for (let k = 0; k < 6; k++) {
          const p = (t * 0.72 + k / 6) % 1;
          const wx = haloX + (dishX - haloX) * p;
          const wy = haloY + (dishY - haloY) * p;
          ctx.strokeStyle = s.dsnMetrics.band.color;
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.arc(wx, wy, 7 + (1 - p) * 18, Math.PI * 0.74, Math.PI * 1.26);
          ctx.stroke();
        }

        const timeLabel =
          s.dsnMetrics.oneWaySec >= 3600
            ? `${(s.dsnMetrics.oneWaySec / 3600).toFixed(2)} hr`
            : s.dsnMetrics.oneWaySec >= 60
            ? `${(s.dsnMetrics.oneWaySec / 60).toFixed(1)} min`
            : `${s.dsnMetrics.oneWaySec.toFixed(2)} s`;
        drawCanvasTag(ctx, 18, 22, `${s.dsnMetrics.band.label} · 1-WAY LIGHT ${timeLabel} · FSPL ${s.dsnMetrics.fsplDb.toFixed(1)} dB`, s.dsnMetrics.band.color, 'left', s.dsnMetrics.band.color);
        ctx.restore();
      } else {
        const ex = width * 0.20;
        const ey = height * 0.54;
        const mx = width * 0.79;
        const my = height * 0.45;
        const pFrac = Math.max(0, Math.min(1, s.missionPct / 100));
        ctx.save();

        // Earth Parking Orbit + Moon NRHO Halo Ellipse
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ex, ey, 38, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
        ctx.beginPath();
        ctx.ellipse(mx, my, 24, 42, -0.25, 0, Math.PI * 2);
        ctx.stroke();

        // Outbound TLI Arc (Phosphor)
        const outPts = Array.from({ length: 30 }, (_, i) => {
          const u = i / 29;
          const x0 = ex + 24, y0 = ey - 14, x1 = width * 0.45, y1 = height * 0.14, x2 = width * 0.72, y2 = height * 0.18, x3 = mx + 22, y3 = my - 12;
          return {
            x: (1 - u) ** 3 * x0 + 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u ** 2 * x2 + u ** 3 * x3,
            y: (1 - u) ** 3 * y0 + 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u ** 2 * y2 + u ** 3 * y3,
          };
        });
        drawPhosphorCurve(ctx, outPts, s.artemisMetrics.tliSufficient ? '#00E5FF' : '#EF4444', 2.0, 0.85);

        // Return TEI Arc
        ctx.strokeStyle = 'rgba(255, 230, 0, 0.65)';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(mx + 22, my + 12);
        ctx.bezierCurveTo(width * 0.68, height * 0.86, width * 0.42, height * 0.84, ex + 24, ey + 18);
        ctx.stroke();
        ctx.setLineDash([]);

        drawEarthSphere(ctx, ex, ey, 28);
        drawMoonSphere(ctx, mx, my, 16);

        // Staggered static body labels anchored below Earth/Moon (never overlap flight track)
        drawCanvasTag(ctx, ex, ey + 46, 'EARTH (KSC LC-39B)', '#E0F2FE', 'center', 'rgba(56,189,248,0.45)');
        drawCanvasTag(ctx, mx, my + 56, 'MOON (NRHO HALO)', '#E2E8F0', 'center', 'rgba(168,85,247,0.45)');

        let sx = ex, sy = ey;
        if (pFrac <= 0.58) {
          const u = pFrac / 0.58;
          const x0 = ex + 24, y0 = ey - 14, x1 = width * 0.45, y1 = height * 0.14, x2 = width * 0.72, y2 = height * 0.18, x3 = mx + 22, y3 = my - 12;
          sx = (1 - u) ** 3 * x0 + 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u ** 2 * x2 + u ** 3 * x3;
          sy = (1 - u) ** 3 * y0 + 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u ** 2 * y2 + u ** 3 * y3;
        } else {
          const u = (pFrac - 0.58) / 0.42;
          const x0 = mx + 22, y0 = my + 12, x1 = width * 0.68, y1 = height * 0.86, x2 = width * 0.42, y2 = height * 0.84, x3 = ex + 24, y3 = ey + 18;
          sx = (1 - u) ** 3 * x0 + 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u ** 2 * x2 + u ** 3 * x3;
          sy = (1 - u) ** 3 * y0 + 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u ** 2 * y2 + u ** 3 * y3;
        }

        const isReentry = s.missionPct >= 86;
        const isBurning = s.missionPct >= 12 && s.missionPct <= 28;
        if (isBurning) {
          drawAdditiveGlowDot(ctx, sx - 8, sy + 4, 16, '0, 229, 255', 0.9);
        }
        drawAdditiveGlowDot(ctx, sx, sy, isReentry ? 18 : 11, isReentry ? '255, 85, 0' : '0, 255, 102', 1.15);

        // Orion + 4-wing ESM glyph
        ctx.fillStyle = '#00E5FF';
        ctx.fillRect(sx - 9, sy - 6, 5, 2);
        ctx.fillRect(sx - 9, sy + 4, 5, 2);
        ctx.fillRect(sx + 4, sy - 6, 5, 2);
        ctx.fillRect(sx + 4, sy + 4, 5, 2);
        ctx.fillStyle = isReentry ? '#FB923C' : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Auto-position Orion tag above outbound & below/left on return so it NEVER overlaps MOON label!
        const tagAbove = pFrac <= 0.58;
        const nearMoon = Math.hypot(sx - mx, sy - my) < 55;
        drawCanvasTag(
          ctx,
          nearMoon ? sx - 16 : sx + 12,
          tagAbove ? sy - 16 : sy + 18,
          isReentry ? 'ORION PLASMA ENTRY' : 'ORION MPCV',
          isReentry ? '#FB923C' : '#00FF66',
          nearMoon ? 'right' : 'left',
          isReentry ? '#FF5500' : '#00FF66'
        );

        drawCanvasTag(ctx, 18, 22, `${s.artemisMetrics.phase.state} · MET ${s.missionPct.toFixed(0)}%`, isReentry ? '#FF5500' : '#00E5FF', 'left', isReentry ? '#FF5500' : '#00E5FF');
        ctx.restore();
      }
    };

    raf = requestAnimationFrame(frame);
    return () => {
      stopVis();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="p-5 sm:p-6 bg-canvas-surface border-2 border-black shadow-[6px_6px_0px_#000] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-black pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="px-2 py-0.5 bg-[#0B3D91] text-white border border-black font-bold">
              9-FEED REAL-TIME NASA &amp; NOAA TELEMETRY LAB
            </span>
            <FidelityBadge type="ANALYTIC" />
            <span className="text-emerald-400">
              {loading ? 'Syncing NASA feeds...' : `Updated ${data?.fetchedAt ? new Date(data.fetchedAt).toLocaleTimeString() : 'Nominal'}`}
            </span>
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-white flex items-center gap-2">
            <Radio className="w-5 h-5 text-cern-cyan" />
            <span>Live-Data NASA Flight, Solar CME, Exoplanet &amp; Planetary Defense Lab</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="px-3 py-1.5 bg-canvas-sub hover:bg-canvas-raised text-white border-2 border-black flex items-center gap-1.5 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="px-3 py-1.5 bg-cern-cyan hover:bg-[#5df0ff] disabled:opacity-50 text-black font-bold border-2 border-black flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Live NASA</span>
          </button>
        </div>
      </div>

      {/* 5 Non-Truncating NASA Simulation Mode Tabs (WAI-ARIA Keyboard Navigable) */}
      <div
        role="tablist"
        aria-label="Live NASA Physics Simulators"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 font-mono text-xs"
      >
        {[
          { id: 'neo-defense' as SimMode, label: 'Asteroids & DART', icon: ShieldAlert, tag: `${neos.length} Tracked` },
          { id: 'donki-cme' as SimMode, label: 'Solar CME Storm', icon: Flame, tag: `${cmes.length} CMEs` },
          { id: 'exoplanet-live' as SimMode, label: 'TESS Exoplanets', icon: Orbit, tag: `${exoplanets.length} Worlds` },
          { id: 'dscovr-dsn' as SimMode, label: 'DSCOVR & DSN RF', icon: Telescope, tag: data?.liveSources.epic ? 'L1 EPIC' : 'L1 Ref' },
          { id: 'artemis-end-to-end' as SimMode, label: 'Artemis Flight', icon: Rocket, tag: `Kp ${kpNow.toFixed(1)}` },
        ].map((tab, idx, arr) => {
          const Icon = tab.icon;
          const active = simMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => handleSimModeChange(tab.id)}
              onKeyDown={(e) =>
                handleTablistKeyDown(e, idx, arr.length, (ni) => handleSimModeChange(arr[ni].id))
              }
              className={`p-2.5 border-2 border-black text-left transition-colors cursor-pointer flex flex-col justify-between gap-1.5 ${
                active ? 'bg-cern-cyan text-black font-bold shadow-[3px_3px_0px_#000]' : 'bg-canvas-sub text-text-secondary hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <Icon className="w-4 h-4 shrink-0" />
                <span className={`text-[10px] px-1.5 py-0.5 border border-black shrink-0 ${active ? 'bg-black text-cern-cyan' : 'bg-canvas-surface text-emerald-400'}`}>
                  {tab.tag}
                </span>
              </div>
              <span className="font-bold leading-tight whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Screen-Reader Live Telemetry Summary */}
      <p className="sr-only" aria-live="polite">
        {`Active NASA mode ${simMode}: ${
          simMode === 'neo-defense'
            ? `Asteroid diameter ${diamM} meters, velocity ${formatSpeed(velKmS, unitSystem)}, DART shift ${neoMetrics.deflectionKm.toFixed(0)} km.`
            : simMode === 'donki-cme'
            ? `CME speed ${formatSpeed(cmeSpeedKmS, unitSystem)}, transit ${cmeMetrics.transitHours.toFixed(1)} hours, magnetopause standoff ${cmeMetrics.standoffRe.toFixed(2)} Earth radii.`
            : simMode === 'exoplanet-live'
            ? `Exoplanet ${activeExo?.name ?? 'target'}, transit dip ${exoMetrics.transitPpm.toFixed(0)} ppm, equilibrium temperature ${formatTempFromC(exoEqTempK - 273.15, unitSystem)}.`
            : simMode === 'dscovr-dsn'
            ? `DSN ${dishMeters}m ${bandId} band downlink at ${distAu} AU, free space loss ${dsnMetrics.fsplDb.toFixed(1)} dB.`
            : `Artemis mission progress ${missionPct}%, speed ${formatSpeed(artemisMetrics.phase.speedKmS, unitSystem)}.`
        }`}
      </p>

      {/* Balanced 2-Column Theater + Integrated Calibrated Plot + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="bg-black border-2 border-black shadow-[4px_4px_0px_#000]">
            <div className="px-3 py-1.5 bg-canvas-raised border-b-2 border-black flex items-center justify-between font-mono text-[10px] text-text-muted">
              <span>60 FPS HiDPI NASA MISSION THEATER</span>
              <span className="text-emerald-400 uppercase">{simMode.replace(/-/g, ' ')}</span>
            </div>
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`Interactive 60 FPS NASA ${simMode.replace(/-/g, ' ')} telemetry simulation viewport`}
              className="w-full h-[390px] block"
            />
          </div>

          {/* Synchronized Calibrated Quantitative Telemetry Graph */}
          <TelemetryChart
            title={chartModel.title}
            legend={chartModel.legend}
            points={chartModel.points}
            xRange={chartModel.xRange}
            yRange={chartModel.yRange}
            xTicks={chartModel.xTicks}
            yTicks={chartModel.yTicks}
            xUnit={chartModel.xUnit}
            yUnit={chartModel.yUnit}
            logX={chartModel.logX}
            threshold={chartModel.threshold}
            cursor={chartModel.cursor}
            color={chartModel.color}
            heightClass="h-40"
          />

          {simMode === 'dscovr-dsn' && (
            <div className="p-3 bg-canvas-sub border-2 border-black flex flex-col sm:flex-row items-center gap-4">
              {data?.epic.imageUrl ? (
                <img
                  src={data.epic.imageUrl}
                  alt={`NASA DSCOVR EPIC live Earth view ${data.epic.date}`}
                  className="w-24 h-24 object-cover border-2 border-black shrink-0 bg-black"
                />
              ) : (
                <div className="w-24 h-24 bg-black border-2 border-black flex items-center justify-center font-mono text-[10px] text-cern-cyan shrink-0">
                  L1 DISK
                </div>
              )}
              <div className="space-y-1 text-xs font-sans">
                <div className="font-mono font-bold text-cern-cyan flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>NASA DSCOVR EPIC · {data?.epic.date ?? 'L1 Reference'}</span>
                </div>
                <p className="text-text-secondary leading-relaxed">{data?.epic.caption}</p>
                <div className="font-mono text-[11px] text-emerald-400 tabular-nums">
                  Range: {(data?.epic.distanceKm ?? 1495000).toLocaleString()} km · Sub-Solar Center: ({(data?.epic.lat ?? 0).toFixed(2)}°, {(data?.epic.lon ?? 0).toFixed(2)}°)
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 p-4 bg-canvas-sub border-2 border-black space-y-4">
          {simMode === 'neo-defense' && (
            <>
              <div className="space-y-1 font-mono text-xs">
                <label htmlFor="nasa-neo-select" className="text-text-muted block">
                  Select Live NASA Asteroid (NeoWs + JPL SBDB CAD)
                </label>
                <select
                  id="nasa-neo-select"
                  value={selectedNeoIdx}
                  onChange={(e) => setSelectedNeoIdx(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-canvas-surface border-2 border-black text-white font-mono text-xs"
                >
                  {neos.map((n, idx) => (
                    <option key={n.id} value={idx}>
                      [{n.source}] {n.name} · {n.missLunar} LD · {n.velocityKmS} km/s
                    </option>
                  ))}
                </select>
              </div>
              <ThresholdSlider label="Asteroid Diameter" value={diamM} min={10} max={500} step={5} unit="m" onChange={setDiamM} zones={[{ upTo: 50, label: 'Chelyabinsk Class', tone: 'nominal', meaning: 'Airburst scale' }, { upTo: 140, label: 'City Hazard', tone: 'caution', meaning: 'Regional blast energy' }, { upTo: 500, label: 'Planetary Threat', tone: 'critical', meaning: 'Continental yield' }]} />
              <ThresholdSlider label="Relative Velocity" value={velKmS} min={5} max={45} step={0.5} unit="km/s" onChange={setVelKmS} zones={[{ upTo: 16, label: 'NEA Typical', tone: 'nominal', meaning: 'Standard encounter' }, { upTo: 28, label: 'Fast Apollo/Aten', tone: 'caution', meaning: 'High kinetic energy' }, { upTo: 45, label: 'Hypervelocity', tone: 'critical', meaning: 'Cometary encounter' }]} />
              <ThresholdSlider label="Closest Miss Distance" value={missLd} min={0.1} max={120} step={0.5} unit="LD" onChange={setMissLd} zones={[{ upTo: 1.0, label: 'Inside Moon Orbit!', tone: 'critical', meaning: 'Closer than 384,400 km' }, { upTo: 10.0, label: 'Close Flyby', tone: 'caution', meaning: 'Radar tracking window' }, { upTo: 120, label: 'Safe Passage', tone: 'nominal', meaning: 'Clear of Earth–Moon' }]} />
              <ThresholdSlider label="DART Impactor Nudge Δv" value={dartDvMmS} min={0} max={10} step={0.2} unit="mm/s" onChange={setDartDvMmS} zones={[{ upTo: 0.5, label: 'Minimal', tone: 'caution', meaning: 'Needs long lead' }, { upTo: 4.0, label: 'DART Reference', tone: 'discovery', meaning: 'Dimorphos momentum' }, { upTo: 10, label: 'Heavy Kinetic', tone: 'nominal', meaning: 'Large period shift' }]} />
              <ThresholdSlider label="Warning Lead Time" value={leadYears} min={0.5} max={15} step={0.5} unit="yr" onChange={setLeadYears} zones={[{ upTo: 2.0, label: 'Short Fuse', tone: 'critical', meaning: 'Tight margin' }, { upTo: 6.0, label: 'Decade Window', tone: 'caution', meaning: 'Thousands of km' }, { upTo: 15, label: 'Early Catalog', tone: 'discovery', meaning: '>1 Earth radius shift' }]} />
              <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Kinetic Energy</span>
                  <span className="text-amber-300 font-bold">
                    {neoMetrics.energyMtTnt < 0.1
                      ? `${(neoMetrics.energyMtTnt * 1000).toFixed(0)} kt TNT`
                      : `${neoMetrics.energyMtTnt.toFixed(1)} MT TNT`}
                  </span>
                </div>
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">DART Deflection Δb</span>
                  <span className="text-emerald-400 font-bold">+{neoMetrics.deflectionKm.toFixed(0)} km</span>
                </div>
              </div>
              <div className="p-2.5 bg-canvas-surface border border-black">
                <MathFormula tex="E_{\text{kin}} = \tfrac{1}{2}mv^2, \qquad \Delta b \approx 3\,\Delta v\,t_{\text{lead}}" displayMode />
              </div>
            </>
          )}

          {simMode === 'donki-cme' && (
            <>
              <div className="space-y-1 font-mono text-xs">
                <label htmlFor="nasa-cme-select" className="text-text-muted block">
                  Select Live NASA DONKI Solar CME Eruption
                </label>
                <select
                  id="nasa-cme-select"
                  value={selectedCmeIdx}
                  onChange={(e) => setSelectedCmeIdx(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-canvas-surface border-2 border-black text-white font-mono text-xs"
                >
                  {cmes.map((c, idx) => (
                    <option key={c.id} value={idx}>
                      {c.startTime.slice(0, 16)} · {c.speedKmS} km/s ({c.sourceLocation})
                    </option>
                  ))}
                </select>
              </div>
              <ThresholdSlider label="CME Shock Speed" value={cmeSpeedKmS} min={250} max={2600} step={25} unit="km/s" onChange={setCmeSpeedKmS} zones={[{ upTo: 550, label: 'Slow / Ambient CME', tone: 'nominal', meaning: '3–4 day Sun–Earth transit' }, { upTo: 1200, label: 'Geoeffective Halo', tone: 'caution', meaning: '30–60 hr transit; G2–G3 aurora' }, { upTo: 2600, label: 'Extreme Carrington Class', tone: 'critical', meaning: '<20 hr impact; compresses GEO!' }]} />
              <ThresholdSlider label="CME Cone Half-Angle" value={cmeHalfAngleDeg} min={8} max={60} step={2} unit="°" onChange={setCmeHalfAngleDeg} zones={[{ upTo: 20, label: 'Narrow Jet', tone: 'nominal', meaning: 'Glancing blow likelihood' }, { upTo: 40, label: 'Wide Eruption', tone: 'caution', meaning: 'Partial Halo CME' }, { upTo: 60, label: 'Full Halo CME', tone: 'critical', meaning: 'Earth-directed shockwave' }]} />
              <ThresholdSlider label="Solar Plasma Density" value={cmeDensityCm3} min={3} max={60} step={1} unit="cm⁻³" onChange={setCmeDensityCm3} zones={[{ upTo: 12, label: 'Quiet Wind', tone: 'nominal', meaning: 'Nominal 1–3 nPa pressure' }, { upTo: 30, label: 'Compressed Sheath', tone: 'caution', meaning: 'Strong magnetopause push' }, { upTo: 60, label: 'Severe Storm Core', tone: 'critical', meaning: 'GEO satellites exposed!' }]} />
              <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">1 AU Arrival Transit</span>
                  <span className="text-cern-cyan font-bold">{cmeMetrics.transitHours.toFixed(1)} hrs</span>
                </div>
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Magnetopause / F10.7</span>
                  <span className={cmeMetrics.geoCompressed ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                    {cmeMetrics.standoffRe.toFixed(2)} R_E · {data?.kp.solarFluxSfu ?? 140} sfu
                  </span>
                </div>
              </div>
              <div className="p-2.5 bg-canvas-surface border border-black">
                <MathFormula tex="P_{\text{ram}} = n_p m_p v^2, \qquad r_{\text{mp}} \propto P_{\text{ram}}^{-1/6}" displayMode />
              </div>
            </>
          )}

          {simMode === 'exoplanet-live' && (
            <>
              <div className="space-y-1 font-mono text-xs">
                <label htmlFor="nasa-exo-select" className="text-text-muted block">
                  Select Confirmed NASA Exoplanet Archive Discovery
                </label>
                <select
                  id="nasa-exo-select"
                  value={selectedExoIdx}
                  onChange={(e) => setSelectedExoIdx(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-canvas-surface border-2 border-black text-white font-mono text-xs"
                >
                  {exoplanets.map((p, idx) => (
                    <option key={p.name} value={idx}>
                      {p.name} ({p.year}) · {p.radiusEarth} R⊕ · {p.eqTempK} K
                    </option>
                  ))}
                </select>
              </div>
              <ThresholdSlider label="Planet Radius (R⊕)" value={exoRadiusRe} min={0.5} max={20} step={0.1} unit="R⊕" onChange={setExoRadiusRe} zones={[{ upTo: 1.6, label: 'Rocky Super-Earth', tone: 'discovery', meaning: 'Potentially terrestrial' }, { upTo: 4.0, label: 'Sub-Neptune', tone: 'caution', meaning: 'Thick H₂/He envelope' }, { upTo: 20, label: 'Gas Giant', tone: 'nominal', meaning: 'Jupiter-scale transit dip' }]} />
              <ThresholdSlider label="Host Star Radius (R☉)" value={starRadiusRsun} min={0.15} max={2.5} step={0.05} unit="R☉" onChange={setStarRadiusRsun} zones={[{ upTo: 0.5, label: 'M-Dwarf (TRAPPIST)', tone: 'discovery', meaning: 'Deep easy transits!' }, { upTo: 1.3, label: 'Solar-Type G/K', tone: 'nominal', meaning: 'Sun-like host star' }, { upTo: 2.5, label: 'Subgiant Star', tone: 'caution', meaning: 'Shallow ~0.01% dip' }]} />
              <ThresholdSlider label="Equilibrium Temp T_eq" value={exoEqTempK} min={120} max={2400} step={10} unit="K" onChange={setExoEqTempK} zones={[{ upTo: 180, label: 'Cryo Ice World', tone: 'caution', meaning: 'Sub-freezing surface' }, { upTo: 320, label: 'Liquid Water Zone!', tone: 'discovery', meaning: 'Goldilocks habitable band' }, { upTo: 2400, label: 'Hot Lava/Jupiter', tone: 'critical', meaning: 'Tidally roasted' }]} />
              <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Transit Flux Dip ΔF</span>
                  <span className="text-cern-cyan font-bold">
                    {exoMetrics.transitDipPct.toFixed(4)}% ({exoMetrics.transitPpm.toFixed(0)} ppm)
                  </span>
                </div>
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Period / Distance</span>
                  <span className="text-amber-300 font-bold">
                    {exoPeriodDays}d · {activeExo?.distancePc ?? 50} pc
                  </span>
                </div>
              </div>
              <div className="p-2.5 bg-canvas-surface border border-black">
                <MathFormula tex="\Delta F = \left(\frac{R_p}{R_*}\right)^2" displayMode />
              </div>
            </>
          )}

          {simMode === 'dscovr-dsn' && (
            <>
              <div className="space-y-1.5 font-mono text-xs">
                <span className="text-text-muted block">RF Downlink Carrier Band</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {RF_BANDS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBandId(b.id)}
                      className={`py-1.5 border border-black font-bold cursor-pointer ${bandId === b.id ? 'bg-cern-cyan text-black' : 'bg-canvas-surface text-text-secondary'}`}
                    >
                      {b.id}-Band
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5 font-mono text-xs">
                <span className="text-text-muted block">DSN Ground Dish Aperture</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[34, 70].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDishMeters(d as 34 | 70)}
                      className={`py-1.5 border border-black font-bold cursor-pointer ${dishMeters === d ? 'bg-emerald-400 text-black' : 'bg-canvas-surface text-text-secondary'}`}
                    >
                      {d}m Deep Space Dish
                    </button>
                  ))}
                </div>
              </div>
              <ThresholdSlider label="Craft Range (0.01 L1 → 173 Voyager)" value={distAu} min={0.01} max={175} step={0.5} unit="AU" onChange={setDistAu} zones={[{ upTo: 2.0, label: 'Inner System', tone: 'discovery', meaning: 'Seconds to minutes 1-way' }, { upTo: 30, label: 'Outer Giants', tone: 'caution', meaning: 'Hours 1-way light' }, { upTo: 175, label: 'Interstellar', tone: 'critical', meaning: '24+ hr Voyager 1 Light-Day!' }]} />
              <ThresholdSlider label="Transmitter Power" value={txWatts} min={5} max={150} step={5} unit="W" onChange={setTxWatts} zones={[{ upTo: 25, label: 'Voyager TWTA (22W)', tone: 'caution', meaning: 'Power-starved RTG downlink' }, { upTo: 80, label: 'Nominal Deep Space', tone: 'nominal', meaning: 'Standard X/Ka transponder' }, { upTo: 150, label: 'High-Power Relay', tone: 'discovery', meaning: '+8 dB carrier headroom' }]} />
              <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Free-Space Loss</span>
                  <span className="text-amber-300 font-bold">{dsnMetrics.fsplDb.toFixed(1)} dB</span>
                </div>
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Est. Downlink Rate</span>
                  <span className="text-cern-cyan font-bold">
                    {dsnMetrics.bitrateBps >= 1e6 ? `${(dsnMetrics.bitrateBps / 1e6).toFixed(2)} Mbps` : dsnMetrics.bitrateBps >= 1e3 ? `${(dsnMetrics.bitrateBps / 1e3).toFixed(1)} kbps` : `${dsnMetrics.bitrateBps.toFixed(0)} bps`}
                  </span>
                </div>
              </div>
              <div className="p-2.5 bg-canvas-surface border border-black">
                <MathFormula tex="L_{\text{fs}} = 20\log_{10}\!\left(\frac{4\pi d}{\lambda}\right)" displayMode />
              </div>
            </>
          )}

          {simMode === 'artemis-end-to-end' && (
            <>
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-white font-bold">{artemisMetrics.phase.name}</span>
                <button
                  type="button"
                  onClick={() => setAutoAdvanceMission((a) => !a)}
                  className="px-2 py-0.5 bg-canvas-surface border border-black text-cern-cyan cursor-pointer"
                >
                  {autoAdvanceMission ? 'Auto Flight' : 'Manual Scrub'}
                </button>
              </div>
              <ThresholdSlider label="Mission Elapsed Progress" value={missionPct} min={0} max={100} step={1} unit="%" onChange={(v) => { setAutoAdvanceMission(false); setMissionPct(v); }} zones={[{ upTo: 30, label: 'SLS & TLI', tone: 'nominal', meaning: 'Escape Earth gravity well' }, { upTo: 70, label: 'NRHO & Surface', tone: 'discovery', meaning: 'Lunar orbit & descent' }, { upTo: 100, label: 'TEI & Re-Entry', tone: 'caution', meaning: '11.1 km/s heat-shield splashdown' }]} />
              <ThresholdSlider label="ICPS TLI Burn Δv" value={tliDvKmS} min={2.8} max={3.5} step={0.02} unit="km/s" onChange={setTliDvKmS} zones={[{ upTo: 3.07, label: 'Sub-Escape Orbit', tone: 'critical', meaning: 'Fails to reach Moon' }, { upTo: 3.25, label: 'Nominal Artemis TLI', tone: 'discovery', meaning: 'Clean cislunar transfer' }, { upTo: 3.5, label: 'Fast Transit', tone: 'caution', meaning: 'Heavier TEI capture burn' }]} />
              <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Orion Speed / State</span>
                  <span className="text-cern-cyan font-bold">{artemisMetrics.phase.speedKmS.toFixed(2)} km/s</span>
                </div>
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Crew Rad (Live Kp {kpNow.toFixed(1)})</span>
                  <span className="text-emerald-400 font-bold">{artemisMetrics.radMsvHr.toFixed(3)} mSv/hr</span>
                </div>
              </div>
              {artemisMetrics.heatFluxWcm2 > 0 && (
                <div className="p-2 bg-red-950/60 border border-red-500 font-mono text-[11px] text-amber-300 tabular-nums">
                  SKIP RE-ENTRY HEAT FLUX: ~{artemisMetrics.heatFluxWcm2} W/cm² on Avcoat Shield
                </div>
              )}
              <div className="p-2.5 bg-canvas-surface border border-black">
                <MathFormula tex="\Delta v_{\text{TLI}} \approx 3.12\text{ km/s}, \qquad q_{\text{conv}} \propto v^3/\sqrt{R_n}" displayMode />
              </div>
            </>
          )}
        </div>
      </div>

      <Eli5Card
        betContextId="nasa-centre"
        title="ELI5: Why Real-Time Spacecraft Telemetry Feeds Matter"
        analogy="Just like pilots check live radar before takeoff, NASA mission directors combine live asteroid tracking (NeoWs + JPL CAD), solar CME eruptions (DONKI), TESS/JWST exoplanet transits, L1 Earth cameras (DSCOVR EPIC), and Earth-hazard satellites (EONET) so rockets, astronauts, and dishes stay safe every second!"
        keyPoints={[
          'A tiny 2 mm/s push years ahead of time shifts an asteroid sideways by thousands of kilometers—the exact principle NASA proved with the DART impactor!',
          'Even a fast 1,500 km/s Coronal Mass Ejection takes ~27 hours to cross 1 AU, giving astronauts and satellites critical warning time.',
        ]}
        whatToTry="Switch between the 5 live-data modes above—inspect today’s actual DONKI solar CMEs, TESS exoplanets, or NeoWs/JPL asteroids and watch the synchronized telemetry chart react!"
        citationLabel="NASA EPIC · NeoWs · JPL CAD · DONKI · Exoplanet Archive · EONET"
      />
    </section>
  );
};
