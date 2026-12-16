/**
 * Space Mission Astrodynamics (Porkchop, Artemis Lunar, ISS Rendezvous, O'Neill Gravity, JWST Shield, Dyson/Climate)
 * & Earth/Waves/Chaos/CFD Physics Models (Fourier-Heisenberg, Chaos/Lorenz, Seismic Tomography, Karman Vortices).
 */

export type PorkchopTargetId = 'mars' | 'moon' | 'venus' | 'europa';

export interface PorkchopMissionResult {
  targetLabel: string;
  departureC3Km2S2: number;
  arrivalVInfKmS: number;
  totalDeltaVKmS: number;
  phaseAlignmentScorePct: number;
  optimalFlightDays: number;
  windowStatus: 'OPTIMAL SYNODIC WINDOW' | 'HIGH-ENERGY TRANSFER' | 'OUT OF PHASE PENALTY';
}

/**
 * Evaluates interplanetary launch-window C3 energy and arrival hyperbolic excess across
 * departure date offset and flight duration (Porkchop Plot contour model).
 */
export function calculatePorkchopMission(
  target: PorkchopTargetId,
  departDayOffset: number,
  flightDays: number
): PorkchopMissionResult {
  const cfgs: Record<PorkchopTargetId, { label: string; minC3: number; optDays: number; arrBase: number; synodic: number }> = {
    mars: { label: 'Mars (1.52 AU)', minC3: 8.9, optDays: 259, arrBase: 2.65, synodic: 780 },
    moon: { label: 'Moon TLI (384,400 km)', minC3: -1.8, optDays: 3.5, arrBase: 0.85, synodic: 29.5 },
    venus: { label: 'Venus (0.72 AU)', minC3: 6.4, optDays: 146, arrBase: 2.71, synodic: 584 },
    europa: { label: 'Jupiter / Europa (5.2 AU)', minC3: 78.5, optDays: 980, arrBase: 5.65, synodic: 399 },
  };
  const cfg = cfgs[target] ?? cfgs.mars;
  const safeOffset = Math.max(-180, Math.min(180, departDayOffset));
  const safeFlight = Math.max(1, Math.min(1600, flightDays));

  // Synodic misalignment creates classic steep porkchop C3 ridge
  const angMisalign = (safeOffset / (cfg.synodic * 0.25));
  const flightSpread = (safeFlight - cfg.optDays) / Math.max(1.5, cfg.optDays * 0.45);
  const c3Penalty = 12 * (angMisalign * angMisalign) + 9 * (flightSpread * flightSpread);
  const departureC3Km2S2 = cfg.minC3 + (target === 'moon' ? c3Penalty * 0.12 : c3Penalty);

  const arrivalVInfKmS = cfg.arrBase * (1 + 0.28 * Math.abs(flightSpread) + 0.16 * Math.abs(angMisalign));
  // Earth parking LEO escape v_p ~ 7.78 km/s -> C3 injection dv = sqrt(v_esc^2 + max(0, C3)) - v_orb
  const vPark = 7.78;
  const vEsc = 11.0;
  const injDv = Math.sqrt(vEsc * vEsc + Math.max(-2.1, departureC3Km2S2)) - vPark;
  const totalDeltaVKmS = injDv + arrivalVInfKmS * (target === 'moon' ? 0.55 : 0.42);
  const phaseAlignmentScorePct = Math.max(5, Math.min(100, Math.exp(-0.18 * (angMisalign * angMisalign)) * 100));

  let windowStatus: PorkchopMissionResult['windowStatus'] = 'HIGH-ENERGY TRANSFER';
  if (phaseAlignmentScorePct > 82 && Math.abs(flightSpread) < 0.35) windowStatus = 'OPTIMAL SYNODIC WINDOW';
  else if (phaseAlignmentScorePct < 45) windowStatus = 'OUT OF PHASE PENALTY';

  return {
    targetLabel: cfg.label,
    departureC3Km2S2,
    arrivalVInfKmS,
    totalDeltaVKmS,
    phaseAlignmentScorePct,
    optimalFlightDays: cfg.optDays,
    windowStatus,
  };
}

