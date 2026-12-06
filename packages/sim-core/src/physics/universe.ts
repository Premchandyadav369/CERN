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

export interface KerrBlackHoleResult {
  massSolar: number;
  spinAStar: number;
  gravitationalRadiusKm: number;
  outerHorizonKm: number;
  ergosphereEqKm: number;
  progradeIscoKm: number;
  progradeIscoRg: number;
  frameDraggingOmegaRadS: number;
  penroseExtractablePct: number;
}

/**
 * Computes rotating Kerr black hole horizon shrinkage, equatorial ergosphere r_ergo = 2 r_g,
 * Bardeen-Press-Teukolsky prograde ISCO radius, frame-dragging frequency, and maximum Penrose energy yield.
 */
export function calculateKerrBlackHolePhysics(
  massSolar: number,
  spinAStar: number
): KerrBlackHoleResult {
  const safeM = Math.max(1, massSolar);
  const a = Math.max(0, Math.min(0.998, spinAStar));
  const mKg = safeM * SOLAR_MASS_KG;
  const rgMeters = (G_NEWTON * mKg) / (SPEED_OF_LIGHT_M_S * SPEED_OF_LIGHT_M_S);
  const rgKm = rgMeters / 1000;

  // r_+ = r_g * (1 + sqrt(1 - a^2)), equatorial ergosphere = 2 r_g independent of spin
  const outerHorizonRg = 1 + Math.sqrt(Math.max(0, 1 - a * a));
  const outerHorizonKm = rgKm * outerHorizonRg;
  const ergosphereEqKm = rgKm * 2.0;

  // Bardeen-Press-Teukolsky prograde ISCO formula in units of r_g = GM/c^2
  const z1 = 1 + Math.cbrt(1 - a * a) * (Math.cbrt(1 + a) + Math.cbrt(1 - a));
  const z2 = Math.sqrt(3 * a * a + z1 * z1);
  const progradeIscoRg = 3 + z2 - Math.sqrt(Math.max(0, (3 - z1) * (3 + z1 + 2 * z2)));
  const progradeIscoKm = progradeIscoRg * rgKm;

  // Horizon angular velocity Omega_H = (a * c) / (2 * r_+)
  const frameDraggingOmegaRadS = (a * SPEED_OF_LIGHT_M_S) / (2 * Math.max(1, outerHorizonRg * rgMeters));

  // Christodoulou-Ruffini irreducible mass fraction: delta E / Mc^2 = 1 - sqrt((1 + sqrt(1 - a^2))/2)
  const irreducibleFrac = Math.sqrt(0.5 * outerHorizonRg);
  const penroseExtractablePct = Math.max(0, (1 - irreducibleFrac) * 100);

  return {
    massSolar: safeM,
    spinAStar: a,
    gravitationalRadiusKm: rgKm,
    outerHorizonKm,
    ergosphereEqKm,
    progradeIscoKm,
    progradeIscoRg,
    frameDraggingOmegaRadS,
    penroseExtractablePct,
  };
}

export interface OrbitalAndLagrangeResult {
  altitudeKm: number;
  orbitalVelocityKmS: number;
  escapeVelocityKmS: number;
  orbitalPeriodHours: number;
  hohmannTotalDeltaVKmS: number;
  sunEarthL2DistanceMillionKm: number;
}

/**
 * Computes Keplerian circular orbital speed, escape velocity, orbital period,
 * Hohmann two-burn transfer delta-v around Earth, and Sun-Earth L1/L2 Hill distance.
 */
export function calculateOrbitalAndLagrangePhysics(
  altitudeKm: number,
  targetAltitudeKm: number
): OrbitalAndLagrangeResult {
  const EARTH_MU_M3_S2 = 3.986004418e14;
  const EARTH_RADIUS_KM = 6371;
  const AU_KM = 149597870.7;
  const SUN_EARTH_MASS_RATIO = 3.003489e-6; // M_earth / M_sun

  const r1M = (EARTH_RADIUS_KM + Math.max(160, altitudeKm)) * 1000;
  const r2M = (EARTH_RADIUS_KM + Math.max(160, targetAltitudeKm)) * 1000;

  const vCirc1Ms = Math.sqrt(EARTH_MU_M3_S2 / r1M);
  const vEscMs = Math.SQRT2 * vCirc1Ms;
  const periodSec = 2 * Math.PI * Math.sqrt(Math.pow(r1M, 3) / EARTH_MU_M3_S2);

  // Hohmann transfer delta-v magnitude sum
  const vCirc2Ms = Math.sqrt(EARTH_MU_M3_S2 / r2M);
  const aTrans = 0.5 * (r1M + r2M);
  const vPerigeeTrans = Math.sqrt(EARTH_MU_M3_S2 * (2 / r1M - 1 / aTrans));
  const vApogeeTrans = Math.sqrt(EARTH_MU_M3_S2 * (2 / r2M - 1 / aTrans));
  const hohmannTotalDeltaVKmS = (Math.abs(vPerigeeTrans - vCirc1Ms) + Math.abs(vCirc2Ms - vApogeeTrans)) / 1000;

  // Hill sphere radius R_H ≈ a * cbrt(mu / 3) for Sun-Earth L1/L2 (~1.50 million km)
  const sunEarthL2DistanceMillionKm = (AU_KM * Math.cbrt(SUN_EARTH_MASS_RATIO / 3)) / 1e6;

  return {
    altitudeKm,
    orbitalVelocityKmS: vCirc1Ms / 1000,
    escapeVelocityKmS: vEscMs / 1000,
    orbitalPeriodHours: periodSec / 3600,
    hohmannTotalDeltaVKmS,
    sunEarthL2DistanceMillionKm,
  };
}
