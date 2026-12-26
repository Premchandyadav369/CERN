/**
 * Future Space Habitats, Megastructures & Advanced Propulsion Physics Engine
 * Pure zero-dependency TypeScript computational physics for PARTON (/future-tech).
 * Covers rotating artificial-gravity habitats, space elevators, electromagnetic mass drivers,
 * Dyson swarms/statites, and relativistic interstellar propulsion.
 */

export type HabitatPresetId = 'oneill' | 'stanford-torus' | 'kalpana' | 'bishop-ring' | 'custom';
export type StructuralMaterialId = 'steel' | 'titanium' | 'kevlar' | 'cnt' | 'graphene';
export type InterstellarDriveId = 'fusion-daedalus' | 'antimatter-pion' | 'laser-sail' | 'ion-nep';
export type StarTargetId = 'mars' | 'alpha-centauri' | 'barnards-star' | 'trappist-1';

export interface StructuralMaterialSpec {
  id: StructuralMaterialId;
  name: string;
  densityKgM3: number;
  tensileStrengthMpa: number;
  specificStrengthYuri: number; // MPa / (g/cm^3) == MYuri * 1e-3 (in kN·m/kg)
  readinessLabel: string;
}

export const STRUCTURAL_MATERIALS: Record<StructuralMaterialId, StructuralMaterialSpec> = {
  steel: {
    id: 'steel',
    name: 'Maraging Steel (300)',
    densityKgM3: 8000,
    tensileStrengthMpa: 2000,
    specificStrengthYuri: 0.25,
    readinessLabel: 'TRL 9 (Mature)',
  },
  titanium: {
    id: 'titanium',
    name: 'Ti-6Al-4V Alloy',
    densityKgM3: 4430,
    tensileStrengthMpa: 1100,
    specificStrengthYuri: 0.25,
    readinessLabel: 'TRL 9 (Aerospace)',
  },
  kevlar: {
    id: 'kevlar',
    name: 'Kevlar-49 / Zylon Fiber',
    densityKgM3: 1440,
    tensileStrengthMpa: 3600,
    specificStrengthYuri: 2.5,
    readinessLabel: 'TRL 9 (Current Best)',
  },
  cnt: {
    id: 'cnt',
    name: 'Carbon Nanotube (CNT)',
    densityKgM3: 1300,
    tensileStrengthMpa: 63000,
    specificStrengthYuri: 48.5,
    readinessLabel: 'TRL 3 (Lab Micron)',
  },
  graphene: {
    id: 'graphene',
    name: 'Monolayer Graphene (Ideal)',
    densityKgM3: 2267,
    tensileStrengthMpa: 130000,
    specificStrengthYuri: 57.3,
    readinessLabel: 'TRL 2 (Theoretical)',
  },
};

export interface HabitatPresetSpec {
  id: Exclude<HabitatPresetId, 'custom'>;
  name: string;
  eraLabel: string;
  radiusM: number;
  lengthM: number;
  rpm: number;
  hullThicknessM: number;
  shieldArealKgM2: number;
  landFraction: number;
  openAir: boolean;
  wallHeightKm: number;
  materialId: StructuralMaterialId;
  summary: string;
}

