/**
 * Real-Physics Analogues for Avengers / MCU Technologies:
 * Pym Particles, Thor Stormbreaker & Bifrost, Falcon EXO-7 Wing Suit,
 * War Machine / Battle Machine Exo-Armor, Avengers Quantum Tunnel (Time Heist),
 * and Wakanda Vibranium Kinetic Suit / Vision Phasing.
 */

const C_LIGHT = 299792458; // m/s
const G_NEWTON = 6.6743e-11; // m^3 kg^-1 s^-2
const HBAR = 1.054571817e-34; // J s
const SIGMA_SB = 5.670374419e-8; // W m^-2 K^-4
const G_ACCEL = 9.80665; // m/s^2

export type McuTechId =
  | 'pym-particles'
  | 'stormbreaker'
  | 'falcon-wings'
  | 'war-machine'
  | 'avengers-quantum'
  | 'wakanda-tech';

export interface PymParticlesResult {
  scaleFactor: number;
  heightMeters: number;
  effectiveMassKg: number;
  volumeM3: number;
  densityKgM3: number;
  schwarzschildRadiusM: number;
  isBlackHoleCollapse: boolean;
  squareCubeStrengthRatio: number;
  interatomicSpacingPm: number;
  subatomicQuantumRegime: boolean;
  oxygenDemandPct: number;
  regime: 'SUBATOMIC QUANTUM REALM' | 'SCHWARZSCHILD COLLAPSE!' | 'MICRO-MASS TANK DENSITY' | 'GIANT-MAN STRUCTURAL LIMIT' | 'NOMINAL HUMAN SCALE';
  curvePoints: { logScale: number; densityLog10: number }[];
}

/**
 * Evaluates Pym Particle scaling (atomic-spacing compression vs mass conservation).
 * Base human: H = 1.75 m, M = 78 kg, V = 0.075 m^3, Bohr H-H spacing ~ 106 pm.
 */
export function calculatePymParticles(
  logScaleExp: number, // -11 (subatomic) to +1.7 (~50x giant)
  preserveMass: boolean,
  baseMassKg = 78
): PymParticlesResult {
  const safeExp = Math.max(-11, Math.min(1.7, logScaleExp));
  const scaleFactor = Math.pow(10, safeExp);
  const heightMeters = 1.75 * scaleFactor;
  const baseVol = baseMassKg / 1040; // avg human density ~1040 kg/m^3
  const volumeM3 = baseVol * Math.pow(scaleFactor, 3);
  const effectiveMassKg = preserveMass ? baseMassKg : baseMassKg * Math.pow(scaleFactor, 3);
  const densityKgM3 = effectiveMassKg / Math.max(1e-45, volumeM3);
  const schwarzschildRadiusM = (2 * G_NEWTON * effectiveMassKg) / (C_LIGHT * C_LIGHT);
  const effectiveBodyRadiusM = Math.cbrt((3 * volumeM3) / (4 * Math.PI));
  const isBlackHoleCollapse = preserveMass && effectiveBodyRadiusM <= schwarzschildRadiusM * 1e14; // threshold display note
  // True exact physical BH radius for 78 kg is ~1.16e-25 m (logScale ~ -25); flag extreme nuclear density > 1e17 kg/m^3 too
  const interatomicSpacingPm = 106 * scaleFactor;
  const subatomicQuantumRegime = interatomicSpacingPm < 0.05; // smaller than proton-scale spacing compression limit
  // Square-Cube Law: cross-sectional muscle strength ~ s^2, weight ~ s^3 -> relative strength ~ 1/s
  const squareCubeStrengthRatio = Math.min(1e6, 1 / Math.max(1e-6, scaleFactor));
  const oxygenDemandPct = preserveMass ? 100 : Math.pow(scaleFactor, 2.25) * 100; // Kleiber metabolic scaling

  const curvePoints: { logScale: number; densityLog10: number }[] = [];
  for (let i = 0; i <= 32; i++) {
    const e = -11 + (i / 32) * 12.7;
    const s = Math.pow(10, e);
    const d = preserveMass ? 1040 / Math.pow(s, 3) : 1040;
    curvePoints.push({ logScale: e, densityLog10: Math.log10(Math.max(1, d)) });
  }

  let regime: PymParticlesResult['regime'] = 'NOMINAL HUMAN SCALE';
  if (densityKgM3 > 1e17) regime = 'SCHWARZSCHILD COLLAPSE!';
  else if (subatomicQuantumRegime) regime = 'SUBATOMIC QUANTUM REALM';
  else if (scaleFactor < 0.2 && preserveMass) regime = 'MICRO-MASS TANK DENSITY';
  else if (scaleFactor > 12) regime = 'GIANT-MAN STRUCTURAL LIMIT';

  return {
    scaleFactor,
    heightMeters,
    effectiveMassKg,
    volumeM3,
    densityKgM3,
    schwarzschildRadiusM,
    isBlackHoleCollapse: densityKgM3 > 1e17 || isBlackHoleCollapse,
    squareCubeStrengthRatio,
    interatomicSpacingPm,
    subatomicQuantumRegime,
    oxygenDemandPct,
    regime,
    curvePoints,
  };
}