export interface ArtemisLunarResult {
  tliDeltaVKmS: number;
  freeReturnSafe: boolean;
  lunarTouchdownSpeedMs: number;
  lunarTwr: number;
  remainingFuelTons: number;
  statusLabel: 'LUNAR TOUCHDOWN NOMINAL' | 'FREE-RETURN ABORT LOOP' | 'HARD CRATER IMPACT';
}

/**
 * Evaluates Apollo / Artemis Translunar Injection + Lunar Powered Descent under 1.622 m/s^2 gravity.
 */
export function calculateArtemisLunarMission(
  tliBurnKmS: number,
  descentThrustKn: number,
  descentAltM: number,
  propellantTons: number
): ArtemisLunarResult {
  const safeTli = Math.max(2.6, Math.min(3.6, tliBurnKmS));
  const safeThrust = Math.max(15, Math.min(120, descentThrustKn));
  const safeAlt = Math.max(500, Math.min(16000, descentAltM));
  const safeFuel = Math.max(0.8, Math.min(18, propellantTons));

  const gMoon = 1.622;
  const dryMassKg = 6800;
  const totalMassKg = dryMassKg + safeFuel * 1000;
  const lunarTwr = (safeThrust * 1000) / (totalMassKg * gMoon);
  const aNet = (safeThrust * 1000) / totalMassKg - gMoon;
  const minStopAltM = aNet > 0.2 ? (145 * 145) / (2 * aNet) : 9999;

  const ispSec = 311;
  const mDot = (safeThrust * 1000) / (ispSec * 9.80665);
  const fuelNeededTons = ((aNet > 0.2 ? 145 / aNet : 100) * mDot) / 1000;
  const remainingFuelTons = Math.max(0, safeFuel - fuelNeededTons);

  const lunarTouchdownSpeedMs =
    aNet <= 0.2 || remainingFuelTons <= 0.05 || safeAlt < minStopAltM * 0.72
      ? Math.sqrt(Math.max(40, 145 * 145 - Math.max(0, 2 * aNet * safeAlt)))
      : 1.4;

  const freeReturnSafe = safeTli >= 3.05 && safeTli <= 3.22;
  let statusLabel: ArtemisLunarResult['statusLabel'] = 'LUNAR TOUCHDOWN NOMINAL';
  if (lunarTouchdownSpeedMs > 5.0) statusLabel = 'HARD CRATER IMPACT';
  else if (!freeReturnSafe && safeTli < 3.05) statusLabel = 'FREE-RETURN ABORT LOOP';

  return {
    tliDeltaVKmS: safeTli,
    freeReturnSafe,
    lunarTouchdownSpeedMs,
    lunarTwr,
    remainingFuelTons,
    statusLabel,
  };
}

export interface OrbitalRendezvousResult {
  stationSpeedKmS: number;
  phasingDeltaHeightKm: number;
  catchupDegPerOrbit: number;
  orbitsToDock: number;
  rendezvousDeltaVMs: number;
  maneuverInsight: string;
}

/**
 * Clohessy-Wiltshire orbital phasing mechanics: lowering perigee speeds up angular catch-up
 * despite firing retro-burn backward!
 */
export function calculateOrbitalRendezvous(
  stationAltKm: number,
  phaseLagDeg: number,
  radialDropKm: number
): OrbitalRendezvousResult {
  const safeAlt = Math.max(250, Math.min(800, stationAltKm));
  const safeLag = Math.max(2, Math.min(180, phaseLagDeg));
  const safeDrop = Math.max(-80, Math.min(120, radialDropKm));

  const muEarth = 3.9860044e14;
  const rStation = (6371 + safeAlt) * 1000;
  const stationSpeedKmS = Math.sqrt(muEarth / rStation) / 1000;

  const tStation = 2 * Math.PI * Math.sqrt(Math.pow(rStation, 3) / muEarth);
  const rChaser = Math.max((6371 + 160) * 1000, rStation - safeDrop * 1000);
  const aTransfer = (rStation + rChaser) / 2;
  const tChaser = 2 * Math.PI * Math.sqrt(Math.pow(aTransfer, 3) / muEarth);

  // Positive catch-up when T_chaser < T_station (lower orbit!)
  const catchupDegPerOrbit = ((tStation - tChaser) / tStation) * 360;
  const orbitsToDock =
    Math.abs(catchupDegPerOrbit) > 0.05 ? Math.min(99, Math.abs(safeLag / catchupDegPerOrbit)) : 99;
  const rendezvousDeltaVMs = Math.abs(safeDrop) * 0.56 * 2; // two-impulse phasing + circularization

  let maneuverInsight = 'EQUAL PERIOD — ZERO RELATIVE CATCH-UP';
  if (safeDrop > 2) maneuverInsight = 'RETRO DROP TO LOWER ORBIT: SHORTER PERIOD CLOSES PHASE GAP!';
  else if (safeDrop < -2) maneuverInsight = 'HIGHER ORBIT SLOWER PERIOD: STATION PULLS FURTHER AHEAD!';

  return {
    stationSpeedKmS,
    phasingDeltaHeightKm: safeDrop,
    catchupDegPerOrbit,
    orbitsToDock,
    rendezvousDeltaVMs,
    maneuverInsight,
  };
}

