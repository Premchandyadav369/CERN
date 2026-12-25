'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  calculateCalorimeterJets,
  calculateCloudNucleation,
  calculateCollimatorDumpShock,
  calculateForwardPhysicsNeutrinos,
  calculateHMinusInjection,
  calculateMuonGMinus2,
  calculateNa62KaonDecay,
  type CollimatorMaterial,
  type ForwardDetectorId,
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
  drawGlassVessel,
  drawPhosphorCurve,
  drawVectorArrow,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  Activity,
  BookOpen,
  CloudRain,
  Compass,
  Flame,
  Pause,
  Play,
  Radio,
  ShieldAlert,
  Sparkles,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export type CernFrontierSubTab =
  | 'faser-ship'
  | 'na62-kaon'
  | 'cloud-aerosol'
  | 'linac4-stripping'
  | 'collimator-dump'
  | 'muon-g2'
  | 'jet-calorimeter';

const SUB_TABS: { id: CernFrontierSubTab; label: string; icon: LucideIcon }[] = [
  { id: 'faser-ship', label: 'FASER & SHiP Forward', icon: Radio },
  { id: 'na62-kaon', label: 'NA62 Rare Kaon', icon: Sparkles },
  { id: 'cloud-aerosol', label: 'CLOUD Cosmic Rain', icon: CloudRain },
  { id: 'linac4-stripping', label: 'Linac4 H⁻ Foil', icon: Zap },
  { id: 'collimator-dump', label: 'Collimator & 362 MJ Dump', icon: ShieldAlert },
  { id: 'muon-g2', label: 'Muon g-2 Ring', icon: Compass },
  { id: 'jet-calorimeter', label: 'Anti-kT & Fat Jets', icon: Flame },
];

const ELI5_MAP: Record<
  CernFrontierSubTab,
  { title: string; analogy: string; points: [string, string]; prompt: string; equation: string }
> = {
  'faser-ship': {
    title: 'ELI5: FASER & SHiP — Catching Ghost Particles 480 m Behind Solid Rock',
    analogy:
      'Normal LHC protons smash and splatter sideways, while neutral neutrinos and theoretical dark photons fly straight forward like ghosts! Putting 100–480 m of Swiss rock in front blocks ordinary noisy debris cleanly, leaving ONLY ghost particles to flash inside tiny tunnel detectors!',
    points: [
      'FASER sits in side-tunnel TI12 exactly aligned with the ATLAS collision beamline 480 m away.',
      'SHiP (Search for Hidden Particles) slams SPS 400 GeV beams directly into a dense target to hunt feebly interacting dark sectors.',
    ],
    prompt: 'Switch between FASER, SND@LHC & SHiP, then slide Dark Photon mass and coupling log10(ε) to tune LLP decay length!',
    equation: 'L_{\\text{decay}} = \\gamma\\,c\\tau_0 \\propto \\frac{E_A}{m_A^2\\,\\varepsilon^2}',
  },
  'na62-kaon': {
    title: 'ELI5: NA62 — Finding One Gold Needle in 10 Billion Haystacks',
    analogy:
      'The decay K⁺ → π⁺ νν̄ happens less than once in 10 billion kaon decays! Because two ghostly neutrinos escape unseen, NA62 weighs missing mass with 130 picosecond silicon timers and vetoes fake muons inside gas Cherenkov rings with 99.99% efficiency.',
    points: [
      'Exact Standard Model prediction BR = 8.4×10⁻¹¹ makes NA62 ultra-sensitive to hidden new physics loops.',
      'Lowering GigaTracker timing jitter sharpens missing-mass m²_miss = (P_K − P_π)² peaks cleanly away from backgrounds.',
    ],
    prompt: 'Sweep GTK Timing Precision & Cherenkov Veto Efficiency to push Signal-to-Noise and Purity past 85%!',
    equation: 'm_{\\text{miss}}^2 = (P_{K^+} - P_{\\pi^+})^2, \\qquad \\text{BR}_{\\text{SM}} \\approx 8.4\\times 10^{-11}',
  },
  'cloud-aerosol': {
    title: 'ELI5: CERN CLOUD — How Cosmic Rays From Supernovae Seed Clouds on Earth',
    analogy:
      'Water vapor in clean sky cannot easily turn into cloud droplets alone—it needs microscopic aerosol seeds! Inside a sterile steel chamber, CERN zaps trace air gases with PS pion beams (miniature cosmic rays) to measure how electric ions clump molecules into real cloud seeds!',
    points: [
      'Cold high-altitude temperatures (-40 °C) plus cosmic ionization accelerate aerosol nucleation rates sharply.',
      'Quantifies pre-industrial climate cloud baselines for IPCC Earth system models.',
    ],
    prompt: 'Raise PS Cosmic Pion Beam Intensity and lower Chamber Temperature to watch charged droplet nucleation jump!',
    equation: 'J_{\\text{ion}} = J_{\\text{neutral}}(T, [\\text{SO}_2])\\cdot\\left(1 + \\alpha\\sqrt{q_{\\text{ion}}}\\right)',
  },
  'linac4-stripping': {
    title: 'ELI5: Linac4 H⁻ Stripping — Adding Electrons Only to Peel Them Off!',
    analogy:
      'To pack hundreds of laps of protons on top of each other inside the Booster ring without knocking earlier protons out (Liouville’s theorem!), CERN starts with H⁻ ions carrying 2 extra electrons, slips them together with stored protons, and zaps ONLY the extra electrons off through an ultra-thin foil!',
    points: [
      'Laser-assisted stripping avoids overheating carbon foils while hitting >99.5% conversion efficiency.',
      'Phase-space painting spreads protons cleanly across transverse emittance to tame space-charge repulsion.',
    ],
    prompt: 'Toggle Laser-Assisted Stripping vs Carbon Foil and sweep Injection Turns Painted to watch foil heating & emittance!',
    equation: '\\eta_{\\text{strip}} = 1 - \\exp\\!\\left(-\\frac{\\rho_{\\text{foil}}}{\\lambda_0\\sqrt{E/160}}\\right)',
  },
  'collimator-dump': {
    title: 'ELI5: Catching Stray Protons & Dumping 362 MJ Safely Without Melting Metal',
    analogy:
      'Each full LHC beam carries the kinetic energy of a 400-ton TGV train moving at 150 km/h! Movable jaws shave off rogue halo protons, and during a dump kicker magnets paint the beam in an expanding spiral across a 700-ton graphite cylinder so it never drills a hole straight through!',
    points: [
      'Without kicker-magnet spiral sweeping, 362 MJ focused into a 0.5 mm spot vaporizes tungsten in microseconds!',
      'CFC Carbon-Carbon composites shrug off 3,000 K shockwaves with far lower thermal expansion stress.',
    ],
    prompt: 'Set Sweep Radius to 0 mm on Tungsten vs 50 mm Spiral on Graphite to watch von Mises shock stress plummet!',
    equation: '\\Delta T_{\\text{peak}} \\propto \\frac{E_{\\text{beam}}}{\\pi(\\sigma^2 + r_{\\text{sweep}})\\,c_p}',
  },
  'muon-g2': {
    title: 'ELI5: Muon g-2 — Watching Spinning Tops Wobble in a Magnetic Racetrack',
    analogy:
      'Muons act like subatomic spinning magnets! Firing them at the exact "Magic Momentum" (3.094 GeV/c) cancels out electric focusing errors, letting researchers measure tiny quantum vacuum sparkles nudging their spin tilt ("wiggle plot") past g = 2!',
    points: [
      'Quantum loops slightly lift the magnetic factor a_μ = (g−2)/2 ≈ 0.00116592 above Dirac’s tree value 2.',
      'At γ = 29.304, the (β² − 1/(a_μ γ²)) electrostatic term vanishes identically!',
    ],
    prompt: 'Tune Muon Boost γ right onto 29.304 (3.094 GeV/c Magic Momentum) to null electric systematic bias to zero!',
    equation: '\\omega_a = a_\\mu \\frac{e}{m_\\mu} B - a_\\mu\\!\\left(\\frac{1}{\\gamma^2 - 1} - 1\\right)\\dots',
  },
  'jet-calorimeter': {
    title: 'ELI5: Anti-kT Jets — Grouping Firework Sparks Into Original Quarks & W Bosons',
    analogy:
      'High-energy quarks immediately shatter into dozens of flying pions and photons ("jets"). The Anti-kT algorithm draws clean circular catchment cones of radius R around the fiercest tracks—and if a heavy W boson flies ultra-fast (>300 GeV), both decay quarks merge inside one "Fat Jet"!',
    points: [
      'Cone area πR² collects unwanted extra pileup particles at high LHC luminosity.',
      'Lowering cone radius R reduces pileup contamination, while wider R captures full boosted 2-prong W/Z decay masses (~80.4 GeV).',
    ],
    prompt: 'Increase Parton pT above 300 GeV with Cone R = 0.8 to merge twin sub-jets into a Boosted W/Z Fat Jet!',
    equation: 'd_{ij} = \\min(k_{ti}^{-2},\\,k_{tj}^{-2})\\frac{\\Delta R_{ij}^2}{R^2}, \\qquad \\Delta R \\approx \\frac{2 m_W}{p_T}',
  },
};

