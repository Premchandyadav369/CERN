'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AntimatterSpeciesId,
  calculateAntimatterYield,
  calculateDysonSwarm,
  calculateInterstellarMission,
  calculateKugelblitzCore,
  calculateMassDriver,
  calculateMatrioshkaBrain,
  calculateRotatingHabitat,
  calculateSpaceElevatorTether,
  HABITAT_PRESETS,
  HabitatPresetId,
  InterstellarDriveId,
  StarTargetId,
  STRUCTURAL_MATERIALS,
  StructuralMaterialId,
} from '@cern-x/sim-core';
import { useGlobalStore } from '@/lib/store';
import { observeOffscreenVisibility, setupHiDpiCanvas } from '@/lib/cernVisuals';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { FutureTabId, renderFutureTechFrame } from './futureTechRenderer2D';
import { FutureHabitat3DClean } from './FutureHabitat3DClean';

type VisualStyleId = 'kurzgesagt' | 'blueprint' | 'minimalist' | 'vox';

const STYLE_OPTIONS: { id: VisualStyleId; label: string; filter: string }[] = [
  { id: 'kurzgesagt', label: 'Kurzgesagt', filter: 'none' },
  { id: 'blueprint', label: 'Blueprint', filter: 'saturate(1.2) contrast(1.12) hue-rotate(-8deg)' },
  { id: 'minimalist', label: 'Minimalist', filter: 'grayscale(0.92) contrast(1.24) brightness(1.06)' },
  { id: 'vox', label: 'Vox Editorial', filter: 'sepia(0.32) contrast(1.08) saturate(0.9)' },
];
import {
  Orbit,
  Rocket,
  Sun,
  ArrowUpFromLine,
  Zap,
  ShieldAlert,
  CheckCircle2,
  Pause,
  Play,
  ArrowRight,
  Flame,
  Cpu,
  Disc,
} from 'lucide-react';

const TABS: { id: FutureTabId; label: string; icon: React.ReactNode }[] = [
  { id: 'habitats', label: 'Rotating Habitats', icon: <Orbit className="w-3.5 h-3.5" /> },
  { id: 'elevator', label: 'Space Elevator', icon: <ArrowUpFromLine className="w-3.5 h-3.5" /> },
  { id: 'mass-driver', label: 'EM Mass Driver', icon: <Zap className="w-3.5 h-3.5" /> },
  { id: 'dyson', label: 'Dyson Swarm', icon: <Sun className="w-3.5 h-3.5" /> },
  { id: 'interstellar', label: 'Interstellar Drives', icon: <Rocket className="w-3.5 h-3.5" /> },
  { id: 'antimatter', label: 'Antimatter Energy', icon: <Flame className="w-3.5 h-3.5" /> },
  { id: 'matrioshka', label: 'Matrioshka Brain', icon: <Cpu className="w-3.5 h-3.5" /> },
  { id: 'kugelblitz', label: 'Kugelblitz Core', icon: <Disc className="w-3.5 h-3.5" /> },
];

const MATERIAL_LIST: StructuralMaterialId[] = ['steel', 'titanium', 'kevlar', 'cnt', 'graphene'];

const STAGE_TITLES: Record<FutureTabId, { title: string; subtitle: string }> = {
  habitats: {
    title: 'Flat-Vector Cutaway & Coriolis Cross-Section',
    subtitle: 'Artificial gravity, hoop stress limits & rigid-body spin stability',
  },
  elevator: {
    title: 'Geostationary Tether & Exponential Taper Profile',
    subtitle: 'Equatorial anchor → laser climber → 35,786 km GEO counterweight',
  },
  'mass-driver': {
    title: 'Superconducting Maglev Orbital Launch Ramp',
    subtitle: 'Constant-acceleration coil wave (x = ½at²) & exit Mach cone',
  },
  dyson: {
    title: 'Nested Collector Swarm & Kardashev II Gauge',
    subtitle: 'Tilted solar collector orbits, energy beams & statite radiation hover',
  },
  interstellar: {
    title: 'Relativistic Cruise & Twin Proper-Time Clocks',
    subtitle: 'Doppler starfield streaks, magnetic plasma nozzle & Lorentz dilation',
  },
  antimatter: {
    title: 'Penning-Malmberg Bottle & Energy-Scale Chart',
    subtitle: 'E = 2mc² annihilation physics vs real CERN AD/ELENA production rates',
  },
  matrioshka: {
    title: 'Concentric Carnot Shells & Landauer Compute Limit',
    subtitle: 'Cascaded stellar energy harvesting down toward the 2.725 K CMB',
  },
  kugelblitz: {
    title: 'Relativistically Lensed Micro Black Hole Core',
    subtitle: 'Photon ring (1.5 r_s), Doppler accretion halo & P_H ∝ M⁻² curve',
  },
};