export interface OneillHabitatResult {
  centripetalG: number;
  rimSpeedMs: number;
  coriolisCurveDeg: number;
  headToFootGradientPct: number;
  comfortVerdict: '1.0g EARTH-LIKE COMFORT' | 'MOTION SICKNESS HIGH RPM (> 4)' | 'LOW MICROGRAVITY';
}

/**
 * Evaluates O'Neill Cylinder rotating artificial gravity a_c = omega^2 * r and Coriolis drift.
 */
export function calculateOneillHabitat(radiusM: number, rpm: number, throwSpeedMs = 15): OneillHabitatResult {
  const r = Math.max(50, Math.min(4000, radiusM));
  const w = (Math.max(0.2, Math.min(10, rpm)) * 2 * Math.PI) / 60;

  const centripetalG = (w * w * r) / 9.80665;
  const rimSpeedMs = w * r;
  const coriolisCurveDeg = Math.min(45, (Math.atan((2 * w * 1.0) / Math.max(1, throwSpeedMs)) * 180) / Math.PI * 10);
  const headToFootGradientPct = (1.75 / r) * 100;

  let comfortVerdict: OneillHabitatResult['comfortVerdict'] = 'LOW MICROGRAVITY';
  if (rpm > 4.2) comfortVerdict = 'MOTION SICKNESS HIGH RPM (> 4)';
  else if (centripetalG >= 0.8 && centripetalG <= 1.2) comfortVerdict = '1.0g EARTH-LIKE COMFORT';

  return {
    centripetalG,
    rimSpeedMs,
    coriolisCurveDeg,
    headToFootGradientPct,
    comfortVerdict,
  };
}

export interface JwstThermalResult {
  layerTempsK: [number, number, number, number, number];
  mirrorTempK: number;
  miriCryoTempK: number;
  rejectionFactor: number;
  cryoOptimal: boolean;
}

/**
 * Models JWST 5-layer Kapton V-groove sunshield T^4 radiative step-down (383 K -> ~39 K)
 * and 6.7 K pulse-tube helium MIRI cryocooler.
 */
export function calculateJwstThermalShield(
  sunPitchAngleDeg: number,
  activeLayers: number,
  cryoCoolerPowerPct: number
): JwstThermalResult {
  const safeLayers = Math.max(1, Math.min(5, Math.round(activeLayers)));
  const safePitch = Math.max(-20, Math.min(50, sunPitchAngleDeg));
  const cosSun = Math.cos((Math.max(0, safePitch) * Math.PI) / 180);
  const tHot = 383 * Math.pow(Math.max(0.55, cosSun), 0.25);

  const layers: [number, number, number, number, number] = [tHot, tHot, tHot, tHot, tHot];
  for (let i = 1; i < 5; i++) {
    // Stefan-Boltzmann V-groove radiative step-down per decoupled membrane layer
    const activeDrop = i < safeLayers ? 0.56 : 0.96;
    layers[i] = Math.max(36, layers[i - 1] * activeDrop);
  }
  const mirrorTempK = Math.max(34, layers[4] * 0.92);
  const miriCryoTempK = Math.max(6.2, mirrorTempK - (Math.max(10, Math.min(100, cryoCoolerPowerPct)) / 100) * 34);

  return {
    layerTempsK: layers,
    mirrorTempK,
    miriCryoTempK,
    rejectionFactor: Math.pow(tHot / mirrorTempK, 4),
    cryoOptimal: mirrorTempK < 52 && miriCryoTempK <= 7.2,
  };
}