export const CernFrontiersLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [subTab, setSubTabState] = useState<CernFrontierSubTab>('faser-ship');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sub = new URLSearchParams(window.location.search).get('sub') as CernFrontierSubTab | null;
    if (sub && SUB_TABS.some((t) => t.id === sub)) {
      setSubTabState(sub);
    }
  }, []);

  const setSubTab = (id: CernFrontierSubTab) => {
    setSubTabState(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('module', 'cern-frontiers');
      url.searchParams.set('sub', id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  // Controls per sub-tab
  const [detectorId, setDetectorId] = useState<ForwardDetectorId>('faser');
  const [beamTev, setBeamTev] = useState<number>(6.8);
  const [darkMassMev, setDarkMassMev] = useState<number>(120);
  const [couplingLog10, setCouplingLog10] = useState<number>(-4.8);

  const [kaonP, setKaonP] = useState<number>(75);
  const [gtkPs, setGtkPs] = useState<number>(130);
  const [richVetoPct, setRichVetoPct] = useState<number>(99.98);
  const [mMissCut, setMMissCut] = useState<number>(0.012);

  const [cloudBeamKhz, setCloudBeamKhz] = useState<number>(80);
  const [cloudSo2Ppt, setCloudSo2Ppt] = useState<number>(450);
  const [cloudTempK, setCloudTempK] = useState<number>(255);

  const [foilDensity, setFoilDensity] = useState<number>(220);
  const [turnsPainted, setTurnsPainted] = useState<number>(85);
  const [laserAssist, setLaserAssist] = useState<boolean>(true);

  const [dumpEnergyMj, setDumpEnergyMj] = useState<number>(362);
  const [sweepRadiusMm, setSweepRadiusMm] = useState<number>(48);
  const [jawMaterial, setJawMaterial] = useState<CollimatorMaterial>('graphite');

  const [muonFieldT, setMuonFieldT] = useState<number>(1.45);
  const [muonGamma, setMuonGamma] = useState<number>(29.3);
  const [eQuadMv, setEQuadMv] = useState<number>(2.5);

  const [jetPtGev, setJetPtGev] = useState<number>(320);
  const [coneR, setConeR] = useState<number>(0.8);
  const [pileupMu, setPileupMu] = useState<number>(60);

  const faser = useMemo(
    () => calculateForwardPhysicsNeutrinos(beamTev, detectorId, darkMassMev, couplingLog10),
    [beamTev, detectorId, darkMassMev, couplingLog10]
  );
  const na62 = useMemo(
    () => calculateNa62KaonDecay(kaonP, gtkPs, richVetoPct, mMissCut),
    [kaonP, gtkPs, richVetoPct, mMissCut]
  );
  const cloud = useMemo(
    () => calculateCloudNucleation(cloudBeamKhz, cloudSo2Ppt, 180, cloudTempK),
    [cloudBeamKhz, cloudSo2Ppt, cloudTempK]
  );
  const hMinus = useMemo(
    () => calculateHMinusInjection(foilDensity, 160, turnsPainted, laserAssist),
    [foilDensity, turnsPainted, laserAssist]
  );
  const shock = useMemo(
    () => calculateCollimatorDumpShock(dumpEnergyMj, 1.4, sweepRadiusMm, jawMaterial),
    [dumpEnergyMj, sweepRadiusMm, jawMaterial]
  );
  const g2 = useMemo(
    () => calculateMuonGMinus2(muonFieldT, muonGamma, eQuadMv),
    [muonFieldT, muonGamma, eQuadMv]
  );
  const jet = useMemo(
    () => calculateCalorimeterJets(jetPtGev, coneR, 0.38, pileupMu),
    [jetPtGev, coneR, pileupMu]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      visible = v;
    });
    let raf = 0;
    let lastTs = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;
      if (isPlaying && !reduceMotion) {
        raf = requestAnimationFrame(render);
      }
      if (!visible) return;
      if (isPlaying && !reduceMotion) {
        phaseRef.current += 2.1 * dt;
      }

      const vp = setupHiDpiCanvas(canvas, 650, 340);
      if (!vp) return;
      const { ctx, width: w, height: h } = vp;
      const t = phaseRef.current;

      drawCernGridBackdrop(ctx, w, h, {
        accentColor: 'rgba(0, 229, 255, 0.06)',
        bgInner: '#091426',
        bgOuter: '#03060D',
        gridStep: 28,
        showScanlines: true,
      });

      const cy = h * 0.48;

      if (subTab === 'faser-ship') {
        const ipX = 48;
        const rockX = w * 0.25;
        const rockW = w * (0.20 + Math.min(0.24, Math.max(0, (faser.rockShieldingM - 100) / 1400)));
        const detX = Math.min(w * 0.72, rockX + rockW + 26);

        drawAdditiveGlowDot(ctx, ipX, cy, 18, '255, 230, 0', 0.9);
        drawCanvasTag(ctx, ipX, cy + 26, 'IP COLLISION', '#FFE600', 'center');

        // 100-480m Layered Swiss Rock Shielding Wall (width scales physically with shielding depth)
        ctx.fillStyle = 'rgba(51, 65, 85, 0.72)';
        ctx.fillRect(rockX, 44, rockW, h - 108);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1;
        for (let ry = 56; ry < h - 70; ry += 18) {
          ctx.beginPath();
          ctx.moveTo(rockX + 2, ry);
          ctx.lineTo(rockX + rockW - 2, ry + Math.sin(ry * 0.1) * 3);
          ctx.stroke();
        }
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(rockX, 44, rockW, h - 108);
        drawCanvasTag(
          ctx,
          rockX + rockW / 2,
          cy,
          `${faser.rockShieldingM} m SWISS ROCK SHIELD`,
          '#CBD5E1',
          'center'
        );

        // Noisy muons stopping depth scales with beamTev (higher energy penetrates deeper into rock)
        const muonDepthFrac = Math.max(0.25, Math.min(0.92, 0.25 + (beamTev / 14) * 0.6));
        for (let m = -2; m <= 2; m++) {
          const prog = (t * (0.45 + beamTev * 0.04) + (m + 2) * 0.2) % 1;
          const mx = ipX + prog * (rockX + rockW * muonDepthFrac - ipX);
          drawAdditiveGlowDot(ctx, mx, cy + m * 16, 4.5, '255, 0, 85', 0.75 * (1 - prog * 0.5));
        }

        // Ghost Neutrino & Dark Photon beams streaming cleanly straight through rock into FASER/SHiP!
        const decayProb = Math.max(0, faser.probDecayInVolumePct);
        const detColor = decayProb > 2 ? '#00E5FF' : decayProb > 0.05 ? '#00FF66' : '#64748B';
        const beamSpeed = 0.55 + (beamTev / 14) * 0.65;
        for (let b = 0; b < 3; b++) {
          const p = (t * beamSpeed + b * 0.33) % 1;
          const bx = ipX + p * (detX - ipX);
          drawAdditiveGlowDot(ctx, bx, cy + (b - 1) * 10, 6.5, '0, 229, 255', 0.9);
        }

        // Forward Emulsion + Magnet Decay Vessel
        ctx.fillStyle = `rgba(0, 229, 255, ${0.06 + Math.min(0.22, decayProb * 0.02)})`;
        ctx.strokeStyle = detColor;
        ctx.lineWidth = 2;
        ctx.fillRect(detX, cy - 42, w - detX - 32, 84);
        ctx.strokeRect(detX, cy - 42, w - detX - 32, 84);
        drawCanvasTag(ctx, detX + (w - detX - 32) / 2, cy - 52, `${faser.detectorLabel.toUpperCase()} · P=${decayProb.toFixed(2)}%`, detColor, 'center');

        // Emerging V-shaped e+ e- tracks ONLY when decay probability > 0, opening angle scales with darkMassMev / beamTev!
        if (decayProb > 0.02) {
          const duty = Math.min(0.95, 0.15 + Math.sqrt(decayProb) * 0.25);
          const wave = (t * 0.9) % 1;
          if (wave < duty) {
            const vx = detX + 18 + (1 - Math.min(0.9, decayProb / 20)) * 24;
            const openAnglePx = Math.max(8, Math.min(36, 10 + (darkMassMev / Math.max(10, beamTev * 20)) * 18));
            const alpha = Math.min(1, 0.35 + decayProb * 0.12);
            drawPhosphorCurve(ctx, [{ x: vx, y: cy }, { x: w - 38, y: cy - openAnglePx }], '#00E5FF', 2.0, alpha);
            drawPhosphorCurve(ctx, [{ x: vx, y: cy }, { x: w - 38, y: cy + openAnglePx }], '#FF0055', 2.0, alpha);
          }
        } else {
          drawCanvasTag(ctx, detX + (w - detX - 32) / 2, cy, 'NO DECAY IN VOLUME (P≈0)', '#64748B', 'center');
        }
      } else if (subTab === 'na62-kaon') {
        // Upstream Kaon GTK + 65m Specular Vacuum Decay Tank + Downstream LKr / MUV3
        const x1 = 42, xTank = w * 0.22, tankW = w * 0.42, xRich = w * 0.72;
        ctx.fillStyle = 'rgba(0, 229, 255, 0.08)';
        ctx.fillRect(xTank, cy - 36, tankW, 72);
        drawGlassVessel(ctx, xTank, cy - 36, tankW, 72, { ticks: 4, borderColor: '#38BDF8', radius: 4 });
        drawCanvasTag(ctx, xTank + tankW / 2, cy - 48, '65m VACUUM DECAY TANK', '#38BDF8', 'center');

        // GTK + Cedar Cherenkov bars (jitter blurs GTK timing gate, veto scales RICH glow & leakage)
        const gtkBlur = Math.max(0, Math.min(18, (gtkPs - 80) * 0.06));
        if (gtkBlur > 1) {
          ctx.fillStyle = 'rgba(255, 230, 0, 0.18)';
          ctx.fillRect(xTank - 12 - gtkBlur * 0.5, cy - 40, 8 + gtkBlur, 80);
        }
        ctx.fillStyle = gtkPs > 240 ? '#F97316' : '#FFE600';
        ctx.fillRect(xTank - 12, cy - 40, 8, 80);
        const richNorm = Math.max(0, Math.min(1, (richVetoPct - 90) / 10));
        ctx.fillStyle = richNorm > 0.7 ? '#00FF66' : '#FBBF24';
        ctx.fillRect(xRich, cy - 48, 16, 96);
        drawCanvasTag(ctx, xRich + 8, cy - 60, `RICH VETO ${richVetoPct.toFixed(1)}%`, richNorm > 0.7 ? '#00FF66' : '#FBBF24', 'center');

        // Missing-mass cut gate drawn directly on downstream detector + π0 background leak tracks
        const cutBandH = Math.max(8, Math.min(46, mMissCut * 1200));
        ctx.fillStyle = 'rgba(0, 229, 255, 0.12)';
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
        ctx.lineWidth = 1;
        ctx.fillRect(xRich + 22, cy - cutBandH, w - xRich - 52, cutBandH * 2);
        ctx.strokeRect(xRich + 22, cy - cutBandH, w - xRich - 52, cutBandH * 2);
        drawCanvasTag(ctx, xRich + 26, cy + cutBandH + 12, `m²_miss CUT ±${mMissCut.toFixed(3)} GeV²`, '#00E5FF', 'left');

        const fly = (t * (0.4 + (kaonP / 100) * 0.35)) % 1;
        const decayFrac = 0.25 + Math.min(0.6, (kaonP / 120) * 0.55);
        const dx = xTank + tankW * decayFrac;
        const kx = x1 + fly * (dx - x1);
        drawAdditiveGlowDot(ctx, kx, cy, 8, '255, 230, 0', 0.95);
        if (fly > 0.45) {
          const piOpen = Math.max(10, Math.min(34, 34 - kaonP * 0.22));
          drawPhosphorCurve(ctx, [{ x: dx, y: cy }, { x: w - 42, y: cy - piOpen }], '#00E5FF', 2.2);
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
          ctx.beginPath();
          ctx.moveTo(dx, cy);
          ctx.lineTo(w - 42, cy + piOpen);
          ctx.moveTo(dx, cy);
          ctx.lineTo(w - 42, cy + piOpen * 0.35);
          ctx.stroke();
          ctx.setLineDash([]);
          // Leaking π0/μ+ background flashes proportional to (100 - purity)
          const leakCount = Math.min(5, Math.max(0, Math.round((100 - na62.purityPct) / 10)));
          for (let lk = 0; lk < leakCount; lk++) {
            const ly = cy - cutBandH + ((lk + 0.5) / Math.max(1, leakCount)) * (cutBandH * 2);
            drawPhosphorCurve(ctx, [{ x: dx, y: cy }, { x: w - 42, y: ly }], 'rgba(255, 0, 85, 0.65)', 1.2);
          }
          drawCanvasTag(ctx, w - 50, cy - piOpen - 8, 'π⁺ (SIGNAL)', '#00E5FF', 'right');
          drawCanvasTag(ctx, w - 50, cy + piOpen + 10, leakCount > 0 ? `νν̄ + ${leakCount} π⁰ LEAK` : 'νν̄ MISSING MASS', leakCount > 0 ? '#FF0055' : '#94A3B8', 'right');
        }
      } else if (subTab === 'cloud-aerosol') {
        const cx = w * 0.5;
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, 108, 0, Math.PI * 2);
        ctx.stroke();

        // Cosmic Pion Beam sweeping vertically through steel chamber
        if (cloudBeamKhz > 2) {
          drawPhosphorCurve(ctx, [{ x: cx - 50, y: 24 }, { x: cx + 50, y: h - 54 }], '#00E5FF', 1.8, 0.85);
        }
        const dropCount = Math.min(48, Math.round(10 + cloud.nucleationRateCm3S * 6));
        for (let i = 0; i < dropCount; i++) {
          const ang = i * 2.39996 + t * 0.3;
          const r = 18 + Math.sqrt(i / dropCount) * 82;
          const dx = cx + Math.cos(ang) * r;
          const dy = cy + Math.sin(ang) * r;
          const sz = i < dropCount * 0.4 ? 5.5 : 3.5;
          drawAdditiveGlowDot(ctx, dx, dy, sz * 1.9, cloud.nucleationRateCm3S > 2 ? '0, 229, 255' : '148, 163, 184', 0.82);
        }
        drawCanvasTag(ctx, cx, 26, `AEROSOL J = ${cloud.nucleationRateCm3S.toFixed(2)} cm⁻³s⁻¹`, '#00E5FF', 'center');
      } else if (subTab === 'linac4-stripping') {
        const foilX = w * 0.48;
        ctx.strokeStyle = hMinus.foilSafe ? '#FBBF24' : '#EF4444';
        ctx.lineWidth = laserAssist ? 2 : Math.max(2, Math.min(10, foilDensity / 22));
        ctx.beginPath();
        ctx.moveTo(foilX, cy - 64);
        ctx.lineTo(foilX, cy + 64);
        ctx.stroke();
        drawCanvasTag(ctx, foilX, cy - 76, laserAssist ? `LASER STRIPPING (${turnsPainted}t)` : `CARBON FOIL ${foilDensity} µg/cm²`, '#FBBF24', 'center');

        // Incoming H- bunch count & stripped electron spread scale directly with turnsPainted and foilDensity
        const bunchCount = Math.max(4, Math.min(20, Math.round(turnsPainted / 18)));
        const elecSpread = 28 + Math.min(48, foilDensity * 0.25);
        for (let p = 0; p < bunchCount; p++) {
          const u = ((t * 0.65 + p / bunchCount) % 1);
          const x = 36 + u * (w - 72);
          if (x < foilX) {
            drawAdditiveGlowDot(ctx, x, cy, 7 + Math.min(5, turnsPainted / 100), '255, 0, 85', 0.9);
          } else {
            const post = (x - foilX) / (w - 36 - foilX);
            drawAdditiveGlowDot(ctx, x, cy - post * 16, 7.5, '0, 255, 102', 0.92);
            // Stripped curling electrons in dipole
            drawAdditiveGlowDot(ctx, foilX + Math.sin(post * 3.1) * elecSpread, cy + post * 56, 5, '0, 229, 255', 0.85);
          }
        }
      } else if (subTab === 'collimator-dump') {
        // Right TDE Graphite Target + Spiral Sweeping Beam Impact Map + Thermal Shock Ripples
        const cx = w * 0.56;
        const rMax = 88;
        ctx.fillStyle = 'rgba(30, 41, 59, 0.75)';
        ctx.strokeStyle = shock.structuralIntact ? '#00FF66' : '#EF4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, rMax, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 86 us Kicker Spiral Trace across Graphite Face
        const spiralPts = Array.from({ length: 48 }, (_, i) => {
          const u = i / 47;
          const r = u * Math.max(4, sweepRadiusMm * 1.45);
          const ang = u * Math.PI * 6 + t * 2.0;
          return { x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r };
        });
        drawPhosphorCurve(ctx, spiralPts, shock.structuralIntact ? '#00E5FF' : '#EF4444', 2.2);
        const head = spiralPts[spiralPts.length - 1];
        drawAdditiveGlowDot(ctx, head.x, head.y, 18, shock.structuralIntact ? '0, 229, 255' : '239, 68, 68', 0.95);
        drawCanvasTag(ctx, 24, cy - 30, `PEAK TEMP: ${Math.round(shock.maxThermalTempK)} K`, '#FFE600', 'left');
        drawCanvasTag(ctx, 24, cy + 2, `STRESS: ${Math.round(shock.vonMisesStressMpa)} MPa`, shock.structuralIntact ? '#00FF66' : '#EF4444', 'left');
      } else if (subTab === 'muon-g2') {
        const rx = w * 0.26, ry = cy, ringR = 82;
        const magGlow = ctx.createRadialGradient(rx, ry, ringR * 0.55, rx, ry, ringR + 22);
        magGlow.addColorStop(0, 'rgba(0, 229, 255, 0.0)');
        magGlow.addColorStop(0.65, 'rgba(56, 189, 248, 0.16)');
        magGlow.addColorStop(1, 'rgba(0, 229, 255, 0.0)');
        ctx.fillStyle = magGlow;
        ctx.beginPath();
        ctx.arc(rx, ry, ringR + 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(rx, ry, ringR, 0, Math.PI * 2);
        ctx.stroke();
        const orbSpeed = 1.1 + Math.min(2.2, (muonGamma / 30) * 1.4);
        const orbAng = t * orbSpeed;
        const mx = rx + Math.cos(orbAng) * ringR;
        const my = ry + Math.sin(orbAng) * ringR;
        drawAdditiveGlowDot(ctx, mx, my, 12, '0, 229, 255', 0.95);
        const spinAng = orbAng * (1 + g2.anomalousFreqMhz * 0.8);
        drawVectorArrow(ctx, mx, my, mx + Math.cos(spinAng) * 28, my + Math.sin(spinAng) * 28, '#FFE600', 2.4, 7);

        // Right Half: Oscillating Positron Wiggle-Plot Curve driven by γτ lifetime & E-quad shift
        const gx0 = w * 0.52, gw = w - gx0 - 24;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.beginPath();
        ctx.moveTo(gx0, cy - 36);
        ctx.lineTo(gx0, cy + 48);
        ctx.lineTo(gx0 + gw, cy + 48);
        ctx.stroke();
        const decayRate = Math.max(0.45, Math.min(3.5, 95 / Math.max(20, g2.timeDilatedLifetimeUs)));
        const eQuadShift = eQuadMv * 0.14;
        const wigglePts = Array.from({ length: 48 }, (_, i) => {
          const u = i / 47;
          const env = Math.exp(-u * decayRate);
          const osc = Math.cos(u * Math.PI * 8 * (muonFieldT / 1.45) + eQuadShift * u - t * 2);
          return { x: gx0 + u * gw, y: cy + 36 - env * (58 + 34 * osc) * 0.65 };
        });
        drawPhosphorCurve(ctx, wigglePts, '#00FF66', 2.2);
        drawCanvasTag(ctx, gx0, 44, `WIGGLE · f_a=${g2.anomalousFreqMhz.toFixed(3)} MHz · γτ=${g2.timeDilatedLifetimeUs.toFixed(0)}µs`, '#00FF66', 'left');
      } else if (subTab === 'jet-calorimeter') {
        const cx = w * 0.5, rad = 96;
        // Detector Tower Rings & Radial Wedges
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.4;
        for (const rFrac of [0.45, 0.72, 1.0]) {
          ctx.beginPath();
          ctx.arc(cx, cy, rad * rFrac, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Calorimeter Energy Deposit Bars along outer HCAL/ECAL ring
        for (let seg = 0; seg < 16; seg++) {
          const a = (seg / 16) * Math.PI * 2;
          const isJetWedge = Math.abs(Math.atan2(Math.sin(a + 0.4), Math.cos(a + 0.4))) < coneR * 0.65;
          const barLen = isJetWedge ? 16 + Math.min(28, jetPtGev * 0.04) : 4 + (pileupMu > 80 ? 6 : 1);
          ctx.strokeStyle = isJetWedge ? '#FFE600' : 'rgba(148, 163, 184, 0.35)';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
          ctx.lineTo(cx + Math.cos(a) * (rad + barLen), cy + Math.sin(a) * (rad + barLen));
          ctx.stroke();
        }
        // Anti-kT Jet Cone Circle centered along parton axis
        const conePixR = coneR * 44;
        const jetX = cx + 38, jetY = cy - 18;
        ctx.fillStyle = 'rgba(0, 229, 255, 0.16)';
        ctx.strokeStyle = jet.topologyTag === 'BOOSTED W/Z FAT JET' ? '#00FF66' : '#00E5FF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(jetX, jetY, conePixR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Leading & Subleading tracks inside Anti-kT catchment with prong glow tips
        for (let k = -3; k <= 3; k++) {
          const ang = -0.4 + k * (jetPtGev > 260 ? 0.08 : 0.22);
          const endX = cx + Math.cos(ang) * (rad * (0.72 + (Math.abs(k) % 2) * 0.24));
          const endY = cy + Math.sin(ang) * (rad * (0.72 + (Math.abs(k) % 2) * 0.24));
          drawPhosphorCurve(ctx, [{ x: cx, y: cy }, { x: endX, y: endY }], k === 0 ? '#FFE600' : '#00E5FF', 1.8);
          if (Math.abs(k) <= 1) {
            drawAdditiveGlowDot(ctx, endX, endY, 6, k === 0 ? '255, 230, 0' : '0, 255, 102', 0.9);
          }
        }
        drawCanvasTag(ctx, cx, 26, `${jet.topologyTag} · JET MASS = ${jet.jetMassGev.toFixed(1)} GeV`, '#FFE600', 'center');
      }

      // Bottom CAD Strip
      const stripTop = h - 46;
      ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
      ctx.fillRect(14, stripTop, w - 28, 32);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
      ctx.strokeRect(14, stripTop, w - 28, 32);
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 9.5px monospace';
      ctx.textAlign = 'left';
      const summary =
        subTab === 'faser-ship'
          ? `${faser.detectorLabel} · μ SUPPRESSION ${Math.round(faser.muonSuppressionFactor).toLocaleString()}× · ${faser.signatureSummary}`
          : subTab === 'na62-kaon'
          ? `NA62 K+→π+νν̄ · S/B = ${na62.signalToNoise.toFixed(2)} · SIGNAL PURITY = ${na62.purityPct.toFixed(1)}%`
          : subTab === 'cloud-aerosol'
          ? `CLOUD ION RATE = ${cloud.ionPairRateCm3S.toFixed(1)} cm⁻³s⁻¹ · REGIME: ${cloud.regime}`
          : subTab === 'linac4-stripping'
          ? `LINAC4 H⁻ STRIPPING = ${hMinus.strippingEfficiencyPct.toFixed(2)}% · FOIL = ${Math.round(hMinus.foilPeakTempK)} K`
          : subTab === 'collimator-dump'
          ? `${shock.materialLabel.toUpperCase()} · MAX TEMP = ${Math.round(shock.maxThermalTempK)} K · STRESS = ${Math.round(shock.vonMisesStressMpa)} / ${shock.safeLimitMpa} MPa`
          : subTab === 'muon-g2'
          ? `p_μ = ${g2.actualMomentumGevC.toFixed(3)} GeV/c (MAGIC 3.094) · τ = ${g2.timeDilatedLifetimeUs.toFixed(1)} μs`
          : `ANTI-kT R=${coneR.toFixed(1)} · RECO pT=${Math.round(jet.reconstructedJetPtGev)} GeV (+${Math.round(jet.pileupContaminationGev)} GeV PU)`;
      ctx.fillText(summary, 22, stripTop + 20);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [
    subTab, isPlaying, reduceMotion,
    faser, beamTev, darkMassMev,
    na62, kaonP, gtkPs, richVetoPct, mMissCut,
    cloud, cloudBeamKhz,
    laserAssist, hMinus, foilDensity, turnsPainted,
    shock, sweepRadiusMm,
    g2, muonFieldT, muonGamma, eQuadMv,
    jet, jetPtGev, coneR, pileupMu,
  ]);

  const eli5 = ELI5_MAP[subTab];

  return (
    <div className="space-y-5">
      <Eli5Card
        title={eli5.title}
        analogy={eli5.analogy}
        keyPoints={eli5.points}
        whatToTry={eli5.prompt}
        citationLabel="CERN FASER, NA62, CLOUD, Linac4, HL-LHC TDE, Muon g-2 & CMS/ATLAS Jet Algorithms"
      />

      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          {SUB_TABS.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`px-2.5 py-2 border-2 border-black inline-flex items-center gap-1.5 cursor-pointer ${
                  active ? 'bg-cern-cyan text-black font-semibold' : 'bg-canvas-sub text-text-secondary hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
        <FidelityBadge type="ANALYTIC" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          {subTab === 'faser-ship' && (
            <>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                {(['faser', 'snd', 'ship'] as ForwardDetectorId[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDetectorId(d)}
                    className={`py-2 px-1 border border-black uppercase cursor-pointer ${
                      detectorId === d ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'
                    }`}
                  >
                    {d.toUpperCase()}
                  </button>
                ))}
              </div>
              <ThresholdSlider label="Collider Beam Energy" value={beamTev} min={0.4} max={50} step={0.4} unit="TeV" onChange={setBeamTev} zones={[{ upTo: 50, label: 'Forward Boost', tone: 'nominal', meaning: `${faser.neutrinoInteractionsPerFbInv.toFixed(1)} ν / fb⁻¹.` }]} />
              <ThresholdSlider label="Dark Photon Mass (m_A')" value={darkMassMev} min={20} max={1000} step={10} unit="MeV" onChange={setDarkMassMev} zones={[{ upTo: 1000, label: 'LLP Reach', tone: 'discovery', meaning: `L_decay ≈ ${faser.darkPhotonDecayLengthM.toFixed(1)} m.` }]} />
              <ThresholdSlider label="Kinetic Mixing log10(ε)" value={couplingLog10} min={-7.0} max={-3.5} step={0.1} unit="" onChange={setCouplingLog10} zones={[{ upTo: -3.5, label: 'Feeble Coupling', tone: 'nominal', meaning: `In-vessel decay prob = ${faser.probDecayInVolumePct.toFixed(2)}%.` }]} />
            </>
          )}

          {subTab === 'na62-kaon' && (
            <>
              <ThresholdSlider label="Kaon+ Beam Momentum" value={kaonP} min={30} max={110} step={5} unit="GeV/c" onChange={setKaonP} zones={[{ upTo: 110, label: 'SPS Beam', tone: 'nominal', meaning: `Δm²_miss = ${na62.missingMassResolutionGev2.toFixed(4)} GeV².` }]} />
              <ThresholdSlider label="GigaTracker Timing Jitter" value={gtkPs} min={40} max={320} step={10} unit="ps" onChange={setGtkPs} zones={[{ upTo: 320, label: '4D Tracking', tone: 'discovery', meaning: `Expected SM K+→π+νν̄ events: ${na62.signalEventsExpected.toFixed(1)}.` }]} />
              <ThresholdSlider label="RICH + MUV3 Muon Veto Eff" value={richVetoPct} min={95} max={99.999} step={0.05} unit="%" onChange={setRichVetoPct} zones={[{ upTo: 100, label: 'Background Suppression', tone: 'nominal', meaning: `Signal Purity = ${na62.purityPct.toFixed(1)}%.` }]} />
              <ThresholdSlider label="Missing Mass Window" value={mMissCut} min={0.004} max={0.035} step={0.002} unit="GeV²" onChange={setMMissCut} thresholdValue={0.018} thresholdLabel="π⁰ Peak Leak" zones={[{ upTo: 0.018, label: 'Clean Golden Cut', tone: 'nominal', meaning: `S/B = ${na62.signalToNoise.toFixed(2)}.` }, { upTo: 0.035, label: 'π⁰ Leak!', tone: 'critical', meaning: 'Overlaps K+→π+π0 mass tail!' }]} />
            </>
          )}

          {subTab === 'cloud-aerosol' && (
            <>
              <ThresholdSlider label="PS Cosmic Pion Beam Rate" value={cloudBeamKhz} min={0} max={150} step={5} unit="kHz" onChange={setCloudBeamKhz} zones={[{ upTo: 150, label: 'Ionization', tone: 'nominal', meaning: `Ion pair rate = ${cloud.ionPairRateCm3S.toFixed(1)} cm⁻³s⁻¹.` }]} />
              <ThresholdSlider label="Trace SO₂ Vapor" value={cloudSo2Ppt} min={20} max={1500} step={20} unit="ppt" onChange={setCloudSo2Ppt} zones={[{ upTo: 1500, label: 'Vapor Concentration', tone: 'discovery', meaning: `Nucleation J = ${cloud.nucleationRateCm3S.toFixed(2)} cm⁻³s⁻¹.` }]} />
              <ThresholdSlider label="Upper Troposphere Temp" value={cloudTempK} min={210} max={300} step={2} unit="K" onChange={setCloudTempK} thresholdValue={273} thresholdLabel="273 K Freeze" zones={[{ upTo: 273, label: 'Cold Cloud Top', tone: 'nominal', meaning: `+${Math.round(cloud.cloudSeedGainPct)}% ion-enhanced cloud seeds!` }, { upTo: 300, label: 'Warm Surface', tone: 'caution', meaning: 'Lower cluster stability at warm air.' }]} />
            </>
          )}

          {subTab === 'linac4-stripping' && (
            <>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <button type="button" onClick={() => setLaserAssist(true)} className={`py-2 border border-black cursor-pointer ${laserAssist ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}>Laser-Assisted</button>
                <button type="button" onClick={() => setLaserAssist(false)} className={`py-2 border border-black cursor-pointer ${!laserAssist ? 'bg-amber-300 text-black font-bold' : 'bg-canvas-sub text-white'}`}>Carbon Foil</button>
              </div>
              <ThresholdSlider label="Foil Mass Thickness" value={foilDensity} min={40} max={500} step={10} unit="μg/cm²" onChange={setFoilDensity} zones={[{ upTo: 500, label: 'Stripper Thickness', tone: 'nominal', meaning: `Stripping η = ${hMinus.strippingEfficiencyPct.toFixed(2)}%.` }]} />
              <ThresholdSlider label="PSB Injection Painted Turns" value={turnsPainted} min={15} max={220} step={5} unit="turns" onChange={setTurnsPainted} zones={[{ upTo: 220, label: 'Phase Space', tone: hMinus.foilSafe ? 'nominal' : 'critical', meaning: `Peak Foil Temp = ${Math.round(hMinus.foilPeakTempK)} K.` }]} />
            </>
          )}

          {subTab === 'collimator-dump' && (
            <>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                {(['graphite', 'cfc', 'tungsten'] as CollimatorMaterial[]).map((mat) => (
                  <button key={mat} type="button" onClick={() => setJawMaterial(mat)} className={`py-2 px-1 border border-black uppercase cursor-pointer ${jawMaterial === mat ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}>{mat}</button>
                ))}
              </div>
              <ThresholdSlider label="Stored Beam Impact Energy" value={dumpEnergyMj} min={20} max={680} step={10} unit="MJ" onChange={setDumpEnergyMj} zones={[{ upTo: 680, label: 'Energy Load', tone: 'discovery', meaning: `HL-LHC full beam ~ 680 MJ; Run 3 = 362 MJ.` }]} />
              <ThresholdSlider label="Kicker Dilution Sweep Radius" value={sweepRadiusMm} min={0} max={75} step={2} unit="mm" onChange={setSweepRadiusMm} thresholdValue={18} thresholdLabel="Safe Sweep" zones={[{ upTo: 17, label: 'Melt / Shock Risk!', tone: 'critical', meaning: `Concentrated stress = ${Math.round(shock.vonMisesStressMpa)} MPa!` }, { upTo: 75, label: 'Swept Safely', tone: 'nominal', meaning: `Max Temp = ${Math.round(shock.maxThermalTempK)} K.` }]} />
            </>
          )}

          {subTab === 'muon-g2' && (
            <>
              <ThresholdSlider label="Storage Ring B Field" value={muonFieldT} min={0.8} max={3.5} step={0.05} unit="T" onChange={setMuonFieldT} zones={[{ upTo: 3.5, label: 'Precession', tone: 'nominal', meaning: `Wiggle freq f_a = ${g2.anomalousFreqMhz.toFixed(3)} MHz.` }]} />
              <ThresholdSlider label="Muon Boost Gamma (γ)" value={muonGamma} min={15} max={45} step={0.1} unit="γ" onChange={setMuonGamma} thresholdValue={29.304} thresholdLabel="29.304 Magic γ" zones={[{ upTo: 45, label: g2.magicMatched ? 'Magic Lock!' : 'E-Field Drift', tone: g2.magicMatched ? 'nominal' : 'caution', meaning: `p = ${g2.actualMomentumGevC.toFixed(3)} GeV/c · E-bias = ${g2.electricSystematicShiftPpm.toFixed(2)} ppm.` }]} />
              <ThresholdSlider label="Quad Focusing Gradient" value={eQuadMv} min={0.5} max={8.0} step={0.2} unit="MV/m²" onChange={setEQuadMv} zones={[{ upTo: 8.0, label: 'Focusing', tone: 'discovery', meaning: `Time-dilated lifetime τ = ${g2.timeDilatedLifetimeUs.toFixed(1)} μs.` }]} />
            </>
          )}

          {subTab === 'jet-calorimeter' && (
            <>
              <ThresholdSlider label="True Quark / W-Boson pT" value={jetPtGev} min={40} max={1000} step={20} unit="GeV" onChange={setJetPtGev} thresholdValue={240} thresholdLabel="Boosted Regime" zones={[{ upTo: 1000, label: jet.topologyTag, tone: 'nominal', meaning: `ΔR(q q̄) ≈ ${(160.8 / jetPtGev).toFixed(2)}.` }]} />
              <ThresholdSlider label="Anti-kT Cone Radius R" value={coneR} min={0.2} max={1.2} step={0.05} unit="R" onChange={setConeR} zones={[{ upTo: 1.2, label: 'Jet Cone', tone: 'discovery', meaning: `Mass = ${jet.jetMassGev.toFixed(1)} GeV · τ₂₁ = ${jet.nSubjettinessTau21.toFixed(2)}.` }]} />
              <ThresholdSlider label="LHC Pileup Vertices (μ)" value={pileupMu} min={0} max={200} step={5} unit="vtx" onChange={setPileupMu} zones={[{ upTo: 200, label: 'Pileup Density', tone: 'caution', meaning: `+${jet.pileupContaminationGev.toFixed(1)} GeV cone pileup.` }]} />
            </>
          )}

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula tex={eli5.equation} displayMode />
          </div>
        </div>

        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex items-center justify-between border-b border-black pb-2 text-xs font-mono">
            <span className="text-white font-semibold flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cern-cyan" />
              <span>{SUB_TABS.find((t) => t.id === subTab)?.label} — Real-Time Instrument</span>
            </span>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-white border border-black cursor-pointer inline-flex items-center gap-1"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          </div>

          <div className="border-2 border-black bg-[#03060D] overflow-hidden">
            <canvas ref={canvasRef} className="w-full h-[340px] block" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black text-[11px] font-mono text-text-muted">
            <Link href="/research" className="text-cern-cyan hover:underline flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> Inspect 2026+ CERN Research Frontier
            </Link>
            <span>Powered by @cern-x/sim-core/cernFrontiers</span>
          </div>
        </div>
      </div>
    </div>
  );
};
