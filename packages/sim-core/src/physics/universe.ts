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

export interface SupernovaEvolutionResult {
  initialMassSolar: number;
  mainSequenceLifetimeMyr: number;
  luminositySolar: number;
  ironCoreMassSolar: number;
  remnantType: 'WHITE DWARF' | 'NEUTRON STAR / PULSAR' | 'STELLAR BLACK HOLE';
  remnantMassSolar: number;
  shockSpeedKmS: number;
  neutrinoEnergy10e46J: number;
  triggersCoreCollapse: boolean;
}

/**
 * Evaluates stellar fusion lifetime, Chandrasekhar (1.44 M_sun) iron-core collapse trigger,
 * Type II supernova shock velocity, neutrino burst energy, and compact remnant fate.
 */
export function calculateSupernovaPhysics(initialMassSolar: number): SupernovaEvolutionResult {
  const safeM = Math.max(0.8, Math.min(45, initialMassSolar));
  const luminositySolar = Math.pow(safeM, 3.5);
  const mainSequenceLifetimeMyr = 10000 * Math.pow(safeM, -2.5);

  const triggersCoreCollapse = safeM >= 8.0;
  let remnantType: SupernovaEvolutionResult['remnantType'] = 'WHITE DWARF';
  let remnantMassSolar = 0.55 + (safeM - 0.8) * 0.085;
  let ironCoreMassSolar = 0;
  let shockSpeedKmS = 35; // gentle planetary nebula shell expansion
  let neutrinoEnergy10e46J = 0;

  if (safeM >= 8.0 && safeM < 20.0) {
    remnantType = 'NEUTRON STAR / PULSAR';
    ironCoreMassSolar = 1.44 + (safeM - 8) * 0.032;
    remnantMassSolar = Math.min(2.1, 1.35 + (safeM - 8) * 0.055);
    shockSpeedKmS = 10500 + (safeM - 8) * 550;
    neutrinoEnergy10e46J = 2.5 + (safeM - 8) * 0.12;
  } else if (safeM >= 20.0) {
    remnantType = 'STELLAR BLACK HOLE';
    ironCoreMassSolar = 1.82 + (safeM - 20) * 0.04;
    remnantMassSolar = 3.2 + (safeM - 20) * 0.55;
    shockSpeedKmS = 18000 + (safeM - 20) * 420;
    neutrinoEnergy10e46J = 4.2 + (safeM - 20) * 0.18;
  }

  return {
    initialMassSolar: safeM,
    mainSequenceLifetimeMyr,
    luminositySolar,
    ironCoreMassSolar,
    remnantType,
    remnantMassSolar,
    shockSpeedKmS,
    neutrinoEnergy10e46J,
    triggersCoreCollapse,
  };
}

export type TidalObjectType = 'astronaut' | 'probe' | 'star';

export interface TidalDisruptionResult {
  bhMassSolar: number;
  schwarzschildRadiusKm: number;
  rocheLimitKm: number;
  orbitDistanceKm: number;
  tidalAccelerationMS2: number;
  tidalGradientG: number;
  spaghettifiesOutsideHorizon: boolean;
  disruptionActive: boolean;
  regime: 'SAFE TIDAL TUG' | 'TIDAL STRETCHING' | 'SPAGHETTIFICATION (TDE)';
}

/**
 * Computes gravitational tidal acceleration gradient across an astronaut, probe, or star,
 * Roche disruption limit, and whether tidal tearing occurs outside vs inside the event horizon.
 */
export function calculateTidalDisruptionPhysics(
  bhMassSolar: number,
  orbitDistanceKm: number,
  objectType: TidalObjectType
): TidalDisruptionResult {
  const safeM = Math.max(1, Math.min(1e9, bhMassSolar));
  const mKg = safeM * SOLAR_MASS_KG;
  const rsKm = (2 * G_NEWTON * mKg) / (SPEED_OF_LIGHT_M_S * SPEED_OF_LIGHT_M_S * 1000);

  const objectSpanM = objectType === 'star' ? 6.96e8 : objectType === 'probe' ? 8.0 : 1.8;
  const objectDensityKgM3 = objectType === 'star' ? 1408 : objectType === 'probe' ? 2700 : 985;

  // Stars are fluid self-gravitating (Roche limit); probes/astronauts fail at material tensile tidal limit (12g / 500g)
  const rocheMeters =
    objectType === 'star'
      ? 2.44 * Math.cbrt((3 * mKg) / (4 * Math.PI * objectDensityKgM3))
      : Math.cbrt((2 * G_NEWTON * mKg * objectSpanM) / ((objectType === 'probe' ? 500 : 12) * 9.80665));
  const rocheLimitKm = rocheMeters / 1000;

  const safeDistKm = Math.max(rsKm * 1.02, orbitDistanceKm);
  const rM = safeDistKm * 1000;

  // Tidal gradient across objectSpanM: delta_a = 2 * G * M * delta_r / r^3
  const tidalAccelerationMS2 = (2 * G_NEWTON * mKg * objectSpanM) / Math.pow(rM, 3);
  const tidalGradientG = tidalAccelerationMS2 / 9.80665;

  const spaghettifiesOutsideHorizon = rocheLimitKm > rsKm;
  const disruptionActive = safeDistKm <= rocheLimitKm;

  let regime: TidalDisruptionResult['regime'] = 'SAFE TIDAL TUG';
  if (disruptionActive) regime = 'SPAGHETTIFICATION (TDE)';
  else if (tidalGradientG > 1.5 || safeDistKm < rocheLimitKm * 1.6) regime = 'TIDAL STRETCHING';

  return {
    bhMassSolar: safeM,
    schwarzschildRadiusKm: rsKm,
    rocheLimitKm,
    orbitDistanceKm: safeDistKm,
    tidalAccelerationMS2,
    tidalGradientG,
    spaghettifiesOutsideHorizon,
    disruptionActive,
    regime,
  };
}