export interface DysonClimateResult {
  dysonPowerWatts: number;
  kardashevIndex: number;
  planetEquilibriumK: number;
  planetSurfaceK: number;
  greenhouseBoostK: number;
  regime: string;
}

/**
 * Computes solar Dyson-Swarm Kardashev power capture and planetary Stefan-Boltzmann + CO2 radiative balance.
 */
export function calculateDysonAndClimate(
  swarmCoveragePct: number,
  planetId: 'venus' | 'earth' | 'mars',
  albedo: number,
  greenhouseTau: number
): DysonClimateResult {
  const cov = Math.max(0.001, Math.min(100, swarmCoveragePct)) / 100;
  const L_sun = 3.828e26; // Watts
  const dysonPowerWatts = L_sun * cov;
  const kardashevIndex = (Math.log10(dysonPowerWatts) - 6) / 10; // Type I = 10^16 W, Type II = 10^26 W

  const solarIrradiance: Record<typeof planetId, number> = {
    venus: 2601,
    earth: 1361,
    mars: 586,
  };
  const S0 = solarIrradiance[planetId] ?? 1361;
  const sigma = 5.670374e-8;
  const safeAlbedo = Math.max(0.05, Math.min(0.85, albedo));
  const safeTau = Math.max(0, Math.min(90, greenhouseTau));

  const planetEquilibriumK = Math.pow((S0 * (1 - safeAlbedo)) / (4 * sigma), 0.25);
  // Single-layer gray radiative greenhouse scaling T_s = T_eq * (1 + 0.75 * tau)^0.25
  const planetSurfaceK = planetEquilibriumK * Math.pow(1 + 0.75 * safeTau, 0.25);
  const greenhouseBoostK = planetSurfaceK - planetEquilibriumK;

  const regime =
    planetSurfaceK > 380
      ? 'RUNAWAY GREENHOUSE FURNACE'
      : planetSurfaceK >= 268
      ? 'TEMPERATE LIQUID OCEAN ZONE'
      : 'SNOWBALL CRYOSPHERE';

  return {
    dysonPowerWatts,
    kardashevIndex,
    planetEquilibriumK,
    planetSurfaceK,
    greenhouseBoostK,
    regime,
  };
}

export interface WavePacketResult {
  deltaXRatio: number;
  deltaPRatio: number;
  uncertaintyProductHbarOver2: number;
  fourierSamples: number[];
  momentumSamples: number[];
}

/**
 * Evaluates Fourier harmonic synthesis (Square/Sawtooth) alongside Gaussian wave-packet
 * Heisenberg uncertainty reciprocity sigma_x * sigma_p >= hbar/2.
 */
export function calculateWavePacketUncertainty(
  harmonicsN: number,
  spatialWidthSig: number,
  preset: 'square' | 'sawtooth' | 'gaussian'
): WavePacketResult {
  const N = Math.max(1, Math.min(25, Math.round(harmonicsN)));
  const sigX = Math.max(0.2, Math.min(3.0, spatialWidthSig));
  const deltaPRatio = Math.max(0.5, 1.0 / sigX) * (preset === 'gaussian' ? 1.0 : 1 + 0.08 * Math.log(N + 1));
  const uncertaintyProductHbarOver2 = Math.max(1.0, sigX * deltaPRatio);

  const fourierSamples: number[] = [];
  const momentumSamples: number[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = -Math.PI + (i / 60) * 2 * Math.PI;
    if (preset === 'gaussian') {
      fourierSamples.push(Math.exp(-(x * x) / (2 * sigX * sigX)));
    } else {
      let sum = 0;
      for (let k = 1; k <= N; k++) {
        if (preset === 'square') {
          const n = 2 * k - 1;
          sum += (4 / (Math.PI * n)) * Math.sin(n * x);
        } else {
          sum += (2 / Math.PI) * ((k % 2 === 1 ? 1 : -1) / k) * Math.sin(k * x);
        }
      }
      fourierSamples.push(sum);
    }

    const p = -4 + (i / 60) * 8;
    momentumSamples.push(Math.exp(-(p * p) / (2 * deltaPRatio * deltaPRatio)));
  }

  return {
    deltaXRatio: sigX,
    deltaPRatio,
    uncertaintyProductHbarOver2,
    fourierSamples,
    momentumSamples,
  };
}

