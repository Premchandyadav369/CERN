'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  calculateBindingEnergyAndNucleosynthesis,
  calculateDoubleSlitInterference,
  calculateIsotopeDecayPet,
  calculateLaserCoolingBec,
  calculateNuclearReactorFusion,
  calculateQubitBlochState,
  type IsotopeId,
  type QuantumGateId,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawAxisChartFrame,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  drawShadedSphere,
  drawVectorArrow,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  Atom,
  BookOpen,
  Cpu,
  Flame,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Snowflake,
  Sparkles,
  Waves,
  type LucideIcon,
} from 'lucide-react';

export type QuantumNuclearSubTab =
  | 'double-slit'
  | 'qubit-bloch'
  | 'fission-fusion'
  | 'binding-stellar'
  | 'laser-bec'
  | 'isotopes-pet';

const Q_TABS: { id: QuantumNuclearSubTab; label: string; icon: LucideIcon }[] = [
  { id: 'double-slit', label: 'Double-Slit & Quantum Eraser', icon: Waves },
  { id: 'qubit-bloch', label: 'Qubit Bloch Sphere (QTI)', icon: Cpu },
  { id: 'fission-fusion', label: 'Fission & ITER Fusion Ignition', icon: Flame },
  { id: 'binding-stellar', label: 'Binding Energy & Stellar Fusion', icon: Sparkles },
  { id: 'laser-bec', label: 'Laser Cooling & BEC Wave', icon: Snowflake },
  { id: 'isotopes-pet', label: 'C-14 Dating & Medical PET', icon: Radio },
];