export interface ExoplanetTransitResult {
  starMassSolar: number;
  starTempK: number;
  semiMajorAxisAu: number;
  transitDepthPct: number;
  transitDepthPpm: number;
  equilibriumTempK: number;
  habitableInnerAu: number;
  habitableOuterAu: number;
  radialVelocityWobbleMS: number;
  isTransiting: boolean;
  habitabilityZone: 'TOO HOT (VENUS RUNAWAY)' | 'HABITABLE GOLDILOCKS ZONE' | 'FROZEN (ICE WORLD)';
}

/**
 * Evaluates Keplerian exoplanet orbit, photometric transit light-curve dip (Rp/R*)^2,
 * habitable zone boundaries, equilibrium temperature, and stellar radial-velocity wobble.
 */
export function calculateExoplanetTransitPhysics(
  starMassSolar: number,
  planetRadiusEarth: number,
  orbitPeriodDays: number,
  inclinationDeg = 89.2,
  planetMassEarth = 1.5
): ExoplanetTransitResult {
  const safeM = Math.max(0.15, Math.min(2.2, starMassSolar));
  const safeRpE = Math.max(0.4, Math.min(18, planetRadiusEarth));
  const safeP = Math.max(1.5, Math.min(600, orbitPeriodDays));
  const safeInc = Math.max(75, Math.min(90, inclinationDeg));

  // Stellar homology scaling
  const starRadiusSolar = Math.pow(safeM, 0.8);
  const starLumiSolar = Math.pow(safeM, 3.5);
  const starTempK = 5778 * Math.pow(safeM, 0.55);

  // Kepler 3rd Law: a [AU] = (M_star * (P/365.25)^2)^(1/3)
  const semiMajorAxisAu = Math.cbrt(safeM * Math.pow(safeP / 365.25, 2));

  // Earth radius / Solar radius = 6371 / 696340 = 0.009149
  const rpOverRstar = (safeRpE * 0.009149) / starRadiusSolar;
  const transitDepthFrac = Math.min(0.35, rpOverRstar * rpOverRstar);
  const transitDepthPct = transitDepthFrac * 100;
  const transitDepthPpm = transitDepthFrac * 1e6;

  // Geometry: impact parameter b = (a / R*) * cos(i)
  const aInSolarRadii = (semiMajorAxisAu * 149597870.7) / (696340 * starRadiusSolar);
  const impactB = Math.abs(aInSolarRadii * Math.cos((safeInc * Math.PI) / 180));
  const isTransiting = impactB <= 1.0 + rpOverRstar;

  // Habitable zone bounds (Kasting/Kopparapu scaling)
  const habitableInnerAu = 0.95 * Math.sqrt(starLumiSolar);
  const habitableOuterAu = 1.67 * Math.sqrt(starLumiSolar);

  // Bond albedo A = 0.30 equilibrium temp
  const equilibriumTempK =
    starTempK * Math.sqrt((starRadiusSolar * 696340) / (2 * semiMajorAxisAu * 149597870.7)) * Math.pow(0.7, 0.25);

  let habitabilityZone: ExoplanetTransitResult['habitabilityZone'] = 'HABITABLE GOLDILOCKS ZONE';
  if (semiMajorAxisAu < habitableInnerAu) habitabilityZone = 'TOO HOT (VENUS RUNAWAY)';
  else if (semiMajorAxisAu > habitableOuterAu) habitabilityZone = 'FROZEN (ICE WORLD)';

  // Stellar radial velocity amplitude K [m/s]
  const radialVelocityWobbleMS =
    (28.4329 * Math.sin((safeInc * Math.PI) / 180) * (planetMassEarth / 317.83)) /
    (Math.pow(safeM, 2 / 3) * Math.cbrt(safeP / 365.25));

  return {
    starMassSolar: safeM,
    starTempK,
    semiMajorAxisAu,
    transitDepthPct,
    transitDepthPpm,
    equilibriumTempK,
    habitableInnerAu,
    habitableOuterAu,
    radialVelocityWobbleMS,
    isTransiting,
    habitabilityZone,
  };
}

export interface AlcubierreWarpResult {
  warpFactorC: number;
  bubbleRadiusM: number;
  wallThicknessM: number;
  negativeEnergyDensityJm3: number;
  solarMassEquivalent: number;
  proximaCentauriDays: number;
  andromedaYears: number;
  localProperTimeRate: number;
}

