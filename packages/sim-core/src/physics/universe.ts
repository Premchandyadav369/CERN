import { SPEED_OF_LIGHT_M_S } from './constants.js';

export const G_NEWTON = 6.67430e-11; // m^3 kg^-1 s^-2 (CODATA 2022)
export const SOLAR_MASS_KG = 1.98847e30; // kg (IAU nominal solar mass)
export const SOLAR_RADIUS_M = 6.957e8; // m (IAU nominal solar radius)
export const HBAR_SI = 1.054571817e-34; // J*s (exact)
export const BOLTZMANN_K = 1.380649e-23; // J/K (exact)
export const SECONDS_PER_YEAR = 365.25 * 86400;

export interface BlackHolePhysicsResult {
  massSolar: number;
  schwarzschildRadiusKm: number;
  photonSphereKm: number;
  iscoRadiusKm: number;
  timeDilationFactor: number; // d_tau / dt in [0, 1]
  hawkingTempK: number;
  evaporationYears: number;
  tidalGradientAccelPerM: number; // m/s^2 per meter of radial height near observer
}

/**
 * Computes Schwarzschild black hole properties, gravitational time dilation,
 * Hawking temperature, and evaporation timescale in exact SI/CODATA units.
 */
export function calculateBlackHolePhysics(
  massSolar: number,
  observerRadiusRs: number
): BlackHolePhysicsResult {
  const safeMassSolar = Math.max(1e-12, massSolar);
  const massKg = safeMassSolar * SOLAR_MASS_KG;
  const rsMeters = (2 * G_NEWTON * massKg) / (SPEED_OF_LIGHT_M_S * SPEED_OF_LIGHT_M_S);
  const schwarzschildRadiusKm = rsMeters / 1000;

  const safeRatio = Math.max(1.0001, observerRadiusRs);
  const timeDilationFactor = Math.sqrt(Math.max(0, 1 - 1 / safeRatio));

  // T_H = (hbar * c^3) / (8 * pi * G * M * k_B)
  const hawkingTempK =
    (HBAR_SI * Math.pow(SPEED_OF_LIGHT_M_S, 3)) /
    (8 * Math.PI * G_NEWTON * massKg * BOLTZMANN_K);

  // t_evap = (5120 * pi * G^2 * M^3) / (hbar * c^4)
  const evapSeconds =
    (5120 * Math.PI * Math.pow(G_NEWTON, 2) * Math.pow(massKg, 3)) /
    (HBAR_SI * Math.pow(SPEED_OF_LIGHT_M_S, 4));

  // Radial tidal stretching: da/dr = 2 G M / r^3
  const rObsMeters = safeRatio * rsMeters;
  const tidalGradientAccelPerM = (2 * G_NEWTON * massKg) / Math.pow(rObsMeters, 3);

  return {
    massSolar: safeMassSolar,
    schwarzschildRadiusKm,
    photonSphereKm: schwarzschildRadiusKm * 1.5,
    iscoRadiusKm: schwarzschildRadiusKm * 3.0,
    timeDilationFactor,
    hawkingTempK,
    evaporationYears: evapSeconds / SECONDS_PER_YEAR,
    tidalGradientAccelPerM,
  };
}

export interface GravitationalLensingResult {
  deflectionRad: number;
  deflectionArcsec: number;
  deflectionDeg: number;
  newtonianArcsec: number;
  capturesPhoton: boolean; // true if b <= 3*sqrt(3)/2 * r_s ≈ 2.598 r_s
  criticalShadowRs: number;
}

/**
 * Computes weak/strong-regime General Relativistic photon deflection angle
 * alpha_GR = 4 G M / (c^2 b) = 2 * r_s / b radians (twice the Newtonian estimate).
 * Exact photon-sphere capture shadow boundary occurs at b_crit = 3*sqrt(3)/2 * r_s.
 */
export function calculateGravitationalLensing(
  impactParamRs: number
): GravitationalLensingResult {
  const criticalShadowRs = (3 * Math.sqrt(3)) / 2; // ≈ 2.598076 r_s
  const safeB = Math.max(0.5, impactParamRs);
  const capturesPhoton = safeB <= criticalShadowRs;

  const deflectionRad = 2.0 / safeB; // 2 * r_s / b
  const deflectionDeg = (deflectionRad * 180) / Math.PI;
  const deflectionArcsec = deflectionDeg * 3600;
  const newtonianArcsec = deflectionArcsec * 0.5;

  return {
    deflectionRad,
    deflectionArcsec,
    deflectionDeg,
    newtonianArcsec,
    capturesPhoton,
    criticalShadowRs,
  };
}

