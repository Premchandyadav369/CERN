'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { UniverseEmblem, type EmblemId } from '@/components/ui/UniverseEmblems';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  drawVectorArrow,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  Shield,
  Zap,
  Radiation,
  ZoomIn,
  Orbit,
  Activity,
  Clock,
  Scissors,
  Magnet,
  Sparkles,
  Play,
  Pause,
  Crosshair,
  ShieldCheck,
  AlertTriangle,
  Minimize2,
  Hammer,
  Wind,
  Atom,
  type LucideIcon,
} from 'lucide-react';

const McuTechShowcaseLab = dynamic(() => import('./McuTechShowcaseLab').then((m) => m.McuTechShowcaseLab));
const McuPack2Lab = dynamic(() => import('./McuPack2Lab').then((m) => m.McuPack2Lab));
const QuantumScaleZoomSimulator = dynamic(() => import('./QuantumScaleZoomSimulator').then((m) => m.QuantumScaleZoomSimulator));
const MirrorDimensionLab = dynamic(() => import('./MirrorDimensionLab').then((m) => m.MirrorDimensionLab));
const SpiderVertexLab = dynamic(() => import('./SpiderVertexLab').then((m) => m.SpiderVertexLab));
const TvaTimelineSimulator = dynamic(() => import('./TvaTimelineSimulator').then((m) => m.TvaTimelineSimulator));
const TvaIntakeDeskSimulator = dynamic(() => import('./TvaIntakeDeskSimulator').then((m) => m.TvaIntakeDeskSimulator));
const MonopoleArenaSimulator = dynamic(() => import('./MonopoleArenaSimulator').then((m) => m.MonopoleArenaSimulator));
const BifrostHeavyIonSimulator = dynamic(() => import('./BifrostHeavyIonSimulator').then((m) => m.BifrostHeavyIonSimulator));

type McuTab =
  | 'vibranium'
  | 'thor-lightning'
  | 'hulk-gamma'
  | 'pym-particles'
  | 'stormbreaker'
  | 'falcon-wings'
  | 'war-machine'
  | 'avengers-quantum'
  | 'wakanda-tech'
  | 'spider-web'
  | 'sling-ring'
  | 'silver-surfer'
  | 'cyclops-optic'
  | 'wolverine-adamantium'
  | 'scarlet-witch'
  | 'quicksilver-mach'
  | 'captain-marvel'
  | 'helicarrier'
  | 'doc-ock-fusion'
  | 'quantum-zoom'
  | 'mirror-dimensions'
  | 'displaced-vertex'
  | 'tva-timeline'
  | 'tva-intake'
  | 'monopole-arena'
  | 'bifrost-rays';

const MCU_EMBLEM_MAP: Partial<Record<McuTab, EmblemId>> = {
  'pym-particles': 'pym-nested',
  stormbreaker: 'stormbreaker-axe',
  'falcon-wings': 'falcon-delta',
  'war-machine': 'war-reticle',
  'avengers-quantum': 'mobius-loop',
  'wakanda-tech': 'panther-slash',
  'spider-web': 'spider-web',
  'sling-ring': 'sling-portal',
  'silver-surfer': 'cosmic-board',
  'cyclops-optic': 'optic-visor',
  'wolverine-adamantium': 'triple-claws',
  'scarlet-witch': 'chaos-hex',
  'quicksilver-mach': 'mach-chevron',
  'captain-marvel': 'binary-star',
  helicarrier: 'quad-rotor',
  'doc-ock-fusion': 'fusion-arms',
  vibranium: 'shield-rings',
  'thor-lightning': 'lightning-bolt',
  'hulk-gamma': 'radiation',
  'quantum-zoom': 'atom-orbital',
  'mirror-dimensions': 'black-hole',
  'bifrost-rays': 'lhc-ring',
};

const MCU_TABS: { id: McuTab; hero: string; label: string; group: 'native' | 'tech' | 'pack2' | 'cern-suite'; icon: LucideIcon }[] = [
  { id: 'pym-particles', hero: 'Ant-Man / Wasp', label: 'Pym Particles & Shrink Physics', group: 'tech', icon: Minimize2 },
  { id: 'stormbreaker', hero: 'Thor', label: 'Stormbreaker & Bifrost Forge', group: 'tech', icon: Hammer },
  { id: 'falcon-wings', hero: 'Falcon', label: 'EXO-7 Wing Suit & Redwing', group: 'tech', icon: Wind },
  { id: 'war-machine', hero: 'War Machine', label: 'Battle Machine Railgun & Heat', group: 'tech', icon: Crosshair },
  { id: 'avengers-quantum', hero: 'Avengers', label: 'Quantum Tunnel & Casimir GPS', group: 'tech', icon: Atom },
  { id: 'wakanda-tech', hero: 'Panther / Vision', label: 'Vibranium Weave & Phasing', group: 'tech', icon: Shield },
  { id: 'spider-web', hero: 'Spider-Man', label: 'Web Shooters & Pendulum Swing', group: 'pack2', icon: Activity },
  { id: 'sling-ring', hero: 'Dr. Strange', label: 'Sling Ring & Entropy Rewind', group: 'pack2', icon: Orbit },
  { id: 'silver-surfer', hero: 'Silver Surfer', label: 'Cosmic Sail & Doppler Shift', group: 'pack2', icon: Sparkles },
  { id: 'cyclops-optic', hero: 'Cyclops', label: 'Ruby-Quartz Optic Diffraction', group: 'pack2', icon: Crosshair },
  { id: 'wolverine-adamantium', hero: 'Wolverine', label: 'Adamantium Claws & Fracture', group: 'pack2', icon: Shield },
  { id: 'scarlet-witch', hero: 'Scarlet Witch', label: 'Chaos Hex & Higgs Potential', group: 'pack2', icon: Zap },
  { id: 'quicksilver-mach', hero: 'Quicksilver', label: 'Mach-10 Sprint & Aero Heat', group: 'pack2', icon: Wind },
  { id: 'captain-marvel', hero: 'Capt. Marvel', label: 'Binary Photon & Cherenkov', group: 'pack2', icon: Sparkles },
  { id: 'helicarrier', hero: 'S.H.I.E.L.D.', label: 'Helicarrier 4-Rotor Hover', group: 'pack2', icon: Wind },
  { id: 'doc-ock-fusion', hero: 'Doc Ock', label: 'Tritium Sun & PID Arms', group: 'pack2', icon: Atom },
  { id: 'vibranium', hero: 'Capt. America', label: 'Vibranium Shield Kinetic Lab', group: 'native', icon: Shield },
  { id: 'thor-lightning', hero: 'Thor', label: 'Lightning Plasma & Air Breakdown', group: 'native', icon: Zap },
  { id: 'hulk-gamma', hero: 'Hulk', label: 'Gamma Ray & Pair Production', group: 'native', icon: Radiation },
  { id: 'quantum-zoom', hero: 'Ant-Man', label: 'Quantum Realm Scale Zoom', group: 'cern-suite', icon: ZoomIn },
  { id: 'mirror-dimensions', hero: 'Dr. Strange', label: 'Mirror Extra Dimensions', group: 'cern-suite', icon: Orbit },
  { id: 'displaced-vertex', hero: 'Spider-Verse', label: 'Displaced Vertex LLP', group: 'cern-suite', icon: Activity },
  { id: 'tva-timeline', hero: 'Loki / TVA', label: 'Sacred Timeline Vacuum', group: 'cern-suite', icon: Clock },
  { id: 'tva-intake', hero: 'TVA Trigger', label: '40 MHz Variant Intake', group: 'cern-suite', icon: Scissors },
  { id: 'monopole-arena', hero: 'Magneto', label: 'MoEDAL Monopole Arena', group: 'cern-suite', icon: Magnet },
  { id: 'bifrost-rays', hero: 'Bifrost', label: 'Heavy-Ion QGP Shower', group: 'cern-suite', icon: Sparkles },
];

