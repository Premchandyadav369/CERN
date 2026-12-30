'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  generateLhcRunCollisionEvent,
  type CollisionEraId,
  type EventChannelId,
  type LhcCollisionEventSnapshot,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawShadedSphere,
  drawVectorArrow,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  Activity,
  BookOpen,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Zap,
} from 'lucide-react';

const ERA_OPTIONS: { id: CollisionEraId; label: string; sub: string }[] = [
  { id: 'run3-13.6', label: 'LHC Run 3 (13.6 TeV)', sub: 'μ ≈ 60 pileup · 2022–2026' },
  { id: 'hl-lhc-14', label: 'HL-LHC Upgrade (14 TeV)', sub: 'μ ≈ 200 pileup · 7.5×10³⁴ L' },
  { id: 'oo-ion', label: 'Run 3 Oxygen-Oxygen', sub: 'Light-ion QGP · 2025 Special Run' },
];

const CHANNEL_OPTIONS: { id: EventChannelId; label: string; short: string }[] = [
  { id: 'h-zz-4l', label: 'H → ZZ* → 4ℓ (Golden 4-Lepton)', short: '4ℓ' },
  { id: 'h-gammagamma', label: 'H → γγ (Diphoton ECAL)', short: 'γγ' },
  { id: 'ttbar', label: 't t̄ → b b̄ W⁺W⁻ (Top Pair)', short: 't t̄' },
  { id: 'qgp-jet', label: 'QGP Dijet Quenching / Heavy Ion', short: 'QGP' },
];

const MASS_BINS = 36; // 90 GeV to 180 GeV (2.5 GeV per bin)
const MASS_MIN = 90;
const MASS_MAX = 180;

