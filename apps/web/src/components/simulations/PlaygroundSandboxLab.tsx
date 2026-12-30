'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  calculateBetatronFocusing,
  calculateCosmicMuonSurvival,
  calculateCyclotronDynamics,
  evaluateElectricField,
  evaluateRippleAmplitude,
  stepCoulombIons,
  stepNBodyOrbits,
  type CoulombTestIon,
  type CyclotronIonId,
  type ElectricChargeNode,
  type GravityBody,
  type OrbitalProbe,
  type RippleSource,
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
  drawLuminousStarfield,
  drawPhosphorCurve,
  drawShadedSphere,
  drawVectorArrow,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  Activity,
  Atom,
  Crosshair,
  Magnet,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Waves,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export type PlaygroundSubTab =
  | 'cyclotron'
  | 'orbital-golf'
  | 'ripple-tank'
  | 'coulomb-field'
  | 'cosmic-muons'
  | 'betatron-pong';

const PLAY_TABS: { id: PlaygroundSubTab; label: string; icon: LucideIcon }[] = [
  { id: 'cyclotron', label: 'Cyclotron Dee Catcher', icon: Magnet },
  { id: 'orbital-golf', label: 'N-Body Orbital Slingshot', icon: Orbit },
  { id: 'ripple-tank', label: '2D Wave Ripple Tank', icon: Waves },
  { id: 'coulomb-field', label: 'Coulomb Charge Painter', icon: Zap },
  { id: 'cosmic-muons', label: 'Muon Time-Dilation Game', icon: Sparkles },
  { id: 'betatron-pong', label: 'Quadrupole Beam Steering', icon: Crosshair },
];

const BODY_PRESETS: Record<'planet' | 'binary' | 'bh-moon', GravityBody[]> = {
  planet: [{ id: 'earth', x: 325, y: 162, mass: 1.0, radius: 22, color: '#38BDF8', label: 'Planet' }],
  binary: [
    { id: 'star-a', x: 245, y: 162, mass: 0.75, radius: 18, color: '#FFE600', label: 'Star A' },
    { id: 'star-b', x: 405, y: 162, mass: 0.75, radius: 18, color: '#FF0055', label: 'Star B' },
  ],
  'bh-moon': [
    { id: 'bh', x: 295, y: 162, mass: 1.75, radius: 16, color: '#C084FC', label: 'Black Hole' },
    { id: 'moon', x: 440, y: 162, mass: 0.25, radius: 11, color: '#00FF66', label: 'Planet' },
  ],
};

const ELI5_GUIDE: Record<PlaygroundSubTab, { title: string; analogy: string; eq: string; hint: string }> = {
  cyclotron: {
    title: 'ELI5: How Ernest Lawrence’s Cyclotron Spins Protons Outward Like a Tetherball',
    analogy:
      'Every half-loop, an alternating electric voltage kicks the proton faster while a steady magnet curls it into a slightly wider circle! Match your RF clock frequency exactly to the ion’s spin frequency so every kick adds speed instead of slowing it down.',
    eq: 'f_c = \\frac{q B}{2\\pi m}, \\qquad E_k = \\frac{(q B R)^2}{2m}',
    hint: 'Click "Snap to Resonant fc" or sweep RF Clock Frequency until EXTRACTION BEAM LOCKED turns green!',
  },
  'orbital-golf': {
    title: 'ELI5: Slingshot Orbital Golf — Drag & Shoot Real Space Probes Around Gravity Wells',
    analogy:
      'Orbits are just falling sideways fast enough that you keep missing the planet! Click and drag directly on the screen to aim a probe’s speed arrow around planets, binary stars, or a black hole.',
    eq: '\\vec{a} = -\\sum_i \\frac{G M_i}{r_i^3}\\,\\vec{r}_i, \\qquad v_{\\text{esc}} = \\sqrt{\\frac{2GM}{r}}',
    hint: 'Click & drag anywhere on the canvas to aim & fire a probe, or switch Gravity Systems cleanly!',
  },
  'ripple-tank': {
    title: 'ELI5: 2D Ripple Tank — Watch Waves Collide to Create Calm Quiet Lanes & Bright Peaks',
    analogy:
      'Drop two pebbles into calm water and where crests meet crests the water leaps high (constructive), while crest-meets-trough cancels flat (destructive)! Click anywhere inside the tank to drop extra wave oscillators.',
    eq: 'A(x,y,t) = \\sum_i \\frac{\\sin(k r_i - \\omega t)}{\\sqrt{r_i}}',
    hint: 'Click anywhere in the water basin to place up to 6 wave sources and slide Frequency or Wave Speed!',
  },
  'coulomb-field': {
    title: 'ELI5: Paint Electric + and − Magnets to Steer Streaming Proton Beams',
    analogy:
      'Like-charges push protons away like invisible hills, while opposite negative charges suck them inward like drains! Place glowing +q and -q electrodes directly on the grid to build electrostatic lenses or slingshots.',
    eq: '\\vec{E}(\\vec{r}) = \\sum_i \\frac{k_e q_i}{r_i^2}\\,\\hat{r}_i, \\qquad \\vec{F} = q_{\\text{beam}}\\vec{E}',
    hint: 'Pick +q (Cyan) or -q (Magenta) and click canvas to sculpt real E-field obstacles for the live Proton Cannon!',
  },
  'cosmic-muons': {
    title: 'ELI5: Einstein’s Living Proof — Why Cosmic Muons Reach Earth Instead of Dying High in the Sky',
    analogy:
      'Fast cosmic muons only live 2.2 microseconds in their own wristwatch—not nearly long enough to travel 15 km to Earth! Because they fly near light speed, Einstein’s Lorentz clock dilation slows time inside their frame so thousands reach ground detectors.',
    eq: '\\tau_{\\text{lab}} = \\gamma\\,\\tau_0, \\qquad P_{\\text{surv}} = \\exp\\!\\left(-\\frac{h}{\\gamma\\beta c\\tau_0}\\right)',
    hint: 'Toggle Einstein Relativity ON vs OFF, then crank Muon Energy and Watch ground counters surge!',
  },
  'betatron-pong': {
    title: 'ELI5: Focus & Steer a Particle Beam Through Quadrupole Lenses Into ATLAS',
    analogy:
      'Particle beams naturally spread apart unless squeezed by focusing magnets! Tune Quadrupole Gradient k to keep the beam stable inside the pipe, then nudge Dipole Steering Trim to hit 100% into the downstream target cup.',
    eq: '|\\text{Tr}(M_{\\text{FODO}})| = |2 - k^2| < 2 \\iff \\text{Stable Focusing}',
    hint: 'Tune Quadrupole Strength k into the green stability band [0.4–1.8] and steer Trim Angle cleanly on target!',
  },
};

