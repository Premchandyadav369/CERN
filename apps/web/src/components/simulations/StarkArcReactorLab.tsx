'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  Zap,
  Atom,
  Flame,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Cpu,
  Play,
  ArrowUp,
} from 'lucide-react';

type StarkMode = 'reactor' | 'accelerator' | 'repulsor' | 'nanotech' | 'human-lift';
type CoreFuel = 'palladium' | 'new-element' | 'dt-tokamak';

export const StarkArcReactorLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [mode, setMode] = useState<StarkMode>('reactor');

  // Mode 1: Arc Reactor Core
  const [fuel, setFuel] = useState<CoreFuel>('new-element');
  const [confinementT, setConfinementT] = useState<number>(13.2);
  const [powerDrawGw, setPowerDrawGw] = useState<number>(3.0);

  // Mode 2: Basement Particle Accelerator (Iron Man 2)
  const [beamEnergyGev, setBeamEnergyGev] = useState<number>(1.4);
  const [vacuumQuality, setVacuumQuality] = useState<number>(95); // % toward UHV

  // Mode 3: Repulsor & Unibeam Propulsion
  const [ionExhaustKms, setIonExhaustKms] = useState<number>(120); // km/s plasma exhaust
  const [massFlowGSec, setMassFlowGSec] = useState<number>(22); // g/s

  // Mode 4: Suit Thermal / Nanotech Shield
  const [incomingImpactMj, setIncomingImpactMj] = useState<number>(45);
  const [radiatorTempK, setRadiatorTempK] = useState<number>(950);

  // Mode 5: Human Lift & Hover Energy by Mass (kg)
  const [humanMassKg, setHumanMassKg] = useState<number>(70);
  const [liftHeightM, setLiftHeightM] = useState<number>(30);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Human Lift Calculations
  const gravityG = 9.80665;
  const humanWeightN = humanMassKg * gravityG;
  const potentialEnergyJ = humanWeightN * liftHeightM; // E = m * g * h
  const potentialEnergyKj = potentialEnergyJ / 1000;
  const foodKcal = potentialEnergyKj / 4.184;
  const airDroneHoverKw = Math.sqrt(Math.pow(humanWeightN, 3) / (2 * 1.225 * 1.2)) / 1000; // Rotor disc area ~1.2 m^2
  const starkPlasmaHoverMw = (0.5 * humanWeightN * (ionExhaustKms * 1000)) / 1e6;

  // Physics Calculations
  const maxMagneticPressureAtm = (confinementT * confinementT) / (2 * 4e-7 * Math.PI * 101325);
  const plasmaContained = confinementT >= 8.0;
  const palladiumToxicityPct = fuel === 'palladium' ? Math.min(100, Math.round(powerDrawGw * 22)) : 0;
  const overheated = powerDrawGw > 4.2 || !plasmaContained;

  // Repulsor Thrust: F = m_dot * v_e
  const thrustNewtons = (massFlowGSec / 1000) * (ionExhaustKms * 1000);
  const suitWeightN = 180 * 9.81; // ~180 kg Mark VII suit = 1,765 N
  const canHover = thrustNewtons >= suitWeightN;
  const repulsorPowerMw = (0.5 * (massFlowGSec / 1000) * Math.pow(ionExhaustKms * 1000, 2)) / 1e6;

  // Stefan-Boltzmann Thermal Radiated Power (2.1 m^2 suit surface area)
  const sigmaSB = 5.67e-8;
  const radiatedKw = (0.85 * sigmaSB * 2.1 * Math.pow(radiatorTempK, 4)) / 1000;

  // HiDPI 60 FPS Stark Holographic Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1;
    const w = 600;
    const h = 300;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    let raf = 0;
    let t = 0;

    const draw = () => {
      t += reduceMotion ? 0 : 0.032;
      ctx.fillStyle = '#040812';
      ctx.fillRect(0, 0, w, h);

      // Stark Hologram Grid
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 30) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 30) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const cx = w * 0.5;
      const cy = h * 0.52;

      if (mode === 'reactor') {
        // Core Glow
        const coreColor =
          overheated || palladiumToxicityPct > 60
            ? '239, 68, 68'
            : fuel === 'new-element'
            ? '0, 229, 255'
            : fuel === 'palladium'
            ? '56, 189, 248'
            : '0, 255, 102';

        const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 115);
        glow.addColorStop(0, `rgba(${coreColor}, ${0.35 + (powerDrawGw / 5) * 0.25})`);
        glow.addColorStop(1, `rgba(${coreColor}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, 115, 0, Math.PI * 2);
        ctx.fill();

        // Outer Torus Housing
        ctx.strokeStyle = `rgb(${coreColor})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 98, 0, Math.PI * 2);
        ctx.stroke();

        // 10 Superconducting Winding Coils around the Arc Reactor Torus
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2 + t * 0.25;
          ctx.save();
          ctx.translate(cx + Math.cos(ang) * 80, cy + Math.sin(ang) * 80);
          ctx.rotate(ang);
          ctx.fillStyle = '#0D172B';
          ctx.strokeStyle = overheated ? '#EF4444' : '#00E5FF';
          ctx.lineWidth = 2;
          ctx.fillRect(-10, -14, 20, 28);
          ctx.strokeRect(-10, -14, 20, 28);
          ctx.restore();
        }

        // Mark VI Triangular Inner Resonator vs Mark II Circular Core
        if (fuel === 'new-element') {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(Math.sin(t * 0.5) * 0.04);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, -44);
          ctx.lineTo(42, 30);
          ctx.lineTo(-42, 30);
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, 40, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Orbiting Plasma Ions inside Torus
        const ionSpeed = 1.2 + (confinementT / 16) * 2.5;
        for (let p = 0; p < 18; p++) {
          const a = (p / 18) * Math.PI * 2 + t * ionSpeed;
          const jitter = plasmaContained ? 0 : Math.sin(t * 9 + p) * 14;
          const ix = cx + Math.cos(a) * (62 + jitter);
          const iy = cy + Math.sin(a) * (62 + jitter);
          ctx.fillStyle = p % 2 === 0 ? '#00E5FF' : '#FFFFFF';
          ctx.beginPath();
          ctx.arc(ix, iy, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${powerDrawGw.toFixed(1)} GW`, cx, cy + 5);
      } else if (mode === 'accelerator') {
        // Iron Man 2 Basement Copper/Beam Pipe + Prism Target
        const pipeY = cy;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(30, pipeY);
        ctx.lineTo(w - 130, pipeY);
        ctx.stroke();

        // Beam Pulses (scatter if vacuum is poor!)
        const beamAlpha = vacuumQuality / 100;
        const speed = 120 + beamEnergyGev * 40;
        for (let i = 0; i < 10; i++) {
          const bx = 30 + ((t * speed + i * 44) % (w - 165));
          const scatter = ((100 - vacuumQuality) / 100) * Math.sin(t * 7 + i * 2) * 22;
          ctx.fillStyle = `rgba(0, 229, 255, ${0.35 + beamAlpha * 0.65})`;
          ctx.beginPath();
          ctx.arc(bx, pipeY + scatter, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Triangular Vibranium/New-Element Synthesis Prism
        const tx = w - 120;
        ctx.strokeStyle = '#FFE600';
        ctx.fillStyle = 'rgba(255, 230, 0, 0.16)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(tx, pipeY - 34);
        ctx.lineTo(tx + 34, pipeY + 28);
        ctx.lineTo(tx - 34, pipeY + 28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#00FF66';
        ctx.font = '600 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          vacuumQuality > 80 ? 'RESONANCE LOCKED' : 'BEAM SCATTERED BY AIR',
          tx,
          pipeY + 52
        );
      } else if (mode === 'repulsor') {
        // Gauntlet Palm Emitter + Collimated Ion Plasma Plume
        const gx = 135;
        const gy = cy;
        ctx.fillStyle = '#1E293B';
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(gx, gy, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Plasma Exhaust Plume
        const plumeLen = Math.min(390, 90 + (thrustNewtons / 3000) * 280);
        const plumeGrad = ctx.createLinearGradient(gx + 34, gy, gx + 34 + plumeLen, gy);
        plumeGrad.addColorStop(0, 'rgba(0, 229, 255, 0.9)');
        plumeGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.45)');
        plumeGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = plumeGrad;
        ctx.beginPath();
        ctx.moveTo(gx + 30, gy - 12);
        ctx.lineTo(gx + 34 + plumeLen, gy - 32);
        ctx.lineTo(gx + 34 + plumeLen, gy + 32);
        ctx.lineTo(gx + 30, gy + 12);
        ctx.closePath();
        ctx.fill();

        // Streaming plasma ions
        for (let i = 0; i < 16; i++) {
          const ix = gx + 34 + ((t * (120 + ionExhaustKms) + i * 24) % plumeLen);
          const iy = gy + Math.sin(t * 6 + i) * 14;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(ix, iy, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = canHover ? '#00FF66' : '#FFB020';
        ctx.font = '600 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          `${Math.round(thrustNewtons).toLocaleString()} N THRUST (${canHover ? 'FLIGHT READY' : 'BELOW SUIT WEIGHT'})`,
          w * 0.56,
          gy - 58
        );
      } else if (mode === 'human-lift') {
        // Animated Human / Suit Levitation Rig + Energy Vector Gauge
        const padY = h - 42;
        const liftFrac = Math.min(1, liftHeightM / 500);
        const bob = reduceMotion ? 0 : Math.sin(t * 2.4) * 4;
        const figY = padY - 36 - liftFrac * 155 + bob;

        // Launchpad base
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(cx - 70, padY, 140, 10);
        ctx.strokeStyle = '#00E5FF';
        ctx.strokeRect(cx - 70, padY, 140, 10);

        // Downward Plasma Thruster Plume proportional to weight
        const plumeGrad = ctx.createLinearGradient(cx, figY + 14, cx, padY);
        plumeGrad.addColorStop(0, 'rgba(0, 229, 255, 0.85)');
        plumeGrad.addColorStop(1, 'rgba(0, 229, 255, 0.03)');
        ctx.fillStyle = plumeGrad;
        ctx.beginPath();
        ctx.moveTo(cx - 10, figY + 14);
        ctx.lineTo(cx + 10, figY + 14);
        ctx.lineTo(cx + 22 + (humanMassKg / 300) * 20, padY);
        ctx.lineTo(cx - 22 - (humanMassKg / 300) * 20, padY);
        ctx.closePath();
        ctx.fill();

        // Human / Suit Silhouette
        ctx.fillStyle = '#0D172B';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, figY - 18, 9, 0, Math.PI * 2); // head
        ctx.fill();
        ctx.stroke();
        ctx.strokeRect(cx - 10, figY - 8, 20, 24); // torso
        ctx.fillStyle = '#00E5FF';
        ctx.beginPath();
        ctx.arc(cx, figY + 2, 3.5, 0, Math.PI * 2); // chest arc reactor!
        ctx.fill();

        // Height ruler line
        ctx.strokeStyle = 'rgba(255, 230, 0, 0.5)';
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(cx + 55, figY);
        ctx.lineTo(cx + 55, padY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#FFE600';
        ctx.font = '600 11px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`h = ${liftHeightM} m`, cx + 64, (figY + padY) / 2);
        ctx.fillText(`m = ${humanMassKg} kg (${Math.round(humanWeightN)} N)`, cx + 64, figY + 4);
      } else {
        // Nanotech Shield + Stefan-Boltzmann Heat Radiators
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 2;
        for (let ring = 0; ring < 3; ring++) {
          ctx.beginPath();
          ctx.arc(0, 0, 42 + ring * 26, t * (ring % 2 === 0 ? 0.5 : -0.5), t * (ring % 2 === 0 ? 0.5 : -0.5) + 4.4);
          ctx.stroke();
        }
        ctx.restore();

        // Thermal Wave Rings
        const heatRatio = Math.min(1, radiatorTempK / 1800);
        ctx.fillStyle = `rgba(255, ${Math.round(200 - heatRatio * 140)}, 40, 0.25)`;
        ctx.beginPath();
        ctx.arc(cx, cy, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${radiatedKw.toFixed(1)} kW Radiated`, cx, cy + 4);
      }

      // Stark HUD Border & Telemetry Labels
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`STARK INDUSTRIES × CERN PHYSICS // MODULE: ${mode.toUpperCase()}`, 20, 28);

      if (!reduceMotion) raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [
    mode,
    fuel,
    confinementT,
    powerDrawGw,
    beamEnergyGev,
    vacuumQuality,
    ionExhaustKms,
    massFlowGSec,
    radiatorTempK,
    overheated,
    palladiumToxicityPct,
    plasmaContained,
    thrustNewtons,
    canHover,
    radiatedKw,
    humanMassKg,
    liftHeightM,
    humanWeightN,
    reduceMotion,
  ]);

  return (
    <div className="space-y-5">
      <Eli5Card
        title="How Tony Stark's Arc Reactor & Stark Tech Work (Real Physics Edition)"
        analogy="Think of Tony Stark's chest Arc Reactor as a shrunk-down nuclear fusion power plant trapped inside a donut-shaped magnetic bottle! Just like CERN's 8.33 Tesla magnets keep protons flying in a 27 km circle, 10 superconducting coils trap ultra-hot plasma inside a ring the size of a hockey puck."
        keyPoints={[
          'Arc Reactor = A magnetic tokamak ring (like ITER & CERN) converting fusion energy into 3 Gigawatts of electricity—enough to power an entire city!',
          'In Iron Man 2, Tony literally builds a CERN-style particle accelerator in his basement to smash atoms and synthesize a brand-new stable element!'
        ]}
        whatToTry="Switch between the 4 Stark Tech tabs below: Arc Reactor Core, Basement Accelerator, Repulsor Thrusters, and Nanotech Shield!"
        citationLabel="Magnetic Confinement, Relativistic Propulsion & Stefan-Boltzmann Thermal Physics"
      />

      {/* 4-Mode Stark Tech Switcher */}
      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          {[
            { id: 'reactor' as const, label: '1. Arc Reactor Core', icon: Zap },
            { id: 'accelerator' as const, label: '2. Basement Accelerator', icon: Atom },
            { id: 'repulsor' as const, label: '3. Repulsor Thrusters', icon: Flame },
            { id: 'nanotech' as const, label: '4. Nanotech & Heat Shield', icon: Cpu },
            { id: 'human-lift' as const, label: '5. Lift Human (Energy / kg)', icon: ArrowUp },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`px-3 py-2 border-2 border-black inline-flex items-center gap-1.5 cursor-pointer transition-colors duration-150 ${
                  active
                    ? 'bg-cern-cyan text-black font-semibold'
                    : 'bg-canvas-sub text-text-secondary hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        <FidelityBadge type="TOY" />
      </div>

      {/* Main 2-Column Interactive Stark Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Threshold Controls */}
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          {mode === 'reactor' && (
            <>
              <div className="space-y-2">
                <span className="text-xs font-mono font-semibold text-white block">
                  Reactor Core Fuel
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs font-mono">
                  {[
                    { id: 'palladium' as const, label: 'Palladium (Mk II)' },
                    { id: 'new-element' as const, label: 'New Element (Mk VI)' },
                    { id: 'dt-tokamak' as const, label: 'D-T Tokamak (Real)' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFuel(f.id)}
                      className={`py-2 px-2 border border-black cursor-pointer ${
                        fuel === f.id ? 'bg-cern-cyan text-black font-semibold' : 'bg-canvas-sub text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <ThresholdSlider
                label="Magnetic Confinement (B)"
                value={confinementT}
                min={2}
                max={18}
                step={0.2}
                unit="T"
                onChange={setConfinementT}
                thresholdValue={8.33}
                thresholdLabel="LHC 8.33 T"
                minLabel="2 T (Leak)"
                maxLabel="18 T (Stark)"
                zones={[
                  { upTo: 7.9, label: 'Plasma Leak', tone: 'critical', meaning: 'Too weak! Superhot plasma hits the reactor walls and melts the chest housing.' },
                  { upTo: 12.0, label: 'LHC/ITER Range', tone: 'nominal', meaning: 'Confines plasma cleanly inside the superconducting coil torus.' },
                  { upTo: 18.0, label: 'High-Field Core', tone: 'discovery', meaning: 'Extreme Nb₃Sn magnetic pressure—unlocks compact 3+ GW output!' },
                ]}
              />

              <ThresholdSlider
                label="Suit Power Draw"
                value={powerDrawGw}
                min={0.2}
                max={5.0}
                step={0.1}
                unit="GW"
                onChange={setPowerDrawGw}
                thresholdValue={3.0}
                thresholdLabel="3.0 GW Mark VI"
                minLabel="0.2 GW"
                maxLabel="5.0 GW"
                zones={[
                  { upTo: 1.5, label: 'Standby / Flight', tone: 'nominal', meaning: 'Smoothly powers suit telemetry, Jarvis HUD, and hover thrusters.' },
                  { upTo: 3.5, label: 'Combat & Unibeam', tone: 'caution', meaning: 'Full 3 Gigawatts/sec—equal to 3 large nuclear reactors in your chest!' },
                  { upTo: 5.0, label: 'Thermal Overload', tone: 'critical', meaning: 'Exceeds cooling loop! Waste heat would cook the suit without giant radiators.' },
                ]}
              />
            </>
          )}

          {mode === 'accelerator' && (
            <>
              <ThresholdSlider
                label="Basement Beam Energy"
                value={beamEnergyGev}
                min={0.2}
                max={5.0}
                step={0.1}
                unit="GeV"
                onChange={setBeamEnergyGev}
                thresholdValue={1.4}
                thresholdLabel="1.4 GeV ISOLDE"
                zones={[
                  { upTo: 1.0, label: 'Low Energy', tone: 'discovery', meaning: 'Protons bounce off the target’s electric field instead of synthesizing new nuclei.' },
                  { upTo: 3.5, label: 'Synthesis Window', tone: 'nominal', meaning: 'Matches CERN ISOLDE energies—shatters/fuses targets into brand-new elements!' },
                  { upTo: 5.0, label: 'Over-Energy', tone: 'caution', meaning: 'Needs massive concrete shielding against deadly radiation!' },
                ]}
              />

              <ThresholdSlider
                label="Pipe Vacuum Purity"
                value={vacuumQuality}
                min={10}
                max={100}
                step={2}
                unit="%"
                onChange={setVacuumQuality}
                thresholdValue={85}
                thresholdLabel="UHV Required"
                zones={[
                  { upTo: 79, label: 'Too Much Air', tone: 'critical', meaning: 'Movie goof fix: without vacuum pumps, the beam hits air molecules & fizzles out in centimeters!' },
                  { upTo: 100, label: 'CERN UHV', tone: 'nominal', meaning: 'Clean empty space inside the pipe—beam hits the triangular target cleanly!' },
                ]}
              />

              <Link
                href="/simulations?module=create-element"
                className="w-full py-2 px-3 bg-canvas-sub hover:bg-black text-cern-cyan border-2 border-black font-mono text-xs font-medium flex items-center justify-center gap-1.5"
              >
                <span>Open Full Create New Element Lab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}

          {mode === 'repulsor' && (
            <>
              <ThresholdSlider
                label="Plasma Exhaust Speed (vₑ)"
                value={ionExhaustKms}
                min={20}
                max={300}
                step={5}
                unit="km/s"
                onChange={setIonExhaustKms}
                thresholdValue={100}
                thresholdLabel="Hover Threshold"
                zones={[
                  { upTo: 80, label: 'Low Thrust', tone: 'caution', meaning: 'Not enough push yet to lift a 180 kg metal Iron Man suit off the ground.' },
                  { upTo: 220, label: 'Flight Capable', tone: 'nominal', meaning: 'Creates >1,765 Newtons of force—enough to hover and cruise like real ion engines on steroids!' },
                  { upTo: 300, label: 'Mach Burst', tone: 'discovery', meaning: 'Supersonic plasma jet requiring Megawatts of continuous Arc Reactor power.' },
                ]}
              />

              <ThresholdSlider
                label="Ion Mass Flow (ṁ)"
                value={massFlowGSec}
                min={5}
                max={60}
                step={1}
                unit="g/s"
                onChange={setMassFlowGSec}
                zones={[
                  { upTo: 20, label: 'Light Pulse', tone: 'discovery', meaning: 'Conserves onboard propellant while providing precision attitude steering.' },
                  { upTo: 60, label: 'Heavy Boost', tone: 'nominal', meaning: 'High-thrust burst for rapid takeoff & Unibeam recoil.' },
                ]}
              />
            </>
          )}

          {mode === 'nanotech' && (
            <>
              <ThresholdSlider
                label="Incoming Impact Energy"
                value={incomingImpactMj}
                min={5}
                max={120}
                step={5}
                unit="MJ"
                onChange={setIncomingImpactMj}
                thresholdValue={60}
                thresholdLabel="Armor Limit"
                zones={[
                  { upTo: 55, label: 'Absorbed', tone: 'nominal', meaning: 'Nanotech lattice spreads shockwaves evenly across the suit without bruising.' },
                  { upTo: 120, label: 'Heat Spike', tone: 'critical', meaning: 'Energy cannot be destroyed! Absorbing massive hits turns into deadly heat inside the suit.' },
                ]}
              />

              <ThresholdSlider
                label="Suit Radiator Temp (T)"
                value={radiatorTempK}
                min={350}
                max={1800}
                step={50}
                unit="K"
                onChange={setRadiatorTempK}
                thresholdValue={1100}
                thresholdLabel="Glow Threshold"
                zones={[
                  { upTo: 650, label: 'Safe Thermal', tone: 'nominal', meaning: 'Cool enough to wear comfortably—radiates ~5–15 kW like a glowing oven.' },
                  { upTo: 1200, label: 'Red Hot Armor', tone: 'caution', meaning: 'Armor glows bright orange—dumping heat via T⁴ Stefan-Boltzmann radiation!' },
                  { upTo: 1800, label: 'Meltdown Risk', tone: 'critical', meaning: 'Titanium-Gold alloy approaches melting point!' },
                ]}
              />
            </>
          )}

          {mode === 'human-lift' && (
            <>
              <ThresholdSlider
                label="Human + Gear Weight (m)"
                value={humanMassKg}
                min={20}
                max={300}
                step={5}
                unit="kg"
                onChange={setHumanMassKg}
                thresholdValue={180}
                thresholdLabel="180 kg Mk VII Suit"
                minLabel="20 kg Child"
                maxLabel="300 kg Heavy"
                zones={[
                  { upTo: 65, label: 'Light Payload', tone: 'discovery', meaning: `Needs ${Math.round(humanWeightN)} N upward push to float—~${airDroneHoverKw.toFixed(1)} kW with air rotors.` },
                  { upTo: 185, label: 'Human + Suit', tone: 'nominal', meaning: `Needs ${Math.round(humanWeightN).toLocaleString()} N to hover! Stark plasma exhaust uses ${starkPlasmaHoverMw.toFixed(1)} MW continuous.` },
                  { upTo: 300, label: 'Heavy Armor', tone: 'caution', meaning: `Hovering 300 kg via air rotors demands ~${airDroneHoverKw.toFixed(1)} kW (car-engine scale)!` },
                ]}
              />

              <ThresholdSlider
                label="Target Lift Height (h)"
                value={liftHeightM}
                min={1}
                max={500}
                step={5}
                unit="m"
                onChange={setLiftHeightM}
                thresholdValue={100}
                thresholdLabel="100 m Tower"
                minLabel="1 m Jump"
                maxLabel="500 m Skyscraper"
                zones={[
                  { upTo: 40, label: 'Building Climb', tone: 'nominal', meaning: `Pure lift energy = ${potentialEnergyKj.toFixed(1)} kJ (only ${foodKcal.toFixed(1)} food calories!).` },
                  { upTo: 500, label: 'Skyscraper Flight', tone: 'caution', meaning: `Pure climb work = ${potentialEnergyKj.toFixed(0)} kJ (${(potentialEnergyKj / 3600).toFixed(3)} kWh)—hovering in mid-air burns way more!` },
                ]}
              />

              {/* Live Power vs Weight (kg) SVG Graph */}
              <div className="p-2.5 bg-canvas-sub border border-black space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-text-muted">
                  <span>Hover Power vs Mass (20–300 kg)</span>
                  <span className="text-cern-cyan">Air Rotor (kW)</span>
                </div>
                <svg viewBox="0 0 280 96" className="w-full h-24 bg-[#040812] border border-black">
                  <path
                    d={Array.from({ length: 29 }, (_, idx) => {
                      const m = 20 + idx * 10;
                      const wN = m * 9.80665;
                      const kw = Math.sqrt(Math.pow(wN, 3) / (2 * 1.225 * 1.2)) / 1000;
                      const x = 14 + ((m - 20) / 280) * 252;
                      const y = 84 - Math.min(72, (kw / 100) * 72);
                      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                    }).join(' ')}
                    fill="none"
                    stroke="#00E5FF"
                    strokeWidth="2.2"
                  />
                  <circle
                    cx={14 + ((humanMassKg - 20) / 280) * 252}
                    cy={84 - Math.min(72, (airDroneHoverKw / 100) * 72)}
                    r="4.5"
                    fill="#FFE600"
                    stroke="#000"
                  />
                </svg>
              </div>
            </>
          )}

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula
              tex={
                mode === 'reactor'
                  ? 'u_B = \\frac{B^2}{2\\mu_0}, \\qquad P_{\\text{elec}} = \\eta \\, \\dot{E}_{\\text{fusion}}'
                  : mode === 'accelerator'
                  ? 'E = \\gamma m c^2, \\qquad B\\rho = \\frac{p}{q}'
                  : mode === 'repulsor'
                  ? 'F = \\dot{m}\\,v_e, \\qquad P_{\\text{jet}} = \\tfrac{1}{2}\\dot{m}\\,v_e^2'
                  : mode === 'human-lift'
                  ? 'E_{\\text{lift}} = m g h, \\qquad P_{\\text{rotor}} = \\sqrt{\\frac{(mg)^3}{2\\rho A}}'
                  : 'P_{\\text{rad}} = \\varepsilon \\sigma A T^4'
              }
              displayMode
            />
          </div>
        </div>

        {/* Right: Live Holographic Viewport + Movie vs Physics Verifier */}
        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-2 border-black bg-[#040812] overflow-hidden">
              <canvas ref={canvasRef} className="w-full h-[300px] block" />
            </div>

            {/* Live Status & Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
              <div className="p-2.5 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">
                  {mode === 'human-lift' ? 'Elevator Work (mgh)' : 'Magnetic Pressure'}
                </span>
                <span className="text-cern-cyan font-semibold">
                  {mode === 'human-lift' ? `${potentialEnergyKj.toFixed(1)} kJ` : `${Math.round(maxMagneticPressureAtm)} atm`}
                </span>
              </div>
              <div className="p-2.5 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">
                  {mode === 'human-lift' ? 'Hover Force Needed' : 'Repulsor Thrust'}
                </span>
                <span className="text-white font-semibold">
                  {mode === 'human-lift' ? `${Math.round(humanWeightN).toLocaleString()} N` : `${Math.round(thrustNewtons).toLocaleString()} N`}
                </span>
              </div>
              <div className="p-2.5 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">
                  {mode === 'human-lift' ? 'Air Jetpack Power' : 'Jet Power Needed'}
                </span>
                <span className="text-amber-300 font-semibold">
                  {mode === 'human-lift' ? `${airDroneHoverKw.toFixed(1)} kW` : `${repulsorPowerMw.toFixed(1)} MW`}
                </span>
              </div>
              <div className="p-2.5 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">
                  {mode === 'human-lift' ? 'Stark Plasma Hover' : 'Palladium Toxicity'}
                </span>
                <span className={`font-semibold ${mode === 'human-lift' ? 'text-cern-cyan' : palladiumToxicityPct > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {mode === 'human-lift' ? `${starkPlasmaHoverMw.toFixed(1)} MW` : `${palladiumToxicityPct}%`}
                </span>
              </div>
            </div>

            {/* Movie vs Real CERN Physics Verdict */}
            <div
              className={`p-3 border-2 border-black text-xs font-sans flex items-start gap-2 ${
                overheated || palladiumToxicityPct > 40 || (mode === 'accelerator' && vacuumQuality < 80)
                  ? 'bg-red-950/85 text-red-100'
                  : 'bg-emerald-950/85 text-emerald-100'
              }`}
            >
              {overheated || palladiumToxicityPct > 40 || (mode === 'accelerator' && vacuumQuality < 80) ? (
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <div>
                <strong className="font-mono block mb-0.5">
                  {mode === 'reactor' && fuel === 'palladium'
                    ? 'Warning: Palladium Core Poisoning Active!'
                    : mode === 'reactor' && overheated
                    ? 'Warning: Waste Heat Overload (>4.2 GW)!'
                    : mode === 'accelerator' && vacuumQuality < 80
                    ? 'Real Physics Check: Air Molecules Scatter the Beam!'
                    : 'Stark Tech Physics Check: Stable & Contained'}
                </strong>
                {mode === 'reactor' && (
                  <span>
                    A real 3 GW chest reactor produces enough waste heat to vaporize a room unless efficiency is near
                    100%—which is why Stark switched from Palladium to his synthesized New Element core and high-field
                    superconducting coils!
                  </span>
                )}
                {mode === 'accelerator' && (
                  <span>
                    Just like CERN’s Linac4 &amp; ISOLDE, hitting heavy targets really DOES synthesize new elements—but
                    only inside ultra-high vacuum pipes with strong steering magnets!
                  </span>
                )}
                {mode === 'repulsor' && (
                  <span>
                    Firing plasma at {ionExhaustKms} km/s gives {Math.round(thrustNewtons).toLocaleString()} N of lift
                    (requiring {repulsorPowerMw.toFixed(1)} MW)—well within a 3 GW Arc Reactor’s budget!
                  </span>
                )}
                {mode === 'nanotech' && (
                  <span>
                    Energy is always conserved: absorbing a {incomingImpactMj} MJ missile blast has to be radiated away as{' '}
                    {radiatedKw.toFixed(1)} kW of heat via Stefan-Boltzmann T⁴ cooling.
                  </span>
                )}
                {mode === 'human-lift' && (
                  <span>
                    Lifting {humanMassKg} kg up {liftHeightM} m takes only {potentialEnergyKj.toFixed(1)} kJ (just{' '}
                    {foodKcal.toFixed(1)} food Calories—half a samosa or croissant!). Hovering in empty air uses{' '}
                    {airDroneHoverKw.toFixed(1)} kW with air rotors, or {starkPlasmaHoverMw.toFixed(1)} MW with high-speed Stark plasma jets!
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black text-[11px] font-mono text-text-muted">
            <span>Compare with real CERN 16 T magnets &amp; 1.9 K cryogenics</span>
            <Link href="/simulations?module=arc-magnet" className="text-cern-cyan hover:underline flex items-center gap-1">
              <Play className="w-3 h-3" /> Open CERN Cryo Dipole HUD
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
