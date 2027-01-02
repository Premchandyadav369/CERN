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
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import { ArrowRight, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';

export const ScaleUniverseExplorer: React.FC = () => {
  const [logScale, setLogScale] = useState<number>(-15);
  const eli5Mode = useGlobalStore((s) => s.eli5Mode);
  const userLevel = useGlobalStore((s) => s.userLevel);
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef<boolean>(true);
  const active = findClosestScaleLandmark(logScale);

  const ratioToProton = Math.pow(10, logScale - -15);
  const ratioText =
    logScale < -15
      ? `1 / ${Math.pow(10, -15 - logScale).toExponential(1)} of a Proton`
      : logScale === -15
      ? 'Exact Proton Scale (10⁻¹⁵ m)'
      : `${ratioToProton.toExponential(1)} × larger than a Proton`;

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

      if (visibleRef.current) {
        const vp = setupHiDpiCanvas(canvas, 560, 250);
        if (vp) {
          const { ctx, width, height } = vp;
          drawCernGridBackdrop(ctx, width, height, {
            showCrosshair: true,
            gridStep: 28,
            accentColor: 'rgba(0, 229, 255, 0.07)',
          });

          const cx = width * 0.5;
          const cy = height * 0.5;
          const maxR = Math.min(width, height) * 0.42;

          // Smooth repeating logarithmic concentric zoom shells tied strictly to continuous logScale slider!
          const frac = ((logScale + 35) % 3) / 3;
          for (let ring = 0; ring < 5; ring++) {
            const norm = ((ring + 1 - frac) / 5 + 1) % 1;
            const r = Math.max(8, norm * maxR);
            ctx.save();
            ctx.strokeStyle = active.accent;
            ctx.globalAlpha = Math.max(0.08, 0.65 * (1 - norm));
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          const rgb =
            active.category === 'Particle'
              ? '0, 229, 255'
              : active.category === 'Cosmic'
              ? '251, 191, 36'
              : active.category === 'Matter'
              ? '0, 255, 102'
              : '192, 132, 252';
          drawAdditiveGlowDot(ctx, cx, cy, maxR * 0.55, rgb, 0.45);

          // Scale-dependent central blueprint glyph
          ctx.save();
          if (logScale <= -13) {
            // Quarks inside nucleon bag
            for (let k = 0; k < 3; k++) {
              const ang = phase * 2.1 + (k * Math.PI * 2) / 3;
              const qx = cx + Math.cos(ang) * 26;
              const qy = cy + Math.sin(ang) * 26;
              drawAdditiveGlowDot(ctx, qx, qy, 18, k === 0 ? '255, 0, 85' : '0, 229, 255', 0.9);
            }
          } else if (logScale <= -5) {
            // Atomic Bohr shells
            for (let orb = 0; orb < 3; orb++) {
              ctx.strokeStyle = '#00FF66';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.ellipse(cx, cy, 48, 18, (orb * Math.PI) / 3 + phase * 0.4, 0, Math.PI * 2);
              ctx.stroke();
            }
            drawAdditiveGlowDot(ctx, cx, cy, 14, '255, 230, 0', 1);
          } else if (logScale <= 10) {
            // Collider Ring / Planetary Horizon
            ctx.strokeStyle = '#00E5FF';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(cx, cy, 52, 0, Math.PI * 2);
            ctx.stroke();
            const bx = cx + Math.cos(phase * 3.5) * 52;
            const by = cy + Math.sin(phase * 3.5) * 52;
            drawAdditiveGlowDot(ctx, bx, by, 14, '255, 230, 0', 1);
          } else {
            // Spiral Galaxy / Cosmic Web Arms
            ctx.strokeStyle = active.accent;
            ctx.lineWidth = 1.8;
            for (let arm = 0; arm < 2; arm++) {
              ctx.beginPath();
              for (let s = 0; s < 36; s++) {
                const t = s / 36;
                const ang = arm * Math.PI + t * Math.PI * 2.2 + phase * 0.35;
                const rArm = t * 68;
                const px = cx + Math.cos(ang) * rArm;
                const py = cy + Math.sin(ang) * rArm * 0.68;
                if (s === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
            }
          }
          ctx.restore();

          drawCanvasTag(ctx, 14, 18, `10^(${logScale.toFixed(1)}) m`, active.accent, 'left', active.accent);
          drawCanvasTag(ctx, width - 14, 18, active.sizeText, '#FFFFFF', 'right', '#000');
          drawCanvasTag(ctx, cx, height - 18, `${active.category}: ${active.title}`, active.accent, 'center');
        }
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      detach();
      cancelAnimationFrame(raf);
    };
  }, [logScale, active, reduceMotion]);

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

        <div className="flex items-center gap-1.5 font-mono text-xs">
          <button
            type="button"
            onClick={() => setLogScale((v) => Math.max(-35, Number((v - 2).toFixed(1))))}
            aria-label="Zoom in smaller"
            className="px-2.5 py-1.5 bg-canvas-sub hover:bg-canvas-raised border border-black text-cern-cyan font-bold flex items-center gap-1 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            <span>Smaller</span>
          </button>
          <button
            type="button"
            onClick={() => setLogScale((v) => Math.min(26.9, Number((v + 2).toFixed(1))))}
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
          onChange={(e) => setLogScale(Number(e.target.value))}
          className="w-full"
        />
        <div className="flex flex-wrap gap-1.5 pt-1">
          {UNIVERSE_SCALE_LANDMARKS.map((lm) => {
            const isActive = active.id === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => setLogScale(lm.log10Meters)}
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
            className="w-full h-[240px] sm:h-[260px] block"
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