export const HABITAT_PRESETS: Record<Exclude<HabitatPresetId, 'custom'>, HabitatPresetSpec> = {
  oneill: {
    id: 'oneill',
    name: "O'Neill Cylinder (Island Three)",
    eraLabel: 'Gerard K. O’Neill · 1974',
    radiusM: 4000,
    lengthM: 32000,
    rpm: 0.47,
    hullThicknessM: 1.45,
    shieldArealKgM2: 4500,
    landFraction: 0.5, // 3 land strips + 3 window strips
    openAir: false,
    wallHeightKm: 0,
    materialId: 'steel',
    summary: 'Counter-rotating twin 8 km × 32 km cylinders using 45° mirrors to reflect natural sunlight across three continental valleys.',
  },
  'stanford-torus': {
    id: 'stanford-torus',
    name: 'Stanford Torus',
    eraLabel: 'NASA Ames Study · 1975',
    radiusM: 895,
    lengthM: 410, // inner toroidal minor perimeter approx
    rpm: 1.0,
    hullThicknessM: 0.18,
    shieldArealKgM2: 4500,
    landFraction: 0.85,
    openAir: false,
    wallHeightKm: 0,
    materialId: 'titanium',
    summary: '1.8 km diameter wheel habitat spinning once per minute to house 10,000 residents inside a radiation-shielded 130 m tube.',
  },
  kalpana: {
    id: 'kalpana',
    name: 'Kalpana One',
    eraLabel: 'Globus, Arora & Hall · 2007',
    radiusM: 250,
    lengthM: 325,
    rpm: 1.89,
    hullThicknessM: 0.12,
    shieldArealKgM2: 4500,
    landFraction: 0.92,
    openAir: false,
    wallHeightKm: 0,
    materialId: 'steel',
    summary: 'Optimized squat cylinder (L/R = 1.3) designed to satisfy rigid-body rotational stability (I_spin > I_transverse) without heavy active gyro damping.',
  },
  'bishop-ring': {
    id: 'bishop-ring',
    name: 'Bishop Ring',
    eraLabel: 'Forrest Bishop · 1997',
    radiusM: 1000000, // 1,000 km radius
    lengthM: 500000, // 500 km wide
    rpm: 0.0299,
    hullThicknessM: 120,
    shieldArealKgM2: 10000,
    landFraction: 1.0,
    openAir: true,
    wallHeightKm: 200,
    materialId: 'cnt',
    summary: 'Open-top continent-sized megastructure (~3.1 million km²) retaining breathable air via high sidewalls and artificial centrifugal gravity.',
  },
};

export interface RotatingHabitatParams {
  radiusM: number;
  lengthM: number;
  rpm: number;
  materialId: StructuralMaterialId;
  hullThicknessM: number;
  shieldArealKgM2: number;
  landFraction: number;
  openAir?: boolean;
  wallHeightKm?: number;
}

export interface RotatingHabitatResult {
  omegaRadS: number;
  rimSpeedMs: number;
  centripetalAccelMs2: number;
  centripetalG: number;
  hoopStressHullMpa: number;
  hoopStressShieldMpa: number;
  totalHoopStressMpa: number;
  allowableStressMpa: number;
  safetyFactor: number;
  structurallySafe: boolean;
  coriolisAccelAtWalkMs2: number;
  headToFootGradientPct: number;
  vestibularComfort: 'OPTIMAL (EARTH-LIKE)' | 'ADAPTABLE (≤ 2 RPM)' | 'NOTICEABLE SPIN' | 'NAUSEA RISK (> 4 RPM)';
  spinStabilityRatio: number; // I_z / I_x (> 1 => passively stable)
  passivelySpinStable: boolean;
  usableAreaKm2: number;
  estimatedPopulation: number;
  airRetentionScaleHeightKm: number;
  openAirRetained: boolean;
  radiationShieldMassMt: number;
}

const G0 = 9.80665;
const R_EARTH_M = 6_371_000;
const GM_EARTH = 3.986004418e14;
const OMEGA_EARTH = 7.2921159e-5; // rad/s
const R_GEO_M = 42_164_000;
const C_LIGHT = 299_792_458;
const L_SUN_W = 3.828e26;
const GM_SUN = 1.3271244e20;
const M_MERCURY_KG = 3.3011e23;
const LY_TO_M = 9.4607e15;

