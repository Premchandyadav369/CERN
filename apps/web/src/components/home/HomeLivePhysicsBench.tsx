'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  PROTON_MASS_GEV,
  LHC_BENDING_RADIUS_M,
  calculateFromTotalEnergy,
  colliderCenterOfMassEnergy,
  calculateMagneticRigidity,
  calculateRequiredDipoleField,
  asimovSignificance,
  calculateEeToMumuCrossSectionNb,
  calculateRocketMissionPayload,
  calculateBlackHolePhysics,
  calculateSolarLimbDeflectionArcsec,
  ROCKET_ENGINES,
  ORBIT_TARGETS,
} from '@cern-x/sim-core';
import {
  setupHiDpiCanvas,
  observeOffscreenVisibility,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  drawAdditiveGlowDot,
  drawLuminousStarfield,
  drawCanvasTag,
} from '@/lib/cernVisuals';
import { useGlobalStore } from '@/lib/store';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { Activity, ArrowRight, Orbit, Rocket, Sliders, Zap } from 'lucide-react';

type BenchTab = 'collider' | 'discovery' | 'space';

const MACHINE_PRESETS = [
  { id: 'sps', label: 'SPS Injector (450 GeV)', energyGev: 450 },
  { id: 'run3', label: 'LHC Run 3 (6.8 TeV)', energyGev: 6800 },
  { id: 'hllhc', label: 'HL-LHC Nominal (7.0 TeV)', energyGev: 7000 },
  { id: 'fcchh', label: 'FCC-hh Target (50 TeV)', energyGev: 50000 },
];