export interface StormbreakerResult {
  throwSpeedMs: number;
  machNumber: number;
  kineticEnergyMj: number;
  angularMomentumKgm2s: number;
  recallImpulseNs: number;
  nidavellirRadianceMwM2: number;
  bifrostThroatEnergyGj: number;
  bifrostOpen: boolean;
  cherenkovShockAngleDeg: number;
  regime: 'BIFROST BRIDGE OPEN!' | 'HYPERSONIC URU STRIKE' | 'LIGHTNING RECALL LOCK' | 'SUBSONIC AXE THROW';
}

/**
 * Evaluates Thor's Stormbreaker: Uru thermal blackbody forging (Nidavellir star core),
 * hypersonic aerodynamic throw, spinning angular momentum, and Einstein-Rosen Bifrost throat energy.
 */
export function calculateStormbreakerBifrost(
  throwMach: number,
  starCoreTempK: number,
  bifrostRadiusCm: number,
  uruMassKg = 24
): StormbreakerResult {
  const safeMach = Math.max(0.2, Math.min(25, throwMach));
  const throwSpeedMs = safeMach * 343;
  const kineticEnergyMj = (0.5 * uruMassKg * throwSpeedMs * throwSpeedMs) / 1e6;
  const momentInertia = uruMassKg * 0.42 * 0.42; // 1.4m axe swing radius
  const spinRadS = 18 + safeMach * 14;
  const angularMomentumKgm2s = momentInertia * spinRadS;
  const recallImpulseNs = uruMassKg * throwSpeedMs * 2; // stop + return reversal

  const safeTemp = Math.max(1500, Math.min(18000, starCoreTempK));
  // Stefan-Boltzmann thermal power flux sigma T^4 in MW/m^2
  const nidavellirRadianceMwM2 = (SIGMA_SB * Math.pow(safeTemp, 4)) / 1e6;

  // Scaled Einstein-Rosen Bridge laboratory analogue energy (GJ) proportional to throat radius^2 & field coupling
  const safeR = Math.max(5, Math.min(150, bifrostRadiusCm));
  const bifrostThroatEnergyGj = 0.42 * safeR * safeR * (safeTemp / 6000);
  const bifrostOpen = safeR >= 45 && safeTemp >= 7500;
  const cherenkovShockAngleDeg = safeMach > 1 ? (Math.asin(1 / safeMach) * 180) / Math.PI : 90;

  let regime: StormbreakerResult['regime'] = 'SUBSONIC AXE THROW';
  if (bifrostOpen) regime = 'BIFROST BRIDGE OPEN!';
  else if (safeMach >= 5) regime = 'HYPERSONIC URU STRIKE';
  else if (safeMach >= 1.2) regime = 'LIGHTNING RECALL LOCK';

  return {
    throwSpeedMs,
    machNumber: safeMach,
    kineticEnergyMj,
    angularMomentumKgm2s,
    recallImpulseNs,
    nidavellirRadianceMwM2,
    bifrostThroatEnergyGj,
    bifrostOpen,
    cherenkovShockAngleDeg,
    regime,
  };
}

