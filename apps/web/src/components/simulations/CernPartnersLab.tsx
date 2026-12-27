'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Bl4sDetectorRig,
  Bl4sSpecies,
  Bl4sTargetMaterial,
  calculateBl4sBeamline,
  calculateDesyLuxeQed,
  calculateFermilabDune,
  calculateSesameSynchrotron,
  calculateWlcgGrid,
  CERN_PROGRAMS,
} from '@cern-x/sim-core';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import {
  Award,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FlaskConical,
  Pause,
  Play,
  Radio,
  Sun,
  Zap,
  Globe2,
  ArrowRight,
} from 'lucide-react';

type PartnerTab = 'bl4s' | 'sesame' | 'luxe' | 'dune' | 'wlcg' | 'competitions';

const TABS: { id: PartnerTab; label: string; badge: string; icon: React.ReactNode }[] = [
  { id: 'bl4s', label: 'Beamline for Schools (BL4S)', badge: 'CERN & DESY', icon: <FlaskConical className="w-3.5 h-3.5" /> },
  { id: 'sesame', label: 'SESAME Synchrotron', badge: 'Jordan · UNESCO', icon: <Sun className="w-3.5 h-3.5" /> },
  { id: 'luxe', label: 'DESY × CERN LUXE QED', badge: 'Strong-Field', icon: <Zap className="w-3.5 h-3.5" /> },
  { id: 'dune', label: 'Fermilab × CERN DUNE', badge: '1,300 km Neutrino', icon: <Radio className="w-3.5 h-3.5" /> },
  { id: 'wlcg', label: 'WLCG Global Grid', badge: 'Tier-0 → Tier-2', icon: <Globe2 className="w-3.5 h-3.5" /> },
  { id: 'competitions', label: 'Competitions & Fellowships', badge: 'Apply + Quiz', icon: <Award className="w-3.5 h-3.5" /> },
];

const ELI5_BY_TAB: Record<PartnerTab, { title: string; analogy: string; formula: string }> = {
  bl4s: {
    title: 'ELI5: Beamline for Schools (BL4S) — Design Your Own Real CERN Experiment!',
    analogy:
      'Every year CERN & DESY hand a real 1–15 GeV/c PS T9 particle beamline to high-school teams with the sharpest proposal! Pick your target foil, crank up the spectrometer magnet to bend fast tracks sideways, and see whether gas Cherenkov counters tell pions apart from heavy protons.',
    formula: '\\theta_0 = \\frac{13.6\\text{ MeV}}{\\beta c p}\\sqrt{\\frac{x}{X_0}}\\left[1 + 0.038\\ln\\!\\left(\\frac{x}{X_0}\\right)\\right], \\qquad \\Delta\\theta = \\frac{0.3\\,B\\,L}{p}',
  },
  sesame: {
    title: 'ELI5: SESAME — Middle East Synchrotron Light Built Like CERN',
    analogy:
      'Modelled after CERN’s treaty-for-peace governance, SESAME in Jordan whips 2.5 GeV electrons through magnetic undulator slaloms to flash X-rays thousands of times brighter than hospital scanners—mapping ancient manuscripts and virus proteins cleanly.',
    formula: '\\lambda_1 = \\frac{\\lambda_u}{2\\gamma^2}\\left(1 + \\frac{K^2}{2}\\right), \\qquad \\varepsilon_c = \\frac{2.218\\,E^3}{\\rho}',
  },
  luxe: {
    title: 'ELI5: DESY LUXE — Boiling Empty Vacuum Into Matter & Antimatter',
    analogy:
      'In Quantum Electrodynamics, empty space fizzes with invisible virtual electron–positron pairs. Smash a 17.5 GeV XFEL electron beam head-on into an ultra-intense 350 TW laser pulse and the Lorentz-boosted electric field crosses the Schwinger limit—ripping real e⁺e⁻ pairs straight out of light!',
    formula: '\\chi_e = \\frac{E^*}{E_{\\text{Schwinger}}} \\approx 1, \\qquad P_{e^+e^-} \\propto \\exp\\!\\left(-\\frac{8}{3\\chi}\\right)',
  },
  dune: {
    title: 'ELI5: Fermilab × CERN DUNE & ProtoDUNE — Hunting Missing Antimatter',
    analogy:
      'At CERN’s Neutrino Platform, engineers built house-sized Liquid Argon TPC prototypes (ProtoDUNE) that photograph particle tracks in 3D with millimeter clarity. Soon Fermilab will beam 1,300 km of neutrinos through Earth to SURF to see if δ_CP breaks matter–antimatter symmetry.',
    formula: 'A_{\\text{CP}} = \\frac{P(\\nu_\\mu\\to\\nu_e) - P(\\bar{\\nu}_\\mu\\to\\bar{\\nu}_e)}{P(\\nu_\\mu\\to\\nu_e) + P(\\bar{\\nu}_\\mu\\to\\bar{\\nu}_e)}',
  },
  wlcg: {
    title: 'ELI5: WLCG — The Planetary Supercomputer Wiring 170+ Labs Together',
    analogy:
      'One LHC tunnel isn’t enough: CERN’s Geneva Tier-0 vault catches petabytes of raw flashes each hour and ships replicas over 400+ Gbps optical fibers to 14 national Tier-1 centers and 150+ university Tier-2 clusters worldwide so anyone can search for new particles.',
    formula: 'R_{\\text{write}} = f_{\\text{HLT}}\\cdot S_{\\text{evt}}(\\mu), \\qquad S_{\\text{annual}} = R_{\\text{write}}\\cdot T_{\\text{live}}',
  },
  competitions: {
    title: 'CERN Competitions, Summer Student & Technical Fellowship Prep',
    analogy:
      'Want to go from learning online to working in Geneva? Test yourself with live physics qualifiers below based on exact @cern-x/sim-core calculations, then apply directly to Beamline for Schools, Summer Student, Technical Studentship, or openlab.',
    formula: 'B\\rho = \\frac{p}{0.29979\\,|Z|}, \\qquad \\gamma = \\frac{1}{\\sqrt{1 - \\beta^2}}',
  },
};