/**
 * Evaluates Alcubierre spacetime warp metric parameters: wall York curvature scalar,
 * required negative-energy density magnitude, thick-wall torus reduction, and interstellar travel times.
 */
export function calculateAlcubierreWarpPhysics(
  warpFactorC: number,
  bubbleRadiusM: number,
  wallThicknessM: number
): AlcubierreWarpResult {
  const safeBeta = Math.max(0.2, Math.min(500, warpFactorC));
  const safeR = Math.max(10, Math.min(1000, bubbleRadiusM));
  const safeSigma = Math.max(0.5, Math.min(100, wallThicknessM));

  // Negative energy density |T00| scales with c^4/(8 pi G) * (v_s^2 / sigma^2)
  const coeff = Math.pow(SPEED_OF_LIGHT_M_S, 4) / (8 * Math.PI * G_NEWTON);
  const negativeEnergyDensityJm3 = coeff * Math.pow(safeBeta / safeSigma, 2) * 0.25;

  // Characteristic bubble shell volume ~ 4 pi R^2 * sigma
  const shellVolM3 = 4 * Math.PI * safeR * safeR * safeSigma;
  const totalEnergyJ = negativeEnergyDensityJm3 * shellVolM3;
  const solarMassEquivalent = totalEnergyJ / (SOLAR_MASS_KG * SPEED_OF_LIGHT_M_S * SPEED_OF_LIGHT_M_S);

  const proximaCentauriDays = (4.246 * 365.25) / safeBeta;
  const andromedaYears = 2537000 / safeBeta;

  return {
    warpFactorC: safeBeta,
    bubbleRadiusM: safeR,
    wallThicknessM: safeSigma,
    negativeEnergyDensityJm3,
    solarMassEquivalent,
    proximaCentauriDays,
    andromedaYears,
    localProperTimeRate: 1.0, // Zero time dilation inside flat bubble core
  };
}

export interface SpaceWeatherResult {
  cmeSpeedKmS: number;
  ramPressureNPa: number;
  magnetopauseEarthRadii: number;
  kpIndex: number;
  auroraLatitudeDeg: number;
  geoSatExposed: boolean;
  stormScale: 'QUIET WIND' | 'G2 MODERATE AURORA' | 'G5 EXTREME COMPRESSION';
}

/**
 * Evaluates solar Coronal Mass Ejection (CME) ram pressure, Chapman-Ferraro magnetopause standoff,
 * geomagnetic Kp storm level, and polar aurora oval expansion latitude.
 */
export function calculateSpaceWeatherPhysics(
  cmeSpeedKmS: number,
  protonDensityCm3: number,
  bzSouthNt: number
): SpaceWeatherResult {
  const safeV = Math.max(250, Math.min(3500, cmeSpeedKmS));
  const safeN = Math.max(1, Math.min(120, protonDensityCm3));
  const safeBz = Math.max(-60, Math.min(15, bzSouthNt));

  const M_PROTON_KG = 1.6726219e-27;
  const densityKgM3 = safeN * 1e6 * M_PROTON_KG;
  const vMs = safeV * 1000;
  // Ram pressure P_dyn = rho * v^2 (in Pascals * 1e9 -> nPa)
  const ramPressurePa = densityKgM3 * vMs * vMs;
  const ramPressureNPa = ramPressurePa * 1e9;

  // Chapman-Ferraro balance: (2 * B0)^2 / (2 * mu0 * r_mp^6) = P_dyn -> B0_dipole ~ 3.12e-5 T
  const B0 = 3.12e-5;
  const mu0 = 4 * Math.PI * 1e-7;
  const magneticSurfacePressure = (2 * B0 * 2 * B0) / (2 * mu0);
  const magnetopauseEarthRadii = Math.max(2.6, Math.min(15, Math.pow(magneticSurfacePressure / Math.max(1e-12, ramPressurePa), 1 / 6)));

  const southFactor = Math.max(0, -safeBz);
  const rawKp = 1.2 + Math.log2(1 + ramPressureNPa) * 1.15 + southFactor * 0.11;
  const kpIndex = Math.min(9.0, Math.round(rawKp * 10) / 10);

  // Aurora oval equatorward latitude shifts from ~67 deg down toward ~35 deg in Carrington-scale G5 storms
  const auroraLatitudeDeg = Math.max(28, 67.5 - kpIndex * 3.8);
  const geoSatExposed = magnetopauseEarthRadii < 6.6;

  let stormScale: SpaceWeatherResult['stormScale'] = 'QUIET WIND';
  if (kpIndex >= 7.5 || geoSatExposed) stormScale = 'G5 EXTREME COMPRESSION';
  else if (kpIndex >= 4.5) stormScale = 'G2 MODERATE AURORA';

  return {
    cmeSpeedKmS: safeV,
    ramPressureNPa,
    magnetopauseEarthRadii,
    kpIndex,
    auroraLatitudeDeg,
    geoSatExposed,
    stormScale,
  };
}