export interface FalconWingsResult {
  airspeedMs: number;
  airDensityKgM3: number;
  liftKn: number;
  dragKn: number;
  liftToDragRatio: number;
  requiredThrustKn: number;
  thrustToWeight: number;
  bankGLoad: number;
  redwingResolutionCm: number;
  canClimb: boolean;
  regime: 'HIGH-G COMBAT TURN!' | 'STALL WARNING' | 'EFFICIENT CRUISE' | 'SUPERSONIC DASH';
}

/**
 * Evaluates Falcon EXO-7 carbon-vibranium wing aerodynamics using standard ISA air density drop,
 * lift/drag polars, bank-angle load factor, and Redwing diffraction-limited optical reconnaissance.
 */
export function calculateFalconExoWings(
  airspeedKmh: number,
  altitudeKm: number,
  bankAngleDeg: number,
  jetThrustKn: number
): FalconWingsResult {
  const safeV = Math.max(40, Math.min(1500, airspeedKmh)) / 3.6;
  const safeAlt = Math.max(0, Math.min(18, altitudeKm));
  const safeBank = Math.max(0, Math.min(78, bankAngleDeg));
  const safeThrust = Math.max(0.5, Math.min(8, jetThrustKn));

  // ISA exponential atmosphere density (kg/m^3)
  const airDensityKgM3 = 1.225 * Math.exp(-safeAlt / 8.5);
  const wingAreaM2 = 4.2;
  const totalWeightKn = (135 * G_ACCEL) / 1000; // pilot + EXO-7 + Redwing ~ 135 kg
  const bankGLoad = 1 / Math.cos((safeBank * Math.PI) / 180);

  const cl = Math.min(1.65, 0.35 + (safeBank / 78) * 0.95);
  const cd0 = 0.032;
  const aspectRatio = 7.4;
  const cd = cd0 + (cl * cl) / (Math.PI * 0.82 * aspectRatio);

  const qPa = 0.5 * airDensityKgM3 * safeV * safeV;
  const liftKn = (qPa * wingAreaM2 * cl) / 1000;
  const dragKn = (qPa * wingAreaM2 * cd) / 1000;
  const liftToDragRatio = liftKn / Math.max(0.01, dragKn);
  const requiredThrustKn = dragKn;
  const thrustToWeight = safeThrust / totalWeightKn;
  const canClimb = liftKn >= totalWeightKn * bankGLoad * 0.8 && safeThrust >= dragKn;

  // Redwing recon optical diffraction limit theta = 1.22 * lambda / D at 1 km slant range
  const apertureM = 0.14;
  const redwingResolutionCm = ((1.22 * 550e-9) / apertureM) * (safeAlt * 1000 + 250) * 100;

  let regime: FalconWingsResult['regime'] = 'EFFICIENT CRUISE';
  if (safeV >= 340) regime = 'SUPERSONIC DASH';
  else if (liftKn < totalWeightKn * 0.72) regime = 'STALL WARNING';
  else if (bankGLoad >= 3.2) regime = 'HIGH-G COMBAT TURN!';

  return {
    airspeedMs: safeV,
    airDensityKgM3,
    liftKn,
    dragKn,
    liftToDragRatio,
    requiredThrustKn,
    thrustToWeight,
    bankGLoad,
    redwingResolutionCm,
    canClimb,
    regime,
  };
}

export interface WarMachineResult {
  totalMassKg: number;
  arcPowerMw: number;
  recoilForceKn: number;
  radiativeHeatMw: number;
  convectiveCoolMw: number;
  thermalLoadMw: number;
  hullTempK: number;
  marginPct: number;
  overheating: boolean;
  flightHoverMarginKn: number;
  regime: 'THERMAL OVERHEAT!' | 'FULL COMBAT SALVO' | 'STEADY TACTICAL HOVER' | 'LOW-SIGNATURE PATROL';
}