export function calculateRotatingHabitat(params: RotatingHabitatParams): RotatingHabitatResult {
  const r = Math.max(10, params.radiusM);
  const L = Math.max(10, params.lengthM);
  const rpm = Math.max(0.001, params.rpm);
  const mat = STRUCTURAL_MATERIALS[params.materialId];
  const t = Math.max(0.02, params.hullThicknessM);
  const shield = Math.max(0, params.shieldArealKgM2);
  const landFrac = Math.max(0.1, Math.min(1.0, params.landFraction));

  const omegaRadS = (rpm * 2 * Math.PI) / 60;
  const rimSpeedMs = omegaRadS * r;
  const centripetalAccelMs2 = omegaRadS * omegaRadS * r;
  const centripetalG = centripetalAccelMs2 / G0;

  // Hoop stress: self-weight of hull + radial pressure of radiation shielding / atmosphere
  const hoopStressHullMpa = (mat.densityKgM3 * rimSpeedMs * rimSpeedMs) / 1e6;
  const atmLoadPa = 101325; // 1 bar internal pressure
  const hoopStressShieldMpa = ((shield * centripetalAccelMs2 + atmLoadPa) * r) / (t * 1e6);
  const totalHoopStressMpa = hoopStressHullMpa + hoopStressShieldMpa;

  // Use 0.5× tensile strength as engineering working limit (yield/fatigue margin)
  const allowableStressMpa = mat.tensileStrengthMpa * 0.5;
  const safetyFactor = totalHoopStressMpa > 0 ? allowableStressMpa / totalHoopStressMpa : 999;
  const structurallySafe = safetyFactor >= 1.25;

  // Vestibular Coriolis metrics (human walking at 1.4 m/s spinward, height 1.8 m)
  const coriolisAccelAtWalkMs2 = 2 * omegaRadS * 1.4;
  const headToFootGradientPct = (1.8 / r) * 100;
  let vestibularComfort: RotatingHabitatResult['vestibularComfort'] = 'OPTIMAL (EARTH-LIKE)';
  if (rpm > 4.0) vestibularComfort = 'NAUSEA RISK (> 4 RPM)';
  else if (rpm > 2.0) vestibularComfort = 'NOTICEABLE SPIN';
  else if (rpm > 1.0) vestibularComfort = 'ADAPTABLE (≤ 2 RPM)';

  // Rigid-body hollow cylinder inertia ratio I_z / I_x = 1 / (0.5 + L^2 / (12 R^2))
  // Wait: thin-walled cylinder I_z = M R^2, I_x = M (0.5 R^2 + L^2 / 12)
  const spinStabilityRatio = 1 / (0.5 + (L * L) / (12 * r * r));
  const passivelySpinStable = spinStabilityRatio > 1.0;

  // Usable land area & comfortable urban-park population (250 people / km^2 baseline)
  const totalInnerAreaM2 = 2 * Math.PI * r * L;
  const usableAreaKm2 = (totalInnerAreaM2 * landFrac) / 1e6;
  const estimatedPopulation = Math.max(10, Math.round(usableAreaKm2 * 250));

  // Open-air atmospheric scale height H = k_B T / (m_air g_rim)
  const kB = 1.380649e-23;
  const mAirKg = 28.97 * 1.660539e-27;
  const airRetentionScaleHeightKm = centripetalAccelMs2 > 0.05 ? (kB * 290) / (mAirKg * centripetalAccelMs2 * 1000) : 9999;
  const wallKm = params.wallHeightKm ?? 0;
  const openAirRetained = !params.openAir || wallKm >= airRetentionScaleHeightKm * 10;

  const radiationShieldMassMt = (totalInnerAreaM2 * shield) / 1e9; // Megatonnes

  return {
    omegaRadS,
    rimSpeedMs,
    centripetalAccelMs2,
    centripetalG,
    hoopStressHullMpa,
    hoopStressShieldMpa,
    totalHoopStressMpa,
    allowableStressMpa,
    safetyFactor,
    structurallySafe,
    coriolisAccelAtWalkMs2,
    headToFootGradientPct,
    vestibularComfort,
    spinStabilityRatio,
    passivelySpinStable,
    usableAreaKm2,
    estimatedPopulation,
    airRetentionScaleHeightKm,
    openAirRetained,
    radiationShieldMassMt,
  };
}

export interface SpaceElevatorParams {
  materialId: StructuralMaterialId;
  safetyFactor: number;
  payloadTons: number;
  climberSpeedMs: number;
}