export interface KesslerCascadeResult {
  shellAltitudeKm: number;
  orbitalVelocityKmS: number;
  meanCollisionVelocityKmS: number;
  activeSatellitesCount: number;
  deorbitYears: number;
  reproductionNumberR0: number;
  annualCollisionProbPct: number;
  projectedFragmentsYear20: number;
  kesslerRunaway: boolean;
}

/**
 * Evaluates orbital debris density, Kessler syndrome runaway reproduction ratio R0,
 * hypervelocity fragment proliferation over 20 years, and safe de-orbit compliance.
 */
export function calculateKesslerCascadePhysics(
  shellAltitudeKm: number,
  activeSatellitesCount: number,
  initialCollisions: number,
  deorbitYears: number
): KesslerCascadeResult {
  const safeAlt = Math.max(300, Math.min(35786, shellAltitudeKm));
  const safeSats = Math.max(100, Math.min(50000, activeSatellitesCount));
  const safeHits = Math.max(1, Math.min(25, initialCollisions));
  const safeDeorbit = Math.max(1, Math.min(500, deorbitYears));

  const EARTH_MU_M3_S2 = 3.986004418e14;
  const EARTH_R_M = 6371000;
  const rM = (6371 + safeAlt) * 1000;
  const orbitalVelocityKmS = Math.sqrt(EARTH_MU_M3_S2 / rM) / 1000;
  const meanCollisionVelocityKmS = orbitalVelocityKmS * 1.35;

  // Shell volume density factor normalized around dense 750-950 km LEO band (low drag = long debris life)
  const naturalDragDecayYears = safeAlt < 450 ? 2.5 : safeAlt < 700 ? 18 : safeAlt < 1200 ? 250 : 2000;
  const effectiveResidenceYrs = Math.min(safeDeorbit, naturalDragDecayYears);
  const densityFactor = (safeSats / 6000) * Math.pow(EARTH_R_M / rM, 2) * (meanCollisionVelocityKmS / 10);

  // Critical threshold R0 > 1 triggers self-sustaining runaway cascade
  const reproductionNumberR0 = Math.max(0.05, densityFactor * (effectiveResidenceYrs / 22));
  const annualCollisionProbPct = Math.min(99.5, (1 - Math.exp(-0.045 * safeHits * reproductionNumberR0)) * 100);
  const growthExponent = Math.max(-0.5, (reproductionNumberR0 - 1.0) * 0.48);
  const initialFrag = safeHits * 140;
  const projectedFragmentsYear20 = Math.min(5_000_000, Math.round(initialFrag * Math.exp(Math.min(7.5, growthExponent * 5))));

  return {
    shellAltitudeKm: safeAlt,
    orbitalVelocityKmS,
    meanCollisionVelocityKmS,
    activeSatellitesCount: safeSats,
    deorbitYears: safeDeorbit,
    reproductionNumberR0,
    annualCollisionProbPct,
    projectedFragmentsYear20,
    kesslerRunaway: reproductionNumberR0 >= 1.0,
  };
}

export type SolarBodyId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto';

export interface SolarSystemMoonSpec {
  name: string;
  orbitRadiusFactor: number;
  periodDays: number;
  radiusKm: number;
  gravityMS2: number;
  tempC: number;
  colorHex: string;
  fact: string;
}

export interface SolarSystemBodySpec {
  id: SolarBodyId;
  name: string;
  classification: 'Terrestrial' | 'Gas Giant' | 'Ice Giant' | 'Dwarf Planet';
  semiMajorAu: number;
  eccentricity: number;
  orbitalPeriodDays: number;
  orbitalPeriodYears: number;
  meanOrbitalSpeedKmS: number;
  radiusKm: number;
  massEarth: number;
  gravityMS2: number;
  escapeSpeedKmS: number;
  dayHours: number;
  meanTempC: number;
  axialTiltDeg: number;
  inclinationDeg: number;
  j2000MeanLongDeg: number;
  moonsCount: number;
  colorHex: string;
  glowRgb: string;
  hasRings?: boolean;
  eli5Summary: string;
  nasaFact: string;
  majorMoons: SolarSystemMoonSpec[];
}

/**
 * NASA Goddard / JPL Planetary & Satellite Fact Sheet (Metric) + Orbital Elements
 */
