/**
 * Marvel Pack 2 — Real-Physics Analogues:
 * Spider-Man Web Shooters, Dr. Strange Sling Ring, Silver Surfer, Cyclops Optic Blast,
 * Wolverine Adamantium, Scarlet Witch Hex, Quicksilver Mach Sprint, Captain Marvel Binary,
 * S.H.I.E.L.D. Helicarrier Lift, and Doc Ock Fusion Tentacles.
 */

const C_LIGHT = 299792458;
const G_ACCEL = 9.80665;
const SIGMA_SB = 5.670374419e-8;

export type McuPack2Id =
  | 'spider-web'
  | 'sling-ring'
  | 'silver-surfer'
  | 'cyclops-optic'
  | 'wolverine-adamantium'
  | 'scarlet-witch'
  | 'quicksilver-mach'
  | 'captain-marvel'
  | 'helicarrier'
  | 'doc-ock-fusion';

export interface SpiderWebResult {
  swingSpeedMs: number;
  tensionKn: number;
  stressGpa: number;
  safetyFactor: number;
  releaseRangeM: number;
  breaksSilk: boolean;
  regime: 'WEB SNAPS! (> 1.5 GPa)' | 'HIGH-G SWING ARC' | 'SAFE DRAGLINE SWING';
}
export function calculateSpiderWebSwing(webMm: number, swingLengthM: number, dropHeightM: number, massKg = 76): SpiderWebResult {
  const r = Math.max(0.5, Math.min(8, webMm)) / 2000;
  const L = Math.max(8, Math.min(60, swingLengthM));
  const h = Math.max(2, Math.min(L * 0.95, dropHeightM));
  const swingSpeedMs = Math.sqrt(2 * G_ACCEL * h);
  const tensionN = massKg * G_ACCEL + (massKg * swingSpeedMs * swingSpeedMs) / L;
  const tensionKn = tensionN / 1000;
  const area = Math.PI * r * r;
  const stressGpa = tensionN / area / 1e9;
  const safetyFactor = 1.5 / Math.max(1e-4, stressGpa); // Spider silk ~1.5 GPa tensile strength
  const releaseRangeM = (swingSpeedMs * swingSpeedMs * 0.86) / G_ACCEL; // ~30 deg upward release
  const breaksSilk = stressGpa > 1.5;
  return {
    swingSpeedMs,
    tensionKn,
    stressGpa,
    safetyFactor,
    releaseRangeM,
    breaksSilk,
    regime: breaksSilk ? 'WEB SNAPS! (> 1.5 GPa)' : stressGpa > 0.85 ? 'HIGH-G SWING ARC' : 'SAFE DRAGLINE SWING',
  };
}

export interface SlingRingResult {
  throatRadiusM: number;
  lensingAngleDeg: number;
  entropyOrderPct: number;
  recurrenceLog10Yr: number;
  portalEnergyTj: number;
  stable: boolean;
  regime: 'PORTAL LOCKED' | 'TIME-LOOP DRIFT' | 'APERTURE UNSTABLE';
}
export function calculateSlingRingPortal(radiusM: number, spinRadS: number, entropyRewindPct: number): SlingRingResult {
  const r = Math.max(0.5, Math.min(10, radiusM));
  const lensingAngleDeg = Math.min(180, 12 + (spinRadS / 20) * 68);
  const portalEnergyTj = 0.8 * r * r * (1 + spinRadS / 15);
  const entropyOrderPct = Math.max(0, Math.min(100, entropyRewindPct));
  // Pedagogical Poincare recurrence scale log10 years grows sharply with reversed degrees of freedom
  const recurrenceLog10Yr = 4 + (entropyOrderPct / 100) * 52;
  const stable = spinRadS >= 6 && r >= 1.2;
  return {
    throatRadiusM: r,
    lensingAngleDeg,
    entropyOrderPct,
    recurrenceLog10Yr,
    portalEnergyTj,
    stable,
    regime: !stable ? 'APERTURE UNSTABLE' : entropyOrderPct >= 50 ? 'TIME-LOOP DRIFT' : 'PORTAL LOCKED',
  };
}

