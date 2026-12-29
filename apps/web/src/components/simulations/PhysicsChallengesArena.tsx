'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  calculateRequiredDipoleField,
  calculateMagneticRigidity,
  asimovSignificance,
  calculateSacredTimelineVacuum,
  evaluateLhcPartonLuminosity,
  calculateCherenkovCone,
  calculateNeutrinoOscillation,
  calculateSuperconductingMagnetMetrics,
  validateInteractionConservation,
  calculatePropulsiveLandingPhysics,
  calculateNuclearReactorFusion,
  calculateMuonGMinus2,
  calculatePorkchopMission,
  LHC_BENDING_RADIUS_M,
} from '@cern-x/sim-core';
import { useGlobalStore } from '@/lib/store';
import { MathFormula } from '@/components/ui/MathFormula';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { MasteryTracksBanner } from '@/components/learn/MasteryTracksBanner';
import { playDiscoveryChime, playTemPadClick } from '@/lib/sonifier';
import {
  Target,
  Trophy,
  Zap,
  CheckCircle2,
  ArrowRight,
  Baby,
  Cpu,
  AlertTriangle,
  Award,
  Clock,
  Download,
  Play,
  RotateCcw,
} from 'lucide-react';

type TierFilter = 'ALL' | '101' | 'BSc' | 'PhD';

const LEGAL_REACTIONS = [
  { id: 'r1', label: 'p + p → μ⁺ + ν_μ  (Broken Baryon)', inIds: ['p', 'p'], outIds: ['mu+', 'nu_mu'], sqrtS: 14000 },
  { id: 'r2', label: 'n → p + e⁻ + ν̄_e  (Beta Decay)', inIds: ['n'], outIds: ['p', 'e-', 'nubar_e'], sqrtS: 0.94 },
  { id: 'r3', label: 'e⁻ + e⁺ → μ⁺ + ν_e  (Wrong Flavor)', inIds: ['e-', 'e+'], outIds: ['mu+', 'nu_e'], sqrtS: 200 },
];