/**
 * Evaluates War Machine / Battle Machine exo-armor: rotary railgun recoil (F = mdot * v_exit),
 * arc-reactor power budget, lift-thrust margin, and radiative/convective thermal rejection.
 */
export function calculateWarMachineArmor(
  weaponFireRateRps: number,
  muzzleVelocityMs: number,
  armorPowerMw: number,
  flightSpeedMs: number
): WarMachineResult {
  const safeRps = Math.max(0, Math.min(120, weaponFireRateRps));
  const safeV = Math.max(400, Math.min(2800, muzzleVelocityMs));
  const safeP = Math.max(1, Math.min(18, armorPowerMw));
  const safeFlight = Math.max(0, Math.min(680, flightSpeedMs));

  const totalMassKg = 460; // Heavy reinforced titanium-gold plating + ordnance
  const roundMassKg = 0.045;
  const massFlow = safeRps * roundMassKg;
  // Momentum thrust / recoil force F = m_dot * v_exit (kN)
  const recoilForceKn = (massFlow * safeV) / 1000;
  // Kinetic power of projectile stream (MW) at ~42% electrical-to-kinetic efficiency
  const weaponPowerMw = (0.5 * massFlow * safeV * safeV) / 1e6 / 0.42;
  const flightPowerMw = 1.6 + Math.pow(safeFlight / 240, 2.2) * 3.1;
  const thermalLoadMw = (weaponPowerMw * 0.58) + flightPowerMw * 0.35;

  // Effective hull surface area ~ 3.2 m^2, emissivity ~ 0.65
  const surfaceArea = 3.2;
  const convectiveCoolMw = 0.45 + safeFlight * 0.014;
  const radNeededW = Math.max(0, (thermalLoadMw - convectiveCoolMw) * 1e6);
  const hullTempK = Math.max(298, Math.pow(298 ** 4 + radNeededW / (0.65 * SIGMA_SB * surfaceArea), 0.25));
  const radiativeHeatMw = (0.65 * SIGMA_SB * surfaceArea * Math.pow(hullTempK, 4)) / 1e6;

  const flightHoverMarginKn = safeP * 1.45 - (totalMassKg * G_ACCEL) / 1000 - recoilForceKn * 0.35;
  const marginPct = ((safeP - (weaponPowerMw + flightPowerMw * 0.65)) / safeP) * 100;
  const overheating = hullTempK >= 950 || marginPct < 0;

  let regime: WarMachineResult['regime'] = 'STEADY TACTICAL HOVER';
  if (overheating) regime = 'THERMAL OVERHEAT!';
  else if (safeRps >= 60) regime = 'FULL COMBAT SALVO';
  else if (safeRps < 10 && safeFlight < 60) regime = 'LOW-SIGNATURE PATROL';

  return {
    totalMassKg,
    arcPowerMw: safeP,
    recoilForceKn,
    radiativeHeatMw,
    convectiveCoolMw,
    thermalLoadMw,
    hullTempK,
    marginPct,
    overheating,
    flightHoverMarginKn,
    regime,
  };
}

export interface AvengersQuantumTunnelResult {
  tunnelGapNm: number;
  barrierEv: number;
  transmissionLog10: number;
  casimirPressureKpa: number;
  mobiusEigenStability: number;
  decoherenceMarginPct: number;
  temporalLockAchieved: boolean;
  regime: 'TIMELINE EIGENSTATE LOCKED!' | 'QUANTUM DRIFT WARNING' | 'CASIMIR THROAT COLLAPSE';
}

/**
 * Evaluates the Avengers Quantum Tunnel (Time Heist GPS): Casimir negative-energy plate density,
 * WKB barrier tunneling attenuation, and Mobius closed-timelike-curve eigenvalue stability.
 */