const FORMULAS_LEDGER = [
  {
    title: 'Artificial Centrifugal Gravity & Coriolis',
    tex: 'g_{\\text{rim}} = \\frac{\\omega^2 R}{g_0}, \\qquad a_c = 2\\,\\omega\\,v_{\\text{walk}}, \\qquad \\frac{\\Delta g}{g} = \\frac{h}{R}',
    note: 'Large radii keep RPM below 2 rpm to eliminate inner-ear nausea while producing full 1 g.',
  },
  {
    title: 'Rotating Hull Hoop Stress (with Shielding)',
    tex: '\\sigma_{\\text{hoop}} = \\rho_{\\text{hull}}\\,v_{\\text{rim}}^2 + \\frac{(\\Sigma_{\\text{shield}}\\,g_{\\text{rim}} + P_{\\text{atm}})\\,R}{t_{\\text{hull}}}',
    note: 'Combines self-weight centrifugal tension with 4.5 t/m² cosmic-ray regolith shielding and 1 bar air load.',
  },
  {
    title: 'Rigid-Body Rotational Stability Ratio',
    tex: '\\frac{I_z}{I_x} = \\frac{1}{\\tfrac{1}{2} + \\tfrac{L^2}{12 R^2}} > 1',
    note: 'Kalpana One satisfies I_z > I_x so it spins stably without active nutation damping thrusters.',
  },
  {
    title: 'Space Elevator Exponential Taper Equation',
    tex: '\\frac{A_{\\text{GEO}}}{A_0} = \\exp\\!\\left(\\frac{\\rho}{\\sigma_{\\text{allow}}}\\int_{R_E}^{R_{\\text{GEO}}}\\left(\\frac{GM_E}{r^2} - \\omega_E^2 r\\right)dr\\right)',
    note: 'Explains why steel explodes past 10⁴⁰ taper ratio while carbon nanotubes achieve ~4–10× taper.',
  },
  {
    title: 'Electromagnetic Mass Driver Kinematics',
    tex: 'L = \\frac{v_{\\text{exit}}^2}{2a}, \\qquad P_{\\text{peak}} = \\frac{m\\,a\\,v_{\\text{exit}}}{\\eta}',
    note: 'Human-rated 3 g orbital tracks span ~1,088 km; 50 g lunar bulk cargo drivers need only ~6 km.',
  },
  {
    title: 'Dyson Swarm Kardashev & Statite Hover',
    tex: 'K = \\frac{\\log_{10} P - 6}{10}, \\qquad \\beta = \\frac{L_\\odot}{2\\pi G M_\\odot c\\,\\sigma_{\\text{areal}}}',
    note: 'When lightness β ≥ 1, solar radiation pressure cancels gravity and mirrors hover stationary.',
  },
  {
    title: 'Special-Relativistic Rocket Equation',
    tex: '\\frac{v}{c} = \\tanh\\!\\left(\\frac{I_{\\text{sp}}\\,g_0}{c}\\ln\\frac{m_0}{m_f}\\right), \\qquad \\tau = \\frac{t}{\\gamma}',
    note: 'Caps exhaust-driven speeds strictly below c while quantifying crew proper-time savings.',
  },
  {
    title: 'Antimatter–Matter Annihilation Yield',
    tex: 'E = 2\\,m_{\\bar{p}}\\,c^2, \\qquad R_{\\text{blast}} \\propto Y_{\\text{kt}}^{1/3}',
    note: '1 g antimatter + 1 g matter = 1.80×10¹⁴ J (~43 kt TNT). At CERN AD/ELENA rates (~ng/yr), 1 g takes ~100M years.',
  },
  {
    title: 'Matrioshka Brain & Landauer Limit',
    tex: '\\eta_{\\text{Carnot}} = 1 - \\frac{T_c}{T_h}, \\qquad E_{\\text{bit}} \\ge k_B T \\ln 2',
    note: 'Cascading stellar waste heat down toward the 2.725 K CMB maximizes theoretical computation per Joule.',
  },
  {
    title: 'Kugelblitz Hawking Radiation Power',
    tex: 'T_H = \\frac{\\hbar c^3}{8\\pi G M k_B}, \\qquad P_H = \\frac{\\hbar c^6}{15360\\pi G^2 M^2}',
    note: 'Smaller black holes shine dramatically hotter and evaporate much faster (lifetime ∝ M³).',
  },
];