export interface ChaosResult {
  lyapunovExponentPerS: number;
  divergenceMeters: number;
  chaoticOnset: boolean;
  lorenzTrajectory: { x: number; y: number; z: number }[];
}

/**
 * Integrates Lorenz 3D strange attractor via RK4/Euler steps and estimates deterministic
 * chaos divergence between neighboring initial conditions.
 */
export function calculateChaosStep(
  rhoLorenz: number,
  initialPerturbExp: number,
  durationSec: number
): ChaosResult {
  const rho = Math.max(10, Math.min(45, rhoLorenz));
  const sigma = 10;
  const beta = 8 / 3;
  const safeT = Math.max(1, Math.min(25, durationSec));

  const lyapunovExponentPerS = rho > 24.74 ? 0.9056 * ((rho - 24) / 4.0) : -0.15;
  const eps0 = Math.pow(10, Math.max(-7, Math.min(-2, initialPerturbExp)));
  const divergenceMeters = Math.min(35, eps0 * Math.exp(Math.max(0, lyapunovExponentPerS) * safeT));

  const lorenzTrajectory: { x: number; y: number; z: number }[] = [];
  let x = 1.0, y = 1.0, z = 1.0;
  const dt = 0.015;
  for (let i = 0; i < 320; i++) {
    const dx = sigma * (y - x);
    const dy = x * (rho - z) - y;
    const dz = x * y - beta * z;
    x += dx * dt;
    y += dy * dt;
    z += dz * dt;
    lorenzTrajectory.push({ x, y, z });
  }

  return {
    lyapunovExponentPerS,
    divergenceMeters,
    chaoticOnset: rho > 24.74,
    lorenzTrajectory,
  };
}

export interface SeismicTomographyResult {
  waveType: 'P' | 'S';
  angularDistDeg: number;
  inShadowZone: boolean;
  travelTimeMin: number;
  coreTransmissionStatus: string;
}

/**
 * Evaluates seismic P-wave (104-140 deg refraction shadow) and S-wave (>104 deg full liquid outer-core shear shadow).
 */
export function calculateSeismicTomography(waveType: 'P' | 'S', angularDistDeg: number): SeismicTomographyResult {
  const ang = Math.max(10, Math.min(180, angularDistDeg));
  const inShadowZone = waveType === 'S' ? ang > 104 : ang >= 104 && ang <= 140;
  const speedScale = waveType === 'P' ? 1.0 : 1.72;
  const chordKm = 2 * 6371 * Math.sin(((ang * Math.PI) / 180) / 2);
  const travelTimeMin = (chordKm / (640 / speedScale)) * (ang > 104 ? 1.15 : 1.0);

  const coreTransmissionStatus =
    waveType === 'S' && ang > 104
      ? 'BLOCKED BY LIQUID OUTER IRON CORE (μ = 0 SHEAR SHADOW)'
      : waveType === 'P' && ang >= 104 && ang <= 140
      ? 'GUTENBERG P-WAVE CORE-MANTLE REFRACTION SHADOW (104°–140°)'
      : waveType === 'P' && ang > 140
      ? 'REFRACTED PKP / PKIKP WAVE THROUGH SOLID INNER CORE'
      : 'DIRECT MANTLE SEISMIC ARRIVAL';

  return {
    waveType,
    angularDistDeg: ang,
    inShadowZone,
    travelTimeMin,
    coreTransmissionStatus,
  };
}

export interface FluidVortexResult {
  reynoldsNumber: number;
  strouhalNumber: number;
  sheddingFreqHz: number;
  dragCoefficientCd: number;
  wakeRegime: 'CREEPING / LAMINAR ATTACHED' | 'VON KARMAN VORTEX STREET' | 'TURBULENT SEPARATED WAKE';
}

/**
 * Computes cylinder/airfoil Reynolds number Re = VD/nu and von Karman vortex shedding frequency f = St*V/D.
 */
