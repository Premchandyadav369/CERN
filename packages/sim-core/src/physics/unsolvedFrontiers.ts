/**
 * Unsolved Science Problems & Future Breakthroughs Computational Kernel
 * Pure TypeScript analytical models for /frontiers and /simulations?module=unsolved-frontiers.
 */

export type UnsolvedProblemId =
  | 'quantum-gravity'
  | 'dark-cosmos'
  | 'baryogenesis'
  | 'info-paradox'
  | 'qcd-mass-gap'
  | 'room-temp-sc-fusion';

// =========================================================================
// 1. Quantum Gravity & Planck Scale Crossover
// =========================================================================
export interface QuantumGravityParams {
  probeEnergyLog10Gev: number; // 2 (100 GeV) .. 19.5 (3e19 GeV Planck!)
  extraDimsN: 0 | 2 | 4 | 6;
  unifiedBreakthrough: boolean;
}

export interface QuantumGravityResult {
  probeEnergyGev: number;
  deBroglieLengthM: number;
  schwarzschildRadiusM: number;
  effectivePlanckGev: number;
  gravityVsStrongLog10: number;
  foamDistortionPct: number;
  microBhCreated: boolean;
  breakthroughImpact: string;
}

const PLANCK_GEV = 1.22089e19;
const HBAR_C_GEV_M = 1.9732698e-16; // GeV·m
const PLANCK_LEN_M = 1.616255e-35;

export function calculateQuantumGravityProbe(params: QuantumGravityParams): QuantumGravityResult {
  const eGev = Math.pow(10, Math.max(1, Math.min(20, params.probeEnergyLog10Gev)));
  // With ADD extra dimensions (R ~ 10 um for n=2, sub-nm for n>=4), M_D lowers dramatically
  const effectivePlanckGev =
    params.extraDimsN === 0
      ? PLANCK_GEV
      : params.extraDimsN === 2
      ? 5e3 // 5 TeV toy-ADD lower bound illustrative scale
      : params.extraDimsN === 4
      ? 1.5e4
      : 3e4;

  const deBroglieLengthM = HBAR_C_GEV_M / eGev;
  // Schwarzschild radius grows linearly with E in 4D: r_s = 2 l_P * (E / M_Pl)
  const scaleRatio = eGev / effectivePlanckGev;
  const effLp = HBAR_C_GEV_M / effectivePlanckGev;
  const schwarzschildRadiusM = 2 * effLp * Math.pow(Math.max(1e-25, scaleRatio), 1 / (1 + params.extraDimsN));

  const microBhCreated = eGev >= effectivePlanckGev || schwarzschildRadiusM >= deBroglieLengthM;
  const foamDistortionPct = Math.min(100, Math.pow(Math.min(1.5, scaleRatio), 0.7) * 85);

  // Coupling gap closes monotonically as E approaches M_Pl*
  const gapRemaining = Math.max(0, 38 * (1 - Math.log10(Math.max(1, eGev)) / Math.log10(effectivePlanckGev)));
  const gravityVsStrongLog10 = params.unifiedBreakthrough ? 0 : -gapRemaining;

  const breakthroughImpact = params.unifiedBreakthrough
    ? 'Spacetime Curvature + Quantum Unitarity Unified → Micro-BH Evap & Warp Metric Control Constraints Unlocked'
    : microBhCreated
    ? 'Event Horizon Swallows Probe — Resolution Caps at Effective Planck Length!'
    : 'Quantum Mechanics & Smooth GR Still Decoupled by Orders of Magnitude';

  return {
    probeEnergyGev: eGev,
    deBroglieLengthM,
    schwarzschildRadiusM,
    effectivePlanckGev,
    gravityVsStrongLog10,
    foamDistortionPct,
    microBhCreated,
    breakthroughImpact,
  };
}

// =========================================================================
// 2. Dark Matter Galaxy Halo & Dark Energy Cosmic Fate
// =========================================================================
export interface DarkCosmosParams {
  visibleMass1e10Solar: number; // 2 .. 20
  haloStrength: number; // 0 (No DM!) .. 2.0
  darkEnergyW: number; // -1.35 (Big Rip) .. -1.0 (ΛCDM) .. -0.6 (Thawing)
}