export const SOLAR_SYSTEM_BODIES: SolarSystemBodySpec[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    classification: 'Terrestrial',
    semiMajorAu: 0.387,
    eccentricity: 0.206,
    orbitalPeriodDays: 88.0,
    orbitalPeriodYears: 0.24,
    meanOrbitalSpeedKmS: 47.4,
    radiusKm: 2439.7,
    massEarth: 0.055,
    gravityMS2: 3.7,
    escapeSpeedKmS: 4.3,
    dayHours: 4222.6,
    meanTempC: 167,
    axialTiltDeg: 0.03,
    inclinationDeg: 7.0,
    j2000MeanLongDeg: 252.3,
    moonsCount: 0,
    colorHex: '#94A3B8',
    glowRgb: '148, 163, 184',
    eli5Summary: 'Smallest planet zipping fastest around the Sun in a super-ovaled (eccentric) loop—one solar day lasts two full Mercurian years!',
    nasaFact: 'Huge metallic iron core makes up ~85% of planet radius; Messenger & BepiColombo target.',
    majorMoons: [],
  },
  {
    id: 'venus',
    name: 'Venus',
    classification: 'Terrestrial',
    semiMajorAu: 0.723,
    eccentricity: 0.007,
    orbitalPeriodDays: 224.7,
    orbitalPeriodYears: 0.62,
    meanOrbitalSpeedKmS: 35.0,
    radiusKm: 6051.8,
    massEarth: 0.815,
    gravityMS2: 8.87,
    escapeSpeedKmS: 10.36,
    dayHours: -5832.5,
    meanTempC: 464,
    axialTiltDeg: 177.4,
    inclinationDeg: 3.39,
    j2000MeanLongDeg: 181.98,
    moonsCount: 0,
    colorHex: '#FBBF24',
    glowRgb: '251, 191, 36',
    eli5Summary: 'Hottest planet even though second out! Thick CO2 blanket traps heat to melt lead, while spinning backwards slower than its year.',
    nasaFact: '92 bar surface pressure (like 900 m under Earth ocean); target for DAVINCI, VERITAS & ESA EnVision.',
    majorMoons: [],
  },
  {
    id: 'earth',
    name: 'Earth',
    classification: 'Terrestrial',
    semiMajorAu: 1.0,
    eccentricity: 0.017,
    orbitalPeriodDays: 365.25,
    orbitalPeriodYears: 1.0,
    meanOrbitalSpeedKmS: 29.8,
    radiusKm: 6371.0,
    massEarth: 1.0,
    gravityMS2: 9.81,
    escapeSpeedKmS: 11.19,
    dayHours: 24.0,
    meanTempC: 15,
    axialTiltDeg: 23.44,
    inclinationDeg: 0.0,
    j2000MeanLongDeg: 100.46,
    moonsCount: 1,
    colorHex: '#38BDF8',
    glowRgb: '56, 189, 248',
    eli5Summary: 'Right in the Goldilocks Liquid-Water Zone! Protective dipole magnetic shield + ozone + stabilizing Moon let life thrive.',
    nasaFact: 'Sun–Earth L2 (1.50M km outer shadow) hosts JWST and Nancy Grace Roman (dec 2026 first light).',
    majorMoons: [
      { name: 'Moon', orbitRadiusFactor: 2.3, periodDays: 27.32, radiusKm: 1737.4, gravityMS2: 1.62, tempC: -20, colorHex: '#CBD5E1', fact: 'Visited by crewed Artemis II flyby in April 2026.' },
    ],
  },
  {
    id: 'mars',
    name: 'Mars',
    classification: 'Terrestrial',
    semiMajorAu: 1.523,
    eccentricity: 0.094,
    orbitalPeriodDays: 687.0,
    orbitalPeriodYears: 1.88,
    meanOrbitalSpeedKmS: 24.1,
    radiusKm: 3389.5,
    massEarth: 0.107,
    gravityMS2: 3.71,
    escapeSpeedKmS: 5.03,
    dayHours: 24.62,
    meanTempC: -65,
    axialTiltDeg: 25.19,
    inclinationDeg: 1.85,
    j2000MeanLongDeg: 355.45,
    moonsCount: 2,
    colorHex: '#F97316',
    glowRgb: '249, 115, 22',
    eli5Summary: 'Rust-red desert world with Olympus Mons (3× Everest height!) and twin potato-shaped moons Phobos & Deimos.',
    nasaFact: 'Perseverance & Curiosity rovers active on Jezero/Gale; 24.6 h sol almost matches Earth day.',
    majorMoons: [
      { name: 'Phobos', orbitRadiusFactor: 1.65, periodDays: 0.32, radiusKm: 11.2, gravityMS2: 0.0057, tempC: -40, colorHex: '#94A3B8', fact: 'Rises in the west & sets in the east inside 8 hours!' },
      { name: 'Deimos', orbitRadiusFactor: 2.45, periodDays: 1.26, radiusKm: 6.2, gravityMS2: 0.003, tempC: -40, colorHex: '#CBD5E1', fact: 'Tiny captured-asteroid moon slowly drifting outward.' },
    ],
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    classification: 'Gas Giant',
    semiMajorAu: 5.205,
    eccentricity: 0.049,
    orbitalPeriodDays: 4331,
    orbitalPeriodYears: 11.86,
    meanOrbitalSpeedKmS: 13.1,
    radiusKm: 69911,
    massEarth: 317.8,
    gravityMS2: 23.1,
    escapeSpeedKmS: 59.5,
    dayHours: 9.9,
    meanTempC: -110,
    axialTiltDeg: 3.13,
    inclinationDeg: 1.31,
    j2000MeanLongDeg: 34.4,
    moonsCount: 95,
    colorHex: '#F59E0B',
    glowRgb: '245, 158, 11',
    eli5Summary: 'King of Planets! Bigger than all other planets combined, spinning once every 9.9 hours and hosting ocean-world moon Europa!',
    nasaFact: 'Voyager/Cassini slingshot engine; NASA Europa Clipper finished Dec 2026 Earth assist en route for 2030 arrival.',
    majorMoons: [
      { name: 'Io', orbitRadiusFactor: 1.65, periodDays: 1.77, radiusKm: 1821.6, gravityMS2: 1.8, tempC: -155, colorHex: '#FACC15', fact: 'Most volcanically active body in the Solar System (400+ active volcanoes!).' },
      { name: 'Europa', orbitRadiusFactor: 2.15, periodDays: 3.55, radiusKm: 1560.8, gravityMS2: 1.31, tempC: -170, colorHex: '#E0F2FE', fact: 'Icy shell over global saltwater ocean (2× Earth ocean volume).' },
      { name: 'Ganymede', orbitRadiusFactor: 2.7, periodDays: 7.15, radiusKm: 2634.1, gravityMS2: 1.43, tempC: -160, colorHex: '#94A3B8', fact: 'Largest moon (bigger than Mercury!) with its own magnetic field.' },
      { name: 'Callisto', orbitRadiusFactor: 3.3, periodDays: 16.69, radiusKm: 2410.3, gravityMS2: 1.24, tempC: -155, colorHex: '#64748B', fact: 'Ancient heavily cratered icy crust with candidate deep ocean.' },
    ],
  },
  {
    id: 'saturn',
    name: 'Saturn',
    classification: 'Gas Giant',
    semiMajorAu: 9.582,
    eccentricity: 0.052,
    orbitalPeriodDays: 10747,
    orbitalPeriodYears: 29.42,
    meanOrbitalSpeedKmS: 9.7,
    radiusKm: 58232,
    massEarth: 95.16,
    gravityMS2: 9.0,
    escapeSpeedKmS: 35.5,
    dayHours: 10.7,
    meanTempC: -140,
    axialTiltDeg: 26.73,
    inclinationDeg: 2.49,
    j2000MeanLongDeg: 49.94,
    moonsCount: 146,
    colorHex: '#FDE047',
    glowRgb: '253, 224, 71',
    hasRings: true,
    eli5Summary: 'Ringed giant light enough to float in water! Surrounded by dazzling water-ice rings, geyser moon Enceladus, and hazy Titan.',
    nasaFact: 'Cassini-Huygens revealed liquid hydrocarbon lakes on Titan and hydrothermal organics erupting from Enceladus.',
    majorMoons: [
      { name: 'Mimas', orbitRadiusFactor: 1.65, periodDays: 0.94, radiusKm: 198.2, gravityMS2: 0.064, tempC: -200, colorHex: '#CBD5E1', fact: 'Carries huge 130 km Herschel Crater ("Death Star" look).' },
      { name: 'Enceladus', orbitRadiusFactor: 2.05, periodDays: 1.37, radiusKm: 252.1, gravityMS2: 0.113, tempC: -200, colorHex: '#FFFFFF', fact: 'South-polar ice geysers blast subsurface ocean plumes into E-ring.' },
      { name: 'Rhea', orbitRadiusFactor: 2.5, periodDays: 4.52, radiusKm: 763.8, gravityMS2: 0.264, tempC: -175, colorHex: '#94A3B8', fact: 'Second-largest Saturn moon, bright water-ice terrains.' },
      { name: 'Titan', orbitRadiusFactor: 3.15, periodDays: 15.94, radiusKm: 2574.7, gravityMS2: 1.35, tempC: -179, colorHex: '#F59E0B', fact: 'Only moon with dense N2 atmosphere + liquid methane/ethane rivers & NASA Dragonfly target!' },
    ],
  },
  {
    id: 'uranus',
    name: 'Uranus',
    classification: 'Ice Giant',
    semiMajorAu: 19.201,
    eccentricity: 0.047,
    orbitalPeriodDays: 30589,
    orbitalPeriodYears: 83.75,
    meanOrbitalSpeedKmS: 6.8,
    radiusKm: 25362,
    massEarth: 14.54,
    gravityMS2: 8.69,
    escapeSpeedKmS: 21.3,
    dayHours: -17.24,
    meanTempC: -195,
    axialTiltDeg: 97.77,
    inclinationDeg: 0.77,
    j2000MeanLongDeg: 313.23,
    moonsCount: 28,
    colorHex: '#67E8F9',
    glowRgb: '103, 232, 249',
    hasRings: true,
    eli5Summary: 'Ice giant knocked completely sideways (98° tilt!)—it literally rolls around the Sun on its side every 84 Earth years!',
    nasaFact: 'Methane red-light absorption gives cyan glow; 13 faint dark vertical rings & Miranda cliff canyons.',
    majorMoons: [
      { name: 'Miranda', orbitRadiusFactor: 1.85, periodDays: 1.41, radiusKm: 235.8, gravityMS2: 0.079, tempC: -213, colorHex: '#CBD5E1', fact: 'Verona Rupes: tallest cliff in Solar System (~20 km sheer drop!).' },
      { name: 'Titania', orbitRadiusFactor: 2.65, periodDays: 8.71, radiusKm: 788.4, gravityMS2: 0.367, tempC: -203, colorHex: '#94A3B8', fact: 'Largest Uranian moon scarred by fault valleys.' },
    ],
  },
  {
    id: 'neptune',
    name: 'Neptune',
    classification: 'Ice Giant',
    semiMajorAu: 30.047,
    eccentricity: 0.01,
    orbitalPeriodDays: 59800,
    orbitalPeriodYears: 163.7,
    meanOrbitalSpeedKmS: 5.4,
    radiusKm: 24622,
    massEarth: 17.15,
    gravityMS2: 11.15,
    escapeSpeedKmS: 23.5,
    dayHours: 16.11,
    meanTempC: -200,
    axialTiltDeg: 28.32,
    inclinationDeg: 1.77,
    j2000MeanLongDeg: 304.88,
    moonsCount: 16,
    colorHex: '#3B82F6',
    glowRgb: '59, 130, 246',
    eli5Summary: 'Windy deep-blue outpost 30× Earth-Sun distance with 2,100 km/h supersonic storms and backwards-orbiting icy moon Triton!',
    nasaFact: 'First planet discovered via pure mathematical gravity prediction before optical sighting (1846).',
    majorMoons: [
      { name: 'Triton', orbitRadiusFactor: 2.25, periodDays: 5.88, radiusKm: 1353.4, gravityMS2: 0.779, tempC: -235, colorHex: '#E0F2FE', fact: 'Retrograde captured Kuiper dwarf planet with active N2 geysers!' },
    ],
  },
  {
    id: 'pluto',
    name: 'Pluto (Kuiper)',
    classification: 'Dwarf Planet',
    semiMajorAu: 39.48,
    eccentricity: 0.244,
    orbitalPeriodDays: 90560,
    orbitalPeriodYears: 247.9,
    meanOrbitalSpeedKmS: 4.7,
    radiusKm: 1188.3,
    massEarth: 0.0022,
    gravityMS2: 0.62,
    escapeSpeedKmS: 1.21,
    dayHours: -153.3,
    meanTempC: -225,
    axialTiltDeg: 122.5,
    inclinationDeg: 17.16,
    j2000MeanLongDeg: 238.9,
    moonsCount: 5,
    colorHex: '#FCA5A5',
    glowRgb: '252, 165, 165',
    eli5Summary: 'Heart-glacier dwarf world inside the icy Kuiper Belt whose tilted oval path occasionally swings closer to the Sun than Neptune!',
    nasaFact: 'New Horizons (2015) revealed Sputnik Planitia nitrogen-ice glacier & binary-barycenter dance with Charon.',
    majorMoons: [
      { name: 'Charon', orbitRadiusFactor: 2.15, periodDays: 6.39, radiusKm: 606.0, gravityMS2: 0.288, tempC: -220, colorHex: '#94A3B8', fact: 'Half Pluto diameter — both orbit an external shared center of mass!' },
    ],
  },
];

