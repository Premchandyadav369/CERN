'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  calculateAcidBaseTitration,
  calculateFlashSpeedForce,
  calculateFromTotalEnergy,
  calculateInterstellarMission,
  calculateMagneticRigidity,
  calculatePlanetarySurvival,
  calculatePropulsiveLandingPhysics,
  calculateRequiredDipoleField,
  calculateSemiconductorLab,
  calculateSilverSurfer,
  calculateStaticFireTest,
  calculateSuperconductingMagnetMetrics,
  calculateThermoEngine,
  PROPELLANT_MIXTURES,
  PROTON_MASS_GEV,
} from '@cern-x/sim-core';
import { useGlobalStore } from '@/lib/store';
import { handleTablistKeyDown } from '@/lib/a11y';
import { ArrowLeftRight, Bot, ExternalLink, Scale, SlidersHorizontal } from 'lucide-react';

type ComparePresetId =
  | 'magnets'
  | 'colliders'
  | 'landing'
  | 'propellants'
  | 'interstellar'
  | 'acids'
  | 'engines'
  | 'bandgaps'
  | 'survival'
  | 'relativity';

interface CompareRow {
  label: string;
  aVal: string;
  bVal: string;
  winner?: 'A' | 'B' | 'TIE';
  note?: string;
}

interface ComparePreset {
  id: ComparePresetId;
  name: string;
  domain: string;
  hrefA: string;
  hrefB: string;
  titleA: string;
  titleB: string;
  subtitleA: string;
  subtitleB: string;
  sliderLabel: string;
  sliderMin: number;
  sliderMax: number;
  sliderStep: number;
  defaultVal: number;
  unit: string;
  compute: (x: number) => CompareRow[];
}

