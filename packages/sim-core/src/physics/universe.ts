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
