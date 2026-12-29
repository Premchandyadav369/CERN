/**
 * DC Universe — Real-Physics Analogues:
 * The Flash (Speed Force & IMP), Superman (Solar Wien Spectrum & Heat Vision),
 * Batman (Cape Glide & Grapple), Green Lantern (300 MW/N Light Force),
 * Cyborg (Boom Tube & EMP Shield), Aquaman (Deep-Ocean Pressure & Sonar),
 * Wonder Woman (Lasso Wave & Impulse), Dr. Manhattan (Cherenkov Glow),
 * and Kryptonite (Radioactive Decay & Dose Shielding).
 */

const C_LIGHT = 299792458;
const G_ACCEL = 9.80665;
const HBAR = 1.054571817e-34;
const WIEN_B = 2.897771955e-3; // m K

export type DcTechId =
  | 'flash-imp'
  | 'superman-solar'
  | 'batman-cape'
  | 'green-lantern'
  | 'cyborg-boom'
  | 'aquaman-trench'
  | 'wonder-woman'
  | 'dr-manhattan'
  | 'kryptonite-decay';

export interface FlashImpResult {
  beta: number;
  gamma: number;
  timeDilationFrac: number;
  relativisticEnergyPj: number;
  punchMomentumNsec: number;
  airIonizedPlasma: boolean;
  regime: 'INFINITE MASS PUNCH!' | 'RELATIVISTIC SPEEDFORCE' | 'HYPERSONIC LIGHTNING TRAIL';
}
export function calculateFlashSpeedForce(betaPct: number, fistMassKg = 0.65): FlashImpResult {
  const beta = Math.max(0.01, Math.min(0.9999, betaPct / 100));
  const gamma = 1 / Math.sqrt(1 - beta * beta);
  const timeDilationFrac = 1 / gamma;
  const speed = beta * C_LIGHT;
  const punchMomentumNsec = gamma * fistMassKg * speed;
  const relativisticEnergyPj = ((gamma - 1) * fistMassKg * C_LIGHT * C_LIGHT) / 1e15; // Petajoules
  return {
    beta,
    gamma,
    timeDilationFrac,
    relativisticEnergyPj,
    punchMomentumNsec,
    airIonizedPlasma: beta >= 0.001,
    regime: beta >= 0.99 ? 'INFINITE MASS PUNCH!' : beta >= 0.5 ? 'RELATIVISTIC SPEEDFORCE' : 'HYPERSONIC LIGHTNING TRAIL',
  };
}

export interface SupermanSolarResult {
  peakWavelengthNm: number;
  photonEnergyEv: number;
  absorbedFluxWm2: number;
  heatVisionTempK: number;
  starTypeLabel: 'RED GIANT (Krypton)' | 'YELLOW DWARF (Earth Sun)' | 'BLUE GIANT (Supercharged)';
  powerMultiplier: number;
}
export function calculateSupermanSolar(starTempK: number, exposureFrac: number): SupermanSolarResult {
  const T = Math.max(2500, Math.min(18000, starTempK));
  const exp = Math.max(0.1, Math.min(2.0, exposureFrac));
  const peakWavelengthNm = (WIEN_B / T) * 1e9;
  const photonEnergyEv = 1239.84 / peakWavelengthNm;
  const earthRef = 1361;
  const absorbedFluxWm2 = earthRef * Math.pow(T / 5778, 2) * exp;
  const heatVisionTempK = Math.min(14000, 1200 + (photonEnergyEv / 2.2) * 3200 * exp);
  const powerMultiplier = Math.max(0.08, Math.pow(T / 5778, 1.8) * exp);
  const starTypeLabel: SupermanSolarResult['starTypeLabel'] =
    T < 4200 ? 'RED GIANT (Krypton)' : T < 7600 ? 'YELLOW DWARF (Earth Sun)' : 'BLUE GIANT (Supercharged)';
  return { peakWavelengthNm, photonEnergyEv, absorbedFluxWm2, heatVisionTempK, starTypeLabel, powerMultiplier };
}

