'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  calculateBaryogenesis,
  calculateDarkCosmos,
  calculateInfoParadox,
  calculateQcdMassGap,
  calculateQuantumGravityProbe,
  calculateRoomTempSupercondFusion,
  UnsolvedProblemId,
} from '@cern-x/sim-core';
import { useGlobalStore } from '@/lib/store';
import { observeOffscreenVisibility, setupHiDpiCanvas } from '@/lib/cernVisuals';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { renderUnsolvedFrontierFrame } from './unsolvedFrontiersRenderer2D';
import {
  Atom,
  Flame,
  Orbit,
  Pause,
  Play,
  Radio,
  Sparkles,
  Zap,
  ArrowRight,
  Lightbulb,
} from 'lucide-react';

const PROBLEMS: {
  id: UnsolvedProblemId;
  label: string;
  era: string;
  icon: React.ReactNode;
  mystery: string;
  cernLink: string;
  breakthroughFuture: string;
  tex: string;
}[] = [
  {
    id: 'quantum-gravity',
    label: 'Quantum Gravity & Planck Scale',
    era: 'Open Since 1915',
    icon: <Orbit className="w-3.5 h-3.5" />,
    mystery: 'General Relativity describes smooth spacetime while QFT describes discrete fields. Above 10¹⁹ GeV (Planck scale), probing smaller distances forms black holes.',
    cernLink: 'LHC searches for extra dimensions (ADD/RS gravitons) & quantum BH signatures.',
    breakthroughFuture: 'Unlocking quantum gravity clarifies Big Bang initial conditions, spacetime entanglement, and ultimate limits of precision interferometry.',
    tex: '\\ell_P = \\sqrt{\\frac{\\hbar G}{c^3}} \\approx 1.62\\times 10^{-35}\\text{ m}, \\qquad \\lambda = \\frac{\\hbar c}{E}',
  },
  {
    id: 'dark-cosmos',
    label: 'Dark Matter & Dark Energy (95%)',
    era: 'Vera Rubin 1970 / 1998',
    icon: <Sparkles className="w-3.5 h-3.5" />,
    mystery: 'Visible stars cannot explain flat outer galaxy rotation curves (27% Dark Matter), and dark energy (68%) accelerates cosmic expansion 10¹²⁰× weaker than naive QFT estimates.',
    cernLink: 'ATLAS/CMS mono-jet searches + SHiP/FASER dark-sector & CAST/IAXO axion probes.',
    breakthroughFuture: 'Discovering dark-sector couplings opens sterile-sector astronomy and explains why vacuum energy is non-zero yet tiny.',
    tex: 'v_{\\text{tot}}(r) = \\sqrt{v_{\\text{vis}}^2(r) + v_{\\text{DM}}^2(r)}, \\qquad P = w\\,\\rho c^2',
  },
  {
    id: 'baryogenesis',
    label: 'Matter–Antimatter Asymmetry',
    era: 'Sakharov 1967',
    icon: <Radio className="w-3.5 h-3.5" />,
    mystery: 'Standard Model CP violation is ~10⁹× too weak to explain why 1 proton per ~1.6 billion photons survived Big Bang pair annihilation to form galaxies and us.',
    cernLink: 'LHCb flavor CP tests, ALPHA-g / BASE antimatter symmetry & Fermilab/CERN DUNE leptogenesis.',
    breakthroughFuture: 'Pinpointing BSM CP violation & first-order electroweak phase transitions solves the origin of cosmic matter.',
    tex: '\\eta_B = \\frac{n_B - n_{\\bar{B}}}{n_\\gamma} \\approx 6.1\\times 10^{-10}',
  },
  {
    id: 'info-paradox',
    label: 'Black Hole Information Paradox',
    era: 'Hawking 1975 / Page 1993',
    icon: <Atom className="w-3.5 h-3.5" />,
    mystery: 'Naive thermal Hawking evaporation destroys quantum phase memory, violating unitarity—unless non-perturbative Quantum Extremal Islands bend entropy back down along the Page Curve.',
    cernLink: 'Guides AdS/CFT quantum error-correction research & CERN QTI holographic circuits.',
    breakthroughFuture: 'Proves spacetime geometry itself emerges as a quantum error-correcting tensor network.',
    tex: 'S_{\\text{rad}}(t) = \\min\\!\\big(S_{\\text{Hawking}}(t),\\;S_{\\text{BH}}(t)\\big)',
  },
  {
    id: 'qcd-mass-gap',
    label: 'Yang–Mills Mass Gap & Confinement',
    era: '$1M Clay Millennium Problem',
    icon: <Flame className="w-3.5 h-3.5" />,
    mystery: 'Gluons have zero bare mass, yet ~99% of your body mass comes dynamically from strong gluon flux tubes that snap into mesons when stretched past ~1.25 fm.',
    cernLink: 'ALICE heavy-ion O–O & Pb–Pb QGP melting + LHCb tetraquark/pentaquark spectroscopy.',
    breakthroughFuture: 'An analytical proof + fault-tolerant lattice quantum simulators will compute nuclear & neutron-star physics from pure first principles.',
    tex: 'V_{\\text{Cornell}}(r) = -\\frac{4}{3}\\frac{\\alpha_s \\hbar c}{r} + \\sigma r, \\qquad \\sigma \\approx 0.90\\text{ GeV/fm}',
  },
  {
    id: 'room-temp-sc-fusion',
    label: 'Room-Temp Superconductors & Fusion',
    era: 'BCS 1957 → Present',
    icon: <Zap className="w-3.5 h-3.5" />,
    mystery: 'High-Tc superconductors lack a universal predictive ambient-pressure design law. Solving this unlocks 20+ T magnets and lossless grids without liquid helium.',
    cernLink: 'CERN TE-MSC Nb₃Sn & 20 T REBCO HTS dipole R&D directly feeds compact fusion tokamaks.',
    breakthroughFuture: 'Doubling tokamak B-fields multiplies fusion power density by B⁴ (~16×), shrinking net-gain reactors by >8× with zero cryo overhead.',
    tex: 'P_{\\text{fus}} \\propto \\beta^2 B^4, \\qquad V_{\\text{tokamak}} \\propto \\left(\\frac{1}{B}\\right)^3',
  },
];