export interface RotationCurvePoint {
  rKpc: number;
  vVisibleKmS: number;
  vTotalKmS: number;
}

export interface DarkCosmosResult {
  rotationCurve: RotationCurvePoint[];
  outerVisibleKmS: number;
  outerTotalKmS: number;
  flatnessRatio: number;
  scaleFactor30Gyr: number;
  cosmicFate: 'BIG RIP SINGULARITY' | 'ETERNAL ΛCDM EXPANSION' | 'THAWING QUINTESSENCE';
}

export function calculateDarkCosmos(params: DarkCosmosParams): DarkCosmosResult {
  const mVis = Math.max(1, params.visibleMass1e10Solar);
  const halo = Math.max(0, params.haloStrength);
  const w = params.darkEnergyW;

  const points: RotationCurvePoint[] = [];
  const rScale = 3.2; // kpc disk scale radius
  for (let r = 1; r <= 30; r += 2) {
    // Exponential disk approximation peaking around 2.2 * rScale then Keplerian ~ r^(-1/2)
    const u = r / rScale;
    const enclosedVis = 1 - Math.exp(-u) * (1 + u);
    const vVis2 = (4300 * mVis * enclosedVis) / r; // (km/s)^2 calibrated for Milky-Way scale ~220 km/s
    // Pseudo-isothermal / NFW flat halo contribution v_halo^2 -> flat plateau
    const rCore = 4.5;
    const vHalo2 = halo * 24000 * (1 - (rCore / r) * Math.atan(r / rCore));
    points.push({
      rKpc: r,
      vVisibleKmS: Math.sqrt(Math.max(1, vVis2)),
      vTotalKmS: Math.sqrt(Math.max(1, vVis2 + vHalo2)),
    });
  }

  const pOuter = points[points.length - 1];
  const pMid = points[Math.floor(points.length * 0.45)];
  const flatnessRatio = pOuter.vTotalKmS / Math.max(1, pMid.vTotalKmS);

  // Cosmic expansion factor a(t0 + 30 Gyr) / a(t0) under w equation of state
  const h0Gyr = 1 / 14.4; // ~0.0694 Gyr^-1
  const dtGyr = 30;
  let scaleFactor30Gyr = Math.exp(h0Gyr * dtGyr * 0.82);
  let cosmicFate: DarkCosmosResult['cosmicFate'] = 'ETERNAL ΛCDM EXPANSION';
  if (w < -1.03) {
    const ripFactor = 1 / Math.max(0.08, 1 - Math.abs(w + 1) * 2.2);
    scaleFactor30Gyr = scaleFactor30Gyr * Math.min(25, ripFactor);
    cosmicFate = 'BIG RIP SINGULARITY';
  } else if (w > -0.92) {
    scaleFactor30Gyr = scaleFactor30Gyr * Math.max(0.45, 1 - (w + 1) * 1.1);
    cosmicFate = 'THAWING QUINTESSENCE';
  }

  return {
    rotationCurve: points,
    outerVisibleKmS: pOuter.vVisibleKmS,
    outerTotalKmS: pOuter.vTotalKmS,
    flatnessRatio,
    scaleFactor30Gyr,
    cosmicFate,
  };
}

// =========================================================================
// 3. Matter-Antimatter Asymmetry (Sakharov Baryogenesis)
// =========================================================================
export interface BaryogenesisParams {
  cpBoostLog10: number; // 0 (1x SM -> too weak!) .. 10 (10^10x BSM match!)
  ewptStrength: number; // 0.2 (SM crossover) .. 1.8 (Strong 1st order v_c/T_c)
}

export interface BaryogenesisResult {
  etaB: number; // n_B / n_gamma (target observed: 6.1e-10)
  matterFractionSurvivingPct: number;
  status: 'ANNIHILATED (RADIATION ONLY)' | 'OBSERVED UNIVERSE MATCH!' | 'OVER-DENSE COLLAPSE RISK';
}