export interface BatmanCapeResult {
  glideRatioLD: number;
  sinkRateMs: number;
  glideRangeM: number;
  grappleTensionKn: number;
  brakeGLoad: number;
  safeLanding: boolean;
  regime: 'STEALTH GLIDE LOCK' | 'HARD DROP WARNING' | 'HIGH-G GRAPPLE STOP';
}
export function calculateBatmanCape(dropHeightM: number, forwardSpeedMs: number, rigidPct: number, massKg = 98): BatmanCapeResult {
  const H = Math.max(10, Math.min(220, dropHeightM));
  const V = Math.max(6, Math.min(55, forwardSpeedMs));
  const rigid = Math.max(10, Math.min(100, rigidPct)) / 100;
  const glideRatioLD = 1.6 + rigid * 3.8;
  const sinkRateMs = V / glideRatioLD;
  const glideRangeM = H * glideRatioLD;
  const grappleTensionKn = (massKg * G_ACCEL + (massKg * V * V) / 14) / 1000;
  const brakeGLoad = (V * V) / (2 * G_ACCEL * 14);
  const safeLanding = sinkRateMs <= 7.5;
  return {
    glideRatioLD,
    sinkRateMs,
    glideRangeM,
    grappleTensionKn,
    brakeGLoad,
    safeLanding,
    regime: !safeLanding ? 'HARD DROP WARNING' : brakeGLoad > 4.5 ? 'HIGH-G GRAPPLE STOP' : 'STEALTH GLIDE LOCK',
  };
}

export interface GreenLanternResult {
  forceNewtons: number;
  requiredLaserMw: number;
  photonsPerSecExp: number;
  constructStabilityPct: number;
  ringChargeHrs: number;
  regime: 'CONSTRUCT SOLID!' | 'HIGH WILLPOWER DRAW' | 'RING RESERVE LOW';
}
export function calculateGreenLantern(targetForceN: number, willpowerPct: number, wavelengthNm = 532): GreenLanternResult {
  const F = Math.max(0.1, Math.min(100, targetForceN));
  const wp = Math.max(10, Math.min(100, willpowerPct));
  // Exact photon momentum pressure: F = P/c => P = F * c (~300 MW per Newton!)
  const requiredLaserMw = (F * C_LIGHT) / 1e6;
  const photonJ = (2 * Math.PI * HBAR * C_LIGHT) / (wavelengthNm * 1e-9);
  const photonsPerSecExp = Math.log10((requiredLaserMw * 1e6) / photonJ);
  const constructStabilityPct = Math.max(5, Math.min(100, wp - F * 0.25));
  const ringChargeHrs = Math.max(0.05, 24 * (wp / 100) / Math.max(0.5, F * 0.3));
  return {
    forceNewtons: F,
    requiredLaserMw,
    photonsPerSecExp,
    constructStabilityPct,
    ringChargeHrs,
    regime: ringChargeHrs < 1 ? 'RING RESERVE LOW' : wp >= 75 ? 'CONSTRUCT SOLID!' : 'HIGH WILLPOWER DRAW',
  };
}

export interface CyborgBoomResult {
  throatRadiusM: number;
  empShieldDb: number;
  servoTorqueNm: number;
  boomEnergyGj: number;
  portalReady: boolean;
  regime: 'BOOM TUBE OPEN!' | 'EMP FARADAY LOCKED' | 'CHARGING MOTHER BOX';
}
export function calculateCyborgBoomTube(radiusM: number, shieldMm: number, batteryPct: number): CyborgBoomResult {
  const r = Math.max(0.5, Math.min(6, radiusM));
  const empShieldDb = 18 + Math.max(0.5, Math.min(20, shieldMm)) * 4.2;
  const servoTorqueNm = 240 + (Math.max(5, Math.min(100, batteryPct)) / 100) * 1450;
  const boomEnergyGj = 4.5 * r * r * (batteryPct / 100);
  const portalReady = batteryPct >= 65 && r >= 1.5;
  return {
    throatRadiusM: r,
    empShieldDb,
    servoTorqueNm,
    boomEnergyGj,
    portalReady,
    regime: portalReady ? 'BOOM TUBE OPEN!' : empShieldDb >= 60 ? 'EMP FARADAY LOCKED' : 'CHARGING MOTHER BOX',
  };
}

export interface AquamanTrenchResult {
  depthMeters: number;
  pressureBar: number;
  soundSpeedMs: number;
  sonarPingSec: number;
  dragForceN: number;
  regime: 'MARIANA HADAL ZONE!' | 'ABYSSAL PRESSURE' | 'PELAGIC CRUISE';
}
export function calculateAquamanTrench(depthMeters: number, swimSpeedMs: number): AquamanTrenchResult {
  const d = Math.max(0, Math.min(11000, depthMeters));
  const v = Math.max(1, Math.min(45, swimSpeedMs));
  const rho = 1025; // seawater kg/m^3
  const pressureBar = 1.013 + (rho * G_ACCEL * d) / 1e5;
  // Simplified Mackenzie seawater sound speed increasing with depth/pressure
  const soundSpeedMs = 1480 + 0.017 * d;
  const sonarPingSec = (2 * Math.max(100, d * 0.25)) / soundSpeedMs;
  const dragForceN = 0.5 * rho * v * v * 0.45 * 0.22;
  return {
    depthMeters: d,
    pressureBar,
    soundSpeedMs,
    sonarPingSec,
    dragForceN,
    regime: d >= 6000 ? 'MARIANA HADAL ZONE!' : d >= 2000 ? 'ABYSSAL PRESSURE' : 'PELAGIC CRUISE',
  };
}