const PRESETS: ComparePreset[] = [
  {
    id: 'magnets',
    name: 'NbTi vs Nb₃Sn Magnets',
    domain: 'CERN Colliders',
    hrefA: '/simulations?module=arc-magnet',
    hrefB: '/engineering',
    titleA: 'LHC Dipole (NbTi)',
    titleB: 'HL-LHC Triplet (Nb₃Sn)',
    subtitleA: 'Current 27 km main arc magnets (1.9 K)',
    subtitleB: 'LS3 upgrade inner-triplet magnets (1.9 K)',
    sliderLabel: 'Target Dipole Field B',
    sliderMin: 4,
    sliderMax: 16,
    sliderStep: 0.5,
    defaultVal: 11.5,
    unit: 'T',
    compute: (b) => {
      const a = calculateSuperconductingMagnetMetrics(b, 28, 1.9, 'NbTi');
      const nb3 = calculateSuperconductingMagnetMetrics(b, 28, 1.9, 'Nb3Sn');
      return [
        { label: 'Magnetic Energy Density u_B', aVal: `${a.energyDensityMjM3.toFixed(1)} MJ/m³`, bVal: `${nb3.energyDensityMjM3.toFixed(1)} MJ/m³`, winner: 'TIE', note: 'u_B = B² / (2μ₀)' },
        { label: 'Quench State @ 1.9 K', aVal: a.quenched ? 'QUENCHED!' : 'SUPERCONDUCTING', bVal: nb3.quenched ? 'QUENCHED!' : 'SUPERCONDUCTING', winner: !nb3.quenched && a.quenched ? 'B' : 'TIE' },
        { label: 'Operating Margin', aVal: a.quenched ? 'Exceeded J_c(B,T)' : 'Nominal', bVal: nb3.quenched ? 'Exceeded J_c(B,T)' : 'Safe Headroom', winner: 'B' },
      ];
    },
  },
  {
    id: 'engines',
    name: 'Carnot vs Otto Heat Engines',
    domain: 'Thermodynamics',
    hrefA: '/simulations?module=core-physics&sub=thermo-engines',
    hrefB: '/simulations?module=core-physics&sub=thermo-engines',
    titleA: 'Ideal Carnot Cycle',
    titleB: 'Otto Gas Engine (r = 10)',
    subtitleA: 'Theoretical reversible second-law ceiling',
    subtitleB: 'Real spark-ignition compression cycle',
    sliderLabel: 'Hot Reservoir Temperature T_H',
    sliderMin: 500,
    sliderMax: 2200,
    sliderStep: 50,
    defaultVal: 1100,
    unit: 'K',
    compute: (th) => {
      const a = calculateThermoEngine('carnot', th, 300, 10);
      const b = calculateThermoEngine('otto', th, 300, 10);
      return [
        { label: 'Thermal Efficiency η', aVal: `${a.actualEfficiencyPct.toFixed(1)}%`, bVal: `${b.actualEfficiencyPct.toFixed(1)}%`, winner: 'A', note: 'Carnot sets hard 2nd-law upper bound' },
        { label: 'Carnot Ceiling η_C', aVal: `${a.carnotLimitPct.toFixed(1)}%`, bVal: `${b.carnotLimitPct.toFixed(1)}%`, winner: 'TIE' },
        { label: 'Net Specific Work', aVal: `${a.netWorkKjKg.toFixed(0)} kJ/kg`, bVal: `${b.netWorkKjKg.toFixed(0)} kJ/kg`, winner: a.netWorkKjKg > b.netWorkKjKg ? 'A' : 'B' },
        { label: 'Carnot Attainment Ratio', aVal: `${a.workRatioPct.toFixed(1)}%`, bVal: `${b.workRatioPct.toFixed(1)}%`, winner: 'A' },
      ];
    },
  },
  {
    id: 'bandgaps',
    name: 'Silicon vs GaN LEDs',
    domain: 'Semiconductors',
    hrefA: '/simulations?module=core-physics&sub=semiconductor-lab',
    hrefB: '/simulations?module=core-physics&sub=semiconductor-lab',
    titleA: 'Silicon (Si)',
    titleB: 'Gallium Nitride (GaN)',
    subtitleA: 'Narrow-gap backbone of modern CMOS chips',
    subtitleB: 'Wide-bandgap blue LED & high-power electronics',
    sliderLabel: 'Reverse Bias Voltage V_R',
    sliderMin: 0,
    sliderMax: 20,
    sliderStep: 1,
    defaultVal: 5,
    unit: 'V',
    compute: (vr) => {
      const a = calculateSemiconductorLab('Si', vr, 2.0);
      const b = calculateSemiconductorLab('GaN', vr, 2.0);
      return [
        { label: 'Bandgap Energy E_g', aVal: `${a.bandgapEv.toFixed(2)} eV`, bVal: `${b.bandgapEv.toFixed(2)} eV`, winner: 'B' },
        { label: 'Photon Emission λ = hc/E_g', aVal: `${a.ledWavelengthNm.toFixed(0)} nm (IR)`, bVal: `${b.ledWavelengthNm.toFixed(0)} nm (UV/Blue)`, note: 'Visible blue/UV needs ~2.8–3.4 eV' },
        { label: 'Depletion Width W_d', aVal: `${a.depletionWidthNm.toFixed(0)} nm`, bVal: `${b.depletionWidthNm.toFixed(0)} nm` },
        { label: 'Built-In Potential V_bi', aVal: `${a.builtInVoltageV.toFixed(2)} V`, bVal: `${b.builtInVoltageV.toFixed(2)} V`, winner: 'B' },
        { label: 'Spectral Regime', aVal: a.regime, bVal: b.regime },
      ];
    },
  },
  {
    id: 'survival',
    name: 'Mars vs Venus Surface',
    domain: 'Space & Survival',
    hrefA: '/simulations?module=planetary-survival',
    hrefB: '/simulations?module=planetary-survival',
    titleA: 'Mars (Jezero 6 mbar CO₂)',
    titleB: 'Venus Surface (92 bar CO₂)',
    subtitleA: 'Near-vacuum cold desert below Armstrong limit',
    subtitleB: 'Crushing supercritical oven with H₂SO₄ clouds',
    sliderLabel: 'Astronaut Activity / Burn',
    sliderMin: 120,
    sliderMax: 480,
    sliderStep: 20,
    defaultVal: 180,
    unit: 'W',
    compute: (watts) => {
      const mars = calculatePlanetarySurvival({
        environment: 'mars',
        suit: 'nasa-eva',
        tempOffsetC: 0,
        pressureScale: 1,
        metabolicWatts: watts,
        o2ReserveHoursNominal: 8.5,
        solarStormMultiplier: 1,
      });
      const venus = calculatePlanetarySurvival({
        environment: 'venus-surface',
        suit: 'nasa-eva',
        tempOffsetC: 0,
        pressureScale: 1,
        metabolicWatts: watts,
        o2ReserveHoursNominal: 8.5,
        solarStormMultiplier: 1,
      });
      return [
        { label: 'Ambient Pressure', aVal: `${mars.ambientPressureBar.toFixed(3)} bar`, bVal: `${venus.ambientPressureBar.toFixed(1)} bar`, winner: 'A' },
        { label: 'Bare Exposure (No Suit)', aVal: mars.unprotectedFormatted, bVal: venus.unprotectedFormatted, winner: mars.unprotectedSeconds >= venus.unprotectedSeconds ? 'A' : 'B' },
        { label: 'NASA xEMU EVA Suit', aVal: mars.suitedFormatted, bVal: venus.suitedFormatted, winner: mars.suitedHours >= venus.suitedHours ? 'A' : 'B' },
        { label: 'Primary Bottleneck', aVal: mars.limitingFactor, bVal: venus.limitingFactor },
      ];
    },
  },
  {
    id: 'relativity',
    name: 'Flash IMP vs Silver Surfer',
    domain: 'Marvel & DC Physics',
    hrefA: '/simulations?module=dc-universe&sub=flash-imp',
    hrefB: '/simulations?module=mcu-avengers&sub=silver-surfer',
    titleA: 'The Flash (Relativistic Punch)',
    titleB: 'Silver Surfer (Cosmic Warp)',
    subtitleA: 'Special relativity Lorentz factor γ(v)',
    subtitleB: 'Relativistic velocity & cosmic kinetic scaling',
    sliderLabel: 'Velocity Fraction (% of c)',
    sliderMin: 50,
    sliderMax: 99.5,
    sliderStep: 0.5,
    defaultVal: 85,
    unit: '% c',
    compute: (pct) => {
      const flash = calculateFlashSpeedForce(pct);
      const surfer = calculateSilverSurfer(pct, 1e6);
      return [
        { label: 'Lorentz Factor γ', aVal: `${flash.gamma.toFixed(2)}×`, bVal: `${surfer.gamma.toFixed(2)}×`, winner: 'TIE', note: 'Same universal c limit applies to both DC & Marvel' },
        { label: 'Velocity Input', aVal: `${pct.toFixed(1)}% c`, bVal: `${pct.toFixed(1)}% c`, winner: 'TIE' },
        { label: 'Time Dilation Rate (1/γ)', aVal: `${(100 / flash.gamma).toFixed(1)}% clock`, bVal: `${(100 / surfer.gamma).toFixed(1)}% clock` },
      ];
    },
  },
  {
    id: 'colliders',
    name: 'LHC 27 km vs FCC-hh 91 km',
    domain: 'Accelerators',
    hrefA: '/simulations?module=lhc',
    hrefB: '/simulations?module=fcc',
    titleA: 'LHC Ring (ρ = 2,804 m)',
    titleB: 'FCC-hh Ring (ρ = 14,430 m)',
    subtitleA: 'Existing CERN 27 km LHC dipole tunnel geometry',
    subtitleB: 'Future 91 km Higgs/Discovery hadron collider tunnel',
    sliderLabel: 'Target Proton Beam Energy',
    sliderMin: 1,
    sliderMax: 50,
    sliderStep: 1,
    defaultVal: 14,
    unit: 'TeV',
    compute: (eTev) => {
      const kin = calculateFromTotalEnergy(eTev * 1000 + PROTON_MASS_GEV, PROTON_MASS_GEV);
      const brho = calculateMagneticRigidity(kin.momentumGevC, 1);
      const bLhc = calculateRequiredDipoleField(kin.momentumGevC, 2803.95, 1);
      const bFcc = calculateRequiredDipoleField(kin.momentumGevC, 14430, 1);
      return [
        { label: 'Collision Energy √s', aVal: `${(2 * eTev).toFixed(0)} TeV`, bVal: `${(2 * eTev).toFixed(0)} TeV`, winner: 'TIE' },
        { label: 'Magnetic Rigidity Bρ', aVal: `${Math.round(brho).toLocaleString()} T·m`, bVal: `${Math.round(brho).toLocaleString()} T·m`, winner: 'TIE' },
        { label: 'Required Dipole Field B', aVal: `${bLhc.toFixed(2)} T`, bVal: `${bFcc.toFixed(2)} T`, winner: 'B', note: 'Larger bending radius slashes required dipole Tesla >5×' },
        { label: '16 T Nb₃Sn Feasibility', aVal: bLhc <= 16 ? 'Feasible' : 'Exceeds 16 T!', bVal: bFcc <= 16 ? 'Within Margin' : 'Exceeds 16 T!', winner: 'B' },
      ];
    },
  },
  {
    id: 'landing',
    name: 'Starship vs Falcon 9 Landing',
    domain: 'Rocket Recovery',
    hrefA: '/simulations?module=rocket-aero&sub=landing',
    hrefB: '/simulations?module=rocket-aero&sub=landing',
    titleA: 'Starship Super Heavy (Chopsticks)',
    titleB: 'Falcon 9 Booster (Droneship)',
    subtitleA: '3-Raptor hover/tower catch (tight ±2.4 m corridor)',
    subtitleB: 'Merlin Kerolox suicide-burn hoverslam landing',
    sliderLabel: 'Horizontal Crosswind Speed',
    sliderMin: 0,
    sliderMax: 32,
    sliderStep: 1,
    defaultVal: 12,
    unit: 'm/s',
    compute: (wind) => {
      const sh = calculatePropulsiveLandingPhysics('starship-sh', 1200, 145, 78, wind, 28);
      const f9 = calculatePropulsiveLandingPhysics('falcon-9', 1100, 140, 82, wind, 12);
      return [
        { label: 'Recovery Verdict', aVal: sh.outcome, bVal: f9.outcome, winner: sh.catchSuccess && !f9.catchSuccess ? 'A' : !sh.catchSuccess && f9.catchSuccess ? 'B' : 'TIE' },
        { label: 'Touchdown Speed', aVal: `${sh.touchdownSpeedMs.toFixed(1)} m/s`, bVal: `${f9.touchdownSpeedMs.toFixed(1)} m/s`, winner: sh.touchdownSpeedMs <= f9.touchdownSpeedMs ? 'A' : 'B' },
        { label: 'TVC Gimbal Deflection', aVal: `${sh.tvcGimbalDeg.toFixed(1)}°`, bVal: `${f9.tvcGimbalDeg.toFixed(1)}°` },
        { label: 'Residual Pad Drift', aVal: `${sh.lateralDriftM.toFixed(2)} m`, bVal: `${f9.lateralDriftM.toFixed(2)} m`, winner: 'A', note: 'Active tower catch tolerates tighter drift than barge pad' },
      ];
    },
  },
  {
    id: 'propellants',
    name: 'Hydrolox vs Methalox Plume',
    domain: 'Propulsion',
    hrefA: '/simulations?module=rocket-aero',
    hrefB: '/simulations?module=rocket-aero',
    titleA: 'LOX / LH₂ (Hydrolox)',
    titleB: 'LOX / LCH₄ (Methalox)',
    subtitleA: 'RS-25 / CE-20 cryogenic high-Isp exhaust',
    subtitleB: 'Raptor / BE-4 clean zero-coke reusable propellant',
    sliderLabel: 'Chamber Pressure P_c',
    sliderMin: 80,
    sliderMax: 350,
    sliderStep: 10,
    defaultVal: 220,
    unit: 'bar',
    compute: (pc) => {
      const h2 = PROPELLANT_MIXTURES.find((m) => m.id === 'lox-lh2') ?? PROPELLANT_MIXTURES[0];
      const ch4 = PROPELLANT_MIXTURES.find((m) => m.id === 'lox-lch4') ?? PROPELLANT_MIXTURES[1];
      const rA = calculateStaticFireTest(h2, h2.optimalOfRatio, pc, 45);
      const rB = calculateStaticFireTest(ch4, ch4.optimalOfRatio, pc, 45);
      return [
        { label: 'Vacuum Specific Impulse', aVal: `${rA.ispVacSec.toFixed(0)} s`, bVal: `${rB.ispVacSec.toFixed(0)} s`, winner: 'A', note: 'Light H₂O/H₂ exhaust maximizes Isp' },
        { label: 'Chamber Thrust', aVal: `${Math.round(rA.thrustKn).toLocaleString()} kN`, bVal: `${Math.round(rB.thrustKn).toLocaleString()} kN`, winner: rA.thrustKn >= rB.thrustKn ? 'A' : 'B' },
        { label: 'Characteristic c*', aVal: `${Math.round(rA.cStarMs)} m/s`, bVal: `${Math.round(rB.cStarMs)} m/s`, winner: 'A' },
        { label: 'Thermal Risk Alert', aVal: rA.chamberMeltWarning ? 'HIGH P_c LIMIT' : 'Nominal', bVal: rB.chamberMeltWarning ? 'HIGH P_c LIMIT' : 'Nominal' },
      ];
    },
  },
  {
    id: 'interstellar',
    name: 'Fusion vs Antimatter Drive',
    domain: 'Interstellar',
    hrefA: '/future-tech',
    hrefB: '/future-tech',
    titleA: 'D-³He Fusion (Daedalus)',
    titleB: 'Beam-Core Antimatter (p̄-p)',
    subtitleA: '1,000,000 s inertial fusion pulse engine',
    subtitleB: '10,000,000 s relativistic pion-exhaust drive',
    sliderLabel: 'Rocket Mass Ratio (m₀ / m_f)',
    sliderMin: 1.5,
    sliderMax: 12,
    sliderStep: 0.5,
    defaultVal: 4.5,
    unit: '×',
    compute: (mr) => {
      const a = calculateInterstellarMission({ driveId: 'fusion-daedalus', targetId: 'alpha-centauri', massRatio: mr, laserPowerGw: 80, payloadTons: 50 });
      const b = calculateInterstellarMission({ driveId: 'antimatter-pion', targetId: 'alpha-centauri', massRatio: mr, laserPowerGw: 80, payloadTons: 50 });
      return [
        { label: 'Cruise Speed (β = v/c)', aVal: `${(a.cruiseBetaC * 100).toFixed(2)}% c`, bVal: `${(b.cruiseBetaC * 100).toFixed(2)}% c`, winner: 'B' },
        { label: 'Earth Transit (α Centauri)', aVal: `${a.earthTimeYears.toFixed(1)} yr`, bVal: `${b.earthTimeYears.toFixed(1)} yr`, winner: 'B' },
        { label: 'Ship Proper Time τ', aVal: `${a.shipProperTimeYears.toFixed(1)} yr`, bVal: `${b.shipProperTimeYears.toFixed(1)} yr`, winner: 'B', note: 'Time dilation saves aging during relativistic cruise' },
        { label: 'Lorentz γ', aVal: `${a.lorentzGamma.toFixed(3)}×`, bVal: `${b.lorentzGamma.toFixed(3)}×` },
      ];
    },
  },
  {
    id: 'acids',
    name: 'Strong HCl vs Acetic Buffer',
    domain: 'Chemistry',
    hrefA: '/simulations?module=chemistry-lab&sub=acids-bases',
    hrefB: '/simulations?module=chemistry-lab&sub=acids-bases',
    titleA: '0.10 M HCl (Strong Acid)',
    titleB: '0.10 M CH₃COOH (Weak Buffer)',
    subtitleA: 'Complete dissociation — sharp equivalence cliff at pH 7.0',
    subtitleB: 'Henderson-Hasselbalch buffer region (pK_a = 4.76)',
    sliderLabel: 'Added 0.10 M NaOH Titrant Volume',
    sliderMin: 0,
    sliderMax: 50,
    sliderStep: 1,
    defaultVal: 12.5,
    unit: 'mL',
    compute: (vb) => {
      const a = calculateAcidBaseTitration({ analyte: 'hcl', indicator: 'phenolphthalein', acidVolumeMl: 25, acidMolarity: 0.1, baseMolarity: 0.1, baseAddedMl: vb });
      const b = calculateAcidBaseTitration({ analyte: 'acetic', indicator: 'phenolphthalein', acidVolumeMl: 25, acidMolarity: 0.1, baseMolarity: 0.1, baseAddedMl: vb });
      return [
        { label: 'Exact Solution pH', aVal: `pH ${a.ph.toFixed(2)}`, bVal: `pH ${b.ph.toFixed(2)}`, winner: 'TIE' },
        { label: 'Equivalence pH (25 mL)', aVal: `pH ${a.equivalencePh.toFixed(2)}`, bVal: `pH ${b.equivalencePh.toFixed(2)}`, note: 'Weak-acid conjugate base raises equivalence pH > 7!' },
        { label: 'Buffer / Regime State', aVal: a.regime.replace(/_/g, ' '), bVal: b.regime.replace(/_/g, ' ') },
        { label: 'Phenolphthalein Color', aVal: a.indicatorColorLabel, bVal: b.indicatorColorLabel },
      ];
    },
  },
];

