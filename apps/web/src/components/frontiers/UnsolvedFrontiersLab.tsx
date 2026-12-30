'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  calculateAbiogenesis,
  calculateBaryogenesis,
  calculateDarkCosmos,
  calculateHierarchyVacuum,
  calculateInfoParadox,
  calculateNavierStokesCascade,
  calculateQcdMassGap,
  calculateQuantumGravityProbe,
  calculateQuantumMeasurement,
  calculateRiemannPrimes,
  calculateRoomTempSupercondFusion,
  calculateStrongCpAxion,
  UnsolvedProblemId,
} from '@cern-x/sim-core';
import { useGlobalStore } from '@/lib/store';
import { observeOffscreenVisibility, setupHiDpiCanvas } from '@/lib/cernVisuals';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { LabExportBar } from '@/components/ui/LabExportBar';
import { renderUnsolvedFrontierFrame } from './unsolvedFrontiersRenderer2D';
import { FRONTIER_CATEGORIES, FRONTIER_PROBLEMS, type FrontierCategory } from './frontiersCatalog';
import { FrontierExtendedControls } from './FrontierExtendedControls';
import { ArrowRight, Lightbulb, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';

export function UnsolvedFrontiersLab() {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [category, setCategory] = useState<FrontierCategory>('all');
  const [problem, setProblem] = useState<UnsolvedProblemId>('quantum-gravity');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [styleMode, setStyleMode] = useState<'telemetry' | 'blueprint' | 'monochrome'>('telemetry');
  const [pinnedA, setPinnedA] = useState<{ problemId: UnsolvedProblemId; label: string; headline: string } | null>(null);
  const topWorkbenchRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const req = (params.get('problem') || params.get('sub')) as UnsolvedProblemId | null;
    if (req && FRONTIER_PROBLEMS.some((p) => p.id === req)) {
      setProblem(req);
    }
  }, []);

  // State for Problems #1-#6
  const [probeEnergyLog10Gev, setProbeEnergyLog10Gev] = useState<number>(4.0);
  const [extraDimsN, setExtraDimsN] = useState<0 | 2 | 4 | 6>(0);
  const [unifiedBreakthrough, setUnifiedBreakthrough] = useState<boolean>(false);

  const [haloStrength, setHaloStrength] = useState<number>(1.3);
  const [darkEnergyW, setDarkEnergyW] = useState<number>(-1.0);

  const [cpBoostLog10, setCpBoostLog10] = useState<number>(9.7);
  const [ewptStrength, setEwptStrength] = useState<number>(1.0);

  const [evapFrac, setEvapFrac] = useState<number>(0.68);
  const [unitaryPageCurve, setUnitaryPageCurve] = useState<boolean>(true);

  const [quarkSepFm, setQuarkSepFm] = useState<number>(0.85);
  const [qcdTempMev, setQcdTempMev] = useState<number>(45);

  const [scTcK, setScTcK] = useState<number>(77);
  const [scFieldT, setScFieldT] = useState<number>(12.0);
  const [scPlasmaKev, setScPlasmaKev] = useState<number>(16.0);

  // State for Problems #7-#12
  const [thetaQcdLog10, setThetaQcdLog10] = useState<number>(-2.0);
  const [pqScaleLog10Gev, setPqScaleLog10Gev] = useState<number>(12.0);
  const [axionFieldT, setAxionFieldT] = useState<number>(8.0);

  const [envCouplingLog10, setEnvCouplingLog10] = useState<number>(1.0);
  const [slitSeparationNm, setSlitSeparationNm] = useState<number>(140);
  const [massLog10Amu, setMassLog10Amu] = useState<number>(3.0);
  const [objectiveCollapseEnabled, setObjectiveCollapseEnabled] = useState<boolean>(false);

  const [topMassGev, setTopMassGev] = useState<number>(172.7);
  const [higgsMassGev, setHiggsMassGev] = useState<number>(125.25);
  const [susyScaleTev, setSusyScaleTev] = useState<number>(50);

  const [riemannMaxX, setRiemannMaxX] = useState<number>(600);
  const [riemannZeros, setRiemannZeros] = useState<number>(14);
  const [riemannOffLine, setRiemannOffLine] = useState<number>(0.0);

  const [reynoldsLog10, setReynoldsLog10] = useState<number>(5.0);
  const [vortexStretch, setVortexStretch] = useState<number>(1.2);
  const [viscosityRegularized, setViscosityRegularized] = useState<boolean>(true);

  const [genomeLen, setGenomeLen] = useState<number>(120);
  const [copyFidelityPct, setCopyFidelityPct] = useState<number>(97.4);
  const [catalystBoost, setCatalystBoost] = useState<number>(2.5);

  // Physics Kernel Computations
  const qgRes = useMemo(() => calculateQuantumGravityProbe({ probeEnergyLog10Gev, extraDimsN, unifiedBreakthrough }), [probeEnergyLog10Gev, extraDimsN, unifiedBreakthrough]);
  const dmRes = useMemo(() => calculateDarkCosmos({ visibleMass1e10Solar: 6.0, haloStrength, darkEnergyW }), [haloStrength, darkEnergyW]);
  const baryoRes = useMemo(() => calculateBaryogenesis({ cpBoostLog10, ewptStrength }), [cpBoostLog10, ewptStrength]);
  const infoRes = useMemo(() => calculateInfoParadox({ evapFrac, unitaryPageCurve }), [evapFrac, unitaryPageCurve]);
  const qcdRes = useMemo(() => calculateQcdMassGap({ quarkSeparationFm: quarkSepFm, temperatureMev: qcdTempMev }), [quarkSepFm, qcdTempMev]);
  const scRes = useMemo(() => calculateRoomTempSupercondFusion({ criticalTempK: scTcK, magnetFieldT: scFieldT, plasmaTempKev: scPlasmaKev }), [scTcK, scFieldT, scPlasmaKev]);

  const axionRes = useMemo(() => calculateStrongCpAxion({ thetaQcdLog10, pqScaleLog10Gev, magneticFieldT: axionFieldT }), [thetaQcdLog10, pqScaleLog10Gev, axionFieldT]);
  const measRes = useMemo(() => calculateQuantumMeasurement({ envCouplingLog10, slitSeparationNm, massLog10Amu, objectiveCollapseEnabled }), [envCouplingLog10, slitSeparationNm, massLog10Amu, objectiveCollapseEnabled]);
  const vacRes = useMemo(() => calculateHierarchyVacuum({ topMassGev, higgsMassGev, susyScaleTev }), [topMassGev, higgsMassGev, susyScaleTev]);
  const riemannRes = useMemo(() => calculateRiemannPrimes({ maxX: riemannMaxX, numZeros: riemannZeros, offLinePerturb: riemannOffLine }), [riemannMaxX, riemannZeros, riemannOffLine]);
  const nsRes = useMemo(() => calculateNavierStokesCascade({ reynoldsLog10, vortexStretchingBoost: vortexStretch, viscosityRegularized }), [reynoldsLog10, vortexStretch, viscosityRegularized]);
  const abioRes = useMemo(() => calculateAbiogenesis({ genomeLengthBases: genomeLen, copyFidelityPct, catalystBoost }), [genomeLen, copyFidelityPct, catalystBoost]);

  const simulateBreakthrough = () => {
    switch (problem) {
      case 'quantum-gravity':
        setProbeEnergyLog10Gev(19.2);
        setUnifiedBreakthrough(true);
        break;
      case 'dark-cosmos':
        setHaloStrength(1.5);
        setDarkEnergyW(-1.0);
        break;
      case 'baryogenesis':
        setCpBoostLog10(9.7);
        setEwptStrength(1.4);
        break;
      case 'info-paradox':
        setUnitaryPageCurve(true);
        setEvapFrac(0.92);
        break;
      case 'qcd-mass-gap':
        setQuarkSepFm(1.5);
        setQcdTempMev(45);
        break;
      case 'room-temp-sc-fusion':
        setScTcK(295);
        setScFieldT(22.0);
        setScPlasmaKev(16.0);
        break;
      case 'strong-cp-axion':
        setThetaQcdLog10(-11.0);
        setPqScaleLog10Gev(11.8);
        setAxionFieldT(18.0);
        break;
      case 'measurement-collapse':
        setEnvCouplingLog10(-2.0);
        setObjectiveCollapseEnabled(false);
        setMassLog10Amu(2.0);
        break;
      case 'hierarchy-naturalness':
        setSusyScaleTev(2.0);
        setTopMassGev(172.7);
        setHiggsMassGev(125.25);
        break;
      case 'riemann-primes':
        setRiemannOffLine(0.0);
        setRiemannZeros(20);
        setRiemannMaxX(1000);
        break;
      case 'navier-stokes-turbulence':
        setViscosityRegularized(true);
        setReynoldsLog10(6.0);
        setVortexStretch(1.1);
        break;
      case 'abiogenesis-rna':
        setCopyFidelityPct(99.2);
        setCatalystBoost(8.5);
        setGenomeLen(160);
        break;
    }
  };

  const resetBaseline = () => {
    switch (problem) {
      case 'quantum-gravity':
        setProbeEnergyLog10Gev(4.0);
        setExtraDimsN(0);
        setUnifiedBreakthrough(false);
        break;
      case 'dark-cosmos':
        setHaloStrength(0.0);
        setDarkEnergyW(-1.2);
        break;
      case 'baryogenesis':
        setCpBoostLog10(0.0);
        setEwptStrength(0.3);
        break;
      case 'info-paradox':
        setUnitaryPageCurve(false);
        setEvapFrac(0.85);
        break;
      case 'qcd-mass-gap':
        setQuarkSepFm(0.6);
        setQcdTempMev(45);
        break;
      case 'room-temp-sc-fusion':
        setScTcK(9.2);
        setScFieldT(5.3);
        setScPlasmaKev(16.0);
        break;
      case 'strong-cp-axion':
        setThetaQcdLog10(-2.0);
        setAxionFieldT(8.0);
        break;
      case 'measurement-collapse':
        setEnvCouplingLog10(3.0);
        setObjectiveCollapseEnabled(true);
        setMassLog10Amu(8.0);
        break;
      case 'hierarchy-naturalness':
        setSusyScaleTev(50);
        setTopMassGev(172.7);
        setHiggsMassGev(125.25);
        break;
      case 'riemann-primes':
        setRiemannOffLine(0.3);
        setRiemannZeros(12);
        break;
      case 'navier-stokes-turbulence':
        setViscosityRegularized(false);
        setVortexStretch(2.4);
        break;
      case 'abiogenesis-rna':
        setCopyFidelityPct(96.6);
        setCatalystBoost(1.0);
        setGenomeLen(160);
        break;
    }
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef<number>(0);
  const liveRef = useRef({
    problem, isPlaying, reduceMotion,
    probeEnergyLog10Gev, extraDimsN, unifiedBreakthrough, qgRes,
    haloStrength, darkEnergyW, dmRes,
    cpBoostLog10, ewptStrength, baryoRes,
    evapFrac, unitaryPageCurve, infoRes,
    quarkSepFm, qcdTempMev, qcdRes,
    scTcK, scFieldT, scRes,
    thetaQcdLog10, pqScaleLog10Gev, axionFieldT, axionRes,
    envCouplingLog10, slitSeparationNm, massLog10Amu, objectiveCollapseEnabled, measRes,
    topMassGev, higgsMassGev, susyScaleTev, vacRes,
    riemannMaxX, riemannZeros, riemannOffLine, riemannRes,
    reynoldsLog10, vortexStretch, viscosityRegularized, nsRes,
    genomeLen, copyFidelityPct, catalystBoost, abioRes,
  });
  liveRef.current = {
    problem, isPlaying, reduceMotion,
    probeEnergyLog10Gev, extraDimsN, unifiedBreakthrough, qgRes,
    haloStrength, darkEnergyW, dmRes,
    cpBoostLog10, ewptStrength, baryoRes,
    evapFrac, unitaryPageCurve, infoRes,
    quarkSepFm, qcdTempMev, qcdRes,
    scTcK, scFieldT, scRes,
    thetaQcdLog10, pqScaleLog10Gev, axionFieldT, axionRes,
    envCouplingLog10, slitSeparationNm, massLog10Amu, objectiveCollapseEnabled, measRes,
    topMassGev, higgsMassGev, susyScaleTev, vacRes,
    riemannMaxX, riemannZeros, riemannOffLine, riemannRes,
    reynoldsLog10, vortexStretch, viscosityRegularized, nsRes,
    genomeLen, copyFidelityPct, catalystBoost, abioRes,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      visible = v;
    });
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const s = liveRef.current;
      if (s.isPlaying && !s.reduceMotion && visible) {
        timeRef.current += dt;
      }
      if (visible) {
        const vp = setupHiDpiCanvas(canvas, 780, 440);
        if (vp) {
          renderUnsolvedFrontierFrame(vp.ctx, vp.width, vp.height, { ...s, t: timeRef.current });
        }
      }
      if (!s.reduceMotion) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [reduceMotion]);

  const activeMeta = FRONTIER_PROBLEMS.find((p) => p.id === problem) ?? FRONTIER_PROBLEMS[0];
  const currentHeadline = useMemo(() => {
    switch (problem) {
      case 'quantum-gravity': return `E = 10^${probeEnergyLog10Gev.toFixed(1)} GeV · ${qgRes.microBhCreated ? 'Micro-BH Horizon' : `Foam ${qgRes.foamDistortionPct.toFixed(0)}%`}`;
      case 'dark-cosmos': return `v_obs = ${Math.round(dmRes.outerTotalKmS)} km/s · w=${darkEnergyW.toFixed(2)} (${dmRes.cosmicFate})`;
      case 'baryogenesis': return `η_B = ${baryoRes.etaB.toExponential(2)} (${baryoRes.status})`;
      case 'info-paradox': return `Info Recovered = ${infoRes.informationRecoveredPct}% · S=${infoRes.activeRadiationEntropy.toFixed(2)}`;
      case 'qcd-mass-gap': return `V(r) = ${qcdRes.cornellPotentialGev.toFixed(2)} GeV · ${qcdRes.qgpDeconfined ? 'QGP' : qcdRes.stringBroken ? 'String Break' : 'Confined'}`;
      case 'room-temp-sc-fusion': return `Tc=${scTcK} K · ${scRes.fusionPowerBoostVsIter.toFixed(1)}× P_fus · Saved ${scRes.cryoPowerSavedMw.toFixed(0)} MW`;
      case 'strong-cp-axion': return `|d_n|=${axionRes.neutronEdmECm.toExponential(1)} · m_a=${axionRes.axionMassUev.toFixed(1)} μeV`;
      case 'measurement-collapse': return `Visibility ${(measRes.fringeVisibility * 100).toFixed(0)}% (${measRes.regime})`;
      case 'hierarchy-naturalness': return `${vacRes.vacuumVerdict} · 10^${vacRes.fineTuningDigits.toFixed(0)} tuning`;
      case 'riemann-primes': return `Ratio=${riemannRes.boundRatioVsRh.toFixed(2)}× (${riemannRes.status})`;
      case 'navier-stokes-turbulence': return `Re=10^${reynoldsLog10.toFixed(1)} · Enstrophy ${nsRes.peakEnstrophyGrowth.toFixed(0)}×`;
      case 'abiogenesis-rna': return `L=${genomeLen} / L_max=${Math.round(abioRes.errorThresholdMaxLength)} (${abioRes.status})`;
    }
  }, [problem, probeEnergyLog10Gev, qgRes, dmRes, darkEnergyW, baryoRes, infoRes, qcdRes, scTcK, scRes, axionRes, measRes, vacRes, riemannRes, reynoldsLog10, nsRes, genomeLen, abioRes]);

  const filteredProblems = useMemo(
    () => (category === 'all' ? FRONTIER_PROBLEMS : FRONTIER_PROBLEMS.filter((p) => p.category === category)),
    [category]
  );

  const selectProblemAndFocus = (id: UnsolvedProblemId) => {
    setProblem(id);
    topWorkbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-7">
      <section className="p-6 bg-canvas-sub border border-white/10 rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.45)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 bg-[#FDE047] text-black font-mono font-black text-[11px] rounded-md uppercase">
              12 UNSOLVED SCIENCE PROBLEMS &amp; BREAKTHROUGHS
            </span>
            <FidelityBadge type="ANALYTIC" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LabExportBar title={`Unsolved Frontier (${activeMeta.shortLabel})`} shareQuery={{ problem }} />
            <button
              type="button"
              onClick={() => setPinnedA(pinnedA?.problemId === problem ? null : { problemId: problem, label: activeMeta.shortLabel, headline: currentHeadline })}
              className={`px-3 py-1.5 font-mono text-xs font-bold rounded-lg border cursor-pointer ${
                pinnedA?.problemId === problem ? 'bg-emerald-400 text-slate-950 border-emerald-300' : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
              }`}
            >
              {pinnedA?.problemId === problem ? 'Unpin Snapshot A' : 'Pin Compare A'}
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white font-mono text-xs font-bold rounded-lg border border-white/15 cursor-pointer flex items-center gap-1.5"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <Link
              href="/future-tech"
              className="px-3 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-black font-mono text-xs font-bold rounded-lg flex items-center gap-1"
            >
              <span>Megastructures &amp; Future Tech</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
        <h1 className="text-3xl lg:text-4xl font-display font-black text-white tracking-tight">
          Unsolved Science Problems &amp; Future Breakthrough Simulators
        </h1>
        <p className="text-sm text-text-secondary max-w-4xl leading-relaxed font-sans">
          Twelve deep open mysteries spanning CERN colliders, $1M Clay Millennium Problems, cosmic dark sectors, quantum
          foundations, and the origin of life. Adjust live equations, flip between unsolved roadblocks and solved
          breakthroughs, and explore what civilizational capabilities unlock once humanity cracks them.
        </p>

        {/* Domain Filter Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {FRONTIER_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`px-3 py-1.5 rounded-full font-mono text-[11px] font-bold border cursor-pointer transition-colors ${
                category === c.id
                  ? 'bg-[#FDE047] text-slate-950 border-amber-300'
                  : 'bg-white/5 text-text-secondary border-white/10 hover:text-white'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </section>

      <Eli5Card
        betContextId="unsolved-frontiers"
        title={`Unsolved Mystery (${activeMeta.badge}): ${activeMeta.label}`}
        analogy={activeMeta.mystery}
        keyPoints={[
          `CERN & Global Connection: ${activeMeta.cernLink}`,
          `Future Breakthrough Impact: ${activeMeta.breakthroughFuture}`,
        ]}
      />

      {/* Problem Selector Tabs */}
      <div ref={topWorkbenchRef} className="flex flex-wrap gap-2">
        {filteredProblems.map((p) => {
          const active = problem === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setProblem(p.id)}
              className={`px-3 py-2 rounded-lg font-mono text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                active
                  ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-[0_6px_16px_rgba(34,211,238,0.2)]'
                  : 'bg-canvas-surface text-text-secondary border-white/10 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{p.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls & Live Breakthrough Button */}
        <div className="xl:col-span-4 p-5 bg-canvas-surface border border-white/10 rounded-xl space-y-4 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
            <span className="font-bold text-[#FDE047] uppercase">{activeMeta.era}</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={resetBaseline}
                title="Reset to Present Unsolved Roadblock"
                className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-bold text-[10px] uppercase flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Roadblock</span>
              </button>
              <button
                type="button"
                onClick={simulateBreakthrough}
                className="px-2.5 py-1 rounded bg-[#FDE047] hover:bg-amber-300 text-black font-black text-[10px] uppercase flex items-center gap-1 cursor-pointer"
              >
                <Lightbulb className="w-3 h-3" />
                <span>Simulate Breakthrough</span>
              </button>
            </div>
          </div>

          {problem === 'quantum-gravity' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Probe Energy (log₁₀ GeV)</span><strong className="text-cyan-300">10^{probeEnergyLog10Gev.toFixed(1)} GeV</strong></div>
                <input type="range" min={2} max={19.5} step={0.25} value={probeEnergyLog10Gev} onChange={(e) => setProbeEnergyLog10Gev(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
              </label>
              <div className="grid grid-cols-4 gap-1">
                {([0, 2, 4, 6] as const).map((n) => (
                  <button key={n} type="button" onClick={() => setExtraDimsN(n)} className={`py-1.5 rounded border cursor-pointer font-bold ${extraDimsN === n ? 'bg-cyan-400 text-slate-950 border-cyan-300' : 'bg-white/5 text-text-secondary border-white/10'}`}>
                    n={n}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setUnifiedBreakthrough((u) => !u)} className={`w-full py-2 rounded-lg border font-bold cursor-pointer ${unifiedBreakthrough ? 'bg-emerald-400 text-black border-emerald-300' : 'bg-white/5 text-white border-white/15'}`}>
                {unifiedBreakthrough ? 'Unified Quantum Gravity: ON' : 'Hypothetical QG Theory: OFF'}
              </button>
              <p className="text-[11px] font-sans text-text-secondary">{qgRes.breakthroughImpact}</p>
            </>
          )}

          {problem === 'dark-cosmos' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Dark Matter Halo</span><strong className="text-purple-400">{haloStrength.toFixed(1)}×</strong></div>
                <input type="range" min={0} max={2.0} step={0.1} value={haloStrength} onChange={(e) => setHaloStrength(Number(e.target.value))} className="w-full cursor-pointer accent-purple-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Dark Energy EoS (w)</span><strong className="text-cyan-300">{darkEnergyW.toFixed(2)}</strong></div>
                <input type="range" min={-1.35} max={-0.6} step={0.02} value={darkEnergyW} onChange={(e) => setDarkEnergyW(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
              </label>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
                <div>Outer Visible / Obs: <strong className="text-cyan-300">{Math.round(dmRes.outerVisibleKmS)} → {Math.round(dmRes.outerTotalKmS)} km/s</strong></div>
                <div>Cosmic Fate: <strong className="text-emerald-400">{dmRes.cosmicFate}</strong></div>
              </div>
            </>
          )}

          {problem === 'baryogenesis' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>BSM CP Violation Boost</span><strong className="text-[#FDE047]">10^{cpBoostLog10.toFixed(1)}×</strong></div>
                <input type="range" min={0} max={10.5} step={0.2} value={cpBoostLog10} onChange={(e) => setCpBoostLog10(Number(e.target.value))} className="w-full cursor-pointer accent-[#FDE047]" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>EW Phase Transition (v_c/T_c)</span><strong className="text-cyan-300">{ewptStrength.toFixed(1)}</strong></div>
                <input type="range" min={0.2} max={1.8} step={0.1} value={ewptStrength} onChange={(e) => setEwptStrength(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
              </label>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
                <div>Ratio η_B: <strong className="text-[#FDE047]">{baryoRes.etaB.toExponential(2)}</strong></div>
                <div>Status: <strong className="text-emerald-400">{baryoRes.status}</strong></div>
              </div>
            </>
          )}

          {problem === 'info-paradox' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Evaporation Fraction</span><strong className="text-cyan-300">{(evapFrac * 100).toFixed(0)}%</strong></div>
                <input type="range" min={0} max={1} step={0.02} value={evapFrac} onChange={(e) => setEvapFrac(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" onClick={() => setUnitaryPageCurve(false)} className={`py-2 rounded-lg border font-bold cursor-pointer ${!unitaryPageCurve ? 'bg-rose-500 text-white border-rose-400' : 'bg-white/5 text-text-secondary border-white/10'}`}>
                  Naive Hawking (Lost)
                </button>
                <button type="button" onClick={() => setUnitaryPageCurve(true)} className={`py-2 rounded-lg border font-bold cursor-pointer ${unitaryPageCurve ? 'bg-emerald-400 text-slate-950 border-emerald-300' : 'bg-white/5 text-text-secondary border-white/10'}`}>
                  Page Islands (Saved)
                </button>
              </div>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
                <div>Info Recovered: <strong className="text-emerald-400">{infoRes.informationRecoveredPct}%</strong></div>
                <div>Active Entropy: <strong className="text-cyan-300">{infoRes.activeRadiationEntropy.toFixed(2)}</strong></div>
              </div>
            </>
          )}

          {problem === 'qcd-mass-gap' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Quark Separation (r)</span><strong className="text-[#FDE047]">{quarkSepFm.toFixed(2)} fm</strong></div>
                <input type="range" min={0.15} max={2.1} step={0.05} value={quarkSepFm} onChange={(e) => setQuarkSepFm(Number(e.target.value))} className="w-full cursor-pointer accent-[#FDE047]" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Vacuum Temp (T)</span><strong className="text-rose-400">{qcdTempMev} MeV</strong></div>
                <input type="range" min={20} max={230} step={5} value={qcdTempMev} onChange={(e) => setQcdTempMev(Number(e.target.value))} className="w-full cursor-pointer accent-rose-400" />
              </label>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
                <div>Cornell V(r): <strong className="text-[#FDE047]">{qcdRes.cornellPotentialGev.toFixed(2)} GeV</strong></div>
                <div>Regime: <strong className="text-emerald-400">{qcdRes.qgpDeconfined ? 'DECONFINED QGP' : qcdRes.stringBroken ? 'MESON STRING SNAP' : 'CONFINED'}</strong></div>
              </div>
            </>
          )}

          {problem === 'room-temp-sc-fusion' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Superconductor T_c</span><strong className="text-emerald-400">{scTcK} K</strong></div>
                <input type="range" min={9} max={310} step={1} value={scTcK} onChange={(e) => setScTcK(Number(e.target.value))} className="w-full cursor-pointer accent-emerald-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Tokamak / Dipole Field (B)</span><strong className="text-cyan-300">{scFieldT.toFixed(1)} T</strong></div>
                <input type="range" min={5} max={25} step={0.5} value={scFieldT} onChange={(e) => setScFieldT(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>D-T Plasma Temp</span><strong className="text-[#FDE047]">{scPlasmaKev} keV</strong></div>
                <input type="range" min={5} max={30} step={0.5} value={scPlasmaKev} onChange={(e) => setScPlasmaKev(Number(e.target.value))} className="w-full cursor-pointer accent-[#FDE047]" />
              </label>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
                <div>Power Boost (B⁴): <strong className="text-emerald-400">{scRes.fusionPowerBoostVsIter.toFixed(1)}× ITER</strong></div>
                <div>Cryo Saved: <strong className="text-[#FDE047]">{scRes.cryoPowerSavedMw.toFixed(0)} MW</strong></div>
              </div>
            </>
          )}

          {(problem === 'strong-cp-axion' ||
            problem === 'measurement-collapse' ||
            problem === 'hierarchy-naturalness' ||
            problem === 'riemann-primes' ||
            problem === 'navier-stokes-turbulence' ||
            problem === 'abiogenesis-rna') && (
            <FrontierExtendedControls
              problem={problem}
              thetaQcdLog10={thetaQcdLog10} setThetaQcdLog10={setThetaQcdLog10}
              pqScaleLog10Gev={pqScaleLog10Gev} setPqScaleLog10Gev={setPqScaleLog10Gev}
              axionFieldT={axionFieldT} setAxionFieldT={setAxionFieldT} axionRes={axionRes}
              envCouplingLog10={envCouplingLog10} setEnvCouplingLog10={setEnvCouplingLog10}
              slitSeparationNm={slitSeparationNm} setSlitSeparationNm={setSlitSeparationNm}
              massLog10Amu={massLog10Amu} setMassLog10Amu={setMassLog10Amu}
              objectiveCollapseEnabled={objectiveCollapseEnabled} setObjectiveCollapseEnabled={setObjectiveCollapseEnabled} measRes={measRes}
              topMassGev={topMassGev} setTopMassGev={setTopMassGev}
              higgsMassGev={higgsMassGev} setHiggsMassGev={setHiggsMassGev}
              susyScaleTev={susyScaleTev} setSusyScaleTev={setSusyScaleTev} vacRes={vacRes}
              riemannMaxX={riemannMaxX} setRiemannMaxX={setRiemannMaxX}
              riemannZeros={riemannZeros} setRiemannZeros={setRiemannZeros}
              riemannOffLine={riemannOffLine} setRiemannOffLine={setRiemannOffLine} riemannRes={riemannRes}
              reynoldsLog10={reynoldsLog10} setReynoldsLog10={setReynoldsLog10}
              vortexStretch={vortexStretch} setVortexStretch={setVortexStretch}
              viscosityRegularized={viscosityRegularized} setViscosityRegularized={setViscosityRegularized} nsRes={nsRes}
              genomeLen={genomeLen} setGenomeLen={setGenomeLen}
              copyFidelityPct={copyFidelityPct} setCopyFidelityPct={setCopyFidelityPct}
              catalystBoost={catalystBoost} setCatalystBoost={setCatalystBoost} abioRes={abioRes}
            />
          )}

          <div className="p-3 bg-slate-950/90 border border-white/5 rounded-lg overflow-x-auto">
            <MathFormula tex={activeMeta.tex} displayMode />
          </div>
        </div>

        {/* Right 2D Hero Canvas */}
        <div className="xl:col-span-8 p-4 bg-canvas-surface border border-white/10 rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.45)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <h2 className="text-sm font-display font-bold text-white">{activeMeta.label}</h2>
              <p className="text-[11px] font-mono text-text-muted">{activeMeta.breakthroughFuture}</p>
            </div>
            <div className="flex items-center rounded-lg overflow-hidden border border-white/15 bg-slate-950">
              {(
                [
                  { id: 'telemetry', label: 'Telemetry CAD' },
                  { id: 'blueprint', label: 'Blueprint' },
                  { id: 'monochrome', label: 'Scope Mono' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStyleMode(st.id)}
                  className={`px-2 py-1 text-[10px] font-mono font-bold cursor-pointer ${
                    styleMode === st.id ? 'bg-[#FDE047] text-slate-950' : 'text-text-secondary hover:text-white'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className="relative rounded-lg overflow-hidden"
            style={{
              filter:
                styleMode === 'blueprint'
                  ? 'saturate(1.2) contrast(1.12) hue-rotate(-10deg)'
                  : styleMode === 'monochrome'
                  ? 'grayscale(0.92) contrast(1.22)'
                  : 'none',
            }}
          >
            <canvas ref={canvasRef} className="w-full h-[440px] rounded-lg border border-white/10 bg-[#040814] block" />
          </div>

          {/* What Unlocks If Solved? 3-Card Breakthrough Breakdown */}
          {pinnedA && pinnedA.problemId === problem && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 rounded-lg bg-cyan-500/10 border border-cyan-400/35 font-mono text-xs">
              <div>
                <div className="text-[10px] font-black text-amber-300 uppercase">PINNED BASELINE (A)</div>
                <div className="text-white mt-0.5">{pinnedA.headline}</div>
              </div>
              <div>
                <div className="text-[10px] font-black text-emerald-300 uppercase">ACTIVE LIVE STATE (B)</div>
                <div className="text-white mt-0.5">{currentHeadline}</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-400/25 space-y-1">
              <div className="text-[10px] font-mono font-black uppercase text-rose-300">1 · Today&apos;s Open Wall</div>
              <p className="text-xs font-sans text-text-secondary leading-relaxed">{activeMeta.openWall}</p>
            </div>
            <div className="p-3 rounded-lg bg-amber-400/10 border border-amber-300/25 space-y-1">
              <div className="text-[10px] font-mono font-black uppercase text-[#FDE047]">2 · Breakthrough Key</div>
              <p className="text-xs font-sans text-text-secondary leading-relaxed">{activeMeta.breakthroughDiscovery}</p>
            </div>
            <div className="p-3 rounded-lg bg-emerald-400/10 border border-emerald-300/25 space-y-1">
              <div className="text-[10px] font-mono font-black uppercase text-emerald-300">3 · Future Tech Unlocked</div>
              <p className="text-xs font-sans text-text-secondary leading-relaxed">{activeMeta.downstreamTech}</p>
            </div>
          </div>
        </div>
      </div>

      {/* All 12 Unsolved Frontiers Grand Index */}
      <section className="space-y-3 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-display font-black text-white">
            All 12 Unsolved Science Mysteries — Quick Launcher
          </h2>
          <span className="text-xs font-mono text-text-muted">Click any card to load its interactive simulator</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {FRONTIER_PROBLEMS.map((item) => {
            const active = item.id === problem;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectProblemAndFocus(item.id)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                  active
                    ? 'bg-cyan-500/15 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.18)]'
                    : 'bg-canvas-surface border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono font-bold text-[#FDE047]">
                    {item.badge}
                  </span>
                  <span className="text-[10px] font-mono text-text-muted">{item.era}</span>
                </div>
                <div className="text-sm font-display font-bold text-white leading-snug">{item.label}</div>
                <p className="text-[11px] font-sans text-text-secondary line-clamp-2">{item.downstreamTech}</p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