export const PlaygroundSandboxLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [subTab, setSubTabState] = useState<PlaygroundSubTab>('cyclotron');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sub = new URLSearchParams(window.location.search).get('sub') as PlaygroundSubTab | null;
    if (sub && PLAY_TABS.some((t) => t.id === sub)) {
      setSubTabState(sub);
    }
  }, []);

  const setSubTab = (id: PlaygroundSubTab) => {
    setSubTabState(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('module', 'physics-playground');
      url.searchParams.set('sub', id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  // 1. Cyclotron states
  const [ionId, setIonId] = useState<CyclotronIonId>('proton');
  const [cycB, setCycB] = useState<number>(1.5);
  const [cycKv, setCycKv] = useState<number>(85);
  const [cycFreq, setCycFreq] = useState<number>(22.9);
  const [cycRadiusCm, setCycRadiusCm] = useState<number>(65);
  const cycRes = useMemo(
    () => calculateCyclotronDynamics(ionId, cycB, cycKv, cycFreq, cycRadiusCm),
    [ionId, cycB, cycKv, cycFreq, cycRadiusCm]
  );

  // 2. N-Body Slingshot states + refs
  const [gravityPreset, setGravityPreset] = useState<'planet' | 'binary' | 'bh-moon'>('binary');
  const [gScale, setGScale] = useState<number>(1.1);
  const [launchSpeedScale, setLaunchSpeedScale] = useState<number>(1.0);
  const probesRef = useRef<OrbitalProbe[]>([
    { id: 1, x: 110, y: 88, vx: 112, vy: 28, trail: [], escaped: false, crashed: false },
    { id: 2, x: 540, y: 246, vx: -108, vy: -32, trail: [], escaped: false, crashed: false },
  ]);
  const [probeCount, setProbeCount] = useState<number>(2);
  const dragAimRef = useRef<{ active: boolean; x0: number; y0: number; x1: number; y1: number }>({
    active: false,
    x0: 0,
    y0: 0,
    x1: 0,
    y1: 0,
  });

  // 3. 2D Ripple Tank states
  const [rippleSources, setRippleSources] = useState<RippleSource[]>([
    { x: 255, y: 155, phaseOffset: 0 },
    { x: 395, y: 155, phaseOffset: 0 },
  ]);
  const [rippleFreqHz, setRippleFreqHz] = useState<number>(2.4);
  const [rippleSpeedPx, setRippleSpeedPx] = useState<number>(85);
  const [rippleDamp, setRippleDamp] = useState<number>(1.2);

  // 4. Coulomb Charge Painter states + ref
  const [charges, setCharges] = useState<ElectricChargeNode[]>([
    { id: 1, x: 300, y: 105, qSign: 1 },
    { id: 2, x: 390, y: 215, qSign: -1 },
  ]);
  const [brushSign, setBrushSign] = useState<1 | -1>(1);
  const [chargePower, setChargePower] = useState<number>(1.6);
  const [cannonSpeed, setCannonSpeed] = useState<number>(155);
  const ionsRef = useRef<CoulombTestIon[]>([]);

  // 5. Cosmic Muons states
  const [muonE, setMuonE] = useState<number>(4.5);
  const [muonAltKm, setMuonAltKm] = useState<number>(15);
  const [muonRelOn, setMuonRelOn] = useState<boolean>(true);
  const muonRes = useMemo(() => calculateCosmicMuonSurvival(muonE, muonAltKm, 2.2), [muonE, muonAltKm]);

  // 6. Betatron Beam Steering states
  const [quadK, setQuadK] = useState<number>(1.15);
  const [trimMrad, setTrimMrad] = useState<number>(0.4);
  const [beamOffMm, setBeamOffMm] = useState<number>(6.0);
  const [apertureMm, setApertureMm] = useState<number>(22);
  const betatronRes = useMemo(
    () => calculateBetatronFocusing(quadK, trimMrad, beamOffMm, apertureMm),
    [quadK, trimMrad, beamOffMm, apertureMm]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef<number>(0);

  const getLogicalCoords = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 325, y: 170, w: 650, h: 340 };
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    return {
      x: ((clientX - rect.left) / w) * 650,
      y: ((clientY - rect.top) / h) * 340,
      w: 650,
      h: 340,
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getLogicalCoords(e.clientX, e.clientY);
    if (subTab === 'orbital-golf') {
      dragAimRef.current = { active: true, x0: pt.x, y0: pt.y, x1: pt.x, y1: pt.y };
    } else if (subTab === 'ripple-tank') {
      setRippleSources((prev) => [...prev.slice(-5), { x: pt.x, y: pt.y, phaseOffset: 0 }]);
    } else if (subTab === 'coulomb-field') {
      setCharges((prev) => [...prev.slice(-7), { id: Date.now(), x: pt.x, y: pt.y, qSign: brushSign }]);
    } else if (subTab === 'betatron-pong') {
      const clickOffset = ((pt.y - 160) / 110) * 18;
      setBeamOffMm(Number(Math.max(-18, Math.min(18, clickOffset)).toFixed(1)));
    } else if (subTab === 'cyclotron') {
      timeRef.current = 0;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (subTab === 'orbital-golf' && dragAimRef.current.active) {
      const pt = getLogicalCoords(e.clientX, e.clientY);
      dragAimRef.current.x1 = pt.x;
      dragAimRef.current.y1 = pt.y;
    }
  };

  const handlePointerUp = () => {
    if (subTab === 'orbital-golf' && dragAimRef.current.active) {
      const { x0, y0, x1, y1 } = dragAimRef.current;
      dragAimRef.current.active = false;
      const dx = x1 - x0;
      const dy = y1 - y0;
      const vx = Math.hypot(dx, dy) < 6 ? 115 * launchSpeedScale : dx * 1.45 * launchSpeedScale;
      const vy = Math.hypot(dx, dy) < 6 ? -20 * launchSpeedScale : dy * 1.45 * launchSpeedScale;
      probesRef.current = [
        ...probesRef.current.slice(-5),
        { id: Date.now(), x: x0, y: y0, vx, vy, trail: [], escaped: false, crashed: false },
      ];
      setProbeCount(probesRef.current.length);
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
      const dt = Math.min(0.045, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;
      if (isPlaying && !reduceMotion) raf = requestAnimationFrame(render);
      if (!visible) return;
      if (isPlaying && !reduceMotion) timeRef.current += dt;
      const t = timeRef.current;

      const vp = setupHiDpiCanvas(canvas, 650, 340);
      if (!vp) return;
      const { ctx, width: w, height: h } = vp;
      const sx = w / 650;
      const sy = h / 340;

      drawCernGridBackdrop(ctx, w, h, {
        accentColor: 'rgba(0, 229, 255, 0.06)',
        bgInner: '#091426',
        bgOuter: '#03060D',
        gridStep: 28,
        showScanlines: subTab !== 'ripple-tank',
      });

      const cy = h * 0.47;

      if (subTab === 'cyclotron') {
        const cx = w * 0.5, maxR = Math.min(w, h) * 0.36;
        // Subtle ⊗ uniform axial magnetic field markers across chamber
        ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let gx = -3; gx <= 3; gx++) {
          for (let gy = -2; gy <= 2; gy++) {
            const bx = cx + gx * 34;
            const by = cy + gy * 34;
            if (Math.hypot(bx - cx, by - cy) < maxR * 0.9) {
              ctx.fillText('⊗', bx, by);
            }
          }
        }
        // Two semi-circular metallic Dees with oscillating RF gap plasma arcs
        const gapHalf = 7;
        const gapPol = Math.sin(t * cycFreq * 0.45);
        for (const side of [-1, 1] as const) {
          const dGrad = ctx.createRadialGradient(cx + side * maxR * 0.35, cy, 8, cx + side * gapHalf, cy, maxR);
          if (side * gapPol > 0) {
            dGrad.addColorStop(0, 'rgba(0, 229, 255, 0.26)');
            dGrad.addColorStop(1, 'rgba(0, 120, 190, 0.08)');
          } else {
            dGrad.addColorStop(0, 'rgba(255, 0, 85, 0.16)');
            dGrad.addColorStop(1, 'rgba(100, 15, 45, 0.06)');
          }
          ctx.fillStyle = dGrad;
          ctx.strokeStyle = side * gapPol > 0 ? '#00E5FF' : '#94A3B8';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          if (side < 0) ctx.arc(cx - gapHalf, cy, maxR, Math.PI * 0.5, Math.PI * 1.5);
          else ctx.arc(cx + gapHalf, cy, maxR, -Math.PI * 0.5, Math.PI * 0.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        // Oscillating RF E-field flash arrows across the dee gap
        if (gapPol > 0) {
          drawVectorArrow(ctx, cx - gapHalf * 1.4, cy - 36, cx + gapHalf * 1.4, cy - 36, '#00E5FF', 1.8, 5);
        } else {
          drawVectorArrow(ctx, cx + gapHalf * 1.4, cy + 36, cx - gapHalf * 1.4, cy + 36, '#FF0055', 1.8, 5);
        }
        // Spiraling Archimedean/square-root cyclotron trajectory scaling cleanly with turnsRequired!
        const reachFrac = Math.min(1.0, (cycRadiusCm / 120) * (cycRes.resonanceLocked ? 1.0 : Math.max(0.22, 1 - cycRes.freqDetunePct / 45)));
        const maxLoops = Math.min(9, Math.max(2.5, cycRes.turnsRequired * 0.12));
        const totalSteps = 180;
        const pts: { x: number; y: number }[] = [];
        for (let i = 0; i <= totalSteps; i++) {
          const u = i / totalSteps;
          const rr = Math.sqrt(u) * maxR * reachFrac;
          const ang = u * maxLoops * Math.PI * 2;
          pts.push({ x: cx + Math.cos(ang) * rr, y: cy + Math.sin(ang) * rr });
        }
        drawPhosphorCurve(ctx, pts, cycRes.resonanceLocked ? '#00FF66' : '#FBBF24', 2.0, 0.9);
        const pIdx = Math.floor(((t * 0.55) % 1) * (pts.length - 1));
        const head = pts[pIdx];
        drawAdditiveGlowDot(ctx, head.x, head.y, 12, cycRes.resonanceLocked ? '0, 255, 102' : '255, 0, 85', 0.95);
        if (cycRes.captureStatus === 'EXTRACTION BEAM LOCKED') {
          drawVectorArrow(ctx, cx + maxR * reachFrac, cy, w - 28, cy + 28, '#00FF66', 2.6, 8);
          drawCanvasTag(ctx, w - 32, cy + 44, `${cycRes.extractionEnergyMev.toFixed(1)} MeV EXTRACTED`, '#00FF66', 'right');
        }
        drawCanvasTag(ctx, cx, 24, `CYCLOTRON fc = ${cycRes.resonantFreqMhz.toFixed(2)} MHz · ${cycRes.captureStatus}`, cycRes.resonanceLocked ? '#00FF66' : '#EF4444', 'center');
      } else if (subTab === 'orbital-golf') {
        const bodies = BODY_PRESETS[gravityPreset];
        drawLuminousStarfield(ctx, 0, 0, w, h, t, 56, 42);
        if (isPlaying && !reduceMotion) {
          probesRef.current = stepNBodyOrbits(bodies, probesRef.current, gScale, dt * 1.3);
        }
        bodies.forEach((b) => {
          const rScaled = b.radius * ((sx + sy) * 0.5);
          if (b.id === 'bh') {
            drawAdditiveGlowDot(ctx, b.x * sx, b.y * sy, rScaled * 2.8, '192, 132, 252', 0.72);
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(b.x * sx, b.y * sy, rScaled * 2.1, rScaled * 0.55, -0.25, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#020408';
            ctx.beginPath();
            ctx.arc(b.x * sx, b.y * sy, rScaled, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#C084FC';
            ctx.lineWidth = 1.6;
            ctx.stroke();
          } else {
            drawAdditiveGlowDot(ctx, b.x * sx, b.y * sy, rScaled * 2.1, b.color === '#FFE600' ? '255, 230, 0' : b.color === '#FF0055' ? '255, 0, 85' : '56, 189, 248', 0.7);
            drawShadedSphere(ctx, b.x * sx, b.y * sy, rScaled, b.color, '#FFFFFF', b.color);
          }
        });
        probesRef.current.forEach((pr, idx) => {
          if (pr.trail.length > 1) {
            drawPhosphorCurve(ctx, pr.trail.map((pt) => ({ x: pt.x * sx, y: pt.y * sy })), idx % 2 === 0 ? '#00E5FF' : '#00FF66', 1.8, 0.88);
          }
          drawAdditiveGlowDot(ctx, pr.x * sx, pr.y * sy, 8, pr.crashed ? '239, 68, 68' : '255, 230, 0', 0.95);
          drawShadedSphere(ctx, pr.x * sx, pr.y * sy, 3.6, pr.crashed ? '#EF4444' : '#FFE600');
        });
        if (dragAimRef.current.active) {
          const { x0, y0, x1, y1 } = dragAimRef.current;
          // Preview short ballistic trajectory arc while dragging
          const pv = stepNBodyOrbits(bodies, [{ id: -1, x: x0, y: y0, vx: (x1 - x0) * 1.45 * launchSpeedScale, vy: (y1 - y0) * 1.45 * launchSpeedScale, trail: [], escaped: false, crashed: false }], gScale, 0.03);
          const ghostPts: { x: number; y: number }[] = [{ x: x0 * sx, y: y0 * sy }];
          let cur = pv;
          for (let step = 0; step < 26; step++) {
            cur = stepNBodyOrbits(bodies, cur, gScale, 0.04);
            ghostPts.push({ x: cur[0].x * sx, y: cur[0].y * sy });
            if (cur[0].crashed || cur[0].escaped) break;
          }
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(255, 230, 0, 0.55)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ghostPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          ctx.stroke();
          ctx.setLineDash([]);
          drawVectorArrow(ctx, x0 * sx, y0 * sy, x1 * sx, y1 * sy, '#FFE600', 2.6, 8);
          drawAdditiveGlowDot(ctx, x0 * sx, y0 * sy, 10, '0, 229, 255', 0.9);
        }
        drawCanvasTag(ctx, 16, 22, `CLICK & DRAG ANYWHERE TO SHOOT PROBE · ACTIVE: ${probesRef.current.length}`, '#FFE600', 'left');
      } else if (subTab === 'ripple-tank') {
        // Real-time 2D scalar wave heightmap rendering!
        const cols = 78;
        const rows = 36;
        const cellW = w / cols;
        const cellH = (h - 52) / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const lx = ((c + 0.5) / cols) * 650;
            const ly = ((r + 0.5) / rows) * 290;
            const amp = evaluateRippleAmplitude(lx, ly, t, rippleSources, rippleFreqHz, rippleSpeedPx, rippleDamp);
            if (Math.abs(amp) > 0.08) {
              ctx.fillStyle = amp > 0 ? `rgba(0, 229, 255, ${Math.min(0.85, amp * 0.55)})` : `rgba(255, 0, 85, ${Math.min(0.65, -amp * 0.45)})`;
              ctx.fillRect(c * cellW, r * cellH, cellW + 0.6, cellH + 0.6);
            }
          }
        }
        rippleSources.forEach((src, i) => {
          drawAdditiveGlowDot(ctx, src.x * sx, src.y * sy, 10, '255, 230, 0', 0.95);
          drawCanvasTag(ctx, src.x * sx, src.y * sy - 14, `S${i + 1}`, '#FFE600', 'center');
        });
        drawCanvasTag(ctx, 16, 20, `CLICK TANK TO ADD OSCILLATOR (${rippleSources.length}/6) · λ=${Math.round(rippleSpeedPx / rippleFreqHz)} px`, '#00FF66', 'left');
      } else if (subTab === 'coulomb-field') {
        // Draw E-field vector arrows grid
        for (let gx = 48; gx < 610; gx += 54) {
          for (let gy = 40; gy < 270; gy += 48) {
            const ef = evaluateElectricField(charges, gx, gy, chargePower);
            const scale = Math.min(18, Math.sqrt(ef.mag) * 0.48);
            if (scale > 2) {
              const exN = (ef.ex / Math.max(1e-5, ef.mag)) * scale;
              const eyN = (ef.ey / Math.max(1e-5, ef.mag)) * scale;
              drawVectorArrow(ctx, gx * sx, gy * sy, (gx + exN) * sx, (gy + eyN) * sy, 'rgba(148, 163, 184, 0.38)', 1.1, 4);
            }
          }
        }
        if (isPlaying && !reduceMotion) {
          if (Math.floor(t * 20) !== Math.floor((t - dt) * 20) && ionsRef.current.length < 18) {
            ionsRef.current.push({ x: 24, y: 120 + ((ionsRef.current.length * 37) % 100), vx: cannonSpeed, vy: 0, trail: [] });
          }
          ionsRef.current = stepCoulombIons(charges, ionsRef.current, chargePower, dt);
        }
        ionsRef.current.forEach((ion) => {
          if (ion.trail.length > 1) drawPhosphorCurve(ctx, ion.trail.map((p) => ({ x: p.x * sx, y: p.y * sy })), '#FFE600', 1.8, 0.85);
          drawAdditiveGlowDot(ctx, ion.x * sx, ion.y * sy, 7, '255, 230, 0', 0.95);
        });
        charges.forEach((c) => {
          const cCol = c.qSign > 0 ? '#00E5FF' : '#FF0055';
          drawAdditiveGlowDot(ctx, c.x * sx, c.y * sy, 20, c.qSign > 0 ? '0, 229, 255' : '255, 0, 85', 0.55);
          drawShadedSphere(ctx, c.x * sx, c.y * sy, 11.5, cCol, '#FFFFFF', cCol);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(c.qSign > 0 ? '+q' : '−q', c.x * sx, c.y * sy + 0.5);
        });
        drawCanvasTag(ctx, 16, 22, `PROTON CANNON · CLICK TO PLACE ${brushSign > 0 ? '+q REPELLER' : '−q ATTRACTOR'} (${charges.length} CHARGES)`, '#00E5FF', 'left');
      } else if (subTab === 'cosmic-muons') {
        const topY = 44, groundY = h - 70;
        // Layered atmospheric altitude gradient (Space -> Stratosphere -> Sea Level)
        const atmoG = ctx.createLinearGradient(0, 0, 0, groundY);
        atmoG.addColorStop(0, 'rgba(2, 6, 23, 0.95)');
        atmoG.addColorStop(0.55, 'rgba(15, 23, 42, 0.55)');
        atmoG.addColorStop(1, 'rgba(14, 165, 233, 0.16)');
        ctx.fillStyle = atmoG;
        ctx.fillRect(16, 16, w - 32, groundY - 16);
        drawLuminousStarfield(ctx, 16, 16, w - 32, 72, t, 30, 88);

        ctx.fillStyle = '#0F172A';
        ctx.fillRect(20, groundY, w - 40, 14);
        ctx.strokeStyle = '#00FF66';
        ctx.strokeRect(20, groundY, w - 40, 14);
        drawCanvasTag(ctx, w * 0.5, groundY + 11, 'EARTH SEA-LEVEL DETECTOR SCINTILLATORS', '#00FF66', 'center');

        const activeSurvPct = muonRelOn ? muonRes.relativisticSurvivalPct : muonRes.classicalSurvivalPct;
        const survThreshold = Math.round((activeSurvPct / 100) * 16);
        for (let m = 0; m < 16; m++) {
          const frac = ((t * (0.45 + muonRes.speedBeta * 0.35) + m * 0.13) % 1);
          const x = 44 + (m / 15) * (w - 88);
          const survivesAllWay = m < survThreshold;
          const decayAt = survivesAllWay ? 1.0 : 0.25 + ((m * 0.37) % 0.6);
          const y = topY + Math.min(frac, decayAt) * (groundY - topY);
          // Cosmic streak trail above muon
          ctx.strokeStyle = survivesAllWay ? 'rgba(0, 255, 102, 0.32)' : 'rgba(0, 229, 255, 0.28)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, Math.max(topY, y - 34));
          ctx.lineTo(x, y);
          ctx.stroke();
          if (frac <= decayAt) {
            drawAdditiveGlowDot(ctx, x, y, 8, survivesAllWay ? '0, 255, 102' : '0, 229, 255', 0.95);
          } else {
            drawAdditiveGlowDot(ctx, x, topY + decayAt * (groundY - topY), 9, '255, 0, 85', 0.55);
          }
        }
        drawCanvasTag(ctx, w * 0.5, 22, `${muonRelOn ? 'WITH RELATIVITY (γ=' + muonRes.lorentzGamma.toFixed(1) + ')' : 'NO RELATIVITY (CLASSIC)'} · SURVIVAL = ${activeSurvPct.toFixed(1)}%`, muonRelOn ? '#00FF66' : '#EF4444', 'center');
      } else if (subTab === 'betatron-pong') {
        const startX = 28, endX = w - 34;
        const apHalfPx = (apertureMm / 40) * 78;
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(startX, cy - apHalfPx); ctx.lineTo(endX, cy - apHalfPx);
        ctx.moveTo(startX, cy + apHalfPx); ctx.lineTo(endX, cy + apHalfPx);
        ctx.stroke();

        // Quadrupole Magnet Lenses along pipe
        for (let q = 1; q <= 4; q++) {
          const qx = startX + (q / 5) * (endX - startX);
          ctx.fillStyle = q % 2 === 0 ? 'rgba(0, 229, 255, 0.18)' : 'rgba(255, 230, 0, 0.16)';
          ctx.fillRect(qx - 10, cy - apHalfPx - 12, 20, apHalfPx * 2 + 24);
          drawCanvasTag(ctx, qx, cy - apHalfPx - 18, q % 2 === 0 ? 'QD' : 'QF', '#94A3B8', 'center');
        }

        // Target Receptor Cup on right edge
        ctx.fillStyle = betatronRes.transmissionPct >= 88 ? '#00FF66' : '#FBBF24';
        ctx.fillRect(endX - 4, cy - 18, 8, 36);

        const toPy = (mm: number) => cy + (mm / 40) * 78;
        const cPts = betatronRes.trajectorySamples.map((s) => ({ x: startX + s.sFrac * (endX - startX), y: toPy(s.centroidMm) }));
        const topPts = betatronRes.trajectorySamples.map((s) => ({ x: startX + s.sFrac * (endX - startX), y: toPy(s.centroidMm - s.envelopeMm) }));
        const botPts = betatronRes.trajectorySamples.map((s) => ({ x: startX + s.sFrac * (endX - startX), y: toPy(s.centroidMm + s.envelopeMm) }));
        drawPhosphorCurve(ctx, topPts, betatronRes.stableFocusing ? 'rgba(0, 229, 255, 0.55)' : 'rgba(239, 68, 68, 0.65)', 1.3);
        drawPhosphorCurve(ctx, botPts, betatronRes.stableFocusing ? 'rgba(0, 229, 255, 0.55)' : 'rgba(239, 68, 68, 0.65)', 1.3);
        drawPhosphorCurve(ctx, cPts, betatronRes.stableFocusing ? '#FFE600' : '#EF4444', 2.4);

        const pIdx = Math.floor(((t * 0.9) % 1) * (cPts.length - 1));
        drawAdditiveGlowDot(ctx, cPts[pIdx].x, cPts[pIdx].y, 11, betatronRes.transmissionPct >= 88 ? '0, 255, 102' : '255, 230, 0', 0.95);
        drawCanvasTag(ctx, w * 0.5, 22, `${betatronRes.statusLabel} · TRANSMISSION = ${betatronRes.transmissionPct}%`, betatronRes.transmissionPct >= 88 ? '#00FF66' : '#FBBF24', 'center');
      }

      // Bottom readout strip
      const stripTop = h - 46;
      ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
      ctx.fillRect(14, stripTop, w - 28, 32);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
      ctx.strokeRect(14, stripTop, w - 28, 32);
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 9.5px monospace';
      ctx.textAlign = 'left';
      const botTxt =
        subTab === 'cyclotron'
          ? `${cycRes.ionLabel} · E_exit=${cycRes.extractionEnergyMev.toFixed(1)} MeV · β=${cycRes.exitSpeedBeta.toFixed(3)}c · TURNS=${cycRes.turnsRequired}`
          : subTab === 'orbital-golf'
          ? `GRAVITY: ${gravityPreset.toUpperCase()} (${gScale.toFixed(1)}× G) · PROBES LAUNCHED=${probeCount}`
          : subTab === 'ripple-tank'
          ? `SOURCES=${rippleSources.length} · FREQ=${rippleFreqHz.toFixed(1)} Hz · WAVE SPEED=${rippleSpeedPx} px/s`
          : subTab === 'coulomb-field'
          ? `CHARGES=${charges.length} · STRENGTH=${chargePower.toFixed(1)}× · PROTON SPEED=${cannonSpeed} px/s`
          : subTab === 'cosmic-muons'
          ? `E=${muonE.toFixed(1)} GeV @ ${muonAltKm} km · γ=${muonRes.lorentzGamma.toFixed(1)}× · τ_lab=${muonRes.dilatedLifetimeUs.toFixed(1)} μs`
          : `FODO QUAD k=${quadK.toFixed(2)} · PHASE ADVANCE μ=${betatronRes.phaseAdvanceDeg.toFixed(1)}° · TARGET HIT=${betatronRes.transmissionPct}%`;
      ctx.fillText(botTxt, 22, stripTop + 20);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [
    subTab,
    isPlaying,
    reduceMotion,
    cycRes,
    cycFreq,
    cycRadiusCm,
    gravityPreset,
    gScale,
    probeCount,
    rippleSources,
    rippleFreqHz,
    rippleSpeedPx,
    rippleDamp,
    charges,
    brushSign,
    chargePower,
    cannonSpeed,
    muonE,
    muonAltKm,
    muonRelOn,
    muonRes,
    quadK,
    apertureMm,
    betatronRes,
    launchSpeedScale,
  ]);

  const guide = ELI5_GUIDE[subTab];

  return (
    <div className="space-y-5">
      <Eli5Card
        betContextId="physics-playground"
        title={guide.title}
        analogy={guide.analogy}
        keyPoints={[
          'Direct Canvas Play: Click or drag right inside the viewport to spawn waves, fire orbital probes, sculpt electric fields, or offset beams!',
          'Every parameter slider immediately recomputes underlying physics inside @cern-x/sim-core/interactiveToys.',
        ]}
        whatToTry={guide.hint}
        citationLabel="Direct-Manipulation Interactive Physics Sandboxes"
      />

      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          {PLAY_TABS.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`px-2.5 py-2 border-2 border-black inline-flex items-center gap-1.5 cursor-pointer ${
                  active ? 'bg-[#00FF66] text-black font-black shadow-[2px_2px_0px_#000]' : 'bg-canvas-sub text-text-secondary hover:text-white'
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
        {/* Left Controls */}
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          {subTab === 'cyclotron' && (
            <>
              <div className="grid grid-cols-4 gap-1 text-[10px] font-mono">
                {(['proton', 'deuteron', 'helium', 'carbon'] as CyclotronIonId[]).map((ion) => (
                  <button key={ion} type="button" onClick={() => setIonId(ion)} className={`py-2 border border-black uppercase cursor-pointer ${ionId === ion ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}>{ion}</button>
                ))}
              </div>
              <ThresholdSlider label="Cyclotron B Field" value={cycB} min={0.4} max={3.0} step={0.1} unit="T" onChange={setCycB} zones={[{ upTo: 3.0, label: `Resonant fc = ${cycRes.resonantFreqMhz.toFixed(2)} MHz`, tone: 'nominal', meaning: 'Higher B bends tighter and boosts extraction energy!' }]} />
              <div className="space-y-1.5">
                <ThresholdSlider label="RF Dee Oscillator Clock" value={cycFreq} min={5} max={48} step={0.2} unit="MHz" onChange={setCycFreq} thresholdValue={Number(cycRes.resonantFreqMhz.toFixed(1))} thresholdLabel="Exact fc" zones={[{ upTo: 48, label: cycRes.captureStatus, tone: cycRes.resonanceLocked ? 'nominal' : 'critical', meaning: `Detune = ${cycRes.freqDetunePct.toFixed(1)}%.` }]} />
                <button type="button" onClick={() => setCycFreq(Number(cycRes.resonantFreqMhz.toFixed(2)))} className="w-full py-1.5 bg-[#FFE600] text-black font-mono font-black text-[11px] border border-black cursor-pointer">
                  Snap RF Clock to Exact Resonance ({cycRes.resonantFreqMhz.toFixed(2)} MHz)
                </button>
              </div>
              <ThresholdSlider label="Dee Gap Voltage" value={cycKv} min={15} max={200} step={5} unit="kV" onChange={setCycKv} zones={[{ upTo: 200, label: `${cycRes.turnsRequired} Turns`, tone: 'discovery', meaning: 'Higher voltage spirals out in fewer turns.' }]} />
              <ThresholdSlider label="Extraction Radius (R)" value={cycRadiusCm} min={25} max={110} step={5} unit="cm" onChange={setCycRadiusCm} zones={[{ upTo: 110, label: `${cycRes.extractionEnergyMev.toFixed(1)} MeV`, tone: 'nominal', meaning: 'Kinetic energy scales with R².' }]} />
            </>
          )}

          {subTab === 'orbital-golf' && (
            <>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                {(['planet', 'binary', 'bh-moon'] as const).map((g) => (
                  <button key={g} type="button" onClick={() => { setGravityPreset(g); probesRef.current = []; setProbeCount(0); }} className={`py-2 px-1 border border-black uppercase cursor-pointer ${gravityPreset === g ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}>{g}</button>
                ))}
              </div>
              <ThresholdSlider label="Gravity Constant Multiplier" value={gScale} min={0.3} max={3.0} step={0.1} unit="×G" onChange={setGScale} zones={[{ upTo: 3.0, label: 'Orbital Pull', tone: 'nominal', meaning: 'Stronger gravity bends slingshots sharper!' }]} />
              <ThresholdSlider label="Aim Drag Speed Scale" value={launchSpeedScale} min={0.4} max={2.0} step={0.1} unit="×v" onChange={setLaunchSpeedScale} zones={[{ upTo: 2.0, label: 'Launch Impulse', tone: 'discovery', meaning: 'Click & drag on canvas to shoot custom probes.' }]} />
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <button type="button" onClick={() => { probesRef.current.push({ id: Date.now(), x: 90, y: 80 + Math.random() * 140, vx: 115 * launchSpeedScale, vy: (Math.random() - 0.5) * 60, trail: [], escaped: false, crashed: false }); setProbeCount(probesRef.current.length); }} className="py-2 bg-[#00FF66] text-black font-bold border border-black cursor-pointer">+ Quick Launch</button>
                <button type="button" onClick={() => { probesRef.current = []; setProbeCount(0); }} className="py-2 bg-canvas-sub text-white font-bold border border-black cursor-pointer inline-flex items-center justify-center gap-1"><RotateCcw className="w-3.5 h-3.5" /> Clear</button>
              </div>
            </>
          )}

          {subTab === 'ripple-tank' && (
            <>
              <ThresholdSlider label="Oscillator Frequency" value={rippleFreqHz} min={0.6} max={6.0} step={0.2} unit="Hz" onChange={setRippleFreqHz} zones={[{ upTo: 6.0, label: 'Wave Nodes', tone: 'nominal', meaning: 'Higher frequency creates finer interference bands.' }]} />
              <ThresholdSlider label="Wave Propagation Speed" value={rippleSpeedPx} min={35} max={220} step={5} unit="px/s" onChange={setRippleSpeedPx} zones={[{ upTo: 220, label: `λ = ${Math.round(rippleSpeedPx / rippleFreqHz)} px`, tone: 'discovery', meaning: 'Controls wavelength spacing cleanly.' }]} />
              <ThresholdSlider label="Basin Water Damping" value={rippleDamp} min={0} max={5.0} step={0.2} unit="×" onChange={setRippleDamp} zones={[{ upTo: 5.0, label: 'Decay Rate', tone: 'caution', meaning: 'Higher viscosity damps waves near borders.' }]} />
              <button type="button" onClick={() => setRippleSources([{ x: 255, y: 155, phaseOffset: 0 }, { x: 395, y: 155, phaseOffset: 0 }])} className="w-full py-2 bg-canvas-sub hover:bg-black text-white font-mono text-xs border border-black cursor-pointer inline-flex items-center justify-center gap-1">
                <RotateCcw className="w-3.5 h-3.5" /> Reset to Twin Slit Sources
              </button>
            </>
          )}

          {subTab === 'coulomb-field' && (
            <>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <button type="button" onClick={() => setBrushSign(1)} className={`py-2 border border-black font-bold cursor-pointer ${brushSign > 0 ? 'bg-cern-cyan text-black' : 'bg-canvas-sub text-white'}`}>Brush: +q Repeller</button>
                <button type="button" onClick={() => setBrushSign(-1)} className={`py-2 border border-black font-bold cursor-pointer ${brushSign < 0 ? 'bg-cern-magenta text-white' : 'bg-canvas-sub text-white'}`}>Brush: −q Attractor</button>
              </div>
              <ThresholdSlider label="Electrode Charge Strength" value={chargePower} min={0.4} max={4.0} step={0.2} unit="×q" onChange={setChargePower} zones={[{ upTo: 4.0, label: 'Deflection Force', tone: 'nominal', meaning: 'Stronger charge bends protons tighter.' }]} />
              <ThresholdSlider label="Proton Cannon Exit Speed" value={cannonSpeed} min={60} max={280} step={10} unit="px/s" onChange={setCannonSpeed} zones={[{ upTo: 280, label: 'Magnetic/Electric Stiffness', tone: 'discovery', meaning: 'Faster protons resist bending cleanly.' }]} />
              <button type="button" onClick={() => { setCharges([{ id: 1, x: 300, y: 105, qSign: 1 }, { id: 2, x: 390, y: 215, qSign: -1 }]); ionsRef.current = []; }} className="w-full py-2 bg-canvas-sub hover:bg-black text-white font-mono text-xs border border-black cursor-pointer inline-flex items-center justify-center gap-1">
                <RotateCcw className="w-3.5 h-3.5" /> Reset Electrodes &amp; Ions
              </button>
            </>
          )}

          {subTab === 'cosmic-muons' && (
            <>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <button type="button" onClick={() => setMuonRelOn(true)} className={`py-2 border border-black font-bold cursor-pointer ${muonRelOn ? 'bg-[#00FF66] text-black' : 'bg-canvas-sub text-white'}`}>With Relativity (ON)</button>
                <button type="button" onClick={() => setMuonRelOn(false)} className={`py-2 border border-black font-bold cursor-pointer ${!muonRelOn ? 'bg-rose-500 text-black' : 'bg-canvas-sub text-white'}`}>Classical (NO γ)</button>
              </div>
              <ThresholdSlider label="Muon Kinetic Energy" value={muonE} min={0.25} max={25} step={0.25} unit="GeV" onChange={setMuonE} zones={[{ upTo: 25, label: `γ = ${muonRes.lorentzGamma.toFixed(1)}× Boost`, tone: 'nominal', meaning: `Dilated lifetime = ${muonRes.dilatedLifetimeUs.toFixed(1)} μs.` }]} />
              <ThresholdSlider label="Sky Creation Altitude" value={muonAltKm} min={2} max={30} step={1} unit="km" onChange={setMuonAltKm} zones={[{ upTo: 30, label: `Survival = ${(muonRelOn ? muonRes.relativisticSurvivalPct : muonRes.classicalSurvivalPct).toFixed(1)}%`, tone: 'discovery', meaning: muonRes.verdictLabel }]} />
            </>
          )}

          {subTab === 'betatron-pong' && (
            <>
              <ThresholdSlider label="Quadrupole Focusing k" value={quadK} min={0.2} max={2.4} step={0.05} unit="k" onChange={setQuadK} thresholdValue={1.98} thresholdLabel="Blow-up Boundary" zones={[{ upTo: 1.98, label: 'Stable Focusing Band', tone: 'nominal', meaning: `Phase advance μ = ${betatronRes.phaseAdvanceDeg.toFixed(1)}°.` }, { upTo: 2.4, label: 'OVERFOCUSED BLOW-UP!', tone: 'critical', meaning: 'Trace |M| > 2 causes exponential loss!' }]} />
              <ThresholdSlider label="Steering Dipole Trim" value={trimMrad} min={-4} max={4} step={0.1} unit="mrad" onChange={setTrimMrad} zones={[{ upTo: 4, label: `Target Hit ${betatronRes.transmissionPct}%`, tone: betatronRes.transmissionPct >= 88 ? 'nominal' : 'caution', meaning: `Centroid at exit = ${betatronRes.beamCentroidOffsetMm.toFixed(1)} mm.` }]} />
              <ThresholdSlider label="Initial Beam Height Offset" value={beamOffMm} min={-18} max={18} step={0.5} unit="mm" onChange={setBeamOffMm} zones={[{ upTo: 18, label: 'Click Pipe Left to Aim', tone: 'discovery', meaning: 'Watch betatron oscillations focus cleanly.' }]} />
              <ThresholdSlider label="Collimator Pipe Aperture" value={apertureMm} min={10} max={36} step={2} unit="mm" onChange={setApertureMm} zones={[{ upTo: 36, label: 'Cleanance Margin', tone: 'nominal', meaning: 'Tighter jaws require sharper focusing.' }]} />
            </>
          )}

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula tex={guide.eq} displayMode />
          </div>
        </div>

        {/* Interactive Canvas Viewport */}
        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex items-center justify-between border-b border-black pb-2 text-xs font-mono">
            <span className="text-white font-semibold flex items-center gap-1.5">
              <Atom className="w-3.5 h-3.5 text-[#00FF66]" />
              <span>{PLAY_TABS.find((t) => t.id === subTab)?.label} — Interactive Toy Viewport</span>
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
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="w-full h-[340px] block cursor-crosshair touch-none"
              aria-label={`Interactive pointer canvas for ${subTab}`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black text-[11px] font-mono text-text-muted">
            <Link href="/simulations?module=mission-exam" className="text-cern-cyan hover:underline flex items-center gap-1">
              <Activity className="w-3.5 h-3.5" /> Test Your Skills in 150s Mission Exam →
            </Link>
            <span>Powered by @cern-x/sim-core/interactiveToys</span>
          </div>
        </div>
      </div>
    </div>
  );
};