export function calculateFluidVortexStreet(
  flowSpeedMs: number,
  obstacleDiameterM: number,
  viscosityScale: number
): FluidVortexResult {
  const v = Math.max(0.2, Math.min(50, flowSpeedMs));
  const d = Math.max(0.05, Math.min(2.0, obstacleDiameterM));
  const nu = 1.5e-5 * Math.max(0.2, Math.min(100, viscosityScale));

  const reynoldsNumber = (v * d) / nu;
  const strouhalNumber = reynoldsNumber < 47 ? 0 : Math.min(0.22, 0.212 * (1 - 21.2 / Math.max(48, reynoldsNumber)));
  const sheddingFreqHz = (strouhalNumber * v) / d;
  const dragCoefficientCd = reynoldsNumber < 10 ? 4.5 : reynoldsNumber < 1000 ? 1.35 : reynoldsNumber > 3e5 ? 0.38 : 1.18;

  let wakeRegime: FluidVortexResult['wakeRegime'] = 'CREEPING / LAMINAR ATTACHED';
  if (reynoldsNumber >= 47 && reynoldsNumber <= 3e5) wakeRegime = 'VON KARMAN VORTEX STREET';
  else if (reynoldsNumber > 3e5) wakeRegime = 'TURBULENT SEPARATED WAKE';

  return {
    reynoldsNumber,
    strouhalNumber,
    sheddingFreqHz,
    dragCoefficientCd,
    wakeRegime,
  };
}

export interface DoublePendulumFrame {
  t: number;
  x1A: number;
  y1A: number;
  x2A: number;
  y2A: number;
  x1B: number;
  y1B: number;
  x2B: number;
  y2B: number;
  separationM: number;
}

export interface DoublePendulumResult {
  frames: DoublePendulumFrame[];
  peakTipSeparationM: number;
  meanAngularSpeedRadS: number;
  chaosActive: boolean;
}

/**
 * Integrates coupled Lagrangian Euler equations for twin double pendulums separated
 * by 10^perturbExp degrees to visualize sensitive dependence on initial conditions.
 */
