'use client';

import React from 'react';
import type {
  AbiogenesisResult,
  HierarchyVacuumResult,
  NavierStokesResult,
  QuantumMeasurementResult,
  RiemannPrimesResult,
  StrongCpAxionResult,
  UnsolvedProblemId,
} from '@cern-x/sim-core';

interface ExtendedControlsProps {
  problem: UnsolvedProblemId;
  // 7. Strong CP & Axion
  thetaQcdLog10: number;
  setThetaQcdLog10: (v: number) => void;
  pqScaleLog10Gev: number;
  setPqScaleLog10Gev: (v: number) => void;
  axionFieldT: number;
  setAxionFieldT: (v: number) => void;
  axionRes: StrongCpAxionResult;
  // 8. Quantum Measurement
  envCouplingLog10: number;
  setEnvCouplingLog10: (v: number) => void;
  slitSeparationNm: number;
  setSlitSeparationNm: (v: number) => void;
  massLog10Amu: number;
  setMassLog10Amu: (v: number) => void;
  objectiveCollapseEnabled: boolean;
  setObjectiveCollapseEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  measRes: QuantumMeasurementResult;
  // 9. Hierarchy & Vacuum
  topMassGev: number;
  setTopMassGev: (v: number) => void;
  higgsMassGev: number;
  setHiggsMassGev: (v: number) => void;
  susyScaleTev: number;
  setSusyScaleTev: (v: number) => void;
  vacRes: HierarchyVacuumResult;
  // 10. Riemann Primes
  riemannMaxX: number;
  setRiemannMaxX: (v: number) => void;
  riemannZeros: number;
  setRiemannZeros: (v: number) => void;
  riemannOffLine: number;
  setRiemannOffLine: (v: number) => void;
  riemannRes: RiemannPrimesResult;
  // 11. Navier-Stokes
  reynoldsLog10: number;
  setReynoldsLog10: (v: number) => void;
  vortexStretch: number;
  setVortexStretch: (v: number) => void;
  viscosityRegularized: boolean;
  setViscosityRegularized: (v: boolean) => void;
  nsRes: NavierStokesResult;
  // 12. Abiogenesis
  genomeLen: number;
  setGenomeLen: (v: number) => void;
  copyFidelityPct: number;
  setCopyFidelityPct: (v: number) => void;
  catalystBoost: number;
  setCatalystBoost: (v: number) => void;
  abioRes: AbiogenesisResult;
}