export default function ComparePage() {
  const [selectedId, setSelectedId] = useState<ComparePresetId>('magnets');
  const preset = PRESETS.find((p) => p.id === selectedId) ?? PRESETS[0];
  const [sliderVal, setSliderVal] = useState<number>(preset.defaultVal);
  const openAiWithPrompt = useGlobalStore((s) => s.openAiWithPrompt);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const pParam = sp.get('preset') as ComparePresetId | null;
    const vParam = sp.get('val');
    const matched = PRESETS.find((p) => p.id === pParam);
    if (matched) {
      setSelectedId(matched.id);
      const parsed = vParam !== null ? Number(vParam) : NaN;
      setSliderVal(
        Number.isFinite(parsed)
          ? Math.max(matched.sliderMin, Math.min(matched.sliderMax, parsed))
          : matched.defaultVal
      );
    } else if (vParam !== null) {
      const parsed = Number(vParam);
      if (Number.isFinite(parsed)) {
        setSliderVal(Math.max(PRESETS[0].sliderMin, Math.min(PRESETS[0].sliderMax, parsed)));
      }
    }
  }, []);

  const syncUrl = (id: ComparePresetId, val: number) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('preset', id);
    url.searchParams.set('val', String(val));
    window.history.replaceState(null, '', url.toString());
  };

  const handleSelectPreset = (next: ComparePreset) => {
    setSelectedId(next.id);
    setSliderVal(next.defaultVal);
    syncUrl(next.id, next.defaultVal);
  };

  const rows = useMemo(() => preset.compute(sliderVal), [preset, sliderVal]);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-6">
      <header className="p-6 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="px-2.5 py-1 bg-cern-cyan text-black font-bold border-2 border-black">
            CROSS-LAB WORKBENCH (10 COMPARISONS)
          </span>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-canvas-sub text-amber-300 border border-black">
              LIVE @cern-x/sim-core SOLVERS
            </span>
            <button
              type="button"
              onClick={() =>
                openAiWithPrompt(
                  `Compare ${preset.titleA} vs ${preset.titleB} at ${preset.sliderLabel} = ${sliderVal} ${preset.unit} and explain the physical tradeoff.`
                )
              }
              className="px-2.5 py-1 bg-cern-cyan hover:bg-[#5df0ff] text-black font-bold border border-black flex items-center gap-1 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Ask AI Bot</span>
            </button>
          </div>
        </div>
        <h1 className="font-display font-bold text-3xl text-white flex items-center gap-2.5">
          <ArrowLeftRight className="w-7 h-7 text-cern-cyan" />
          Side-by-Side Scenario Compare Mode
        </h1>
        <p className="text-sm text-text-secondary max-w-3xl font-sans leading-relaxed">
          Sweep a shared physical control parameter and inspect two competing regimes, materials, or universes computed live by the exact deterministic physics kernels.
        </p>
      </header>

      {/* Preset Selector */}
      <div role="tablist" aria-label="Scenario Comparison Presets" className="flex flex-wrap gap-2">
        {PRESETS.map((p, idx) => {
          const active = p.id === selectedId;
          return (
            <button
              key={p.id}
              ref={(el) => {
                tabRefs.current[p.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => handleSelectPreset(p)}
              onKeyDown={(e) =>
                handleTablistKeyDown(
                  e,
                  idx,
                  PRESETS.length,
                  (ni) => handleSelectPreset(PRESETS[ni]),
                  (ni) => tabRefs.current[PRESETS[ni].id]?.focus()
                )
              }
              className={`px-3 py-2 font-mono text-xs border-2 border-black cursor-pointer transition-colors ${
                active
                  ? 'bg-cern-cyan text-black font-bold shadow-[3px_3px_0px_#000]'
                  : 'bg-canvas-surface text-text-secondary hover:text-white shadow-[2px_2px_0px_#000]'
              }`}
            >
              {p.name}
            </button>
          );
        })}
      </div>

      {/* Shared Parameter Sweep Control */}
      <section className="p-5 bg-canvas-sub border-2 border-black shadow-[4px_4px_0px_#000] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <label htmlFor="compare-sweep" className="text-white font-semibold flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-cern-cyan" />
            <span>{preset.sliderLabel}</span>
          </label>
          <span className="px-2.5 py-0.5 bg-canvas-surface border border-cern-cyan/40 text-cern-cyan font-bold tabular-nums">
            {sliderVal} {preset.unit}
          </span>
        </div>
        <input
          id="compare-sweep"
          type="range"
          min={preset.sliderMin}
          max={preset.sliderMax}
          step={preset.sliderStep}
          value={sliderVal}
          onChange={(e) => {
            const v = Number(e.target.value);
            setSliderVal(v);
            syncUrl(selectedId, v);
          }}
          className="w-full accent-[#00E5FF] cursor-pointer"
        />
        <div className="flex justify-between font-mono text-[10px] text-text-muted tabular-nums">
          <span>{preset.sliderMin} {preset.unit}</span>
          <span>Domain: {preset.domain}</span>
          <span>{preset.sliderMax} {preset.unit}</span>
        </div>
      </section>

      {/* Side-by-Side Scenario Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#00E5FF] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2 py-0.5 bg-cern-cyan text-black font-mono text-[10px] font-bold border border-black">
              SCENARIO A
            </span>
            <Link href={preset.hrefA} className="font-mono text-[11px] text-cern-cyan hover:underline flex items-center gap-1">
              <span>Launch Lab</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
          <h2 className="font-display font-bold text-xl text-white">{preset.titleA}</h2>
          <p className="text-xs text-text-secondary">{preset.subtitleA}</p>
        </div>

        <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#00FF66] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2 py-0.5 bg-emerald-400 text-black font-mono text-[10px] font-bold border border-black">
              SCENARIO B
            </span>
            <Link href={preset.hrefB} className="font-mono text-[11px] text-emerald-400 hover:underline flex items-center gap-1">
              <span>Launch Lab</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
          <h2 className="font-display font-bold text-xl text-white">{preset.titleB}</h2>
          <p className="text-xs text-text-secondary">{preset.subtitleB}</p>
        </div>
      </div>

      {/* Quantitative Comparison Table */}
      <section className="overflow-x-auto bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000]">
        <table className="w-full text-left font-mono text-xs border-collapse">
          <thead>
            <tr className="bg-canvas-sub border-b-2 border-black text-text-muted uppercase text-[10px]">
              <th className="p-3.5">Metric / Physical Quantity</th>
              <th className="p-3.5 text-cern-cyan">A · {preset.titleA}</th>
              <th className="p-3.5 text-emerald-400">B · {preset.titleB}</th>
              <th className="p-3.5">Insight</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-white/10 last:border-b-0">
                <td className="p-3.5 text-white font-semibold">{r.label}</td>
                <td className={`p-3.5 tabular-nums ${r.winner === 'A' ? 'text-cern-cyan font-bold' : 'text-text-secondary'}`}>
                  {r.aVal}
                </td>
                <td className={`p-3.5 tabular-nums ${r.winner === 'B' ? 'text-emerald-400 font-bold' : 'text-text-secondary'}`}>
                  {r.bVal}
                </td>
                <td className="p-3.5 font-sans text-[11px] text-text-muted">
                  {r.note ?? (r.winner === 'A' ? 'Scenario A favored' : r.winner === 'B' ? 'Scenario B favored' : 'Equivalent')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <footer className="p-4 bg-canvas-sub border-2 border-black flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-text-muted">
        <span className="flex items-center gap-1.5">
          <Scale className="w-3.5 h-3.5 text-cern-cyan" />
          Deterministic kernel output (no hardcoded mock tables)
        </span>
        <Link href="/notebook" className="text-amber-300 hover:underline">
          Open Lab Notebook (/notebook) →
        </Link>
      </footer>
    </div>
  );
}
