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
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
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
  Wind,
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
const RocketAeroLab = dynamic(() => import('./RocketAeroLab').then((m) => m.RocketAeroLab));

export type UniverseMode =
  | 'rockets'
  | 'jets'
  | 'aero'
  | 'lensing'
  | 'black-hole'
  | 'wormhole'
  | 'gw-merger'
  | 'pulsar-stars'
  | 'cosmos-hawking'
  | 'cosmic'
  | 'dark-matter'
  | 'antimatter';

const UNIVERSE_MODES: { id: UniverseMode; subtitle: string; label: string; group: 'aerospace' | 'native' | 'cern-space'; icon: LucideIcon }[] = [
  { id: 'rockets', subtitle: 'NASA · SpaceX · ISRO · ESA · JAXA · CNSA', label: 'Rocket Engines Bench', group: 'aerospace', icon: Rocket },
  { id: 'jets', subtitle: 'Turbofan to Scramjet', label: 'Jet Propulsion Cycles', group: 'aerospace', icon: Flame },
  { id: 'aero', subtitle: 'Wind Tunnel & Mach μ', label: 'Aerodynamics & Shocks', group: 'aerospace', icon: Wind },
  { id: 'lensing', subtitle: 'Curved Geodesics', label: 'Why Gravity Bends Light', group: 'native', icon: Eye },
  { id: 'black-hole', subtitle: 'Schwarzschild & Time', label: 'Black Holes & Horizons', group: 'native', icon: Orbit },
  { id: 'wormhole', subtitle: 'Morris-Thorne Bridge', label: 'Wormholes & Exotic Energy', group: 'native', icon: GitMerge },
  { id: 'gw-merger', subtitle: 'LIGO Chirp & Ripples', label: 'Gravitational Waves', group: 'native', icon: Waves },
  { id: 'pulsar-stars', subtitle: 'Teaspoon Density & c', label: 'Pulsars & Neutron Stars', group: 'native', icon: Radio },
  { id: 'cosmos-hawking', subtitle: 'Hawking & Redshift', label: 'Expanding Space & Pairs', group: 'native', icon: Sparkles },
  { id: 'cosmic', subtitle: 'Early Universe', label: 'Big Bang Time Machine', group: 'cern-space', icon: Flame },
  { id: 'dark-matter', subtitle: 'Galactic Halos', label: 'Dark Matter & Axions', group: 'cern-space', icon: EyeOff },
  { id: 'antimatter', subtitle: 'Space Asymmetry', label: 'Antimatter & Gravity Drop', group: 'cern-space', icon: Atom },
];