export function FrontierExtendedControls(p: ExtendedControlsProps) {
  if (p.problem === 'strong-cp-axion') {
    return (
      <>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>QCD θ Angle (log₁₀)</span><strong className="text-emerald-400">10^{p.thetaQcdLog10.toFixed(1)}</strong></div>
          <input type="range" min={-12} max={0} step={0.5} value={p.thetaQcdLog10} onChange={(e) => p.setThetaQcdLog10(Number(e.target.value))} className="w-full cursor-pointer accent-emerald-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Peccei–Quinn Scale f_a</span><strong className="text-purple-400">10^{p.pqScaleLog10Gev.toFixed(1)} GeV</strong></div>
          <input type="range" min={9} max={13} step={0.2} value={p.pqScaleLog10Gev} onChange={(e) => p.setPqScaleLog10Gev(Number(e.target.value))} className="w-full cursor-pointer accent-purple-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Haloscope B-Field</span><strong className="text-cyan-300">{p.axionFieldT.toFixed(1)} T</strong></div>
          <input type="range" min={2} max={20} step={0.5} value={p.axionFieldT} onChange={(e) => p.setAxionFieldT(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
        </label>
        <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
          <div>|d_n|: <strong className={p.axionRes.edmWithinLimit ? 'text-emerald-400' : 'text-rose-400'}>{p.axionRes.neutronEdmECm.toExponential(2)} e·cm</strong></div>
          <div>Axion Mass / Freq: <strong className="text-[#FDE047]">{p.axionRes.axionMassUev.toFixed(1)} μeV · {p.axionRes.haloscopeFreqGhz.toFixed(2)} GHz</strong></div>
        </div>
      </>
    );
  }

  if (p.problem === 'measurement-collapse') {
    return (
      <>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Env Coupling (log₁₀)</span><strong className="text-cyan-300">10^{p.envCouplingLog10.toFixed(1)}</strong></div>
          <input type="range" min={-2} max={5} step={0.25} value={p.envCouplingLog10} onChange={(e) => p.setEnvCouplingLog10(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Slit Separation Δx</span><strong className="text-[#FDE047]">{p.slitSeparationNm} nm</strong></div>
          <input type="range" min={20} max={800} step={20} value={p.slitSeparationNm} onChange={(e) => p.setSlitSeparationNm(Number(e.target.value))} className="w-full cursor-pointer accent-[#FDE047]" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Object Mass (log₁₀ amu)</span><strong className="text-purple-400">10^{p.massLog10Amu.toFixed(1)} amu</strong></div>
          <input type="range" min={1} max={12} step={0.5} value={p.massLog10Amu} onChange={(e) => p.setMassLog10Amu(Number(e.target.value))} className="w-full cursor-pointer accent-purple-400" />
        </label>
        <button type="button" onClick={() => p.setObjectiveCollapseEnabled((v) => !v)} className={`w-full py-2 rounded-lg border font-bold cursor-pointer ${p.objectiveCollapseEnabled ? 'bg-amber-400 text-black border-amber-300' : 'bg-white/5 text-white border-white/15'}`}>
          {p.objectiveCollapseEnabled ? 'GRW / Penrose Collapse: ON' : 'Pure Unitary Decoherence Only'}
        </button>
        <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
          <div>Fringe Visibility: <strong className="text-cyan-300">{(p.measRes.fringeVisibility * 100).toFixed(1)}%</strong></div>
          <div>Regime: <strong className="text-emerald-400">{p.measRes.regime}</strong></div>
        </div>
      </>
    );
  }

  if (p.problem === 'hierarchy-naturalness') {
    return (
      <>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Top Quark Mass m_t</span><strong className="text-rose-400">{p.topMassGev.toFixed(2)} GeV</strong></div>
          <input type="range" min={168} max={178} step={0.2} value={p.topMassGev} onChange={(e) => p.setTopMassGev(Number(e.target.value))} className="w-full cursor-pointer accent-rose-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Higgs Boson Mass m_H</span><strong className="text-cyan-300">{p.higgsMassGev.toFixed(2)} GeV</strong></div>
          <input type="range" min={118} max={134} step={0.25} value={p.higgsMassGev} onChange={(e) => p.setHiggsMassGev(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>New Physics Cutoff (TeV)</span><strong className="text-emerald-400">{p.susyScaleTev >= 45 ? 'Pure SM (10¹⁶)' : `${p.susyScaleTev.toFixed(1)} TeV`}</strong></div>
          <input type="range" min={1} max={50} step={1} value={p.susyScaleTev} onChange={(e) => p.setSusyScaleTev(Number(e.target.value))} className="w-full cursor-pointer accent-emerald-400" />
        </label>
        <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
          <div>Vacuum Verdict: <strong className="text-[#FDE047]">{p.vacRes.vacuumVerdict}</strong></div>
          <div>Quadratic Fine-Tuning: <strong className="text-cyan-300">1 part in 10^{p.vacRes.fineTuningDigits.toFixed(0)}</strong></div>
        </div>
      </>
    );
  }

  if (p.problem === 'riemann-primes') {
    return (
      <>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Upper Range (x_max)</span><strong className="text-cyan-300">{p.riemannMaxX}</strong></div>
          <input type="range" min={100} max={1200} step={50} value={p.riemannMaxX} onChange={(e) => p.setRiemannMaxX(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Zeta Zeros Included</span><strong className="text-[#FDE047]">{p.riemannZeros}</strong></div>
          <input type="range" min={1} max={20} step={1} value={p.riemannZeros} onChange={(e) => p.setRiemannZeros(Number(e.target.value))} className="w-full cursor-pointer accent-[#FDE047]" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Off-Line Perturb (σ − 0.5)</span><strong className="text-rose-400">+{p.riemannOffLine.toFixed(2)}</strong></div>
          <input type="range" min={0} max={0.35} step={0.05} value={p.riemannOffLine} onChange={(e) => p.setRiemannOffLine(Number(e.target.value))} className="w-full cursor-pointer accent-rose-400" />
        </label>
        <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
          <div>Peak Error Ratio: <strong className="text-emerald-400">{p.riemannRes.boundRatioVsRh.toFixed(2)}×</strong></div>
          <div>Status: <strong className="text-[#FDE047]">{p.riemannRes.status}</strong></div>
        </div>
      </>
    );
  }

  if (p.problem === 'navier-stokes-turbulence') {
    return (
      <>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Reynolds Number (log₁₀)</span><strong className="text-cyan-300">10^{p.reynoldsLog10.toFixed(1)}</strong></div>
          <input type="range" min={2} max={8} step={0.25} value={p.reynoldsLog10} onChange={(e) => p.setReynoldsLog10(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between"><span>Vortex Stretching Boost</span><strong className="text-[#FDE047]">{p.vortexStretch.toFixed(1)}×</strong></div>
          <input type="range" min={0.5} max={3.0} step={0.1} value={p.vortexStretch} onChange={(e) => p.setVortexStretch(Number(e.target.value))} className="w-full cursor-pointer accent-[#FDE047]" />
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          <button type="button" onClick={() => p.setViscosityRegularized(true)} className={`py-2 rounded-lg border font-bold cursor-pointer ${p.viscosityRegularized ? 'bg-cyan-400 text-slate-950 border-cyan-300' : 'bg-white/5 text-text-secondary border-white/10'}`}>
            Smooth Viscous
          </button>
          <button type="button" onClick={() => p.setViscosityRegularized(false)} className={`py-2 rounded-lg border font-bold cursor-pointer ${!p.viscosityRegularized ? 'bg-rose-500 text-white border-rose-400' : 'bg-white/5 text-text-secondary border-white/10'}`}>
            Inviscid Blowup?
          </button>
        </div>
        <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
          <div>Kolmogorov η/L: <strong className="text-cyan-300">{p.nsRes.kolmogorovScaleRatio.toExponential(1)}</strong></div>
          <div>Enstrophy Growth: <strong className="text-emerald-400">{p.nsRes.peakEnstrophyGrowth.toFixed(0)}×</strong></div>
        </div>
      </>
    );
  }

  // 12. abiogenesis-rna
  return (
    <>
      <label className="block space-y-1">
        <div className="flex justify-between"><span>Protocell Genome Length (L)</span><strong className="text-cyan-300">{p.genomeLen} nt</strong></div>
        <input type="range" min={20} max={300} step={5} value={p.genomeLen} onChange={(e) => p.setGenomeLen(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" />
      </label>
      <label className="block space-y-1">
        <div className="flex justify-between"><span>Copy Fidelity per Base (q)</span><strong className="text-emerald-400">{p.copyFidelityPct.toFixed(1)}%</strong></div>
        <input type="range" min={90} max={99.8} step={0.2} value={p.copyFidelityPct} onChange={(e) => p.setCopyFidelityPct(Number(e.target.value))} className="w-full cursor-pointer accent-emerald-400" />
      </label>
      <label className="block space-y-1">
        <div className="flex justify-between"><span>Ribozyme / Clay Catalyst</span><strong className="text-[#FDE047]">{p.catalystBoost.toFixed(1)}×</strong></div>
        <input type="range" min={1} max={12} step={0.5} value={p.catalystBoost} onChange={(e) => p.setCatalystBoost(Number(e.target.value))} className="w-full cursor-pointer accent-[#FDE047]" />
      </label>
      <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-1">
        <div>Eigen Limit L_max: <strong className="text-[#FDE047]">{Math.round(p.abioRes.errorThresholdMaxLength)} nt</strong></div>
        <div>Status: <strong className={p.abioRes.selfReplicationViable ? 'text-emerald-400' : 'text-rose-400'}>{p.abioRes.status}</strong></div>
      </div>
    </>
  );
}