export interface WonderWomanResult {
  waveSpeedMs: number;
  impulsePeakKn: number;
  dissipationPct: number;
  deflectAngleDeg: number;
  regime: 'BRACELET DEFLECT!' | 'HIGH TENSION WAVE' | 'LASSO READY';
}
export function calculateWonderWomanLasso(tensionN: number, impactNs: number, contactMs: number): WonderWomanResult {
  const T = Math.max(50, Math.min(5000, tensionN));
  const mu = 0.085; // kg/m linear mass density
  const waveSpeedMs = Math.sqrt(T / mu);
  const dtS = Math.max(0.002, Math.min(0.1, contactMs / 1000));
  const impulsePeakKn = (Math.max(10, Math.min(2000, impactNs)) / dtS) / 1000;
  const dissipationPct = Math.min(99, 55 + (contactMs / 100) * 42);
  const deflectAngleDeg = Math.min(90, 22 + (T / 5000) * 58);
  return {
    waveSpeedMs,
    impulsePeakKn,
    dissipationPct,
    deflectAngleDeg,
    regime: impulsePeakKn >= 20 ? 'BRACELET DEFLECT!' : waveSpeedMs > 180 ? 'HIGH TENSION WAVE' : 'LASSO READY',
  };
}

export interface DrManhattanResult {
  beta: number;
  refractiveIndex: number;
  cherenkovThresholdBeta: number;
  cherenkovAngleDeg: number;
  emittingBlueGlow: boolean;
  dissociationEv: number;
  regime: 'CHERENKOV BLUE GLOW!' | 'SUBATOMIC IONIZATION' | 'STABLE FIELD';
}
export function calculateDrManhattan(betaPct: number, refractiveIndex: number, energyEv: number): DrManhattanResult {
  const beta = Math.max(0.1, Math.min(0.999, betaPct / 100));
  const n = Math.max(1.0003, Math.min(2.4, refractiveIndex));
  const threshold = 1 / n;
  const emittingBlueGlow = beta > threshold;
  const cherenkovAngleDeg = emittingBlueGlow ? (Math.acos(1 / (n * beta)) * 180) / Math.PI : 0;
  const dissociationEv = Math.max(1, Math.min(1000, energyEv));
  return {
    beta,
    refractiveIndex: n,
    cherenkovThresholdBeta: threshold,
    cherenkovAngleDeg,
    emittingBlueGlow,
    dissociationEv,
    regime: emittingBlueGlow ? 'CHERENKOV BLUE GLOW!' : dissociationEv >= 13.6 ? 'SUBATOMIC IONIZATION' : 'STABLE FIELD',
  };
}

export interface KryptoniteResult {
  remainingPct: number;
  doseMsvHr: number;
  shieldAttenPct: number;
  safeExposureMin: number;
  regime: 'LETHAL DOSE ZONE!' | 'SHIELDED CONTAINMENT' | 'LOW BACKGROUND';
}
export function calculateKryptoniteDecay(halfLives: number, distanceM: number, leadCm: number): KryptoniteResult {
  const hl = Math.max(0, Math.min(6, halfLives));
  const r = Math.max(0.25, Math.min(15, distanceM));
  const pb = Math.max(0, Math.min(12, leadCm));
  const remainingPct = Math.pow(0.5, hl) * 100;
  const atten = Math.pow(0.5, pb / 1.4); // Pb HVL ~1.4 cm for gamma analogue
  const doseMsvHr = (420 * (remainingPct / 100) * atten) / (r * r);
  const shieldAttenPct = (1 - atten) * 100;
  const safeExposureMin = Math.min(9999, (50 / Math.max(0.01, doseMsvHr)) * 60);
  return {
    remainingPct,
    doseMsvHr,
    shieldAttenPct,
    safeExposureMin,
    regime: doseMsvHr >= 50 ? 'LETHAL DOSE ZONE!' : pb >= 4 ? 'SHIELDED CONTAINMENT' : 'LOW BACKGROUND',
  };
}
