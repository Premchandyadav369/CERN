'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { calculateElectroweakPhase } from '@cern-x/sim-core';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { MathFormula } from '@/components/ui/MathFormula';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawShadedSphere,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import { Flame, Sparkles } from 'lucide-react';

export const CosmicHistoryLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  // Log10(T_GeV) from +2.4 (250 GeV) down to -1.3 (0.05 GeV = 50 MeV)
  const [logTemp, setLogTemp] = useState<number>(0.8); // ~6.3 GeV QGP era
  const [isCoolingSweep, setIsCoolingSweep] = useState<boolean>(false);
  const tempGev = Math.pow(10, logTemp);

  useEffect(() => {
    if (!isCoolingSweep || reduceMotion) return;
    const id = window.setInterval(() => {
      setLogTemp((prev) => {
        const next = prev - 0.04;
        if (next <= -1.25) {
          setIsCoolingSweep(false);
          return -1.25;
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(id);
  }, [isCoolingSweep, reduceMotion]);

  const ewsb = useMemo(() => calculateElectroweakPhase(tempGev), [tempGev]);
  const thermalScale = Math.max(0.25, Math.min(2.6, (logTemp + 1.4) * 0.72));
  const isQgpDeconfined = tempGev >= 0.155; // QCD crossover ~ 155 MeV (0.155 GeV)
  const cosmicTimeLabel =
    tempGev >= 160
      ? 't < 10⁻¹¹ s (Electroweak Era)'
      : tempGev >= 0.155
      ? 't ~ 10⁻¹⁰ to 10⁻⁵ s (Quark-Gluon Plasma Soup)'
      : 't > 10⁻⁵ s (Confined Hadrons & Atomic Era)';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);
  const stateRef = useRef({ isQgpDeconfined, ewsb, thermalScale, reduceMotion });
  stateRef.current = { isQgpDeconfined, ewsb, thermalScale, reduceMotion };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let animId = 0;
    let isVisible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      isVisible = v;
    });

    const particles = Array.from({ length: 42 }, (_, i) => ({
      angle: (i / 42) * Math.PI * 2,
      radius: 24 + (i % 5) * 26,
      speed: 0.4 + (i % 4) * 0.35,
      color: i % 3 === 0 ? '#FF0055' : i % 3 === 1 ? '#00E5FF' : '#00FF66',
      rgb: i % 3 === 0 ? '255, 0, 85' : i % 3 === 1 ? '0, 229, 255' : '0, 255, 102',
    }));

    const render = () => {
      const s = stateRef.current;
      if (isVisible) {
        if (!s.reduceMotion) phaseRef.current += 0.018 * s.thermalScale;
        const phase = phaseRef.current;
        const view = setupHiDpiCanvas(canvas, 540, 270);
        if (view) {
          const { ctx, width: w, height: h } = view;
          drawCernGridBackdrop(ctx, w, h, {
            accentColor: s.isQgpDeconfined ? 'rgba(255, 0, 85, 0.06)' : 'rgba(0, 229, 255, 0.06)',
            bgInner: s.isQgpDeconfined ? '#160813' : '#071222',
            bgOuter: '#03060D',
            gridStep: 32,
          });

          const cx = w / 2;
          const cy = h / 2;
          const spreadX = Math.min(w * 0.34, 185) / 145;
          const spreadY = Math.min(h * 0.3, 86) / 88;

          if (s.isQgpDeconfined) {
            // Luminous Quark-Gluon Plasma fireball backdrop scales continuously with Temperature!
            drawAdditiveGlowDot(ctx, cx, cy, Math.min(w, h) * (0.28 + s.thermalScale * 0.09), s.ewsb.brokenSymmetry ? '255, 0, 85' : '192, 132, 252', Math.min(0.45, 0.14 + s.thermalScale * 0.12));
            particles.forEach((p, idx) => {
              const a = p.angle + phase * p.speed;
              const r = p.radius * (0.85 + s.thermalScale * 0.16) + Math.sin(phase * 1.7 + idx) * (8 + s.thermalScale * 6);
              const x = cx + Math.cos(a) * r * spreadX * 1.32;
              const y = cy + Math.sin(a * 1.2) * r * spreadY * 0.85;
              const dotR = s.ewsb.brokenSymmetry ? 4.8 : 3.4;
              drawAdditiveGlowDot(ctx, x, y, dotR * 3.0, p.rgb, 0.55);
              drawShadedSphere(ctx, x, y, dotR, p.color, '#FFFFFF', p.color);
            });
          } else {
            // Confined 3-quark Baryon Triplets with gluon flux links
            for (let b = 0; b < 10; b++) {
              const bx = cx + Math.cos(b * 0.7 + phase * 0.4) * (36 + (b % 3) * 44) * spreadX;
              const by = cy + Math.sin(b * 1.1 + phase * 0.35) * (30 + (b % 2) * 36) * spreadY;
              ctx.beginPath();
              ctx.arc(bx, by, 15, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(0, 229, 255, 0.1)';
              ctx.strokeStyle = 'rgba(0, 229, 255, 0.7)';
              ctx.lineWidth = 1.4;
              ctx.fill();
              ctx.stroke();

              const qCoords: { x: number; y: number; col: string }[] = [];
              for (let q = 0; q < 3; q++) {
                const qa = phase * 3 + (q * Math.PI * 2) / 3 + b;
                qCoords.push({
                  x: bx + Math.cos(qa) * 6.5,
                  y: by + Math.sin(qa) * 6.5,
                  col: q === 0 ? '#FF0055' : q === 1 ? '#00FF66' : '#00E5FF',
                });
              }
              ctx.strokeStyle = 'rgba(255, 230, 0, 0.35)';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(qCoords[0].x, qCoords[0].y);
              ctx.lineTo(qCoords[1].x, qCoords[1].y);
              ctx.lineTo(qCoords[2].x, qCoords[2].y);
              ctx.closePath();
              ctx.stroke();

              qCoords.forEach((qc) => {
                ctx.beginPath();
                ctx.arc(qc.x, qc.y, 2.8, 0, Math.PI * 2);
                ctx.fillStyle = qc.col;
                ctx.fill();
              });
            }
          }

          drawCanvasTag(
            ctx,
            14,
            22,
            s.isQgpDeconfined
              ? 'FREE QUARK-GLUON PLASMA DECONFINEMENT'
              : 'HADRONIZATION: QUARKS LOCKED INSIDE PROTONS & NEUTRONS',
            '#FFE600',
            'left',
            'rgba(255, 230, 0, 0.45)'
          );
          drawCanvasTag(
            ctx,
            14,
            h - 18,
            s.ewsb.brokenSymmetry
              ? `Higgs VEV = ${s.ewsb.vevGev.toFixed(1)} GeV (W/Z/Quarks Massive)`
              : 'Electroweak Symmetry Restored (W/Z/Quarks Massless!)',
            '#E2E8F0',
            'left',
            'rgba(148, 163, 184, 0.35)'
          );
        }
      }

      if (!s.reduceMotion) animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
      stopVis();
    };
  }, [reduceMotion]);

  return (
    <div className="space-y-5">
      <Eli5Card
        title="The CERN Time Machine: Rewinding the Big Bang From Massless Plasma to Atoms"
        analogy="Collider rings act like reverse time machines! As you slide Temperature hotter, you rewind the universe back to 10 microseconds after the Big Bang (when protons melt into ALICE's Quark-Gluon Soup) and even further back to 10 trillionths of a second (before the Higgs field froze and turned on mass!)."
        keyPoints={[
          'T_QCD ≈ 0.155 GeV (~2 Trillion K): ALICE recreates this exact melting point smashing Lead ions.',
          'T_EW = 159.5 GeV: ATLAS & CMS probe the Higgs vacuum transition that switched on fundamental particle masses.',
        ]}
        whatToTry="Slide the Cosmic Temperature across 0.155 GeV (Quark Confinement) and 159.5 GeV (Electroweak Mass Generation)!"
        doi="10.1038/s41586-019-1421-z"
        citationLabel="Lattice QCD & Standard Model Thermal Phase Transitions"
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 p-5 bg-canvas-sub border-3 border-black shadow-[6px_6px_0px_#000]">
        <div className="xl:col-span-5 space-y-4 bg-canvas-surface border-2 border-black p-4 shadow-[4px_4px_0px_#000]">
          <div className="flex items-center justify-between border-b-2 border-black pb-2">
            <h3 className="text-xs font-mono font-black uppercase text-white flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#FFE600]" /> Cosmic Cooling Dial
            </h3>
            <FidelityBadge type="ANALYTIC" />
          </div>

          <div className="p-3 bg-canvas-sub border-2 border-black space-y-2">
            <div className="flex justify-between text-xs font-mono font-bold">
              <span className="text-text-muted uppercase">Universe Temperature:</span>
              <span className="text-cern-cyan">
                {tempGev >= 1 ? `${tempGev.toFixed(1)} GeV` : `${(tempGev * 1000).toFixed(0)} MeV`}
              </span>
            </div>
            <input
              type="range"
              min={-1.3}
              max={2.4}
              step={0.02}
              value={logTemp}
              onChange={(e) => setLogTemp(Number(e.target.value))}
              className="w-full accent-[#FFE600] cursor-pointer"
            />
            <div className="flex flex-wrap justify-between gap-2 text-[10px] font-mono text-text-muted pt-1">
              <button type="button" onClick={() => { setIsCoolingSweep(false); setLogTemp(-1.0); }} className="underline hover:text-white cursor-pointer">Hadrons (100 MeV)</button>
              <button type="button" onClick={() => { setIsCoolingSweep(false); setLogTemp(0.2); }} className="underline hover:text-cern-cyan cursor-pointer">ALICE QGP (1.6 GeV)</button>
              <button type="button" onClick={() => { setIsCoolingSweep(false); setLogTemp(2.3); }} className="underline hover:text-cern-magenta cursor-pointer">Pre-Higgs (200 GeV)</button>
              <button type="button" onClick={() => { setLogTemp(2.4); setIsCoolingSweep(true); }} className="px-2 py-0.5 bg-[#FFE600] text-black font-black border border-black cursor-pointer">
                {isCoolingSweep ? 'Cooling Big Bang...' : 'Play Cooling Replay'}
              </button>
            </div>
          </div>

          <div className="p-3 bg-canvas-sub border-2 border-black text-xs font-mono space-y-1.5">
            <div className="text-[#FFE600] font-bold">{cosmicTimeLabel}</div>
            <div className="flex justify-between">
              <span className="text-text-muted">W Boson Mass:</span>
              <strong className="text-white">{ewsb.massesGev.wBoson.toFixed(2)} GeV</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Top Quark Mass:</span>
              <strong className="text-white">{ewsb.massesGev.topQuark.toFixed(2)} GeV</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">QCD State:</span>
              <strong className={isQgpDeconfined ? 'text-cern-magenta' : 'text-emerald-400'}>
                {isQgpDeconfined ? 'Deconfined QGP Plasma' : 'Confined Protons/Neutrons'}
              </strong>
            </div>
          </div>

          <MathFormula
            tex="T_{\text{EW}} = 159.5\text{ GeV} \gg T_{\text{QCD}} \approx 0.155\text{ GeV}"
            label="Two Cosmic Phase Transitions:"
          />
        </div>

        <div className="xl:col-span-7 bg-canvas border-2 border-black p-4 shadow-[4px_4px_0px_#000] space-y-2">
          <canvas ref={canvasRef} className="w-full h-64 block border border-black bg-[#050811]" />
        </div>
      </div>
    </div>
  );
};