const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    program: 'Beamline for Schools (BL4S)',
    prompt: 'You send 6.0 GeV/c pions and 6.0 GeV/c protons through a pressurized N₂ Cherenkov counter (p_th(p) ≈ 27 GeV/c, p_th(π) ≈ 4.0 GeV/c). Which particle emits Cherenkov light?',
    options: ['Only Pions (π⁺)', 'Only Protons', 'Both equally', 'Neither'],
    correctIdx: 0,
    explanation: 'Pions at 6.0 GeV/c exceed β > 1/n (~4.0 GeV/c threshold) and flash Cherenkov rings, while heavy protons are still below threshold!',
  },
  {
    id: 'q2',
    program: 'CERN Summer / Technical Studentship',
    prompt: 'Doubling the dipole bending field B across a fixed beamline magnet does what to the transverse deflection Δx of a 10 GeV/c particle?',
    options: ['Cuts deflection in half', 'Doubles deflection cleanly', 'Quadruples deflection', 'Zero change'],
    correctIdx: 1,
    explanation: 'In the small-angle Lorentz approximation, Δθ = 0.2998 · B · L / p, so Δx scales strictly linearly with B.',
  },
  {
    id: 'q3',
    program: 'CERN openlab & WLCG Computing',
    prompt: 'Raising High-Level Trigger keep rate from 1 kHz to 5 kHz during HL-LHC (pileup μ = 140) mainly stresses which resource first?',
    options: ['Tunnel civil vacuum pipes', 'Annual PB storage & Tier-0→Tier-1 fiber links', 'Proton mass', 'Lead target melting'],
    correctIdx: 1,
    explanation: 'Each event at μ=140 carries ~3.6 MB; 5× higher HLT rate multiplies raw Gbps write load and global fiber replication by 5×.',
  },
];