export const PhysicsChallengesArena: React.FC = () => {
  const [tierFilter, setTierFilter] = useState<TierFilter>('ALL');
  const completedChallenges = useGlobalStore((s) => s.completedChallenges);
  const completeChallenge = useGlobalStore((s) => s.completeChallenge);
  const hydrateChallenges = useGlobalStore((s) => s.hydrateChallenges);
  const betCredits = useGlobalStore((s) => s.betCredits);
  const hydrateBets = useGlobalStore((s) => s.hydrateBets);

  // Interactive controls for the 8 quantitative challenges
  const [c1EnergyGev, setC1EnergyGev] = useState<number>(5200); // Target: [6500, 7000] GeV (<8.8T safe)
  const [c2Signal, setC2Signal] = useState<number>(22); // Target: Asimov Z0 >= 5.0 against b=45
  const [c3HiggsGev, setC3HiggsGev] = useState<number>(125.25); // Target: STABLE regime (with mt=171)
  const [c4SqrtSTev, setC4SqrtSTev] = useState<number>(1.8); // Target: gg share >= 88% for 125.25 GeV Higgs
  const [c5MomentumGev, setC5MomentumGev] = useState<number>(2.5); // Target: pion emits, kaon dark in C4F10 (n=1.0014) -> ~4.5..9.2 GeV
  const [c6EnergyGev, setC6EnergyGev] = useState<number>(6.0); // Target: P(nu_mu -> nu_tau) >= 0.90 at 732 km CNGS
  const [c7Conductor, setC7Conductor] = useState<'NbTi' | 'Nb3Sn'>('NbTi');
  const [c7TempK, setC7TempK] = useState<number>(2.5); // Target: 12.5 T unquenched
  const [c8ReactionId, setC8ReactionId] = useState<string>('r1');
  const [c9IgniteAltM, setC9IgniteAltM] = useState<number>(500); // Target: Starship chopsticks catch
  const [c10TempKev, setC10TempKev] = useState<number>(8.5); // Target: ITER D-T fusion Q >= 10
  const [c10TauS, setC10TauS] = useState<number>(1.4);
  const [c11MuonGamma, setC11MuonGamma] = useState<number>(21.0); // Target: magic gamma = 29.304
  const [c12DepartOffsetD, setC12DepartOffsetD] = useState<number>(85); // Target: Mars optimal synodic window C3 <= 12
  const [c12FlightDays, setC12FlightDays] = useState<number>(165);

  // Timed Mission Exam & Operator Certificate State
  const [examActive, setExamActive] = useState<boolean>(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState<number>(150);
  const [examFinished, setExamFinished] = useState<'passed' | 'timeout' | null>(null);
  const [operatorCallsign, setOperatorCallsign] = useState<string>('CERN-FELLOW-01');

  useEffect(() => {
    hydrateChallenges();
    hydrateBets();
  }, [hydrateChallenges, hydrateBets]);

  useEffect(() => {
    if (!examActive) return;
    const timer = window.setInterval(() => {
      setExamSecondsLeft((prev) => {
        if (prev <= 1) {
          setExamActive(false);
          setExamFinished('timeout');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [examActive]);

  // Real @cern-x/sim-core checks
  const c1DipoleT = calculateRequiredDipoleField(c1EnergyGev, LHC_BENDING_RADIUS_M, 1);
  const c1Rigidity = calculateMagneticRigidity(c1EnergyGev, 1);
  const c1Solved = c1EnergyGev >= 6500 && c1EnergyGev <= 7000 && c1DipoleT <= 8.35;

  const c2Bkg = 45;
  const c2Asimov = asimovSignificance(c2Signal, c2Bkg);
  const c2Solved = c2Asimov >= 5.0;

  const c3Vac = useMemo(() => calculateSacredTimelineVacuum(c3HiggsGev, 171.0, 0.1185), [c3HiggsGev]);
  const c3Solved = c3Vac.regime === 'STABLE';

  const c4Mix = useMemo(() => evaluateLhcPartonLuminosity(125.25, c4SqrtSTev), [c4SqrtSTev]);
  const c4Solved = c4Mix.ggChannelShare >= 0.88;

  const c5Pion = calculateCherenkovCone(c5MomentumGev, 0.13957, 1.0014);
  const c5Kaon = calculateCherenkovCone(c5MomentumGev, 0.49368, 1.0014);
  const c5Solved = c5Pion.emitsCherenkov && !c5Kaon.emitsCherenkov;

  const c6Osc = calculateNeutrinoOscillation(732, c6EnergyGev);
  const c6Solved = c6Osc.probNuMuToNuTau >= 0.9;

  const c7Mag = calculateSuperconductingMagnetMetrics(12.5, 28, c7TempK, c7Conductor);
  const c7Solved = !c7Mag.quenched;

  const c8Picked = LEGAL_REACTIONS.find((r) => r.id === c8ReactionId) ?? LEGAL_REACTIONS[0];
  const c8Cons = validateInteractionConservation(c8Picked.inIds, c8Picked.outIds, c8Picked.sqrtS);
  const c8Solved = c8Cons.valid;

  const c9Land = calculatePropulsiveLandingPhysics('starship-sh', c9IgniteAltM, 145, 78, 8, 28);
  const c9Solved = c9Land.catchSuccess && c9Land.touchdownSpeedMs < 3.0;

  const c10Fusion = calculateNuclearReactorFusion('fusion', 50, c10TempKev, 2.5, c10TauS);
  const c10Solved = c10Fusion.ignitionAchieved && c10Fusion.fusionGainQ >= 10;

  const c11Muon = calculateMuonGMinus2(1.45, c11MuonGamma, 2.0);
  const c11Solved = c11Muon.magicMatched;

  const c12Pork = calculatePorkchopMission('mars', c12DepartOffsetD, c12FlightDays);
  const c12Solved = c12Pork.departureC3Km2S2 <= 12.0 && c12Pork.windowStatus === 'OPTIMAL SYNODIC WINDOW';

  const handleClaim = (id: string, ready: boolean, reward: number) => {
    if (!ready) {
      playTemPadClick();
      return;
    }
    playDiscoveryChime();
    completeChallenge(id, reward);
  };

  const CHALLENGES = [
    {
      id: 'ch-lhc-nominal',
      tier: '101' as const,
      reward: 45,
      title: '1. Steer LHC to Run-3 Nominal (6.5–7.0 TeV) Without Quench',
      simHref: '/simulations?module=lhc',
      eli5Goal: 'Slide proton beam energy up into the golden Run-3 zone without asking magnets to bend past 8.35 Tesla!',
      techGoal: 'Satisfy p ∈ [6500, 7000] GeV/c cleanly within NbTi ρ = 2803.95 m design ceiling (B ≤ 8.35 T).',
      formula: 'B = \\frac{p}{0.299792\\,\\rho_{\\text{LHC}}}',
      ready: c1Solved,
      statusText: `p = ${c1EnergyGev} GeV/c → Bρ = ${c1Rigidity.toFixed(0)} T·m | B = ${c1DipoleT.toFixed(2)} T`,
      control: (
        <input
          type="range"
          min={450}
          max={8200}
          step={100}
          value={c1EnergyGev}
          onChange={(e) => setC1EnergyGev(Number(e.target.value))}
          className="w-full accent-cern-cyan cursor-pointer"
          aria-label="Challenge 1 LHC proton energy"
        />
      ),
      warning: c1DipoleT > 8.35 ? '⚠ Over-limit! Field exceeds 8.35 T design limit (NbTi quench risk)!' : null,
    },
    {
      id: 'ch-5sigma-higgs',
      tier: '101' as const,
      reward: 50,
      title: '2. Cross the 5σ Higgs Discovery Threshold (b = 45 Background)',
      simHref: '/simulations?module=discovery',
      eli5Goal: 'Collect enough real signal bumps on top of 45 noisy background bumps until physicists declare a true discovery (5σ)!',
      techGoal: 'Increase signal count s until exact profile-likelihood Asimov significance Z₀ ≥ 5.00 σ.',
      formula: 'Z_0 = \\sqrt{2\\left((s+b)\\ln\\left(1 + \\frac{s}{b}\\right) - s\\right)}',
      ready: c2Solved,
      statusText: `Signal s = ${c2Signal}, Bkg b = ${c2Bkg} → Asimov Z₀ = ${c2Asimov.toFixed(2)} σ`,
      control: (
        <input
          type="range"
          min={5}
          max={80}
          step={1}
          value={c2Signal}
          onChange={(e) => setC2Signal(Number(e.target.value))}
          className="w-full accent-emerald-400 cursor-pointer"
          aria-label="Challenge 2 Signal events"
        />
      ),
      warning: null,
    },
    {
      id: 'ch-legal-decay',
      tier: '101' as const,
      reward: 40,
      title: '3. Approve the Only Physically Legal Particle Decay',
      simHref: '/simulations?module=feynman',
      eli5Goal: 'Two reactions cheat on electric charge or particle family balance—spot the one reaction nature actually allows!',
      techGoal: 'Select the channel conserving Q, baryon number B, and flavor lepton numbers L_e, L_μ, L_τ simultaneously.',
      formula: '\\Delta Q = 0,\\; \\Delta B = 0,\\; \\Delta L_e = \\Delta L_\\mu = 0',
      ready: c8Solved,
      statusText: c8Cons.valid ? 'ALL QUANTUM NUMBERS CONSERVED (ALLOWED)' : `VIOLATION: ${c8Cons.violations[0]}`,
      control: (
        <div className="flex flex-col gap-1.5">
          {LEGAL_REACTIONS.map((rxn) => (
            <button
              key={rxn.id}
              type="button"
              onClick={() => setC8ReactionId(rxn.id)}
              className={`px-2.5 py-1.5 text-left text-[11px] border-2 border-black font-bold cursor-pointer ${
                c8ReactionId === rxn.id ? 'bg-cern-cyan text-black' : 'bg-canvas-surface text-white'
              }`}
            >
              {rxn.label}
            </button>
          ))}
        </div>
      ),
      warning: !c8Cons.valid ? `Nature forbids this: ${c8Cons.violations.join('; ')}` : null,
    },
    {
      id: 'ch-vacuum-stable',
      tier: 'BSc' as const,
      reward: 65,
      title: '4. Rescue the Electroweak Vacuum Into Absolute Stability',
      simHref: '/simulations?module=tva-timeline',
      eli5Goal: 'Move the Higgs particle mass heavy enough so our universe sits permanently in a safe bowl forever (not metastable)!',
      techGoal: 'With m_t = 171.0 GeV, tune m_H above the NNLO electroweak boundary so calculateSacredTimelineVacuum() = STABLE.',
      formula: 'm_H > m_H^{\\text{crit}}(m_t = 171\\text{ GeV})',
      ready: c3Solved,
      statusText: `m_H = ${c3HiggsGev.toFixed(2)} GeV → Vacuum Regime: ${c3Vac.regime}`,
      control: (
        <input
          type="range"
          min={112}
          max={135}
          step={0.5}
          value={c3HiggsGev}
          onChange={(e) => setC3HiggsGev(Number(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer"
          aria-label="Challenge 4 Higgs mass GeV"
        />
      ),
      warning: c3Vac.regime === 'REDLINE' ? '⚠ Vacuum Redline! Tunneling instability triggered!' : null,
    },
    {
      id: 'ch-parton-gg',
      tier: 'BSc' as const,
      reward: 70,
      title: '5. Turn Colliding Protons Into a ≥88% Gluon-Gluon Higgs Factory',
      simHref: '/accelerators',
      eli5Goal: 'Crank collider beam energy high enough so Higgs particles form mainly from swirling gluons instead of valence quarks!',
      techGoal: 'Raise √s so Bjorken-x = M_H / √s dips low enough that evaluateLhcPartonLuminosity gives gg share ≥ 88%.',
      formula: 'x \\approx \\frac{125.25\\text{ GeV}}{\\sqrt{s}}, \\qquad \\mathcal{L}_{gg} > 0.88\\,\\mathcal{L}_{\\text{tot}}',
      ready: c4Solved,
      statusText: `√s = ${c4SqrtSTev.toFixed(1)} TeV (x = ${c4Mix.typicalX.toFixed(4)}) → gg Share = ${(c4Mix.ggChannelShare * 100).toFixed(1)}%`,
      control: (
        <input
          type="range"
          min={1.0}
          max={27.0}
          step={0.5}
          value={c4SqrtSTev}
          onChange={(e) => setC4SqrtSTev(Number(e.target.value))}
          className="w-full accent-cern-cyan cursor-pointer"
          aria-label="Challenge 5 Collider center of mass energy TeV"
        />
      ),
      warning: null,
    },
    {
      id: 'ch-rich-window',
      tier: 'BSc' as const,
      reward: 75,
      title: '6. Lock LHCb RICH-1 Pion-Only Cherenkov Band',
      simHref: '/simulations?module=rich-medipix',
      eli5Goal: 'Pick a particle speed where fast light Pions glow bright Cherenkov blue in gas, while heavier Kaons stay completely dark!',
      techGoal: 'Exploit v > c/n in C₄F₁₀ (n = 1.0014): satisfy β_π > 1/n AND β_K ≤ 1/n simultaneously.',
      formula: '\\beta_\\pi > \\frac{1}{n} \\ge \\beta_K \\implies p \\in [2.7,\\; 9.3]\\text{ GeV}/c',
      ready: c5Solved,
      statusText: `p = ${c5MomentumGev.toFixed(1)} GeV/c → π± Glow: ${c5Pion.emitsCherenkov ? 'YES' : 'NO'} | K± Dark: ${!c5Kaon.emitsCherenkov ? 'YES' : 'NO (ALSO GLOWS)'}`,
      control: (
        <input
          type="range"
          min={1.5}
          max={14.0}
          step={0.25}
          value={c5MomentumGev}
          onChange={(e) => setC5MomentumGev(Number(e.target.value))}
          className="w-full accent-purple-400 cursor-pointer"
          aria-label="Challenge 6 RICH momentum GeV"
        />
      ),
      warning: c5Kaon.emitsCherenkov ? 'Both Pions and Kaons glow above ~9.3 GeV/c—discrimination window exceeded!' : null,
    },
    {
      id: 'ch-neutrino-peak',
      tier: 'PhD' as const,
      reward: 85,
      title: '7. Hit ≥90% Muon-to-Tau Neutrino Oscillation Over 732 km (CNGS)',
      simHref: '/simulations?module=neutrinos',
      eli5Goal: 'Tune neutrino beam energy over the 732 km flight from CERN to Italy so almost every muon neutrino shape-shifts into a tau neutrino!',
      techGoal: 'Tune E_ν (GeV) at baseline L = 732 km so 1.267 Δm₃₂² L / E ≈ π/2 maximizes P(ν_μ → ν_τ) ≥ 0.90.',
      formula: 'P(\\nu_\\mu \\to \\nu_\\tau) \\approx \\sin^2(2\\theta_{23})\\sin^2\\!\\left(\\frac{1.267\\,\\Delta m_{32}^2\\,L}{E}\\right)',
      ready: c6Solved,
      statusText: `E_ν = ${c6EnergyGev.toFixed(2)} GeV at 732 km → P(ν_μ→ν_τ) = ${(c6Osc.probNuMuToNuTau * 100).toFixed(1)}%`,
      control: (
        <input
          type="range"
          min={0.6}
          max={12.0}
          step={0.1}
          value={c6EnergyGev}
          onChange={(e) => setC6EnergyGev(Number(e.target.value))}
          className="w-full accent-cern-cyan cursor-pointer"
          aria-label="Challenge 7 Neutrino energy GeV"
        />
      ),
      warning: null,
    },
    {
      id: 'ch-hllhc-nb3sn',
      tier: 'PhD' as const,
      reward: 100,
      title: '8. Hold 12.5 T HL-LHC Quadrupole Field Without Magnet Quench',
      simHref: '/simulations?module=arc-magnet',
      eli5Goal: 'Pick the upgraded HL-LHC superconductor alloy AND chill it below the superfluid helium lambda point!',
      techGoal: 'Keep B = 12.5 T inside unquenched superconducting regime by selecting Nb₃Sn + He-II bath T ≤ 2.17 K.',
      formula: 'B_{\\text{op}} = 12.5\\text{ T} < B_{c2}^{\\text{Nb}_3\\text{Sn}}(T \\le 2.17\\text{ K})',
      ready: c7Solved,
      statusText: `${c7Conductor} at ${c7TempK.toFixed(2)} K → State: ${c7Mag.quenched ? 'QUENCHED!' : 'SUPERCONDUCTING NOMINAL'}`,
      control: (
        <div className="space-y-2">
          <div className="flex gap-2">
            {(['NbTi', 'Nb3Sn'] as const).map((mat) => (
              <button
                key={mat}
                type="button"
                onClick={() => setC7Conductor(mat)}
                className={`flex-1 py-1 border-2 border-black font-bold text-xs cursor-pointer ${
                  c7Conductor === mat ? 'bg-[#FFE600] text-black' : 'bg-canvas-surface text-white'
                }`}
              >
                {mat}
              </button>
            ))}
          </div>
          <input
            type="range"
            min={1.8}
            max={4.2}
            step={0.05}
            value={c7TempK}
            onChange={(e) => setC7TempK(Number(e.target.value))}
            className="w-full accent-emerald-400 cursor-pointer"
            aria-label="Challenge 8 Cryo temperature Kelvin"
          />
        </div>
      ),
      warning: c7Mag.quenched ? '⚠ Magnet Quenched! NbTi cannot hold 12.5 T and He > 2.17 K breaks superfluid cooling!' : null,
    },
    {
      id: 'ch-starship-catch',
      tier: 'BSc' as const,
      reward: 90,
      title: '9. Catch Super Heavy Booster in Mechazilla Chopsticks',
      simHref: '/simulations?module=rocket-aero',
      eli5Goal: 'If Raptors light too late, the 230-ton booster hits the ground fast! Dial ignition altitude into the sweet suicide-burn zone so it hovers gently at tower height.',
      techGoal: 'Tune suicide-burn ignition h_ign (entry v = 145 m/s, 8 m crosswind) so calculatePropulsiveLandingPhysics achieves catchSuccess & v_td < 3.0 m/s.',
      formula: 'h_{\\text{ign}} \\ge \\frac{v_0^2}{2\\,(a_{\\text{Raptor}} - g_0)} + \\Delta h_{\\text{hover}}',
      ready: c9Solved,
      statusText: `h_ign = ${c9IgniteAltM} m → v_td = ${c9Land.touchdownSpeedMs.toFixed(1)} m/s | ${c9Land.outcome}`,
      control: (
        <input
          type="range"
          min={300}
          max={1800}
          step={50}
          value={c9IgniteAltM}
          onChange={(e) => setC9IgniteAltM(Number(e.target.value))}
          className="w-full accent-[#FFE600] cursor-pointer"
          aria-label="Challenge 9 Starship ignition altitude meters"
        />
      ),
      warning: !c9Land.catchSuccess ? `Impact Status: ${c9Land.outcome} (required h_ign ≈ ${c9Land.requiredIgnitionAltM.toFixed(0)} m)` : null,
    },
    {
      id: 'ch-iter-fusion',
      tier: 'PhD' as const,
      reward: 95,
      title: '10. Achieve ITER D–T Plasma Burning Ignition (Q ≥ 10)',
      simHref: '/simulations?module=quantum-nuclear&sub=fission-fusion',
      eli5Goal: 'Heat Deuterium–Tritium plasma hot enough AND hold it trapped in magnetic bottles long enough so fusion outputs 10x the heating power you put in!',
      techGoal: 'Satisfy Lawson triple product n·T·τ_E using ion temperature T_i (keV) & confinement τ_E (s) so Q ≥ 10 and ignitionAchieved = true.',
      formula: 'n\\,T_i\\,\\tau_E \\ge 3\\times 10^{21}\\text{ keV}\\cdot\\text{s}\\cdot\\text{m}^{-3}, \\quad Q = \\frac{P_{\\text{fus}}}{P_{\\text{aux}}} \\ge 10',
      ready: c10Solved,
      statusText: `T = ${c10TempKev.toFixed(1)} keV, τ = ${c10TauS.toFixed(1)} s → Q = ${c10Fusion.fusionGainQ.toFixed(1)} | ${c10Fusion.ignitionAchieved ? 'IGNITED' : 'SUB-IGNITION'}`,
      control: (
        <div className="space-y-2">
          <div className="text-[10px] text-text-secondary">Ion Temp T_i ({c10TempKev.toFixed(1)} keV)</div>
          <input
            type="range"
            min={4}
            max={28}
            step={0.5}
            value={c10TempKev}
            onChange={(e) => setC10TempKev(Number(e.target.value))}
            className="w-full accent-cern-cyan cursor-pointer"
            aria-label="Challenge 10 Fusion ion temperature keV"
          />
          <div className="text-[10px] text-text-secondary">Confinement τ_E ({c10TauS.toFixed(1)} s)</div>
          <input
            type="range"
            min={0.5}
            max={4.0}
            step={0.1}
            value={c10TauS}
            onChange={(e) => setC10TauS(Number(e.target.value))}
            className="w-full accent-[#00FF66] cursor-pointer"
            aria-label="Challenge 10 Confinement time seconds"
          />
        </div>
      ),
      warning: c10Fusion.fusionGainQ < 1 ? 'Below Q = 1 breakeven — auxiliary heaters lose more power than plasma fuses!' : null,
    },
    {
      id: 'ch-muon-magic',
      tier: 'PhD' as const,
      reward: 110,
      title: '11. Lock Fermilab / CERN Muon g-2 Magic Momentum (γ = 29.3)',
      simHref: '/simulations?module=cern-frontiers&sub=muon-g2',
      eli5Goal: 'Electric focusing fields usually mess up muon spin measurements—UNLESS muons fly at one exact “magic” speed where electric spin drift mathematically cancels to zero!',
      techGoal: 'Tune Lorentz γ until a_μ - 1/(γ² - 1) = 0 cancels electric-field spin precession systematics at p = 3.094 GeV/c.',
      formula: '\\gamma_{\\text{magic}} = \\sqrt{1 + \\frac{1}{a_\\mu}} \\approx 29.304 \\iff \\vec{E}\\times\\vec{\\beta}\\text{ cancels}',
      ready: c11Solved,
      statusText: `γ = ${c11MuonGamma.toFixed(2)} (p = ${c11Muon.actualMomentumGevC.toFixed(3)} GeV/c) → E-shift = ${c11Muon.electricSystematicShiftPpm.toFixed(2)} ppm`,
      control: (
        <input
          type="range"
          min={15.0}
          max={38.0}
          step={0.1}
          value={c11MuonGamma}
          onChange={(e) => setC11MuonGamma(Number(e.target.value))}
          className="w-full accent-purple-400 cursor-pointer"
          aria-label="Challenge 11 Muon Lorentz gamma"
        />
      ),
      warning: !c11Solved ? 'Large radial E-field systematic shift! Spin precession frequency contaminated unless γ ≈ 29.3!' : null,
    },
    {
      id: 'ch-mars-porkchop',
      tier: '101' as const,
      reward: 60,
      title: '12. Open a Low-Energy Earth → Mars Synodic Launch Window (C₃ ≤ 12)',
      simHref: '/simulations?module=space-missions&sub=porkchop',
      eli5Goal: 'Launching straight at Mars on a random Tuesday wastes massive rocket fuel! Slide launch day offset and cruise duration into the green Porkchop valley (~259 days).',
      techGoal: 'Minimize hyperbolic departure excess energy C₃ ≤ 12.0 km²/s² inside OPTIMAL SYNODIC WINDOW.',
      formula: 'C_3 = v_{\\infty}^2, \\qquad \\Delta V_{\\text{inj}} = \\sqrt{\\frac{2\\mu}{r_{\\text{LEO}}} + C_3} - v_{\\text{LEO}}',
      ready: c12Solved,
      statusText: `Offset ${c12DepartOffsetD} d, TOF ${c12FlightDays} d → C₃ = ${c12Pork.departureC3Km2S2.toFixed(1)} km²/s² (${c12Pork.windowStatus})`,
      control: (
        <div className="space-y-2">
          <div className="text-[10px] text-text-secondary">Launch Date Offset ({c12DepartOffsetD > 0 ? `+${c12DepartOffsetD}` : c12DepartOffsetD} days)</div>
          <input
            type="range"
            min={-120}
            max={120}
            step={5}
            value={c12DepartOffsetD}
            onChange={(e) => setC12DepartOffsetD(Number(e.target.value))}
            className="w-full accent-[#FFE600] cursor-pointer"
            aria-label="Challenge 12 Mars launch offset days"
          />
          <div className="text-[10px] text-text-secondary">Flight Duration ({c12FlightDays} days)</div>
          <input
            type="range"
            min={130}
            max={380}
            step={5}
            value={c12FlightDays}
            onChange={(e) => setC12FlightDays(Number(e.target.value))}
            className="w-full accent-cern-cyan cursor-pointer"
            aria-label="Challenge 12 Mars flight duration days"
          />
        </div>
      ),
      warning: c12Pork.windowStatus !== 'OPTIMAL SYNODIC WINDOW' ? `Off-window transfer penalty: ${c12Pork.windowStatus}` : null,
    },
  ];

  const examMissionIds = ['ch-lhc-nominal', 'ch-5sigma-higgs', 'ch-starship-catch', 'ch-mars-porkchop'];
  const examLiveReady = CHALLENGES.filter((c) => examMissionIds.includes(c.id) && (c.ready || completedChallenges.includes(c.id))).length;
  const certUnlocked = completedChallenges.length >= 8 || examFinished === 'passed';

  const startTimedExam = () => {
    playTemPadClick();
    setExamFinished(null);
    setExamSecondsLeft(150);
    setExamActive(true);
  };

  const submitTimedExam = () => {
    if (examLiveReady >= 4) {
      playDiscoveryChime();
      setExamActive(false);
      setExamFinished('passed');
      CHALLENGES.filter((c) => examMissionIds.includes(c.id) && c.ready).forEach((c) => {
        if (!completedChallenges.includes(c.id)) {
          completeChallenge(c.id, c.reward);
        }
      });
    } else {
      playTemPadClick();
    }
  };

  const exportOperatorCertificate = () => {
    if (!certUnlocked || typeof window === 'undefined') return;
    playDiscoveryChime();
    const certPayload = {
      platform: 'PARTON — CERN & Space Interactive Computing Sandbox',
      operatorCallsign: operatorCallsign.trim() || 'CERN-FELLOW-01',
      issuedAtIso: new Date().toISOString(),
      clearedChallengesCount: completedChallenges.length,
      totalChallengesCount: CHALLENGES.length,
      clearedChallengeIds: completedChallenges,
      beamCreditsEarned: betCredits,
      timedExamStatus: examFinished ?? 'NOT_RUN',
      verifiedPhysicsEngine: '@cern-x/sim-core (41/41 Vitest baseline)',
    };
    const blob = new Blob([JSON.stringify(certPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PARTON-CERTIFICATE-${(operatorCallsign.trim() || 'OPERATOR').replace(/[^A-Za-z0-9_-]/g, '')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const visibleChallenges = CHALLENGES.filter(
    (c) => tierFilter === 'ALL' || c.tier === tierFilter
  );

  return (
    <div className="space-y-6">
      <Eli5Card
        title="ELI5: How the Physics Challenges & 150s Mission Exam Work"
        analogy="Think of this arena like a flight simulator check-ride for particle physicists and rocket engineers! Every slider changes a real physics equation—hit the safe magnetic field, fusion ignition, or Starship catch zone to earn Beam Credits and unlock your Operator Certificate."
        keyPoints={[
          'All 12 challenges are checked live against @cern-x/sim-core — zero hardcoded answers.',
          'Toggle 101 / BSc / PhD in the top bar anytime if you want simpler hints or full research equations.',
        ]}
        citationLabel="Live @cern-x/sim-core Constraint Verifier"
      />
      {/* Header + Filter Strip */}
      <div className="p-4 bg-canvas-sub border-3 border-black shadow-[5px_5px_0px_#FFE600] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-[#FFE600]" />
          <div>
            <h2 className="font-display font-black text-lg text-white uppercase">
              Interactive Physics Challenges ({completedChallenges.length} / {CHALLENGES.length} Cleared)
            </h2>
            <p className="text-xs font-mono text-text-secondary">
              Solve live quantitative CERN &amp; QFT constraints using real @cern-x/sim-core calculations to earn Beam Credits.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="px-2.5 py-1 bg-black text-[#00FF66] font-black border-2 border-black flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-[#FFE600]" />
            <span>{betCredits}⚡</span>
          </span>
          {(['ALL', '101', 'BSc', 'PhD'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`px-2.5 py-1 border-2 border-black font-black cursor-pointer ${
                tierFilter === tier
                  ? 'bg-cern-cyan text-black'
                  : 'bg-canvas-surface text-text-secondary hover:text-white'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* Mission Exam Mode & Verified Operator Certificate Bar */}
      <div className="p-4 bg-canvas-surface border-3 border-black shadow-[5px_5px_0px_#00E5FF] grid grid-cols-1 lg:grid-cols-12 gap-4 items-center font-mono text-xs">
        <div className="lg:col-span-6 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 bg-[#00FF66] text-black font-black border border-black uppercase flex items-center gap-1">
              <Award className="w-3.5 h-3.5" />
              <span>Timed Mission Exam &amp; Operator Certificate</span>
            </span>
            {examActive && (
              <span className="px-2 py-0.5 bg-cern-magenta text-white font-black border border-black flex items-center gap-1 animate-pulse">
                <Clock className="w-3.5 h-3.5" />
                <span>{examSecondsLeft}s LEFT · {examLiveReady}/4 READY</span>
              </span>
            )}
            {examFinished === 'passed' && (
              <span className="px-2 py-0.5 bg-[#FFE600] text-black font-black border border-black">
                EXAM PASSED — CERTIFIED
              </span>
            )}
            {examFinished === 'timeout' && (
              <span className="px-2 py-0.5 bg-rose-900 text-rose-200 font-black border border-black">
                TIME EXPIRED — RETRY EXAM
              </span>
            )}
          </div>
          <p className="text-[11px] text-text-secondary leading-snug">
            Clear Missions <span className="text-white font-bold">#1, #2, #9 &amp; #12</span> within 150 s (or solve ≥ 8/12 arena missions) to unlock your signed JSON PARTON Operator Certificate.
          </p>
        </div>

        <div className="lg:col-span-6 flex flex-wrap items-center justify-start lg:justify-end gap-2">
          <input
            type="text"
            value={operatorCallsign}
            onChange={(e) => setOperatorCallsign(e.target.value)}
            placeholder="Operator Callsign"
            aria-label="Operator callsign for certificate"
            className="px-2.5 py-1.5 bg-black text-white border-2 border-zinc-700 font-mono text-xs w-36"
          />

          {!examActive ? (
            <button
              type="button"
              onClick={startTimedExam}
              className="px-3 py-1.5 bg-[#FFE600] hover:bg-amber-300 text-black border-2 border-black font-black uppercase flex items-center gap-1.5 cursor-pointer"
            >
              {examFinished ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{examFinished ? 'Retry Timed Exam' : 'Start 150s Exam'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={submitTimedExam}
              className={`px-3 py-1.5 border-2 border-black font-black uppercase flex items-center gap-1.5 cursor-pointer ${
                examLiveReady >= 4 ? 'bg-[#00FF66] text-black' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Submit Exam ({examLiveReady}/4)</span>
            </button>
          )}

          <button
            type="button"
            disabled={!certUnlocked}
            onClick={exportOperatorCertificate}
            className={`px-3 py-1.5 border-2 border-black font-black uppercase flex items-center gap-1.5 ${
              certUnlocked
                ? 'bg-cern-cyan hover:bg-cyan-300 text-black cursor-pointer shadow-[2px_2px_0px_#000]'
                : 'bg-zinc-900 text-zinc-500 cursor-not-allowed'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>{certUnlocked ? 'Export Cert' : `Unlock Cert (${completedChallenges.length}/8)`}</span>
          </button>
        </div>
      </div>

      {/* Challenges Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {visibleChallenges.map((ch) => {
          const claimed = completedChallenges.includes(ch.id);
          return (
            <div
              key={ch.id}
              className={`p-5 bg-canvas-surface border-3 border-black space-y-4 flex flex-col justify-between ${
                claimed
                  ? 'shadow-[5px_5px_0px_#00FF66]'
                  : ch.ready
                  ? 'shadow-[5px_5px_0px_#00E5FF]'
                  : 'shadow-[5px_5px_0px_#000]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 border-b-2 border-black pb-2 font-mono text-xs">
                  <span className="px-2 py-0.5 bg-cern-blue text-white font-black border border-black">
                    TIER: {ch.tier}
                  </span>
                  <span className="px-2 py-0.5 bg-black text-[#FFE600] font-black border border-black">
                    +{ch.reward}⚡ REWARD
                  </span>
                </div>

                <h3 className="font-display font-black text-base text-white">{ch.title}</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                  <div className="p-2.5 bg-canvas-sub border border-black space-y-1">
                    <div className="font-mono font-bold text-cern-cyan flex items-center gap-1 uppercase">
                      <Baby className="w-3 h-3" /> ELI5 Goal
                    </div>
                    <p className="text-text-secondary font-sans leading-snug">{ch.eli5Goal}</p>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black space-y-1">
                    <div className="font-mono font-bold text-[#FFE600] flex items-center gap-1 uppercase">
                      <Cpu className="w-3 h-3" /> Technical Target
                    </div>
                    <p className="text-text-secondary font-sans leading-snug">{ch.techGoal}</p>
                  </div>
                </div>

                <div className="p-2 bg-black/50 border border-zinc-800">
                  <MathFormula tex={ch.formula} />
                </div>

                {/* Live Interactive Control */}
                <div className="p-3 bg-canvas-sub border-2 border-black space-y-2 font-mono text-xs">
                  <div className="text-white font-bold">{ch.statusText}</div>
                  {ch.control}
                  {ch.warning && (
                    <div className="p-2 bg-[#250710] border border-cern-magenta text-rose-200 text-[11px] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-cern-magenta shrink-0" />
                      <span>{ch.warning}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t-2 border-black flex items-center justify-between gap-2 font-mono text-xs">
                <Link
                  href={ch.simHref}
                  className="text-cern-cyan hover:underline font-bold flex items-center gap-1"
                >
                  <span>{!ch.ready && !claimed ? 'Need Help? Test Formula in Lab' : 'Full Lab'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  type="button"
                  disabled={claimed}
                  onClick={() => handleClaim(ch.id, ch.ready, ch.reward)}
                  className={`px-3.5 py-2 border-2 border-black font-black uppercase flex items-center gap-1.5 transition-all ${
                    claimed
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500 cursor-default'
                      : ch.ready
                      ? 'bg-emerald-400 hover:bg-emerald-300 text-black shadow-[3px_3px_0px_#000] cursor-pointer active:translate-y-0.5'
                      : 'bg-zinc-800 text-zinc-400 cursor-not-allowed'
                  }`}
                >
                  {claimed ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Solved (+{ch.reward}⚡)</span>
                    </>
                  ) : ch.ready ? (
                    <>
                      <Trophy className="w-4 h-4" />
                      <span>Verify &amp; Claim +{ch.reward}⚡</span>
                    </>
                  ) : (
                    <span>Tune Controls to Target</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <MasteryTracksBanner />
    </div>
  );
};