export function calculateBaryogenesis(params: BaryogenesisParams): BaryogenesisResult {
  // Standard Model CKM baseline gives ~1e-19; boosting CP violation + strong EWPT reaches 6.1e-10
  const smBase = 1.2e-19;
  const boost = Math.pow(10, Math.max(0, Math.min(11, params.cpBoostLog10)));
  const ptEfficiency = Math.min(1.8, Math.pow(Math.max(0.1, params.ewptStrength), 1.4));
  const etaB = smBase * boost * ptEfficiency;

  const target = 6.1e-10;
  let status: BaryogenesisResult['status'] = 'ANNIHILATED (RADIATION ONLY)';
  if (etaB >= 2e-10 && etaB <= 3e-9) status = 'OBSERVED UNIVERSE MATCH!';
  else if (etaB > 3e-9) status = 'OVER-DENSE COLLAPSE RISK';

  const matterFractionSurvivingPct = Math.min(100, (etaB / target) * 100);
  return { etaB, matterFractionSurvivingPct, status };
}

// =========================================================================
// 4. Black Hole Information Paradox (Hawking vs Page Curve)
// =========================================================================
export interface InfoParadoxParams {
  evapFrac: number; // 0.0 .. 1.0
  unitaryPageCurve: boolean;
}

export interface InfoParadoxResult {
  hawkingThermalEntropy: number; // monotonically rising 0 -> 1
  pageEntanglementEntropy: number; // rises to 0.5 then drops cleanly to 0!
  activeRadiationEntropy: number;
  informationRecoveredPct: number;
  curvePoints: { f: number; hawking: number; page: number }[];
  status: string;
}

export function calculateInfoParadox(params: InfoParadoxParams): InfoParadoxResult {
  const f = Math.max(0, Math.min(1, params.evapFrac));
  const hawkingAt = (u: number) => u;
  // Smooth Page curve peaking near Page fraction 0.55 due to thermal radiation degrees of freedom
  const pageAt = (u: number) => Math.max(0, 1 - Math.abs(2 * u - 1) ** 1.65) * 0.55;

  const curvePoints: { f: number; hawking: number; page: number }[] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    curvePoints.push({ f: u, hawking: hawkingAt(u), page: pageAt(u) });
  }

  const hawkingThermalEntropy = hawkingAt(f);
  const pageEntanglementEntropy = pageAt(f);
  const activeRadiationEntropy = params.unitaryPageCurve ? pageEntanglementEntropy : hawkingThermalEntropy;

  const informationRecoveredPct = !params.unitaryPageCurve
    ? 0
    : f <= 0.5
    ? Math.round(f * 30)
    : Math.min(100, Math.round(15 + ((f - 0.5) / 0.5) * 85));

  const status = !params.unitaryPageCurve
    ? 'INFO LOST AT EVAPORATION — VIOLATES QUANTUM UNITARITY'
    : f < 0.5
    ? 'PRE-PAGE TIME: QUANTUM ENTANGLEMENT GROWING'
    : 'POST-PAGE ISLANDS: INFORMATION ESCAPING VIA RADIATION!';

  return {
    hawkingThermalEntropy,
    pageEntanglementEntropy,
    activeRadiationEntropy,
    informationRecoveredPct,
    curvePoints,
    status,
  };
}

// =========================================================================
// 5. QCD Confinement & Yang-Mills Mass Gap (Cornell Flux Tube)
// =========================================================================
export interface QcdGapParams {
  quarkSeparationFm: number; // 0.1 .. 2.2 fm
  temperatureMev: number; // 20 .. 240 MeV
}

export interface QcdGapResult {
  stringTensionGevFm: number;
  cornellPotentialGev: number;
  stringBroken: boolean; // True when V(r) > ~1.1 GeV (pair-creates new q-qbar meson!)
  qgpDeconfined: boolean; // T > 155 MeV (Hagedorn / ALICE crossover)
  protonMassOriginPct: number; // % from gluon field energy (~99%!)
  status: string;
}