export interface SpaceElevatorResult {
  taperRatio: number;
  log10TaperRatio: number;
  feasible: boolean;
  characteristicStressGpa: number;
  requiredMinTensileGpa: number;
  specificStrengthMYuri: number;
  transitHoursToGeo: number;
  specificEnergyMjKg: number;
  estimatedTetherMassTons: number;
  profilePoints: { altKm: number; areaRatio: number }[];
}

function geoPotentialPerKg(rM: number): number {
  return -GM_EARTH / rM - 0.5 * OMEGA_EARTH * OMEGA_EARTH * rM * rM;
}

export function calculateSpaceElevatorTether(params: SpaceElevatorParams): SpaceElevatorResult {
  const mat = STRUCTURAL_MATERIALS[params.materialId];
  const sf = Math.max(1.0, Math.min(3.0, params.safetyFactor));
  const payloadKg = Math.max(1, params.payloadTons) * 1000;
  const speedMs = Math.max(20, params.climberSpeedMs);

  const allowStressPa = (mat.tensileStrengthMpa * 1e6) / sf;
  const deltaPhi = geoPotentialPerKg(R_GEO_M) - geoPotentialPerKg(R_EARTH_M); // ~48.46 MJ/kg
  const exponent = (mat.densityKgM3 * deltaPhi) / allowStressPa;
  const clampedExp = Math.min(70, exponent);
  const taperRatio = Math.exp(clampedExp);
  const log10TaperRatio = exponent / Math.LN10;

  // Feasible if taper ratio < 1000 (practical ribbon mass)
  const feasible = exponent < Math.log(1000);
  const requiredMinTensileGpa = (mat.densityKgM3 * deltaPhi * sf) / (1e9 * Math.log(100));
  const specificStrengthMYuri = (mat.tensileStrengthMpa * 1e6) / (mat.densityKgM3 * 1e6);

  const geoAltM = R_GEO_M - R_EARTH_M;
  const transitHoursToGeo = geoAltM / speedMs / 3600;
  const specificEnergyMjKg = deltaPhi / 1e6;

  // Base ribbon area sized for payload * 1.5 dynamic load
  const baseAreaM2 = (payloadKg * 9.80665 * 1.5) / allowStressPa;
  // Approximate ribbon mass integrating taper profile to GEO (×2 roughly with counterweight)
  const nSteps = 32;
  let massKg = 0;
  const profilePoints: { altKm: number; areaRatio: number }[] = [];
  for (let i = 0; i <= nSteps; i++) {
    const frac = i / nSteps;
    const r = R_EARTH_M + frac * geoAltM;
    const expHere = Math.min(70, (mat.densityKgM3 * (geoPotentialPerKg(r) - geoPotentialPerKg(R_EARTH_M))) / allowStressPa);
    const ratio = Math.exp(expHere);
    profilePoints.push({ altKm: Math.round((r - R_EARTH_M) / 1000), areaRatio: ratio });
    if (i > 0) {
      const dr = geoAltM / nSteps;
      massKg += mat.densityKgM3 * baseAreaM2 * ratio * dr;
    }
  }
  const estimatedTetherMassTons = Math.min(1e15, (massKg * 1.8) / 1000);

  return {
    taperRatio,
    log10TaperRatio,
    feasible,
    characteristicStressGpa: mat.tensileStrengthMpa / 1000,
    requiredMinTensileGpa,
    specificStrengthMYuri,
    transitHoursToGeo,
    specificEnergyMjKg,
    estimatedTetherMassTons,
    profilePoints,
  };
}

export interface MassDriverParams {
  exitVelocityKmS: number;
  accelG: number;
  payloadKg: number;
  launchRatePerHr: number;
  efficiencyPct: number;
}

export interface MassDriverResult {
  trackLengthKm: number;
  transitTimeS: number;
  kineticEnergyGj: number;
  peakPowerMw: number;
  avgPowerMw: number;
  exitMachSeaLevel: number;
  crewSafety: 'HUMAN-RATED (≤ 3 g)' | 'CARGO-RATED (≤ 20 g)' | 'BULK PROPELLANT (> 20 g)';
}