export function UnsolvedFrontiersLab() {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [problem, setProblem] = useState<UnsolvedProblemId>('quantum-gravity');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [styleMode, setStyleMode] = useState<'kurzgesagt' | 'blueprint' | 'minimalist'>('kurzgesagt');

  // Interactive sliders across all 6 problems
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

  const qgRes = useMemo(
    () => calculateQuantumGravityProbe({ probeEnergyLog10Gev, extraDimsN, unifiedBreakthrough }),
    [probeEnergyLog10Gev, extraDimsN, unifiedBreakthrough]
  );
  const dmRes = useMemo(
    () => calculateDarkCosmos({ visibleMass1e10Solar: 6.0, haloStrength, darkEnergyW }),
    [haloStrength, darkEnergyW]
  );
  const baryoRes = useMemo(
    () => calculateBaryogenesis({ cpBoostLog10, ewptStrength }),
    [cpBoostLog10, ewptStrength]
  );
  const infoRes = useMemo(
    () => calculateInfoParadox({ evapFrac, unitaryPageCurve }),
    [evapFrac, unitaryPageCurve]
  );
  const qcdRes = useMemo(
    () => calculateQcdMassGap({ quarkSeparationFm: quarkSepFm, temperatureMev: qcdTempMev }),
    [quarkSepFm, qcdTempMev]
  );
  const scRes = useMemo(
    () => calculateRoomTempSupercondFusion({ criticalTempK: scTcK, magnetFieldT: scFieldT, plasmaTempKev: scPlasmaKev }),
    [scTcK, scFieldT, scPlasmaKev]
  );

  const simulateBreakthrough = () => {
    if (problem === 'quantum-gravity') {
      setProbeEnergyLog10Gev(19.2);
      setUnifiedBreakthrough(true);
    } else if (problem === 'dark-cosmos') {
      setHaloStrength(1.5);
      setDarkEnergyW(-1.0);
    } else if (problem === 'baryogenesis') {
      setCpBoostLog10(9.7);
      setEwptStrength(1.4);
    } else if (problem === 'info-paradox') {
      setUnitaryPageCurve(true);
      setEvapFrac(0.92);
    } else if (problem === 'qcd-mass-gap') {
      setQuarkSepFm(1.5);
      setQcdTempMev(45);
    } else {
      setScTcK(295);
      setScFieldT(22.0);
      setScPlasmaKev(16.0);
    }
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef<number>(0);
  const liveRef = useRef({
    problem,
    isPlaying,
    reduceMotion,
    probeEnergyLog10Gev,
    extraDimsN,
    unifiedBreakthrough,
    qgRes,
    haloStrength,
    darkEnergyW,
    dmRes,
    cpBoostLog10,
    ewptStrength,
    baryoRes,
    evapFrac,
    unitaryPageCurve,
    infoRes,
    quarkSepFm,
    qcdTempMev,
    qcdRes,
    scTcK,
    scFieldT,
    scRes,
  });
  liveRef.current = {
    problem,
    isPlaying,
    reduceMotion,
    probeEnergyLog10Gev,
    extraDimsN,
    unifiedBreakthrough,
    qgRes,
    haloStrength,
    darkEnergyW,
    dmRes,
    cpBoostLog10,
    ewptStrength,
    baryoRes,
    evapFrac,
    unitaryPageCurve,
    infoRes,
    quarkSepFm,
    qcdTempMev,
    qcdRes,
    scTcK,
    scFieldT,
    scRes,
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

  const activeMeta = PROBLEMS.find((p) => p.id === problem) ?? PROBLEMS[0];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-7">
      <section className="p-6 bg-canvas-sub border border-white/10 rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.45)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 bg-[#FDE047] text-black font-mono font-black text-[11px] rounded-md uppercase">
              UNSOLVED SCIENCE &amp; FUTURE BREAKTHROUGHS
            </span>
            <FidelityBadge type="ANALYTIC" />
          </div>
          <div className="flex items-center gap-2">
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
        <p className="text-sm text-text-secondary max-w-3xl leading-relaxed font-sans">
          Explore the six biggest open mysteries in modern physics — from the Planck scale and the $1M Yang–Mills Mass Gap
          to Dark Matter, Baryogenesis, the Black Hole Information Paradox, and Room-Temperature Superconductors — and simulate
          what physically transforms if humanity solves them.
        </p>
      </section>

      <Eli5Card
        title={`Unsolved Mystery: ${activeMeta.label}`}
        analogy={activeMeta.mystery}
        keyPoints={[
          `CERN & Global Connection: ${activeMeta.cernLink}`,
          `Future Breakthrough Impact: ${activeMeta.breakthroughFuture}`,
        ]}
      />

      {/* Problem Selector */}
      <div className="flex flex-wrap gap-2">
        {PROBLEMS.map((p) => {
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
              {p.icon}
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls & Live Breakthrough Button */}
        <div className="xl:col-span-4 p-5 bg-canvas-surface border border-white/10 rounded-xl space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-bold text-[#FDE047] uppercase">{activeMeta.era}</span>
            <button
              type="button"
              onClick={simulateBreakthrough}
              className="px-2.5 py-1 rounded bg-[#FDE047] hover:bg-amber-300 text-black font-black text-[10px] uppercase flex items-center gap-1 cursor-pointer"
            >
              <Lightbulb className="w-3 h-3" />
              <span>Simulate Breakthrough</span>
            </button>
          </div>

          {problem === 'quantum-gravity' && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between"><span>Probe Energy (log₁₀ GeV)</span><strong className="text-cyan-300">10^{probeEnergyLog10Gev.toFixed(1)} GeV</strong></div>
                <input type="range" min={2} max={19.5} step={0.25} value={probeEnergyLog10Gev} onChange={(e) => setProbeEnergyLog10Gev(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
              </label>
              <div className="space-y-1">
                <span className="text-text-muted block">Extra Spatial Dimensions (ADD)</span>
                <div className="grid grid-cols-4 gap-1">
                  {([0, 2, 4, 6] as const).map((n) => (
                    <button key={n} type="button" onClick={() => setExtraDimsN(n)} className={`py-1.5 rounded border cursor-pointer font-bold ${extraDimsN === n ? 'bg-cyan-400 text-slate-950 border-cyan-300' : 'bg-white/5 text-text-secondary border-white/10'}`}>
                      n={n}
                    </button>
                  ))}
                </div>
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
                <div>Outer Visible v: <strong className="text-amber-300">{Math.round(dmRes.outerVisibleKmS)} km/s</strong></div>
                <div>Outer Observed v: <strong className="text-cyan-300">{Math.round(dmRes.outerTotalKmS)} km/s</strong></div>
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
                <div>Cornell Potential: <strong className="text-[#FDE047]">{qcdRes.cornellPotentialGev.toFixed(2)} GeV</strong></div>
                <div>String Tension: <strong className="text-cyan-300">{qcdRes.stringTensionGevFm.toFixed(2)} GeV/fm</strong></div>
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
                <div>Volume Shrink: <strong className="text-cyan-300">{scRes.tokamakVolumeShrinkFactor.toFixed(1)}× smaller</strong></div>
                <div>Cryo Saved: <strong className="text-[#FDE047]">{scRes.cryoPowerSavedMw.toFixed(0)} MW</strong></div>
              </div>
            </>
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
              {(['kurzgesagt', 'blueprint', 'minimalist'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStyleMode(st)}
                  className={`px-2 py-1 text-[10px] font-mono font-bold capitalize cursor-pointer ${
                    styleMode === st ? 'bg-[#FDE047] text-slate-950' : 'text-text-secondary hover:text-white'
                  }`}
                >
                  {st}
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
                  : styleMode === 'minimalist'
                  ? 'grayscale(0.92) contrast(1.22)'
                  : 'none',
            }}
          >
            <canvas ref={canvasRef} className="w-full h-[440px] rounded-lg border border-white/10 bg-[#040814] block" />
          </div>
        </div>
      </div>
    </div>
  );
}