export const AvengersMcuHub: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [tab, setTabState] = useState<McuTab>('pym-particles');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sub = new URLSearchParams(window.location.search).get('sub') as McuTab | null;
    if (sub && MCU_TABS.some((t) => t.id === sub)) {
      setTabState(sub);
    }
  }, []);

  const setTab = (id: McuTab) => {
    setTabState(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('module', 'mcu-avengers');
      url.searchParams.set('sub', id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  // 1. Cap's Vibranium Shield Physics
  const [impactMassKg, setImpactMassKg] = useState<number>(35);
  const [impactSpeedMs, setImpactSpeedMs] = useState<number>(95);
  const [absorptionPct, setAbsorptionPct] = useState<number>(92);

  // 2. Thor Lightning Plasma Physics
  const [arcVoltageMv, setArcVoltageMv] = useState<number>(120);
  const [arcCurrentKa, setArcCurrentKa] = useState<number>(45);
  const [gapMeters, setGapMeters] = useState<number>(35);

  // 3. Hulk Gamma Pair-Production Physics
  const [photonEnergyMev, setPhotonEnergyMev] = useState<number>(2.5);
  const [shieldCmLead, setShieldCmLead] = useState<number>(4);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);
  const impulseRef = useRef<number>(1);

  const triggerPulse = () => {
    impulseRef.current = 1.0;
  };

  // Derived Physics: Vibranium
  const kineticEnergyJ = 0.5 * impactMassKg * impactSpeedMs * impactSpeedMs;
  const absorbedEnergyJ = kineticEnergyJ * (absorptionPct / 100);
  const recoilEnergyJ = kineticEnergyJ - absorbedEnergyJ;
  const momentumNs = impactMassKg * impactSpeedMs;
  // Shield temp rise if absorbed energy turns to heat (C_v ~ 450 J/kgK, 5.4 kg shield)
  const shieldTempRiseK = absorbedEnergyJ / (5.4 * 450);

  // Derived Physics: Thor Lightning (Breakdown of dry air ~ 3.0 MV/m)
  const electricFieldMvM = arcVoltageMv / Math.max(1, gapMeters);
  const airIonized = electricFieldMvM >= 3.0;
  const arcPowerGw = (arcVoltageMv * 1e6 * (arcCurrentKa * 1e3)) / 1e9;
  const channelTempK = airIonized ? Math.round(18000 + (arcCurrentKa / 200) * 18000) : 293;

  // Derived Physics: Hulk Gamma (Pair production threshold = 2 * m_e * c^2 = 1.022 MeV)
  const pairThresholdMev = 1.022;
  const canCreateMatter = photonEnergyMev >= pairThresholdMev;
  // Lead half-value layer at ~2 MeV is roughly 1.2 cm
  const transmittedPct = Math.pow(0.5, shieldCmLead / 1.2) * 100;
  const excessEnergyMev = Math.max(0, photonEnergyMev - pairThresholdMev);

  // Quantitative response curve for right-hand telemetry plot
  const curveSvg = useMemo(() => {
    const pts: string[] = [];
    if (tab === 'vibranium') {
      for (let i = 0; i <= 25; i++) {
        const pct = i * 4;
        const recKj = (kineticEnergyJ * (1 - pct / 100)) / 1000;
        const maxKj = Math.max(0.001, kineticEnergyJ / 1000);
        const x = 14 + (pct / 100) * 252;
        const y = 84 - Math.min(72, (recKj / maxKj) * 72);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'Recoil Kinetic Energy vs Damping %',
        legend: `${(recoilEnergyJ / 1000).toFixed(2)} kJ`,
        path: pts.join(' '),
        dotX: 14 + (absorptionPct / 100) * 252,
        dotY: 84 - Math.min(72, (recoilEnergyJ / Math.max(1, kineticEnergyJ)) * 72),
        thresholdX: 14 + 0.9 * 252,
        thresholdLabel: '90% Vib.',
        xLabels: ['0%', '50%', '100% Damp'] as [string, string, string],
        yLabels: ['0', '50%', '100% KE'] as [string, string, string],
      };
    }
    if (tab === 'thor-lightning') {
      for (let i = 0; i <= 25; i++) {
        const v = 20 + (i / 25) * 280;
        const eField = v / Math.max(1, gapMeters);
        const x = 14 + ((v - 20) / 280) * 252;
        const y = 84 - Math.min(72, (eField / 12) * 72);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      const threshV = gapMeters * 3.0;
      return {
        title: `Electric Field vs Arc Voltage (d = ${gapMeters} m)`,
        legend: `${electricFieldMvM.toFixed(2)} MV/m`,
        path: pts.join(' '),
        dotX: 14 + ((arcVoltageMv - 20) / 280) * 252,
        dotY: 84 - Math.min(72, (electricFieldMvM / 12) * 72),
        thresholdX: threshV >= 20 && threshV <= 300 ? 14 + ((threshV - 20) / 280) * 252 : null,
        thresholdLabel: '3 MV/m',
        xLabels: ['20 MV', '160', '300 MV'] as [string, string, string],
        yLabels: ['0', '6', '12 MV/m'] as [string, string, string],
      };
    }
    // Hulk Gamma: Pair-production probability turn-on above 1.022 MeV
    for (let i = 0; i <= 30; i++) {
      const e = 0.2 + (i / 30) * 4.8;
      const prob = e < 1.022 ? 0.03 : 0.08 + 0.92 * (1 - Math.exp(-(e - 1.022) / 1.4));
      const x = 14 + ((e - 0.2) / 4.8) * 252;
      const y = 84 - prob * 70;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    const curProb = photonEnergyMev < 1.022 ? 0.03 : 0.08 + 0.92 * (1 - Math.exp(-(photonEnergyMev - 1.022) / 1.4));
    return {
      title: 'QED Pair-Production Cross-Section vs Eγ',
      legend: `${photonEnergyMev.toFixed(2)} MeV`,
      path: pts.join(' '),
      dotX: 14 + ((photonEnergyMev - 0.2) / 4.8) * 252,
      dotY: 84 - curProb * 70,
      thresholdX: 14 + ((1.022 - 0.2) / 4.8) * 252,
      thresholdLabel: '1.022 MeV',
      xLabels: ['0.2 MeV', '2.6', '5.0 MeV'] as [string, string, string],
      yLabels: ['0%', '50%', '100%'] as [string, string, string],
    };
  }, [tab, kineticEnergyJ, absorptionPct, recoilEnergyJ, gapMeters, arcVoltageMv, electricFieldMvM, photonEnergyMev]);

  // First-Grade HiDPI Canvas Renderer using shared @/lib/cernVisuals
  useEffect(() => {
    if (tab !== 'vibranium' && tab !== 'thor-lightning' && tab !== 'hulk-gamma') return;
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
        phaseRef.current += 0.032;
        impulseRef.current = Math.max(0.15, impulseRef.current * 0.972);
      }

      const vp = setupHiDpiCanvas(canvas, 620, 320);
      if (!vp) return;
      const { ctx, width: w, height: h } = vp;
      const t = phaseRef.current;
      const impulse = impulseRef.current;

      drawCernGridBackdrop(ctx, w, h, {
        accentColor:
          tab === 'hulk-gamma'
            ? 'rgba(0, 255, 102, 0.075)'
            : tab === 'thor-lightning'
            ? 'rgba(56, 189, 248, 0.085)'
            : 'rgba(0, 229, 255, 0.08)',
        bgInner: tab === 'hulk-gamma' ? '#071B14' : '#09162B',
        bgOuter: '#03060D',
        gridStep: 26,
        showScanlines: true,
        showCrosshair: false,
      });

      const sceneCy = h * 0.44;

      if (tab === 'vibranium') {
        const shieldX = w * 0.56;
        const cycle = (t * 0.85) % 1;
        const strikeImpact = cycle > 0.72 && cycle < 0.94 ? Math.sin(((cycle - 0.72) / 0.22) * Math.PI) : impulse * 0.4;

        // 1. Mach Incoming Kinetic Projectile + Volumetric Trail
        const projStart = 38;
        const projHit = shieldX - 24;
        const projX = cycle < 0.75 ? projStart + (cycle / 0.75) * (projHit - projStart) : projHit - (cycle - 0.75) * 4 * (1 - absorptionPct / 100) * 140;
        const trailPts = Array.from({ length: 14 }, (_, i) => ({
          x: Math.max(24, projX - i * 9),
          y: sceneCy + Math.sin(t * 14 + i * 0.6) * (1 - absorptionPct / 100) * 1.8,
        }));
        drawPhosphorCurve(ctx, trailPts, '#FFE600', 2.4, 0.9);
        drawAdditiveGlowDot(ctx, projX, sceneCy, 14 + (impactSpeedMs / 350) * 10, '255, 230, 0', 0.95);

        // Acoustic/Deflection Shockwave at impact plane
        if (strikeImpact > 0.05) {
          const shockR = 14 + (1 - strikeImpact) * 85;
          drawAdditiveGlowDot(ctx, projHit, sceneCy, 22 * strikeImpact, '0, 229, 255', 0.9);
          ctx.save();
          ctx.strokeStyle = `rgba(0, 229, 255, ${strikeImpact * 0.85})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(projHit, sceneCy, shockR, -1.05, 1.05);
          ctx.stroke();
          ctx.restore();
        }

        // 2. Brushed Metallic Tilted 3D Vibranium Shield Cross-Section + Face Plate
        const rx = 56;
        const ry = 88;
        const recoilShift = (1 - absorptionPct / 100) * strikeImpact * 18;
        const sx = shieldX + recoilShift;

        // Thermal Vibranium Halo behind shield
        if (shieldTempRiseK > 1) {
          drawAdditiveGlowDot(ctx, sx, sceneCy, 95, '255, 140, 40', Math.min(0.65, shieldTempRiseK / 45));
        }

        // Concentric metallic ellipses (tilted isometric perspective)
        const discLayers = [
          { scale: 1.0, colA: '#EF4444', colB: '#7F1D1D' },
          { scale: 0.78, colA: '#F8FAFC', colB: '#64748B' },
          { scale: 0.56, colA: '#DC2626', colB: '#7F1D1D' },
          { scale: 0.34, colA: '#2563EB', colB: '#1E3A8A' },
        ];
        for (const layer of discLayers) {
          const g = ctx.createLinearGradient(sx - rx * layer.scale, sceneCy - ry * layer.scale, sx + rx * layer.scale, sceneCy + ry * layer.scale);
          g.addColorStop(0, layer.colA);
          g.addColorStop(0.55, layer.colA);
          g.addColorStop(1, layer.colB);
          ctx.fillStyle = g;
          ctx.strokeStyle = '#0F172A';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(sx, sceneCy, rx * layer.scale, ry * layer.scale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // 5-Point Brushed Silver Star in Core
        ctx.save();
        ctx.translate(sx, sceneCy);
        ctx.scale(0.64, 1.0);
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        for (let p = 0; p < 10; p++) {
          const a = (p * Math.PI) / 5 - Math.PI / 2;
          const r = p % 2 === 0 ? 22 : 9;
          if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Phonon lattice absorption shimmer rings when damping > 50%
        if (absorptionPct > 50) {
          const latticeAlpha = 0.25 + 0.45 * Math.sin(t * 8) * strikeImpact;
          ctx.strokeStyle = `rgba(0, 229, 255, ${Math.max(0.15, latticeAlpha)})`;
          ctx.lineWidth = 1.4;
          for (let r = 18; r <= 78; r += 20) {
            ctx.beginPath();
            ctx.ellipse(sx, sceneCy, r * 0.62, r, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // 3. Force & Recoil Vector Arrows
        const recoilVecLen = 14 + (recoilEnergyJ / Math.max(1, kineticEnergyJ)) * 75;
        drawVectorArrow(ctx, sx + 68, sceneCy, sx + 68 + recoilVecLen, sceneCy, recoilEnergyJ > kineticEnergyJ * 0.25 ? '#EF4444' : '#00FF66', 2.2, 7);
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 10px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('p_recoil', sx + 68, sceneCy - 10);

        // 4. Live Oscilloscope Strip at bottom: Kinetic Damping Waveform
        const oscTop = h - 66;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.9)';
        ctx.fillRect(16, oscTop, w - 32, 50);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(16, oscTop, w - 32, 50);
        ctx.beginPath();
        ctx.moveTo(16, oscTop + 16);
        ctx.lineTo(w - 16, oscTop + 16);
        ctx.stroke();

        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`PHONON DAMPING TRACE · ${absorptionPct}% ABSORBED · ${impactSpeedMs} m/s`, 24, oscTop + 11);

        const wavePts: { x: number; y: number }[] = [];
        for (let i = 0; i <= 70; i++) {
          const u = i / 70;
          const ox = 20 + u * (w - 40);
          const dampingEnvelope = Math.exp(-u * (0.5 + (absorptionPct / 100) * 4.5));
          const oy = oscTop + 33 + Math.sin(u * 26 - t * 6) * 11 * dampingEnvelope;
          wavePts.push({ x: ox, y: oy });
        }
        drawPhosphorCurve(ctx, wavePts, '#00E5FF', 1.6, 0.95);
      } else if (tab === 'thor-lightning') {
        const hammerX = 112;
        const targetX = w - 105;

        // 1. Background E-Field Streamlines across air gap
        const fieldDensity = Math.min(1, electricFieldMvM / 6);
        for (let row = -2; row <= 2; row++) {
          const ey = sceneCy + row * 24;
          drawVectorArrow(
            ctx,
            hammerX + 50,
            ey,
            targetX - 40,
            ey,
            airIonized ? 'rgba(56, 189, 248, 0.52)' : 'rgba(251, 191, 36, 0.45)',
            1.4,
            6
          );
        }
        ctx.fillStyle = airIonized ? '#7DD3FC' : '#FCD34D';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`E-FIELD STREAMLINES (${electricFieldMvM.toFixed(2)} MV/m)`, (hammerX + targetX) / 2, sceneCy - 62);

        // 2. Machined Uru Mjolnir Head CAD Bevel
        ctx.save();
        const uruGrad = ctx.createLinearGradient(hammerX - 36, sceneCy - 26, hammerX + 36, sceneCy + 26);
        uruGrad.addColorStop(0, '#475569');
        uruGrad.addColorStop(0.45, '#94A3B8');
        uruGrad.addColorStop(1, '#1E293B');
        ctx.fillStyle = uruGrad;
        ctx.strokeStyle = airIonized ? '#00E5FF' : '#64748B';
        ctx.lineWidth = 2;
        // Handle
        ctx.fillRect(hammerX - 8, sceneCy + 24, 16, 46);
        ctx.strokeRect(hammerX - 8, sceneCy + 24, 16, 46);
        // Chamfered Hammer Block
        ctx.beginPath();
        ctx.moveTo(hammerX - 28, sceneCy - 26);
        ctx.lineTo(hammerX + 28, sceneCy - 26);
        ctx.lineTo(hammerX + 36, sceneCy - 18);
        ctx.lineTo(hammerX + 36, sceneCy + 18);
        ctx.lineTo(hammerX + 28, sceneCy + 26);
        ctx.lineTo(hammerX - 28, sceneCy + 26);
        ctx.lineTo(hammerX - 36, sceneCy + 18);
        ctx.lineTo(hammerX - 36, sceneCy - 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glowing Asgardian Triquetra / Induction Core
        drawAdditiveGlowDot(ctx, hammerX, sceneCy, 22 + fieldDensity * 16, airIonized ? '0, 229, 255' : '251, 191, 36', 0.85);
        ctx.restore();

        // 3. Faraday Collector Terminal Sphere on Right
        const sphereGrad = ctx.createRadialGradient(targetX - 6, sceneCy - 8, 4, targetX, sceneCy, 28);
        sphereGrad.addColorStop(0, '#CBD5E1');
        sphereGrad.addColorStop(0.6, '#475569');
        sphereGrad.addColorStop(1, '#0F172A');
        ctx.fillStyle = sphereGrad;
        ctx.strokeStyle = airIonized ? '#38BDF8' : '#64748B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(targetX, sceneCy, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 4. Stepped-Leader Fractal Plasma Lightning OR Blocked Corona Needles
        const startX = hammerX + 36;
        const endX = targetX - 26;
        if (airIonized) {
          const seed = Math.floor(t * 10);
          const buildBolt = (ptsCount: number, amp: number, yOffset: number, phaseShift: number) => {
            const pts: { x: number; y: number }[] = [];
            for (let i = 0; i <= ptsCount; i++) {
              const frac = i / ptsCount;
              const env = Math.sin(frac * Math.PI);
              const jitter =
                Math.sin(seed * 3.17 + i * 2.9 + phaseShift) * amp * env +
                Math.cos(seed * 7.41 + i * 5.3 + phaseShift) * (amp * 0.42) * env;
              pts.push({
                x: startX + frac * (endX - startX),
                y: sceneCy + yOffset + jitter,
              });
            }
            return pts;
          };

          const mainAmp = 14 + (arcCurrentKa / 200) * 30;
          const mainBolt = buildBolt(26, mainAmp, 0, 0);
          drawPhosphorCurve(ctx, mainBolt, '#38BDF8', 2.8, 1.0);

          // Secondary Forked Branch Streamers
          const branchA = buildBolt(14, mainAmp * 0.75, 0, 4.1).slice(3, 12);
          branchA.forEach((p, idx) => (p.y -= idx * 5.2));
          drawPhosphorCurve(ctx, branchA, '#00E5FF', 1.4, 0.65);

          const branchB = buildBolt(14, mainAmp * 0.65, 0, 8.7).slice(5, 13);
          branchB.forEach((p, idx) => (p.y += idx * 4.8));
          drawPhosphorCurve(ctx, branchB, '#60A5FA', 1.3, 0.55);

          // Strike Impact Corona on Faraday Collector
          drawAdditiveGlowDot(ctx, endX, sceneCy, 26 + impulse * 16, '56, 189, 248', 0.95);
        } else {
          // Sub-breakdown weak violet corona needles
          for (let n = -2; n <= 2; n++) {
            const needleLen = 10 + (electricFieldMvM / 3.0) * 28;
            drawPhosphorCurve(
              ctx,
              [
                { x: startX, y: sceneCy + n * 7 },
                { x: startX + needleLen * 0.6, y: sceneCy + n * 9 + Math.sin(t * 14 + n) * 4 },
                { x: startX + needleLen, y: sceneCy + n * 11 },
              ],
              '#A855F7',
              1.3,
              0.7
            );
          }
        }

        // 5. Bottom Arc Current Oscillogram
        const oscTop = h - 66;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.9)';
        ctx.fillRect(16, oscTop, w - 32, 50);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(16, oscTop, w - 32, 50);
        ctx.beginPath();
        ctx.moveTo(16, oscTop + 16);
        ctx.lineTo(w - 16, oscTop + 16);
        ctx.stroke();

        ctx.fillStyle = airIonized ? '#38BDF8' : '#FFB020';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          airIonized
            ? `DIELECTRIC BREAKDOWN ACTIVE · E = ${electricFieldMvM.toFixed(2)} MV/m · T_plasma ≈ ${channelTempK.toLocaleString()} K`
            : `AIR INSULATED · E = ${electricFieldMvM.toFixed(2)} MV/m < 3.0 MV/m BREAKDOWN THRESHOLD`,
          24,
          oscTop + 11
        );

        const currPts: { x: number; y: number }[] = [];
        for (let i = 0; i <= 75; i++) {
          const u = i / 75;
          const spike = airIonized ? Math.sin(u * 34 - t * 14) * (7 + (arcCurrentKa / 200) * 5) * Math.exp(-Math.pow(u - 0.5, 2) * 3.5) : Math.sin(u * 18 - t * 4) * 2;
          currPts.push({ x: 20 + u * (w - 40), y: oscTop + 33 + spike });
        }
        drawPhosphorCurve(ctx, currPts, airIonized ? '#38BDF8' : '#FFB020', 1.7, 0.95);
      } else if (tab === 'hulk-gamma') {
        const sourceX = 48;
        const pbStartX = w * 0.38;
        const wallW = Math.max(10, shieldCmLead * 6.5);
        const pbExitX = pbStartX + wallW;

        // 1. Gamma Source Tungsten Barrel & Glowing Core
        ctx.fillStyle = '#1E293B';
        ctx.strokeStyle = '#00FF66';
        ctx.lineWidth = 1.8;
        ctx.fillRect(18, sceneCy - 22, 34, 44);
        ctx.strokeRect(18, sceneCy - 22, 34, 44);
        drawAdditiveGlowDot(ctx, sourceX, sceneCy, 18 + (photonEnergyMev / 5) * 14, '0, 255, 102', 0.95);

        // 2. Relativistic Gamma Wave Packet (High frequency phosphor trace)
        const gammaPts: { x: number; y: number }[] = [];
        const freq = 0.1 + photonEnergyMev * 0.045;
        for (let x = sourceX + 6; x <= pbStartX; x += 3) {
          const env = 0.65 + 0.35 * Math.sin(((x - t * 140) * 0.05));
          gammaPts.push({
            x,
            y: sceneCy + Math.sin((x - t * 180) * freq) * 13 * env,
          });
        }
        drawPhosphorCurve(ctx, gammaPts, '#00FF66', 2.2, 0.95);

        // 3. Graduated Lead (Pb) Attenuator Wall with Internal Flux Gradient
        const pbGrad = ctx.createLinearGradient(pbStartX, sceneCy - 72, pbExitX, sceneCy + 72);
        pbGrad.addColorStop(0, '#475569');
        pbGrad.addColorStop(0.5, '#334155');
        pbGrad.addColorStop(1, '#1E293B');
        ctx.fillStyle = pbGrad;
        ctx.fillRect(pbStartX, 42, wallW, h - 118);
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(pbStartX, 42, wallW, h - 118);

        // Attenuation heat bar inside Pb wall
        const doseAlpha = Math.max(0.15, transmittedPct / 100);
        const fluxGrad = ctx.createLinearGradient(pbStartX, 0, pbExitX, 0);
        fluxGrad.addColorStop(0, 'rgba(0, 255, 102, 0.45)');
        fluxGrad.addColorStop(1, `rgba(0, 255, 102, ${0.05 + doseAlpha * 0.3})`);
        ctx.fillStyle = fluxGrad;
        ctx.fillRect(pbStartX + 2, sceneCy - 18, Math.max(4, wallW - 4), 36);

        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`Pb ${shieldCmLead.toFixed(1)} cm`, pbStartX + wallW / 2, 34);

        // 4. Magnetic Spectrometer Chamber on Right (Uniform B-field symbols ⊙)
        ctx.fillStyle = 'rgba(0, 229, 255, 0.25)';
        ctx.font = '10px monospace';
        for (let bx = pbExitX + 35; bx < w - 35; bx += 42) {
          for (let by = 54; by < h - 85; by += 42) {
            ctx.fillText('⊙', bx, by);
          }
        }

        if (canCreateMatter) {
          // QED Vertex Explosion at exit foil
          drawAdditiveGlowDot(ctx, pbExitX + 4, sceneCy, 18 + impulse * 12, '255, 255, 255', 0.95);

          // Lorentz Curvature inversely proportional to excess momentum
          const radius = 48 + excessEnergyMev * 26;
          const eMinusPts: { x: number; y: number }[] = [];
          const ePlusPts: { x: number; y: number }[] = [];
          const spanAngle = Math.min(Math.PI * 0.85, 0.9 + (w - pbExitX - 40) / 160);
          for (let i = 0; i <= 32; i++) {
            const th = (i / 32) * spanAngle;
            const px = pbExitX + 4 + Math.sin(th) * radius;
            if (px > w - 24) break;
            eMinusPts.push({ x: px, y: sceneCy - (1 - Math.cos(th)) * radius });
            ePlusPts.push({ x: px, y: sceneCy + (1 - Math.cos(th)) * radius });
          }

          drawPhosphorCurve(ctx, eMinusPts, '#00E5FF', 2.4, 1.0);
          drawPhosphorCurve(ctx, ePlusPts, '#FF0055', 2.4, 1.0);

          // Animated moving particles along the tracks
          const idxM = Math.floor(((t * 22) % Math.max(1, eMinusPts.length)));
          const ptM = eMinusPts[Math.min(eMinusPts.length - 1, idxM)];
          const ptP = ePlusPts[Math.min(ePlusPts.length - 1, idxM)];
          if (ptM) drawAdditiveGlowDot(ctx, ptM.x, ptM.y, 10, '0, 229, 255', 0.95);
          if (ptP) drawAdditiveGlowDot(ctx, ptP.x, ptP.y, 10, '255, 0, 85', 0.95);

          ctx.fillStyle = 'rgba(3, 6, 13, 0.85)';
          ctx.fillRect(w - 118, 34, 96, 18);
          ctx.fillRect(w - 134, h - 94, 112, 18);
          ctx.font = '600 10px monospace';
          ctx.textAlign = 'right';
          ctx.fillStyle = '#00E5FF';
          ctx.fillText('e⁻ (Matter)', w - 26, 46);
          ctx.fillStyle = '#FF0055';
          ctx.fillText('e⁺ (Antimatter)', w - 26, h - 82);
        } else {
          // Compton Scattering below 1.022 MeV
          drawAdditiveGlowDot(ctx, pbExitX + 4, sceneCy, 12, '255, 176, 32', 0.75);
          drawPhosphorCurve(
            ctx,
            [
              { x: pbExitX + 4, y: sceneCy },
              { x: pbExitX + 65, y: sceneCy - 28 },
              { x: w - 34, y: sceneCy - 46 },
            ],
            '#00FF66',
            1.6,
            0.6
          );
          drawPhosphorCurve(
            ctx,
            [
              { x: pbExitX + 4, y: sceneCy },
              { x: pbExitX + 45, y: sceneCy + 22 },
              { x: w - 40, y: sceneCy + 42 },
            ],
            '#FFB020',
            1.8,
            0.8
          );
          ctx.fillStyle = '#FFB020';
          ctx.font = '600 10px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('COMPTON SCATTER ONLY (BELOW 1.022 MeV)', pbExitX + 16, sceneCy - 56);
        }

        // Bottom Attenuation & Pair Threshold Bar
        const oscTop = h - 62;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.85)';
        ctx.fillRect(16, oscTop, w - 32, 46);
        ctx.strokeStyle = 'rgba(0, 255, 102, 0.28)';
        ctx.strokeRect(16, oscTop, w - 32, 46);

        const threshFrac = (1.022 - 0.2) / 4.8;
        const curFrac = (photonEnergyMev - 0.2) / 4.8;
        const barX = 24;
        const barW = w - 48;
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(barX, oscTop + 22, barW, 12);
        ctx.fillStyle = canCreateMatter ? '#00FF66' : '#FFB020';
        ctx.fillRect(barX, oscTop + 22, Math.max(4, barW * curFrac), 12);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(barX + barW * threshFrac, oscTop + 18);
        ctx.lineTo(barX + barW * threshFrac, oscTop + 38);
        ctx.stroke();

        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `Eγ = ${photonEnergyMev.toFixed(2)} MeV · THRESHOLD 2m_ec² = 1.022 MeV · DOSE TRANSMISSION: ${transmittedPct.toFixed(1)}%`,
          24,
          oscTop + 12
        );
      }

      // Top Left Telemetry Watermark
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`PARTON × MCU PHYSICS ENGINE // ${tab.toUpperCase()}`, 18, 22);
    };

    render();
    return () => {
      cancelAnimationFrame(raf);
      cleanupVis();
    };
  }, [
    tab,
    isPlaying,
    impactMassKg,
    impactSpeedMs,
    absorptionPct,
    kineticEnergyJ,
    absorbedEnergyJ,
    recoilEnergyJ,
    shieldTempRiseK,
    arcVoltageMv,
    arcCurrentKa,
    gapMeters,
    electricFieldMvM,
    airIonized,
    arcPowerGw,
    channelTempK,
    photonEnergyMev,
    shieldCmLead,
    canCreateMatter,
    transmittedPct,
    excessEnergyMev,
    reduceMotion,
  ]);

  const showNativeHeroLab = tab === 'vibranium' || tab === 'thor-lightning' || tab === 'hulk-gamma';

  return (
    <div className="space-y-5">
      <Eli5Card
        betContextId="mcu-avengers"
        title="Avengers & MCU Tech Tested Against Real CERN Physics"
        analogy="Stark Industries is separate in its own hub—and here every OTHER Avengers & MCU superpower (Captain America's Vibranium Shield, Thor's Lightning, Hulk's Gamma Rays, Ant-Man's Quantum Realm, Doctor Strange, Spider-Verse, TVA & Magneto) is simulated on the exact same calibrated physics engine as our LHC & Detector labs!"
        keyPoints={[
          'Energy conservation still applies to Vibranium: absorbing kinetic strikes turns into lattice vibration & heat unless deflected as recoil!',
          'Thor lightning requires 3.0 MV/m dielectric breakdown to rip electrons off air, while Hulk gamma photons convert light into e⁻ + e⁺ matter above 1.022 MeV!'
        ]}
        whatToTry="Use the Preset buttons or drag sliders past threshold limits—watch Thor's air spark into plasma or Hulk's photon split into opposing magnetic electron/positron curves!"
        citationLabel="Real Kinematics, Dielectric Breakdown, & QED Pair Production vs MCU"
      />

      {/* Unified Avengers & MCU Selector Strip */}
      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-semibold text-white">
              Avengers &amp; MCU Physics Selector (Non-Stark Hub)
            </span>
            <span className="px-2 py-0.5 bg-canvas-sub border border-black text-[10px] font-mono text-cern-cyan">
              16 Tech CAD Sims + 3 Hero Labs + 7 Multiverse Labs
            </span>
          </div>
          <FidelityBadge type="TOY" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-xs font-mono">
          {MCU_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`p-2.5 border-2 border-black text-left cursor-pointer transition-colors duration-150 flex flex-col gap-1 ${
                  active
                    ? 'bg-cern-cyan text-black font-semibold shadow-[2px_2px_0px_#000]'
                    : 'bg-canvas-sub text-text-secondary hover:text-white hover:bg-canvas-raised'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] opacity-85">
                  <span className="inline-flex items-center gap-1.5">
                    {MCU_EMBLEM_MAP[t.id] ? (
                      <UniverseEmblem id={MCU_EMBLEM_MAP[t.id]!} className="w-4 h-4 shrink-0" />
                    ) : (
                      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                    )}
                    <span>{t.hero}</span>
                  </span>
                  {t.group === 'native' && !active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cern-cyan" />
                  )}
                </div>
                <span className="text-[11px] leading-tight">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Render Native 3 First-Grade Avengers Labs OR Embedded CERN Multiverse Suite */}
      {showNativeHeroLab ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Control & Presets Column */}
          <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
            {/* Contextual Scenarios Presets */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted block">
                Quick Calibration Presets
              </span>
              <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono">
                {tab === 'vibranium' && (
                  <>
                    <button
                      type="button"
                      onClick={() => { setImpactMassKg(1); setImpactSpeedMs(320); setAbsorptionPct(96); triggerPulse(); }}
                      className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-white cursor-pointer"
                    >
                      9mm Round
                    </button>
                    <button
                      type="button"
                      onClick={() => { setImpactMassKg(85); setImpactSpeedMs(140); setAbsorptionPct(94); triggerPulse(); }}
                      className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer"
                    >
                      Mjolnir Hit
                    </button>
                    <button
                      type="button"
                      onClick={() => { setImpactMassKg(85); setImpactSpeedMs(140); setAbsorptionPct(20); triggerPulse(); }}
                      className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer"
                    >
                      Steel Shield
                    </button>
                  </>
                )}
                {tab === 'thor-lightning' && (
                  <>
                    <button
                      type="button"
                      onClick={() => { setArcVoltageMv(60); setGapMeters(45); setArcCurrentKa(30); triggerPulse(); }}
                      className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer"
                    >
                      Sub-Breakdown
                    </button>
                    <button
                      type="button"
                      onClick={() => { setArcVoltageMv(120); setGapMeters(30); setArcCurrentKa(45); triggerPulse(); }}
                      className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer"
                    >
                      Storm Bolt
                    </button>
                    <button
                      type="button"
                      onClick={() => { setArcVoltageMv(280); setGapMeters(20); setArcCurrentKa(180); triggerPulse(); }}
                      className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-emerald-400 cursor-pointer"
                    >
                      Asgard Strike
                    </button>
                  </>
                )}
                {tab === 'hulk-gamma' && (
                  <>
                    <button
                      type="button"
                      onClick={() => { setPhotonEnergyMev(0.6); setShieldCmLead(2); triggerPulse(); }}
                      className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-amber-300 cursor-pointer"
                    >
                      0.6 MeV X-Ray
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPhotonEnergyMev(1.1); setShieldCmLead(3); triggerPulse(); }}
                      className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan cursor-pointer"
                    >
                      Threshold
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPhotonEnergyMev(4.4); setShieldCmLead(6); triggerPulse(); }}
                      className="p-2 bg-canvas-sub hover:bg-canvas-raised border border-black text-emerald-400 cursor-pointer"
                    >
                      4.4 MeV Shower
                    </button>
                  </>
                )}
              </div>
            </div>

            {tab === 'vibranium' && (
              <>
                <ThresholdSlider
                  label="Incoming Strike Mass"
                  value={impactMassKg}
                  min={1}
                  max={200}
                  step={1}
                  unit="kg"
                  onChange={setImpactMassKg}
                  zones={[
                    { upTo: 20, label: 'Light Hit', tone: 'discovery', meaning: 'Bullet or shrapnel impact.' },
                    { upTo: 200, label: 'Heavy Strike', tone: 'nominal', meaning: `Strikes shield with ${(kineticEnergyJ / 1000).toFixed(1)} kJ kinetic energy.` },
                  ]}
                />
                <ThresholdSlider
                  label="Impact Velocity (v)"
                  value={impactSpeedMs}
                  min={10}
                  max={350}
                  step={5}
                  unit="m/s"
                  onChange={setImpactSpeedMs}
                  zones={[
                    { upTo: 100, label: 'Subsonic', tone: 'nominal', meaning: 'Shield blocks impact cleanly without throwing Cap backward.' },
                    { upTo: 350, label: 'High Impulse', tone: 'caution', meaning: 'Huge ½mv² impact! Any unabsorbed fraction knocks the wearer back.' },
                  ]}
                />
                <ThresholdSlider
                  label="Vibranium Damping (%)"
                  value={absorptionPct}
                  min={0}
                  max={100}
                  step={2}
                  unit="%"
                  onChange={setAbsorptionPct}
                  thresholdValue={90}
                  thresholdLabel="90% Vibranium"
                  zones={[
                    { upTo: 50, label: 'Steel Shield', tone: 'critical', meaning: 'Normal steel transfers momentum—recoil sends Cap flying backward!' },
                    { upTo: 100, label: 'Vibranium', tone: 'nominal', meaning: `Absorbs ${absorptionPct}% into lattice vibrations (warms shield by +${shieldTempRiseK.toFixed(1)} K).` },
                  ]}
                />
              </>
            )}

            {tab === 'thor-lightning' && (
              <>
                <ThresholdSlider
                  label="Arc Voltage (V)"
                  value={arcVoltageMv}
                  min={20}
                  max={300}
                  step={5}
                  unit="MV"
                  onChange={setArcVoltageMv}
                  thresholdValue={gapMeters * 3}
                  thresholdLabel="3 MV/m"
                  zones={[
                    { upTo: Math.max(20, gapMeters * 3 - 1), label: 'Below Breakdown', tone: 'caution', meaning: 'Electric field is under 3.0 MV/m—dry air refuses to ionize!' },
                    { upTo: 300, label: 'Plasma Arc', tone: 'nominal', meaning: `Exceeds 3.0 MV/m breakdown—creates a ${arcPowerGw.toFixed(1)} GW ionized plasma bolt!` },
                  ]}
                />
                <ThresholdSlider
                  label="Strike Current (I)"
                  value={arcCurrentKa}
                  min={10}
                  max={200}
                  step={5}
                  unit="kA"
                  onChange={setArcCurrentKa}
                  zones={[
                    { upTo: 50, label: 'Real Lightning', tone: 'nominal', meaning: 'Typical real Earth cloud-to-ground lightning strike (~30–50 kA).' },
                    { upTo: 200, label: 'Super-Bolt', tone: 'discovery', meaning: 'Extreme discharge heats air plasma to >30,000 K (5× hotter than the Sun’s surface!).' },
                  ]}
                />
                <ThresholdSlider
                  label="Strike Distance (d)"
                  value={gapMeters}
                  min={5}
                  max={100}
                  step={1}
                  unit="m"
                  onChange={setGapMeters}
                  zones={[
                    { upTo: 40, label: 'Close Arc', tone: 'nominal', meaning: `Field E = V/d = ${electricFieldMvM.toFixed(2)} MV/m.` },
                    { upTo: 100, label: 'Long Range', tone: 'caution', meaning: 'Longer air gaps demand proportionally higher Megavolts!' },
                  ]}
                />
              </>
            )}

            {tab === 'hulk-gamma' && (
              <>
                <ThresholdSlider
                  label="Gamma Photon Energy (Eγ)"
                  value={photonEnergyMev}
                  min={0.2}
                  max={5.0}
                  step={0.1}
                  unit="MeV"
                  onChange={setPhotonEnergyMev}
                  thresholdValue={1.022}
                  thresholdLabel="1.022 MeV Matter!"
                  zones={[
                    { upTo: 1.02, label: 'Scatter Only', tone: 'caution', meaning: 'Below 1.022 MeV, gamma photons bounce off electrons (Compton scattering).' },
                    { upTo: 5.0, label: 'Pair Production', tone: 'nominal', meaning: 'Einstein E=mc² in action! Pure light turns into an electron + antimatter positron!' },
                  ]}
                />
                <ThresholdSlider
                  label="Lead Shielding (cm)"
                  value={shieldCmLead}
                  min={0}
                  max={12}
                  step={0.5}
                  unit="cm"
                  onChange={setShieldCmLead}
                  thresholdValue={5}
                  thresholdLabel="5 cm Safe Wall"
                  zones={[
                    { upTo: 3, label: 'High Dose', tone: 'critical', meaning: `${transmittedPct.toFixed(1)}% passes through—dangerous ionizing dose!` },
                    { upTo: 12, label: 'Shielded', tone: 'nominal', meaning: `Lead attenuation cuts beam intensity to ${transmittedPct.toFixed(1)}%!` },
                  ]}
                />
              </>
            )}

            {/* Calibrated Quantitative Live Response Curve SVG */}
            <div className="p-2.5 bg-canvas-sub border border-black space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-text-secondary font-semibold truncate">{curveSvg.title}</span>
                <span className="text-cern-cyan font-bold shrink-0">{curveSvg.legend}</span>
              </div>
              <svg viewBox="0 0 318 112" className="w-full h-32 bg-[#030712] border border-black block">
                <defs>
                  <linearGradient id="avengers-chart-fill" x1="0" y1="0" x2="0" y2="1">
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
                  <path d={`${curveSvg.path} L 266 84 L 14 84 Z`} fill="url(#avengers-chart-fill)" />
                  {curveSvg.thresholdX !== null && (
                    <>
                      <line
                        x1={curveSvg.thresholdX}
                        y1={12}
                        x2={curveSvg.thresholdX}
                        y2={84}
                        stroke="#FF0055"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={curveSvg.thresholdX > 195 ? curveSvg.thresholdX - 4 : curveSvg.thresholdX + 4}
                        y={21}
                        textAnchor={curveSvg.thresholdX > 195 ? 'end' : 'start'}
                        fill="#FF0055"
                        fontSize="7.5"
                        fontFamily="monospace"
                        stroke="#030712"
                        strokeWidth="2.5"
                        paintOrder="stroke"
                      >
                        {curveSvg.thresholdLabel}
                      </text>
                    </>
                  )}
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
                  tab === 'vibranium'
                    ? 'E_k = \\tfrac{1}{2} m v^2, \\qquad \\Delta T = \\frac{E_{\\text{abs}}}{m_{\\text{shield}} c_v}'
                    : tab === 'thor-lightning'
                    ? 'E_{\\text{air}} = \\frac{V}{d} \\ge 3.0\\;\\text{MV/m}, \\qquad P = V \\cdot I'
                    : '\\gamma + Z \\to e^- + e^+ \\quad (E_\\gamma \\ge 2 m_e c^2 = 1.022\\;\\text{MeV})'
                }
                displayMode
              />
            </div>
          </div>

          {/* Right CAD Viewport + Telemetry + Physics Verdict */}
          <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Viewport Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-black text-xs font-mono">
                <span className="text-white font-semibold">
                  {tab === 'vibranium' && 'Vibranium Phonon Lattice & Impulse Chamber'}
                  {tab === 'thor-lightning' && 'High-Voltage Dielectric Breakdown Gap'}
                  {tab === 'hulk-gamma' && 'Pb Attenuator & QED Magnetic Spectrometer'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={triggerPulse}
                    className="px-2.5 py-1 bg-cern-cyan hover:bg-sky-300 text-black font-semibold border border-black cursor-pointer inline-flex items-center gap-1"
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>
                      {tab === 'vibranium' ? 'Trigger Impact' : tab === 'thor-lightning' ? 'Strike Bolt' : 'Fire Gamma Pulse'}
                    </span>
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

              {/* HiDPI CAD Canvas */}
              <div className="border-2 border-black bg-[#03060D] overflow-hidden">
                <canvas ref={canvasRef} className="w-full h-[320px] block" />
              </div>

              {/* 4-Card Telemetry Strip matching Stark & Flagship Simulators */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
                {tab === 'vibranium' && (
                  <>
                    <div className="p-2.5 bg-canvas-sub border border-black">
                      <span className="text-text-muted block text-[10px]">Kinetic Energy</span>
                      <span className="text-cern-cyan font-semibold">{(kineticEnergyJ / 1000).toFixed(1)} kJ</span>
                    </div>
                    <div className="p-2.5 bg-canvas-sub border border-black">
                      <span className="text-text-muted block text-[10px]">Impulse Momentum</span>
                      <span className="text-white font-semibold">{momentumNs.toLocaleString()} N·s</span>
                    </div>
                    <div className="p-2.5 bg-canvas-sub border border-black">
                      <span className="text-text-muted block text-[10px]">Arm Recoil Felt</span>
                      <span className="text-amber-300 font-semibold">{(recoilEnergyJ / 1000).toFixed(1)} kJ</span>
                    </div>
                    <div className="p-2.5 bg-canvas-sub border border-black">
                      <span className="text-text-muted block text-[10px]">Lattice ΔT Heat</span>
                      <span className="text-emerald-400 font-semibold">+{shieldTempRiseK.toFixed(1)} K</span>
                    </div>
                  </>
                )}
                {tab === 'thor-lightning' && (
                  <>
                    <div className="p-2.5 bg-canvas-sub border border-black">
                      <span className="text-text-muted block text-[10px]">Electric Field (V/d)</span>
                      <span className="text-cern-cyan font-semibold">{electricFieldMvM.toFixed(2)} MV/m</span>
                    </div>
                    <div className="p-2.5 bg-canvas-sub border border-black">
                      <span className="text-text-muted block text-[10px]">Peak Arc Power</span>
                      <span className="text-white font-semibold">{arcPowerGw.toFixed(1)} GW</span>
                    </div>
                    <div className="p-2.5 bg-canvas-sub border border-black">
                      <span className="text-text-muted block text-[10px]">Channel Temp</span>
                      <span className="text-amber-300 font-semibold">{channelTempK.toLocaleString()} K</span>
                    </div>
                    <div className="p-2.5 bg-canvas-sub border border-black">
                      <span className="text-text-muted block text-[10px]">Dielectric State</span>
                      <span className={airIonized ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'}>
                        {airIonized ? 'PLASMA ON' : 'INSULATED'}
                      </span>
                    </div>
                  </>
                )}
                {tab === 'hulk-gamma' && (
                  <>
                    <div className="p-2.5 bg-canvas-sub border border-black">
                      <span className="text-text-muted block text-[10px]">Photon Energy</span>
                      <span className="text-cern-cyan font-semibold">{photonEnergyMev.toFixed(2)} MeV</span>
                    </div>
                    <div className="p-2.5 bg-canvas-sub border border-black">
                      <span className="text-text-muted block text-[10px]">Excess K.E. (e⁻+e⁺)</span>
                      <span className="text-white font-semibold">{excessEnergyMev.toFixed(2)} MeV</span>
                    </div>
                    <div className="p-2.5 bg-canvas-sub border border-black">
                      <span className="text-text-muted block text-[10px]">Pair Creation</span>
                      <span className={canCreateMatter ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'}>
                        {canCreateMatter ? 'e⁻ + e⁺ YES' : 'NO (<1.022)'}
                      </span>
                    </div>
                    <div className="p-2.5 bg-canvas-sub border border-black">
                      <span className="text-text-muted block text-[10px]">Passes Shield</span>
                      <span className="text-white font-semibold">{transmittedPct.toFixed(1)}%</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Movie vs Real CERN Physics Verdict Box */}
            <div
              className={`p-3 border-2 border-black text-xs font-sans flex items-start gap-2 ${
                (tab === 'vibranium' && absorptionPct < 50) ||
                (tab === 'thor-lightning' && !airIonized) ||
                (tab === 'hulk-gamma' && !canCreateMatter)
                  ? 'bg-amber-950/85 text-amber-100'
                  : 'bg-emerald-950/85 text-emerald-100'
              }`}
            >
              {(tab === 'vibranium' && absorptionPct < 50) ||
              (tab === 'thor-lightning' && !airIonized) ||
              (tab === 'hulk-gamma' && !canCreateMatter) ? (
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <div>
                <strong className="font-mono block mb-0.5">
                  {tab === 'vibranium' &&
                    (absorptionPct >= 90
                      ? 'Conservation Check: Absorbed into Internal Vibrational Modes'
                      : 'Ordinary Elastic Shield: High Recoil Impulse Transferred!')}
                  {tab === 'thor-lightning' &&
                    (airIonized
                      ? 'Air Dielectric Breakdown: Stepped-Leader Ionized Plasma Channel Active'
                      : 'Sub-Threshold Field: Air Remains an Electrical Insulator')}
                  {tab === 'hulk-gamma' &&
                    (canCreateMatter
                      ? 'QED Threshold Cleared: Pure Gamma Energy Converted to Matter + Antimatter!'
                      : 'Below 1.022 MeV Pair Threshold: Compton Scattering Only')}
                </strong>
                <span>
                  {tab === 'vibranium' &&
                    `Momentum (${momentumNs.toLocaleString()} N·s) cannot vanish—either the wearer absorbs recoil, or the shield stores ${(absorbedEnergyJ / 1000).toFixed(1)} kJ as internal heat (+${shieldTempRiseK.toFixed(1)} K).`}
                  {tab === 'thor-lightning' &&
                    `Dry air requires 3.0 MV/m to ionize nitrogen/oxygen. At ${gapMeters} m, ${electricFieldMvM.toFixed(2)} MV/m delivers ${arcPowerGw.toFixed(1)} GW peak discharge power.`}
                  {tab === 'hulk-gamma' &&
                    `Near a heavy Pb nucleus, a ${photonEnergyMev.toFixed(2)} MeV photon turns into e⁻ (0.511 MeV) + e⁺ (0.511 MeV) with ${excessEnergyMev.toFixed(2)} MeV split into kinetic tracks curled by B-field.`}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div>
          {(tab === 'pym-particles' ||
            tab === 'stormbreaker' ||
            tab === 'falcon-wings' ||
            tab === 'war-machine' ||
            tab === 'avengers-quantum' ||
            tab === 'wakanda-tech') && <McuTechShowcaseLab techId={tab} />}
          {(tab === 'spider-web' ||
            tab === 'sling-ring' ||
            tab === 'silver-surfer' ||
            tab === 'cyclops-optic' ||
            tab === 'wolverine-adamantium' ||
            tab === 'scarlet-witch' ||
            tab === 'quicksilver-mach' ||
            tab === 'captain-marvel' ||
            tab === 'helicarrier' ||
            tab === 'doc-ock-fusion') && <McuPack2Lab techId={tab} />}
          {tab === 'quantum-zoom' && <QuantumScaleZoomSimulator />}
          {tab === 'mirror-dimensions' && <MirrorDimensionLab />}
          {tab === 'displaced-vertex' && <SpiderVertexLab />}
          {tab === 'tva-timeline' && <TvaTimelineSimulator />}
          {tab === 'tva-intake' && <TvaIntakeDeskSimulator />}
          {tab === 'monopole-arena' && <MonopoleArenaSimulator />}
          {tab === 'bifrost-rays' && <BifrostHeavyIonSimulator />}
        </div>
      )}
    </div>
  );
};
