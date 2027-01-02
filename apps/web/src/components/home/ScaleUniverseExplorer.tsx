'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  UNIVERSE_SCALE_LANDMARKS,
  findClosestScaleLandmark,
} from '@cern-x/sim-core';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawLuminousStarfield,
  drawPhosphorCurve,
  drawShadedSphere,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import { ArrowRight, Maximize2, Pause, Play, ZoomIn, ZoomOut } from 'lucide-react';

function regimeWeight(scale: number, min: number, max: number, fade = 3.0): number {
  if (scale >= min && scale <= max) return 1;
  const dist = scale < min ? min - scale : scale - max;
  return Math.max(0, 1 - dist / fade);
}

export const ScaleUniverseExplorer: React.FC = () => {
  const [logScale, setLogScale] = useState<number>(-15);
  const [autoFly, setAutoFly] = useState<boolean>(false);
  const eli5Mode = useGlobalStore((s) => s.eli5Mode);
  const userLevel = useGlobalStore((s) => s.userLevel);
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef<boolean>(true);
  const targetScaleRef = useRef<number>(logScale);
  const displayScaleRef = useRef<number>(logScale);
  const flyDirRef = useRef<number>(1);
  targetScaleRef.current = logScale;

  const active = findClosestScaleLandmark(logScale);

  const ratioToProton = Math.pow(10, logScale - -15);
  const ratioText =
    logScale < -15
      ? `1 / ${Math.pow(10, -15 - logScale).toExponential(1)} of a Proton`
      : logScale === -15
      ? 'Exact Proton Scale (10⁻¹⁵ m)'
      : `${ratioToProton.toExponential(1)} × larger than a Proton`;

  useEffect(() => {
    if (!autoFly || reduceMotion) return;
    const timer = window.setInterval(() => {
      setLogScale((prev) => {
        let next = prev + flyDirRef.current * 0.22;
        if (next >= 26.9) {
          next = 26.9;
          flyDirRef.current = -1;
        } else if (next <= -35) {
          next = -35;
          flyDirRef.current = 1;
        }
        return Number(next.toFixed(1));
      });
    }, 60);
    return () => window.clearInterval(timer);
  }, [autoFly, reduceMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const detach = observeOffscreenVisibility(canvas, (v) => {
      visibleRef.current = v;
    });

    let raf = 0;
    let phase = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduceMotion) phase += dt;

      // Damped exponential camera interpolation for silk-smooth 60 FPS zooming
      const target = targetScaleRef.current;
      const cur = displayScaleRef.current;
      const nextDisplay = reduceMotion
        ? target
        : cur + (target - cur) * Math.min(1, dt * 8.5);
      displayScaleRef.current = Math.abs(target - nextDisplay) < 0.01 ? target : nextDisplay;

      if (visibleRef.current) {
        const vp = setupHiDpiCanvas(canvas, 580, 268);
        if (vp) {
          const { ctx, width, height } = vp;
          const sc = displayScaleRef.current;
          const curLm = findClosestScaleLandmark(sc);

          drawCernGridBackdrop(ctx, width, height, {
            showCrosshair: true,
            gridStep: 28,
            accentColor: 'rgba(0, 229, 255, 0.065)',
          });

          drawLuminousStarfield(ctx, 0, 0, width, height, phase, 44, 31);

          const cx = width * 0.5;
          const cy = height * 0.5;
          const maxR = Math.min(width, height) * 0.44;

          // Continuous logarithmic zoom tunnels locked smoothly to sc
          const cycle = ((sc + 35) % 4 + 4) % 4 / 4;
          for (let ring = 0; ring < 6; ring++) {
            const norm = ((ring + 1 - cycle) / 6 + 1) % 1;
            const r = Math.max(6, Math.pow(norm, 1.35) * maxR);
            ctx.save();
            ctx.strokeStyle = curLm.accent;
            ctx.globalAlpha = Math.max(0.06, 0.55 * (1 - norm));
            ctx.lineWidth = 1.1 + (1 - norm) * 1.4;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // REGIME 1: Planck Length & Quantum Foam (-35 to -20)
          const wFoam = regimeWeight(sc, -35, -20, 4);
          if (wFoam > 0.02) {
            ctx.save();
            ctx.globalAlpha = wFoam;
            drawAdditiveGlowDot(ctx, cx, cy, maxR * 0.65, '192, 132, 252', 0.45);
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.45)';
            ctx.lineWidth = 1.25;
            const cols = 7;
            const rows = 5;
            const sxStep = 26;
            const syStep = 22;
            for (let gx = -cols; gx <= cols; gx++) {
              ctx.beginPath();
              for (let gy = -rows; gy <= rows; gy++) {
                const wave = Math.sin(phase * 3.1 + gx * 0.8 + gy * 0.7) * 5;
                const px = cx + gx * sxStep + wave;
                const py = cy + gy * syStep + Math.cos(phase * 2.5 - gx * 0.6 + gy * 0.9) * 5;
                if (gy === -rows) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
            }
            for (let f = 0; f < 10; f++) {
              const a = phase * 1.6 + f * 0.63;
              const rr = 22 + ((f * 17) % 68);
              drawAdditiveGlowDot(ctx, cx + Math.cos(a) * rr, cy + Math.sin(a * 1.3) * rr * 0.7, 9, '0, 229, 255', 0.8 * wFoam);
            }
            ctx.restore();
          }

          // REGIME 2: Quark-Gluon Nucleon & Electroweak Vertex (-20 to -12)
          const wQuark = regimeWeight(sc, -20, -12, 3.5);
          if (wQuark > 0.02) {
            ctx.save();
            ctx.globalAlpha = wQuark;
            const bagR = 54 + Math.sin(phase * 2.4) * 3;
            drawAdditiveGlowDot(ctx, cx, cy, bagR * 1.5, '0, 229, 255', 0.35);
            ctx.strokeStyle = 'rgba(0, 229, 255, 0.5)';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.arc(cx, cy, bagR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);

            const quarkPos: { x: number; y: number; rgb: string; hex: string }[] = [];
            for (let k = 0; k < 3; k++) {
              const ang = phase * 2.2 + (k * Math.PI * 2) / 3;
              const qx = cx + Math.cos(ang) * 28 + Math.sin(phase * 4 + k) * 4;
              const qy = cy + Math.sin(ang) * 28 + Math.cos(phase * 3.5 + k) * 4;
              quarkPos.push({
                x: qx,
                y: qy,
                rgb: k === 0 ? '255, 0, 85' : k === 1 ? '0, 255, 102' : '0, 229, 255',
                hex: k === 0 ? '#FF0055' : k === 1 ? '#00FF66' : '#00E5FF',
              });
            }
            // Sinusoidal Gluon Flux Springs between the 3 Quarks
            for (let k = 0; k < 3; k++) {
              const a = quarkPos[k];
              const b = quarkPos[(k + 1) % 3];
              const springPts: { x: number; y: number }[] = [];
              const nx = -(b.y - a.y);
              const ny = b.x - a.x;
              const norm = Math.hypot(nx, ny) || 1;
              for (let s = 0; s <= 18; s++) {
                const t = s / 18;
                const amp = Math.sin(t * Math.PI * 5 - phase * 9) * Math.sin(t * Math.PI) * 5.5;
                springPts.push({
                  x: a.x + (b.x - a.x) * t + (nx / norm) * amp,
                  y: a.y + (b.y - a.y) * t + (ny / norm) * amp,
                });
              }
              drawPhosphorCurve(ctx, springPts, '#FFE600', 1.4, wQuark * 0.85);
            }
            for (const qp of quarkPos) {
              drawAdditiveGlowDot(ctx, qp.x, qp.y, 17, qp.rgb, 0.95);
              drawShadedSphere(ctx, qp.x, qp.y, 7, qp.hex, '#FFFFFF');
            }
            ctx.restore();
          }

          // REGIME 3: Atomic Electron Orbitals (-12 to -3)
          const wAtom = regimeWeight(sc, -12, -3, 3.5);
          if (wAtom > 0.02) {
            ctx.save();
            ctx.globalAlpha = wAtom;
            drawAdditiveGlowDot(ctx, cx, cy, 42, '0, 255, 102', 0.3);
            for (let orb = 0; orb < 3; orb++) {
              const tilt = (orb * Math.PI) / 3 + phase * 0.25;
              ctx.strokeStyle = 'rgba(0, 255, 102, 0.55)';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.ellipse(cx, cy, 62, 22, tilt, 0, Math.PI * 2);
              ctx.stroke();

              const eAng = phase * (2.6 + orb * 0.55) + orb * 2.1;
              const ex0 = Math.cos(eAng) * 62;
              const ey0 = Math.sin(eAng) * 22;
              const ex = cx + ex0 * Math.cos(tilt) - ey0 * Math.sin(tilt);
              const ey = cy + ex0 * Math.sin(tilt) + ey0 * Math.cos(tilt);
              drawAdditiveGlowDot(ctx, ex, ey, 11, '0, 229, 255', 0.95);
            }
            drawAdditiveGlowDot(ctx, cx, cy, 16, '255, 230, 0', 0.95);
            drawShadedSphere(ctx, cx, cy, 7.5, '#FFE600', '#FFFFFF');
            ctx.restore();
          }

          // REGIME 4: CMS Solenoid & LHC 27 km Tunnel (-2 to +6.5)
          const wLhc = regimeWeight(sc, -2, 6.5, 3);
          if (wLhc > 0.02) {
            ctx.save();
            ctx.globalAlpha = wLhc;
            const ringR = 64;
            ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = '#00E5FF';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
            ctx.stroke();

            // 8 Octants + Counter-Rotating Proton Bunches
            for (let b = 0; b < 4; b++) {
              const a1 = phase * 3.4 + (b * Math.PI) / 2;
              const a2 = -phase * 3.4 + (b * Math.PI) / 2;
              drawAdditiveGlowDot(ctx, cx + Math.cos(a1) * ringR, cy + Math.sin(a1) * ringR, 12, '255, 230, 0', 0.95);
              drawAdditiveGlowDot(ctx, cx + Math.cos(a2) * ringR, cy + Math.sin(a2) * ringR, 12, '255, 0, 85', 0.95);
            }
            // Inner collision jet burst
            for (let j = 0; j < 6; j++) {
              const ja = (j * Math.PI) / 3 + Math.sin(phase) * 0.25;
              const rad = 14 + ((phase * 38 + j * 11) % 36);
              drawAdditiveGlowDot(ctx, cx + Math.cos(ja) * rad, cy + Math.sin(ja) * rad, 6, '0, 255, 102', 0.75);
            }
            ctx.restore();
          }

          // REGIME 5: Earth Magnetosphere & Planetary Scale (+6.5 to +11)
          const wEarth = regimeWeight(sc, 6.5, 11, 2.5);
          if (wEarth > 0.02) {
            ctx.save();
            ctx.globalAlpha = wEarth;
            // Van Allen magnetosphere arcs
            ctx.strokeStyle = 'rgba(0, 255, 102, 0.45)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(cx + 22, cy, 34, 48, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(cx - 22, cy, 34, 48, 0, 0, Math.PI * 2);
            ctx.stroke();
            drawAdditiveGlowDot(ctx, cx, cy, 46, '56, 189, 248', 0.55);
            drawShadedSphere(ctx, cx, cy, 26, '#0284C7', '#BAE6FD', '#00FF66');
            // LEO satellite orbiting
            const satA = phase * 1.9;
            drawAdditiveGlowDot(ctx, cx + Math.cos(satA) * 44, cy + Math.sin(satA) * 26, 9, '255, 230, 0', 1);
            ctx.restore();
          }

          // REGIME 6: Solar System Orrery (+11 to +17)
          const wSolar = regimeWeight(sc, 11, 17, 3);
          if (wSolar > 0.02) {
            ctx.save();
            ctx.globalAlpha = wSolar;
            drawAdditiveGlowDot(ctx, cx, cy, 34, '255, 230, 0', 0.9);
            drawShadedSphere(ctx, cx, cy, 13, '#FBBF24', '#FFFFFF');
            const planets = [
              { r: 28, spd: 2.8, sz: 3.5, col: '#94A3B8' },
              { r: 44, spd: 1.9, sz: 5, col: '#38BDF8' },
              { r: 64, spd: 1.2, sz: 4.5, col: '#F87171' },
              { r: 88, spd: 0.75, sz: 7, col: '#FBBF24' },
            ];
            for (const pl of planets) {
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.ellipse(cx, cy, pl.r, pl.r * 0.65, 0, 0, Math.PI * 2);
              ctx.stroke();
              const pa = phase * pl.spd + pl.r;
              const px = cx + Math.cos(pa) * pl.r;
              const py = cy + Math.sin(pa) * pl.r * 0.65;
              drawShadedSphere(ctx, px, py, pl.sz, pl.col, '#FFFFFF');
            }
            ctx.restore();
          }

          // REGIME 7: Milky Way Spiral & Cosmic Web (+17 to +27)
          const wCosmos = regimeWeight(sc, 17, 27, 3.5);
          if (wCosmos > 0.02) {
            ctx.save();
            ctx.globalAlpha = wCosmos;
            drawAdditiveGlowDot(ctx, cx, cy, 48, '192, 132, 252', 0.7);
            for (let arm = 0; arm < 2; arm++) {
              const armPts: { x: number; y: number }[] = [];
              for (let s = 0; s < 38; s++) {
                const t = s / 38;
                const ang = arm * Math.PI + t * Math.PI * 2.5 + phase * 0.35;
                const rArm = 6 + t * 76;
                armPts.push({
                  x: cx + Math.cos(ang) * rArm,
                  y: cy + Math.sin(ang) * rArm * 0.62,
                });
              }
              drawPhosphorCurve(ctx, armPts, curLm.accent, 1.8, wCosmos * 0.85);
            }
            // Outer Cosmic Filament Nodes
            if (sc > 22) {
              const filWeight = Math.min(1, (sc - 22) / 4);
              const nodes = [
                { x: cx - 110, y: cy - 50 },
                { x: cx + 115, y: cy - 42 },
                { x: cx - 95, y: cy + 56 },
                { x: cx + 102, y: cy + 54 },
              ];
              ctx.strokeStyle = `rgba(0, 255, 102, ${0.38 * filWeight})`;
              ctx.lineWidth = 1.4;
              for (let nIdx = 0; nIdx < nodes.length; nIdx++) {
                const nd = nodes[nIdx];
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(nd.x, nd.y);
                ctx.stroke();
                drawAdditiveGlowDot(ctx, nd.x, nd.y, 12, '0, 255, 102', filWeight);
              }
            }
            ctx.restore();
          }

          drawCanvasTag(ctx, 14, 18, `10^(${sc.toFixed(1)}) m`, curLm.accent, 'left', curLm.accent);
          drawCanvasTag(ctx, width - 14, 18, curLm.sizeText, '#FFFFFF', 'right', '#000');
          drawCanvasTag(ctx, cx, height - 18, `${curLm.category}: ${curLm.title}`, curLm.accent, 'center');
        }
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      detach();
      cancelAnimationFrame(raf);
    };
  }, [reduceMotion]);

  const showEli5 = eli5Mode || userLevel === 'BEGINNER';

  return (
    <section className="p-5 sm:p-6 bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-black pb-3">
        <div>
          <span className="text-[10px] font-mono font-black uppercase px-2 py-0.5 bg-[#FFE600] text-black border border-black">
            Logarithmic Zoom · 62 Orders of Magnitude
          </span>
          <h2 className="text-xl sm:text-2xl font-display font-black text-white mt-1.5 flex items-center gap-2">
            <Maximize2 className="w-5 h-5 text-cern-cyan" />
            <span>Scale of the Universe: Planck Length to Cosmic Horizon</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          <button
            type="button"
            onClick={() => setAutoFly((f) => !f)}
            aria-pressed={autoFly}
            className={`px-3 py-1.5 border border-black font-black flex items-center gap-1.5 cursor-pointer ${
              autoFly ? 'bg-[#00FF66] text-black' : 'bg-canvas-sub hover:bg-canvas-raised text-white'
            }`}
          >
            {autoFly ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-cern-cyan" />}
            <span>{autoFly ? 'Pause Tour' : 'Auto Flythrough'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoFly(false);
              setLogScale((v) => Math.max(-35, Number((v - 2).toFixed(1))));
            }}
            aria-label="Zoom in smaller"
            className="px-2.5 py-1.5 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan font-bold flex items-center gap-1 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            <span>Smaller</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoFly(false);
              setLogScale((v) => Math.min(26.9, Number((v + 2).toFixed(1))));
            }}
            aria-label="Zoom out larger"
            className="px-2.5 py-1.5 bg-canvas-sub hover:bg-canvas-raised border border-black text-[#FFE600] font-bold flex items-center gap-1 cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
            <span>Larger</span>
          </button>
        </div>
      </div>

      {/* Continuous Zoom Ruler */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="text-cern-cyan font-bold tabular-nums">
            Exponent: 10^({logScale.toFixed(1)}) meters ({active.sizeText})
          </span>
          <span className="text-text-secondary tabular-nums">{ratioText}</span>
        </div>
        <input
          type="range"
          min={-35}
          max={26.9}
          step={0.1}
          value={logScale}
          aria-label="Logarithmic universe spatial scale exponent"
          onChange={(e) => {
            setAutoFly(false);
            setLogScale(Number(e.target.value));
          }}
          className="w-full"
        />
        <div className="flex flex-wrap gap-1.5 pt-1">
          {UNIVERSE_SCALE_LANDMARKS.map((lm) => {
            const isActive = active.id === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => {
                  setAutoFly(false);
                  setLogScale(lm.log10Meters);
                }}
                className={`px-2 py-1 border border-black font-mono text-[10.5px] font-bold cursor-pointer transition-colors ${
                  isActive ? 'bg-white text-black shadow-[2px_2px_0px_#00E5FF]' : 'bg-canvas-sub text-text-secondary hover:text-white'
                }`}
              >
                {lm.title} ({lm.log10Meters >= 0 ? `+${lm.log10Meters}` : lm.log10Meters})
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 bg-canvas border-2 border-black overflow-hidden">
          <canvas
            ref={canvasRef}
            className="w-full h-[250px] sm:h-[275px] block"
            aria-label="Logarithmic Universe Scale Viewport"
          />
        </div>
        <div className="lg:col-span-5 p-4 bg-canvas-sub border-2 border-black space-y-3">
          <div className="flex items-center justify-between">
            <span className="px-2 py-0.5 text-[10px] font-mono font-black border border-black text-black" style={{ backgroundColor: active.accent }}>
              {active.category}
            </span>
            <span className="text-xs font-mono font-bold text-[#FFE600] tabular-nums">{active.sizeText}</span>
          </div>
          <h3 className="text-lg font-display font-black text-white">{active.title}</h3>
          <p className="text-xs font-sans text-text-secondary leading-relaxed">
            {showEli5 ? active.eli5 : active.summary}
          </p>
          <Link
            href={active.href}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-cern-cyan hover:bg-[#5df0ff] text-black font-mono text-xs font-black border-2 border-black shadow-[3px_3px_0px_#000]"
          >
            <span>Open {active.linkLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
};