export const QuantumNuclearLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [subTab, setSubTabState] = useState<QuantumNuclearSubTab>('double-slit');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sub = new URLSearchParams(window.location.search).get('sub') as QuantumNuclearSubTab | null;
    if (sub && Q_TABS.some((t) => t.id === sub)) {
      setSubTabState(sub);
    }
  }, []);

  const setSubTab = (id: QuantumNuclearSubTab) => {
    setSubTabState(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('module', 'quantum-nuclear');
      url.searchParams.set('sub', id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  // States
  const [wavelengthNm, setWavelengthNm] = useState<number>(530);
  const [slitSepUm, setSlitSepUm] = useState<number>(110);
  const [whichWayPct, setWhichWayPct] = useState<number>(0);
  const [eraserOn, setEraserOn] = useState<boolean>(false);

  const [gates, setGates] = useState<QuantumGateId[]>(['H']);
  const [t1Us, setT1Us] = useState<number>(90);
  const [t2Us, setT2Us] = useState<number>(65);
  const [circuitUs, setCircuitUs] = useState<number>(12);

  const [nucMode, setNucMode] = useState<'fission' | 'fusion'>('fusion');
  const [rodPct, setRodPct] = useState<number>(16);
  const [plasmaT, setPlasmaT] = useState<number>(18);
  const [densityE20, setDensityE20] = useState<number>(2.4);
  const [tauS, setTauS] = useState<number>(2.6);

  const [atomCountK, setAtomCountK] = useState<number>(400);
  const [trapHz, setTrapHz] = useState<number>(180);
  const [evapNk, setEvapNk] = useState<number>(110);

  const [isotopeId, setIsotopeId] = useState<IsotopeId>('c14');
  const [halfLives, setHalfLives] = useState<number>(1.5);
  const [petRadiusMm, setPetRadiusMm] = useState<number>(340);

  const [bindingMassA, setBindingMassA] = useState<number>(56);
  const [bindingRodPct, setBindingRodPct] = useState<number>(8);
  const [stellarCoreTempMk, setStellarCoreTempMk] = useState<number>(15);

  const binding = useMemo(
    () => calculateBindingEnergyAndNucleosynthesis(bindingMassA, bindingRodPct, stellarCoreTempMk),
    [bindingMassA, bindingRodPct, stellarCoreTempMk]
  );

  const slit = useMemo(
    () => calculateDoubleSlitInterference(wavelengthNm, slitSepUm, 20, whichWayPct / 100, eraserOn),
    [wavelengthNm, slitSepUm, whichWayPct, eraserOn]
  );
  const bloch = useMemo(
    () => calculateQubitBlochState(gates, t1Us, t2Us, circuitUs),
    [gates, t1Us, t2Us, circuitUs]
  );
  const nuc = useMemo(
    () => calculateNuclearReactorFusion(nucMode, rodPct, plasmaT, densityE20, tauS),
    [nucMode, rodPct, plasmaT, densityE20, tauS]
  );
  const bec = useMemo(
    () => calculateLaserCoolingBec(atomCountK, trapHz, evapNk, 0.5),
    [atomCountK, trapHz, evapNk]
  );
  const pet = useMemo(
    () => calculateIsotopeDecayPet(isotopeId, halfLives, petRadiusMm),
    [isotopeId, halfLives, petRadiusMm]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);
  const [petSpot, setPetSpot] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  const handleQuantumCanvasClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 650;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 340;
    if (subTab === 'double-slit') {
      const distNorm = Math.min(1, Math.abs(y - 160) / 110);
      setSlitSepUm(Math.round(40 + distNorm * 180));
    } else if (subTab === 'isotopes-pet') {
      const petCx = 650 * 0.72, cy = 340 * 0.47;
      setPetSpot({
        dx: Math.max(-42, Math.min(42, x - petCx)),
        dy: Math.max(-42, Math.min(42, y - cy)),
      });
    }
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

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;
      if (isPlaying && !reduceMotion) {
        raf = requestAnimationFrame(render);
      }
      if (!visible) return;
      if (isPlaying && !reduceMotion) {
        phaseRef.current += 2.2 * dt;
      }

      const vp = setupHiDpiCanvas(canvas, 650, 340);
      if (!vp) return;
      const { ctx, width: w, height: h } = vp;
      const t = phaseRef.current;

      drawCernGridBackdrop(ctx, w, h, {
        accentColor: 'rgba(0, 229, 255, 0.06)',
        bgInner: '#081529',
        bgOuter: '#03060D',
        gridStep: 28,
        showScanlines: true,
      });

      const cy = h * 0.47;

      if (subTab === 'double-slit') {
        const srcX = 48, barrierX = w * 0.34, screenX = w * 0.68;
        // Coherent wavefront rings emitted from single-photon source
        drawAdditiveGlowDot(ctx, srcX, cy, 12, '0, 229, 255', 0.9);
        for (let wave = 0; wave < 4; wave++) {
          const wr = 18 + ((t * 48 + wave * 34) % (barrierX - srcX - 8));
          ctx.strokeStyle = `rgba(0, 229, 255, ${Math.max(0.08, 1 - wr / (barrierX - srcX))})`;
          ctx.beginPath();
          ctx.arc(srcX, cy, wr, -0.7, 0.7);
          ctx.stroke();
        }
        // Barrier with two slits (separation scales visibly with slitSepUm!)
        const slitHalfGap = Math.max(10, Math.min(54, 8 + (slitSepUm / 80) * 44));
        const slitTopY = cy - slitHalfGap;
        const slitBotY = cy + slitHalfGap;
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(barrierX - 4, 38, 8, Math.max(0, slitTopY - 7 - 38));
        ctx.fillRect(barrierX - 4, slitTopY + 7, 8, Math.max(0, slitBotY - slitTopY - 14));
        ctx.fillRect(barrierX - 4, slitBotY + 7, 8, Math.max(0, h - 62 - (slitBotY + 7)));

        // Which-way glowing detector badge beside upper slit
        if (whichWayPct > 5) {
          drawAdditiveGlowDot(ctx, barrierX + 12, slitTopY, 11, eraserOn ? '0, 255, 102' : '255, 0, 85', 0.9);
          drawCanvasTag(ctx, barrierX, 24, eraserOn ? 'ERASER ON' : 'WHICH-WAY ACTIVE', eraserOn ? '#00FF66' : '#FF0055', 'center');
        }

        // Interfering Huygens wavefronts scaled in spacing & color by wavelengthNm!
        const waveStepPx = Math.max(14, Math.min(48, (wavelengthNm / 550) * 28));
        const waveRgb = wavelengthNm < 490 ? '56, 189, 248' : wavelengthNm < 565 ? '0, 255, 102' : wavelengthNm < 600 ? '251, 191, 36' : '255, 65, 85';
        const waveAlpha = whichWayPct > 65 && !eraserOn ? 0.14 : 0.38;
        for (let wave = 0; wave < 6; wave++) {
          const wr = 14 + ((t * 44 + wave * waveStepPx) % (screenX - barrierX - 10));
          ctx.strokeStyle = `rgba(${waveRgb}, ${waveAlpha * Math.max(0.15, 1 - wr / (screenX - barrierX))})`;
          ctx.beginPath();
          ctx.arc(barrierX + 4, slitTopY, wr, -0.75, 0.75);
          ctx.stroke();
          ctx.strokeStyle = `rgba(${waveRgb}, ${waveAlpha * Math.max(0.15, 1 - wr / (screenX - barrierX))})`;
          ctx.beginPath();
          ctx.arc(barrierX + 4, slitBotY, wr, -0.75, 0.75);
          ctx.stroke();
        }

        // Detector screen density heatmap strip + Phosphor interference curve
        for (let k = 0; k < 30; k++) {
          const idx = Math.floor((k / 29) * (slit.intensityCurve.length - 1));
          const val = slit.intensityCurve[idx];
          const yy = 46 + (k / 29) * (h - 108);
          ctx.fillStyle = `rgba(${slit.fringeVisibility > 0.5 ? '0, 229, 255' : '255, 176, 32'}, ${0.1 + val * 0.8})`;
          ctx.fillRect(screenX - 5, yy - 2, 10, 5);
        }
        const pts = slit.intensityCurve.map((val, idx) => {
          const yy = 46 + (idx / 60) * (h - 108);
          return { x: screenX + val * (w - screenX - 30), y: yy };
        });
        drawPhosphorCurve(ctx, pts, slit.fringeVisibility > 0.5 ? '#00E5FF' : '#FFB020', 2.4);
        ctx.strokeStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(screenX, 42);
        ctx.lineTo(screenX, h - 62);
        ctx.stroke();

        // Streaming single-photon probability hits on screen
        for (let p = 0; p < 18; p++) {
          const idx = Math.floor(((p * 17 + Math.floor(t * 6)) % 60));
          const val = slit.intensityCurve[idx];
          if (val > 0.25) {
            const yy = 46 + (idx / 60) * (h - 108);
            drawAdditiveGlowDot(ctx, screenX, yy, 5.5, '0, 229, 255', val);
          }
        }
      } else if (subTab === 'qubit-bloch') {
        const cx = w * 0.34, radius = 84;
        // 3D volumetric sphere shading + meridians
        const sphereGrad = ctx.createRadialGradient(cx - 24, cy - 24, 10, cx, cy, radius);
        sphereGrad.addColorStop(0, bloch.isEntangled ? 'rgba(192, 132, 252, 0.28)' : 'rgba(0, 229, 255, 0.24)');
        sphereGrad.addColorStop(1, 'rgba(2, 6, 14, 0.15)');
        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = bloch.isEntangled ? 'rgba(192, 132, 252, 0.55)' : 'rgba(148, 163, 184, 0.4)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius, radius * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius * 0.35, radius, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Bloch Axes |0> (top), |1> (bottom), |+>
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
        ctx.beginPath();
        ctx.moveTo(cx, cy - radius - 10);
        ctx.lineTo(cx, cy + radius + 10);
        ctx.moveTo(cx - radius - 10, cy);
        ctx.lineTo(cx + radius + 10, cy);
        ctx.stroke();
        drawCanvasTag(ctx, cx, cy - radius - 16, '|0⟩', '#00E5FF', 'center');
        drawCanvasTag(ctx, cx, cy + radius + 16, '|1⟩', '#FF0055', 'center');

        // Isometric 3D projection of Reduced Bloch vector (collapses toward r=0 when Bell-entangled!)
        const projX = cx + bloch.ry * radius * 0.85 - bloch.rx * radius * 0.45;
        const projY = cy - bloch.rz * radius + bloch.rx * radius * 0.28;
        const vecColor = bloch.isEntangled ? '#C084FC' : '#FFE600';
        drawVectorArrow(ctx, cx, cy, projX, projY, vecColor, 3.0, 8);
        drawAdditiveGlowDot(ctx, projX, projY, 15, bloch.isEntangled ? '192, 132, 252' : '255, 230, 0', 0.85);
        drawShadedSphere(ctx, projX, projY, 6, bloch.isEntangled ? '#C084FC' : '#FFE600');
        if (bloch.isEntangled) {
          drawCanvasTag(ctx, cx, 24, bloch.bellStateLabel, '#C084FC', 'center');
        }

        // Top-Right 2-Qubit Quantum Circuit Diagram (q0 & q1 wires + CNOT symbol)
        const bx = w * 0.61, bw = w - bx - 22;
        const q0Y = 44, q1Y = 74;
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(bx, q0Y); ctx.lineTo(bx + bw, q0Y);
        ctx.moveTo(bx, q1Y); ctx.lineTo(bx + bw, q1Y);
        ctx.stroke();
        drawCanvasTag(ctx, bx - 6, q0Y + 3, 'q₀', '#00E5FF', 'right');
        drawCanvasTag(ctx, bx - 6, q1Y + 3, 'q₁', '#C084FC', 'right');
        const visGates = gates.slice(-6);
        visGates.forEach((g, idx) => {
          const gx = bx + 20 + idx * Math.min(34, (bw - 32) / Math.max(1, visGates.length));
          if (g === 'CNOT') {
            ctx.strokeStyle = '#C084FC';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(gx, q0Y); ctx.lineTo(gx, q1Y);
            ctx.stroke();
            ctx.fillStyle = '#00E5FF';
            ctx.beginPath(); ctx.arc(gx, q0Y, 4.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#C084FC';
            ctx.beginPath(); ctx.arc(gx, q1Y, 7, 0, Math.PI * 2); ctx.stroke();
          } else {
            ctx.fillStyle = '#0F172A';
            ctx.strokeStyle = '#00E5FF';
            ctx.fillRect(gx - 9, q0Y - 9, 18, 18);
            ctx.strokeRect(gx - 9, q0Y - 9, 18, 18);
            drawCanvasTag(ctx, gx, q0Y + 3, g, '#FFE600', 'center');
          }
        });

        // 2-Qubit Joint Measurement Probabilities (|00>, |01>, |10>, |11>)
        const jointBars = [
          { lbl: '|00⟩', val: bloch.prob00Pct, col: '#00E5FF' },
          { lbl: '|01⟩', val: bloch.prob01Pct, col: '#38BDF8' },
          { lbl: '|10⟩', val: bloch.prob10Pct, col: '#FF0055' },
          { lbl: '|11⟩', val: bloch.prob11Pct, col: '#C084FC' },
        ];
        jointBars.forEach((jb, i) => {
          const by = 114 + i * 36;
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(bx, by, bw, 16);
          ctx.fillStyle = jb.col;
          ctx.fillRect(bx, by, (jb.val / 100) * bw, 16);
          drawCanvasTag(ctx, bx, by - 4, `${jb.lbl} = ${jb.val.toFixed(1)}%`, jb.col, 'left');
        });
      } else if (subTab === 'fission-fusion') {
        const cx = w * 0.5;
        if (nucMode === 'fission') {
          // Uranium Core Grid + Sliding Boron Control Rods
          const rodDrop = (rodPct / 100) * 120;
          for (let col = -2; col <= 2; col++) {
            const x = cx + col * 48;
            ctx.fillStyle = '#0284C7';
            ctx.fillRect(x - 8, cy - 75, 16, 150);
            if (col !== 0) {
              ctx.fillStyle = '#0F172A';
              ctx.strokeStyle = '#94A3B8';
              ctx.fillRect(x + 14, cy - 95 + rodDrop * 0.7, 10, 120);
              ctx.strokeRect(x + 14, cy - 95 + rodDrop * 0.7, 10, 120);
            }
          }
          const nCount = Math.min(32, Math.round(6 + (nuc.thermalPowerMw / 4000) * 26));
          for (let n = 0; n < nCount; n++) {
            const nx = cx + Math.sin(t * 2.5 + n * 1.9) * 115;
            const ny = cy + Math.cos(t * 3.1 + n * 2.7) * 62;
            drawAdditiveGlowDot(ctx, nx, ny, 7, nuc.keff > 1.005 ? '239, 68, 68' : '0, 229, 255', 0.9);
          }
          drawCanvasTag(ctx, cx, 26, `PWR CORE k_eff = ${nuc.keff.toFixed(3)} · ${nuc.regime}`, nuc.keff > 1.005 ? '#EF4444' : '#00FF66', 'center');
        } else {
          // ITER Tokamak Torus Cross-section + Nb3Sn TF Coils + Nested Flux Surfaces + Helical D-T Burn
          for (let coil = 0; coil < 6; coil++) {
            const angC = (coil / 6) * Math.PI * 2;
            const cRx = cx + Math.cos(angC) * 145;
            const cRy = cy + Math.sin(angC) * 76;
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(cRx, cRy, 10, 0, Math.PI * 2);
            ctx.stroke();
          }
          [148, 118, 86].forEach((rxRing, idxRing) => {
            ctx.strokeStyle = nuc.ignitionAchieved ? `rgba(192, 132, 252, ${0.45 + idxRing * 0.15})` : 'rgba(56, 189, 248, 0.45)';
            ctx.lineWidth = idxRing === 0 ? 2.4 : 1.3;
            ctx.beginPath();
            ctx.ellipse(cx, cy, rxRing, rxRing * 0.52, 0, 0, Math.PI * 2);
            ctx.stroke();
          });
          const qGlow = Math.min(0.75, 0.15 + Math.log10(Math.max(1, nuc.fusionGainQ + 1)) * 0.32);
          drawAdditiveGlowDot(
            ctx,
            cx,
            cy,
            68 + Math.min(34, plasmaT * 1.1),
            nuc.ignitionAchieved ? '192, 132, 252' : '56, 189, 248',
            qGlow
          );
          const pCount = Math.max(10, Math.min(54, Math.round(10 + densityE20 * 24)));
          const pSpeed = 1.0 + Math.sqrt(Math.max(1, plasmaT)) * 0.65;
          for (let p = 0; p < pCount; p++) {
            const ang = t * pSpeed + (p * Math.PI * 2) / pCount;
            const orbitScale = 0.62 + (p % 4) * 0.11;
            const px = cx + Math.cos(ang) * 115 * orbitScale;
            const py = cy + Math.sin(ang) * 58 * orbitScale;
            drawAdditiveGlowDot(ctx, px, py, Math.min(12, 5 + tauS * 1.2), nuc.ignitionAchieved ? '255, 230, 0' : '0, 229, 255', 0.92);
          }
          drawCanvasTag(
            ctx,
            cx,
            26,
            `ITER D-T LAWSON GAIN Q = ${nuc.fusionGainQ.toFixed(1)} · nTτ = ${nuc.tripleProductE20.toFixed(1)}×10²⁰`,
            nuc.ignitionAchieved ? '#00FF66' : '#FBBF24',
            'center'
          );
        }
      } else if (subTab === 'laser-bec') {
        const cx = w * 0.36;
        // 6-Beam Counter-Propagating MOT Optical Molasses + Vacuum Chamber + Collimator Lenses
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(cx - 108, cy - 86, 216, 172);
        drawPhosphorCurve(ctx, [{ x: 24, y: cy }, { x: cx + 126, y: cy }], '#FF0055', 2.0, 0.65);
        drawPhosphorCurve(ctx, [{ x: cx, y: 26 }, { x: cx, y: h - 58 }], '#FF0055', 2.0, 0.65);
        drawPhosphorCurve(ctx, [{ x: cx - 78, y: cy - 72 }, { x: cx + 78, y: cy + 72 }], '#FF0055', 1.4, 0.45);
        drawPhosphorCurve(ctx, [{ x: cx - 78, y: cy + 72 }, { x: cx + 78, y: cy - 72 }], '#FF0055', 1.4, 0.45);

        const spread = bec.isCondensed ? 12 : 62 * Math.min(1.15, evapNk / 240);
        const atomDrawCount = Math.max(12, Math.min(54, Math.round(10 + atomCountK * 0.35)));
        if (bec.isCondensed) {
          drawAdditiveGlowDot(ctx, cx, cy, 34, '0, 229, 255', 0.65);
        }
        for (let a = 0; a < atomDrawCount; a++) {
          const jitter = bec.isCondensed ? Math.sin(t * 2 + a) * 5 : Math.sin(t * 7 + a * 1.9) * spread;
          const ax = cx + jitter * 1.25;
          const ay = cy + Math.cos(t * (bec.isCondensed ? 2 : 6) + a * 1.4) * (spread * 0.72);
          drawAdditiveGlowDot(ctx, ax, ay, bec.isCondensed ? 12 : 6, bec.isCondensed ? '0, 229, 255' : '251, 146, 60', 0.85);
        }
        drawCanvasTag(
          ctx,
          cx,
          24,
          bec.isCondensed ? `BEC CONDENSATE (${bec.condensateFractionPct.toFixed(0)}%)` : `OPTICAL MOLASSES (${evapNk} nK)`,
          bec.isCondensed ? '#00E5FF' : '#FBBF24',
          'center'
        );

        // Right Calibrated Condensate Fraction N₀/N = 1 - (T/T_c)^3 Curve
        const ax = w * 0.62, ay = 48, aw = w * 0.34, ah = h - 118;
        drawAxisChartFrame(
          ctx,
          ax,
          ay,
          aw,
          ah,
          [{ frac: 0, label: '0' }, { frac: 0.5, label: 'T_c' }, { frac: 1, label: '2T_c' }],
          [{ frac: 0, label: '0%' }, { frac: 0.5, label: '50%' }, { frac: 1, label: '100%' }],
          'Temperature T / T_c',
          'N₀/N'
        );
        const becPts = Array.from({ length: 36 }, (_, i) => {
          const tr = (i / 35) * 2.0;
          const frac = tr >= 1 ? 0 : 1 - Math.pow(tr, 3);
          return { x: ax + (tr / 2.0) * aw, y: ay + ah - frac * ah };
        });
        drawPhosphorCurve(ctx, becPts, '#00E5FF', 2.2, 0.95);
        const tRatio = Math.min(2.0, evapNk / Math.max(1, bec.criticalTempNk));
        drawShadedSphere(ctx, ax + (tRatio / 2.0) * aw, ay + ah - (bec.condensateFractionPct / 100) * ah, 4.5, '#FFE600');
      } else if (subTab === 'isotopes-pet') {
        // Left: Atomic Grid Decay Fraction with Shaded Nuclei + Right: Segmented PET Crystal Ring
        const cols = 8, rows = 5;
        const startX = 36, startY = 58;
        const total = cols * rows;
        const aliveTarget = Math.round((pet.remainingPct / 100) * total);
        for (let i = 0; i < total; i++) {
          const gx = startX + (i % cols) * 28;
          const gy = startY + Math.floor(i / cols) * 32;
          const alive = ((i * 17) % total) < aliveTarget;
          if (alive) {
            drawAdditiveGlowDot(ctx, gx, gy, 10, '0, 229, 255', 0.45);
            drawShadedSphere(ctx, gx, gy, 6.5, '#00E5FF', '#CFFAFE', '#00E5FF');
          } else {
            ctx.fillStyle = '#0F172A';
            ctx.strokeStyle = '#334155';
            ctx.beginPath();
            ctx.arc(gx, gy, 6.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        drawCanvasTag(ctx, startX, 34, `N(t)/N₀ = ${pet.remainingPct.toFixed(1)}% REMAINING`, '#00E5FF', 'left');

        const petX = w * 0.72;
        const petRingR = Math.max(46, Math.min(100, 38 + (petRadiusMm / 520) * 58));
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          ctx.save();
          ctx.translate(petX + Math.cos(a) * petRingR, cy + Math.sin(a) * petRingR);
          ctx.rotate(a);
          ctx.fillStyle = i % 2 === 0 ? '#0F2A44' : '#0A1E32';
          ctx.strokeStyle = '#00FF66';
          ctx.fillRect(-5, -4, 10, 8);
          ctx.strokeRect(-5, -4, 10, 8);
          ctx.restore();
        }
        const vx = petX + petSpot.dx * (w / 650);
        const vy = cy + petSpot.dy * (h / 340);
        const lorAng = t * 0.7;
        const ux = Math.cos(lorAng), uy = Math.sin(lorAng);
        const xA = vx + ux * (petRingR - 6), yA = vy + uy * (petRingR - 6);
        const xB = vx - ux * (petRingR - 6), yB = vy - uy * (petRingR - 6);
        drawPhosphorCurve(ctx, [{ x: xA, y: yA }, { x: xB, y: yB }], '#FFE600', 1.8);
        drawAdditiveGlowDot(ctx, xA, yA, 9, '255, 230, 0', 0.9);
        drawAdditiveGlowDot(ctx, xB, yB, 9, '255, 230, 0', 0.9);
        drawAdditiveGlowDot(ctx, vx, vy, 12, '255, 0, 85', 0.95);
        drawCanvasTag(ctx, petX, 34, 'PET 511 keV LOR · CLICK RING TO MOVE', '#FFE600', 'center');
      } else if (subTab === 'binding-stellar') {
        const ax = 48, ay = 48, aw = w * 0.56, ah = h - 118;
        drawAxisChartFrame(
          ctx,
          ax,
          ay,
          aw,
          ah,
          [
            { frac: 0, label: '2' },
            { frac: 0.23, label: '56 (Fe)' },
            { frac: 0.5, label: '120' },
            { frac: 1, label: '238 (U)' },
          ],
          [
            { frac: 0, label: '0' },
            { frac: 0.5, label: '4.7' },
            { frac: 1, label: '9.5' },
          ],
          'Mass Number A (Nucleons)',
          'B/A (MeV)'
        );
        drawCanvasTag(ctx, ax + aw * 0.5, 26, 'BINDING ENERGY B/A (MeV) · FUSION vs CONTROLLED FISSION', '#00E5FF', 'center');

        // Shaded Fusion Gain Region (A < 56)
        const feX = ax + ((56 - 2) / 236) * aw;
        ctx.fillStyle = 'rgba(0, 229, 255, 0.08)';
        ctx.fillRect(ax, ay, feX - ax, ah);
        ctx.strokeStyle = 'rgba(255, 230, 0, 0.6)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(feX, ay);
        ctx.lineTo(feX, ay + ah);
        ctx.stroke();
        ctx.setLineDash([]);
        drawCanvasTag(ctx, (ax + feX) * 0.5, ay + ah - 18, 'FUSION', '#00E5FF', 'center');
        drawCanvasTag(ctx, feX + 8, ay + ah - 18, '⁵⁶Fe PEAK (8.79 MeV)', '#FFE600', 'left');
        drawCanvasTag(ctx, ax + aw - 8, ay + ah - 18, 'FISSION →', '#00FF66', 'right');

        const curvePts = binding.curvePoints.map((pt) => ({
          x: ax + ((pt.massA - 2) / 236) * aw,
          y: ay + ah - (pt.bindingMeVPerNucleon / 9.5) * ah,
        }));
        drawPhosphorCurve(ctx, curvePts, '#00E5FF', 2.5, 0.95);

        const selX = ax + ((binding.massNumberA - 2) / 236) * aw;
        const selY = ay + ah - (binding.bindingMeVPerNucleon / 9.5) * ah;
        drawAdditiveGlowDot(ctx, selX, selY, 13, '0, 255, 102', 0.95);
        drawShadedSphere(ctx, selX, selY, 5.2, '#00FF66');
        drawCanvasTag(
          ctx,
          Math.max(ax + 24, Math.min(ax + aw - 28, selX)),
          selY < ay + 40 ? selY + 20 : selY - 14,
          `${binding.nuclideLabel} (${binding.bindingMeVPerNucleon.toFixed(2)})`,
          '#00FF66',
          'center'
        );

        const rx = w * 0.81, ry = cy - 6;
        if (binding.massNumberA <= 62) {
          const coreR = 24 + Math.min(26, stellarCoreTempMk * 0.72);
          drawAdditiveGlowDot(ctx, rx, ry, coreR * 1.9, '251, 191, 36', 0.72);
          drawShadedSphere(ctx, rx, ry, coreR * 0.72, '#FBBF24', '#FEF08A', '#F97316');
          drawCanvasTag(ctx, rx, ry + coreR + 14, `STELLAR T=${stellarCoreTempMk} MK`, '#FFE600', 'center');
        } else {
          ctx.fillStyle = 'rgba(8, 20, 38, 0.85)';
          ctx.fillRect(rx - 44, ry - 48, 88, 96);
          ctx.strokeStyle = binding.reactorState === 'AUTOMATIC SCRAM TRIP' ? '#FF0055' : '#00FF66';
          ctx.lineWidth = 2;
          ctx.strokeRect(rx - 44, ry - 48, 88, 96);
          const rodDrop = (bindingRodPct / 100) * 74;
          for (let rIdx = -1; rIdx <= 1; rIdx++) {
            ctx.fillStyle = '#94A3B8';
            ctx.fillRect(rx + rIdx * 24 - 4, ry - 48, 8, 14 + rodDrop);
          }
          drawCanvasTag(ctx, rx, ry + 64, `k_eff = ${binding.reactorKeff.toFixed(3)}`, '#00FF66', 'center');
        }
      }

      const stripTop = h - 46;
      ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
      ctx.fillRect(14, stripTop, w - 28, 32);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
      ctx.strokeRect(14, stripTop, w - 28, 32);
      ctx.fillStyle = '#00FF66';
      ctx.font = '600 9.5px monospace';
      ctx.textAlign = 'left';
      const botTxt =
        subTab === 'double-slit'
          ? `VISIBILITY V=${slit.fringeVisibility.toFixed(2)} · WHICH-WAY D=${slit.whichWayDistinguishability.toFixed(2)} · V²+D²=${slit.complementaritySumSq.toFixed(2)} (${slit.regime})`
          : subTab === 'qubit-bloch'
          ? `BLOCH (x=${bloch.rx.toFixed(2)}, y=${bloch.ry.toFixed(2)}, z=${bloch.rz.toFixed(2)}) · FIDELITY=${bloch.fidelityPct.toFixed(1)}% · PURITY=${bloch.purity.toFixed(2)}`
          : subTab === 'fission-fusion'
          ? `${nucMode.toUpperCase()} POWER = ${Math.round(nuc.thermalPowerMw)} MW · STATUS: ${nuc.regime}`
          : subTab === 'binding-stellar'
          ? `${binding.nuclideLabel} (Z=${binding.atomicNumberZ}) · B/A=${binding.bindingMeVPerNucleon.toFixed(3)} MeV · ${binding.processRegion} · k_eff=${binding.reactorKeff.toFixed(3)}`
          : subTab === 'laser-bec'
          ? `T_c = ${Math.round(bec.criticalTempNk)} nK · λ_dB = ${bec.deBroglieUm.toFixed(2)} μm · BEC FRACTION = ${bec.condensateFractionPct.toFixed(1)}%`
          : `${pet.label} · t_1/2 = ${pet.halfLifeDisplay} · AGE = ${pet.radiocarbonAgeYears.toLocaleString()} yr · PET LOR = ${pet.petLorResolutionMm.toFixed(1)} mm`;
      ctx.fillText(botTxt, 22, stripTop + 20);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [subTab, isPlaying, reduceMotion, slit, whichWayPct, eraserOn, bloch, gates, nucMode, rodPct, nuc, bec, evapNk, atomCountK, densityE20, plasmaT, wavelengthNm, slitSepUm, tauS, pet, petSpot, petRadiusMm, binding, bindingRodPct, stellarCoreTempMk]);

  return (
    <div className="space-y-5">
      <Eli5Card
        betContextId="quantum-nuclear"
        title="ELI5: Quantum Dualities, Qubits, Fusion Ignition, Nanokelvin Matter Waves & PET Scans"
        analogy="At CERN and in quantum optics labs, tiny particles behave like musical ripples until we peek at their path! We can lock hydrogen isotopes into a 150-million-kelvin Tokamak fusion plasma, freeze rubidium atoms to nanokelvins into one giant quantum BEC wave, or trace medical PET annihilations."
        keyPoints={[
          'Complementarity V² + D² ≤ 1 ensures you can never measure both which-slit path AND 100% interference simultaneously—unless an Eraser erases the tag!',
          'Lawson Triple Product n·T·τ_E governs whether fusion energy exceeds heating input (Q ≥ 10).',
        ]}
        whatToTry="Toggle the 5 Quantum & Nuclear modes below—build a superposition circuit on the Bloch Sphere, ignite ITER fusion, or collapse Rb-87 into a BEC!"
        citationLabel="Bohr Complementarity, Nielsen-Chuang Qubit Gates, ITER Lawson & PET Nuclear Medicine"
      />

      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          {Q_TABS.map((t) => {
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
          {subTab === 'double-slit' && (
            <>
              <ThresholdSlider label="Photon / Wave Wavelength (λ)" value={wavelengthNm} min={380} max={750} step={10} unit="nm" onChange={setWavelengthNm} zones={[{ upTo: 750, label: 'Optical Color', tone: 'nominal', meaning: `Fringe spacing Δy = ${slit.fringeSpacingMm.toFixed(2)} mm.` }]} />
              <ThresholdSlider label="Slit Separation (d)" value={slitSepUm} min={40} max={240} step={10} unit="μm" onChange={setSlitSepUm} zones={[{ upTo: 240, label: 'Slit Spacing', tone: 'discovery', meaning: 'Wider separation narrows fringe bands.' }]} />
              <ThresholdSlider label="Which-Way Slit Peek (%)" value={whichWayPct} min={0} max={100} step={5} unit="%" onChange={setWhichWayPct} zones={[{ upTo: 100, label: slit.regime, tone: whichWayPct > 60 && !eraserOn ? 'critical' : 'nominal', meaning: `Fringe visibility V = ${(slit.fringeVisibility * 100).toFixed(0)}%.` }]} />
              <button type="button" onClick={() => setEraserOn((e) => !e)} className={`w-full py-2 border-2 border-black font-mono text-xs font-bold cursor-pointer ${eraserOn ? 'bg-emerald-400 text-black' : 'bg-canvas-sub text-white'}`}>
                {eraserOn ? 'Quantum Eraser: ACTIVE (Fringes Restored)' : 'Toggle Quantum Eraser (Erase Path Info)'}
              </button>
            </>
          )}

          {subTab === 'qubit-bloch' && (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-text-muted">
                  <span>Circuit: |00⟩ → {gates.length ? gates.join(' → ') : 'Identity'}</span>
                  <button type="button" onClick={() => setGates([])} className="underline text-amber-300 cursor-pointer inline-flex items-center gap-1"><RotateCcw className="w-3 h-3" /> Reset |00⟩</button>
                </div>
                <div className="grid grid-cols-6 gap-1.5 font-mono text-[11px]">
                  {(['H', 'X', 'Z', 'S', 'T', 'CNOT'] as QuantumGateId[]).map((g) => (
                    <button key={g} type="button" onClick={() => setGates((prev) => [...prev.slice(-6), g])} className={`py-2 font-bold border border-black cursor-pointer ${g === 'CNOT' ? 'bg-purple-900/60 hover:bg-purple-400 hover:text-black text-purple-200' : 'bg-canvas-sub hover:bg-cern-cyan hover:text-black text-white'}`}>{g}</button>
                  ))}
                </div>
              </div>
              <ThresholdSlider label="T₁ Energy Relaxation Time" value={t1Us} min={15} max={250} step={5} unit="μs" onChange={setT1Us} zones={[{ upTo: 250, label: 'Cryo T₁', tone: 'nominal', meaning: '15 mK dilution refrigerator lifetime.' }]} />
              <ThresholdSlider label="T₂ Dephasing Time" value={t2Us} min={10} max={200} step={5} unit="μs" onChange={setT2Us} zones={[{ upTo: 200, label: 'Coherence', tone: 'discovery', meaning: `Fidelity = ${bloch.fidelityPct.toFixed(1)}%.` }]} />
              <ThresholdSlider label="Circuit Gate Execution Time" value={circuitUs} min={0} max={120} step={2} unit="μs" onChange={setCircuitUs} zones={[{ upTo: 120, label: bloch.coherenceLabel, tone: bloch.fidelityPct > 80 ? 'nominal' : 'critical', meaning: `Purity Tr(ρ²) = ${bloch.purity.toFixed(2)}.` }]} />
            </>
          )}

          {subTab === 'fission-fusion' && (
            <>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <button type="button" onClick={() => setNucMode('fusion')} className={`py-2 border border-black cursor-pointer ${nucMode === 'fusion' ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}>ITER D-T Fusion</button>
                <button type="button" onClick={() => setNucMode('fission')} className={`py-2 border border-black cursor-pointer ${nucMode === 'fission' ? 'bg-amber-300 text-black font-bold' : 'bg-canvas-sub text-white'}`}>PWR Fission Core</button>
              </div>
              {nucMode === 'fission' ? (
                <ThresholdSlider label="Boron Control Rod Insertion" value={rodPct} min={0} max={100} step={1} unit="%" onChange={setRodPct} thresholdValue={8} thresholdLabel="Criticality" zones={[{ upTo: 7, label: 'Prompt Excursion!', tone: 'critical', meaning: `k_eff = ${nuc.keff.toFixed(3)} runaway!` }, { upTo: 100, label: nuc.regime, tone: 'nominal', meaning: `${Math.round(nuc.thermalPowerMw)} MW thermal.` }]} />
              ) : (
                <>
                  <ThresholdSlider label="Plasma Core Temp (T)" value={plasmaT} min={4} max={40} step={1} unit="keV" onChange={setPlasmaT} zones={[{ upTo: 40, label: 'Thermal Speed', tone: 'discovery', meaning: `Peak D-T reactivity around 15–20 keV (~180M K).` }]} />
                  <ThresholdSlider label="Electron Density (nₑ)" value={densityE20} min={0.4} max={3.8} step={0.1} unit="×10²⁰/m³" onChange={setDensityE20} zones={[{ upTo: 3.8, label: 'Magnetic Pressure', tone: 'nominal', meaning: `Triple Product = ${nuc.tripleProductE20.toFixed(1)}×10²⁰.` }]} />
                  <ThresholdSlider label="Energy Confinement τ_E" value={tauS} min={0.4} max={6.0} step={0.1} unit="s" onChange={setTauS} zones={[{ upTo: 6.0, label: `Q = ${nuc.fusionGainQ.toFixed(1)}`, tone: nuc.ignitionAchieved ? 'nominal' : 'caution', meaning: nuc.ignitionAchieved ? 'Lawson Q ≥ 10 ignition!' : 'Needs Q ≥ 10.' }]} />
                </>
              )}
            </>
          )}

          {subTab === 'binding-stellar' && (
            <>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                <button type="button" onClick={() => setBindingMassA(4)} className="py-1.5 px-2 border border-black bg-canvas-sub hover:bg-cern-cyan hover:text-black font-bold cursor-pointer">⁴He Fusion</button>
                <button type="button" onClick={() => setBindingMassA(56)} className="py-1.5 px-2 border border-black bg-canvas-sub hover:bg-[#FFE600] hover:text-black font-bold cursor-pointer">⁵⁶Fe Peak</button>
                <button type="button" onClick={() => setBindingMassA(235)} className="py-1.5 px-2 border border-black bg-canvas-sub hover:bg-emerald-400 hover:text-black font-bold cursor-pointer">²³⁵U Reactor</button>
              </div>
              <ThresholdSlider label="Mass Number (A Nucleons)" value={bindingMassA} min={2} max={238} step={1} unit="A" onChange={setBindingMassA} zones={[{ upTo: 55, label: 'Stellar Fusion Gain', tone: 'discovery', meaning: `B/A = ${binding.bindingMeVPerNucleon.toFixed(2)} MeV/nucleon.` }, { upTo: 65, label: 'Iron Peak Ceiling', tone: 'nominal', meaning: 'Most tightly bound nuclei.' }, { upTo: 238, label: 'Controlled Fission Slope', tone: 'caution', meaning: 'Heavy nuclei release Δmc² when split in moderated reactors.' }]} />
              <ThresholdSlider label="PWR Control Rod Absorption" value={bindingRodPct} min={0} max={100} step={1} unit="%" onChange={setBindingRodPct} thresholdValue={8} thresholdLabel="k_eff = 1.000 Critical" zones={[{ upTo: 6, label: binding.reactorState, tone: 'critical', meaning: 'Automatic SCRAM trip active above k_eff > 1.004.' }, { upTo: 100, label: binding.reactorState, tone: 'nominal', meaning: `Steady output: ${binding.reactorPowerMw} MWth.` }]} />
              <ThresholdSlider label="Stellar Core Temp (T₆)" value={stellarCoreTempMk} min={8} max={35} step={1} unit="MK" onChange={setStellarCoreTempMk} zones={[{ upTo: 35, label: `p-p/CNO Rate ${binding.stellarPpRateRel.toFixed(1)}×`, tone: 'discovery', meaning: `Solar core = 15 MK; luminosity ~ ${binding.stellarLuminosityRel.toFixed(1)}× L☉.` }]} />
            </>
          )}

          {subTab === 'laser-bec' && (
            <>
              <ThresholdSlider label="Rb-87 Atom Cloud Count" value={atomCountK} min={50} max={1500} step={50} unit="k atoms" onChange={setAtomCountK} zones={[{ upTo: 1500, label: 'Cloud Size', tone: 'nominal', meaning: `Critical T_c = ${Math.round(bec.criticalTempNk)} nK.` }]} />
              <ThresholdSlider label="Magnetic Trap Frequency" value={trapHz} min={40} max={600} step={10} unit="Hz" onChange={setTrapHz} zones={[{ upTo: 600, label: 'Harmonic Confinement', tone: 'discovery', meaning: 'Tighter trap raises condensation Tc.' }]} />
              <ThresholdSlider label="Evaporative Cool Temp" value={evapNk} min={20} max={800} step={10} unit="nK" onChange={setEvapNk} thresholdValue={Math.round(bec.criticalTempNk)} thresholdLabel="T_c BEC Threshold" zones={[{ upTo: Math.round(bec.criticalTempNk), label: 'BEC Wave Locked!', tone: 'nominal', meaning: `${bec.condensateFractionPct.toFixed(0)}% condensed in ground state!` }, { upTo: 800, label: 'Thermal Gas', tone: 'caution', meaning: 'Atoms remain classical cloud.' }]} />
            </>
          )}

          {subTab === 'isotopes-pet' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] font-mono">
                {(['c14', 'f18', 'tc99m', 'u238'] as IsotopeId[]).map((iso) => (
                  <button key={iso} type="button" onClick={() => setIsotopeId(iso)} className={`py-2 px-1 border border-black uppercase cursor-pointer ${isotopeId === iso ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}>{iso.toUpperCase()}</button>
                ))}
              </div>
              <ThresholdSlider label="Elapsed Half-Lives (t / t₁/₂)" value={halfLives} min={0} max={5.5} step={0.1} unit="t₁/₂" onChange={setHalfLives} zones={[{ upTo: 5.5, label: 'Exponential Decay', tone: 'nominal', meaning: `${pet.remainingPct.toFixed(1)}% undecayed nuclei (${pet.radiocarbonAgeYears.toLocaleString()} yr).` }]} />
              <ThresholdSlider label="PET Detector Ring Radius" value={petRadiusMm} min={200} max={520} step={20} unit="mm" onChange={setPetRadiusMm} zones={[{ upTo: 520, label: '511 keV LOR', tone: 'discovery', meaning: `Spatial resolution ≈ ${pet.petLorResolutionMm.toFixed(1)} mm.` }]} />
            </>
          )}

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula
              tex={
                subTab === 'double-slit'
                  ? '\\mathcal{V}^2 + D^2 \\le 1, \\qquad \\Delta y = \\frac{\\lambda L}{d}'
                  : subTab === 'qubit-bloch'
                  ? '|\\psi\\rangle = \\cos(\\theta/2)|0\\rangle + e^{i\\phi}\\sin(\\theta/2)|1\\rangle'
                  : subTab === 'fission-fusion'
                  ? 'n\\,T\\,\\tau_E \\ge 3\\times 10^{21}\\text{ keV}\\cdot\\text{s}/\\text{m}^3\\quad (Q\\ge 10)'
                  : subTab === 'binding-stellar'
                  ? '\\begin{aligned}\\frac{B(A,Z)}{A} &= a_V - \\frac{a_S}{A^{1/3}} - a_C\\frac{Z(Z-1)}{A^{4/3}} \\\\ &- a_A\\frac{(N-Z)^2}{A^2},\\quad \\Delta E = \\Delta m c^2\\end{aligned}'
                  : subTab === 'laser-bec'
                  ? '\\frac{N_0}{N} = 1 - \\left(\\frac{T}{T_c}\\right)^3, \\qquad k_B T_c \\approx 0.94\\,\\hbar\\bar{\\omega}N^{1/3}'
                  : 'N(t) = N_0\\,2^{-t/t_{1/2}}, \\qquad e^+ + e^- \\to 2\\gamma\\ (511\\text{ keV})'
              }
              displayMode
            />
          </div>
        </div>

        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex items-center justify-between border-b border-black pb-2 text-xs font-mono">
            <span className="text-white font-semibold flex items-center gap-1.5">
              <Atom className="w-3.5 h-3.5 text-cern-cyan" />
              <span>{Q_TABS.find((t) => t.id === subTab)?.label} — Interactive Stage</span>
            </span>
            <button type="button" onClick={() => setIsPlaying((p) => !p)} className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-white border border-black cursor-pointer inline-flex items-center gap-1">
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          </div>
          <div className="border-2 border-black bg-[#03060D] overflow-hidden">
            <canvas
              ref={canvasRef}
              onPointerDown={handleQuantumCanvasClick}
              className="w-full h-[340px] block cursor-crosshair touch-none"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black text-[11px] font-mono text-text-muted">
            <Link href="/simulations?module=quantum-zoom" className="text-cern-cyan hover:underline flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Open Quantum Scale Zoom (10⁻¹⁹ m)
            </Link>
            <span>Powered by @cern-x/sim-core/quantumLabs</span>
          </div>
        </div>
      </div>
    </div>
  );
};
