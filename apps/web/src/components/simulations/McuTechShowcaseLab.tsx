'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  calculateAvengersQuantumTunnel,
  calculateFalconExoWings,
  calculatePymParticles,
  calculateStormbreakerBifrost,
  calculateWakandaVibraniumTech,
  calculateWarMachineArmor,
  type McuTechId,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import { observeOffscreenVisibility, setupHiDpiCanvas } from '@/lib/cernVisuals';
import { renderMcuTechFrame } from './mcuTechRenderer2D';
import { Pause, Play, Sparkles } from 'lucide-react';

interface McuTechMeta {
  title: string;
  hero: string;
  eli5Title: string;
  analogy: string;
  keyPoints: string[];
  tex: string;
}

const META: Record<McuTechId, McuTechMeta> = {
  'pym-particles': {
    title: 'Pym Particles: Atomic Spacing vs Mass Conservation',
    hero: 'Ant-Man & Wasp',
    eli5Title: 'ELI5: What Happens If You Shrink a Human Without Removing Their Weight?',
    analogy: 'Atoms are 99.9999999% empty space! Movies say Pym Particles squeeze the gaps between atoms while keeping your weight the same—which would make you denser than a steel anvil, or collapse into a tiny black hole if squeezed far enough!',
    keyPoints: [
      'When mass stays fixed at 78 kg, shrinking 100× raises density by 1,000,000× (ρ ∝ s⁻³).',
      'Toggle "Keep Mass Fixed" off to compare realistic volumetric scaling vs. Square-Cube muscle limits!',
    ],
    tex: '\\rho = \\frac{M}{V_0 s^3}, \\qquad r_s = \\frac{2GM}{c^2}, \\qquad \\frac{\\text{Strength}}{\\text{Weight}} \\propto \\frac{1}{s}',
  },
  stormbreaker: {
    title: 'Thor Stormbreaker: Uru Star-Core Forge & Bifrost Bridge',
    hero: 'Thor · Nidavellir',
    eli5Title: 'ELI5: Can a Spinning Axe Open a Wormhole Using a Dying Star?',
    analogy: 'Nidavellir heats dense Uru metal with raw starlight (σT⁴), spinning Stormbreaker packs huge angular momentum, and the Bifrost acts like a rainbow Einstein–Rosen wormhole requiring colossal throat energy.',
    keyPoints: [
      'Thermal radiance grows as temperature to the FOURTH power (doubling T jumps heat flux 16×!).',
      'Above Mach 1, aerodynamic shock waves tighten into a sharp cone: sin(θ) = 1 / Mach.',
    ],
    tex: 'j^* = \\sigma T^4, \\qquad L = I\\omega, \\qquad \\sin\\theta = \\frac{1}{M}',
  },
  'falcon-wings': {
    title: 'Falcon EXO-7 Wing Suit & Redwing Recon Optics',
    hero: 'Sam Wilson (Captain America)',
    eli5Title: 'ELI5: How Do Swept Carbon Wings Carve High-G Turns?',
    analogy: 'Tilting sideways tilts your lift arrow—so to stay level in a steep 60° bank turn, your wings must pull 2× your weight (2g)! Higher altitude thins the air, forcing faster speeds to stay aloft.',
    keyPoints: [
      'Turn load factor grows sharply as bank angle rises: n = 1 / cos(φ).',
      'Redwing’s camera sharpness obeys Rayleigh optical diffraction (θ = 1.22 λ / D).',
    ],
    tex: 'L = \\tfrac{1}{2}\\rho(h) v^2 S C_L, \\qquad n = \\frac{1}{\\cos\\phi}, \\qquad \\theta = \\frac{1.22\\lambda}{D}',
  },
  'war-machine': {
    title: 'War Machine / Battle Machine Exo-Armor & Recoil Balance',
    hero: 'James Rhodes',
    eli5Title: 'ELI5: Why Doesn’t a Shoulder Railgun Flip War Machine Backward?',
    analogy: 'Every bullet fired pushes back just as hard (Newton’s 3rd Law)! At 100 rounds per second, recoil acts like a continuous jet engine—and waste heat turns the armor glowing hot unless cooled by high-speed airflow.',
    keyPoints: [
      'Recoil thrust scales linearly with fire rate × bullet mass × muzzle speed (F = ṁ v_exit).',
      'Radiative cooling follows Stefan–Boltzmann emission (P = εσAT⁴) across the hull.',
    ],
    tex: 'F_{\\text{recoil}} = \\dot{m}\\,v_{\\text{exit}}, \\qquad P_{\\text{rad}} = \\varepsilon\\sigma A T^4',
  },
  'avengers-quantum': {
    title: 'Avengers Quantum Tunnel: Casimir Plates & Inverted Möbius',
    hero: 'Banner & Stark · Time Heist',
    eli5Title: 'ELI5: Real Quantum Tunneling vs. Movie Time-Heist GPS',
    analogy: 'Real physics actually HAS negative energy density between two nanometer-close metal plates (the Casimir Effect) and particles teleporting through barriers (Quantum Tunneling)—though real time-reversal stays strictly theoretical!',
    keyPoints: [
      'Casimir force explodes as plate spacing shrinks (1 / d⁴ law) — halving d multiplies pressure 16×!',
      'Notice the Möbius eigenvalue stability peaks right at a 180° inverted strip twist.',
    ],
    tex: '|P_C| = \\frac{\\pi^2\\hbar c}{240\\,d^4}, \\qquad T_{\\text{WKB}} \\approx e^{-2\\kappa d}',
  },
  'wakanda-tech': {
    title: 'Wakanda Vibranium Kinetic Suit & Vision Phasing',
    hero: 'Black Panther & Vision',
    eli5Title: 'ELI5: Storing Punch Energy in a Suit & Walking Through Walls',
    analogy: 'A kinetic capacitor catches shock energy as lattice vibrations and dumps it all back in milliseconds—so even a modest energy charge unleashes megawatts of peak pulse power (Power = Energy ÷ Time)!',
    keyPoints: [
      'Releasing 450 kJ in 10 ms yields a massive 45 MW pulse — timing is everything!',
      'Vision’s phasing models quantum barrier transmission probability rising as effective density drops.',
    ],
    tex: 'P = \\frac{E_{\\text{stored}}}{\\Delta t}, \\qquad \\rho_{\\text{eff}} = \\rho_0(1 - \\eta_{\\text{phase}})',
  },
};