export interface SolarSystemProbeSpec {
  id: string;
  name: string;
  agency: string;
  distanceAu: number;
  lightTimeLabel: string;
  speedKmS: number;
  milestone2026: string;
  angleDeg: number;
  zone: 'inner' | 'interplanetary' | 'interstellar';
}

export const SOLAR_SYSTEM_PROBES: SolarSystemProbeSpec[] = [
  {
    id: 'parker',
    name: 'Parker Solar Probe',
    agency: 'NASA',
    distanceAu: 0.04,
    lightTimeLabel: '20 sec',
    speedKmS: 190.8,
    milestone2026: 'Extended Solar Corona passes at ~687,000 km/h inside carbon heat shield.',
    angleDeg: 35,
    zone: 'inner',
  },
  {
    id: 'jwst-roman',
    name: 'JWST + Nancy Grace Roman',
    agency: 'NASA / ESA / CSA',
    distanceAu: 1.01,
    lightTimeLabel: '8m 25s (Sun)',
    speedKmS: 29.8,
    milestone2026: 'Both operate at Sun–Earth L2 (1.50M km): Roman launched Aug 30, 2026 & released Dec 2026 First Light!',
    angleDeg: 100,
    zone: 'inner',
  },
  {
    id: 'artemis-2',
    name: 'Artemis II (Orion Milestone)',
    agency: 'NASA / CSA',
    distanceAu: 1.002,
    lightTimeLabel: '1.3 sec (Earth–Moon)',
    speedKmS: 10.9,
    milestone2026: 'Crewed lunar flyby completed Apr 1–11, 2026 (Wiseman, Glover, Koch, Hansen).',
    angleDeg: 104,
    zone: 'inner',
  },
  {
    id: 'hera',
    name: 'ESA Hera (Didymos–Dimorphos)',
    agency: 'ESA',
    distanceAu: 1.64,
    lightTimeLabel: '13m 38s',
    speedKmS: 22.4,
    milestone2026: 'Arrived Nov 2026 at binary asteroid Didymos to inspect DART planetary defense crater!',
    angleDeg: 155,
    zone: 'interplanetary',
  },
  {
    id: 'europa-clipper',
    name: 'Europa Clipper',
    agency: 'NASA',
    distanceAu: 1.25,
    lightTimeLabel: '10m 24s',
    speedKmS: 34.2,
    milestone2026: 'Executed Dec 3, 2026 Earth Gravity-Assist Slingshot on final vector to Jupiter (Apr 2030)!',
    angleDeg: 112,
    zone: 'interplanetary',
  },
  {
    id: 'voyager-2',
    name: 'Voyager 2',
    agency: 'NASA JPL',
    distanceAu: 145.42,
    lightTimeLabel: '20h 09m',
    speedKmS: 15.4,
    milestone2026: 'Interstellar medium plasma & cosmic-ray survey across ~21.75 billion km.',
    angleDeg: 295,
    zone: 'interstellar',
  },
  {
    id: 'voyager-1',
    name: 'Voyager 1 (1 Light-Day!)',
    agency: 'NASA JPL',
    distanceAu: 173.45,
    lightTimeLabel: '24h 02m',
    speedKmS: 16.9,
    milestone2026: 'Nov 18, 2026: First human spacecraft in history to cross 1 Full Light-Day (~25.9B km)!',
    angleDeg: 215,
    zone: 'interstellar',
  },
];

