'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  calculateAirfoilLiftPolar,
  calculateChaosStep,
  calculateDoublePendulumChaos,
  calculateFluidVortexStreet,
  calculateSeismicTomography,
  calculateWavePacketUncertainty,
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
  drawShadedSphere,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  Activity,
  GitBranch,
  Globe,
  Pause,
  Play,
  Waves,
  Wind,
  type LucideIcon,
} from 'lucide-react';

export type WavesEarthSubTab = 'fourier-heisenberg' | 'chaos-lorenz' | 'seismic-core' | 'karman-cfd';

const WE_TABS: { id: WavesEarthSubTab; label: string; icon: LucideIcon }[] = [
  { id: 'fourier-heisenberg', label: 'Fourier & Heisenberg', icon: Waves },
  { id: 'chaos-lorenz', label: 'Chaos & Lorenz Attractor', icon: GitBranch },
  { id: 'seismic-core', label: 'Earth Seismic Shadow', icon: Globe },
  { id: 'karman-cfd', label: 'Karman Vortex Street CFD', icon: Wind },
];

export const WavesChaosEarthLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [subTab, setSubTabState] = useState<WavesEarthSubTab>('fourier-heisenberg');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sub = new URLSearchParams(window.location.search).get('sub') as WavesEarthSubTab | null;
    if (sub && WE_TABS.some((t) => t.id === sub)) {
      setSubTabState(sub);
    }
  }, []);

  const setSubTab = (id: WavesEarthSubTab) => {
    setSubTabState(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('module', 'waves-earth');
      url.searchParams.set('sub', id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  // Controls
  const [preset, setPreset] = useState<'square' | 'sawtooth' | 'gaussian'>('square');
  const [harmonicsN, setHarmonicsN] = useState<number>(7);
  const [spatialWidth, setSpatialWidth] = useState<number>(0.7);

  const [rhoLorenz, setRhoLorenz] = useState<number>(28);
  const [perturbExp, setPerturbExp] = useState<number>(-4);
  const [chaosSec, setChaosSec] = useState<number>(12);
  const [chaosMode, setChaosMode] = useState<'lorenz' | 'pendulum'>('pendulum');
  const [pendAngleDeg, setPendAngleDeg] = useState<number>(130);
  const [pendMassRatio, setPendMassRatio] = useState<number>(1.4);

  const [seismicWave, setSeismicWave] = useState<'P' | 'S'>('S');
  const [angularDeg, setAngularDeg] = useState<number>(122);

  const [flowSpeedMs, setFlowSpeedMs] = useState<number>(6.0);
  const [obstacleDiaM, setObstacleDiaM] = useState<number>(0.22);
  const [viscosityScale, setViscosityScale] = useState<number>(1.0);
  const [cfdMode, setCfdMode] = useState<'cylinder' | 'airfoil'>('cylinder');
  const [aoaDeg, setAoaDeg] = useState<number>(8);
  const [camberPct, setCamberPct] = useState<number>(4);

  const wp = useMemo(
    () => calculateWavePacketUncertainty(harmonicsN, spatialWidth, preset),
    [harmonicsN, spatialWidth, preset]
  );
  const chaos = useMemo(
    () => calculateChaosStep(rhoLorenz, perturbExp, chaosSec),
    [rhoLorenz, perturbExp, chaosSec]
  );
  const dblPend = useMemo(
    () => calculateDoublePendulumChaos(pendAngleDeg, pendMassRatio, Math.max(-4, perturbExp)),
    [pendAngleDeg, pendMassRatio, perturbExp]
  );
  const seismic = useMemo(
    () => calculateSeismicTomography(seismicWave, angularDeg),
    [seismicWave, angularDeg]
  );
  const cfd = useMemo(
    () => calculateFluidVortexStreet(flowSpeedMs, obstacleDiaM, viscosityScale),
    [flowSpeedMs, obstacleDiaM, viscosityScale]
  );
  const airfoil = useMemo(
    () => calculateAirfoilLiftPolar(aoaDeg, camberPct, Math.max(8, flowSpeedMs * 3)),
    [aoaDeg, camberPct, flowSpeedMs]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);
  const probePosRef = useRef<{ x: number; y: number } | null>(null);

  const handleWavesPointer = (e: React.PointerEvent<HTMLCanvasElement>, isClick: boolean) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 650;
    const ly = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 340;
    if (isClick && subTab === 'chaos-lorenz' && chaosMode === 'pendulum') {
      const px = 650 * 0.5, py = 340 * 0.47 - 48;
      const deg = Math.round(Math.abs((Math.atan2(lx - px, ly - py) * 180) / Math.PI));
      setPendAngleDeg(Math.max(25, Math.min(170, deg)));
      phaseRef.current = 0;
    } else if (isClick && subTab === 'seismic-core') {
      const cx = 650 * 0.5, cy = 340 * 0.47;
      const deg = Math.round(Math.abs((Math.atan2(lx - cx, -(ly - cy)) * 180) / Math.PI));
      setAngularDeg(Math.max(15, Math.min(180, deg)));
    } else if (!isClick && subTab === 'karman-cfd') {
      probePosRef.current = { x: lx, y: ly };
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
      if (isPlaying && !reduceMotion) raf = requestAnimationFrame(render);
      if (!visible) return;
      if (isPlaying && !reduceMotion) phaseRef.current += 2.0 * dt;

      const vp = setupHiDpiCanvas(canvas, 650, 340);
      if (!vp) return;
      const { ctx, width: w, height: h } = vp;
      const t = phaseRef.current;

      drawCernGridBackdrop(ctx, w, h, {
        accentColor: 'rgba(0, 229, 255, 0.06)',
        bgInner: '#081426',
        bgOuter: '#03060D',
        gridStep: 28,
        showScanlines: true,
      });

      const cy = h * 0.47;

      if (subTab === 'fourier-heisenberg') {
        // Left Rotating Fourier Epicycles tracing Waveform -> Right Heisenberg DeltaP Bell
        const epiCx = w * 0.2, epiR = 38;
        let xTip = epiCx, yTip = cy;
        const modes = preset === 'gaussian' ? 1 : Math.min(8, harmonicsN);
        for (let k = 1; k <= modes; k++) {
          const n = preset === 'square' ? 2 * k - 1 : k;
          const r = epiR / n;
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
          ctx.beginPath(); ctx.arc(xTip, yTip, r, 0, Math.PI * 2); ctx.stroke();
          const ang = n * t * 0.9;
          const nx = xTip + Math.cos(ang) * r;
          const ny = yTip + Math.sin(ang) * r;
          ctx.strokeStyle = '#00E5FF';
          ctx.beginPath(); ctx.moveTo(xTip, yTip); ctx.lineTo(nx, ny); ctx.stroke();
          xTip = nx; yTip = ny;
        }
        const wavePts = wp.fourierSamples.map((val, i) => ({
          x: w * 0.34 + (i / 60) * (w * 0.32),
          y: cy - val * 44,
        }));
        drawPhosphorCurve(ctx, wavePts, '#00E5FF', 2.2);

        const momPts = wp.momentumSamples.map((val, i) => ({
          x: w * 0.72 + (i / 60) * (w * 0.24),
          y: cy + 36 - val * 86,
        }));
        drawPhosphorCurve(ctx, momPts, '#FF0055', 2.0);
        // Live Heisenberg Delta-X & Delta-P uncertainty brackets
        const dxHalf = Math.max(12, Math.min(72, spatialWidth * 48));
        ctx.strokeStyle = 'rgba(0, 255, 102, 0.7)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - dxHalf, cy + 56);
        ctx.lineTo(w * 0.5 + dxHalf, cy + 56);
        ctx.stroke();
        drawCanvasTag(ctx, w * 0.5, cy + 72, `Δx = ${spatialWidth.toFixed(2)}`, '#00FF66', 'center');
        drawCanvasTag(ctx, w * 0.5, 24, 'SPACE ψ(x) vs MOMENTUM ϕ(p)', '#00E5FF', 'center');
        drawCanvasTag(ctx, w * 0.84, cy - 62, `Δp = ${wp.deltaPRatio.toFixed(2)}`, '#FF0055', 'center');
      } else if (subTab === 'chaos-lorenz') {
        if (chaosMode === 'lorenz') {
          // True twin RK4 integration of the Lorenz system with real initial perturbation δx₀ = 10^(-perturbExp)!
          const sigma = 10.0, beta = 8.0 / 3.0, rho = rhoLorenz;
          const deriv = (st: [number, number, number]): [number, number, number] => [
            sigma * (st[1] - st[0]),
            st[0] * (rho - st[2]) - st[1],
            st[0] * st[1] - beta * st[2],
          ];
          const rk4 = (st: [number, number, number], dt: number): [number, number, number] => {
            const k1 = deriv(st);
            const k2 = deriv([st[0] + 0.5 * dt * k1[0], st[1] + 0.5 * dt * k1[1], st[2] + 0.5 * dt * k1[2]]);
            const k3 = deriv([st[0] + 0.5 * dt * k2[0], st[1] + 0.5 * dt * k2[1], st[2] + 0.5 * dt * k2[2]]);
            const k4 = deriv([st[0] + dt * k3[0], st[1] + dt * k3[1], st[2] + dt * k3[2]]);
            return [
              st[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
              st[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
              st[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
            ];
          };
          const steps = 420;
          const dt = 0.014;
          const eps = Math.pow(10, -perturbExp);
          let a: [number, number, number] = [1.0, 1.0, 1.0];
          let b: [number, number, number] = [1.0 + eps, 1.0, 1.0];
          const trajA: { x: number; y: number }[] = [];
          const trajB: { x: number; y: number }[] = [];
          const cx = w * 0.5, scale = 4.6;
          for (let i = 0; i < steps; i++) {
            a = rk4(a, dt);
            b = rk4(b, dt);
            trajA.push({ x: cx + a[0] * scale, y: cy + 54 - a[2] * (scale * 0.65) });
            trajB.push({ x: cx + b[0] * scale, y: cy + 54 - b[2] * (scale * 0.65) });
          }
          drawPhosphorCurve(ctx, trajA, '#00E5FF', 1.6, 0.72);
          drawPhosphorCurve(ctx, trajB, '#FF0055', 1.4, 0.68);
          const idx = Math.floor((t * 34) % (steps - 1));
          drawAdditiveGlowDot(ctx, trajA[idx].x, trajA[idx].y, 12, '0, 229, 255', 0.95);
          drawAdditiveGlowDot(ctx, trajB[idx].x, trajB[idx].y, 12, '255, 0, 85', 0.95);
          const sepPx = Math.hypot(trajA[idx].x - trajB[idx].x, trajA[idx].y - trajB[idx].y);
          drawCanvasTag(ctx, cx, 24, `TWIN RK4 LORENZ ρ=${rhoLorenz} · δ₀=1e-${perturbExp} · Δ=${(sepPx / scale).toFixed(2)}`, '#FFE600', 'center');
        } else {
          // Twin RK4 Double Pendulum Chaos Visualization!
          const px = w * 0.5, py = cy - 48, armScale = 52;
          const frames = dblPend.frames;
          const idx = Math.floor(((t * 14) % frames.length));
          const fr = frames[idx];

          // Tip history trails
          const trailStart = Math.max(0, idx - 34);
          const trA = frames.slice(trailStart, idx + 1).map((f) => ({ x: px + f.x2A * armScale, y: py + f.y2A * armScale }));
          const trB = frames.slice(trailStart, idx + 1).map((f) => ({ x: px + f.x2B * armScale, y: py + f.y2B * armScale }));
          if (trA.length > 1) drawPhosphorCurve(ctx, trA, '#00E5FF', 1.8, 0.72);
          if (trB.length > 1) drawPhosphorCurve(ctx, trB, '#FF0055', 1.8, 0.72);

          // Pendulum B (Perturbed - Magenta)
          drawPhosphorCurve(ctx, [{ x: px, y: py }, { x: px + fr.x1B * armScale, y: py + fr.y1B * armScale }, { x: px + fr.x2B * armScale, y: py + fr.y2B * armScale }], '#FF0055', 2.4, 0.85);
          drawAdditiveGlowDot(ctx, px + fr.x1B * armScale, py + fr.y1B * armScale, 7, '255, 0, 85', 0.85);
          drawAdditiveGlowDot(ctx, px + fr.x2B * armScale, py + fr.y2B * armScale, 9, '255, 0, 85', 0.95);

          // Pendulum A (Nominal - Cyan) with shaded metallic pivot & bobs
          drawPhosphorCurve(ctx, [{ x: px, y: py }, { x: px + fr.x1A * armScale, y: py + fr.y1A * armScale }, { x: px + fr.x2A * armScale, y: py + fr.y2A * armScale }], '#00E5FF', 2.6, 0.95);
          drawShadedSphere(ctx, px, py, 5.5, '#94A3B8');
          drawShadedSphere(ctx, px + fr.x1A * armScale, py + fr.y1A * armScale, 6.2, '#00E5FF');
          drawShadedSphere(ctx, px + fr.x2A * armScale, py + fr.y2A * armScale, 7.5, '#FFE600');
          drawCanvasTag(ctx, px, 24, `TWIN DOUBLE PENDULUM · t=${fr.t.toFixed(1)}s · Δr=${fr.separationM.toFixed(2)} m`, '#FFE600', 'center');
        }
      } else if (subTab === 'seismic-core') {
        const cx = w * 0.5, rEarth = 104, rOuterCore = 56, rInnerCore = 22;
        drawShadedSphere(ctx, cx, cy, rEarth, '#0F172A', '#334155', '#38BDF8');
        // Highlight 104-180 deg S-wave core shadow wedge subtly
        ctx.fillStyle = seismicWave === 'S' ? 'rgba(239, 68, 68, 0.14)' : 'rgba(56, 189, 248, 0.08)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, rEarth - 2, 0.25, Math.PI - 0.25);
        ctx.closePath();
        ctx.fill();

        const coreGrad = ctx.createRadialGradient(cx, cy, rInnerCore, cx, cy, rOuterCore);
        coreGrad.addColorStop(0, 'rgba(251, 146, 60, 0.6)');
        coreGrad.addColorStop(1, 'rgba(239, 68, 68, 0.24)');
        ctx.fillStyle = coreGrad; ctx.strokeStyle = '#FB923C';
        ctx.beginPath(); ctx.arc(cx, cy, rOuterCore, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawAdditiveGlowDot(ctx, cx, cy, rInnerCore, '254, 240, 138', 0.8);

        // Multiple mantle/core seismic rays fan + primary station ray
        for (const degFan of [40, 75, 102, 165]) {
          const rf = ((degFan - 90) * Math.PI) / 180;
          const fx = cx + Math.cos(rf) * rEarth, fy = cy + Math.sin(rf) * rEarth;
          const hitsCore = degFan > 104 && seismicWave === 'S';
          drawPhosphorCurve(ctx, [{ x: cx, y: cy - rEarth }, hitsCore ? { x: cx, y: cy - rOuterCore } : { x: fx, y: fy }], hitsCore ? 'rgba(239, 68, 68, 0.28)' : 'rgba(56, 189, 248, 0.28)', 1.0);
        }

        // Quake Epicenter at top (0 deg) + Expanding Seismic Wavefront Ripples + Active Station
        const epX = cx, epY = cy - rEarth;
        for (let wr = 0; wr < 3; wr++) {
          const waveR = 14 + ((t * 36 + wr * 55) % (rEarth * 1.8));
          ctx.strokeStyle = seismicWave === 'S' ? 'rgba(251, 146, 60, 0.28)' : 'rgba(0, 229, 255, 0.28)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(epX, epY, waveR, 0.2, Math.PI - 0.2);
          ctx.stroke();
        }
        const radStat = ((angularDeg - 90) * Math.PI) / 180;
        const stX = cx + Math.cos(radStat) * rEarth, stY = cy + Math.sin(radStat) * rEarth;
        drawAdditiveGlowDot(ctx, epX, epY, 12, '255, 230, 0', 0.95);
        drawAdditiveGlowDot(ctx, stX, stY, 12, seismic.inShadowZone ? '255, 0, 85' : '0, 255, 102', 0.95);

        const rayMidX = seismic.inShadowZone && seismicWave === 'S' ? cx : (epX + stX) * 0.5;
        const rayMidY = seismic.inShadowZone && seismicWave === 'S' ? cy - rOuterCore : (epY + stY) * 0.5;
        drawPhosphorCurve(ctx, [{ x: epX, y: epY }, { x: rayMidX, y: rayMidY }, ...(seismic.inShadowZone && seismicWave === 'S' ? [] : [{ x: stX, y: stY }])], seismic.inShadowZone ? '#EF4444' : '#00FF66', 2.4);
        drawCanvasTag(ctx, stX, stY + 14, `${angularDeg}° STATION`, seismic.inShadowZone ? '#EF4444' : '#00FF66', 'center');
      } else if (subTab === 'karman-cfd') {
        if (cfdMode === 'cylinder') {
          const cylX = w * 0.24, cylR = Math.max(12, Math.min(34, obstacleDiaM * 85));
          ctx.fillStyle = '#E2E8F0';
          ctx.strokeStyle = '#00E5FF';
          ctx.beginPath(); ctx.arc(cylX, cy, cylR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

          // Alternating glowing counter-rotating Karman vortex eddies (+ω cyan, -ω magenta)
          if (cfd.wakeRegime !== 'CREEPING / LAMINAR ATTACHED') {
            for (let v = 0; v < 7; v++) {
              const vx = cylX + 38 + ((v * 68 + t * (28 + flowSpeedMs * 3)) % (w - cylX - 60));
              const sign = v % 2 === 0 ? 1 : -1;
              const vy = cy + sign * 24;
              drawAdditiveGlowDot(ctx, vx, vy, 12, sign > 0 ? '0, 229, 255' : '255, 0, 85', 0.55);
              ctx.strokeStyle = sign > 0 ? '#00E5FF' : '#FF0055';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(vx, vy, 9, t * sign * 3, t * sign * 3 + Math.PI * 1.35);
              ctx.stroke();
            }
          }

          for (let s = -3; s <= 3; s++) {
            const baseY = cy + s * 28;
            const pts = Array.from({ length: 32 }, (_, i) => {
              const x = 24 + (i / 31) * (w - 48);
              const past = Math.max(0, x - cylX);
              const amp = cfd.wakeRegime === 'CREEPING / LAMINAR ATTACHED' ? 0 : Math.min(26, past * 0.14);
              const yOff = x > cylX ? Math.sin(x * 0.085 - t * (1.2 + cfd.sheddingFreqHz * 0.05) + s * 0.4) * amp : 0;
              return { x, y: baseY + yOff };
            });
            drawPhosphorCurve(ctx, pts, Math.abs(s) <= 1 ? '#00E5FF' : 'rgba(148, 163, 184, 0.5)', Math.abs(s) <= 1 ? 1.8 : 1.0);
          }
          drawCanvasTag(ctx, cylX, cy - cylR - 14, `Re = ${Math.round(cfd.reynoldsNumber).toLocaleString()}`, '#FFE600', 'center');
        } else {
          // Left: Cambered NACA Airfoil Cross-Section + Pitching AoA + Separated Wake
          const ax = w * 0.3, cord = 120;
          const aoaRad = (-aoaDeg * Math.PI) / 180;
          const stalled = airfoil.flowRegime === 'DEEP AERODYNAMIC STALL';

          for (let s = -3; s <= 3; s++) {
            const baseY = cy + s * 24;
            const pts = Array.from({ length: 28 }, (_, i) => {
              const u = i / 27;
              const x = 18 + u * (w * 0.54);
              const dist = Math.exp(-Math.pow((x - ax) / 85, 2));
              const upwash = s < 0 ? -camberPct * 1.4 - Math.max(0, aoaDeg) * 0.5 : Math.max(0, aoaDeg) * 0.35;
              const turb = stalled && x > ax && s <= 0 ? Math.sin(x * 0.16 - t * 6 + s) * 14 : 0;
              return { x, y: baseY + dist * upwash + (x > ax ? (aoaDeg * 0.45 * (x - ax)) / 100 : 0) + turb };
            });
            drawPhosphorCurve(ctx, pts, stalled && s <= 0 ? '#EF4444' : '#00E5FF', 1.6, 0.82);
          }

          ctx.save();
          ctx.translate(ax, cy);
          ctx.rotate(aoaRad);
          ctx.fillStyle = '#E2E8F0';
          ctx.strokeStyle = stalled ? '#EF4444' : '#00FF66';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-cord * 0.45, 0);
          ctx.quadraticCurveTo(-cord * 0.1, -14 - camberPct * 2, cord * 0.55, 0);
          ctx.quadraticCurveTo(-cord * 0.1, 8, -cord * 0.45, 0);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
          drawCanvasTag(ctx, ax, 26, `AoA = ${aoaDeg}° · CL = ${airfoil.liftCoeffCl.toFixed(2)} · L/D = ${airfoil.liftToDragRatio.toFixed(1)}`, stalled ? '#EF4444' : '#00FF66', 'center');

          // Right: Live CL(alpha) Polar Curve Inset
          const px0 = w * 0.62, pw = w - px0 - 20, py0 = 56, ph = h - 122;
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
          ctx.strokeRect(px0, py0, pw, ph);
          const polarPts = airfoil.polarCurve.map((p) => ({
            x: px0 + ((p.deg + 8) / 34) * pw,
            y: py0 + ph - Math.min(1, Math.max(0, (p.cl + 0.3) / 2.3)) * ph,
          }));
          drawPhosphorCurve(ctx, polarPts, '#FFE600', 2.0);
          const curDotX = px0 + ((aoaDeg + 8) / 34) * pw;
          const curDotY = py0 + ph - Math.min(1, Math.max(0, (airfoil.liftCoeffCl + 0.3) / 2.3)) * ph;
          drawAdditiveGlowDot(ctx, curDotX, curDotY, 10, stalled ? '239, 68, 68' : '0, 255, 102', 0.95);
          drawCanvasTag(ctx, px0 + pw * 0.5, 26, 'NACA POLAR CURVE CL(α)', '#FFE600', 'center');
        }
      }

      const stripTop = h - 46;
      if (subTab === 'karman-cfd' && probePosRef.current) {
        const px = (probePosRef.current.x / 650) * w;
        const py = (probePosRef.current.y / 340) * h;
        if (py < stripTop) {
          // Real 2D potential-flow speed around cylinder + vortex wake deficit
          const cylX = w * 0.28;
          const cylR = 26;
          const dx = px - cylX;
          const dy = py - cy;
          const r2 = dx * dx + dy * dy;
          let localV = flowSpeedMs;
          if (r2 < cylR * cylR * 1.02) {
            localV = 0; // inside solid cylinder body
          } else {
            const R2 = cylR * cylR;
            const vr = 1 - (R2 * (dx * dx - dy * dy)) / (r2 * r2);
            const vt = (-2 * R2 * dx * dy) / (r2 * r2);
            localV = flowSpeedMs * Math.hypot(vr, vt);
            if (dx > cylR && Math.abs(dy) < cylR * 1.35) {
              const wakeFade = Math.exp(-(dx - cylR) / 180) * Math.exp(-(dy * dy) / (cylR * cylR * 0.9));
              localV *= Math.max(0.22, 1 - 0.55 * wakeFade);
            }
          }
          drawAdditiveGlowDot(ctx, px, py, 8, '255, 230, 0', 0.9);
          drawCanvasTag(ctx, px, Math.max(22, py - 16), `PROBE v=${localV.toFixed(1)} m/s`, '#FFE600', 'center');
        }
      }
      ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
      ctx.fillRect(14, stripTop, w - 28, 32);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
      ctx.strokeRect(14, stripTop, w - 28, 32);
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 9.5px monospace';
      ctx.textAlign = 'left';
      const bot =
        subTab === 'fourier-heisenberg'
          ? `PRESET: ${preset.toUpperCase()} (${harmonicsN} MODES) · Δx·Δp = ${wp.uncertaintyProductHbarOver2.toFixed(2)} ħ/2`
          : subTab === 'chaos-lorenz'
          ? chaosMode === 'lorenz'
            ? `LYAPUNOV λ = ${chaos.lyapunovExponentPerS.toFixed(2)} s⁻¹ · CHAOTIC: ${chaos.chaoticOnset ? 'YES (ATTRACTOR BUTTERFLY)' : 'LAMINAR POINT'}`
            : `TWIN DOUBLE PENDULUM · PEAK SEPARATION = ${dblPend.peakTipSeparationM.toFixed(2)} m · AVG |ω| = ${dblPend.meanAngularSpeedRadS.toFixed(1)} rad/s`
          : subTab === 'seismic-core'
          ? `${seismic.coreTransmissionStatus} · TRAVEL ≈ ${seismic.travelTimeMin.toFixed(1)} min`
          : cfdMode === 'cylinder'
          ? `${cfd.wakeRegime} · St = ${cfd.strouhalNumber.toFixed(2)} · VORTEX SHED = ${cfd.sheddingFreqHz.toFixed(1)} Hz`
          : `AIRFOIL ${airfoil.flowRegime} · CL = ${airfoil.liftCoeffCl.toFixed(2)} · CD = ${airfoil.dragCoeffCd.toFixed(3)} · L/D = ${airfoil.liftToDragRatio.toFixed(1)}`;
      ctx.fillText(bot, 22, stripTop + 20);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [subTab, isPlaying, reduceMotion, preset, harmonicsN, spatialWidth, wp, chaos, chaosMode, dblPend, rhoLorenz, perturbExp, seismicWave, angularDeg, seismic, cfd, cfdMode, airfoil, aoaDeg, camberPct, flowSpeedMs, obstacleDiaM]);

  return (
    <div className="space-y-5">
      <Eli5Card
        betContextId="waves-earth"
        title="ELI5: Fourier Epicycles, Heisenberg Limits, Chaos Butterflies, Earth Core & Wind Vortices"
        analogy="Any jagged square sound or radio signal is actually just smooth sine waves added together (Fourier), squeezing a particle tighter explodes its speed uncertainty (Heisenberg), earthquakes expose Earth's liquid outer core because S-waves cannot travel through liquid, and fast airflow sheds swirling Karman vortices!"
        keyPoints={[
          'S-Wave Shear Shadow (>104°) across the globe proved Earth’s outer iron core is completely molten liquid.',
          'Strouhal number St ≈ 0.20 predicts the singing oscillation frequency behind telephone wires and bridge piers.',
        ]}
        whatToTry="Switch across all 4 Wave, Chaos & Earth simulations below and slide Harmonics, Lorenz ρ, Earthquake Station Angle, or Flow Speed!"
        citationLabel="Fourier Series, Heisenberg Robertson Inequality, Gutenberg Seismic Shadow & Karman Strouhal"
      />

      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          {WE_TABS.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button key={t.id} type="button" onClick={() => setSubTab(t.id)} className={`px-2.5 py-2 border-2 border-black inline-flex items-center gap-1.5 cursor-pointer ${active ? 'bg-cern-cyan text-black font-semibold' : 'bg-canvas-sub text-text-secondary hover:text-white'}`}>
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
          {subTab === 'fourier-heisenberg' && (
            <>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                {(['square', 'sawtooth', 'gaussian'] as const).map((pr) => (
                  <button key={pr} type="button" onClick={() => setPreset(pr)} className={`py-2 px-1 border border-black uppercase cursor-pointer ${preset === pr ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}>{pr}</button>
                ))}
              </div>
              <ThresholdSlider label="Fourier Harmonics (N)" value={harmonicsN} min={1} max={25} step={1} unit="terms" onChange={setHarmonicsN} zones={[{ upTo: 25, label: 'Harmonic Sum', tone: 'nominal', meaning: 'More terms sharpen corners.' }]} />
              <ThresholdSlider label="Position Packet Width (Δx)" value={spatialWidth} min={0.25} max={2.5} step={0.05} unit="σ" onChange={setSpatialWidth} zones={[{ upTo: 2.5, label: 'Fourier Reciprocity', tone: 'discovery', meaning: `Momentum spread Δp = ${wp.deltaPRatio.toFixed(2)}.` }]} />
            </>
          )}

          {subTab === 'chaos-lorenz' && (
            <>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <button type="button" onClick={() => setChaosMode('pendulum')} className={`py-2 border border-black cursor-pointer ${chaosMode === 'pendulum' ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}>Double Pendulum</button>
                <button type="button" onClick={() => setChaosMode('lorenz')} className={`py-2 border border-black cursor-pointer ${chaosMode === 'lorenz' ? 'bg-amber-300 text-black font-bold' : 'bg-canvas-sub text-white'}`}>Lorenz Butterfly</button>
              </div>
              {chaosMode === 'lorenz' ? (
                <>
                  <ThresholdSlider label="Lorenz Rayleigh Drive (ρ)" value={rhoLorenz} min={12} max={42} step={1} unit="ρ" onChange={setRhoLorenz} thresholdValue={24.74} thresholdLabel="Chaos Threshold" zones={[{ upTo: 24.7, label: 'Steady Fixed Point', tone: 'nominal', meaning: 'Trajectories spiral calmly to rest.' }, { upTo: 42, label: 'Butterfly Chaos!', tone: 'critical', meaning: `Lyapunov λ = ${chaos.lyapunovExponentPerS.toFixed(2)} s⁻¹.` }]} />
                  <ThresholdSlider label="Initial Separation 10^x m" value={perturbExp} min={-7} max={-2} step={0.5} unit="" onChange={setPerturbExp} zones={[{ upTo: -2, label: 'Micro-Perturbation', tone: 'discovery', meaning: `Exponential divergence after ${chaosSec}s = ${chaos.divergenceMeters.toFixed(2)} m.` }]} />
                  <ThresholdSlider label="Integration Time Window" value={chaosSec} min={2} max={22} step={1} unit="s" onChange={setChaosSec} zones={[{ upTo: 22, label: 'Forecast Horizon', tone: 'nominal', meaning: 'Shows butterfly exponential sensitivity.' }]} />
                </>
              ) : (
                <>
                  <ThresholdSlider label="Initial Drop Angle (θ₀)" value={pendAngleDeg} min={25} max={170} step={5} unit="°" onChange={setPendAngleDeg} thresholdValue={55} thresholdLabel="Chaotic Overturn" zones={[{ upTo: 54, label: 'Quasi-Periodic', tone: 'nominal', meaning: 'Low energy stays bounded and regular.' }, { upTo: 170, label: 'Chaotic Somersaults!', tone: 'critical', meaning: `Peak tip divergence = ${dblPend.peakTipSeparationM.toFixed(2)} m.` }]} />
                  <ThresholdSlider label="Lower / Upper Bob Mass Ratio" value={pendMassRatio} min={0.4} max={3.0} step={0.2} unit="m₂/m₁" onChange={setPendMassRatio} zones={[{ upTo: 3.0, label: 'Coupled Torque', tone: 'discovery', meaning: `Mean |ω| = ${dblPend.meanAngularSpeedRadS.toFixed(1)} rad/s.` }]} />
                  <ThresholdSlider label="Perturbation Δθ₀ (10^x deg)" value={perturbExp} min={-4} max={0} step={0.5} unit="" onChange={setPerturbExp} zones={[{ upTo: 0, label: 'Butterfly Split', tone: 'nominal', meaning: `Cyan & Magenta arms diverge via RK4 dynamics.` }]} />
                </>
              )}
            </>
          )}

          {subTab === 'seismic-core' && (
            <>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <button type="button" onClick={() => setSeismicWave('P')} className={`py-2 border border-black cursor-pointer ${seismicWave === 'P' ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}>P-Wave (Compression)</button>
                <button type="button" onClick={() => setSeismicWave('S')} className={`py-2 border border-black cursor-pointer ${seismicWave === 'S' ? 'bg-amber-300 text-black font-bold' : 'bg-canvas-sub text-white'}`}>S-Wave (Shear)</button>
              </div>
              <ThresholdSlider label="Station Distance From Quake" value={angularDeg} min={15} max={180} step={2} unit="°" onChange={setAngularDeg} thresholdValue={104} thresholdLabel="104° Core Grazing" zones={[{ upTo: 103, label: 'Direct Mantle Path', tone: 'nominal', meaning: 'P & S waves both reach seismograph.' }, { upTo: 180, label: seismic.inShadowZone ? 'CORE SHADOW!' : 'PKP Refracted', tone: seismic.inShadowZone ? 'critical' : 'discovery', meaning: seismic.coreTransmissionStatus }]} />
            </>
          )}

          {subTab === 'karman-cfd' && (
            <>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <button type="button" onClick={() => setCfdMode('cylinder')} className={`py-2 border border-black cursor-pointer ${cfdMode === 'cylinder' ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}>Karman Cylinder</button>
                <button type="button" onClick={() => setCfdMode('airfoil')} className={`py-2 border border-black cursor-pointer ${cfdMode === 'airfoil' ? 'bg-amber-300 text-black font-bold' : 'bg-canvas-sub text-white'}`}>Airfoil Lift Polar</button>
              </div>
              {cfdMode === 'cylinder' ? (
                <>
                  <ThresholdSlider label="Wind Tunnel Flow Speed (V)" value={flowSpeedMs} min={0.4} max={35} step={0.4} unit="m/s" onChange={setFlowSpeedMs} zones={[{ upTo: 35, label: cfd.wakeRegime, tone: 'nominal', meaning: `Shedding freq f = ${cfd.sheddingFreqHz.toFixed(1)} Hz.` }]} />
                  <ThresholdSlider label="Cylinder Obstacle Diameter (D)" value={obstacleDiaM} min={0.08} max={0.6} step={0.02} unit="m" onChange={setObstacleDiaM} zones={[{ upTo: 0.6, label: 'Bluff Body', tone: 'discovery', meaning: `Re = ${Math.round(cfd.reynoldsNumber).toLocaleString()}.` }]} />
                  <ThresholdSlider label="Fluid Viscosity Multiplier" value={viscosityScale} min={0.5} max={40} step={0.5} unit="×" onChange={setViscosityScale} zones={[{ upTo: 40, label: 'Re Damping', tone: 'caution', meaning: 'High viscosity suppresses Karman shedding!' }]} />
                </>
              ) : (
                <>
                  <ThresholdSlider label="Angle of Attack (α)" value={aoaDeg} min={-8} max={26} step={1} unit="°" onChange={setAoaDeg} thresholdValue={Math.round(14.5 + camberPct * 0.35)} thresholdLabel="Stall AoA" zones={[{ upTo: Math.round(14 + camberPct * 0.35), label: airfoil.flowRegime, tone: 'nominal', meaning: `CL = ${airfoil.liftCoeffCl.toFixed(2)} · L/D = ${airfoil.liftToDragRatio.toFixed(1)}.` }, { upTo: 26, label: 'STALL BOUNDARY SEPARATION!', tone: 'critical', meaning: `CL collapses & drag spikes (${airfoil.dragCoeffCd.toFixed(3)}).` }]} />
                  <ThresholdSlider label="NACA Wing Camber (%)" value={camberPct} min={0} max={8} step={0.5} unit="%" onChange={setCamberPct} zones={[{ upTo: 8, label: 'Zero-Lift Shift', tone: 'discovery', meaning: 'Higher camber generates lift even at 0° pitch.' }]} />
                </>
              )}
            </>
          )}

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula
              tex={
                subTab === 'fourier-heisenberg'
                  ? '\\Delta x\\,\\Delta p \\ge \\frac{\\hbar}{2}, \\qquad f(x) = \\sum_n b_n\\sin(n x)'
                  : subTab === 'chaos-lorenz'
                  ? '\\|\\delta\\mathbf{x}(t)\\| \\approx \\|\\delta\\mathbf{x}_0\\|\\,e^{\\lambda t}'
                  : subTab === 'seismic-core'
                  ? 'v_P = \\sqrt{\\frac{K + \\frac{4}{3}\\mu}{\\rho}}, \\qquad v_S = \\sqrt{\\frac{\\mu}{\\rho}} \\xrightarrow{\\mu_{\\text{liq}}=0} 0'
                  : 'Re = \\frac{V D}{\\nu}, \\qquad f_{\\text{vortex}} = St\\,\\frac{V}{D}\\ (St\\approx 0.20)'
              }
              displayMode
            />
          </div>
        </div>

        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex items-center justify-between border-b border-black pb-2 text-xs font-mono">
            <span className="text-white font-semibold flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cern-cyan" />
              <span>{WE_TABS.find((t) => t.id === subTab)?.label} — Simulation Viewport</span>
            </span>
            <button type="button" onClick={() => setIsPlaying((p) => !p)} className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-white border border-black cursor-pointer inline-flex items-center gap-1">
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          </div>
          <div className="border-2 border-black bg-[#03060D] overflow-hidden">
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => handleWavesPointer(e, true)}
              onPointerMove={(e) => handleWavesPointer(e, false)}
              onPointerLeave={() => {
                probePosRef.current = null;
              }}
              className="w-full h-[340px] block cursor-crosshair touch-none"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black text-[11px] font-mono text-text-muted">
            <Link href="/learn?tab=formulas" className="text-cern-cyan hover:underline">Open 19 Animated Formula Sims →</Link>
            <span>Powered by @cern-x/sim-core/spaceMissionsAndWaves</span>
          </div>
        </div>
      </div>
    </div>
  );
};