export function CollisionEventPlayer() {
  const { eli5Mode, reduceMotion } = useGlobalStore();
  const [era, setEra] = useState<CollisionEraId>('run3-13.6');
  const [channel, setChannel] = useState<EventChannelId>('h-zz-4l');
  const [eventSeed, setEventSeed] = useState(1);
  const [isStreaming, setIsStreaming] = useState(true);
  const [streamRateHz, setStreamRateHz] = useState(2);
  const [massHistogram, setMassHistogram] = useState<number[]>(() => {
    const init = Array<number>(MASS_BINS).fill(0);
    // Pre-seed 18 events so the histogram shows shape immediately
    for (let s = 1; s <= 18; s++) {
      const ev = generateLhcRunCollisionEvent('run3-13.6', 'h-zz-4l', s);
      const bin = Math.floor(((ev.invariantMassGev - MASS_MIN) / (MASS_MAX - MASS_MIN)) * MASS_BINS);
      if (bin >= 0 && bin < MASS_BINS) init[bin] += 1;
    }
    return init;
  });

  const detectorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const histCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const currentEvent: LhcCollisionEventSnapshot = useMemo(
    () => generateLhcRunCollisionEvent(era, channel, eventSeed),
    [era, channel, eventSeed]
  );

  const resetHistogram = (nextEra: CollisionEraId, nextChannel: EventChannelId) => {
    const fresh = Array<number>(MASS_BINS).fill(0);
    for (let s = 1; s <= 12; s++) {
      const ev = generateLhcRunCollisionEvent(nextEra, nextChannel, s);
      const bin = Math.floor(((ev.invariantMassGev - MASS_MIN) / (MASS_MAX - MASS_MIN)) * MASS_BINS);
      if (bin >= 0 && bin < MASS_BINS) fresh[bin] += 1;
    }
    setMassHistogram(fresh);
    setEventSeed(13);
  };

  const advanceEvent = () => {
    const nextSeed = eventSeed + 1;
    const ev = generateLhcRunCollisionEvent(era, channel, nextSeed);
    setEventSeed(nextSeed);
    setMassHistogram((prev) => {
      const bin = Math.floor(((ev.invariantMassGev - MASS_MIN) / (MASS_MAX - MASS_MIN)) * MASS_BINS);
      if (bin < 0 || bin >= MASS_BINS) return prev;
      const copy = [...prev];
      copy[bin] += 1;
      return copy;
    });
  };

  const seedRef = useRef<number>(eventSeed);
  seedRef.current = eventSeed;

  // Stream collisions at chosen rate (StrictMode-safe: no nested setState inside updater)
  useEffect(() => {
    if (!isStreaming || reduceMotion) return;
    const intervalMs = Math.max(180, Math.round(1000 / streamRateHz));
    const timer = window.setInterval(() => {
      const nextSeed = seedRef.current + 1;
      seedRef.current = nextSeed;
      const ev = generateLhcRunCollisionEvent(era, channel, nextSeed);
      setEventSeed(nextSeed);
      setMassHistogram((prevHist) => {
        const bin = Math.floor(((ev.invariantMassGev - MASS_MIN) / (MASS_MAX - MASS_MIN)) * MASS_BINS);
        if (bin < 0 || bin >= MASS_BINS) return prevHist;
        const next = [...prevHist];
        next[bin] += 1;
        return next;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isStreaming, reduceMotion, streamRateHz, era, channel]);

  // Live 2D r-phi Detector Event Display
  useEffect(() => {
    const canvas = detectorCanvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      visible = v;
    });
    let raf = 0;
    let lastNow = performance.now();
    let pulseT = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      if (!reduceMotion) raf = requestAnimationFrame(render);
      if (!visible) return;
      pulseT += dt * 3.0;

      const vp = setupHiDpiCanvas(canvas, 640, 360);
      if (!vp) return;
      const { ctx, width: w, height: h } = vp;
      drawCernGridBackdrop(ctx, w, h, { gridStep: 36, showScanlines: true });

      const cx = w * 0.5;
      const cy = h * 0.52;
      const maxR = Math.min(w, h) * 0.42;

      // Concentric CMS/ATLAS barrel layers: Pixel/SCT, ECAL, HCAL, Muon Chambers
      const layers = [
        { r: maxR * 0.24, stroke: '#334155', fill: 'rgba(15, 23, 42, 0.7)', label: 'TRACKER' },
        { r: maxR * 0.48, stroke: '#0891b2', fill: 'rgba(6, 78, 59, 0.14)', label: 'ECAL' },
        { r: maxR * 0.74, stroke: '#d97706', fill: 'rgba(120, 53, 15, 0.14)', label: 'HCAL' },
        { r: maxR * 0.98, stroke: '#ef4444', fill: 'rgba(127, 29, 29, 0.08)', label: 'MUON CHAMBERS' },
      ];

      for (let i = layers.length - 1; i >= 0; i--) {
        const l = layers[i];
        ctx.beginPath();
        ctx.arc(cx, cy, l.r, 0, Math.PI * 2);
        ctx.fillStyle = l.fill;
        ctx.fill();
        ctx.strokeStyle = l.stroke;
        ctx.lineWidth = i === 3 ? 2 : 1.2;
        ctx.stroke();
      }

      // Radial phi sector guides (12 wedges)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      for (let s = 0; s < 12; s++) {
        const a = (s / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
        ctx.stroke();
      }
      // Subtle detector layer micro-labels along top axis
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.font = '600 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ECAL', cx, cy - maxR * 0.46);
      ctx.fillText('HCAL', cx, cy - maxR * 0.72);
      ctx.fillText('MUON', cx, cy - maxR * 0.94);
      // Central beam-crossing luminous vertex bloom
      drawAdditiveGlowDot(ctx, cx, cy, 18, '255, 230, 0', 0.45);
      drawShadedSphere(ctx, cx, cy, 3.8, '#FFE600');

      // Pileup noise vertex sparkles scaled cleanly by pileupMu
      const pileupDots = Math.min(36, Math.round(currentEvent.pileupMu / 6));
      for (let p = 0; p < pileupDots; p++) {
        const angle = ((p * 2.39996 + currentEvent.eventNumber * 0.7) % (Math.PI * 2));
        const rFrac = 0.05 + ((p * 0.19) % 0.17);
        const px = cx + Math.cos(angle) * maxR * rFrac;
        const py = cy + Math.sin(angle) * maxR * rFrac;
        ctx.fillStyle = 'rgba(148, 163, 184, 0.38)';
        ctx.fillRect(px - 1, py - 1, 2, 2);
      }

      // Reconstructed particle tracks & calorimeter energy towers
      currentEvent.tracks.forEach((tr) => {
        const reach =
          tr.particleType === 'muon'
            ? maxR * 0.98
            : tr.particleType === 'photon' || tr.particleType === 'electron'
            ? maxR * 0.48
            : maxR * 0.74;

        // Curved Lorentz helix projection in r-phi for charged particles
        const bend = tr.curvatureSign * Math.min(0.45, 7 / Math.max(8, tr.ptGev));
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        const steps = 18;
        let endX = cx;
        let endY = cy;
        for (let k = 1; k <= steps; k++) {
          const f = k / steps;
          const angle = tr.phiRad + bend * f * f;
          const rr = reach * f;
          endX = cx + Math.cos(angle) * rr;
          endY = cy + Math.sin(angle) * rr;
          ctx.lineTo(endX, endY);
        }

        if (tr.particleType === 'photon') {
          ctx.setLineDash([5, 4]);
        } else {
          ctx.setLineDash([]);
        }
        ctx.strokeStyle = tr.colorHex;
        ctx.lineWidth = tr.ptGev > 30 ? 2.8 : 1.7;
        ctx.stroke();
        ctx.setLineDash([]);

        // Energy tower deposit on ECAL / HCAL / Muon hit
        const towerLen = Math.min(24, 6 + tr.ptGev * 0.28);
        const endAngle = tr.phiRad + bend;
        ctx.beginPath();
        ctx.moveTo(endX, endY);
        ctx.lineTo(endX + Math.cos(endAngle) * towerLen, endY + Math.sin(endAngle) * towerLen);
        ctx.strokeStyle = tr.colorHex;
        ctx.lineWidth = tr.particleType === 'hadron' ? 6 : 4;
        ctx.stroke();

        const rgbStr =
          tr.particleType === 'muon'
            ? '0, 255, 102'
            : tr.particleType === 'electron'
            ? '0, 229, 255'
            : tr.particleType === 'photon'
            ? '255, 230, 0'
            : '251, 146, 60';
        const glowR = 4 + Math.sin(pulseT + tr.id) * 1.3;
        drawAdditiveGlowDot(ctx, endX, endY, glowR, rgbStr, 0.92);
      });

      // Missing Transverse Energy (MET) dashed vector if significant
      if (currentEvent.missingEtGev > 12) {
        const metAngle = ((currentEvent.eventNumber * 1.13) % (Math.PI * 2));
        const metLen = Math.min(maxR * 0.85, 24 + currentEvent.missingEtGev * 0.9);
        const metEndX = cx + Math.cos(metAngle) * metLen;
        const metEndY = cy + Math.sin(metAngle) * metLen;
        drawVectorArrow(ctx, cx, cy, metEndX, metEndY, '#f43f5e', 2.4, 8);
        drawCanvasTag(
          ctx,
          metEndX,
          metEndY - 12,
          `MET ${currentEvent.missingEtGev.toFixed(1)} GeV`,
          '#f43f5e',
          'center'
        );
      }

      // Collision IP core glow
      drawAdditiveGlowDot(ctx, cx, cy, 8 + Math.sin(pulseT * 1.8) * 1.5, '255, 230, 0', 0.95);

      drawCanvasTag(
        ctx,
        12,
        12,
        `RUN ${currentEvent.runNumber} · EV #${currentEvent.eventNumber} · √s=${currentEvent.sqrtSTev} TeV`,
        currentEvent.higgsCandidate ? '#00FF66' : '#00E5FF',
        'left'
      );
      drawCanvasTag(
        ctx,
        w - 12,
        12,
        `m_inv=${currentEvent.invariantMassGev.toFixed(1)} GeV · μ=${currentEvent.pileupMu}`,
        currentEvent.higgsCandidate ? '#FFE600' : '#FFFFFF',
        'right'
      );
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [currentEvent, reduceMotion]);

  // Live Accumulating Invariant Mass Histogram
  useEffect(() => {
    const canvas = histCanvasRef.current;
    if (!canvas) return;
    const vp = setupHiDpiCanvas(canvas, 460, 210);
    if (!vp) return;
    const { ctx, width: w, height: h } = vp;
    drawCernGridBackdrop(ctx, w, h, { gridStep: 32, showScanlines: true });

    const padL = 36;
    const padR = 16;
    const padT = 34;
    const padB = 30;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxCount = Math.max(6, ...massHistogram);
    const barW = plotW / MASS_BINS;

    // 125.25 GeV Higgs reference marker line
    const higgsFrac = (125.25 - MASS_MIN) / (MASS_MAX - MASS_MIN);
    const higgsX = padL + higgsFrac * plotW;
    ctx.strokeStyle = 'rgba(255, 230, 0, 0.7)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(higgsX, padT);
    ctx.lineTo(higgsX, padT + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    massHistogram.forEach((cnt, idx) => {
      const binMid = MASS_MIN + ((idx + 0.5) / MASS_BINS) * (MASS_MAX - MASS_MIN);
      const isPeak = Math.abs(binMid - 125.25) <= 4.0;
      const barH = (cnt / maxCount) * plotH;
      const x = padL + idx * barW + 1;
      const y = padT + plotH - barH;
      ctx.fillStyle = isPeak ? '#00FF66' : '#00E5FF';
      ctx.fillRect(x, y, Math.max(2, barW - 2), barH);
    });

    // Axes
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('90 GeV', padL, h - 10);
    ctx.fillStyle = '#FFE600';
    ctx.fillText('125.25 GeV (H⁰)', higgsX - 38, h - 10);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('180 GeV', padL + plotW - 44, h - 10);

    const totalEv = massHistogram.reduce((a, b) => a + b, 0);
    drawCanvasTag(ctx, 12, 10, `ACCUMULATED INVARIANT MASS SPECTRUM (${totalEv} EVENTS)`, '#00E5FF');
  }, [massHistogram]);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="p-5 bg-canvas-sub border-3 border-black shadow-[6px_6px_0px_#000] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-block px-2.5 py-1 bg-[#00FF66] text-black font-mono font-black text-xs border-2 border-black uppercase">
            LHC RUN 3 &amp; HL-LHC LIVE COLLISION EVENT PLAYER
          </span>
          <div className="flex items-center gap-2">
            <FidelityBadge type="MONTE CARLO" />
            <Link
              href="/learn?tab=glossary&term=invariant-mass"
              className="px-2.5 py-1 bg-canvas-surface text-cern-cyan border-2 border-black font-mono font-bold text-xs flex items-center gap-1 hover:bg-black"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Invariant Mass Glossary</span>
            </Link>
          </div>
        </div>

        <div>
          <h2 className="font-display font-black text-2xl text-white">
            Run 3 (13.6 TeV) → HL-LHC (14 TeV) Detector r–φ Event Streamer
          </h2>
          <p className="text-xs font-mono text-text-secondary mt-1">
            Stream synthetic reconstructed proton-proton &amp; Oxygen-Oxygen events through pixel trackers, ECAL, HCAL,
            and outer muon chambers while building an online Higgs invariant-mass bump.
          </p>
        </div>

        {/* Era & Channel Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t-2 border-black">
          <div className="space-y-1.5">
            <div className="font-mono text-[11px] font-bold text-cern-cyan uppercase">1. Collider Run Era</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {ERA_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setEra(opt.id);
                    resetHistogram(opt.id, channel);
                  }}
                  className={`p-2 text-left border-2 border-black cursor-pointer transition-all ${
                    era === opt.id
                      ? 'bg-[#FFE600] text-black shadow-[3px_3px_0px_#00E5FF]'
                      : 'bg-canvas-surface text-white hover:bg-black'
                  }`}
                >
                  <div className="font-mono font-black text-[11px]">{opt.label}</div>
                  <div className={`font-mono text-[10px] ${era === opt.id ? 'text-zinc-800' : 'text-text-secondary'}`}>
                    {opt.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-mono text-[11px] font-bold text-[#00FF66] uppercase">2. Trigger Decay Channel</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CHANNEL_OPTIONS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setChannel(ch.id);
                    resetHistogram(era, ch.id);
                  }}
                  className={`p-2 text-center border-2 border-black cursor-pointer font-mono font-black text-xs transition-all ${
                    channel === ch.id
                      ? 'bg-cern-cyan text-black shadow-[3px_3px_0px_#FFE600]'
                      : 'bg-canvas-surface text-text-secondary hover:text-white'
                  }`}
                >
                  {ch.short}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {eli5Mode && (
        <Eli5Card
          title="ELI5: Reading a Live LHC Event Display Without Being a Particle Physicist"
          analogy="Imagine two high-speed trains full of Lego bricks smashing dead center inside a giant 4-layer Russian-doll camera! Curved colored lines show electrically charged muons and electrons bending in the magnetic field, straight dashed lines mark neutral photons hitting crystal calorimeters, and the red arrow shows invisible neutrino energy sneaking away!"
          keyPoints={[
            'HL-LHC pushes pileup from μ ≈ 60 to μ ≈ 200 simultaneous collisions per bunch crossing — notice the denser vertex dots at the core!',
            'Each captured collision drops one brick into the Invariant Mass histogram below — watch the 125.25 GeV Higgs bump emerge event by event.',
          ]}
          whatToTry="Switch between Run 3 and HL-LHC 14 TeV, pause on a H → ZZ* → 4ℓ candidate (green tag), then click Step Event or Reset!"
        />
      )}

      {/* Main Twin Viewport: Detector Canvas + Histogram + Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-4 bg-canvas-surface border-3 border-black shadow-[5px_5px_0px_#000] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-white flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-cern-cyan" />
              <span>2D Barrel r–φ Slice (Tracker → ECAL → HCAL → Muon)</span>
            </span>

            <div className="flex items-center gap-2 font-mono text-xs">
              <button
                type="button"
                onClick={() => setIsStreaming((p) => !p)}
                className="px-3 py-1 bg-[#FFE600] text-black border-2 border-black font-black flex items-center gap-1 cursor-pointer"
              >
                {isStreaming ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isStreaming ? 'Pause' : 'Stream'}</span>
              </button>
              <button
                type="button"
                onClick={advanceEvent}
                className="px-2.5 py-1 bg-cern-cyan text-black border-2 border-black font-black flex items-center gap-1 cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Next Event</span>
              </button>
              <button
                type="button"
                onClick={() => resetHistogram(era, channel)}
                className="px-2.5 py-1 bg-canvas-sub text-white border-2 border-black font-bold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <canvas ref={detectorCanvasRef} className="w-full h-[360px] block border-2 border-black bg-[#04070f]" />

          {/* Color Legend + Stream Speed */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 font-mono text-[11px] text-text-secondary">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#00FF66] inline-block border border-black" /> μ± Muon</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#00E5FF] inline-block border border-black" /> e± Electron</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#FFE600] inline-block border border-black" /> γ Photon</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-[#fb923c] inline-block border border-black" /> Hadron Jet</span>
            </div>
            <label className="flex items-center gap-2 text-white">
              <span>Rate: {streamRateHz} Hz</span>
              <input
                type="range"
                min={1}
                max={6}
                step={1}
                value={streamRateHz}
                onChange={(e) => setStreamRateHz(Number(e.target.value))}
                className="w-20 accent-cern-cyan cursor-pointer"
                aria-label="Collision stream rate Hz"
              />
            </label>
          </div>
        </div>

        {/* Right Column: Live Invariant Mass Histogram + Event Telemetry */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-4 bg-canvas-surface border-3 border-black shadow-[5px_5px_0px_#000] space-y-3">
            <canvas ref={histCanvasRef} className="w-full h-[210px] block border-2 border-black bg-[#04070f]" />
            <div className="p-2.5 bg-canvas-sub border border-black">
              <MathFormula tex="m_{\text{inv}}^2 = \left(\sum_i E_i\right)^2 - \left\|\sum_i \vec{p}_i\right\|^2, \quad R_{\text{bend}} = \frac{p_T}{0.3\,B}" />
            </div>
          </div>

          <div className="p-4 bg-canvas-surface border-3 border-black shadow-[5px_5px_0px_#000] space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between border-b-2 border-black pb-2">
              <span className="font-black text-white uppercase flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#FFE600]" />
                <span>Reconstructed Event Telemetry</span>
              </span>
              {currentEvent.higgsCandidate && (
                <span className="px-2 py-0.5 bg-[#00FF66] text-black font-black text-[10px] border border-black flex items-center gap-1">
                  <Zap className="w-3 h-3" /> HIGGS CANDIDATE
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 bg-canvas-sub border border-black">
                <div className="text-[10px] text-text-secondary">Invariant Mass m_inv</div>
                <div className="text-base font-black text-[#FFE600]">
                  {currentEvent.invariantMassGev.toFixed(2)} GeV/c²
                </div>
              </div>
              <div className="p-2 bg-canvas-sub border border-black">
                <div className="text-[10px] text-text-secondary">Missing ET (MET)</div>
                <div className="text-base font-black text-rose-300">
                  {currentEvent.missingEtGev.toFixed(1)} GeV
                </div>
              </div>
              <div className="p-2 bg-canvas-sub border border-black">
                <div className="text-[10px] text-text-secondary">Pileup Interactions μ</div>
                <div className="text-base font-black text-cern-cyan">{currentEvent.pileupMu} / bx</div>
              </div>
              <div className="p-2 bg-canvas-sub border border-black">
                <div className="text-[10px] text-text-secondary">Track Objects Rendered</div>
                <div className="text-base font-black text-white">{currentEvent.tracks.length} objects</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
