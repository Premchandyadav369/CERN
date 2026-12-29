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
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawLuminousStarfield,
  drawShadedSphere,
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

export const NasaRealTimeSimLab: React.FC<{
  data: NasaLivePayload | null;
  loading: boolean;
  onRefresh: () => void;
}> = ({ data, loading, onRefresh }) => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [simMode, setSimMode] = useState<SimMode>('neo-defense');
  const [isPlaying, setIsPlaying] = useState(true);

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
    // Ram pressure P_ram ≈ n_p * m_p * v^2 [Pa -> nPa]
    const ramPressureNpa = (cmeDensityCm3 * 1e6) * 1.6726e-27 * (cmeSpeedKmS * 1000) ** 2 * 1e9;
    // Chapman-Ferraro standoff radius R_mp (R_Earth) ~ 10.7 * (2.0 / P_ram)^(1/6)
    const standoffRe = Math.max(4.5, Math.min(13.5, 10.7 * Math.pow(2.0 / Math.max(0.4, ramPressureNpa), 1 / 6)));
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
    // Transit depth = (Rp / R*)^2; R_sun ≈ 109.1 R_earth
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

  const dsnMetrics = useMemo(() => {
    const band = RF_BANDS.find((b) => b.id === bandId) ?? RF_BANDS[1];
    const distKm = Math.max(400, distAu * 149_597_870.7);
    const oneWaySec = distKm / 299792.458;
    const lambdaM = 299792458 / (band.freqGhz * 1e9);
    const fsplDb = 20 * Math.log10((4 * Math.PI * distKm * 1000) / lambdaM);
    const rxGainDb = 10 * Math.log10(0.62 * ((Math.PI * dishMeters) / lambdaM) ** 2);
    const rxPowerDbm = 10 * Math.log10(txWatts * 1000) + (band.id === 'Ka' ? 48 : band.id === 'X' ? 42 : 34) + rxGainDb - fsplDb;
    const snrMarginHz = rxPowerDbm - (-174 + 10 * Math.log10(25 / 290)) - 6;
    const bitrateBps = Math.max(40, Math.min(150_000_000, Math.pow(10, snrMarginHz / 10)));
    return { band, distKm, oneWaySec, fsplDb, bitrateBps };
  }, [distAu, bandId, dishMeters, txWatts]);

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

      const vp = setupHiDpiCanvas(canvas, 680, 340);
      if (!vp) return;
      const { ctx, width, height } = vp;
      const t = phaseRef.current;

      drawCernGridBackdrop(ctx, width, height, { showCrosshair: false, gridStep: 32 });
      drawLuminousStarfield(ctx, width, height, 60, t * 0.4, 2026);

      if (s.simMode === 'neo-defense') {
        const cx = width * 0.42;
        const cy = height * 0.54;
        const moonOrbitR = Math.min(width, height) * 0.34;
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, moonOrbitR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        drawShadedSphere(ctx, cx, cy, 20, '#38BDF8', '#0C4A6E', '#00E5FF');
        ctx.fillStyle = '#E0F2FE';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('EARTH', cx - 16, cy + 32);

        const mAng = t * 0.38;
        const mx = cx + Math.cos(mAng) * moonOrbitR;
        const my = cy + Math.sin(mAng) * moonOrbitR;
        drawShadedSphere(ctx, mx, my, 7.5, '#E2E8F0', '#475569');
        ctx.fillStyle = '#94A3B8';
        ctx.font = '9px monospace';
        ctx.fillText('MOON (1.0 LD)', mx + 10, my + 3);

        const normBase = Math.min(1.6, Math.max(0.16, Math.log10(s.missLd + 1.2) * 0.72));
        const shiftNorm = Math.min(0.45, (s.neoMetrics.deflectionKm / Math.max(4000, s.neoMetrics.baseMissKm)) * 0.8 + s.dartDvMmS * 0.035);
        const yPassBase = cy - moonOrbitR * normBase * 0.72;
        const yPassDefl = yPassBase - moonOrbitR * shiftNorm;

        ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(30, yPassBase + 52);
        ctx.quadraticCurveTo(cx, yPassBase - 14, width - 25, yPassBase - 26);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(30, yPassBase + 52);
        ctx.quadraticCurveTo(cx, yPassDefl - 18, width - 25, yPassDefl - 54);
        ctx.stroke();

        const u = (t * (0.14 + s.velKmS * 0.008)) % 1;
        const p0x = 30, p0y = yPassBase + 52;
        const p1x = cx, p1y = yPassDefl - 18;
        const p2x = width - 25, p2y = yPassDefl - 54;
        const ax = (1 - u) ** 2 * p0x + 2 * (1 - u) * u * p1x + u ** 2 * p2x;
        const ay = (1 - u) ** 2 * p0y + 2 * (1 - u) * u * p1y + u ** 2 * p2y;

        drawAdditiveGlowDot(ctx, ax, ay, Math.max(8, Math.min(18, 6 + Math.log10(s.diamM) * 4)), '255, 210, 40', 1.1);
        drawVectorArrow(ctx, cx, yPassBase - 2, cx, yPassDefl - 4, '#00FF66', 2.0, 6);
        drawCanvasTag(ctx, cx + 10, (yPassBase + yPassDefl) * 0.5, `Δb +${s.neoMetrics.deflectionKm.toFixed(0)} km`, '#00FF66', 'left', '#00FF66');
        drawCanvasTag(ctx, 14, 18, `NEAR-EARTH FLYBY · E_kin ≈ ${s.neoMetrics.energyMtTnt.toFixed(1)} MT TNT`, '#FFE600', 'left', '#FFE600');
        ctx.restore();
      } else if (s.simMode === 'donki-cme') {
        // Sun erupting DONKI CME Wavefront toward Earth + Magnetopause compression
        const sunX = width * 0.14;
        const sunY = height * 0.52;
        const earthX = width * 0.82;
        const earthY = height * 0.52;
        ctx.save();
        drawAdditiveGlowDot(ctx, sunX, sunY, 52, '255, 160, 20', 0.9);
        drawShadedSphere(ctx, sunX, sunY, 26, '#FDE047', '#EA580C', '#FFE600');
        ctx.fillStyle = '#FEF08A';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('SUN (DONKI)', sunX - 28, sunY + 42);

        const halfRad = (s.cmeHalfAngleDeg * Math.PI) / 180;
        const waveProg = (t * (s.cmeSpeedKmS / 1200)) % 1;
        const waveR = 32 + waveProg * (earthX - sunX + 30);

        // CME shock cone arc
        ctx.strokeStyle = s.cmeMetrics.geoCompressed ? '#FF0055' : '#FBBF24';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(sunX, sunY, waveR, -halfRad, halfRad);
        ctx.stroke();

        ctx.fillStyle = s.cmeMetrics.geoCompressed ? 'rgba(255, 0, 85, 0.14)' : 'rgba(251, 191, 36, 0.12)';
        ctx.beginPath();
        ctx.moveTo(sunX, sunY);
        ctx.arc(sunX, sunY, waveR, -halfRad, halfRad);
        ctx.closePath();
        ctx.fill();

        // Magnetopause bow shock ahead of Earth
        const bowR = 16 + s.cmeMetrics.standoffRe * 3.4;
        ctx.strokeStyle = s.cmeMetrics.geoCompressed ? '#FF5555' : '#00E5FF';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(earthX, earthY, bowR, Math.PI * 0.58, Math.PI * 1.42);
        ctx.stroke();

        // GEO Ring (6.6 R_Earth)
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(earthX, earthY, 16 + 6.6 * 3.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        drawShadedSphere(ctx, earthX, earthY, 16, '#38BDF8', '#082F49', '#00E5FF');
        ctx.fillStyle = '#E0F2FE';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`MP ${s.cmeMetrics.standoffRe.toFixed(1)} R_E`, earthX - 30, earthY + bowR + 16);

        drawCanvasTag(
          ctx,
          14,
          18,
          `CME ${s.cmeSpeedKmS} km/s · 1 AU TRANSIT ${s.cmeMetrics.transitHours.toFixed(1)} hr · ${s.cmeMetrics.geoCompressed ? 'GEO COMPRESSED!' : 'SHIELD HOLDING'}`,
          s.cmeMetrics.geoCompressed ? '#FF0055' : '#FFE600',
          'left',
          s.cmeMetrics.geoCompressed ? '#FF0055' : '#FFE600'
        );
        ctx.restore();
      } else if (s.simMode === 'exoplanet-live') {
        // Host Star + Transiting Planet + Real Photometric Light Curve
        const starX = width * 0.5;
        const starY = height * 0.36;
        const starR = Math.max(24, Math.min(62, 38 * s.starRadiusRsun));
        ctx.save();
        const starColor = s.exoEqTempK > 900 ? '#FDE047' : s.exoEqTempK > 350 ? '#FDBA74' : '#93C5FD';
        drawAdditiveGlowDot(ctx, starX, starY, starR * 1.8, '253, 224, 71', 0.45);
        drawShadedSphere(ctx, starX, starY, starR, starColor, '#9A3412');

        const orbPhase = (t * (0.28 + Math.min(1.5, 4 / Math.max(1, s.exoPeriodDays)))) % 1;
        const px = width * 0.16 + orbPhase * (width * 0.68);
        const py = starY + Math.sin(orbPhase * Math.PI) * 6;
        const pRad = Math.max(3.5, Math.min(18, (s.exoRadiusRe / 109.1) * starR * 8));
        const inTransit = Math.abs(px - starX) < starR + pRad;

        drawShadedSphere(
          ctx,
          px,
          py,
          pRad,
          s.exoMetrics.isHabitableTemp ? '#34D399' : '#FB7185',
          '#0F172A'
        );

        // Live Photometry Light Curve Strip at Bottom
        const plotX = 36;
        const plotW = width - 72;
        const plotTop = height * 0.66;
        const plotH = height * 0.24;
        ctx.fillStyle = 'rgba(4, 9, 20, 0.85)';
        ctx.fillRect(plotX, plotTop, plotW, plotH);
        ctx.strokeStyle = '#1E293B';
        ctx.strokeRect(plotX, plotTop, plotW, plotH);

        const dipPx = Math.min(plotH * 0.72, Math.max(6, Math.sqrt(s.exoMetrics.transitDipPct) * 28));
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const u = i / 120;
          const lx = plotX + u * plotW;
          const d = Math.abs(u - 0.5) * 4.5;
          const drop = Math.exp(-Math.pow(d / 0.42, 4)) * dipPx;
          const ly = plotTop + 14 + drop;
          if (i === 0) ctx.moveTo(lx, ly);
          else ctx.lineTo(lx, ly);
        }
        ctx.stroke();

        // Live cursor dot matching planet transit progress
        const dNow = Math.abs(orbPhase - 0.5) * 4.5;
        const dropNow = Math.exp(-Math.pow(dNow / 0.42, 4)) * dipPx;
        drawAdditiveGlowDot(ctx, plotX + orbPhase * plotW, plotTop + 14 + dropNow, 6, '0, 255, 102', 1.0);

        drawCanvasTag(
          ctx,
          14,
          18,
          `${s.activeExo?.name ?? 'EXOPLANET'} · ΔF=${s.exoMetrics.transitDipPct.toFixed(3)}% · ${inTransit ? 'IN TRANSIT' : 'ORBITING'}`,
          inTransit ? '#00FF66' : '#FFE600',
          'left',
          inTransit ? '#00FF66' : '#FFE600'
        );
        ctx.restore();
      } else if (s.simMode === 'dscovr-dsn') {
        const ex = width * 0.22;
        const ey = height * 0.54;
        const sx = width * 0.78;
        const sy = height * 0.44;
        ctx.save();
        drawShadedSphere(ctx, ex, ey, 34, '#38BDF8', '#082F49', '#00E5FF');
        ctx.fillStyle = '#00FF66';
        ctx.font = 'bold 9px monospace';
        const epicCoords = s.epic ? `EPIC ${s.epic.lat.toFixed(1)}°, ${s.epic.lon.toFixed(1)}°` : 'L1 DSCOVR';
        ctx.fillText('DSN 70m ANTENNA', ex - 42, ey + 52);

        const haloX = sx + Math.cos(t * 1.1) * 14;
        const haloY = sy + Math.sin(t * 0.85) * 18;
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.35)';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 16, 20, 0, 0, Math.PI * 2);
        ctx.stroke();

        drawAdditiveGlowDot(ctx, haloX, haloY, 12, s.dsnMetrics.band.rgb, 1.0);
        ctx.fillStyle = '#E2E8F0';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(epicCoords, haloX - 40, haloY - 18);

        ctx.strokeStyle = `${s.dsnMetrics.band.color}44`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(haloX, haloY);
        ctx.lineTo(ex + 24, ey - 18);
        ctx.lineTo(ex + 24, ey + 18);
        ctx.closePath();
        ctx.stroke();

        for (let k = 0; k < 5; k++) {
          const p = (t * 0.65 + k * 0.2) % 1;
          const wx = haloX + (ex + 22 - haloX) * p;
          const wy = haloY + (ey - haloY) * p;
          ctx.strokeStyle = s.dsnMetrics.band.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(wx, wy, 6 + (1 - p) * 14, Math.PI * 0.72, Math.PI * 1.28);
          ctx.stroke();
        }

        const timeLabel =
          s.dsnMetrics.oneWaySec >= 3600
            ? `${(s.dsnMetrics.oneWaySec / 3600).toFixed(2)} hr`
            : s.dsnMetrics.oneWaySec >= 60
            ? `${(s.dsnMetrics.oneWaySec / 60).toFixed(1)} min`
            : `${s.dsnMetrics.oneWaySec.toFixed(2)} s`;
        drawCanvasTag(ctx, 14, 18, `${s.dsnMetrics.band.label} · 1-WAY LIGHT ${timeLabel} · FSPL ${s.dsnMetrics.fsplDb.toFixed(1)} dB`, s.dsnMetrics.band.color, 'left', s.dsnMetrics.band.color);
        ctx.restore();
      } else {
        const ex = width * 0.2;
        const ey = height * 0.56;
        const mx = width * 0.78;
        const my = height * 0.44;
        const pFrac = Math.max(0, Math.min(1, s.missionPct / 100));
        ctx.save();
        ctx.strokeStyle = s.artemisMetrics.tliSufficient ? 'rgba(0, 229, 255, 0.55)' : 'rgba(239, 68, 68, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ex + 22, ey - 10);
        ctx.bezierCurveTo(width * 0.45, height * 0.14, width * 0.72, height * 0.16, mx + 22, my);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 230, 0, 0.55)';
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(mx + 22, my);
        ctx.bezierCurveTo(width * 0.68, height * 0.84, width * 0.42, height * 0.82, ex + 24, ey + 14);
        ctx.stroke();
        ctx.setLineDash([]);

        drawShadedSphere(ctx, ex, ey, 28, '#38BDF8', '#082F49', '#00E5FF');
        drawShadedSphere(ctx, mx, my, 15, '#E2E8F0', '#475569');
        ctx.fillStyle = '#E0F2FE';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('EARTH', ex - 16, ey + 42);
        ctx.fillText('MOON (NRHO)', mx - 30, my + 30);

        let sx = ex, sy = ey;
        if (pFrac <= 0.58) {
          const u = pFrac / 0.58;
          const x0 = ex + 22, y0 = ey - 10, x1 = width * 0.45, y1 = height * 0.14, x2 = width * 0.72, y2 = height * 0.16, x3 = mx + 22, y3 = my;
          sx = (1 - u) ** 3 * x0 + 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u ** 2 * x2 + u ** 3 * x3;
          sy = (1 - u) ** 3 * y0 + 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u ** 2 * y2 + u ** 3 * y3;
        } else {
          const u = (pFrac - 0.58) / 0.42;
          const x0 = mx + 22, y0 = my, x1 = width * 0.68, y1 = height * 0.84, x2 = width * 0.42, y2 = height * 0.82, x3 = ex + 24, y3 = ey + 14;
          sx = (1 - u) ** 3 * x0 + 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u ** 2 * x2 + u ** 3 * x3;
          sy = (1 - u) ** 3 * y0 + 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u ** 2 * y2 + u ** 3 * y3;
        }
        const isReentry = s.missionPct >= 86;
        drawAdditiveGlowDot(ctx, sx, sy, isReentry ? 15 : 10, isReentry ? '255, 85, 0' : '0, 255, 102', 1.1);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(isReentry ? 'ORION PLASMA ENTRY' : 'ORION MPCV', sx + 12, sy - 6);
        drawCanvasTag(ctx, 14, 18, `${s.artemisMetrics.phase.state} · MET ${s.missionPct.toFixed(0)}%`, isReentry ? '#FF5500' : '#00E5FF', 'left', isReentry ? '#FF5500' : '#00E5FF');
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

      {/* 5 Top Real-Time NASA Simulation Mode Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 font-mono text-xs">
        {[
          { id: 'neo-defense' as SimMode, label: 'Asteroids & DART', icon: ShieldAlert, tag: `${neos.length} Live` },
          { id: 'donki-cme' as SimMode, label: 'DONKI Solar CME', icon: Flame, tag: `${cmes.length} CMEs` },
          { id: 'exoplanet-live' as SimMode, label: 'TESS Exoplanets', icon: Orbit, tag: `${exoplanets.length} Live` },
          { id: 'dscovr-dsn' as SimMode, label: 'DSCOVR & DSN RF', icon: Telescope, tag: data?.liveSources.epic ? 'EPIC Live' : 'L1' },
          { id: 'artemis-end-to-end' as SimMode, label: 'Artemis Mission', icon: Rocket, tag: `Kp ${kpNow.toFixed(1)}` },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = simMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSimMode(tab.id)}
              className={`p-3 border-2 border-black text-left transition-all cursor-pointer flex items-center justify-between gap-1.5 ${
                active ? 'bg-cern-cyan text-black font-bold shadow-[3px_3px_0px_#000]' : 'bg-canvas-sub text-text-secondary hover:text-white'
              }`}
            >
              <span className="flex items-center gap-1.5 truncate">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </span>
              <span className={`text-[10px] px-1.5 py-0.5 border border-black shrink-0 ${active ? 'bg-black text-cern-cyan' : 'bg-canvas-surface text-emerald-400'}`}>
                {tab.tag}
              </span>
            </button>
          );
        })}
      </div>

      {/* Canvas + Live Parameter Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="bg-black border-2 border-black shadow-[4px_4px_0px_#000]">
            <div className="px-3 py-1.5 bg-canvas-raised border-b-2 border-black flex items-center justify-between font-mono text-[10px] text-text-muted">
              <span>60 FPS HiDPI NASA TELEMETRY VIEWPORT</span>
              <span className="text-emerald-400 uppercase">{simMode.replace(/-/g, ' ')}</span>
            </div>
            <canvas ref={canvasRef} className="w-full block min-h-[320px]" aria-label="Live NASA Physics Canvas" />
          </div>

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
                  <span className="text-amber-300 font-bold">{neoMetrics.energyMtTnt.toFixed(1)} MT TNT</span>
                </div>
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">DART Deflection Δb</span>
                  <span className="text-emerald-400 font-bold">+{neoMetrics.deflectionKm.toFixed(0)} km</span>
                </div>
              </div>
              <MathFormula tex="E_{\text{kin}} = \tfrac{1}{2}mv^2, \qquad \Delta b \approx 3\,\Delta v\,t_{\text{lead}}" />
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
              <MathFormula tex="P_{\text{ram}} = n_p m_p v^2, \qquad r_{\text{mp}} \propto P_{\text{ram}}^{-1/6}" />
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
              <MathFormula tex="\Delta F = \left(\frac{R_p}{R_*}\right)^2" />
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
              <MathFormula tex="L_{\text{fs}} = 20\log_{10}\!\left(\frac{4\pi d}{\lambda}\right)" />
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
              <MathFormula tex="\Delta v_{\text{TLI}} \approx 3.12\text{ km/s}, \qquad q_{\text{conv}} \propto v^3/\sqrt{R_n}" />
            </>
          )}
        </div>
      </div>

      <Eli5Card
        title="ELI5: Why Real-Time Spacecraft Telemetry Feeds Matter"
        analogy="Just like pilots check live radar before takeoff, NASA mission directors combine live asteroid tracking (NeoWs + JPL CAD), solar CME eruptions (DONKI), TESS/JWST exoplanet transits, L1 Earth cameras (DSCOVR EPIC), and Earth-hazard satellites (EONET) so rockets, astronauts, and dishes stay safe every second!"
        keyPoints={[
          'A tiny 2 mm/s push years ahead of time shifts an asteroid sideways by thousands of kilometers—the exact principle NASA proved with the DART impactor!',
          'Even a fast 1,500 km/s Coronal Mass Ejection takes ~27 hours to cross 1 AU, giving astronauts and satellites critical warning time.',
        ]}
        whatToTry="Switch between the 5 live-data modes above—inspect today’s actual DONKI solar CMEs, TESS exoplanets, or NeoWs/JPL asteroids!"
        citationLabel="NASA EPIC · NeoWs · JPL CAD · DONKI · Exoplanet Archive · EONET"
      />
    </section>
  );
};