export const HomeLivePhysicsBench: React.FC = () => {
  const [activeTab, setActiveTab] = useState<BenchTab>('collider');

  // Collider state
  const [beamEnergyGev, setBeamEnergyGev] = useState<number>(6800);

  // Discovery state
  const [signalEvents, setSignalEvents] = useState<number>(62);
  const [bgEvents, setBgEvents] = useState<number>(105);
  const [sqrtSGev, setSqrtSGev] = useState<number>(91.19);

  // Space & GR state
  const [engineId, setEngineId] = useState<string>('merlin-1d');
  const [payloadTons, setPayloadTons] = useState<number>(16.5);
  const [bhMassSolar, setBhMassSolar] = useState<number>(10);

  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef<boolean>(true);

  const colliderMetrics = useMemo(() => {
    const safeE = Math.max(PROTON_MASS_GEV, beamEnergyGev);
    const kin = calculateFromTotalEnergy(safeE, PROTON_MASS_GEV);
    const rigidity = calculateMagneticRigidity(kin.momentumGevC, 1);
    const dipoleB = calculateRequiredDipoleField(kin.momentumGevC, LHC_BENDING_RADIUS_M, 1);
    const comTev = colliderCenterOfMassEnergy(safeE) / 1000;
    return { kin, rigidity, dipoleB, comTev };
  }, [beamEnergyGev]);

  const discoveryMetrics = useMemo(() => {
    const z0 = asimovSignificance(signalEvents, bgEvents);
    const ee = calculateEeToMumuCrossSectionNb(sqrtSGev);
    return {
      z0,
      sigmaWithZNb: ee.withZResonanceNb,
      sigmaPureQedNb: ee.qedOnlyNb,
      isDiscovery: z0 >= 5.0,
      isEvidence: z0 >= 3.0,
    };
  }, [signalEvents, bgEvents, sqrtSGev]);

  const spaceMetrics = useMemo(() => {
    const engine = ROCKET_ENGINES.find((e) => e.id === engineId) ?? ROCKET_ENGINES[0];
    const leo = ORBIT_TARGETS.find((o) => o.id === 'leo') ?? ORBIT_TARGETS[0];
    const mission = calculateRocketMissionPayload(engine, 9, 505, payloadTons, leo);
    const bh = calculateBlackHolePhysics(bhMassSolar, 2.0);
    const solarArcsec = calculateSolarLimbDeflectionArcsec(1.0, 1.0);
    return { engine, mission, bh, solarArcsec };
  }, [engineId, payloadTons, bhMassSolar]);

  // 60 FPS DPR-aware live physics CAD canvas with offscreen RAF suspension
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const detachVisibility = observeOffscreenVisibility(canvas, (vis) => {
      visibleRef.current = vis;
    });

    let rafId = 0;
    let phase = 0;
    let lastTs = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (visibleRef.current) {
        const vp = setupHiDpiCanvas(canvas, 560, 260);
        if (vp) {
          const { ctx, width, height } = vp;
          drawCernGridBackdrop(ctx, width, height, { showCrosshair: true, gridStep: 28 });

          const speedFactor = reduceMotion ? 0.2 : 1.0;
          phase += dt * speedFactor;

          if (activeTab === 'collider') {
            const cx = width * 0.5;
            const cy = height * 0.5;
            const r = Math.min(width, height) * 0.34;
            const bRatio = Math.min(1, colliderMetrics.dipoleB / 16);

            // Superconducting Dipole Cryostat Halo
            ctx.save();
            ctx.strokeStyle = `rgba(0, 229, 255, ${0.28 + bRatio * 0.45})`;
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.stroke();

            // Beam 1 & Beam 2 Vacuum Pipes
            ctx.strokeStyle = '#00E5FF';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = '#FF0055';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
            ctx.stroke();

            // Counter-rotating ultra-relativistic proton bunches with volumetric glow
            const omega = 1.1 + Math.log10(Math.max(10, beamEnergyGev)) * 0.45;
            for (let i = 0; i < 6; i++) {
              const a1 = phase * omega + (i * Math.PI) / 3;
              const a2 = -phase * omega - (i * Math.PI) / 3;
              const x1 = cx + Math.cos(a1) * (r - 3);
              const y1 = cy + Math.sin(a1) * (r - 3);
              const x2 = cx + Math.cos(a2) * (r + 3);
              const y2 = cy + Math.sin(a2) * (r + 3);

              drawAdditiveGlowDot(ctx, x1, y1, 10, '0, 229, 255', 0.95);
              drawAdditiveGlowDot(ctx, x2, y2, 10, '255, 0, 85', 0.95);
            }

            // IP1 ATLAS & IP5 CMS Interaction Markers
            [0, Math.PI].forEach((ang, idx) => {
              const ix = cx + Math.cos(ang) * r;
              const iy = cy + Math.sin(ang) * r;
              const pulse = 5 + Math.sin(phase * 4 + idx) * 2;
              drawAdditiveGlowDot(ctx, ix, iy, 14, '255, 230, 0', 0.75);
              ctx.strokeStyle = '#FFE600';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.arc(ix, iy, pulse, 0, Math.PI * 2);
              ctx.stroke();
            });

            drawCanvasTag(ctx, 14, 18, `Bρ = ${colliderMetrics.rigidity.toFixed(0)} T·m`, '#CBD5E1', 'left');
            drawCanvasTag(
              ctx,
              14,
              36,
              `B = ${colliderMetrics.dipoleB.toFixed(2)} T (${colliderMetrics.dipoleB > 9.0 ? 'Nb₃Sn Req.' : 'Nb-Ti 1.9K'})`,
              colliderMetrics.dipoleB > 9.0 ? '#FBBF24' : '#00FF66',
              'left'
            );
            ctx.restore();
          } else if (activeTab === 'discovery') {
            // Breit-Wigner / Asimov 5-Sigma Peak Curve with Phosphor Volumetric Glow
            ctx.save();
            const padX = 28;
            const plotW = width - padX * 2;
            const baseY = height - 32;
            const plotH = height - 66;

            const bgPts: { x: number; y: number }[] = [];
            for (let i = 0; i <= 80; i++) {
              const xFrac = i / 80;
              const bgCurve = Math.exp(-xFrac * 1.1) * (bgEvents / 300) * 0.45;
              bgPts.push({ x: padX + xFrac * plotW, y: baseY - bgCurve * plotH });
            }
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            bgPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();

            const peakNorm = Math.min(0.88, Math.max(0.12, (sqrtSGev - 50) / 80));
            const sigPts: { x: number; y: number }[] = [];
            for (let i = 0; i <= 100; i++) {
              const xFrac = i / 100;
              const bgCurve = Math.exp(-xFrac * 1.1) * (bgEvents / 300) * 0.45;
              const gauss = Math.exp(-Math.pow((xFrac - peakNorm) / 0.065, 2));
              const sigHeight = (signalEvents / 140) * 0.52 * gauss;
              const shimmer = 1 + Math.sin(phase * 3 + i * 0.3) * 0.02;
              sigPts.push({
                x: padX + xFrac * plotW,
                y: baseY - Math.min(0.96, (bgCurve + sigHeight) * shimmer) * plotH,
              });
            }
            drawPhosphorCurve(ctx, sigPts, discoveryMetrics.isDiscovery ? '#00FF66' : '#00E5FF', 2.2, 0.95);

            const peakIdx = Math.round(peakNorm * 100);
            if (sigPts[peakIdx]) {
              drawAdditiveGlowDot(
                ctx,
                sigPts[peakIdx].x,
                sigPts[peakIdx].y,
                16,
                discoveryMetrics.isDiscovery ? '0, 255, 102' : '0, 229, 255',
                0.95
              );
            }

            drawCanvasTag(
              ctx,
              14,
              18,
              `Asimov Z₀ = ${discoveryMetrics.z0.toFixed(2)}σ · ${
                discoveryMetrics.isDiscovery
                  ? '5σ DISCOVERY'
                  : discoveryMetrics.isEvidence
                    ? '3σ EVIDENCE'
                    : 'SUB-THRESHOLD'
              }`,
              discoveryMetrics.isDiscovery ? '#00FF66' : '#FFE600',
              'left'
            );
            drawCanvasTag(
              ctx,
              14,
              36,
              `σ(e⁺e⁻→μ⁺μ⁻ @ ${sqrtSGev.toFixed(1)} GeV) = ${discoveryMetrics.sigmaWithZNb.toFixed(3)} nb`,
              '#CBD5E1',
              'left'
            );
            ctx.restore();
          } else {
            // Black Hole Event Horizon + Relativistic Lensed Photon Paths + Starfield
            drawLuminousStarfield(ctx, 0, 0, width, height, phase, 42, 12);
            ctx.save();
            const cx = width * 0.56;
            const cy = height * 0.52;
            const horizonR = Math.min(54, Math.max(16, 14 + Math.log10(bhMassSolar + 1) * 14));

            ctx.strokeStyle = 'rgba(255, 230, 0, 0.45)';
            ctx.setLineDash([4, 4]);
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(cx, cy, horizonR * 1.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);

            for (let k = -2; k <= 2; k++) {
              if (k === 0) continue;
              const offset = k * (horizonR * 0.72);
              const bend = (horizonR * 36) / (Math.abs(offset) + 6);
              const rayPts: { x: number; y: number }[] = [];
              for (let s = 0; s <= 40; s++) {
                const t = s / 40;
                const x = t * width;
                const dist = Math.hypot(x - cx, offset);
                const defl = Math.sign(offset) * -bend * Math.exp(-Math.pow((x - cx) / 90, 2));
                rayPts.push({ x, y: cy + offset + defl * (18 / Math.max(14, dist)) });
              }
              drawPhosphorCurve(ctx, rayPts, Math.abs(k) === 1 ? '#00E5FF' : '#38BDF8', Math.abs(k) === 1 ? 1.8 : 1.0, 0.75);
            }

            // Rotating Doppler accretion disk rings
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(-0.28);
            ctx.strokeStyle = 'rgba(255, 230, 0, 0.7)';
            ctx.lineWidth = 2.2;
            ctx.setLineDash([12, 6]);
            ctx.lineDashOffset = -phase * 48;
            ctx.beginPath();
            ctx.ellipse(0, 0, horizonR * 2.0, horizonR * 0.65, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            drawAdditiveGlowDot(ctx, cx, cy, horizonR * 2.2, '168, 85, 247', 0.65);

            ctx.fillStyle = '#000000';
            ctx.strokeStyle = '#FFE600';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(cx, cy, horizonR, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            const pX = ((phase * 140) % (width - 40)) + 20;
            const pY = cy - horizonR * 1.45 + 14 * Math.exp(-Math.pow((pX - cx) / 75, 2));
            drawAdditiveGlowDot(ctx, pX, pY, 12, '255, 230, 0', 1);

            drawCanvasTag(ctx, 14, 18, `r_s = ${spaceMetrics.bh.schwarzschildRadiusKm.toFixed(1)} km · 2× Newtonian Bend`, '#00E5FF', 'left');
            drawCanvasTag(
              ctx,
              14,
              36,
              `${spaceMetrics.engine.name}: Δv = ${spaceMetrics.mission.twoStageDeltaVKmS.toFixed(2)} km/s (${
                spaceMetrics.mission.payloadDelivered ? 'ORBIT GO' : 'OVERWEIGHT'
              })`,
              spaceMetrics.mission.payloadDelivered ? '#00FF66' : '#FBBF24',
              'left'
            );
            ctx.restore();
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      detachVisibility();
    };
  }, [activeTab, beamEnergyGev, colliderMetrics, discoveryMetrics, signalEvents, bgEvents, sqrtSGev, spaceMetrics, bhMassSolar, reduceMotion]);

  return (
    <section className="p-5 md:p-6 bg-canvas-surface border-2 border-black shadow-[6px_6px_0px_#000] space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b-2 border-black pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 bg-cern-cyan text-black border-2 border-black font-mono text-[10px] font-bold uppercase tracking-wider">
              Live @cern-x/sim-core Sandbox
            </span>
            <FidelityBadge type="ANALYTIC" />
          </div>
          <h2 className="text-xl md:text-2xl font-display font-bold text-white">
            Instant Multi-Physics Workbench
          </h2>
          <p className="text-xs text-text-secondary font-sans">
            Test real `@cern-x/sim-core` equations right here—every slider solves exact accelerator, statistical discovery, rocket, or General Relativity formulas live at 60 FPS.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
          {[
            { id: 'collider' as const, label: '01 · Beam & Magnets', icon: Zap },
            { id: 'discovery' as const, label: '02 · 5σ & Z⁰ Peak', icon: Activity },
            { id: 'space' as const, label: '03 · Rockets & Relativity', icon: Rocket },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 border-2 border-black flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-cern-cyan text-black font-bold shadow-[3px_3px_0px_#000]'
                    : 'bg-canvas-raised text-text-secondary hover:text-white hover:bg-black'
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Controls & Live Readouts */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 p-4 bg-canvas-sub border-2 border-black">
          {activeTab === 'collider' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-text-muted flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-cern-cyan" /> Proton Beam Energy
                </span>
                <span className="text-cern-cyan font-bold tabular-nums">
                  {beamEnergyGev.toLocaleString()} GeV ({(beamEnergyGev / 1000).toFixed(2)} TeV)
                </span>
              </div>
              <input
                type="range"
                min={450}
                max={50000}
                step={50}
                value={beamEnergyGev}
                onChange={(e) => setBeamEnergyGev(Number(e.target.value))}
                className="w-full cursor-pointer"
                aria-label="Proton Beam Energy in GeV"
              />
              <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                {MACHINE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setBeamEnergyGev(p.energyGev)}
                    className={`px-2 py-1 border border-black cursor-pointer ${
                      beamEnergyGev === p.energyGev
                        ? 'bg-cern-cyan text-black font-bold'
                        : 'bg-canvas-surface text-text-secondary hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 font-mono text-xs pt-1 tabular-nums">
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Rigidity Bρ</span>
                  <span className="text-white font-bold">{colliderMetrics.rigidity.toFixed(1)} T·m</span>
                </div>
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Dipole Field (LHC ρ)</span>
                  <span className="text-cern-cyan font-bold">{colliderMetrics.dipoleB.toFixed(2)} T</span>
                </div>
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Lorentz γ</span>
                  <span className="text-emerald-400 font-bold">{colliderMetrics.kin.gamma.toFixed(1)}</span>
                </div>
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Center-of-Mass √s</span>
                  <span className="text-white font-bold">{colliderMetrics.comTev.toFixed(2)} TeV</span>
                </div>
              </div>

              <div className="p-2.5 bg-canvas-surface border border-black text-[11px] font-sans text-text-secondary">
                <strong className="text-emerald-400 font-mono mr-1">[ELI5]</strong>
                Higher proton speed makes particles resist turning—demanding ultra-cold 8.3–16 Tesla magnets so they stay inside the ring!
              </div>

              <div className="p-2 bg-black border border-zinc-800 overflow-x-auto">
                <MathFormula tex="B\rho = \frac{p\;[\text{GeV}/c]}{0.299792458\,|Z|},\quad B = \frac{B\rho}{\rho}" />
              </div>
            </div>
          )}

          {activeTab === 'discovery' && (
            <div className="space-y-3.5">
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-text-muted">Signal Events (s)</span>
                  <span className="text-emerald-400 font-bold tabular-nums">{signalEvents}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={140}
                  step={1}
                  value={signalEvents}
                  onChange={(e) => setSignalEvents(Number(e.target.value))}
                  className="w-full cursor-pointer"
                  aria-label="Signal Events"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-text-muted">Background Events (b)</span>
                  <span className="text-cern-magenta font-bold tabular-nums">{bgEvents}</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={300}
                  step={5}
                  value={bgEvents}
                  onChange={(e) => setBgEvents(Number(e.target.value))}
                  className="w-full cursor-pointer"
                  aria-label="Background Events"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-text-muted">Collider Energy √s (e⁺e⁻ → μ⁺μ⁻)</span>
                  <span className="text-cern-cyan font-bold tabular-nums">{sqrtSGev.toFixed(2)} GeV</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={120}
                  step={0.5}
                  value={sqrtSGev}
                  onChange={(e) => setSqrtSGev(Number(e.target.value))}
                  className="w-full cursor-pointer"
                  aria-label="Collider Energy in GeV"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 font-mono text-xs tabular-nums">
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Asimov Z₀</span>
                  <span className={`font-bold ${discoveryMetrics.isDiscovery ? 'text-emerald-400' : 'text-[#FFE600]'}`}>
                    {discoveryMetrics.z0.toFixed(3)}σ
                  </span>
                </div>
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Cross Section (QED+Z⁰)</span>
                  <span className="text-cern-cyan font-bold">{discoveryMetrics.sigmaWithZNb.toFixed(3)} nb</span>
                </div>
              </div>

              <div className="p-2.5 bg-canvas-surface border border-black text-[11px] font-sans text-text-secondary">
                <strong className="text-emerald-400 font-mono mr-1">[ELI5]</strong>
                5σ (1-in-3.5-million fluke odds) proves a real discovery bump isn’t random luck, while 91.2 GeV strikes the giant Z⁰ resonance!
              </div>

              <div className="p-2 bg-black border border-zinc-800 overflow-x-auto">
                <MathFormula tex="Z_0 = \sqrt{2\!\left((s+b)\ln\!\left(1 + \frac{s}{b}\right) - s\right)}" />
              </div>
            </div>
          )}

          {activeTab === 'space' && (
            <div className="space-y-3.5">
              <div className="space-y-1 font-mono text-xs">
                <label htmlFor="home-rocket-select" className="text-text-muted block">
                  Global Launch Engine (Stage-1 Cluster)
                </label>
                <select
                  id="home-rocket-select"
                  value={engineId}
                  onChange={(e) => setEngineId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-canvas-surface border-2 border-black text-white font-mono text-xs"
                >
                  {ROCKET_ENGINES.map((eng) => (
                    <option key={eng.id} value={eng.id}>
                      {eng.agency} · {eng.name} (Isp vac {eng.ispVacSec} s)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-text-muted">LEO Payload Mass</span>
                  <span className="text-emerald-400 font-bold tabular-nums">{payloadTons.toFixed(1)} t</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={45}
                  step={0.5}
                  value={payloadTons}
                  onChange={(e) => setPayloadTons(Number(e.target.value))}
                  className="w-full cursor-pointer"
                  aria-label="Payload Mass in Metric Tons"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-text-muted">Black Hole Mass (M☉)</span>
                  <span className="text-[#FFE600] font-bold tabular-nums">{bhMassSolar} M☉</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={100}
                  step={1}
                  value={bhMassSolar}
                  onChange={(e) => setBhMassSolar(Number(e.target.value))}
                  className="w-full cursor-pointer"
                  aria-label="Black Hole Mass in Solar Masses"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 font-mono text-xs tabular-nums">
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">2-Stage Rocket Δv</span>
                  <span className="text-emerald-400 font-bold">
                    {spaceMetrics.mission.twoStageDeltaVKmS.toFixed(2)} km/s
                  </span>
                </div>
                <div className="p-2.5 bg-canvas-surface border border-black">
                  <span className="text-[10px] text-text-muted block">Horizon Radius r_s</span>
                  <span className="text-[#FFE600] font-bold">
                    {spaceMetrics.bh.schwarzschildRadiusKm.toFixed(1)} km
                  </span>
                </div>
              </div>

              <div className="p-2.5 bg-canvas-surface border border-black text-[11px] font-sans text-text-secondary">
                <strong className="text-emerald-400 font-mono mr-1">[ELI5]</strong>
                Rockets must throw most of their mass as fuel to hit 9.3+ km/s, while black holes squeeze mass so tight even light bends and stalls!
              </div>

              <div className="p-2 bg-black border border-zinc-800 overflow-x-auto">
                <MathFormula tex="\Delta v = I_{\text{sp}}\,g_0\ln\!\left(\frac{m_0}{m_f}\right),\quad r_s = \frac{2GM}{c^2}" />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black font-mono text-xs">
            <Link
              href={
                activeTab === 'collider'
                  ? '/simulations?module=lhc'
                  : activeTab === 'discovery'
                    ? '/simulations?module=discovery'
                    : '/simulations?module=universe-laws'
              }
              className="px-3 py-1.5 bg-cern-cyan hover:bg-[#5df0ff] text-black border-2 border-black shadow-[2px_2px_0px_#000] font-bold inline-flex items-center gap-1.5"
            >
              <span>Open Full Simulator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/portfolio"
              className="px-2.5 py-1.5 bg-canvas-surface hover:bg-black text-text-secondary hover:text-white border-2 border-black inline-flex items-center gap-1 text-[11px]"
            >
              <Orbit className="w-3 h-3 text-emerald-400" />
              <span>10/10 Live Benchmarks</span>
            </Link>
          </div>
        </div>

        {/* Right: 60 FPS Live HiDPI CAD Canvas */}
        <div className="lg:col-span-7 bg-black border-2 border-black shadow-[4px_4px_0px_#000] relative min-h-[260px] flex flex-col">
          <div className="px-3 py-1.5 bg-canvas-raised border-b-2 border-black flex items-center justify-between font-mono text-[10px] text-text-muted">
            <span>LIVE 60 FPS HiDPI TELEMETRY CANVAS</span>
            <span className="text-emerald-400">PURE TS SOLVER · ZERO CANNED LOOPS</span>
          </div>
          <canvas
            ref={canvasRef}
            className="w-full flex-1 block min-h-[235px]"
            aria-label="Live Interactive Physics Simulation Canvas"
          />
        </div>
      </div>
    </section>
  );
};