export interface SilverSurferResult {
  beta: number;
  gamma: number;
  dopplerBlueshift: number;
  radiationPressurePa: number;
  sailForceKn: number;
  regime: 'ULTRARELATIVISTIC SURF!' | 'RELATIVISTIC CRUISE' | 'SOLAR SAIL ACCEL';
}
export function calculateSilverSurfer(betaPct: number, solarFluxWm2: number, boardAreaM2 = 2.4): SilverSurferResult {
  const beta = Math.max(0.05, Math.min(0.995, betaPct / 100));
  const gamma = 1 / Math.sqrt(1 - beta * beta);
  const dopplerBlueshift = Math.sqrt((1 + beta) / (1 - beta));
  const flux = Math.max(100, Math.min(5e7, solarFluxWm2));
  const radiationPressurePa = (2 * flux) / C_LIGHT; // Perfectly reflective cosmic board
  const sailForceKn = (radiationPressurePa * boardAreaM2) / 1000;
  return {
    beta,
    gamma,
    dopplerBlueshift,
    radiationPressurePa,
    sailForceKn,
    regime: beta >= 0.9 ? 'ULTRARELATIVISTIC SURF!' : beta >= 0.5 ? 'RELATIVISTIC CRUISE' : 'SOLAR SAIL ACCEL',
  };
}

export interface CyclopsOpticResult {
  beamPowerMw: number;
  divergenceMrad: number;
  spotDiameterCm: number;
  intensityWm2: number;
  photonRecoilN: number;
  regime: 'STEEL-CUTTING BEAM!' | 'CONCUSSIVE BLAST' | 'VISOR ATTENUATED';
}
export function calculateCyclopsOptic(powerMw: number, slitWidthMm: number, visorOpenPct: number, targetDistM = 20): CyclopsOpticResult {
  const open = Math.max(5, Math.min(100, visorOpenPct)) / 100;
  const beamPowerMw = Math.max(0.1, Math.min(80, powerMw)) * open;
  const lambdaM = 650e-9; // Ruby-quartz 650 nm
  const dM = (Math.max(0.5, Math.min(25, slitWidthMm)) / 1000) * open;
  const divergenceMrad = (lambdaM / dM) * 1000;
  const spotDiameterCm = Math.max(0.5, (dM + 2 * targetDistM * (lambdaM / dM)) * 100);
  const spotAreaM2 = Math.PI * Math.pow(spotDiameterCm / 200, 2);
  const intensityWm2 = (beamPowerMw * 1e6) / Math.max(1e-6, spotAreaM2);
  const photonRecoilN = (beamPowerMw * 1e6) / C_LIGHT;
  return {
    beamPowerMw,
    divergenceMrad,
    spotDiameterCm,
    intensityWm2,
    photonRecoilN,
    regime: beamPowerMw >= 25 ? 'STEEL-CUTTING BEAM!' : beamPowerMw >= 5 ? 'CONCUSSIVE BLAST' : 'VISOR ATTENUATED',
  };
}

export interface WolverineResult {
  stressMpa: number;
  stressIntensityK: number;
  fractureToughness: number;
  skeletonMassKg: number;
  sprintPenaltyPct: number;
  cracks: boolean;
  regime: 'INDESTRUCTIBLE LATTICE' | 'HIGH-TIP STRESS' | 'CRITICAL FRACTURE!';
}
export function calculateWolverineAdamantium(impactKn: number, tipRadiusUm: number, alloyLevelPct: number): WolverineResult {
  const forceN = Math.max(1, Math.min(400, impactKn)) * 1000;
  const tipM = Math.max(5, Math.min(500, tipRadiusUm)) * 1e-6;
  const crackLenM = 0.008;
  const stressMpa = forceN / (0.00025 * (1 + tipM * 200)) / 1e6;
  const stressIntensityK = (stressMpa * Math.sqrt(Math.PI * crackLenM)) * (1 + 2 / Math.sqrt(tipM * 1e4));
  const fractureToughness = 35 + (Math.max(0, Math.min(100, alloyLevelPct)) / 100) * 320; // MPa m^0.5
  const skeletonMassKg = 12 + (alloyLevelPct / 100) * 48; // Real human skeleton ~12 kg + dense alloy
  const sprintPenaltyPct = (skeletonMassKg / 140) * 42;
  const cracks = stressIntensityK > fractureToughness;
  return {
    stressMpa,
    stressIntensityK,
    fractureToughness,
    skeletonMassKg,
    sprintPenaltyPct,
    cracks,
    regime: cracks ? 'CRITICAL FRACTURE!' : stressIntensityK > fractureToughness * 0.7 ? 'HIGH-TIP STRESS' : 'INDESTRUCTIBLE LATTICE',
  };
}

