'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  calculateChaosStep,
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

  const [seismicWave, setSeismicWave] = useState<'P' | 'S'>('S');
  const [angularDeg, setAngularDeg] = useState<number>(122);

  const [flowSpeedMs, setFlowSpeedMs] = useState<number>(6.0);
  const [obstacleDiaM, setObstacleDiaM] = useState<number>(0.22);
  const [viscosityScale, setViscosityScale] = useState<number>(1.0);

  const wp = useMemo(
    () => calculateWavePacketUncertainty(harmonicsN, spatialWidth, preset),
    [harmonicsN, spatialWidth, preset]
  );
  const chaos = useMemo(
    () => calculateChaosStep(rhoLorenz, perturbExp, chaosSec),
    [rhoLorenz, perturbExp, chaosSec]
  );
  const seismic = useMemo(
    () => calculateSeismicTomography(seismicWave, angularDeg),
    [seismicWave, angularDeg]
  );
  const cfd = useMemo(
    () => calculateFluidVortexStreet(flowSpeedMs, obstacleDiaM, viscosityScale),
    [flowSpeedMs, obstacleDiaM, viscosityScale]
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
        drawCanvasTag(ctx, w * 0.5, 24, 'SPACE ψ(x) vs MOMENTUM ϕ(p)', '#00E5FF', 'center');
        drawCanvasTag(ctx, w * 0.84, cy - 62, `Δp = ${wp.deltaPRatio.toFixed(2)}`, '#FF0055', 'center');
      } else if (subTab === 'chaos-lorenz') {
        const cx = w * 0.5, scale = 4.6;
        const traj = chaos.lorenzTrajectory.map((pt) => ({
          x: cx + pt.x * scale,
          y: cy + 54 - pt.z * (scale * 0.65),
        }));
        drawPhosphorCurve(ctx, traj, chaos.chaoticOnset ? '#00E5FF' : '#00FF66', 1.6, 0.85);
        const idxA = Math.floor(((t * 32) % (traj.length - 1)));
        const idxB = Math.min(traj.length - 1, Math.floor((idxA + Math.min(45, Math.round(chaos.divergenceMeters * 4))) % traj.length));
        drawAdditiveGlowDot(ctx, traj[idxA].x, traj[idxA].y, 11, '255, 230, 0', 0.95);
        drawAdditiveGlowDot(ctx, traj[idxB].x, traj[idxB].y, 11, '255, 0, 85', 0.95);
        drawCanvasTag(ctx, cx, 24, `LORENZ ρ = ${rhoLorenz} · DIVERGENCE = ${chaos.divergenceMeters.toFixed(2)} m`, '#FFE600', 'center');
      } else if (subTab === 'seismic-core') {
        const cx = w * 0.5, rEarth = 104, rOuterCore = 56, rInnerCore = 22;
        ctx.fillStyle = '#0F172A'; ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, rEarth, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(249, 115, 22, 0.35)'; ctx.strokeStyle = '#FB923C';
        ctx.beginPath(); ctx.arc(cx, cy, rOuterCore, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath(); ctx.arc(cx, cy, rInnerCore, 0, Math.PI * 2); ctx.fill();

        // Quake Epicenter at top (0 deg) + Station at angularDeg!
        const epX = cx, epY = cy - rEarth;
        const radStat = ((angularDeg - 90) * Math.PI) / 180;
        const stX = cx + Math.cos(radStat) * rEarth, stY = cy + Math.sin(radStat) * rEarth;
        drawAdditiveGlowDot(ctx, epX, epY, 12, '255, 230, 0', 0.95);
        drawAdditiveGlowDot(ctx, stX, stY, 12, seismic.inShadowZone ? '255, 0, 85' : '0, 255, 102', 0.95);

        // Ray path curving or stopping at liquid outer core!
        const rayMidX = seismic.inShadowZone && seismicWave === 'S' ? cx : (epX + stX) * 0.5;
        const rayMidY = seismic.inShadowZone && seismicWave === 'S' ? cy - rOuterCore : (epY + stY) * 0.5;
        drawPhosphorCurve(ctx, [{ x: epX, y: epY }, { x: rayMidX, y: rayMidY }, ...(seismic.inShadowZone && seismicWave === 'S' ? [] : [{ x: stX, y: stY }])], seismic.inShadowZone ? '#EF4444' : '#00FF66', 2.0);
        drawCanvasTag(ctx, stX, stY + 14, `${angularDeg}° STATION`, seismic.inShadowZone ? '#EF4444' : '#00FF66', 'center');
      } else if (subTab === 'karman-cfd') {
        const cylX = w * 0.24, cylR = Math.max(12, Math.min(34, obstacleDiaM * 85));
        ctx.fillStyle = '#E2E8F0';
        ctx.strokeStyle = '#00E5FF';
        ctx.beginPath(); ctx.arc(cylX, cy, cylR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Streamlines + Alternating Karman Vortices behind cylinder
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
      }

      const stripTop = h - 46;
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
          ? `LYAPUNOV λ = ${chaos.lyapunovExponentPerS.toFixed(2)} s⁻¹ · CHAOTIC: ${chaos.chaoticOnset ? 'YES (ATTRACTOR BUTTERFLY)' : 'LAMINAR POINT'}`
          : subTab === 'seismic-core'
          ? `${seismic.coreTransmissionStatus} · TRAVEL ≈ ${seismic.travelTimeMin.toFixed(1)} min`
          : `${cfd.wakeRegime} · St = ${cfd.strouhalNumber.toFixed(2)} · VORTEX SHED = ${cfd.sheddingFreqHz.toFixed(1)} Hz`;
      ctx.fillText(bot, 22, stripTop + 20);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [subTab, isPlaying, reduceMotion, preset, harmonicsN, wp, chaos, rhoLorenz, seismicWave, angularDeg, seismic, cfd, obstacleDiaM]);

  return (
    <div className="space-y-5">
      <Eli5Card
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
              <ThresholdSlider label="Lorenz Rayleigh Drive (ρ)" value={rhoLorenz} min={12} max={42} step={1} unit="ρ" onChange={setRhoLorenz} thresholdValue={24.74} thresholdLabel="Chaos Threshold" zones={[{ upTo: 24.7, label: 'Steady Fixed Point', tone: 'nominal', meaning: 'Trajectories spiral calmly to rest.' }, { upTo: 42, label: 'Butterfly Chaos!', tone: 'critical', meaning: `Lyapunov λ = ${chaos.lyapunovExponentPerS.toFixed(2)} s⁻¹.` }]} />
              <ThresholdSlider label="Initial Separation 10^x m" value={perturbExp} min={-7} max={-2} step={0.5} unit="" onChange={setPerturbExp} zones={[{ upTo: -2, label: 'Micro-Perturbation', tone: 'discovery', meaning: `Exponential divergence after ${chaosSec}s = ${chaos.divergenceMeters.toFixed(2)} m.` }]} />
              <ThresholdSlider label="Integration Time Window" value={chaosSec} min={2} max={22} step={1} unit="s" onChange={setChaosSec} zones={[{ upTo: 22, label: 'Forecast Horizon', tone: 'nominal', meaning: 'Shows butterfly exponential sensitivity.' }]} />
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
              <ThresholdSlider label="Wind Tunnel Flow Speed (V)" value={flowSpeedMs} min={0.4} max={35} step={0.4} unit="m/s" onChange={setFlowSpeedMs} zones={[{ upTo: 35, label: cfd.wakeRegime, tone: 'nominal', meaning: `Shedding freq f = ${cfd.sheddingFreqHz.toFixed(1)} Hz.` }]} />
              <ThresholdSlider label="Cylinder Obstacle Diameter (D)" value={obstacleDiaM} min={0.08} max={0.6} step={0.02} unit="m" onChange={setObstacleDiaM} zones={[{ upTo: 0.6, label: 'Bluff Body', tone: 'discovery', meaning: `Re = ${Math.round(cfd.reynoldsNumber).toLocaleString()}.` }]} />
              <ThresholdSlider label="Fluid Viscosity Multiplier" value={viscosityScale} min={0.5} max={40} step={0.5} unit="×" onChange={setViscosityScale} zones={[{ upTo: 40, label: 'Re Damping', tone: 'caution', meaning: 'High viscosity suppresses Karman shedding!' }]} />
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
            <canvas ref={canvasRef} className="w-full h-[340px] block" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black text-[11px] font-mono text-text-muted">
            <Link href="/learn?tab=formulas" className="text-cern-cyan hover:underline">Open 16 Animated Formula Sims →</Link>
            <span>Powered by @cern-x/sim-core/spaceMissionsAndWaves</span>
          </div>
        </div>
      </div>
    </div>
  );
};