export function calculateMassDriver(params: MassDriverParams): MassDriverResult {
  const v = Math.max(0.5, params.exitVelocityKmS) * 1000;
  const a = Math.max(0.5, params.accelG) * G0;
  const m = Math.max(10, params.payloadKg);
  const eta = Math.max(0.15, Math.min(0.98, params.efficiencyPct / 100));

  const trackLengthM = (v * v) / (2 * a);
  const transitTimeS = v / a;
  const kineticEnergyJ = 0.5 * m * v * v;
  const peakPowerMw = (m * a * v) / (eta * 1e6); // P(exit) = F·v / eta
  const avgPowerMw = (kineticEnergyJ * (Math.max(1, params.launchRatePerHr) / 3600)) / (eta * 1e6);
  const exitMachSeaLevel = v / 343;

  let crewSafety: MassDriverResult['crewSafety'] = 'HUMAN-RATED (≤ 3 g)';
  if (params.accelG > 20) crewSafety = 'BULK PROPELLANT (> 20 g)';
  else if (params.accelG > 3) crewSafety = 'CARGO-RATED (≤ 20 g)';

  return {
    trackLengthKm: trackLengthM / 1000,
    transitTimeS,
    kineticEnergyGj: kineticEnergyJ / 1e9,
    peakPowerMw,
    avgPowerMw,
    exitMachSeaLevel,
    crewSafety,
  };
}

export interface DysonSwarmParams {
  coveragePct: number; // 0.001% to 100%
  orbitAu: number;
  mirrorArealGM2: number; // sail/mirror areal density
  wasteHeatEffPct: number;
}

export interface DysonSwarmResult {
  collectedPowerW: number;
  kardashevIndex: number;
  swarmAreaKm2: number;
  swarmMassKg: number;
  mercuryMassFraction: number;
  equilibriumTempK: number;
  statiteBeta: number; // light pressure / gravity
  canHoverAsStatite: boolean;
}

export function calculateDysonSwarm(params: DysonSwarmParams): DysonSwarmResult {
  const f = Math.max(1e-6, Math.min(1.0, params.coveragePct / 100));
  const rM = Math.max(0.1, params.orbitAu) * 1.495978707e11;
  const sigmaKgM2 = Math.max(0.1, params.mirrorArealGM2) / 1000;
  const eff = Math.max(0.05, Math.min(0.95, params.wasteHeatEffPct / 100));

  const collectedPowerW = f * L_SUN_W * eff;
  const kardashevIndex = (Math.log10(Math.max(1e6, collectedPowerW)) - 6) / 10;
  const swarmAreaM2 = f * 4 * Math.PI * rM * rM;
  const swarmMassKg = swarmAreaM2 * sigmaKgM2;
  const mercuryMassFraction = swarmMassKg / M_MERCURY_KG;

  const fluxWm2 = L_SUN_W / (4 * Math.PI * rM * rM);
  const sigmaSB = 5.670374419e-8;
  const equilibriumTempK = Math.pow(fluxWm2 / (2 * sigmaSB), 0.25);

  // Ideal perfectly reflecting statite lightness ratio β = L_sun / (2 π G M_sun c σ)
  const statiteBeta = L_SUN_W / (2 * Math.PI * GM_SUN * C_LIGHT * sigmaKgM2);

  return {
    collectedPowerW,
    kardashevIndex,
    swarmAreaKm2: swarmAreaM2 / 1e6,
    swarmMassKg,
    mercuryMassFraction,
    equilibriumTempK,
    statiteBeta,
    canHoverAsStatite: statiteBeta >= 1.0,
  };
}

export interface InterstellarParams {
  driveId: InterstellarDriveId;
  targetId: StarTargetId;
  massRatio: number; // m0 / mf
  laserPowerGw: number; // used for laser-sail
  payloadTons: number;
}

export interface InterstellarResult {
  driveName: string;
  targetName: string;
  distanceLy: number;
  cruiseBetaC: number;
  cruiseSpeedKmS: number;
  lorentzGamma: number;
  earthTimeYears: number;
  shipProperTimeYears: number;
  timeDilationSavedPct: number;
  kineticEnergyPj: number;
  effectiveIspSec: number;
}