export interface ScarletWitchResult {
  potentialV: number;
  tunnelProbPct: number;
  coherencePct: number;
  symmetryBroken: boolean;
  regime: 'HEX REALITY SHIFT!' | 'VACUUM TUNNELING' | 'SYMMETRIC PHASE';
}
export function calculateScarletWitchHex(fieldPhi: number, muSq: number, lambdaVal: number): ScarletWitchResult {
  const phi = Math.max(-2.5, Math.min(2.5, fieldPhi));
  const mu = Math.max(0.2, Math.min(2.5, muSq));
  const lam = Math.max(0.2, Math.min(2.0, lambdaVal));
  const potentialV = -mu * phi * phi + lam * Math.pow(phi, 4);
  const barrierH = (mu * mu) / (4 * lam);
  const tunnelProbPct = Math.min(100, Math.exp(-Math.max(0, barrierH - Math.abs(potentialV)) * 0.9) * 100);
  const coherencePct = Math.max(10, Math.min(100, 100 - Math.abs(phi) * 24 + mu * 8));
  const symmetryBroken = mu > 0.7 && Math.abs(phi) > 0.45;
  return {
    potentialV,
    tunnelProbPct,
    coherencePct,
    symmetryBroken,
    regime: tunnelProbPct > 65 ? 'HEX REALITY SHIFT!' : symmetryBroken ? 'VACUUM TUNNELING' : 'SYMMETRIC PHASE',
  };
}

export interface QuicksilverResult {
  speedMs: number;
  mach: number;
  stagnationTempK: number;
  kineticEnergyMj: number;
  overpressureKpa: number;
  kcalPerSec: number;
  regime: 'HYPERSONIC SHOCK!' | 'SONIC BOOM CONE' | 'SUBSONIC SPRINT';
}
export function calculateQuicksilverMach(machSpeed: number, massKg = 72): QuicksilverResult {
  const mach = Math.max(0.2, Math.min(12, machSpeed));
  const speedMs = mach * 343;
  // Isentropic stagnation temperature T0 = T * (1 + 0.2 * M^2)
  const stagnationTempK = 293 * (1 + 0.2 * mach * mach);
  const kineticEnergyMj = (0.5 * massKg * speedMs * speedMs) / 1e6;
  const overpressureKpa = mach > 1 ? 101.3 * ((2 * 1.4) / 2.4) * (mach * mach - 1) * 0.08 : 0;
  const kcalPerSec = (kineticEnergyMj * 1e6) / 4184 * 0.25;
  return {
    speedMs,
    mach,
    stagnationTempK,
    kineticEnergyMj,
    overpressureKpa,
    kcalPerSec,
    regime: mach >= 5 ? 'HYPERSONIC SHOCK!' : mach >= 1 ? 'SONIC BOOM CONE' : 'SUBSONIC SPRINT',
  };
}