/**
 * Computes GR solar-limb light deflection in arcseconds for a star of mass M_solar
 * and radius R_solar_radii (Sun: M=1, R=1 -> 1.7505 arcsec verified by Eddington 1919).
 */
export function calculateSolarLimbDeflectionArcsec(
  massSolar: number,
  radiusInSolarRadii: number
): number {
  const rsMeters = (2 * G_NEWTON * massSolar * SOLAR_MASS_KG) / (SPEED_OF_LIGHT_M_S * SPEED_OF_LIGHT_M_S);
  const bMeters = Math.max(rsMeters, radiusInSolarRadii * SOLAR_RADIUS_M);
  const rad = (2 * rsMeters) / bMeters;
  return ((rad * 180) / Math.PI) * 3600;
}

export interface WormholePhysicsResult {
  throatRadiusKm: number;
  exoticEnergyDensityJm3: number;
  normalLightTravelYears: number;
  wormholeTransitSeconds: number;
  stableThroat: boolean;
}

/**
 * Morris-Thorne traversable wormhole geometry r(l) = sqrt(b0^2 + l^2)
 * and required exotic negative energy density |rho| ~ c^4 / (8 * pi * G * b0^2).
 */
export function calculateWormholePhysics(
  throatRadiusKm: number,
  bridgeSeparationLy: number,
  exoticStabilizationPct: number,
  transitSpeedKmS = 50
): WormholePhysicsResult {
  const safeB0Km = Math.max(0.05, throatRadiusKm);
  const b0Meters = safeB0Km * 1000;
  const exoticEnergyDensityJm3 =
    Math.pow(SPEED_OF_LIGHT_M_S, 4) / (8 * Math.PI * G_NEWTON * b0Meters * b0Meters);

  // Characteristic traversal length ~ pi * b0 across the curved bridge neck
  const wormholeTransitSeconds = (Math.PI * safeB0Km) / Math.max(1, transitSpeedKmS);

  return {
    throatRadiusKm: safeB0Km,
    exoticEnergyDensityJm3,
    normalLightTravelYears: Math.max(0.1, bridgeSeparationLy),
    wormholeTransitSeconds,
    stableThroat: exoticStabilizationPct >= 100,
  };
}

export interface CosmicExpansionResult {
  scaleFactorA: number;
  redshiftZ: number;
  wavelengthStretchRatio: number;
  hubbleRateKmSMpc: number;
  eraLabel: string;
}

/**
 * Flat Lambda-CDM Friedmann expansion H(a) = H0 * sqrt(Omega_m * a^-3 + Omega_Lambda)
 * and cosmological photon wavelength stretch lambda_obs / lambda_emit = 1 / a.
 */
export function calculateCosmicExpansion(
  scaleFactorA: number,
  omegaM = 0.315,
  omegaLambda = 0.685,
  h0KmSMpc = 67.4
): CosmicExpansionResult {
  const safeA = Math.max(0.1, Math.min(2.5, scaleFactorA));
  const wavelengthStretchRatio = 1.0 / safeA;
  const redshiftZ = wavelengthStretchRatio - 1.0;
  const hubbleRateKmSMpc =
    h0KmSMpc * Math.sqrt(omegaM * Math.pow(safeA, -3) + omegaLambda);

  const eraLabel =
    safeA < 0.77
      ? 'Matter-Dominated Deceleration'
      : safeA <= 1.02
      ? 'Dark-Energy Transition (Today a ≈ 1)'
      : 'Future Runaway Accelerated Expansion';

  return {
    scaleFactorA: safeA,
    redshiftZ,
    wavelengthStretchRatio,
    hubbleRateKmSMpc,
    eraLabel,
  };
}

export interface GravitationalWaveResult {
  chirpMassSolar: number;
  frequencyHz: number;
  gwLuminosityWatts: number;
  strainAt100Mpc: number;
  iscoSeparationKm: number;
  isMerging: boolean;
}

/**
 * Computes binary compact-object (BH/NS) inspiral quadrupole gravitational wave
 * chirp mass, frequency f_GW = 2 * f_orb, luminosity L_GW, and strain at 100 Mpc.
 */