const DRIVE_SPECS: Record<InterstellarDriveId, { name: string; ispSec: number }> = {
  'ion-nep': { name: 'Nuclear-Electric Ion (NEP)', ispSec: 12_000 },
  'fusion-daedalus': { name: 'D-³He Fusion Pulse (Daedalus)', ispSec: 1_000_000 },
  'antimatter-pion': { name: 'Beam-Core Antimatter (p̄–p)', ispSec: 10_000_000 },
  'laser-sail': { name: 'Laser Light Sail (Breakthrough)', ispSec: 0 },
};

const STAR_TARGETS: Record<StarTargetId, { name: string; distLy: number }> = {
  mars: { name: 'Mars (Opposition)', distLy: 8.2e-6 },
  'alpha-centauri': { name: 'Alpha Centauri', distLy: 4.37 },
  'barnards-star': { name: "Barnard's Star", distLy: 5.96 },
  'trappist-1': { name: 'TRAPPIST-1 System', distLy: 39.6 },
};

export function calculateInterstellarMission(params: InterstellarParams): InterstellarResult {
  const drive = DRIVE_SPECS[params.driveId];
  const target = STAR_TARGETS[params.targetId];
  const mr = Math.max(1.05, params.massRatio);
  const payloadKg = Math.max(0.001, params.payloadTons) * 1000;

  let beta = 0;
  let effectiveIspSec = drive.ispSec;

  if (params.driveId === 'laser-sail') {
    // Photon momentum push F = 2 R P / c over a 10-minute acceleration beam window
    const pW = Math.max(1, params.laserPowerGw) * 1e9;
    const thrustN = (2 * 0.99 * pW) / C_LIGHT;
    const burnSec = 600;
    const vClassic = (thrustN * burnSec) / payloadKg;
    beta = Math.min(0.85, Math.tanh(vClassic / C_LIGHT));
    effectiveIspSec = Math.round((beta * C_LIGHT) / G0);
  } else {
    // Exact special-relativistic Tsiolkovsky rocket equation: v/c = tanh((v_e / c) * ln(m0/mf))
    const ve = drive.ispSec * G0;
    beta = Math.min(0.995, Math.tanh((ve / C_LIGHT) * Math.log(mr)));
  }

  beta = Math.max(1e-5, beta);
  const lorentzGamma = 1 / Math.sqrt(Math.max(1e-6, 1 - beta * beta));
  const distM = target.distLy * LY_TO_M;
  const cruiseSpeedMs = beta * C_LIGHT;

  const earthTimeYears = distM / cruiseSpeedMs / (365.25 * 86400);
  const shipProperTimeYears = earthTimeYears / lorentzGamma;
  const timeDilationSavedPct = (1 - 1 / lorentzGamma) * 100;
  const kineticEnergyPj = ((lorentzGamma - 1) * payloadKg * C_LIGHT * C_LIGHT) / 1e15;

  return {
    driveName: drive.name,
    targetName: target.name,
    distanceLy: target.distLy,
    cruiseBetaC: beta,
    cruiseSpeedKmS: cruiseSpeedMs / 1000,
    lorentzGamma,
    earthTimeYears,
    shipProperTimeYears,
    timeDilationSavedPct,
    kineticEnergyPj,
    effectiveIspSec,
  };
}

// =========================================================================
// 6. Antimatter Mass-Energy Equivalence & Trap Reality Lab
// =========================================================================
export type AntimatterSpeciesId = 'electron-positron' | 'proton-antiproton';

export interface AntimatterYieldParams {
  antimatterGrams: number; // grams of antimatter (equal mass of matter annihilates!)
  species: AntimatterSpeciesId;
  trapEfficiencyLog10?: number; // collider energy->antimatter conversion (default -10)
}

