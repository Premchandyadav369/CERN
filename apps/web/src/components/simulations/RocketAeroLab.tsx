'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  ROCKET_ENGINES,
  calculateRocketPropulsion,
  calculateAeroAndJet,
  type JetCycleType,
} from '@cern-x/sim-core';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  drawVectorArrow,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  Rocket,
  Flame,
  Wind,
  Play,
  Pause,
  Crosshair,
  ShieldCheck,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';

export type AeroSubTab = 'rockets' | 'jets' | 'aero';

interface RocketAeroLabProps {
  activeSubTab?: AeroSubTab;
  onSubTabChange?: (tab: AeroSubTab) => void;
  embedded?: boolean;
}

export const RocketAeroLab: React.FC<RocketAeroLabProps> = ({
  activeSubTab,
  onSubTabChange,
  embedded = false,
}) => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [internalTab, setInternalTab] = useState<AeroSubTab>('rockets');
  const subTab = activeSubTab ?? internalTab;
  const setSubTab = (t: AeroSubTab) => {
    setInternalTab(t);
    onSubTabChange?.(t);
  };

  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Rocket Engine Bench State
  const [engineId, setEngineId] = useState<string>('merlin-1d');
  const [throttlePct, setThrottlePct] = useState<number>(100);
  const [altitudeKm, setAltitudeKm] = useState<number>(0);
  const [massRatio, setMassRatio] = useState<number>(10.0);
  const [launchMassTons, setLaunchMassTons] = useState<number>(60);

  // Jet & Aerodynamics State
  const [jetCycle, setJetCycle] = useState<JetCycleType>('afterburner');
  const [mach, setMach] = useState<number>(1.85);
  const [jetAltKm, setJetAltKm] = useState<number>(12);
  const [aoaDeg, setAoaDeg] = useState<number>(6);
  const [wingAreaM2, setWingAreaM2] = useState<number>(42);

  const selectedEngine = useMemo(
    () => ROCKET_ENGINES.find((e) => e.id === engineId) ?? ROCKET_ENGINES[0],
    [engineId]
  );

  const rocket = useMemo(
    () => calculateRocketPropulsion(selectedEngine, throttlePct, altitudeKm, massRatio, launchMassTons),
    [selectedEngine, throttlePct, altitudeKm, massRatio, launchMassTons]
  );

  const aero = useMemo(
    () => calculateAeroAndJet(mach, jetAltKm, aoaDeg, wingAreaM2, jetCycle),
    [mach, jetAltKm, aoaDeg, wingAreaM2, jetCycle]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);
  const pulseRef = useRef<number>(1);

  const triggerIgnition = () => {
    pulseRef.current = 1.0;
  };

  // Quantitative Live SVG Plot
  const curveSvg = useMemo(() => {
    const pts: string[] = [];
    if (subTab === 'rockets') {
      for (let i = 0; i <= 28; i++) {
        const mr = 1.5 + (i / 28) * 18.5;
        const dv = (rocket.effectiveExhaustMs * Math.log(mr)) / 1000;
        const x = 14 + ((mr - 1.5) / 18.5) * 252;
        const y = 84 - Math.min(72, (dv / 14) * 72);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      const curDv = rocket.deltaVKmS;
      return {
        title: `Tsiolkovsky Δv vs Mass Ratio (${selectedEngine.agency} ${selectedEngine.name})`,
        legend: `LEO 7.8 km/s`,
        path: pts.join(' '),
        dotX: 14 + ((massRatio - 1.5) / 18.5) * 252,
        dotY: 84 - Math.min(72, (curDv / 14) * 72),
        threshY: 84 - Math.min(72, (7.8 / 14) * 72),
        threshLabel: 'LEO 7.8 km/s',
      };
    }
    if (subTab === 'jets') {
      for (let i = 0; i <= 30; i++) {
        const m = 0.2 + (i / 30) * 6.8;
        const eff = calculateAeroAndJet(m, jetAltKm, aoaDeg, wingAreaM2, jetCycle).jetEfficiencyPct;
        const x = 14 + ((m - 0.2) / 6.8) * 252;
        const y = 84 - (eff / 100) * 70;
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: `${jetCycle.toUpperCase()} Propulsion Envelope vs Mach`,
        legend: 'Efficiency %',
        path: pts.join(' '),
        dotX: 14 + ((Math.min(7.0, mach) - 0.2) / 6.8) * 252,
        dotY: 84 - (aero.jetEfficiencyPct / 100) * 70,
        threshY: null as number | null,
        threshLabel: '',
      };
    }
    // aero: L/D vs Mach showing Transonic Sound Barrier drop
    for (let i = 0; i <= 30; i++) {
      const m = 0.3 + (i / 30) * 4.7;
      const ld = calculateAeroAndJet(m, jetAltKm, aoaDeg, wingAreaM2, jetCycle).liftToDragRatio;
      const x = 14 + ((m - 0.3) / 4.7) * 252;
      const y = 84 - Math.min(72, (ld / 22) * 72);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return {
      title: 'Aerodynamic Lift-to-Drag (L/D) vs Mach Number',
      legend: 'Wave Drag Drop',
      path: pts.join(' '),
      dotX: 14 + ((Math.min(5.0, mach) - 0.3) / 4.7) * 252,
      dotY: 84 - Math.min(72, (aero.liftToDragRatio / 22) * 72),
      threshY: null as number | null,
      threshLabel: 'Mach 1.0',
    };
  }, [subTab, rocket, selectedEngine, massRatio, jetAltKm, aoaDeg, wingAreaM2, jetCycle, mach, aero]);

  // First-Grade HiDPI 60 FPS Aerospace CAD Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let isVisible = true;
    const cleanupVis = observeOffscreenVisibility(canvas, (v) => {
      isVisible = v;
    });

    let raf = 0;

    const render = () => {
      if (isPlaying && !reduceMotion && isVisible) {
        phaseRef.current += 0.036;
        pulseRef.current = Math.max(0.15, pulseRef.current * 0.97);
      }

      const vp = setupHiDpiCanvas(canvas, 620, 340);
      if (!vp) return;
      const { ctx, width: w, height: h } = vp;
      const t = phaseRef.current;
      const pulse = pulseRef.current;

      drawCernGridBackdrop(ctx, w, h, {
        accentColor: subTab === 'aero' ? 'rgba(56, 189, 248, 0.08)' : 'rgba(255, 176, 32, 0.075)',
        bgInner: subTab === 'aero' ? '#07152B' : '#140F1C',
        bgOuter: '#03060D',
        gridStep: 26,
        showScanlines: true,
        showCrosshair: false,
      });

      const cy = h * 0.45;

      if (subTab === 'rockets') {
        const bellStartX = 110;
        const nozzleExitX = 188;
        const thrustScale = Math.min(1, rocket.effectiveThrustKn / 2800);
        const vacExpand = 1 - rocket.ambientPressureAtm; // 0 = sea level, 1 = vacuum

        // 1. Machined Turbomachinery Dome + Preburner + Copper/Inconel Bell Nozzle
        const chamberGrad = ctx.createLinearGradient(50, cy - 36, nozzleExitX, cy + 36);
        chamberGrad.addColorStop(0, '#334155');
        chamberGrad.addColorStop(0.5, '#64748B');
        chamberGrad.addColorStop(1, '#1E293B');
        ctx.fillStyle = chamberGrad;
        ctx.strokeStyle = selectedEngine.accentHex;
        ctx.lineWidth = 1.8;

        // Injector Manifold & Chamber
        ctx.fillRect(54, cy - 28, 42, 56);
        ctx.strokeRect(54, cy - 28, 42, 56);

        // Convergent-Divergent De Laval Bell Profile
        ctx.beginPath();
        ctx.moveTo(96, cy - 24);
        ctx.lineTo(bellStartX, cy - 13);
        ctx.quadraticCurveTo(bellStartX + 36, cy - 34, nozzleExitX, cy - 42);
        ctx.lineTo(nozzleExitX, cy + 42);
        ctx.quadraticCurveTo(bellStartX + 36, cy + 34, bellStartX, cy + 13);
        ctx.lineTo(96, cy + 24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Chamber Throat Glowing Hotspot
        const isMethalox = selectedEngine.propellant.includes('Methane');
        const isHydrolox = selectedEngine.propellant.includes('LH');
        const flameTuple = isMethalox ? '168, 85, 247' : isHydrolox ? '0, 229, 255' : '255, 160, 40';
        const flameHex = isMethalox ? '#C084FC' : isHydrolox ? '#38BDF8' : '#FBBF24';

        drawAdditiveGlowDot(ctx, bellStartX, cy, 26 + pulse * 12, flameTuple, 0.95);

        // 2. Supersonic Exhaust Plume: Sea-Level Mach Shock Diamonds vs Vacuum Bell Flare
        const plumeLen = Math.min(w - nozzleExitX - 24, 150 + thrustScale * 220 + vacExpand * 60);
        const exitHalfH = 40;
        const flareHalfH = exitHalfH * (1 - (1 - vacExpand) * 0.15 + vacExpand * 1.45);

        const topEdge: { x: number; y: number }[] = [];
        const botEdge: { x: number; y: number }[] = [];
        for (let i = 0; i <= 24; i++) {
          const u = i / 24;
          const x = nozzleExitX + u * plumeLen;
          // At sea level, pressure pinches beam into periodic Mach shock wave pinches!
          const pinchWave = (1 - vacExpand) * Math.sin(u * 18 - t * 14) * 7 * (1 - u * 0.4);
          const radiusY = exitHalfH + (flareHalfH - exitHalfH) * Math.pow(u, 0.72) + pinchWave;
          topEdge.push({ x, y: cy - radiusY });
          botEdge.push({ x, y: cy + radiusY });
        }
        drawPhosphorCurve(ctx, topEdge, flameHex, 1.9, 0.9);
        drawPhosphorCurve(ctx, botEdge, flameHex, 1.9, 0.9);

        // Glowing Mach Shock Diamonds (visible when atmospheric pressure compresses plume!)
        const diamondCount = Math.max(1, Math.round(7 * (1 - vacExpand * 0.75)));
        for (let d = 1; d <= diamondCount; d++) {
          const du = d / (diamondCount + 0.6);
          const dx = nozzleExitX + du * plumeLen;
          const fade = Math.max(0.15, (1 - du * 0.75) * (1 - vacExpand * 0.65));
          drawAdditiveGlowDot(ctx, dx, cy, 18 * fade + pulse * 6, flameTuple, fade);
          if (vacExpand < 0.7) {
            drawPhosphorCurve(
              ctx,
              [
                { x: dx - 18, y: cy - 18 * (1 - du * 0.3) },
                { x: dx, y: cy },
                { x: dx - 18, y: cy + 18 * (1 - du * 0.3) },
              ],
              '#FFFFFF',
              1.1,
              fade * 0.65
            );
          }
        }

        // Thrust Vector Arrow
        drawVectorArrow(ctx, 50, cy, 16, cy, '#00FF66', 2.4, 7);
        ctx.fillStyle = '#00FF66';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('THRUST', 32, cy - 12);

        // Bottom Engine Readout Strip
        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = selectedEngine.accentHex;
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `${selectedEngine.agency} ${selectedEngine.name} · NOZZLE: ${rocket.expansionRegime} · F=${Math.round(rocket.effectiveThrustKn).toLocaleString()} kN · ṁ=${Math.round(rocket.massFlowKgS)} kg/s`,
          24,
          stripTop + 23
        );
      } else if (subTab === 'jets') {
        // Air-Breathing Jet Engine Cross-Section (Intake -> Fan/Compressor -> Combustor -> Exhaust)
        const inX = 95;
        const combX = 275;
        const nozX = 370;

        // Cowl Nacelle Profile
        ctx.strokeStyle = '#94A3B8';
        ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(inX, cy - 48);
        ctx.lineTo(combX, cy - 40);
        ctx.lineTo(nozX, cy - 28);
        ctx.lineTo(nozX, cy + 28);
        ctx.lineTo(combX, cy + 40);
        ctx.lineTo(inX, cy + 48);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Spinning Fan & Compressor Blades (hidden/fixed for Ramjet/Scramjet)
        if (jetCycle === 'turbofan' || jetCycle === 'afterburner') {
          for (let stage = 0; stage < 4; stage++) {
            const sx = inX + 26 + stage * 24;
            const bladeH = 42 - stage * 4;
            ctx.strokeStyle = '#00E5FF';
            ctx.lineWidth = 2;
            const spinMod = Math.sin(t * 14 + stage * 1.1);
            ctx.beginPath();
            ctx.moveTo(sx, cy - bladeH * Math.abs(spinMod));
            ctx.lineTo(sx, cy + bladeH * Math.abs(spinMod));
            ctx.stroke();
          }
        } else {
          // Supersonic Oblique Intake Shock Cone Wedge for Ramjet / Scramjet
          drawPhosphorCurve(
            ctx,
            [
              { x: inX - 38, y: cy },
              { x: inX + 18, y: cy - 38 },
              { x: inX + 18, y: cy + 38 },
              { x: inX - 38, y: cy },
            ],
            '#38BDF8',
            1.8,
            0.85
          );
        }

        // Incoming Airflow Streamlines
        for (let r = -1; r <= 1; r++) {
          const ay = cy + r * 20;
          drawVectorArrow(ctx, 26, ay, inX - 8, ay, '#38BDF8', 1.4, 5);
        }

        // Combustor Flameholder + Afterburner / Scramjet Plume
        const flameOk = aero.jetEfficiencyPct > 25;
        drawAdditiveGlowDot(
          ctx,
          combX,
          cy,
          24 + (aero.jetEfficiencyPct / 100) * 14,
          flameOk ? '255, 160, 40' : '239, 68, 68',
          flameOk ? 0.95 : 0.45
        );

        const exhaustPts = Array.from({ length: 16 }, (_, i) => {
          const u = i / 15;
          return {
            x: nozX + u * (w - nozX - 28),
            y: cy + Math.sin(u * 20 - t * 15) * (flameOk ? 10 : 3) * (1 - u * 0.4),
          };
        });
        drawPhosphorCurve(ctx, exhaustPts, flameOk ? '#FB923C' : '#EF4444', flameOk ? 2.4 : 1.2, flameOk ? 0.9 : 0.45);

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = flameOk ? '#00FF66' : '#EF4444';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `CYCLE: ${jetCycle.toUpperCase()} · MACH ${mach.toFixed(2)} (${Math.round(aero.airspeedKmh).toLocaleString()} km/h) · EFFICIENCY: ${Math.round(aero.jetEfficiencyPct)}% · T_stag = ${Math.round(aero.stagnationTempK)} K`,
          24,
          stripTop + 23
        );
      } else {
        // Supersonic Aerodynamics Wind Tunnel & Mach Shock Cone
        const wingCx = w * 0.48;
        const radAoa = (-aoaDeg * Math.PI) / 180;

        // 1. Incoming Laminar Wind Tunnel Streamlines deflecting over Cambered Foil
        for (let s = -4; s <= 4; s++) {
          const baseY = cy + s * 22;
          const pts: { x: number; y: number }[] = [];
          for (let i = 0; i <= 34; i++) {
            const x = 24 + (i / 34) * (w - 48);
            const dx = x - wingCx;
            const distSq = dx * dx + (baseY - cy) * (baseY - cy);
            const foilBump = Math.exp(-distSq / 4200);
            const upwash = s <= 0 ? -18 * foilBump * (1 + aoaDeg / 18) : 10 * foilBump;
            const wakeTurb = aero.stalled && x > wingCx + 35 && Math.abs(s) <= 2 ? Math.sin(x * 0.25 - t * 12 + s) * 11 : 0;
            pts.push({ x, y: baseY + upwash + wakeTurb });
          }
          drawPhosphorCurve(ctx, pts, aero.stalled && Math.abs(s) <= 2 ? '#EF4444' : '#38BDF8', 1.3, 0.65);
        }

        // 2. Supersonic Prandtl-Meyer / Mach Shock Cone when Mach > 1.0
        if (aero.machConeDeg !== null) {
          const noseX = wingCx - 64;
          const muRad = (aero.machConeDeg * Math.PI) / 180;
          const coneSpanX = 240;
          const coneRiseY = Math.tan(muRad) * coneSpanX;
          drawPhosphorCurve(
            ctx,
            [
              { x: noseX + coneSpanX, y: cy - coneRiseY },
              { x: noseX, y: cy },
              { x: noseX + coneSpanX, y: cy + coneRiseY },
            ],
            '#FFE600',
            2.2,
            0.95
          );
          // Stagnation thermal plasma on leading edge at hypersonic Mach > 2.5
          if (mach > 2.4) {
            drawAdditiveGlowDot(ctx, noseX, cy, 18 + (mach - 2.4) * 5, '255, 110, 40', 0.9);
          }
        }

        // 3. Airfoil / Delta Wing Cross-Section rotated by Angle of Attack
        ctx.save();
        ctx.translate(wingCx, cy);
        ctx.rotate(radAoa);
        const wingGrad = ctx.createLinearGradient(-64, -12, 64, 12);
        wingGrad.addColorStop(0, '#E2E8F0');
        wingGrad.addColorStop(0.5, '#64748B');
        wingGrad.addColorStop(1, '#1E293B');
        ctx.fillStyle = wingGrad;
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-64, 0);
        ctx.quadraticCurveTo(-18, -20, 68, 2);
        ctx.quadraticCurveTo(0, 8, -64, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 4. Lift & Drag Vector Arrows
        const liftPx = Math.min(72, 18 + Math.abs(aero.liftKn) * 0.08);
        const dragPx = Math.min(72, 14 + aero.dragKn * 0.25);
        drawVectorArrow(ctx, wingCx, cy, wingCx, cy - liftPx, aero.stalled ? '#EF4444' : '#00FF66', 2.4, 7);
        drawVectorArrow(ctx, wingCx, cy, wingCx + dragPx, cy, '#FBBF24', 2.2, 6);
        ctx.fillStyle = aero.stalled ? '#EF4444' : '#00FF66';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(aero.stalled ? 'STALL (FLOW SEPARATED)' : `LIFT ${Math.round(aero.liftKn)} kN`, wingCx + 6, cy - liftPx + 6);
        ctx.fillStyle = '#FBBF24';
        ctx.fillText(`DRAG ${Math.round(aero.dragKn)} kN`, wingCx + dragPx + 6, cy + 4);

        const stripTop = h - 54;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 38);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 38);
        ctx.fillStyle = '#00E5FF';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          aero.machConeDeg !== null
            ? `SUPERSONIC MACH ${mach.toFixed(2)} · SHOCK CONE μ = ${aero.machConeDeg.toFixed(1)}° · MAX-Q = ${aero.dynamicPressureKpa.toFixed(1)} kPa · L/D = ${aero.liftToDragRatio.toFixed(1)}`
            : `SUBSONIC MACH ${mach.toFixed(2)} · NO SHOCK WAVE · MAX-Q = ${aero.dynamicPressureKpa.toFixed(1)} kPa · L/D = ${aero.liftToDragRatio.toFixed(1)}`,
          24,
          stripTop + 23
        );
      }

      // Top Left Telemetry Badge
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`PARTON × AEROSPACE CAD // MODULE: ${subTab.toUpperCase()}`, 18, 22);

      if (isPlaying && !reduceMotion && isVisible) {
        raf = requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      cancelAnimationFrame(raf);
      cleanupVis();
    };
  }, [subTab, isPlaying, selectedEngine, rocket, aero, mach, aoaDeg, jetCycle, reduceMotion]);

  return (
    <div className="space-y-5">
      {/* Standalone Top Switcher if NOT embedded inside UniverseLawsLab */}
      {!embedded && (
        <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            {[
              { id: 'rockets' as const, label: 'Global Rocket Engines (Merlin, Raptor, CE-20, RS-25, YF-100)', icon: Rocket },
              { id: 'jets' as const, label: 'Jet Engines (Turbofan to Scramjet)', icon: Flame },
              { id: 'aero' as const, label: 'Supersonic Aerodynamics & Shock Waves', icon: Wind },
            ].map((t) => {
              const Icon = t.icon;
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id)}
                  className={`px-3 py-2 border-2 border-black inline-flex items-center gap-1.5 cursor-pointer ${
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
      )}

      {/* Global Space Agency Engine Matrix when in Rockets mode */}
      {subTab === 'rockets' && (
        <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-white font-semibold">
              Select Flight-Proven Rocket Engine (USA · India · Europe · Japan · China)
            </span>
            <span className="text-text-muted text-[10px]">
              Real sea-level &amp; vacuum thrust / Isp · Tsiolkovsky single-stage simulation
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-2 text-xs font-mono">
            {ROCKET_ENGINES.map((eng) => {
              const active = eng.id === engineId;
              return (
                <button
                  key={eng.id}
                  type="button"
                  onClick={() => {
                    setEngineId(eng.id);
                    if (eng.id === 'ce-20') {
                      setLaunchMassTons(14);
                      setAltitudeKm(65);
                    } else if (eng.id === 'f-1') {
                      setLaunchMassTons(350);
                      setAltitudeKm(0);
                    } else {
                      setLaunchMassTons(60);
                    }
                    triggerIgnition();
                  }}
                  className={`p-2.5 border-2 border-black text-left cursor-pointer transition-colors duration-150 ${
                    active
                      ? 'bg-cern-cyan text-black font-semibold shadow-[2px_2px_0px_#000]'
                      : 'bg-canvas-sub text-text-secondary hover:text-white hover:bg-canvas-raised'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] opacity-85">
                    <span>
                      {eng.agency} · {eng.country}
                    </span>
                    <span>{eng.chamberPressureMpa} MPa</span>
                  </div>
                  <div className="text-xs font-bold mt-0.5">{eng.name}</div>
                  <div className="text-[10px] opacity-80 truncate">
                    {eng.vehicle} · {eng.propellant}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main 2-Column Interactive Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Controls, Presets & SVG Chart */}
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          {subTab === 'rockets' && (
            <>
              <ThresholdSlider
                label="Throttle Level"
                value={throttlePct}
                min={30}
                max={109}
                step={2}
                unit="%"
                onChange={setThrottlePct}
                thresholdValue={100}
                thresholdLabel="100% Rated"
                zones={[
                  { upTo: 70, label: 'Deep Throttle', tone: 'discovery', meaning: 'Merlin & Raptor throttle deep for Max-Q passage and propulsive vertical landing.' },
                  { upTo: 109, label: 'Full Burn', tone: 'nominal', meaning: `Firing at ${Math.round(rocket.effectiveThrustKn).toLocaleString()} kN thrust (RS-25 flights up to 109%).` },
                ]}
              />
              <ThresholdSlider
                label="Climb Altitude (Expansion Regime)"
                value={altitudeKm}
                min={0}
                max={100}
                step={2}
                unit="km"
                onChange={setAltitudeKm}
                thresholdValue={25}
                thresholdLabel="Upper Air"
                zones={[
                  { upTo: 9, label: 'Sea Level', tone: 'caution', meaning: 'Dense air squeezes the plume into tight supersonic Mach shock diamonds!' },
                  { upTo: 100, label: 'Vacuum Flare', tone: 'nominal', meaning: `Near vacuum expands Isp to ${Math.round(rocket.effectiveIspSec)} s (${rocket.expansionRegime}).` },
                ]}
              />
              <ThresholdSlider
                label="Stage Mass Ratio (m₀ / mf)"
                value={massRatio}
                min={1.5}
                max={20.0}
                step={0.5}
                unit="×"
                onChange={setMassRatio}
                thresholdValue={8.0}
                thresholdLabel="Orbital Fuel"
                zones={[
                  { upTo: 5.5, label: 'Suborbital', tone: 'caution', meaning: `Single-stage Δv = ${rocket.deltaVKmS.toFixed(2)} km/s (needs 7.8 km/s for Low Earth Orbit).` },
                  { upTo: 20.0, label: 'Orbit / Escape', tone: 'nominal', meaning: `Tsiolkovsky Δv reaches ${rocket.deltaVKmS.toFixed(2)} km/s!` },
                ]}
              />
            </>
          )}

          {(subTab === 'jets' || subTab === 'aero') && (
            <>
              {subTab === 'jets' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] font-mono">
                  {(['turbofan', 'afterburner', 'ramjet', 'scramjet'] as JetCycleType[]).map((jc) => (
                    <button
                      key={jc}
                      type="button"
                      onClick={() => {
                        setJetCycle(jc);
                        if (jc === 'turbofan') setMach(0.85);
                        if (jc === 'afterburner') setMach(1.85);
                        if (jc === 'ramjet') setMach(3.2);
                        if (jc === 'scramjet') setMach(5.8);
                      }}
                      className={`py-2 px-1 border border-black uppercase cursor-pointer ${
                        jetCycle === jc ? 'bg-cern-cyan text-black font-semibold' : 'bg-canvas-sub text-white'
                      }`}
                    >
                      {jc}
                    </button>
                  ))}
                </div>
              )}

              <ThresholdSlider
                label="Flight Speed (Mach Number)"
                value={mach}
                min={0.25}
                max={7.5}
                step={0.05}
                unit="M"
                onChange={setMach}
                thresholdValue={1.0}
                thresholdLabel="Mach 1.0 Sound"
                zones={[
                  { upTo: 0.99, label: 'Subsonic', tone: 'nominal', meaning: 'Air adjusts ahead of the nose cleanly; no shock cone forms.' },
                  { upTo: 5.0, label: 'Supersonic', tone: 'discovery', meaning: `Breaks sound barrier with shock cone half-angle μ = ${aero.machConeDeg?.toFixed(1) ?? '--'}°.` },
                  { upTo: 7.5, label: 'Hypersonic', tone: 'critical', meaning: `Extreme stagnation air heating to ${Math.round(aero.stagnationTempK)} K!` },
                ]}
              />

              <ThresholdSlider
                label="Wing Angle of Attack (α)"
                value={aoaDeg}
                min={0}
                max={22}
                step={1}
                unit="°"
                onChange={setAoaDeg}
                thresholdValue={15}
                thresholdLabel="15° Stall!"
                zones={[
                  { upTo: 15, label: 'Attached Lift', tone: 'nominal', meaning: `Smooth airflow creates ${Math.round(aero.liftKn)} kN lift (L/D = ${aero.liftToDragRatio.toFixed(1)}).` },
                  { upTo: 22, label: 'Aerodynamic Stall', tone: 'critical', meaning: 'Air detaches off the upper wing surface—lift collapses while drag spikes!' },
                ]}
              />

              <ThresholdSlider
                label="Flight Altitude"
                value={jetAltKm}
                min={0}
                max={32}
                step={1}
                unit="km"
                onChange={setJetAltKm}
                zones={[
                  { upTo: 12, label: 'Dense Air / Max-Q', tone: 'caution', meaning: `High dynamic pressure ${aero.dynamicPressureKpa.toFixed(1)} kPa stresses wings.` },
                  { upTo: 32, label: 'Stratosphere', tone: 'nominal', meaning: 'Thin air cuts drag steeply—why jets cruise high up!' },
                ]}
              />
            </>
          )}

          {/* Quantitative SVG Plot */}
          <div className="p-2.5 bg-canvas-sub border border-black space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono text-text-muted">
              <span>{curveSvg.title}</span>
              <span className="text-cern-cyan">{curveSvg.legend}</span>
            </div>
            <svg viewBox="0 0 280 96" className="w-full h-24 bg-[#040812] border border-black">
              {curveSvg.threshY !== null && (
                <>
                  <line
                    x1={10}
                    y1={curveSvg.threshY}
                    x2={270}
                    y2={curveSvg.threshY}
                    stroke="#00FF66"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text x={14} y={Math.max(12, curveSvg.threshY - 4)} fill="#00FF66" fontSize="8" fontFamily="monospace">
                    {curveSvg.threshLabel}
                  </text>
                </>
              )}
              <path d={curveSvg.path} fill="none" stroke="#00E5FF" strokeWidth="2.2" />
              <circle cx={curveSvg.dotX} cy={curveSvg.dotY} r="4.5" fill="#FFE600" stroke="#000" strokeWidth="1.2" />
            </svg>
          </div>

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula
              tex={
                subTab === 'rockets'
                  ? '\\Delta v = I_{\\text{sp}}\\,g_0\\,\\ln\\left(\\frac{m_0}{m_f}\\right), \\qquad F = \\dot{m}\\,v_e + (p_e - p_a)A_e'
                  : subTab === 'jets'
                  ? 'T_0 = T_a\\left(1 + \\frac{\\gamma - 1}{2}M^2\\right), \\qquad F = \\dot{m}(v_j - V)'
                  : '\\sin\\mu = \\frac{1}{M}, \\qquad L = \\tfrac{1}{2}\\rho V^2 A\\,C_L'
              }
              displayMode
            />
          </div>
        </div>

        {/* Right CAD Viewport + Telemetry Strip */}
        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-black text-xs font-mono">
              <span className="text-white font-semibold">
                {subTab === 'rockets' && `${selectedEngine.agency} ${selectedEngine.name} (${selectedEngine.vehicle})`}
                {subTab === 'jets' && `Compressible Air-Breathing Cycle (${jetCycle.toUpperCase()})`}
                {subTab === 'aero' && 'Supersonic Wind Tunnel & Shock Cone Analyzer'}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={triggerIgnition}
                  className="px-2.5 py-1 bg-cern-cyan hover:bg-sky-300 text-black font-semibold border border-black cursor-pointer inline-flex items-center gap-1"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>{subTab === 'rockets' ? 'Ignite Test Fire' : 'Pulse Airflow'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-white border border-black cursor-pointer inline-flex items-center gap-1"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
              </div>
            </div>

            <div className="border-2 border-black bg-[#03060D] overflow-hidden">
              <canvas ref={canvasRef} className="w-full h-[340px] block" />
            </div>

            {/* 4 Telemetry Readout Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
              {subTab === 'rockets' ? (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Effective Thrust</span>
                    <span className="text-cern-cyan font-semibold">{Math.round(rocket.effectiveThrustKn).toLocaleString()} kN</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Specific Impulse</span>
                    <span className="text-white font-semibold">{Math.round(rocket.effectiveIspSec)} s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Tsiolkovsky Δv</span>
                    <span className="text-amber-300 font-semibold">{rocket.deltaVKmS.toFixed(2)} km/s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Stage TWR ({launchMassTons}t)</span>
                    <span className={rocket.twr >= 1.0 ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'}>
                      {rocket.twr.toFixed(2)}× {rocket.twr >= 1.0 ? 'LIFTOFF' : 'UPPER STG'}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Airspeed</span>
                    <span className="text-cern-cyan font-semibold">{Math.round(aero.airspeedKmh).toLocaleString()} km/h</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Wing Lift / Drag</span>
                    <span className="text-white font-semibold">{aero.liftToDragRatio.toFixed(1)} L/D</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Stagnation Temp</span>
                    <span className="text-amber-300 font-semibold">{Math.round(aero.stagnationTempK)} K</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Mach Cone / State</span>
                    <span className={aero.stalled ? 'text-red-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                      {aero.stalled ? 'STALLED' : aero.machConeDeg ? `${aero.machConeDeg.toFixed(1)}° CONE` : 'SUBSONIC'}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Aerospace Engineering Verdict */}
            <div
              className={`p-3 border-2 border-black text-xs font-sans flex items-start gap-2 ${
                (subTab === 'aero' && aero.stalled) || (subTab === 'jets' && aero.jetEfficiencyPct < 30)
                  ? 'bg-amber-950/85 text-amber-100'
                  : 'bg-emerald-950/85 text-emerald-100'
              }`}
            >
              {(subTab === 'aero' && aero.stalled) || (subTab === 'jets' && aero.jetEfficiencyPct < 30) ? (
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <div>
                <strong className="font-mono block mb-0.5">
                  {subTab === 'rockets' && `${selectedEngine.agency} ${selectedEngine.name} · ${selectedEngine.cycle}`}
                  {subTab === 'jets' && `${jetCycle.toUpperCase()} Regime Analysis`}
                  {subTab === 'aero' && (aero.stalled ? 'Wing Stall Warning (>15° AoA)' : 'Compressible Flow & Sonic Shock Check')}
                </strong>
                <span>
                  {subTab === 'rockets' && selectedEngine.highlight}
                  {subTab === 'jets' && aero.jetOperationalNote}
                  {subTab === 'aero' &&
                    `At Mach ${mach.toFixed(2)} and ${jetAltKm} km altitude, ambient speed of sound is ${Math.round(aero.speedOfSoundMs)} m/s and dynamic Max-Q pressure is ${aero.dynamicPressureKpa.toFixed(1)} kPa.`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black text-[11px] font-mono text-text-muted">
            <Link href="/learn?tab=glossary&term=tsiolkovsky-rocket" className="text-cern-cyan hover:underline flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> Open Rocketry &amp; Aerodynamics Glossary
            </Link>
            <span>Propellant flow &amp; exhaust velocity computed live in @cern-x/sim-core</span>
          </div>
        </div>
      </div>
    </div>
  );
};