export function CernPartnersLab() {
  const searchParams = useSearchParams();
  const initialSub = (searchParams.get('sub') as PartnerTab | null) || 'bl4s';
  const [tab, setTab] = useState<PartnerTab>(
    TABS.some((t) => t.id === initialSub) ? initialSub : 'bl4s'
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);

  // BL4S state
  const [bl4sP, setBl4sP] = useState<number>(6.0);
  const [bl4sSpecies, setBl4sSpecies] = useState<Bl4sSpecies>('pion');
  const [bl4sTarget, setBl4sTarget] = useState<Bl4sTargetMaterial>('copper');
  const [bl4sThickMm, setBl4sThickMm] = useState<number>(10);
  const [bl4sFieldT, setBl4sFieldT] = useState<number>(1.2);
  const [bl4sRig, setBl4sRig] = useState<Bl4sDetectorRig>('cherenkov-mwpc');

  // SESAME state
  const [sesE, setSesE] = useState<number>(2.5);
  const [sesI, setSesI] = useState<number>(300);
  const [sesK, setSesK] = useState<number>(1.2);
  const [sesPer, setSesPer] = useState<number>(22);

  // DESY LUXE state
  const [luxeE, setLuxeE] = useState<number>(16.5);
  const [luxeTw, setLuxeTw] = useState<number>(240);
  const [luxeSpot, setLuxeSpot] = useState<number>(2.5);

  // Fermilab DUNE state
  const [duneDelta, setDuneDelta] = useState<number>(-90);
  const [duneMw, setDuneMw] = useState<number>(1.2);
  const [duneField, setDuneField] = useState<number>(500);
  const [duneAnti, setDuneAnti] = useState<boolean>(false);

  // WLCG Grid state
  const [wlcgMu, setWlcgMu] = useState<number>(140);
  const [wlcgHlt, setWlcgHlt] = useState<number>(5.0);
  const [wlcgBw, setWlcgBw] = useState<number>(400);
  const [wlcgCache, setWlcgCache] = useState<number>(78);

  // Competitions Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const bl4sRes = useMemo(
    () =>
      calculateBl4sBeamline({
        momentumGevC: bl4sP,
        species: bl4sSpecies,
        targetMaterial: bl4sTarget,
        targetThicknessMm: bl4sThickMm,
        dipoleFieldT: bl4sFieldT,
        detectorRig: bl4sRig,
      }),
    [bl4sP, bl4sSpecies, bl4sTarget, bl4sThickMm, bl4sFieldT, bl4sRig]
  );

  const sesameRes = useMemo(
    () =>
      calculateSesameSynchrotron({
        beamEnergyGev: sesE,
        beamCurrentMa: sesI,
        undulatorK: sesK,
        undulatorPeriodMm: sesPer,
      }),
    [sesE, sesI, sesK, sesPer]
  );

  const luxeRes = useMemo(
    () =>
      calculateDesyLuxeQed({
        electronEnergyGev: luxeE,
        laserPowerTw: luxeTw,
        spotWaistUm: luxeSpot,
      }),
    [luxeE, luxeTw, luxeSpot]
  );

  const duneRes = useMemo(
    () =>
      calculateFermilabDune({
        deltaCpDeg: duneDelta,
        beamPowerMw: duneMw,
        driftFieldVcm: duneField,
        antiMode: duneAnti,
      }),
    [duneDelta, duneMw, duneField, duneAnti]
  );

  const wlcgRes = useMemo(
    () =>
      calculateWlcgGrid({
        pileupMu: wlcgMu,
        hltRateKhz: wlcgHlt,
        linkBandwidthGbps: wlcgBw,
        cacheHitPct: wlcgCache,
      }),
    [wlcgMu, wlcgHlt, wlcgBw, wlcgCache]
  );

  // 2D HiDPI Interactive Simulation Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);
  const stateRef = useRef({
    tab,
    isPlaying,
    reduceMotion,
    bl4sRes,
    bl4sP,
    bl4sSpecies,
    bl4sTarget,
    bl4sThickMm,
    bl4sFieldT,
    bl4sRig,
    sesameRes,
    sesE,
    sesI,
    luxeRes,
    luxeTw,
    duneRes,
    duneDelta,
    duneAnti,
    duneField,
    wlcgRes,
    wlcgMu,
    wlcgHlt,
    wlcgBw,
  });
  stateRef.current = {
    tab,
    isPlaying,
    reduceMotion,
    bl4sRes,
    bl4sP,
    bl4sSpecies,
    bl4sTarget,
    bl4sThickMm,
    bl4sFieldT,
    bl4sRig,
    sesameRes,
    sesE,
    sesI,
    luxeRes,
    luxeTw,
    duneRes,
    duneDelta,
    duneAnti,
    duneField,
    wlcgRes,
    wlcgMu,
    wlcgHlt,
    wlcgBw,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      visible = v;
    });
    let raf = 0;

    const render = () => {
      const s = stateRef.current;
      if (s.isPlaying && !s.reduceMotion && visible) {
        phaseRef.current += 0.022;
      }
      const t = phaseRef.current;

      const vp = setupHiDpiCanvas(canvas, 680, 360);
      if (vp && visible) {
        const { ctx, width: w, height: h } = vp;
        drawCernGridBackdrop(ctx, w, h, {
          accentColor: 'rgba(0, 229, 255, 0.05)',
          bgInner: '#091426',
          bgOuter: '#03060D',
          gridStep: 30,
        });
        const cy = (h - 46) * 0.5;

        if (s.tab === 'bl4s') {
          const xSrc = 38;
          const xTarg = w * 0.28;
          const xMag = w * 0.48;
          const magW = 84;
          const xDet = w - 58;

          // Foil Target scaled cleanly by thickness
          const fW = Math.max(4, Math.min(22, s.bl4sThickMm * 0.42));
          ctx.fillStyle = s.bl4sTarget === 'tungsten' ? '#94A3B8' : s.bl4sTarget === 'copper' ? '#F97316' : '#CBD5E1';
          ctx.fillRect(xTarg - fW / 2, cy - 52, fW, 104);
          drawCanvasTag(ctx, xTarg, cy - 66, `${s.bl4sTarget.toUpperCase()} (${s.bl4sThickMm} mm)`, '#FBBF24', 'center');

          // Dipole Bend Magnet
          ctx.fillStyle = 'rgba(2, 132, 199, 0.22)';
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2;
          ctx.fillRect(xMag, cy - 48, magW, 96);
          ctx.strokeRect(xMag, cy - 48, magW, 96);
          drawCanvasTag(ctx, xMag + magW / 2, cy - 60, `DIPOLE B = ${s.bl4sFieldT.toFixed(1)} T`, '#38BDF8', 'center');

          // Downstream BL4S Detector Rig
          ctx.fillStyle = s.bl4sRig === 'cherenkov-mwpc' ? 'rgba(16, 185, 129, 0.24)' : 'rgba(192, 132, 252, 0.24)';
          ctx.strokeStyle = s.bl4sRig === 'cherenkov-mwpc' ? '#34D399' : '#C084FC';
          ctx.lineWidth = 2;
          ctx.fillRect(xDet - 16, cy - 92, 24, 184);
          ctx.strokeRect(xDet - 16, cy - 92, 24, 184);
          drawCanvasTag(ctx, xDet - 4, cy - 104, s.bl4sRig.toUpperCase(), '#34D399', 'center');

          // Neutral straight undeflected axis
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
          ctx.beginPath();
          ctx.moveTo(xSrc, cy);
          ctx.lineTo(xDet - 16, cy);
          ctx.stroke();
          ctx.setLineDash([]);

          // Bent beam rays + Multiple Coulomb Scattering spread!
          const bendPx = Math.min(82, s.bl4sRes.dipoleDeflectionCmAtDet * 0.85);
          const scatPx = Math.min(34, s.bl4sRes.scatteringAngleMrad * 0.9);
          for (let r = -2; r <= 2; r++) {
            const dyTarg = r * (scatPx * 0.12);
            const dyDet = -bendPx + r * scatPx * 0.45;
            const pts = [
              { x: xSrc, y: cy },
              { x: xTarg, y: cy },
              { x: xMag, y: cy + dyTarg },
              { x: xMag + magW, y: cy + dyTarg - bendPx * 0.35 },
              { x: xDet - 16, y: Math.max(48, Math.min(h - 62, cy + dyDet)) },
            ];
            drawPhosphorCurve(ctx, pts, r === 0 ? '#00E5FF' : 'rgba(56, 189, 248, 0.45)', r === 0 ? 2.4 : 1.1);
          }

          // Animated PS T9 spill bunches
          for (let p = 0; p < 5; p++) {
            const u = (t * 0.55 + p * 0.2) % 1;
            const px = xSrc + u * (xDet - 16 - xSrc);
            let py = cy;
            if (px > xMag) {
              const post = (px - xMag) / (xDet - 16 - xMag);
              py = cy - Math.pow(post, 1.35) * bendPx;
            }
            drawAdditiveGlowDot(ctx, px, py, 7, '255, 230, 0', 0.95);
          }

          // Cherenkov glow ring if above threshold
          if (s.bl4sRes.cherenkovEmitsN2) {
            drawAdditiveGlowDot(ctx, xDet - 4, cy - bendPx, 18, '52, 211, 153', 0.85);
            drawCanvasTag(ctx, xDet - 42, cy - Math.min(72, bendPx) - 14, 'CHERENKOV ON', '#34D399', 'right');
          } else {
            drawCanvasTag(ctx, xDet - 42, cy - 18, 'BELOW N₂ THRESHOLD', '#FBBF24', 'right');
          }
          drawCanvasTag(ctx, 22, 26, `BL4S FEASIBILITY: ${s.bl4sRes.feasibilityScore}/100 · ${s.bl4sRes.verdict}`, s.bl4sRes.feasibilityScore >= 75 ? '#34D399' : '#FBBF24', 'left');
        } else if (s.tab === 'sesame') {
          // Left: 2.5 GeV Storage Ring & Tangential Undulator Beamline -> Right: Bragg X-ray spots!
          const rx = w * 0.28, ringR = 86;
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(rx, cy, ringR, 0, Math.PI * 2);
          ctx.stroke();

          const nE = Math.max(4, Math.min(16, Math.round(s.sesI / 25)));
          for (let i = 0; i < nE; i++) {
            const a = t * (0.9 + s.sesE * 0.35) + (i * Math.PI * 2) / nE;
            drawAdditiveGlowDot(ctx, rx + Math.cos(a) * ringR, cy + Math.sin(a) * ringR, 6.5, '0, 229, 255', 0.9);
          }

          // Undulator tangent beamline + Photon X-Ray fan
          const ux = rx + ringR;
          ctx.fillStyle = '#FBBF24';
          for (let pole = 0; pole < 6; pole++) {
            ctx.fillRect(ux + 12 + pole * 16, cy - 16, 8, 9);
            ctx.fillRect(ux + 12 + pole * 16, cy + 7, 8, 9);
          }
          const eKev = s.sesameRes.undulatorE1Kev;
          const beamCol = eKev >= 8 ? '#38BDF8' : eKev >= 2 ? '#34D399' : '#FBBF24';
          drawPhosphorCurve(ctx, [{ x: ux, y: cy }, { x: w * 0.72, y: cy }], beamCol, 3.0);

          // Sample Diffraction Screen (ring radius shrinks as E_photon increases!)
          const sx = w * 0.78;
          ctx.fillStyle = '#0F172A';
          ctx.strokeStyle = beamCol;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, cy, 84, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          const diffR = Math.max(18, Math.min(72, 74 - Math.log2(Math.max(0.5, eKev)) * 12));
          for (let d = 0; d < 12; d++) {
            const a = (d * Math.PI * 2) / 12 + t * 0.25;
            drawAdditiveGlowDot(ctx, sx + Math.cos(a) * diffR, cy + Math.sin(a) * diffR, 5.5, '255, 230, 0', 0.9);
          }
          drawCanvasTag(ctx, sx, 28, `E₁ = ${eKev.toFixed(2)} keV (λ = ${s.sesameRes.wavelengthAngstrom.toFixed(2)} Å)`, beamCol, 'center');
          drawCanvasTag(ctx, rx, 28, `SESAME ${s.sesE.toFixed(1)} GeV RING`, '#38BDF8', 'center');
        } else if (s.tab === 'luxe') {
          // DESY LUXE: 17.5 GeV Electron Beam (Left) meets Focused PW Laser (Right) -> Breit-Wheeler Pairs!
          const cx = w * 0.5;
          drawPhosphorCurve(ctx, [{ x: 32, y: cy }, { x: cx, y: cy }], '#00E5FF', 3.0);
          drawPhosphorCurve(ctx, [{ x: w - 32, y: cy }, { x: cx, y: cy }], '#FF0055', Math.max(2, Math.min(7, s.luxeTw / 55)));

          // Laser focal cone
          ctx.fillStyle = 'rgba(255, 0, 85, 0.16)';
          ctx.beginPath();
          ctx.moveTo(w - 32, cy - 52);
          ctx.lineTo(cx, cy - 4);
          ctx.lineTo(cx, cy + 4);
          ctx.lineTo(w - 32, cy + 52);
          ctx.closePath();
          ctx.fill();

          // Central Schwinger interaction vertex
          const glowR = 16 + Math.min(34, s.luxeRes.chiElectron * 18);
          drawAdditiveGlowDot(ctx, cx, cy, glowR, s.luxeRes.chiElectron >= 1 ? '255, 230, 0' : '255, 0, 85', 0.95);

          // Emergent e+ / e- pairs bending out in spectrometer field proportional to χ_e
          const nPairs = Math.max(1, Math.min(10, Math.round(s.luxeRes.chiElectron * 5)));
          for (let i = 0; i < nPairs; i++) {
            const p = (t * 0.8 + i / nPairs) % 1;
            const spread = (i + 1) * 10;
            const px = cx + p * (w * 0.36);
            drawAdditiveGlowDot(ctx, px, cy - Math.pow(p, 1.4) * spread, 5.5, '0, 229, 255', 0.9);
            drawAdditiveGlowDot(ctx, px, cy + Math.pow(p, 1.4) * spread, 5.5, '255, 0, 85', 0.9);
          }
          drawCanvasTag(ctx, cx, 28, `χ_e = ${s.luxeRes.chiElectron.toFixed(3)} · ${s.luxeRes.qedRegime}`, s.luxeRes.chiElectron >= 1 ? '#FFE600' : '#38BDF8', 'center');
        } else if (s.tab === 'dune') {
          // Top: 1300 km Neutrino vs Antineutrino CP Asymmetry Waveforms | Bottom: ProtoDUNE LArTPC Electron Drift
          const padX = 48, spanW = w - 96;
          const waveY = 104;
          const ptsNu: { x: number; y: number }[] = [];
          const ptsAnti: { x: number; y: number }[] = [];
          for (let i = 0; i <= 40; i++) {
            const u = i / 40;
            const osc = Math.sin(u * Math.PI * 3.5 - t * 2);
            ptsNu.push({ x: padX + u * spanW, y: waveY - s.duneRes.probNuEAppearance * 450 * (0.4 + 0.6 * Math.abs(osc)) });
            ptsAnti.push({ x: padX + u * spanW, y: waveY + s.duneRes.probAntiNuEAppearance * 450 * (0.4 + 0.6 * Math.abs(osc)) });
          }
          drawPhosphorCurve(ctx, ptsNu, '#00E5FF', 2.2);
          drawPhosphorCurve(ctx, ptsAnti, '#FF0055', 2.2);
          drawCanvasTag(ctx, w * 0.5, 24, `L = 1,300 km DUNE · δ_CP = ${s.duneDelta}° · A_CP = ${s.duneRes.cpAsymmetryPct.toFixed(1)}%`, '#FFE600', 'center');

          // ProtoDUNE 3.6m Liquid Argon TPC Drift Chamber
          const bx = 64, bw = w - 128, by = 178, bh = 104;
          ctx.fillStyle = 'rgba(2, 132, 199, 0.14)';
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2;
          ctx.fillRect(bx, by, bw, bh);
          ctx.strokeRect(bx, by, bw, bh);
          const driftFrac = (t * (0.25 + s.duneRes.driftSpeedMmUs * 0.25)) % 1;
          for (let k = 0; k < 8; k++) {
            const ex = bx + 48 + k * ((bw - 96) / 7);
            const ey = by + bh - driftFrac * (bh - 14) - 6;
            drawAdditiveGlowDot(ctx, ex, ey, 5.5, s.duneAnti ? '255, 0, 85' : '0, 255, 102', 0.92);
          }
          drawCanvasTag(ctx, w * 0.5, by + bh - 12, `PROTODUNE LArTPC DRIFT v_d = ${s.duneRes.driftSpeedMmUs.toFixed(2)} mm/µs (${s.duneRes.maxDriftMs.toFixed(2)} ms max)`, '#34D399', 'center');
        } else if (s.tab === 'wlcg') {
          // Tier-0 Geneva -> 3 Tier-1 Regional Hubs -> 6 Tier-2 University Nodes with live packets!
          const t0 = { x: w * 0.16, y: cy };
          const t1s = [
            { x: w * 0.5, y: cy - 82, lbl: 'T1 FNAL (US)' },
            { x: w * 0.5, y: cy, lbl: 'T1 KIT/CC-IN2P3' },
            { x: w * 0.5, y: cy + 82, lbl: 'T1 RAL/ASGC' },
          ];
          const t2s = Array.from({ length: 6 }, (_, i) => ({
            x: w * 0.84,
            y: 58 + i * 44,
          }));
          const satCol = s.wlcgRes.networkSaturationPct > 95 ? '#EF4444' : s.wlcgRes.networkSaturationPct > 70 ? '#FBBF24' : '#00E5FF';

          t1s.forEach((n1, idx) => {
            drawPhosphorCurve(ctx, [t0, n1], satCol, 2.0, 0.75);
            const u = (t * (0.4 + s.wlcgHlt * 0.08) + idx * 0.33) % 1;
            drawAdditiveGlowDot(ctx, t0.x + (n1.x - t0.x) * u, t0.y + (n1.y - t0.y) * u, 6.5, '255, 230, 0', 0.95);
            t2s.slice(idx * 2, idx * 2 + 2).forEach((n2, j) => {
              drawPhosphorCurve(ctx, [n1, n2], '#34D399', 1.5, 0.65);
              const u2 = (t * 0.6 + j * 0.5 + idx * 0.2) % 1;
              drawAdditiveGlowDot(ctx, n1.x + (n2.x - n1.x) * u2, n1.y + (n2.y - n1.y) * u2, 4.5, '52, 211, 153', 0.9);
            });
            drawAdditiveGlowDot(ctx, n1.x, n1.y, 12, '56, 189, 248', 0.9);
            drawCanvasTag(ctx, n1.x, n1.y - 20, n1.lbl, '#CBD5E1', 'center');
          });
          t2s.forEach((n2) => drawAdditiveGlowDot(ctx, n2.x, n2.y, 7, '52, 211, 153', 0.9));
          drawAdditiveGlowDot(ctx, t0.x, t0.y, 20, '255, 230, 0', 0.95);
          drawCanvasTag(ctx, t0.x, t0.y + 34, 'TIER-0 CERN', '#FFE600', 'center');
          drawCanvasTag(ctx, w * 0.5, 24, `WLCG FIBER SATURATION = ${s.wlcgRes.networkSaturationPct.toFixed(1)}% · ${s.wlcgRes.annualStoragePb.toFixed(0)} PB/YR`, satCol, 'center');
        } else {
          // Competitions Readiness Radar Overview
          const cx = w * 0.5;
          drawCanvasTag(ctx, cx, 32, 'CERN PROGRAMS & COMPETITIONS READINESS MATRIX', '#FFE600', 'center');
          const pillars = [
            { lbl: 'Beamline for Schools (BL4S)', val: s.bl4sRes.feasibilityScore / 100, col: '#38BDF8' },
            { lbl: 'SESAME Synchrotron Optics', val: Math.min(1, s.sesameRes.undulatorE1Kev / 12), col: '#FBBF24' },
            { lbl: 'DESY LUXE Strong-Field QED', val: Math.min(1, s.luxeRes.chiElectron / 1.5), col: '#FB7185' },
            { lbl: 'Fermilab DUNE Neutrinos', val: Math.min(1, Math.abs(s.duneRes.cpAsymmetryPct) / 40 + 0.35), col: '#34D399' },
            { lbl: 'WLCG Exascale Computing', val: Math.min(1, (200 - Math.abs(80 - s.wlcgRes.networkSaturationPct)) / 150), col: '#A855F7' },
          ];
          pillars.forEach((p, i) => {
            const yy = 68 + i * 44;
            ctx.fillStyle = '#E2E8F0';
            ctx.font = 'bold 10.5px monospace';
            ctx.textAlign = 'right';
            ctx.fillText(p.lbl, w * 0.44, yy + 13);
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(w * 0.46, yy, w * 0.44, 18);
            ctx.fillStyle = p.col;
            ctx.fillRect(w * 0.46, yy, w * 0.44 * Math.max(0.08, p.val), 18);
          });
        }

        // Bottom Telemetry Bar
        const stripTop = h - 42;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(14, stripTop, w - 28, 30);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(14, stripTop, w - 28, 30);
        ctx.fillStyle = '#00E5FF';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        const bot =
          s.tab === 'bl4s'
            ? `p = ${s.bl4sP.toFixed(1)} GeV/c · θ_MCS = ${s.bl4sRes.scatteringAngleMrad.toFixed(2)} mrad · Δx = ${s.bl4sRes.dipoleDeflectionCmAtDet.toFixed(1)} cm · Rate ≈ ${s.bl4sRes.estimatedTriggerHz} Hz`
            : s.tab === 'sesame'
            ? `E_c = ${s.sesameRes.criticalPhotonKev.toFixed(2)} keV · E₁ = ${s.sesameRes.undulatorE1Kev.toFixed(2)} keV · P_RF = ${s.sesameRes.radiatedPowerKw.toFixed(0)} kW · ${s.sesameRes.applicationDomain}`
            : s.tab === 'luxe'
            ? `I = ${s.luxeRes.intensityWcm2.toExponential(2)} W/cm² · ξ = ${s.luxeRes.xiNonlinearity.toFixed(2)} · χ_e = ${s.luxeRes.chiElectron.toFixed(3)} · Pairs ≈ ${s.luxeRes.pairYieldPerBunch.toExponential(1)}/bunch`
            : s.tab === 'dune'
            ? `P(ν_μ→ν_e) = ${(s.duneRes.probNuEAppearance * 100).toFixed(2)}% · P(ν̄_μ→ν̄_e) = ${(s.duneRes.probAntiNuEAppearance * 100).toFixed(2)}% · 5σ Time ≈ ${s.duneRes.yearsTo5SigmaCp.toFixed(1)} yr`
            : s.tab === 'wlcg'
            ? `Event Size = ${s.wlcgRes.eventSizeMb.toFixed(2)} MB · Write = ${s.wlcgRes.rawWriteGbps.toFixed(1)} Gbps · Storage = ${s.wlcgRes.annualStoragePb.toFixed(0)} PB/yr · Active Cores ≈ ${s.wlcgRes.activeCoreThousands}k`
            : `5 Global CERN Partner Labs & 5 Student Fellowships/Competitions Connected Live`;
        ctx.fillText(bot, 22, stripTop + 19);
      }

      if (!s.reduceMotion) raf = requestAnimationFrame(render);
    };
    render();
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, []);

  const eli5 = ELI5_BY_TAB[tab];
  const quizScore = QUIZ_QUESTIONS.filter((q) => quizAnswers[q.id] === q.correctIdx).length;

  return (
    <div className="w-full space-y-6">
      <div className="p-5 bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-display font-extrabold text-white">
                CERN Partner Organizations, Grid &amp; Student Competitions Hub
              </h2>
              <FidelityBadge type="ANALYTIC" />
            </div>
            <p className="text-xs font-mono text-text-secondary mt-1">
              Simulate Beamline for Schools (BL4S), SESAME, DESY LUXE QED, Fermilab DUNE, WLCG Computing &amp; qualify for CERN programs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="px-3 py-1.5 bg-canvas-sub hover:bg-cern-blue text-white font-mono text-xs font-bold border-2 border-black shadow-[2px_2px_0px_#000] cursor-pointer flex items-center gap-1.5"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-2 border-2 border-black font-mono text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-colors ${
                  active ? 'bg-cern-cyan text-black shadow-[3px_3px_0px_#000]' : 'bg-canvas-sub text-text-secondary hover:text-white'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <Eli5Card title={eli5.title} analogy={eli5.analogy} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Controls */}
        <div className="lg:col-span-4 p-4 bg-canvas-surface border-3 border-black shadow-[5px_5px_0px_#000] space-y-3 font-mono text-xs">
          {tab === 'bl4s' && (
            <>
              <div className="text-cern-cyan font-black uppercase">PS T9 Beamline Designer</div>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Beam Momentum (p)</span><strong className="text-[#FFE600]">{bl4sP.toFixed(1)} GeV/c</strong></div>
                <input type="range" min={1} max={15} step={0.5} value={bl4sP} onChange={(e) => setBl4sP(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Spectrometer Dipole B</span><strong className="text-cern-cyan">{bl4sFieldT.toFixed(1)} T</strong></div>
                <input type="range" min={0.1} max={1.8} step={0.1} value={bl4sFieldT} onChange={(e) => setBl4sFieldT(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Target Thickness</span><strong className="text-white">{bl4sThickMm} mm</strong></div>
                <input type="range" min={1} max={50} step={1} value={bl4sThickMm} onChange={(e) => setBl4sThickMm(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1">
                  <span className="text-[10px] text-text-muted">Species</span>
                  <select value={bl4sSpecies} onChange={(e) => setBl4sSpecies(e.target.value as Bl4sSpecies)} className="w-full p-2 bg-black text-white border border-zinc-700">
                    <option value="pion">π⁺ Pion</option>
                    <option value="proton">p⁺ Proton</option>
                    <option value="electron">e⁻ Electron</option>
                    <option value="muon">μ⁻ Muon</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-[10px] text-text-muted">Target Foil</span>
                  <select value={bl4sTarget} onChange={(e) => setBl4sTarget(e.target.value as Bl4sTargetMaterial)} className="w-full p-2 bg-black text-white border border-zinc-700">
                    <option value="carbon">Carbon</option>
                    <option value="aluminum">Aluminum</option>
                    <option value="copper">Copper</option>
                    <option value="tungsten">Tungsten</option>
                  </select>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-[10px] text-text-muted">Detector Apparatus</span>
                <select value={bl4sRig} onChange={(e) => setBl4sRig(e.target.value as Bl4sDetectorRig)} className="w-full p-2 bg-black text-white border border-zinc-700">
                  <option value="cherenkov-mwpc">Cherenkov Threshold + MWPC</option>
                  <option value="silicon-scint">Silicon Strip + Scintillator</option>
                  <option value="timepix3-pbglass">Timepix3 Pixel + PbGlass</option>
                </select>
              </label>
              <div className="p-3 bg-canvas-sub border border-black space-y-1">
                <div>Feasibility Score: <strong className="text-emerald-400">{bl4sRes.feasibilityScore}/100</strong></div>
                <div>Deflection: <strong className="text-cern-cyan">{bl4sRes.dipoleDeflectionCmAtDet.toFixed(1)} cm</strong></div>
                <div>MCS Angle: <strong className="text-[#FFE600]">{bl4sRes.scatteringAngleMrad.toFixed(2)} mrad</strong></div>
              </div>
            </>
          )}

          {tab === 'sesame' && (
            <>
              <div className="text-[#FFE600] font-black uppercase">SESAME Jordan (2.5 GeV)</div>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Ring Energy</span><strong className="text-cern-cyan">{sesE.toFixed(1)} GeV</strong></div>
                <input type="range" min={0.8} max={2.5} step={0.1} value={sesE} onChange={(e) => setSesE(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Beam Current</span><strong className="text-white">{sesI} mA</strong></div>
                <input type="range" min={50} max={400} step={10} value={sesI} onChange={(e) => setSesI(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Undulator K</span><strong className="text-[#FFE600]">{sesK.toFixed(2)}</strong></div>
                <input type="range" min={0.5} max={2.5} step={0.05} value={sesK} onChange={(e) => setSesK(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Period (λ_u)</span><strong className="text-emerald-400">{sesPer} mm</strong></div>
                <input type="range" min={15} max={45} step={1} value={sesPer} onChange={(e) => setSesPer(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <div className="p-3 bg-canvas-sub border border-black space-y-1">
                <div>X-Ray Peak E₁: <strong className="text-cern-cyan">{sesameRes.undulatorE1Kev.toFixed(2)} keV</strong></div>
                <div>Critical E_c: <strong className="text-[#FFE600]">{sesameRes.criticalPhotonKev.toFixed(2)} keV</strong></div>
                <div>RF Power: <strong className="text-emerald-400">{sesameRes.radiatedPowerKw.toFixed(0)} kW</strong></div>
              </div>
            </>
          )}

          {tab === 'luxe' && (
            <>
              <div className="text-rose-400 font-black uppercase">DESY LUXE Strong-Field QED</div>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>XFEL Electron Energy</span><strong className="text-cern-cyan">{luxeE.toFixed(1)} GeV</strong></div>
                <input type="range" min={5} max={17.5} step={0.5} value={luxeE} onChange={(e) => setLuxeE(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Laser Pulse Power</span><strong className="text-rose-400">{luxeTw} TW</strong></div>
                <input type="range" min={10} max={350} step={10} value={luxeTw} onChange={(e) => setLuxeTw(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Laser Focal Waist w₀</span><strong className="text-white">{luxeSpot.toFixed(1)} µm</strong></div>
                <input type="range" min={1.5} max={10} step={0.5} value={luxeSpot} onChange={(e) => setLuxeSpot(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <div className="p-3 bg-canvas-sub border border-black space-y-1">
                <div>Quantum χ_e: <strong className="text-[#FFE600]">{luxeRes.chiElectron.toFixed(3)}</strong></div>
                <div>Nonlinearity ξ: <strong className="text-cern-cyan">{luxeRes.xiNonlinearity.toFixed(2)}</strong></div>
                <div>Compton Edge: <strong className="text-emerald-400">{luxeRes.comptonEdgeGev.toFixed(2)} GeV</strong></div>
              </div>
            </>
          )}

          {tab === 'dune' && (
            <>
              <div className="text-emerald-400 font-black uppercase">Fermilab × CERN DUNE / ProtoDUNE</div>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>CP Phase (δ_CP)</span><strong className="text-[#FFE600]">{duneDelta}°</strong></div>
                <input type="range" min={-180} max={180} step={10} value={duneDelta} onChange={(e) => setDuneDelta(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>LBNF Beam Power</span><strong className="text-cern-cyan">{duneMw.toFixed(1)} MW</strong></div>
                <input type="range" min={0.8} max={2.4} step={0.1} value={duneMw} onChange={(e) => setDuneMw(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>LArTPC Drift Field</span><strong className="text-emerald-400">{duneField} V/cm</strong></div>
                <input type="range" min={100} max={500} step={25} value={duneField} onChange={(e) => setDuneField(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <button
                type="button"
                onClick={() => setDuneAnti((a) => !a)}
                className={`w-full py-2 border-2 border-black font-bold cursor-pointer ${duneAnti ? 'bg-rose-500 text-white' : 'bg-cyan-400 text-black'}`}
              >
                Horn Polarity: {duneAnti ? 'Antineutrino (ν̄_μ)' : 'Neutrino (ν_μ)'}
              </button>
              <div className="p-3 bg-canvas-sub border border-black space-y-1">
                <div>CP Asymmetry: <strong className="text-[#FFE600]">{duneRes.cpAsymmetryPct.toFixed(1)}%</strong></div>
                <div>Drift Speed: <strong className="text-emerald-400">{duneRes.driftSpeedMmUs.toFixed(2)} mm/µs</strong></div>
                <div>5σ Exposure: <strong className="text-cern-cyan">{duneRes.yearsTo5SigmaCp.toFixed(1)} yr</strong></div>
              </div>
            </>
          )}

          {tab === 'wlcg' && (
            <>
              <div className="text-cern-cyan font-black uppercase">WLCG Global Grid (170+ Sites)</div>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>HL-LHC Pileup ⟨μ⟩</span><strong className="text-[#FFE600]">{wlcgMu}</strong></div>
                <input type="range" min={40} max={200} step={5} value={wlcgMu} onChange={(e) => setWlcgMu(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>HLT Output Rate</span><strong className="text-cern-cyan">{wlcgHlt.toFixed(1)} kHz</strong></div>
                <input type="range" min={1} max={10} step={0.5} value={wlcgHlt} onChange={(e) => setWlcgHlt(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>LHCONE Fiber Cap</span><strong className="text-white">{wlcgBw} Gbps</strong></div>
                <input type="range" min={100} max={800} step={50} value={wlcgBw} onChange={(e) => setWlcgBw(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>XRootD Cache Hit</span><strong className="text-emerald-400">{wlcgCache}%</strong></div>
                <input type="range" min={40} max={98} step={2} value={wlcgCache} onChange={(e) => setWlcgCache(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <div className="p-3 bg-canvas-sub border border-black space-y-1">
                <div>Annual Archive: <strong className="text-[#FFE600]">{wlcgRes.annualStoragePb.toFixed(0)} PB/yr</strong></div>
                <div>Link Load: <strong className="text-cern-cyan">{wlcgRes.networkSaturationPct.toFixed(1)}%</strong></div>
                <div>Tier-0 Buffer Fill: <strong className="text-white">{wlcgRes.tier0BufferHours.toFixed(0)} hrs</strong></div>
              </div>
            </>
          )}

          {tab === 'competitions' && (
            <div className="space-y-3">
              <div className="text-[#FFE600] font-black uppercase">Live CERN Program Qualifier ({quizScore}/3)</div>
              {QUIZ_QUESTIONS.map((q) => {
                const picked = quizAnswers[q.id];
                return (
                  <div key={q.id} className="p-2.5 bg-canvas-sub border border-black space-y-1.5">
                    <div className="text-[10px] text-cern-cyan font-bold">{q.program}</div>
                    <p className="text-[11px] font-sans text-white leading-snug">{q.prompt}</p>
                    <div className="grid grid-cols-1 gap-1">
                      {q.options.map((opt, idx) => {
                        const isSel = picked === idx;
                        const ok = isSel && idx === q.correctIdx;
                        const bad = isSel && idx !== q.correctIdx;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: idx }))}
                            className={`p-1.5 text-left text-[10px] border border-black cursor-pointer ${
                              ok ? 'bg-emerald-500 text-black font-bold' : bad ? 'bg-rose-500 text-white' : 'bg-black/60 text-text-secondary hover:text-white'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {picked !== undefined && (
                      <p className="text-[10px] font-sans text-amber-200 pt-0.5">{q.explanation}</p>
                    )}
                  </div>
                );
              })}
              <Link
                href="/portfolio"
                className="w-full py-2 bg-[#FFE600] text-black font-black uppercase border-2 border-black flex items-center justify-center gap-1.5"
              >
                <span>Open Hiring &amp; Resume Dossier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          <div className="p-2.5 bg-black border border-zinc-800 overflow-x-auto">
            <MathFormula tex={eli5.formula} />
          </div>
        </div>

        {/* Right Canvas */}
        <div className="lg:col-span-8 p-4 bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] space-y-4">
          <canvas ref={canvasRef} className="w-full h-[360px] border-2 border-black bg-[#03060D] block" />

          {/* CERN Partner Programs Directory Cards */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-[#FFE600] uppercase flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Official CERN Programs &amp; Global Competitions
              </span>
              <span className="text-text-muted">Verified external portals</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {CERN_PROGRAMS.map((prog) => (
                <div key={prog.id} className="p-3 bg-canvas-sub border border-black space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-xs text-white">{prog.name}</span>
                    <a
                      href={prog.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] font-mono text-cern-cyan hover:underline flex items-center gap-1 shrink-0"
                    >
                      <span>Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="text-[10px] font-mono text-amber-300">
                    {prog.organizer} · {prog.cadence}
                  </div>
                  <p className="text-[11px] font-sans text-text-secondary leading-snug">
                    {prog.keyBenefit}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