export const UniverseLawsLab: React.FC<{ initialMode?: UniverseMode }> = ({ initialMode = 'rockets' }) => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [mode, setMode] = useState<UniverseMode>(initialMode);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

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
        legend: 'Degrees (°)',
        path: pts.join(' '),
        dotX: 14 + ((impactParamRs - 1.6) / 6.4) * 252,
        dotY: 84 - Math.min(72, (lensing.deflectionDeg / 75) * 72),
        threshX: 14 + ((2.598 - 1.6) / 6.4) * 252,
        threshLabel: '2.60 r_s Capture',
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
        legend: 'Time Flow dτ/dt',
        path: pts.join(' '),
        dotX: 14 + ((observerRadiusRs - 1.02) / 8.98) * 252,
        dotY: 84 - bh.timeDilationFactor * 70,
        threshX: 14 + ((1.5 - 1.02) / 8.98) * 252,
        threshLabel: '1.5 r_s Photon',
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
        legend: `Throat b₀=${throatRadiusKm.toFixed(1)}km`,
        path: pts.join(' '),
        dotX: 140,
        dotY: 84 - ((throatRadiusKm / Math.sqrt(throatRadiusKm * throatRadiusKm + 25)) * 62 + 8),
        threshX: 140,
        threshLabel: 'Neck l = 0',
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
        legend: 'Freq (Hz)',
        path: pts.join(' '),
        dotX: 14 + ((gwSepKm - 220) / 980) * 252,
        dotY: 84 - Math.min(72, (gw.frequencyHz / 260) * 72),
        threshX: 14 + ((Math.max(220, Math.min(1150, gw.iscoSeparationKm)) - 220) / 980) * 252,
        threshLabel: 'ISCO Merge',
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
        legend: 'Fraction of c',
        path: pts.join(' '),
        dotX: 14 + ((pulsarMassSolar - 0.5) / 2.3) * 252,
        dotY: 84 - Math.min(72, pulsar.escapeFractionC * 72),
        threshX: 14 + ((2.17 - 0.5) / 2.3) * 252,
        threshLabel: '2.17 M☉ TOV',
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
      legend: 'km/s/Mpc',
      path: pts.join(' '),
      dotX: 14 + ((scaleFactorA - 0.25) / 1.45) * 252,
      dotY: 84 - Math.min(72, (expansion.hubbleRateKmSMpc / 320) * 72),
      threshX: 14 + ((1.0 - 0.25) / 1.45) * 252,
      threshLabel: 'Today a=1.0',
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
  ]);

  // First-Grade HiDPI 60 FPS Universe Canvas using shared @/lib/cernVisuals
  useEffect(() => {
    if (
      mode !== 'lensing' &&
      mode !== 'black-hole' &&
      mode !== 'wormhole' &&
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
      if (isPlaying && !reduceMotion && isVisible) {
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
        const rsPx = 28;
        const photonR = rsPx * 1.5; // 42 px
        const shadowR = rsPx * 2.15;

        // 1. Volumetric 48-Stream Keplerian Doppler-Beamed Accretion Vortex
        for (let k = 0; k < 48; k++) {
          const ang = (k / 48) * Math.PI * 2 + t * (1.45 + (k % 5) * 0.35);
          const orbitR = shadowR + 6 + (k % 6) * 12;
          const ox = cx + Math.cos(ang) * orbitR * 1.45;
          const oy = cy + Math.sin(ang) * orbitR * 0.38;
          const dopplerBright = ox < cx ? '0, 229, 255' : '251, 146, 60';
          drawAdditiveGlowDot(ctx, ox, oy, 8 + (ox < cx ? 6 : 2), dopplerBright, ox < cx ? 0.9 : 0.62);
        }

        // Lensed Upper & Lower Accretion Halo Arches (bent light from back of disk!)
        const upperHalo = Array.from({ length: 30 }, (_, i) => {
          const a = Math.PI + (i / 29) * Math.PI;
          return { x: cx + Math.cos(a) * (photonR + 18), y: cy + Math.sin(a) * (photonR + 16) };
        });
        const lowerHalo = Array.from({ length: 30 }, (_, i) => {
          const a = (i / 29) * Math.PI;
          return { x: cx + Math.cos(a) * (photonR + 14), y: cy + Math.sin(a) * (photonR + 12) };
        });
        drawPhosphorCurve(ctx, upperHalo, '#FBBF24', 2.2, 0.8);
        drawPhosphorCurve(ctx, lowerHalo, '#FB923C', 1.6, 0.65);

        // 2. Photon Sphere Dashed Ring (1.5 r_s) + Pure Black Schwarzschild Horizon (1.0 r_s)
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, photonR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#000000';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rsPx, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 3. Orbiting Probe at Observer Radius (r / r_s)
        const probeOrbitPx = Math.min(w * 0.42, observerRadiusRs * rsPx);
        const probeAng = t * 0.7 * bh.timeDilationFactor;
        const probeX = cx + Math.cos(probeAng) * probeOrbitPx;
        const probeY = cy + Math.sin(probeAng) * probeOrbitPx * 0.55;
        drawAdditiveGlowDot(ctx, probeX, probeY, 12, '0, 255, 102', 0.95);
        const lblX = Math.max(24, Math.min(w - 110, probeX >= cx ? probeX + 12 : probeX - 102));
        const lblY = probeY >= cy ? probeY + 14 : probeY - 12;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.85)';
        ctx.fillRect(lblX - 3, lblY - 10, 96, 14);
        ctx.fillStyle = '#00FF66';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`Probe (${observerRadiusRs.toFixed(2)} r_s)`, lblX, lblY);

        // 4. Dual Clocks Strip Comparing Local Horizon Time vs Earth Time
        const oscTop = h - 66;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, oscTop, w - 32, 50);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(16, oscTop, w - 32, 50);

        // Left: Probe Analog Clock ticking slowly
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
      } else if (mode === 'wormhole') {
        // Morris-Thorne Dual-Sheet Embedding Funnel
        const pinch = wormhole.stableThroat ? 1.0 : Math.max(0.18, exoticEnergyPct / 100);
        const throatHalfW = (26 + throatRadiusKm * 5.2) * pinch;
        const neckY = cy;
        const upperY = cy - 72;
        const lowerY = cy + 72;

        // Upper Universe Sheet Grid (Earth) & Lower Sheet Grid (Andromeda)
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.32)';
        ctx.lineWidth = 1.2;
        for (const sheetY of [upperY, lowerY]) {
          ctx.beginPath();
          ctx.moveTo(28, sheetY);
          ctx.lineTo(cx - throatHalfW - 42, sheetY);
          ctx.moveTo(cx + throatHalfW + 42, sheetY);
          ctx.lineTo(w - 28, sheetY);
          ctx.stroke();
        }

        // Left & Right Curved Throat Walls via Hyperbolic Catenoid r(y) = b0 * cosh
        const buildWall = (side: -1 | 1) => {
          const pts: { x: number; y: number }[] = [];
          for (let i = 0; i <= 24; i++) {
            const u = (i / 24) * 2 - 1; // -1 to +1
            const py = neckY + u * 72;
            const flare = throatHalfW + Math.pow(Math.abs(u), 2.3) * 44;
            pts.push({ x: cx + side * flare, y: py });
          }
          return pts;
        };
        const leftWall = buildWall(-1);
        const rightWall = buildWall(1);
        const throatCol = wormhole.stableThroat ? '#C084FC' : '#EF4444';
        drawPhosphorCurve(ctx, leftWall, throatCol, 2.2, 0.95);
        drawPhosphorCurve(ctx, rightWall, throatCol, 2.2, 0.95);

        // Rotating 3D Longitude Meridians + Glowing Latitude Rings inside Funnel
        for (let m = -3; m <= 3; m++) {
          const meridian = Array.from({ length: 21 }, (_, idx) => {
            const u = (idx / 20) * 2 - 1;
            const py = neckY + u * 72;
            const flare = throatHalfW + Math.pow(Math.abs(u), 2.3) * 44;
            const phaseOffset = Math.sin(t * 0.9 + m * 0.55) * 0.28;
            return { x: cx + (m / 3.2 + phaseOffset * (1 - Math.abs(u))) * flare, y: py };
          });
          drawPhosphorCurve(ctx, meridian, wormhole.stableThroat ? 'rgba(192, 132, 252, 0.55)' : 'rgba(239, 68, 68, 0.55)', 1.0, 0.55);
        }
        for (const rFrac of [-0.65, -0.32, 0.32, 0.65]) {
          const flare = throatHalfW + Math.pow(Math.abs(rFrac), 2.3) * 44;
          ctx.strokeStyle = wormhole.stableThroat ? 'rgba(0, 229, 255, 0.28)' : 'rgba(239, 68, 68, 0.28)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(cx, neckY + rFrac * 72, flare, 8, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Glowing Throat Mouth Rings at Center Neck
        ctx.strokeStyle = wormhole.stableThroat ? '#00E5FF' : '#EF4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, neckY, throatHalfW, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        drawAdditiveGlowDot(ctx, cx, neckY, 24 + pulse * 10, wormhole.stableThroat ? '0, 229, 255' : '239, 68, 68', 0.8);

        // Animated Shortcut Probe Path through Wormhole Throat vs Slow Outer Space Photon
        const shortcutPts = [
          { x: cx - throatHalfW - 55, y: upperY },
          { x: cx - throatHalfW - 14, y: upperY + 14 },
          { x: cx, y: neckY },
          { x: cx + throatHalfW + 14, y: lowerY - 14 },
          { x: cx + throatHalfW + 55, y: lowerY },
        ];
        drawPhosphorCurve(ctx, shortcutPts, '#00FF66', 1.8, 0.8);

        const sProg = (t * 0.45) % 1;
        const segIdx = Math.min(shortcutPts.length - 2, Math.floor(sProg * (shortcutPts.length - 1)));
        const localF = sProg * (shortcutPts.length - 1) - segIdx;
        const sx = shortcutPts[segIdx].x + (shortcutPts[segIdx + 1].x - shortcutPts[segIdx].x) * localF;
        const sy = shortcutPts[segIdx].y + (shortcutPts[segIdx + 1].y - shortcutPts[segIdx].y) * localF;
        drawAdditiveGlowDot(ctx, sx, sy, 11, '0, 255, 102', 0.95);
        // Competing slow normal-space light photon on far right outer edge
        const outerY = upperY + sProg * (lowerY - upperY);
        drawAdditiveGlowDot(ctx, w - 34, outerY, 8, '255, 230, 0', 0.8);

        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('UNIVERSE A (EARTH SECTOR)', 28, upperY - 10);
        ctx.fillText('UNIVERSE B (ANDROMEDA EXIT)', 28, lowerY + 16);

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = wormhole.stableThroat ? '#00FF66' : '#EF4444';
        ctx.fillText(
          wormhole.stableThroat
            ? `EXOTIC ENERGY VERIFIED (${exoticEnergyPct}%) · SHORTCUT TIME: ${wormhole.wormholeTransitSeconds.toFixed(2)} s vs ${bridgeSepLy.toLocaleString()} YEARS NORMAL SPACE`
            : `THROAT PINCHING SHUT (${exoticEnergyPct}% < 100%) · ORDINARY MATTER COLLAPSES WORMHOLE TO BLACK HOLE`,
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
      }

      // Top Left Telemetry Badge
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`PARTON × GENERAL RELATIVITY ENGINE // ${mode.toUpperCase()}`, 18, 22);

      if (isPlaying && !reduceMotion && isVisible) {
        raf = requestAnimationFrame(render);
      }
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
    reduceMotion,
  ]);

  const showNativeCanvas =
    mode === 'lensing' ||
    mode === 'black-hole' ||
    mode === 'wormhole' ||
    mode === 'gw-merger' ||
    mode === 'pulsar-stars' ||
    mode === 'cosmos-hawking';

  return (
    <div className="space-y-5">
      {/* Mode Selector Bar (Aerospace + Relativity + CERN Cosmos unified 12-module Hub) */}
      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-semibold text-white">
              Space, Rockets, Jets &amp; Universe Laws Hub (12 Integrated Labs)
            </span>
            <span className="px-2 py-0.5 bg-canvas-sub border border-black text-[10px] font-mono text-cern-cyan">
              3 Rockets/Jets/Aero + 6 Relativity + 3 CERN Cosmos Labs
            </span>
          </div>
          <FidelityBadge type="ANALYTIC" />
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
        title={
          mode === 'lensing'
            ? 'ELI5: Why Gravity Bends Light (Even Though Photons Have Zero Mass!)'
            : mode === 'black-hole'
            ? 'ELI5: Black Holes, Event Horizons & Slow-Motion Clocks'
            : mode === 'wormhole'
            ? 'ELI5: Wormholes & Why Exotic Negative Energy Stops Collapse'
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
            ? 'Imagine swimming up a river waterfall where water speeds up past your top swimming speed: past the Event Horizon, even light cannot swim back out, and clocks tick visibly slower near the edge!'
            : mode === 'wormhole'
            ? 'Draw two dots at opposite ends of a sheet of paper: normally you walk all the way across. Fold the paper and poke a short pencil tunnel between them—that shortcut is a wormhole, needing negative quantum energy so gravity doesn’t slam it shut!'
            : mode === 'gw-merger'
            ? 'Drop two spinning stones closer and closer together on a still lake: the water ripples faster and faster until splash! When two black holes collide, they ripple actual distances across Earth by a fraction of a proton width!'
            : mode === 'pulsar-stars'
            ? 'Crush the entire Sun down to the size of a single city (~22 km across)! Atoms collapse into pure neutrons—one teaspoon weighs ~2 billion tons, and its magnetic jets sweep past Earth hundreds of times per second!'
            : 'Imagine baking raisin bread: as dough expands, every raisin stays put while gaps stretch between all raisins—stretching passing blue light waves into deeper red infrared!'
        }
        keyPoints={[
          mode === 'lensing'
            ? 'Einstein proved gravity bends light twice as strongly as Newton predicted (1.75″ at the Sun during the 1919 eclipse).'
            : mode === 'gw-merger'
            ? 'LIGO hears binary mergers as rising frequency "chirps" carrying 10⁴⁹ Watts of pure spacetime wave energy.'
            : 'Every parameter below computes live relativistic metrics directly inside @cern-x/sim-core.',
        ]}
        whatToTry="Drag sliders or click Presets below—watch the live spacetime CAD canvas and quantitative chart update instantaneously!"
        citationLabel="Einstein GR (1915), LIGO GW150914, EHT M87*, Hawking (1974) & Morris-Thorne (1988)"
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

          {/* Quantitative SVG Plot */}
          <div className="p-2.5 bg-canvas-sub border border-black space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono text-text-muted">
              <span>{curveSvg.title}</span>
              <span className="text-cern-cyan">{curveSvg.legend}</span>
            </div>
            <svg viewBox="0 0 280 96" className="w-full h-24 bg-[#040812] border border-black">
              <line
                x1={curveSvg.threshX}
                y1={8}
                x2={curveSvg.threshX}
                y2={88}
                stroke="#FF0055"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={curveSvg.threshX > 185 ? curveSvg.threshX - 4 : curveSvg.threshX + 4}
                y={17}
                textAnchor={curveSvg.threshX > 185 ? 'end' : 'start'}
                fill="#FF0055"
                fontSize="8"
                fontFamily="monospace"
              >
                {curveSvg.threshLabel}
              </text>
              <path d={curveSvg.path} fill="none" stroke="#00E5FF" strokeWidth="2.2" />
              <circle cx={curveSvg.dotX} cy={curveSvg.dotY} r="4.5" fill="#FFE600" stroke="#000" strokeWidth="1.2" />
            </svg>
          </div>

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula
              tex={
                mode === 'lensing'
                  ? '\\alpha_{\\text{GR}} = \\frac{4GM}{c^2 b} = 2\\,\\alpha_{\\text{Newton}}, \\qquad b_{\\text{crit}} = \\frac{3\\sqrt{3}}{2}r_s'
                  : mode === 'black-hole'
                  ? 'r_s = \\frac{2GM}{c^2}, \\qquad d\\tau = dt\\sqrt{1 - \\frac{r_s}{r}}'
                  : mode === 'wormhole'
                  ? 'ds^2 = -c^2 dt^2 + dl^2 + (b_0^2 + l^2)\\,d\\Omega^2'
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
                {mode === 'black-hole' && 'Schwarzschild Horizon, Photon Ring & Time Dilation Twin'}
                {mode === 'wormhole' && 'Morris-Thorne Curved Tunnel & Stress-Energy Verifier'}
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
            </div>

            {/* Scientific Intuition & Principle Verdict */}
            <div
              className={`p-3 border-2 border-black text-xs font-sans flex items-start gap-2 ${
                (mode === 'lensing' && lensing.capturesPhoton) ||
                (mode === 'wormhole' && !wormhole.stableThroat) ||
                (mode === 'pulsar-stars' && pulsar.collapsesToBlackHole)
                  ? 'bg-amber-950/85 text-amber-100'
                  : 'bg-emerald-950/85 text-emerald-100'
              }`}
            >
              {(mode === 'lensing' && lensing.capturesPhoton) ||
              (mode === 'wormhole' && !wormhole.stableThroat) ||
              (mode === 'pulsar-stars' && pulsar.collapsesToBlackHole) ? (
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <div>
                <strong className="font-mono block mb-0.5">
                  {mode === 'lensing' && 'Why Zero-Mass Light Bends Around Stars & Black Holes'}
                  {mode === 'black-hole' && 'Einstein Time Dilation & Event Horizon Shadow'}
                  {mode === 'wormhole' &&
                    (wormhole.stableThroat
                      ? 'Exotic Negative Energy Keeps the Morris-Thorne Bridge Traversable'
                      : 'Positive-Energy Instability: Throat Pinches Into Black Hole')}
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
                  {mode === 'wormhole' &&
                    'General Relativity allows wormhole tunnels math-wise, yet ordinary positive energy pinches them shut before anything crosses—demanding quantum negative stress-energy (ρ + p < 0).'}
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
      ) : mode === 'rockets' || mode === 'jets' || mode === 'aero' ? (
        <RocketAeroLab
          embedded
          activeSubTab={mode}
          onSubTabChange={(t) => setMode(t)}
        />
      ) : (
        <div>
          {mode === 'cosmic' && <CosmicHistoryLab />}
          {mode === 'dark-matter' && <DarkMatterHaloscope />}
          {mode === 'antimatter' && <AntimatterSimulator />}
        </div>
      )}
    </div>
  );
};