export function calculateAvengersQuantumTunnel(
  plateGapNm: number,
  mobiusPhaseDeg: number,
  shieldPowerGw: number
): AvengersQuantumTunnelResult {
  const dNm = Math.max(4, Math.min(120, plateGapNm));
  const dM = dNm * 1e-9;
  // Exact Casimir force/area magnitude |P_C| = pi^2 * hbar * c / (240 * d^4) in kPa
  const casimirPressureKpa = ((Math.PI * Math.PI * HBAR * C_LIGHT) / (240 * Math.pow(dM, 4))) / 1000;

  // WKB electron/wavepacket tunneling exponent log10(T) ≈ -2 * kappa * d / ln(10)
  const barrierEv = 4.2 + (24 / Math.max(4, dNm)) * 1.4;
  const kappa = Math.sqrt(2 * 9.109e-31 * barrierEv * 1.602e-19) / HBAR;
  const transmissionLog10 = Math.max(-18, -(2 * kappa * dM * 0.08) / Math.LN10);

  // Mobius eigenvalue resonance peaks near 180 deg twist (inverted Mobius strip!)
  const phaseRad = ((mobiusPhaseDeg - 180) * Math.PI) / 180;
  const mobiusEigenStability = Math.max(0.05, Math.min(1.0, Math.cos(phaseRad * 0.5) ** 2 * 0.85 + Math.min(0.15, shieldPowerGw / 200)));
  const decoherenceMarginPct = Math.max(0, Math.min(100, mobiusEigenStability * 100 - Math.max(0, dNm - 60) * 0.7));
  const temporalLockAchieved = decoherenceMarginPct >= 82 && casimirPressureKpa >= 1.0;

  let regime: AvengersQuantumTunnelResult['regime'] = 'QUANTUM DRIFT WARNING';
  if (temporalLockAchieved) regime = 'TIMELINE EIGENSTATE LOCKED!';
  else if (casimirPressureKpa < 0.25) regime = 'CASIMIR THROAT COLLAPSE';

  return {
    tunnelGapNm: dNm,
    barrierEv,
    transmissionLog10,
    casimirPressureKpa,
    mobiusEigenStability,
    decoherenceMarginPct,
    temporalLockAchieved,
    regime,
  };
}

export interface WakandaVibraniumResult {
  storedEnergyKj: number;
  pulsePowerMw: number;
  latticeStrainPct: number;
  visionPhasePct: number;
  effectiveDensityKgM3: number;
  tunnelProbPct: number;
  kineticDischargeReady: boolean;
  regime: 'KINETIC PULSE CHARGED!' | 'VIBRANIUM PHASE INTANGIBLE' | 'NOMINAL WEAVE STANDBY';
}

/**
 * Evaluates Wakanda Vibranium-weave kinetic capacitance & Vision quantum density phasing.
 */
export function calculateWakandaVibraniumTech(
  absorbedImpactKj: number,
  dischargeMs: number,
  phaseShiftPct: number
): WakandaVibraniumResult {
  const safeKj = Math.max(10, Math.min(800, absorbedImpactKj));
  const safeMs = Math.max(2, Math.min(80, dischargeMs));
  const safePhase = Math.max(0, Math.min(99, phaseShiftPct));

  const pulsePowerMw = (safeKj / 1000) / (safeMs / 1000);
  const latticeStrainPct = Math.min(100, (safeKj / 800) * 92);
  const effectiveDensityKgM3 = 1800 * (1 - safePhase / 100) + 0.05;
  const tunnelProbPct = Math.pow(safePhase / 100, 1.4) * 100;
  const kineticDischargeReady = safeKj >= 220;

  let regime: WakandaVibraniumResult['regime'] = 'NOMINAL WEAVE STANDBY';
  if (safePhase >= 72) regime = 'VIBRANIUM PHASE INTANGIBLE';
  else if (kineticDischargeReady) regime = 'KINETIC PULSE CHARGED!';

  return {
    storedEnergyKj: safeKj,
    pulsePowerMw,
    latticeStrainPct,
    visionPhasePct: safePhase,
    effectiveDensityKgM3,
    tunnelProbPct,
    kineticDischargeReady,
    regime,
  };
}