export interface AntimatterYieldResult {
  totalMassAnnihilatedG: number;
  energyJoules: number;
  yieldKtTnt: number;
  yieldMtTnt: number;
  promptGammaFraction: number;
  pionNeutrinoFraction: number;
  equivalentHiroshimas: number;
  equivalentTsarBombas: number;
  cernYearsToProduce: number; // at ~10 ng/year peak AD/ELENA scale
  colliderEnergyYearsWorld: number; // global electricity output (~29,000 TWh/yr ≈ 1.044e20 J/yr)
  sedovBlastRadiusKm: number; // illustrative 5-psi overpressure scale R ≈ 0.35 * Y_kt^(1/3)
  regimeLabel: string;
}

const TNT_J_PER_KT = 4.184e12;
const WORLD_ELEC_J_PER_YR = 1.044e20;
const CERN_GRAMS_PER_YEAR = 1e-8; // ~10 nanograms/yr optimistic bound

export function calculateAntimatterYield(params: AntimatterYieldParams): AntimatterYieldResult {
  const mAntiG = Math.max(1e-12, params.antimatterGrams);
  const totalMassAnnihilatedG = 2 * mAntiG;
  const totalMassKg = totalMassAnnihilatedG / 1000;
  const energyJoules = totalMassKg * C_LIGHT * C_LIGHT;
  const yieldKtTnt = energyJoules / TNT_J_PER_KT;
  const yieldMtTnt = yieldKtTnt / 1000;

  const isLepton = params.species === 'electron-positron';
  // e+e- -> 2 × 511 keV gamma rays (100% EM); p-pbar -> ~5 pions (38% neutral gamma, ~62% charged/neutrino losses)
  const promptGammaFraction = isLepton ? 1.0 : 0.38;
  const pionNeutrinoFraction = isLepton ? 0.0 : 0.62;

  const equivalentHiroshimas = yieldKtTnt / 15;
  const equivalentTsarBombas = yieldMtTnt / 50;
  const cernYearsToProduce = mAntiG / CERN_GRAMS_PER_YEAR;
  const eff = Math.pow(10, Math.min(-4, Math.max(-12, params.trapEfficiencyLog10 ?? -10)));
  const productionJ = energyJoules / eff;
  const colliderEnergyYearsWorld = productionJ / WORLD_ELEC_J_PER_YR;

  // Classic cube-root blast scaling (order-of-magnitude educational metric)
  const sedovBlastRadiusKm = 0.35 * Math.pow(Math.max(1e-9, yieldKtTnt), 1 / 3);

  let regimeLabel = 'Micro-Trap Pulse (Safe Lab Scale)';
  if (yieldMtTnt >= 100) regimeLabel = 'Extinction-Class Hypothetical Energy';
  else if (yieldMtTnt >= 1) regimeLabel = 'Thermonuclear-Scale Energy (Mt TNT)';
  else if (yieldKtTnt >= 1) regimeLabel = 'City-Scale Equivalent (kt TNT)';
  else if (energyJoules >= 1e9) regimeLabel = 'Industrial Megajoule Burst';

  return {
    totalMassAnnihilatedG,
    energyJoules,
    yieldKtTnt,
    yieldMtTnt,
    promptGammaFraction,
    pionNeutrinoFraction,
    equivalentHiroshimas,
    equivalentTsarBombas,
    cernYearsToProduce,
    colliderEnergyYearsWorld,
    sedovBlastRadiusKm,
    regimeLabel,
  };
}

// =========================================================================
// 7. Matrioshka Brain (Nested Dyson Compute Shells & Landauer Limit)
// =========================================================================
export interface MatrioshkaParams {
  shellCount: number; // 1..6 nested concentric shells
  innerTempK: number; // e.g. 2200 K
  outerTempK: number; // e.g. 10 K (approaching CMB 2.725 K)
  starLuminositySolar: number;
}

export interface MatrioshkaShellInfo {
  index: number;
  hotTempK: number;
  coldTempK: number;
  carnotEff: number;
  powerW: number;
  landauerJPerBit: number;
  log10OpsPerSec: number;
}

export interface MatrioshkaResult {
  shells: MatrioshkaShellInfo[];
  totalCarnotEff: number;
  totalComputePowerW: number;
  totalLog10OpsPerSec: number;
  kardashevIndex: number;
}