export function calculateDoublePendulumChaos(
  initialAngleDeg: number,
  massRatio: number,
  perturbExp: number
): DoublePendulumResult {
  const g = 9.81;
  const L1 = 1.0;
  const L2 = 0.9;
  const m1 = 1.0;
  const m2 = Math.max(0.2, Math.min(4.0, massRatio));
  const th0 = (Math.max(15, Math.min(175, initialAngleDeg)) * Math.PI) / 180;
  const epsRad = (Math.pow(10, Math.max(-6, Math.min(0.5, perturbExp))) * Math.PI) / 180;

  const stepPendulum = (s: [number, number, number, number], h: number): [number, number, number, number] => {
    const deriv = ([t1, t2, w1, w2]: [number, number, number, number]): [number, number, number, number] => {
      const del = t1 - t2;
      const den = 2 * m1 + m2 - m2 * Math.cos(2 * t1 - 2 * t2);
      const dw1 =
        (-g * (2 * m1 + m2) * Math.sin(t1) -
          m2 * g * Math.sin(t1 - 2 * t2) -
          2 * Math.sin(del) * m2 * (w2 * w2 * L2 + w1 * w1 * L1 * Math.cos(del))) /
        (L1 * den);
      const dw2 =
        (2 *
          Math.sin(del) *
          (w1 * w1 * L1 * (m1 + m2) + g * (m1 + m2) * Math.cos(t1) + w2 * w2 * L2 * m2 * Math.cos(del))) /
        (L2 * den);
      return [w1, w2, dw1, dw2];
    };
    const k1 = deriv(s);
    const s2: [number, number, number, number] = [s[0] + 0.5 * h * k1[0], s[1] + 0.5 * h * k1[1], s[2] + 0.5 * h * k1[2], s[3] + 0.5 * h * k1[3]];
    const k2 = deriv(s2);
    const s3: [number, number, number, number] = [s[0] + 0.5 * h * k2[0], s[1] + 0.5 * h * k2[1], s[2] + 0.5 * h * k2[2], s[3] + 0.5 * h * k2[3]];
    const k3 = deriv(s3);
    const s4: [number, number, number, number] = [s[0] + h * k3[0], s[1] + h * k3[1], s[2] + h * k3[2], s[3] + h * k3[3]];
    const k4 = deriv(s4);
    return [
      s[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      s[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
      s[2] + (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
      s[3] + (h / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]),
    ];
  };

  let stA: [number, number, number, number] = [th0, th0 * 0.9, 0, 0];
  let stB: [number, number, number, number] = [th0 + epsRad, th0 * 0.9, 0, 0];
  const frames: DoublePendulumFrame[] = [];
  const dt = 0.032;
  const steps = 360;
  let peakSep = 0;
  let sumOmega = 0;

  for (let i = 0; i < steps; i++) {
    const x1A = L1 * Math.sin(stA[0]);
    const y1A = L1 * Math.cos(stA[0]);
    const x2A = x1A + L2 * Math.sin(stA[1]);
    const y2A = y1A + L2 * Math.cos(stA[1]);

    const x1B = L1 * Math.sin(stB[0]);
    const y1B = L1 * Math.cos(stB[0]);
    const x2B = x1B + L2 * Math.sin(stB[1]);
    const y2B = y1B + L2 * Math.cos(stB[1]);

    const sep = Math.hypot(x2A - x2B, y2A - y2B);
    if (sep > peakSep) peakSep = sep;
    sumOmega += Math.abs(stA[2]) + Math.abs(stA[3]);

    frames.push({ t: i * dt, x1A, y1A, x2A, y2A, x1B, y1B, x2B, y2B, separationM: sep });
    stA = stepPendulum(stA, dt);
    stB = stepPendulum(stB, dt);
  }

  return {
    frames,
    peakTipSeparationM: peakSep,
    meanAngularSpeedRadS: sumOmega / (steps * 2),
    chaosActive: initialAngleDeg >= 55 || peakSep > 0.25,
  };
}

export interface AirfoilLiftResult {
  aoaDeg: number;
  camberPct: number;
  liftCoeffCl: number;
  dragCoeffCd: number;
  liftToDragRatio: number;
  stallMarginDeg: number;
  flowRegime: 'ATTACHED LAMINAR LIFT' | 'PEAK L/D CRUISE' | 'BOUNDARY SEPARATION' | 'DEEP AERODYNAMIC STALL';
  polarCurve: { deg: number; cl: number }[];
}

/**
 * Computes NACA-cambered airfoil lift polar CL(alpha), induced+parasitic drag CD, and stall transition.
 */
export function calculateAirfoilLiftPolar(
  aoaDeg: number,
  camberPct: number,
  airspeedMs: number
): AirfoilLiftResult {
  const safeAoa = Math.max(-10, Math.min(28, aoaDeg));
  const safeCamber = Math.max(0, Math.min(8, camberPct));
  const safeV = Math.max(5, Math.min(120, airspeedMs));
  const stallDeg = 14.5 + safeCamber * 0.35;

  const evalCl = (deg: number) => {
    const aRad = ((deg + safeCamber * 1.1) * Math.PI) / 180;
    const clLinear = 2 * Math.PI * aRad;
    if (deg <= stallDeg) return clLinear;
    const over = deg - stallDeg;
    const drop = Math.exp(-over * 0.14);
    return clLinear * drop + 0.85 * Math.sin((2 * deg * Math.PI) / 180) * (1 - drop);
  };

  const liftCoeffCl = evalCl(safeAoa);
  const stallDropFactor = safeAoa > stallDeg ? (safeAoa - stallDeg) * 0.045 : 0;
  const cd0 = 0.012 + (safeV < 15 ? 0.006 : 0);
  const dragCoeffCd = cd0 + 0.045 * liftCoeffCl * liftCoeffCl + stallDropFactor;
  const liftToDragRatio = liftCoeffCl / Math.max(0.005, dragCoeffCd);
  const stallMarginDeg = stallDeg - safeAoa;

  let flowRegime: AirfoilLiftResult['flowRegime'] = 'ATTACHED LAMINAR LIFT';
  if (safeAoa > stallDeg) flowRegime = 'DEEP AERODYNAMIC STALL';
  else if (safeAoa > stallDeg - 3.0) flowRegime = 'BOUNDARY SEPARATION';
  else if (liftToDragRatio > 14 && safeAoa >= 2) flowRegime = 'PEAK L/D CRUISE';

  const polarCurve: { deg: number; cl: number }[] = [];
  for (let d = -8; d <= 26; d += 2) {
    polarCurve.push({ deg: d, cl: evalCl(d) });
  }

  return {
    aoaDeg: safeAoa,
    camberPct: safeCamber,
    liftCoeffCl,
    dragCoeffCd,
    liftToDragRatio,
    stallMarginDeg,
    flowRegime,
    polarCurve,
  };
}