export interface SolarBodyDynamicState {
  body: SolarSystemBodySpec;
  trueAnomalyRad: number;
  heliocentricAngleRad: number;
  distanceAu: number;
  distanceMillionKm: number;
  perihelionAu: number;
  aphelionAu: number;
  instantSpeedKmS: number;
  sunLightMinutes: number;
  hohmannDeltaVFromEarthKmS: number;
  hohmannTransferDays: number;
  inHabitableZone: boolean;
}

/**
 * Solves Kepler's Equation M = E - e*sin(E) iteratively (Newton-Raphson) to compute
 * instantaneous orbital position, Vis-Viva velocity, and Earth-to-target Hohmann transfer.
 */
export function calculateSolarSystemBodyState(
  bodyId: SolarBodyId,
  daysElapsed: number
): SolarBodyDynamicState {
  const body = SOLAR_SYSTEM_BODIES.find((b) => b.id === bodyId) ?? SOLAR_SYSTEM_BODIES[2];
  const a = body.semiMajorAu;
  const e = body.eccentricity;

  // Mean anomaly M [rad]
  const meanMotion = (2 * Math.PI) / body.orbitalPeriodDays;
  const phaseZero = (body.j2000MeanLongDeg * Math.PI) / 180;
  let M = (phaseZero + meanMotion * daysElapsed) % (2 * Math.PI);
  if (M < 0) M += 2 * Math.PI;

  // Newton-Raphson Kepler solver: E - e sin E = M
  let E = M;
  for (let iter = 0; iter < 6; iter++) {
    const f = E - e * Math.sin(E) - M;
    const fp = 1 - e * Math.cos(E);
    E -= f / Math.max(1e-6, fp);
  }

  // True anomaly nu & heliocentric radius r [AU]
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const trueAnomalyRad = Math.atan2(Math.sqrt(1 - e * e) * sinE, cosE - e);
  const distanceAu = a * (1 - e * cosE);
  const distanceMillionKm = distanceAu * 149.59787;

  const perihelionAu = a * (1 - e);
  const aphelionAu = a * (1 + e);

  // Vis-Viva equation around Sun: GM_sun in AU^3 -> km/s scaling (v_Earth_mean = 29.7847 km/s)
  const MU_SUN_KM3_S2 = 1.3271244e11;
  const AU_KM = 149597870.7;
  const rKm = distanceAu * AU_KM;
  const aKm = a * AU_KM;
  const instantSpeedKmS = Math.sqrt(Math.max(0, MU_SUN_KM3_S2 * (2 / rKm - 1 / aKm)));

  // One-way speed-of-light travel time from Sun [minutes]
  const sunLightMinutes = (distanceAu * 499.00478) / 60;

  // Coplanar circular approximation Hohmann transfer delta-v from Earth (1.0 AU) to semi-major axis a
  const r1Km = AU_KM;
  const r2Km = aKm;
  const v1 = Math.sqrt(MU_SUN_KM3_S2 / r1Km);
  const v2 = Math.sqrt(MU_SUN_KM3_S2 / r2Km);
  const aTransKm = 0.5 * (r1Km + r2Km);
  const vTrans1 = Math.sqrt(MU_SUN_KM3_S2 * (2 / r1Km - 1 / aTransKm));
  const vTrans2 = Math.sqrt(MU_SUN_KM3_S2 * (2 / r2Km - 1 / aTransKm));
  const hohmannDeltaVFromEarthKmS = Math.abs(vTrans1 - v1) + Math.abs(v2 - vTrans2);
  const hohmannTransferDays = 0.5 * Math.pow((1 + a) / 2, 1.5) * 365.25;

  const inHabitableZone = distanceAu >= 0.95 && distanceAu <= 1.67;

  return {
    body,
    trueAnomalyRad,
    heliocentricAngleRad: trueAnomalyRad + phaseZero * 0.25,
    distanceAu,
    distanceMillionKm,
    perihelionAu,
    aphelionAu,
    instantSpeedKmS,
    sunLightMinutes,
    hohmannDeltaVFromEarthKmS,
    hohmannTransferDays,
    inHabitableZone,
  };
}