export function calculateMatrioshkaBrain(params: MatrioshkaParams): MatrioshkaResult {
  const n = Math.max(1, Math.min(6, Math.round(params.shellCount)));
  const tHot = Math.max(200, params.innerTempK);
  const tCold = Math.max(2.73, Math.min(tHot * 0.5, params.outerTempK));
  const starW = Math.max(0.1, params.starLuminositySolar) * L_SUN_W;
  const kB = 1.380649e-23;
  const ln2 = Math.LN2;

  const ratio = Math.pow(tCold / tHot, 1 / n);
  const shells: MatrioshkaShellInfo[] = [];
  let remainingW = starW;
  let totalComputePowerW = 0;
  let maxLogOps = 0;
  let totalOpsScaled = 0; // normalized relative to 10^40 for safe summation

  for (let i = 0; i < n; i++) {
    const th = tHot * Math.pow(ratio, i);
    const tc = th * ratio;
    const carnotEff = Math.max(0, 1 - tc / th);
    const powerW = remainingW * carnotEff;
    remainingW -= powerW;
    const landauerJPerBit = kB * tc * ln2;
    const log10Ops = Math.log10(Math.max(1, powerW)) - Math.log10(Math.max(1e-30, landauerJPerBit));
    if (log10Ops > maxLogOps) maxLogOps = log10Ops;
    shells.push({
      index: i + 1,
      hotTempK: th,
      coldTempK: tc,
      carnotEff,
      powerW,
      landauerJPerBit,
      log10OpsPerSec: log10Ops,
    });
    totalComputePowerW += powerW;
  }

  for (const sh of shells) {
    totalOpsScaled += Math.pow(10, sh.log10OpsPerSec - maxLogOps);
  }
  const totalLog10OpsPerSec = maxLogOps + Math.log10(Math.max(1, totalOpsScaled));
  const totalCarnotEff = totalComputePowerW / starW;
  const kardashevIndex = (Math.log10(Math.max(1e6, totalComputePowerW)) - 6) / 10;

  return {
    shells,
    totalCarnotEff,
    totalComputePowerW,
    totalLog10OpsPerSec,
    kardashevIndex,
  };
}

// =========================================================================
// 8. Kugelblitz Micro Black Hole Power Core (Hawking Radiation)
// =========================================================================
export interface KugelblitzResult {
  massKg: number;
  schwarzschildRadiusM: number;
  hawkingTempK: number;
  luminosityW: number;
  evaporationYears: number;
  regime: 'DORMANT (COLD)' | 'STARSHIP CORE (GW–TW)' | 'EXTREME (PW+)' | 'TERMINAL FLASH!';
}

export function calculateKugelblitzCore(massKgLog10: number): KugelblitzResult {
  const G = 6.6743e-11;
  const hbar = 1.054571817e-34;
  const kB = 1.380649e-23;

  const logM = Math.max(4, Math.min(18, massKgLog10));
  const massKg = Math.pow(10, logM);
  const schwarzschildRadiusM = (2 * G * massKg) / (C_LIGHT * C_LIGHT);
  const hawkingTempK = (hbar * Math.pow(C_LIGHT, 3)) / (8 * Math.PI * G * massKg * kB);
  const luminosityW = (hbar * Math.pow(C_LIGHT, 6)) / (15360 * Math.PI * G * G * massKg * massKg);
  const evapSec = (5120 * Math.PI * G * G * Math.pow(massKg, 3)) / (hbar * Math.pow(C_LIGHT, 4));
  const evaporationYears = evapSec / (365.25 * 86400);

  let regime: KugelblitzResult['regime'] = 'DORMANT (COLD)';
  if (evaporationYears < 0.1 || luminosityW > 1e20) regime = 'TERMINAL FLASH!';
  else if (luminosityW > 1e15) regime = 'EXTREME (PW+)';
  else if (luminosityW >= 1e9) regime = 'STARSHIP CORE (GW–TW)';

  return {
    massKg,
    schwarzschildRadiusM,
    hawkingTempK,
    luminosityW,
    evaporationYears,
    regime,
  };
}