export function FutureTechLab() {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [activeTab, setActiveTab] = useState<FutureTabId>('habitats');
  const [visualStyle, setVisualStyle] = useState<VisualStyleId>('kurzgesagt');
  const [habitatViewMode, setHabitatViewMode] = useState<'2d' | '3d'>('2d');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Habitat State
  const [presetId, setPresetId] = useState<HabitatPresetId>('oneill');
  const [radiusM, setRadiusM] = useState<number>(HABITAT_PRESETS.oneill.radiusM);
  const [lengthM, setLengthM] = useState<number>(HABITAT_PRESETS.oneill.lengthM);
  const [rpm, setRpm] = useState<number>(HABITAT_PRESETS.oneill.rpm);
  const [materialId, setMaterialId] = useState<StructuralMaterialId>('steel');
  const [hullThicknessM, setHullThicknessM] = useState<number>(HABITAT_PRESETS.oneill.hullThicknessM);
  const [shieldAreal, setShieldAreal] = useState<number>(HABITAT_PRESETS.oneill.shieldArealKgM2);
  const [wallHeightKm, setWallHeightKm] = useState<number>(200);

  // Space Elevator State
  const [elevMat, setElevMat] = useState<StructuralMaterialId>('cnt');
  const [elevSF, setElevSF] = useState<number>(1.5);
  const [elevPayloadT, setElevPayloadT] = useState<number>(20);
  const [elevSpeedMs, setElevSpeedMs] = useState<number>(100);

  // Mass Driver State
  const [mdExitKmS, setMdExitKmS] = useState<number>(8.0);
  const [mdAccelG, setMdAccelG] = useState<number>(3.0);
  const [mdPayloadKg, setMdPayloadKg] = useState<number>(1000);
  const [mdRateHr, setMdRateHr] = useState<number>(6);
  const [mdEffPct, setMdEffPct] = useState<number>(75);

  // Dyson Swarm State
  const [dysonCovPct, setDysonCovPct] = useState<number>(14);
  const [dysonOrbitAu, setDysonOrbitAu] = useState<number>(0.72);
  const [dysonArealGM2, setDysonArealGM2] = useState<number>(1.4);
  const [dysonEffPct, setDysonEffPct] = useState<number>(40);

  // Interstellar State
  const [driveId, setDriveId] = useState<InterstellarDriveId>('fusion-daedalus');
  const [targetId, setTargetId] = useState<StarTargetId>('alpha-centauri');
  const [massRatio, setMassRatio] = useState<number>(25);
  const [laserPowerGw, setLaserPowerGw] = useState<number>(100);
  const [starPayloadT, setStarPayloadT] = useState<number>(12);

  // Antimatter Yield & Trap State
  const [amLogGrams, setAmLogGrams] = useState<number>(0);
  const [amSpecies, setAmSpecies] = useState<AntimatterSpeciesId>('proton-antiproton');
  const pulseAgeRef = useRef<number>(99);

  // Matrioshka Brain State
  const [matShells, setMatShells] = useState<number>(4);
  const [matInnerK, setMatInnerK] = useState<number>(2200);
  const [matOuterK, setMatOuterK] = useState<number>(10);
  const [matStarLum, setMatStarLum] = useState<number>(1.0);

  // Kugelblitz Black Hole Core State
  const [kbMassLog10, setKbMassLog10] = useState<number>(9.5);

  const selectHabitatPreset = (id: Exclude<HabitatPresetId, 'custom'>) => {
    const p = HABITAT_PRESETS[id];
    setPresetId(id);
    setRadiusM(p.radiusM);
    setLengthM(p.lengthM);
    setRpm(p.rpm);
    setMaterialId(p.materialId);
    setHullThicknessM(p.hullThicknessM);
    setShieldAreal(p.shieldArealKgM2);
    setWallHeightKm(p.wallHeightKm || 200);
  };

  // Live @cern-x/sim-core calculations
  const habRes = useMemo(
    () =>
      calculateRotatingHabitat({
        radiusM,
        lengthM,
        rpm,
        materialId,
        hullThicknessM,
        shieldArealKgM2: shieldAreal,
        landFraction: presetId !== 'custom' ? HABITAT_PRESETS[presetId].landFraction : 0.65,
        openAir: presetId === 'bishop-ring',
        wallHeightKm,
      }),
    [radiusM, lengthM, rpm, materialId, hullThicknessM, shieldAreal, presetId, wallHeightKm]
  );

  const elevRes = useMemo(
    () =>
      calculateSpaceElevatorTether({
        materialId: elevMat,
        safetyFactor: elevSF,
        payloadTons: elevPayloadT,
        climberSpeedMs: elevSpeedMs,
      }),
    [elevMat, elevSF, elevPayloadT, elevSpeedMs]
  );

  const mdRes = useMemo(
    () =>
      calculateMassDriver({
        exitVelocityKmS: mdExitKmS,
        accelG: mdAccelG,
        payloadKg: mdPayloadKg,
        launchRatePerHr: mdRateHr,
        efficiencyPct: mdEffPct,
      }),
    [mdExitKmS, mdAccelG, mdPayloadKg, mdRateHr, mdEffPct]
  );

  const dysonRes = useMemo(
    () =>
      calculateDysonSwarm({
        coveragePct: dysonCovPct,
        orbitAu: dysonOrbitAu,
        mirrorArealGM2: dysonArealGM2,
        wasteHeatEffPct: dysonEffPct,
      }),
    [dysonCovPct, dysonOrbitAu, dysonArealGM2, dysonEffPct]
  );

  const starRes = useMemo(
    () =>
      calculateInterstellarMission({
        driveId,
        targetId,
        massRatio,
        laserPowerGw,
        payloadTons: starPayloadT,
      }),
    [driveId, targetId, massRatio, laserPowerGw, starPayloadT]
  );

  const amRes = useMemo(
    () =>
      calculateAntimatterYield({
        antimatterGrams: Math.pow(10, amLogGrams),
        species: amSpecies,
      }),
    [amLogGrams, amSpecies]
  );

  const matRes = useMemo(
    () =>
      calculateMatrioshkaBrain({
        shellCount: matShells,
        innerTempK: matInnerK,
        outerTempK: matOuterK,
        starLuminositySolar: matStarLum,
      }),
    [matShells, matInnerK, matOuterK, matStarLum]
  );

  const kbRes = useMemo(() => calculateKugelblitzCore(kbMassLog10), [kbMassLog10]);

  // Single Pure 2D HiDPI Hero Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef<number>(0);
  const liveRef = useRef({
    tab: activeTab,
    isPlaying,
    reduceMotion,
    presetId,
    radiusM,
    lengthM,
    rpm,
    materialId,
    habRes,
    elevRes,
    elevMat,
    mdRes,
    mdAccelG,
    mdExitKmS,
    dysonRes,
    dysonCovPct,
    dysonOrbitAu,
    starRes,
    driveId,
    amRes,
    matRes,
    kbRes,
  });
  liveRef.current = {
    tab: activeTab,
    isPlaying,
    reduceMotion,
    presetId,
    radiusM,
    lengthM,
    rpm,
    materialId,
    habRes,
    elevRes,
    elevMat,
    mdRes,
    mdAccelG,
    mdExitKmS,
    dysonRes,
    dysonCovPct,
    dysonOrbitAu,
    starRes,
    driveId,
    amRes,
    matRes,
    kbRes,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      visible = v;
    });
    let raf = 0;
    let lastNow = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const s = liveRef.current;
      if (s.isPlaying && !s.reduceMotion && visible) {
        timeRef.current += dt;
        pulseAgeRef.current += dt;
      }
      if (visible) {
        const vp = setupHiDpiCanvas(canvas, 820, 500);
        if (vp) {
          renderFutureTechFrame(vp.ctx, vp.width, vp.height, {
            ...s,
            t: timeRef.current,
            amPulseAge: pulseAgeRef.current,
          });
        }
      }
      if (!s.reduceMotion) raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [reduceMotion, activeTab, habitatViewMode]);

  const stageMeta = STAGE_TITLES[activeTab];
  const activeStyle = STYLE_OPTIONS.find((st) => st.id === visualStyle) ?? STYLE_OPTIONS[0];
  const show3DHabitat = activeTab === 'habitats' && habitatViewMode === '3d';

  const applyWhatIf = (kind: 'high-rpm' | 'steel-elev' | 'massive-am' | 'tiny-kb') => {
    if (kind === 'high-rpm') {
      setActiveTab('habitats');
      setPresetId('oneill');
      setRpm(4.2);
      setHullThicknessM(0.85);
    } else if (kind === 'steel-elev') {
      setActiveTab('elevator');
      setElevMat('steel');
    } else if (kind === 'massive-am') {
      setActiveTab('antimatter');
      setAmLogGrams(2.5);
      pulseAgeRef.current = 0;
    } else {
      setActiveTab('kugelblitz');
      setKbMassLog10(6.2);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-7">
      {/* Header Banner */}
      <section className="p-6 bg-canvas-sub border border-white/10 rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 bg-[#FDE047] text-black font-mono font-black text-[11px] rounded-md uppercase tracking-wide">
              2D Flat-Vector Megastructures &amp; Future Labs
            </span>
            <FidelityBadge type="ANALYTIC" />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white font-mono font-bold text-xs rounded-lg border border-white/15 cursor-pointer flex items-center gap-1.5 transition-colors duration-150"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <Link
              href="/simulations?module=planetary-survival"
              className="px-3 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-black font-mono font-bold text-xs rounded-lg flex items-center gap-1 transition-colors duration-150"
            >
              <span>Survival &amp; ISRU</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
        <h1 className="text-3xl lg:text-4xl font-display font-black text-white tracking-tight">
          Future Space Habitats, Megastructures &amp; Relativistic Engineering
        </h1>
        <p className="text-sm text-text-secondary mt-2 max-w-3xl leading-relaxed font-sans">
          Clean Kurzgesagt-inspired 2D vector cutaway workbench powered live by{' '}
          <code className="text-cyan-300">@cern-x/sim-core/futureHabitats</code>. Every slider
          directly recalculates structural stress, spin stability, tether taper, Kardashev scaling,
          Hawking radiation, and relativistic time dilation.
        </p>
      </section>

      <Eli5Card
        betContextId="future-tech"
        title="ELI5: How Do We Build Cities in Space Without Crushing Ourselves?"
        analogy="Spin a bucket of water in a circle and the water sticks to the bottom—that's artificial gravity! Make the bucket giant (like an 8 km O'Neill Cylinder) so it spins lazily under 0.5 times per minute, keeping your inner ear calm while mirrored light warms floating valleys and rivers."
        keyPoints={[
          'Hoop Stress: Faster spin demands stronger alloys (Steel/Titanium) or future Carbon Nanotubes.',
          'Kalpana Stability: Short, wide cylinders (Iz > Ix) stay balanced naturally without active damping.',
          'Real Antimatter Limits: 1 g + 1 g yields ~43 kt TNT, yet CERN makes nanograms/year (~100M yrs per gram).',
        ]}
      />

      {/* Crisp Tab Selector (ease-out transitions, calm styling) */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all duration-150 ease-out border ${
                active
                  ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-[0_6px_18px_rgba(34,211,238,0.25)]'
                  : 'bg-canvas-surface text-text-secondary border-white/10 hover:text-white hover:border-white/25'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Layout: Clean Controls (4 cols) + Hero 2D Vector Canvas (8 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Controls Panel */}
        <div className="xl:col-span-4 p-5 bg-canvas-surface border border-white/10 rounded-xl shadow-[0_10px_32px_rgba(0,0,0,0.35)] space-y-4 font-mono text-xs tabular-nums">
          {activeTab === 'habitats' && (
            <>
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-[#FDE047] uppercase tracking-wide">Habitat Archetype</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['oneill', 'stanford-torus', 'kalpana', 'bishop-ring'] as const).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => selectHabitatPreset(id)}
                      className={`p-2.5 rounded-lg border text-left font-bold cursor-pointer transition-colors duration-150 ${
                        presetId === id
                          ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                          : 'bg-white/5 text-text-secondary border-white/10 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {HABITAT_PRESETS[id].name.split(' (')[0]}
                    </button>
                  ))}
                </div>
                {presetId !== 'custom' && (
                  <p className="text-[11px] font-sans text-text-secondary leading-relaxed pt-1">
                    {HABITAT_PRESETS[presetId].summary}
                  </p>
                )}
              </div>

              <div className="space-y-3 pt-2 border-t border-white/10">
                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Radius (R)</span>
                    <span className="text-cyan-300 font-bold">
                      {radiusM >= 10000 ? `${(radiusM / 1000).toFixed(0)} km` : `${radiusM.toFixed(0)} m`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={presetId === 'bishop-ring' ? 1200000 : 10000}
                    step={presetId === 'bishop-ring' ? 10000 : 50}
                    value={radiusM}
                    onChange={(e) => setRadiusM(Number(e.target.value))}
                    className="w-full cursor-pointer accent-cyan-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Length / Width (L)</span>
                    <span className="text-cyan-300 font-bold">
                      {lengthM >= 10000 ? `${(lengthM / 1000).toFixed(0)} km` : `${lengthM.toFixed(0)} m`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={presetId === 'bishop-ring' ? 800000 : 40000}
                    step={presetId === 'bishop-ring' ? 5000 : 100}
                    value={lengthM}
                    onChange={(e) => setLengthM(Number(e.target.value))}
                    className="w-full cursor-pointer accent-cyan-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Spin Rate (ω)</span>
                    <span className="text-[#FDE047] font-bold">{rpm.toFixed(3)} RPM</span>
                  </div>
                  <input
                    type="range"
                    min={presetId === 'bishop-ring' ? 0.01 : 0.1}
                    max={presetId === 'bishop-ring' ? 0.08 : 5.0}
                    step={presetId === 'bishop-ring' ? 0.001 : 0.05}
                    value={rpm}
                    onChange={(e) => setRpm(Number(e.target.value))}
                    className="w-full cursor-pointer accent-[#FDE047]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Hull Thickness (t)</span>
                    <span className="text-white font-bold">{hullThicknessM.toFixed(2)} m</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={presetId === 'bishop-ring' ? 300 : 2.5}
                    step={presetId === 'bishop-ring' ? 5 : 0.05}
                    value={hullThicknessM}
                    onChange={(e) => setHullThicknessM(Number(e.target.value))}
                    className="w-full cursor-pointer accent-white"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Radiation Shield (Σ)</span>
                    <span className="text-white font-bold">{shieldAreal.toFixed(0)} kg/m²</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={12000}
                    step={250}
                    value={shieldAreal}
                    onChange={(e) => setShieldAreal(Number(e.target.value))}
                    className="w-full cursor-pointer accent-white"
                  />
                </label>

                {presetId === 'bishop-ring' && (
                  <label className="block space-y-1">
                    <div className="flex justify-between">
                      <span className="text-text-muted">Rim Wall Height</span>
                      <span className="text-emerald-400 font-bold">{wallHeightKm} km</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={300}
                      step={5}
                      value={wallHeightKm}
                      onChange={(e) => setWallHeightKm(Number(e.target.value))}
                      className="w-full cursor-pointer accent-emerald-400"
                    />
                  </label>
                )}

                <label className="block space-y-1">
                  <span className="text-text-muted">Hull Material</span>
                  <select
                    value={materialId}
                    onChange={(e) => setMaterialId(e.target.value as StructuralMaterialId)}
                    className="w-full p-2.5 bg-slate-950 text-white rounded-lg border border-white/15"
                  >
                    {MATERIAL_LIST.map((m) => (
                      <option key={m} value={m}>
                        {STRUCTURAL_MATERIALS[m].name} ({STRUCTURAL_MATERIALS[m].tensileStrengthMpa} MPa)
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-[11px]">
                <div className="p-2.5 bg-white/5 rounded-lg border border-white/10">
                  <span className="text-text-muted block">Rim Gravity</span>
                  <span className="text-cyan-300 font-black text-base">{habRes.centripetalG.toFixed(2)} g</span>
                </div>
                <div className="p-2.5 bg-white/5 rounded-lg border border-white/10">
                  <span className="text-text-muted block">Safety Factor</span>
                  <span className={`font-black text-base ${habRes.structurallySafe ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {habRes.safetyFactor.toFixed(2)}×
                  </span>
                </div>
                <div className="p-2.5 bg-white/5 rounded-lg border border-white/10">
                  <span className="text-text-muted block">Usable Land</span>
                  <span className="text-white font-bold">
                    {habRes.usableAreaKm2 >= 1000
                      ? `${(habRes.usableAreaKm2 / 1000).toFixed(1)}k km²`
                      : `${habRes.usableAreaKm2.toFixed(1)} km²`}
                  </span>
                </div>
                <div className="p-2.5 bg-white/5 rounded-lg border border-white/10">
                  <span className="text-text-muted block">Est. Population</span>
                  <span className="text-[#FDE047] font-bold">{habRes.estimatedPopulation.toLocaleString('en-US')}</span>
                </div>
              </div>
            </>
          )}

          {activeTab === 'elevator' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FDE047]">Geo-Tether Engineering</h3>
              <label className="block space-y-1">
                <span className="text-text-muted">Ribbon Material</span>
                <select
                  value={elevMat}
                  onChange={(e) => setElevMat(e.target.value as StructuralMaterialId)}
                  className="w-full p-2.5 bg-slate-950 text-white rounded-lg border border-white/15"
                >
                  {MATERIAL_LIST.map((m) => (
                    <option key={m} value={m}>
                      {STRUCTURAL_MATERIALS[m].name} — {STRUCTURAL_MATERIALS[m].readinessLabel}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Safety Factor</span><span className="text-cyan-300 font-bold">{elevSF.toFixed(2)}×</span></div>
                <input type="range" min={1.0} max={2.5} step={0.1} value={elevSF} onChange={(e) => setElevSF(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Climber Payload</span><span className="text-white font-bold">{elevPayloadT} t</span></div>
                <input type="range" min={1} max={100} step={1} value={elevPayloadT} onChange={(e) => setElevPayloadT(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Climber Speed</span><span className="text-[#FDE047] font-bold">{elevSpeedMs} m/s</span></div>
                <input type="range" min={40} max={400} step={10} value={elevSpeedMs} onChange={(e) => setElevSpeedMs(Number(e.target.value))} className="w-full cursor-pointer accent-[#FDE047]" />
              </label>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold">
                  {elevRes.feasible ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <ShieldAlert className="w-4 h-4 text-rose-400" />}
                  <span className={elevRes.feasible ? 'text-emerald-400' : 'text-rose-400'}>
                    {elevRes.feasible ? 'FEASIBLE TETHER' : 'PHYSICALLY IMPOSSIBLE'}
                  </span>
                </div>
                <div>Taper Ratio: <strong className="text-white">{elevRes.taperRatio > 1e5 ? `10^${elevRes.log10TaperRatio.toFixed(1)}` : `${elevRes.taperRatio.toFixed(2)}×`}</strong></div>
                <div>Transit to GEO: <strong className="text-cyan-300">{elevRes.transitHoursToGeo.toFixed(1)} hours</strong></div>
                <div>Min Req. Tensile: <strong className="text-[#FDE047]">{elevRes.requiredMinTensileGpa.toFixed(1)} GPa</strong></div>
              </div>
            </>
          )}

          {activeTab === 'mass-driver' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FDE047]">Electromagnetic Mass Driver</h3>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Exit Velocity</span><span className="text-cyan-300 font-bold">{mdExitKmS.toFixed(1)} km/s</span></div>
                <input type="range" min={1.0} max={12.0} step={0.2} value={mdExitKmS} onChange={(e) => setMdExitKmS(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Acceleration (a)</span><span className="text-[#FDE047] font-bold">{mdAccelG.toFixed(1)} g</span></div>
                <input type="range" min={1.0} max={60.0} step={0.5} value={mdAccelG} onChange={(e) => setMdAccelG(Number(e.target.value))} className="w-full cursor-pointer accent-[#FDE047]" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Payload Mass</span><span className="text-white font-bold">{mdPayloadKg} kg</span></div>
                <input type="range" min={50} max={10000} step={50} value={mdPayloadKg} onChange={(e) => setMdPayloadKg(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Launches / Hour</span><span className="text-white font-bold">{mdRateHr}</span></div>
                <input type="range" min={1} max={120} step={1} value={mdRateHr} onChange={(e) => setMdRateHr(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Coil Efficiency (η)</span><span className="text-emerald-400 font-bold">{mdEffPct}%</span></div>
                <input type="range" min={30} max={95} step={1} value={mdEffPct} onChange={(e) => setMdEffPct(Number(e.target.value))} className="w-full cursor-pointer accent-emerald-400" />
              </label>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
                <div>Track Length: <strong className="text-cyan-300">{mdRes.trackLengthKm.toFixed(1)} km</strong></div>
                <div>Peak Power: <strong className="text-[#FDE047]">{mdRes.peakPowerMw.toFixed(0)} MW</strong></div>
                <div>Rating: <strong className="text-emerald-400">{mdRes.crewSafety}</strong></div>
              </div>
            </>
          )}

          {activeTab === 'dyson' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FDE047]">Dyson Swarm &amp; Statites</h3>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Solar Coverage</span><span className="text-cyan-300 font-bold">{dysonCovPct.toFixed(2)}%</span></div>
                <input type="range" min={0.5} max={100} step={0.5} value={dysonCovPct} onChange={(e) => setDysonCovPct(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Orbit Radius</span><span className="text-[#FDE047] font-bold">{dysonOrbitAu.toFixed(2)} AU</span></div>
                <input type="range" min={0.25} max={1.5} step={0.02} value={dysonOrbitAu} onChange={(e) => setDysonOrbitAu(Number(e.target.value))} className="w-full cursor-pointer accent-[#FDE047]" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Mirror Areal Density</span><span className="text-white font-bold">{dysonArealGM2.toFixed(1)} g/m²</span></div>
                <input type="range" min={0.5} max={20} step={0.2} value={dysonArealGM2} onChange={(e) => setDysonArealGM2(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Conversion Efficiency</span><span className="text-emerald-400 font-bold">{dysonEffPct}%</span></div>
                <input type="range" min={10} max={85} step={1} value={dysonEffPct} onChange={(e) => setDysonEffPct(Number(e.target.value))} className="w-full cursor-pointer accent-emerald-400" />
              </label>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
                <div>Kardashev Scale: <strong className="text-[#FDE047]">{dysonRes.kardashevIndex.toFixed(2)}</strong></div>
                <div>Collected Power: <strong className="text-cyan-300">{(dysonRes.collectedPowerW / 1e24).toFixed(2)} YW</strong></div>
                <div>Statite Hover: <strong className={dysonRes.canHoverAsStatite ? 'text-emerald-400' : 'text-amber-400'}>{dysonRes.canHoverAsStatite ? 'YES (β ≥ 1)' : 'NO (ORBITING)'}</strong></div>
              </div>
            </>
          )}

          {activeTab === 'interstellar' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FDE047]">Relativistic Propulsion</h3>
              <label className="block space-y-1">
                <span className="text-text-muted">Propulsion System</span>
                <select value={driveId} onChange={(e) => setDriveId(e.target.value as InterstellarDriveId)} className="w-full p-2.5 bg-slate-950 text-white rounded-lg border border-white/15">
                  <option value="ion-nep">Nuclear-Electric Ion (12,000 s Isp)</option>
                  <option value="fusion-daedalus">D-³He Fusion Pulse Daedalus (10⁶ s)</option>
                  <option value="antimatter-pion">Beam-Core Antimatter p̄–p (10⁷ s)</option>
                  <option value="laser-sail">Laser Light Sail (Breakthrough)</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-text-muted">Destination</span>
                <select value={targetId} onChange={(e) => setTargetId(e.target.value as StarTargetId)} className="w-full p-2.5 bg-slate-950 text-white rounded-lg border border-white/15">
                  <option value="mars">Mars Opposition (0.52 AU)</option>
                  <option value="alpha-centauri">Alpha Centauri (4.37 ly)</option>
                  <option value="barnards-star">Barnard&apos;s Star (5.96 ly)</option>
                  <option value="trappist-1">TRAPPIST-1 (39.6 ly)</option>
                </select>
              </label>
              {driveId === 'laser-sail' ? (
                <label className="block space-y-1">
                  <div className="flex justify-between"><span className="text-text-muted">Laser Array Power</span><span className="text-cyan-300 font-bold">{laserPowerGw} GW</span></div>
                  <input type="range" min={10} max={500} step={10} value={laserPowerGw} onChange={(e) => setLaserPowerGw(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
                </label>
              ) : (
                <label className="block space-y-1">
                  <div className="flex justify-between"><span className="text-text-muted">Mass Ratio (m₀/m_f)</span><span className="text-[#FDE047] font-bold">{massRatio}×</span></div>
                  <input type="range" min={2} max={200} step={1} value={massRatio} onChange={(e) => setMassRatio(Number(e.target.value))} className="w-full cursor-pointer accent-[#FDE047]" />
                </label>
              )}
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Payload Mass</span><span className="text-white font-bold">{starPayloadT} t</span></div>
                <input type="range" min={0.01} max={100} step={0.5} value={starPayloadT} onChange={(e) => setStarPayloadT(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
                <div>Cruise Speed: <strong className="text-cyan-300">{(starRes.cruiseBetaC * 100).toFixed(2)}% c</strong></div>
                <div>Earth Time: <strong className="text-white">{starRes.earthTimeYears >= 1 ? `${starRes.earthTimeYears.toFixed(1)} yr` : `${(starRes.earthTimeYears * 365.25).toFixed(1)} d`}</strong></div>
                <div>Crew Time (τ = t/γ): <strong className="text-emerald-400">{starRes.shipProperTimeYears >= 1 ? `${starRes.shipProperTimeYears.toFixed(1)} yr` : `${(starRes.shipProperTimeYears * 365.25).toFixed(1)} d`}</strong></div>
              </div>
            </>
          )}

          {activeTab === 'antimatter' && (
            <>
              <h3 className="text-sm font-display font-black text-rose-400">Antimatter Energy &amp; Trap Reality</h3>
              <p className="text-[11px] font-sans text-text-secondary leading-relaxed">
                Educational mass-energy equivalence calculator (<code className="text-cyan-300">E = 2mc²</code>). Explains why real CERN AD/ELENA yields make antimatter weapons physically impractical today.
              </p>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-text-muted">Antimatter Mass</span>
                  <span className="text-[#FDE047] font-bold">
                    {amLogGrams >= 0 ? `${Math.pow(10, amLogGrams).toFixed(amLogGrams < 1 ? 2 : 0)} g` : `${(Math.pow(10, amLogGrams) * 1e6).toExponential(1)} µg`}
                  </span>
                </div>
                <input type="range" min={-9} max={3} step={0.25} value={amLogGrams} onChange={(e) => setAmLogGrams(Number(e.target.value))} className="w-full cursor-pointer accent-rose-400" />
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {([
                  ['proton-antiproton', 'p + p̄ (Pion+γ)'],
                  ['electron-positron', 'e⁻ + e⁺ (511 keV γ)'],
                ] as const).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAmSpecies(id)}
                    className={`p-2 rounded-lg border font-bold cursor-pointer transition-colors duration-150 ${
                      amSpecies === id
                        ? 'bg-rose-500 text-white border-rose-400'
                        : 'bg-white/5 text-text-secondary border-white/10 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  pulseAgeRef.current = 0;
                }}
                className="w-full py-2.5 bg-[#FDE047] hover:bg-amber-300 text-slate-950 font-mono font-black uppercase rounded-lg cursor-pointer transition-colors duration-150"
              >
                Trigger Controlled Annihilation Flash
              </button>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
                <div>Yield: <strong className="text-[#FDE047]">{amRes.yieldMtTnt >= 1 ? `${amRes.yieldMtTnt.toFixed(2)} Mt TNT` : `${amRes.yieldKtTnt.toExponential(2)} kt TNT`}</strong></div>
                <div>Prompt γ / Pion Split: <strong className="text-cyan-300">{Math.round(amRes.promptGammaFraction * 100)}% γ / {Math.round(amRes.pionNeutrinoFraction * 100)}% π±</strong></div>
                <div>CERN Make Time: <strong className="text-rose-400">{amRes.cernYearsToProduce >= 1e6 ? `${(amRes.cernYearsToProduce / 1e6).toFixed(1)}M yrs` : `${amRes.cernYearsToProduce.toExponential(1)} yrs`}</strong></div>
                <div>Blast Scale (5 psi est.): <strong className="text-white">{amRes.sedovBlastRadiusKm.toFixed(2)} km</strong></div>
              </div>
            </>
          )}

          {activeTab === 'matrioshka' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FDE047]">Matrioshka Brain (Landauer Limit)</h3>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Nested Shells</span><span className="text-cyan-300 font-bold">{matShells}</span></div>
                <input type="range" min={1} max={6} step={1} value={matShells} onChange={(e) => setMatShells(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Inner Shell Temp</span><span className="text-[#FDE047] font-bold">{matInnerK} K</span></div>
                <input type="range" min={600} max={3600} step={50} value={matInnerK} onChange={(e) => setMatInnerK(Number(e.target.value))} className="w-full cursor-pointer accent-[#FDE047]" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Outer Radiator Temp</span><span className="text-purple-400 font-bold">{matOuterK} K</span></div>
                <input type="range" min={3} max={120} step={1} value={matOuterK} onChange={(e) => setMatOuterK(Number(e.target.value))} className="w-full cursor-pointer accent-purple-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Host Star Luminosity</span><span className="text-white font-bold">{matStarLum.toFixed(1)} L☉</span></div>
                <input type="range" min={0.2} max={10} step={0.2} value={matStarLum} onChange={(e) => setMatStarLum(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
                <div>Carnot Cascade η: <strong className="text-emerald-400">{(matRes.totalCarnotEff * 100).toFixed(2)}%</strong></div>
                <div>Max Ops/Sec: <strong className="text-cyan-300">10^{matRes.totalLog10OpsPerSec.toFixed(1)}</strong></div>
                <div>Kardashev Scale: <strong className="text-[#FDE047]">{matRes.kardashevIndex.toFixed(2)}</strong></div>
              </div>
            </>
          )}

          {activeTab === 'kugelblitz' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FDE047]">Kugelblitz Micro Black Hole Core</h3>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">BH Mass (log₁₀ kg)</span><span className="text-cyan-300 font-bold">10^{kbMassLog10.toFixed(1)} kg</span></div>
                <input type="range" min={5} max={14} step={0.1} value={kbMassLog10} onChange={(e) => setKbMassLog10(Number(e.target.value))} className="w-full cursor-pointer accent-rose-400" />
              </label>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
                <div>Regime: <strong className="text-[#FDE047]">{kbRes.regime}</strong></div>
                <div>Event Horizon r_s: <strong className="text-white">{kbRes.schwarzschildRadiusM.toExponential(2)} m</strong></div>
                <div>Hawking Temp T_H: <strong className="text-cyan-300">{kbRes.hawkingTempK.toExponential(2)} K</strong></div>
                <div>Power Output P_H: <strong className="text-emerald-400">{kbRes.luminosityW.toExponential(2)} W</strong></div>
                <div>Evaporation Time: <strong className="text-amber-300">{kbRes.evaporationYears.toExponential(2)} yr</strong></div>
              </div>
            </>
          )}
        </div>

        {/* Right Hero Stage (2D Vector for all tabs, optional clean 3D ONLY for Rotating Habitats) */}
        <div className="xl:col-span-8 p-4 bg-canvas-surface border border-white/10 rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.45)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <h2 className="text-sm font-display font-bold text-white">{stageMeta.title}</h2>
              <p className="text-[11px] font-mono text-text-muted">{stageMeta.subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {/* 2D / 3D Switch ONLY for Rotating Habitats */}
              {activeTab === 'habitats' && (
                <div className="flex items-center rounded-lg overflow-hidden border border-white/15 bg-slate-950">
                  {(['2d', '3d'] as const).map((vm) => (
                    <button
                      key={vm}
                      type="button"
                      onClick={() => setHabitatViewMode(vm)}
                      className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase cursor-pointer transition-colors ${
                        habitatViewMode === vm ? 'bg-cyan-400 text-slate-950' : 'text-text-secondary hover:text-white'
                      }`}
                    >
                      {vm}
                    </button>
                  ))}
                </div>
              )}
              {/* Visual Animation Style Switcher */}
              <div className="flex items-center rounded-lg overflow-hidden border border-white/15 bg-slate-950">
                {STYLE_OPTIONS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setVisualStyle(st.id)}
                    className={`px-2 py-1 text-[10px] font-mono font-bold cursor-pointer transition-colors ${
                      visualStyle === st.id ? 'bg-[#FDE047] text-slate-950' : 'text-text-secondary hover:text-white'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="relative rounded-lg overflow-hidden" style={{ filter: activeStyle.filter }}>
            {show3DHabitat ? (
              <FutureHabitat3DClean
                presetId={presetId}
                rpm={rpm}
                lengthRatio={lengthM / Math.max(1, radiusM)}
                structurallySafe={habRes.structurallySafe}
                passivelySpinStable={habRes.passivelySpinStable}
                openAirRetained={habRes.openAirRetained}
              />
            ) : (
              <canvas
                ref={canvasRef}
                className="w-full h-[500px] rounded-lg border border-white/10 bg-[#040814] block"
              />
            )}
            {visualStyle === 'blueprint' && (
              <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
                  backgroundSize: '32px 32px',
                }}
              />
            )}
            {visualStyle === 'vox' && (
              <div className="pointer-events-none absolute inset-0 border-4 border-amber-200/35 rounded-lg" />
            )}
          </div>

          {/* One-Click "What If?" Physics Experiments */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10.5px] font-mono">
            <span className="text-amber-300 font-bold uppercase mr-1">What If?:</span>
            <button type="button" onClick={() => applyWhatIf('high-rpm')} className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-text-secondary hover:text-white cursor-pointer">
              O&apos;Neill at 4.2 RPM?
            </button>
            <button type="button" onClick={() => applyWhatIf('steel-elev')} className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-text-secondary hover:text-white cursor-pointer">
              Steel Space Elevator?
            </button>
            <button type="button" onClick={() => applyWhatIf('massive-am')} className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-text-secondary hover:text-white cursor-pointer">
              316 g Antimatter Pulse?
            </button>
            <button type="button" onClick={() => applyWhatIf('tiny-kb')} className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-text-secondary hover:text-white cursor-pointer">
              10⁶ kg Evaporating BH?
            </button>
          </div>
        </div>
      </div>

      {/* KaTeX Formula Ledger */}
      <section className="space-y-4">
        <div className="border-b border-white/10 pb-2 flex items-center justify-between">
          <h2 className="text-xl font-display font-black uppercase text-white">
            Core Equations &amp; Formulas (KaTeX Ledger)
          </h2>
          <span className="text-xs font-mono text-emerald-400">Unit-tested in packages/sim-core</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FORMULAS_LEDGER.map((f) => (
            <div key={f.title} className="p-4 bg-canvas-surface border border-white/10 rounded-xl space-y-2">
              <h3 className="text-xs font-mono font-bold uppercase text-cyan-300">{f.title}</h3>
              <div className="p-3 bg-slate-950/90 border border-white/5 rounded-lg overflow-x-auto">
                <MathFormula tex={f.tex} displayMode />
              </div>
              <p className="text-xs font-sans text-text-secondary leading-relaxed">{f.note}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