export function calculateQcdMassGap(params: QcdGapParams): QcdGapResult {
  const r = Math.max(0.08, Math.min(2.5, params.quarkSeparationFm));
  const temp = Math.max(10, params.temperatureMev);

  const qgpDeconfined = temp >= 155;
  // Cornell potential fades as T -> 155 MeV
  const thermalMelt = qgpDeconfined ? 0.08 : Math.max(0.15, 1 - Math.pow(temp / 160, 2));
  const stringTensionGevFm = 0.9 * thermalMelt;
  const alphaS = Math.min(0.85, 0.22 + 0.14 * r);
  const cornellPotentialGev = -(4 / 3) * alphaS * (0.1973 / r) + stringTensionGevFm * r;

  // String snaps around ~1.25 fm when flux tube energy creates a pion/hadron pair (~1.05 GeV threshold)
  const stringBroken = !qgpDeconfined && cornellPotentialGev >= 0.95;

  return {
    stringTensionGevFm,
    cornellPotentialGev,
    stringBroken,
    qgpDeconfined,
    protonMassOriginPct: 99.0,
    status: qgpDeconfined
      ? 'QUARK-GLUON PLASMA DECONFINED (T ≥ 155 MeV)'
      : stringBroken
      ? 'STRING SNAPPED! VACUUM SPAWNED NEW MESON PAIR'
      : 'COLOR FLUX TUBE STRETCHED (CONFINED)',
  };
}

// =========================================================================
// 6. Room-Temp Superconductivity & High-Field Fusion Breakthrough
// =========================================================================
export interface SupercondFusionParams {
  criticalTempK: number; // 9.2 K (NbTi) .. 77 K (REBCO) .. 295 K (Ambient!)
  magnetFieldT: number; // 5 .. 26 T
  plasmaTempKev: number; // 5 .. 30 keV
}

export interface SupercondFusionResult {
  ambientBreakthrough: boolean;
  fusionPowerBoostVsIter: number; // (B / 5.3)^4!
  tokamakVolumeShrinkFactor: number; // ~(B / 5.3)^3!
  cryoPowerSavedMw: number; // LHC/FCC helium cryo eliminated at >77 K / 295 K
  fusionGainQ: number;
  breakthroughTier: string;
}

export function calculateRoomTempSupercondFusion(params: SupercondFusionParams): SupercondFusionResult {
  const tc = Math.max(4, params.criticalTempK);
  const b = Math.max(2, params.magnetFieldT);
  const tPlasma = Math.max(2, params.plasmaTempKev);

  const ambientBreakthrough = tc >= 273;
  const bRatio = b / 5.3; // relative to ITER 5.3 T toroidal field
  const fusionPowerBoostVsIter = Math.pow(bRatio, 4);
  const tokamakVolumeShrinkFactor = Math.pow(bRatio, 3);

  // Saved cryogenic refrigeration power (~40 MW LHC-scale when no LHe/LN2 needed)
  const cryoPowerSavedMw = tc >= 273 ? 42.0 : tc >= 77 ? 31.0 : 0.0;

  // Reactivity peaks near ~14-20 keV for D-T
  const dtReactivity = Math.exp(-Math.pow((tPlasma - 16) / 9, 2));
  const fusionGainQ = Math.min(80, Math.max(0.2, 6.5 * Math.pow(bRatio, 2.2) * dtReactivity * (tc >= b * 2 ? 1.15 : 1.0)));

  let breakthroughTier = '4 K – 9 K Metallic Cryo (Present LHC Nb-Ti)';
  if (ambientBreakthrough) breakthroughTier = '295 K Ambient Room-Temp Superconductor (Grid & Compact Fusion Revolution!)';
  else if (tc >= 77) breakthroughTier = '77 K LN₂ High-Tc REBCO (ARC / SPARC / HL-LHC Compact Coils)';

  return {
    ambientBreakthrough,
    fusionPowerBoostVsIter,
    tokamakVolumeShrinkFactor,
    cryoPowerSavedMw,
    fusionGainQ,
    breakthroughTier,
  };
}