export function calculateGravitationalWaveMerger(
  m1Solar: number,
  m2Solar: number,
  separationKm: number
): GravitationalWaveResult {
  const m1Kg = Math.max(0.5, m1Solar) * SOLAR_MASS_KG;
  const m2Kg = Math.max(0.5, m2Solar) * SOLAR_MASS_KG;
  const totalMassKg = m1Kg + m2Kg;

  const chirpMassKg =
    Math.pow(m1Kg * m2Kg, 0.6) / Math.pow(totalMassKg, 0.2);
  const chirpMassSolar = chirpMassKg / SOLAR_MASS_KG;

  const rsTotalKm = (2 * G_NEWTON * totalMassKg) / (SPEED_OF_LIGHT_M_S * SPEED_OF_LIGHT_M_S * 1000);
  const iscoSeparationKm = rsTotalKm * 3.0;
  const isMerging = separationKm <= iscoSeparationKm * 1.15;

  const safeSepM = Math.max(iscoSeparationKm * 0.65, separationKm) * 1000;
  const omegaOrb = Math.sqrt((G_NEWTON * totalMassKg) / Math.pow(safeSepM, 3));
  const frequencyHz = omegaOrb / Math.PI; // f_GW = 2 * (omega / 2pi) = omega / pi

  // Peters-Mathews quadrupole power formula
  const gwLuminosityWatts =
    (32 / 5) *
    (Math.pow(G_NEWTON, 4) / Math.pow(SPEED_OF_LIGHT_M_S, 5)) *
    ((m1Kg * m1Kg * m2Kg * m2Kg * totalMassKg) / Math.pow(safeSepM, 5));

  // Characteristic strain amplitude at D = 100 Mpc ≈ 3.086e24 m
  const dist100MpcMeters = 3.08567758e24;
  const hScale = (4 * G_NEWTON * chirpMassKg) / (SPEED_OF_LIGHT_M_S * SPEED_OF_LIGHT_M_S * dist100MpcMeters);
  const xFreq = (Math.PI * G_NEWTON * chirpMassKg * frequencyHz) / Math.pow(SPEED_OF_LIGHT_M_S, 3);
  const strainAt100Mpc = hScale * Math.pow(Math.max(1e-12, xFreq), 2 / 3);

  return {
    chirpMassSolar,
    frequencyHz,
    gwLuminosityWatts,
    strainAt100Mpc,
    iscoSeparationKm,
    isMerging,
  };
}

export interface NeutronStarPhysicsResult {
  escapeSpeedKmS: number;
  escapeFractionC: number;
  densityKgM3: number;
  teaspoonMetricTons: number;
  lightCylinderKm: number;
  collapsesToBlackHole: boolean;
}

/**
 * Computes relativistic escape velocity, nuclear-matter density (teaspoon mass),
 * pulsar light-cylinder radius, and TOV (~2.17 M_sun) black-hole collapse threshold.
 */
export function calculateNeutronStarPhysics(
  massSolar: number,
  radiusKm: number,
  spinHz: number
): NeutronStarPhysicsResult {
  const safeM = Math.max(0.2, massSolar);
  const safeKm = Math.max(4, radiusKm);
  const mKg = safeM * SOLAR_MASS_KG;
  const rM = safeKm * 1000;

  const rsKm = (2 * G_NEWTON * mKg) / (SPEED_OF_LIGHT_M_S * SPEED_OF_LIGHT_M_S * 1000);
  const collapsesToBlackHole = safeM > 2.17 || safeKm <= rsKm;

  const vEscMs = Math.sqrt((2 * G_NEWTON * mKg) / rM);
  const escapeFractionC = Math.min(1.0, vEscMs / SPEED_OF_LIGHT_M_S);

  const volumeM3 = (4 / 3) * Math.PI * Math.pow(rM, 3);
  const densityKgM3 = mKg / volumeM3;
  // 1 teaspoon = 5 ml = 5e-6 m^3 -> metric tons (/ 1000)
  const teaspoonMetricTons = (densityKgM3 * 5e-6) / 1000;

  const lightCylinderKm = SPEED_OF_LIGHT_M_S / (2 * Math.PI * Math.max(0.1, spinHz) * 1000);

  return {
    escapeSpeedKmS: vEscMs / 1000,
    escapeFractionC,
    densityKgM3,
    teaspoonMetricTons,
    lightCylinderKm,
    collapsesToBlackHole,
  };
}