export interface CaptainMarvelResult {
  absorbedFluxMwM2: number;
  binaryTempK: number;
  jetThrustKn: number;
  cherenkovGlow: boolean;
  gammaFactor: number;
  regime: 'BINARY PHOTON OVERDRIVE!' | 'PLASMA THRUST ACTIVE' | 'ABSORBING FLUX';
}
export function calculateCaptainMarvelPhoton(absorbedMw: number, chargePct: number): CaptainMarvelResult {
  const mw = Math.max(1, Math.min(500, absorbedMw));
  const pct = Math.max(5, Math.min(100, chargePct));
  const absorbedFluxMwM2 = (mw * (pct / 100)) / 1.8;
  const binaryTempK = Math.pow((absorbedFluxMwM2 * 1e6) / SIGMA_SB, 0.25);
  const jetThrustKn = (mw * 1e6) / 1.2e5 / 1000; // Relativistic exhaust analog
  const gammaFactor = 1 + (mw * pct) / 18000;
  const cherenkovGlow = pct >= 60 && mw >= 120;
  return {
    absorbedFluxMwM2,
    binaryTempK,
    jetThrustKn,
    cherenkovGlow,
    gammaFactor,
    regime: cherenkovGlow ? 'BINARY PHOTON OVERDRIVE!' : mw >= 60 ? 'PLASMA THRUST ACTIVE' : 'ABSORBING FLUX',
  };
}

export interface HelicarrierResult {
  totalWeightMn: number;
  rotorAreaM2: number;
  diskLoadingKpa: number;
  requiredHoverPowerGw: number;
  jetFuelTonnesPerHr: number;
  feasibleConventional: boolean;
  regime: 'EXCEEDS JET PHYSICS!' | 'HEAVY TURBINE LOAD' | 'STABLE HOVER';
}
export function calculateHelicarrierLift(massKilotonnes: number, rotorDiameterM: number, numRotors = 4): HelicarrierResult {
  const massKg = Math.max(5, Math.min(200, massKilotonnes)) * 1e6;
  const totalWeightN = massKg * G_ACCEL;
  const rotorAreaM2 = numRotors * Math.PI * Math.pow(Math.max(4, Math.min(35, rotorDiameterM)) / 2, 2);
  const diskLoadingKpa = totalWeightN / rotorAreaM2 / 1000;
  // Exact momentum-theory ideal hover power P = T^(3/2) / sqrt(2 * rho * A)
  const requiredHoverPowerW = Math.pow(totalWeightN, 1.5) / Math.sqrt(2 * 1.225 * rotorAreaM2);
  const requiredHoverPowerGw = requiredHoverPowerW / 1e9 / 0.72; // 72% rotor figure of merit
  // Jet-A ~43 MJ/kg at 38% turbine eff -> tonnes/hr
  const jetFuelTonnesPerHr = ((requiredHoverPowerGw * 1e9) / (43e6 * 0.38)) * 3.6;
  const feasibleConventional = requiredHoverPowerGw <= 0.8;
  return {
    totalWeightMn: totalWeightN / 1e6,
    rotorAreaM2,
    diskLoadingKpa,
    requiredHoverPowerGw,
    jetFuelTonnesPerHr,
    feasibleConventional,
    regime: !feasibleConventional ? 'EXCEEDS JET PHYSICS!' : requiredHoverPowerGw > 0.25 ? 'HEAVY TURBINE LOAD' : 'STABLE HOVER',
  };
}

export interface DocOckFusionResult {
  pidMarginPct: number;
  plasmaTempMk: number;
  magneticPinchT: number;
  fusionGainQ: number;
  contained: boolean;
  regime: 'TRITIUM SUN CONTAINED!' | 'PLASMA INSTABILITY' | 'SUB-IGNITION CORE';
}
export function calculateDocOckFusion(tritiumMw: number, pinchFieldT: number, pidDamping: number): DocOckFusionResult {
  const mw = Math.max(10, Math.min(240, tritiumMw));
  const B = Math.max(1, Math.min(18, pinchFieldT));
  const damp = Math.max(0.1, Math.min(2.0, pidDamping));
  const plasmaTempMk = 12 + mw * 0.85;
  const pidMarginPct = Math.max(0, Math.min(100, (damp / 1.4) * 78 + (B / 18) * 30 - mw * 0.14));
  const fusionGainQ = (mw / 45) * Math.pow(B / 6, 0.9);
  const contained = pidMarginPct >= 45 && B >= 5.5;
  return {
    pidMarginPct,
    plasmaTempMk,
    magneticPinchT: B,
    fusionGainQ,
    contained,
    regime: !contained ? 'PLASMA INSTABILITY' : fusionGainQ >= 3.5 ? 'TRITIUM SUN CONTAINED!' : 'SUB-IGNITION CORE',
  };
}