export const McuTechShowcaseLab: React.FC<{ techId: McuTechId }> = ({ techId }) => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [isPlaying, setIsPlaying] = useState(true);
  const [pulse, setPulse] = useState(0);

  // Pym Particles
  const [pymExp, setPymExp] = useState(-2);
  const [pymPreserveMass, setPymPreserveMass] = useState(true);

  // Stormbreaker
  const [stormMach, setStormMach] = useState(6.5);
  const [stormTempK, setStormTempK] = useState(9200);
  const [bifrostRadiusCm, setBifrostRadiusCm] = useState(65);

  // Falcon EXO-7
  const [falconSpeedKmh, setFalconSpeedKmh] = useState(340);
  const [falconAltKm, setFalconAltKm] = useState(2.2);
  const [falconBankDeg, setFalconBankDeg] = useState(42);
  const [falconThrustKn, setFalconThrustKn] = useState(3.6);

  // War Machine
  const [wmFireRate, setWmFireRate] = useState(75);
  const [wmMuzzleMs, setWmMuzzleMs] = useState(2100);
  const [wmPowerMw, setWmPowerMw] = useState(9);
  const [wmFlightMs, setWmFlightMs] = useState(140);

  // Avengers Quantum Tunnel
  const [qtGapNm, setQtGapNm] = useState(14);
  const [qtMobiusDeg, setQtMobiusDeg] = useState(180);
  const [qtPowerGw, setQtPowerGw] = useState(150);

  // Wakanda Vibranium & Vision
  const [wkImpactKj, setWkImpactKj] = useState(420);
  const [wkDischargeMs, setWkDischargeMs] = useState(8);
  const [wkPhasePct, setWkPhasePct] = useState(25);

  const pym = useMemo(() => calculatePymParticles(pymExp, pymPreserveMass), [pymExp, pymPreserveMass]);
  const storm = useMemo(() => calculateStormbreakerBifrost(stormMach, stormTempK, bifrostRadiusCm), [stormMach, stormTempK, bifrostRadiusCm]);
  const falcon = useMemo(() => calculateFalconExoWings(falconSpeedKmh, falconAltKm, falconBankDeg, falconThrustKn), [falconSpeedKmh, falconAltKm, falconBankDeg, falconThrustKn]);
  const wm = useMemo(() => calculateWarMachineArmor(wmFireRate, wmMuzzleMs, wmPowerMw, wmFlightMs), [wmFireRate, wmMuzzleMs, wmPowerMw, wmFlightMs]);
  const qt = useMemo(() => calculateAvengersQuantumTunnel(qtGapNm, qtMobiusDeg, qtPowerGw), [qtGapNm, qtMobiusDeg, qtPowerGw]);
  const wk = useMemo(() => calculateWakandaVibraniumTech(wkImpactKj, wkDischargeMs, wkPhasePct), [wkImpactKj, wkDischargeMs, wkPhasePct]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);
  const pulseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => { visible = v; });
    let raf = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;
      if (isPlaying && !reduceMotion) {
        raf = requestAnimationFrame(loop);
      }
      if (!visible) return;
      if (isPlaying && !reduceMotion) {
        phaseRef.current += 1.4 * dt;
      }
      pulseRef.current = Math.max(0, pulseRef.current - dt * 2.2);

      const vp = setupHiDpiCanvas(canvas, 680, 340);
      if (!vp) return;
      renderMcuTechFrame({
        ctx: vp.ctx,
        w: vp.width,
        h: vp.height,
        t: phaseRef.current,
        pulse: pulseRef.current,
        tab: techId,
        pym,
        pymExp,
        pymPreserveMass,
        storm,
        falcon,
        falconBankDeg,
        falconAltKm,
        wm,
        wmFireRate,
        qt,
        qtGapNm,
        qtMobiusDeg,
        wk,
      });
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [techId, isPlaying, reduceMotion, pulse, pym, pymExp, pymPreserveMass, storm, falcon, falconBankDeg, falconAltKm, wm, wmFireRate, qt, qtGapNm, qtMobiusDeg, wk]);

  const meta = META[techId];

  return (
    <div className="space-y-4">
      <Eli5Card
        title={meta.eli5Title}
        analogy={meta.analogy}
        keyPoints={meta.keyPoints}
        citationLabel={`${meta.hero} · Real-Physics Analogue (@cern-x/sim-core/mcuTech)`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-cern-cyan uppercase">{meta.hero}</span>
            <FidelityBadge type="ANALYTIC" />
          </div>

          {techId === 'pym-particles' && (
            <>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                <button type="button" onClick={() => setPymExp(-9)} className="py-1.5 border border-black bg-canvas-sub hover:bg-purple-400 hover:text-black font-bold cursor-pointer">Quantum Realm</button>
                <button type="button" onClick={() => setPymExp(-2)} className="py-1.5 border border-black bg-canvas-sub hover:bg-cern-cyan hover:text-black font-bold cursor-pointer">Ant-Man (1.7 cm)</button>
                <button type="button" onClick={() => setPymExp(1.2)} className="py-1.5 border border-black bg-canvas-sub hover:bg-amber-300 hover:text-black font-bold cursor-pointer">Giant-Man (28 m)</button>
              </div>
              <ThresholdSlider label="Scale Factor Exponent (10ˣ)" value={pymExp} min={-11} max={1.7} step={0.1} unit="log₁₀ s" onChange={setPymExp} zones={[{ upTo: -6, label: 'Subatomic Realm', tone: 'discovery', meaning: 'Atomic spacing pushed into quantum limit.' }, { upTo: 0.4, label: pym.regime, tone: pym.isBlackHoleCollapse ? 'critical' : 'nominal', meaning: `Density = ${pym.densityKgM3.toExponential(1)} kg/m³.` }, { upTo: 1.7, label: 'Giant-Man Scale', tone: 'caution', meaning: `Height = ${pym.heightMeters.toFixed(1)} m.` }]} />
              <button type="button" onClick={() => setPymPreserveMass((v) => !v)} className={`w-full py-2 border-2 border-black font-mono text-xs font-bold cursor-pointer ${pymPreserveMass ? 'bg-[#FF0055] text-white' : 'bg-emerald-400 text-black'}`}>
                {pymPreserveMass ? 'Movie Spec: Keep Mass Fixed (78 kg)' : 'Volumetric Scaling: Mass ∝ s³'}
              </button>
            </>
          )}

          {techId === 'stormbreaker' && (
            <>
              <ThresholdSlider label="Throw Speed (Mach)" value={stormMach} min={0.5} max={25} step={0.5} unit="M" onChange={setStormMach} zones={[{ upTo: 25, label: `${Math.round(storm.throwSpeedMs)} m/s`, tone: 'discovery', meaning: `Kinetic energy = ${storm.kineticEnergyMj.toFixed(1)} MJ.` }]} />
              <ThresholdSlider label="Nidavellir Star-Core Temp" value={stormTempK} min={2000} max={18000} step={200} unit="K" onChange={setStormTempK} thresholdValue={7500} thresholdLabel="Bifrost Ignite" zones={[{ upTo: 7499, label: 'Forging Uru', tone: 'caution', meaning: `Flux = ${storm.nidavellirRadianceMwM2.toFixed(1)} MW/m².` }, { upTo: 18000, label: 'Star-Core Max', tone: 'nominal', meaning: `Flux = ${storm.nidavellirRadianceMwM2.toFixed(1)} MW/m².` }]} />
              <ThresholdSlider label="Bifrost Throat Radius" value={bifrostRadiusCm} min={5} max={150} step={5} unit="cm" onChange={setBifrostRadiusCm} thresholdValue={45} thresholdLabel="Open Portal" zones={[{ upTo: 44, label: 'Sub-Threshold', tone: 'caution', meaning: 'Increase radius ≥ 45 cm to open bridge.' }, { upTo: 150, label: storm.regime, tone: 'nominal', meaning: `Analogue throat energy = ${Math.round(storm.bifrostThroatEnergyGj)} GJ.` }]} />
            </>
          )}

          {techId === 'falcon-wings' && (
            <>
              <ThresholdSlider label="Airspeed" value={falconSpeedKmh} min={80} max={1400} step={20} unit="km/h" onChange={setFalconSpeedKmh} zones={[{ upTo: 1400, label: falcon.regime, tone: falcon.regime === 'STALL WARNING' ? 'critical' : 'nominal', meaning: `Lift = ${falcon.liftKn.toFixed(2)} kN · L/D = ${falcon.liftToDragRatio.toFixed(1)}.` }]} />
              <ThresholdSlider label="Cruise Altitude" value={falconAltKm} min={0} max={16} step={0.5} unit="km" onChange={setFalconAltKm} zones={[{ upTo: 16, label: `ρ=${falcon.airDensityKgM3.toFixed(2)} kg/m³`, tone: 'discovery', meaning: `Redwing detail: ${falcon.redwingResolutionCm.toFixed(1)} cm.` }]} />
              <ThresholdSlider label="Bank Turn Angle (φ)" value={falconBankDeg} min={0} max={78} step={2} unit="°" onChange={setFalconBankDeg} zones={[{ upTo: 78, label: `${falcon.bankGLoad.toFixed(2)} g load`, tone: falcon.bankGLoad > 3.2 ? 'caution' : 'nominal', meaning: 'Steeper banks multiply required lift!' }]} />
              <ThresholdSlider label="EXO-7 Jet Thrust" value={falconThrustKn} min={0.5} max={8} step={0.2} unit="kN" onChange={setFalconThrustKn} zones={[{ upTo: 8, label: `T/W = ${falcon.thrustToWeight.toFixed(2)}`, tone: falcon.canClimb ? 'nominal' : 'critical', meaning: falcon.canClimb ? 'Positive climb margin.' : 'Insufficient thrust or lift.' }]} />
            </>
          )}

          {techId === 'war-machine' && (
            <>
              <ThresholdSlider label="Rotary Railgun Fire Rate" value={wmFireRate} min={0} max={120} step={5} unit="rps" onChange={setWmFireRate} zones={[{ upTo: 120, label: `Recoil ${wm.recoilForceKn.toFixed(1)} kN`, tone: wm.overheating ? 'critical' : 'nominal', meaning: `Thermal load = ${wm.thermalLoadMw.toFixed(1)} MW.` }]} />
              <ThresholdSlider label="Projectile Muzzle Speed" value={wmMuzzleMs} min={500} max={2800} step={100} unit="m/s" onChange={setWmMuzzleMs} zones={[{ upTo: 2800, label: 'Hypervelocity', tone: 'discovery', meaning: 'KE grows as v²!' }]} />
              <ThresholdSlider label="Arc Reactor Output" value={wmPowerMw} min={2} max={18} step={0.5} unit="MW" onChange={setWmPowerMw} zones={[{ upTo: 18, label: `Margin ${wm.marginPct.toFixed(0)}%`, tone: wm.marginPct < 0 ? 'critical' : 'nominal', meaning: `Hover margin = ${wm.flightHoverMarginKn.toFixed(1)} kN.` }]} />
              <ThresholdSlider label="Cooling Airspeed" value={wmFlightMs} min={0} max={600} step={20} unit="m/s" onChange={setWmFlightMs} zones={[{ upTo: 600, label: `Conv. ${wm.convectiveCoolMw.toFixed(1)} MW`, tone: 'nominal', meaning: `Hull temp = ${Math.round(wm.hullTempK)} K.` }]} />
            </>
          )}

          {techId === 'avengers-quantum' && (
            <>
              <ThresholdSlider label="Casimir Plate Gap (d)" value={qtGapNm} min={4} max={120} step={2} unit="nm" onChange={setQtGapNm} zones={[{ upTo: 120, label: `${qt.casimirPressureKpa.toFixed(1)} kPa`, tone: qt.casimirPressureKpa >= 1 ? 'nominal' : 'caution', meaning: 'Pressure scales sharply as 1 / d⁴.' }]} />
              <ThresholdSlider label="Möbius Twist Angle (φ)" value={qtMobiusDeg} min={0} max={360} step={5} unit="°" onChange={setQtMobiusDeg} thresholdValue={180} thresholdLabel="Inverted Möbius" zones={[{ upTo: 360, label: `Stability ${(qt.mobiusEigenStability * 100).toFixed(0)}%`, tone: qt.temporalLockAchieved ? 'nominal' : 'caution', meaning: '180° maximizes eigenstate coherence.' }]} />
              <ThresholdSlider label="Containment Power" value={qtPowerGw} min={10} max={240} step={10} unit="GW" onChange={setQtPowerGw} zones={[{ upTo: 240, label: qt.regime, tone: qt.temporalLockAchieved ? 'nominal' : 'caution', meaning: `Decoherence margin = ${qt.decoherenceMarginPct.toFixed(0)}%.` }]} />
            </>
          )}

          {techId === 'wakanda-tech' && (
            <>
              <ThresholdSlider label="Absorbed Kinetic Charge" value={wkImpactKj} min={10} max={800} step={10} unit="kJ" onChange={setWkImpactKj} thresholdValue={220} thresholdLabel="Pulse Ready" zones={[{ upTo: 800, label: `Strain ${wk.latticeStrainPct.toFixed(0)}%`, tone: wk.kineticDischargeReady ? 'discovery' : 'nominal', meaning: `Peak discharge = ${wk.pulsePowerMw.toFixed(1)} MW.` }]} />
              <ThresholdSlider label="Shock Release Time (Δt)" value={wkDischargeMs} min={2} max={80} step={2} unit="ms" onChange={setWkDischargeMs} zones={[{ upTo: 80, label: `${wk.pulsePowerMw.toFixed(1)} MW`, tone: 'discovery', meaning: 'Faster release dramatically spikes power!' }]} />
              <ThresholdSlider label="Vision Density Phase Shift" value={wkPhasePct} min={0} max={99} step={1} unit="%" onChange={setWkPhasePct} thresholdValue={72} thresholdLabel="Intangible" zones={[{ upTo: 99, label: `ρ=${Math.round(wk.effectiveDensityKgM3)} kg/m³`, tone: wk.visionPhasePct >= 72 ? 'discovery' : 'nominal', meaning: `Tunnel probability = ${wk.tunnelProbPct.toFixed(0)}%.` }]} />
            </>
          )}

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula tex={meta.tex} displayMode />
          </div>
        </div>

        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black pb-2 text-xs font-mono">
            <span className="text-white font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cern-cyan" />
              <span>{meta.title}</span>
            </span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => { pulseRef.current = 1; setPulse((p) => p + 1); }} className="px-2.5 py-1 bg-cern-cyan hover:bg-sky-300 text-black font-bold border border-black cursor-pointer">
                Emit Pulse
              </button>
              <button type="button" onClick={() => setIsPlaying((p) => !p)} className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-white border border-black cursor-pointer inline-flex items-center gap-1">
                {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
            </div>
          </div>

          <div className="border-2 border-black bg-[#03060D] overflow-hidden">
            <canvas ref={canvasRef} className="w-full h-auto block" />
          </div>
        </div>
      </div>
    </div>
  );
};
