export interface RocketEngineSpec {
  id: string;
  agency: 'SpaceX' | 'NASA' | 'ISRO' | 'ESA' | 'JAXA' | 'CNSA';
  country: string;
  name: string;
  vehicle: string;
  propellant: string;
  cycle: string;
  thrustSlKn: number;
  thrustVacKn: number;
  ispSlSec: number;
  ispVacSec: number;
  chamberPressureMpa: number;
  accentHex: string;
  highlight: string;
}

export const ROCKET_ENGINES: RocketEngineSpec[] = [
  {
    id: 'merlin-1d',
    agency: 'SpaceX',
    country: 'USA',
    name: 'Merlin 1D+',
    vehicle: 'Falcon 9 / Falcon Heavy',
    propellant: 'RP-1 Kerosene / LOX',
    cycle: 'Gas-Generator (Pintle)',
    thrustSlKn: 845,
    thrustVacKn: 981,
    ispSlSec: 282,
    ispVacSec: 311,
    chamberPressureMpa: 9.7,
    accentHex: '#00E5FF',
    highlight: 'World record reusable orbital booster engine; 9 cluster powers Falcon 9.',
  },
  {
    id: 'raptor-3',
    agency: 'SpaceX',
    country: 'USA',
    name: 'Raptor 3',
    vehicle: 'Starship / Super Heavy',
    propellant: 'Liquid Methane / LOX',
    cycle: 'Full-Flow Staged Combustion',
    thrustSlKn: 2746,
    thrustVacKn: 2950,
    ispSlSec: 327,
    ispVacSec: 350,
    chamberPressureMpa: 35.0,
    accentHex: '#38BDF8',
    highlight: 'Highest chamber pressure (350 bar) operational rocket engine ever built.',
  },
  {
    id: 'rs-25',
    agency: 'NASA',
    country: 'USA',
    name: 'RS-25 (SSME)',
    vehicle: 'Space Shuttle / Artemis SLS',
    propellant: 'LH₂ / LOX',
    cycle: 'Fuel-Rich Staged Combustion',
    thrustSlKn: 1860,
    thrustVacKn: 2279,
    ispSlSec: 366,
    ispVacSec: 452,
    chamberPressureMpa: 20.6,
    accentHex: '#60A5FA',
    highlight: 'Ultra-high Hydrolox efficiency (452 s Isp) powering Artemis Moon missions.',
  },
  {
    id: 'f-1',
    agency: 'NASA',
    country: 'USA',
    name: 'Rocketdyne F-1',
    vehicle: 'Saturn V Apollo',
    propellant: 'RP-1 Kerosene / LOX',
    cycle: 'Gas-Generator',
    thrustSlKn: 6770,
    thrustVacKn: 7770,
    ispSlSec: 263,
    ispVacSec: 304,
    chamberPressureMpa: 7.0,
    accentHex: '#FBBF24',
    highlight: 'Colossal 6.77 MN single-chamber engine; 5 F-1s lifted Apollo to the Moon.',
  },
  {
    id: 'ce-20',
    agency: 'ISRO',
    country: 'India',
    name: 'CE-20 Cryogenic',
    vehicle: 'LVM3 (Chandrayaan-3)',
    propellant: 'LH₂ / LOX',
    cycle: 'Gas-Generator Cryo',
    thrustSlKn: 186,
    thrustVacKn: 200,
    ispSlSec: 340,
    ispVacSec: 442,
    chamberPressureMpa: 6.0,
    accentHex: '#FF9933',
    highlight: 'India’s indigenous high-efficiency upper stage that placed Chandrayaan-3 at the Moon.',
  },
  {
    id: 'sce-200',
    agency: 'ISRO',
    country: 'India',
    name: 'SCE-200 Semicryo',
    vehicle: 'LVM3 Boosted / Next-Gen NGLV',
    propellant: 'Isrosene (RP-1) / LOX',
    cycle: 'Oxidizer-Rich Staged Combustion',
    thrustSlKn: 1820,
    thrustVacKn: 2000,
    ispSlSec: 298,
    ispVacSec: 335,
    chamberPressureMpa: 21.2,
    accentHex: '#F59E0B',
    highlight: '2,000 kN staged-combustion booster engine upgrading India’s heavy-lift payload.',
  },
  {
    id: 'vulcain-2',
    agency: 'ESA',
    country: 'Europe',
    name: 'Vulcain 2.1',
    vehicle: 'Ariane 6 Core Stage',
    propellant: 'LH₂ / LOX',
    cycle: 'Gas-Generator',
    thrustSlKn: 960,
    thrustVacKn: 1350,
    ispSlSec: 318,
    ispVacSec: 432,
    chamberPressureMpa: 11.7,
    accentHex: '#C084FC',
    highlight: 'European heavy-lift core cryo engine built for Kourou equatorial launches.',
  },
  {
    id: 'le-9',
    agency: 'JAXA',
    country: 'Japan',
    name: 'LE-9',
    vehicle: 'H3 Launch Vehicle',
    propellant: 'LH₂ / LOX',
    cycle: 'Expander Bleed Cycle',
    thrustSlKn: 1220,
    thrustVacKn: 1471,
    ispSlSec: 335,
    ispVacSec: 425,
    chamberPressureMpa: 10.0,
    accentHex: '#F43F5E',
    highlight: 'World’s first large-thrust expander bleed cycle engine—eliminates preburner failure modes.',
  },
  {
    id: 'yf-100',
    agency: 'CNSA',
    country: 'China',
    name: 'YF-100',
    vehicle: 'Long March 5 / 7 / 8',
    propellant: 'Kerosene / LOX',
    cycle: 'Oxidizer-Rich Staged Combustion',
    thrustSlKn: 1200,
    thrustVacKn: 1340,
    ispSlSec: 300,
    ispVacSec: 335,
    chamberPressureMpa: 18.0,
    accentHex: '#EF4444',
    highlight: 'High-pressure Chinese staged-combustion workhorse lifting Tiangong space station modules.',
  },
];

const G0_STANDARD = 9.80665;

export interface RocketPropulsionResult {
  effectiveExhaustMs: number;
  effectiveIspSec: number;
  effectiveThrustKn: number;
  massFlowKgS: number;
  deltaVKmS: number;
  twr: number;
  ambientPressureAtm: number;
  expansionRegime: 'OVEREXPANDED' | 'OPTIMUM' | 'UNDEREXPANDED';
  reachesLeo: boolean;
}

/**
 * Evaluates rocket nozzle ambient expansion, propellant mass flow m_dot = F / (Isp * g0),
 * thrust-to-weight ratio, and Tsiolkovsky single-stage delta-v = Isp * g0 * ln(m0 / mf).
 */
export function calculateRocketPropulsion(
  engine: RocketEngineSpec,
  throttlePct: number,
  altitudeKm: number,
  massRatio: number,
  launchMassTons: number
): RocketPropulsionResult {
  const safeThrottle = Math.max(0.2, Math.min(1.1, throttlePct / 100));
  const safeAlt = Math.max(0, Math.min(120, altitudeKm));
  const safeMassRatio = Math.max(1.1, massRatio);

  // Barometric scale height ~8.5 km
  const ambientPressureAtm = Math.exp(-safeAlt / 8.5);
  const vacuumBlend = 1 - ambientPressureAtm;

  const effectiveIspSec = engine.ispSlSec + (engine.ispVacSec - engine.ispSlSec) * vacuumBlend;
  const effectiveThrustKn = (engine.thrustSlKn + (engine.thrustVacKn - engine.thrustSlKn) * vacuumBlend) * safeThrottle;

  const effectiveExhaustMs = effectiveIspSec * G0_STANDARD;
  const massFlowKgS = (effectiveThrustKn * 1000) / effectiveExhaustMs;
  const deltaVKmS = (effectiveExhaustMs * Math.log(safeMassRatio)) / 1000;
  const twr = (effectiveThrustKn * 1000) / (Math.max(5, launchMassTons) * 1000 * G0_STANDARD);

  const expansionRegime: RocketPropulsionResult['expansionRegime'] =
    safeAlt < 10 ? 'OVEREXPANDED' : safeAlt < 30 ? 'OPTIMUM' : 'UNDEREXPANDED';

  return {
    effectiveExhaustMs,
    effectiveIspSec,
    effectiveThrustKn,
    massFlowKgS,
    deltaVKmS,
    twr,
    ambientPressureAtm,
    expansionRegime,
    reachesLeo: deltaVKmS >= 7.8,
  };
}

export type JetCycleType = 'turbofan' | 'afterburner' | 'ramjet' | 'scramjet';

export interface AeroAndJetResult {
  mach: number;
  speedOfSoundMs: number;
  airspeedMs: number;
  airspeedKmh: number;
  airDensityKgM3: number;
  dynamicPressureKpa: number;
  machConeDeg: number | null;
  liftKn: number;
  dragKn: number;
  liftToDragRatio: number;
  stalled: boolean;
  stagnationTempK: number;
  jetEfficiencyPct: number;
  jetOperationalNote: string;
}

/**
 * Evaluates compressible aerodynamics (Mach cone, transonic wave drag rise, stall,
 * Max-Q dynamic pressure, stagnation heating) and air-breathing jet engine envelope.
 */
export function calculateAeroAndJet(
  mach: number,
  altitudeKm: number,
  angleOfAttackDeg: number,
  wingAreaM2: number,
  jetCycle: JetCycleType
): AeroAndJetResult {
  const safeMach = Math.max(0.15, Math.min(8.0, mach));
  const safeAlt = Math.max(0, Math.min(35, altitudeKm));

  // ISA temperature & speed of sound a = sqrt(gamma * R * T)
  const ambientTempK = safeAlt <= 11 ? 288.15 - 6.5 * safeAlt : 216.65;
  const speedOfSoundMs = Math.sqrt(1.4 * 287.05 * ambientTempK);
  const airspeedMs = safeMach * speedOfSoundMs;
  const airspeedKmh = airspeedMs * 3.6;

  // Approximate ISA air density (kg/m^3)
  const airDensityKgM3 = 1.225 * Math.exp(-safeAlt / 7.6);
  const dynamicPressurePa = 0.5 * airDensityKgM3 * airspeedMs * airspeedMs;
  const dynamicPressureKpa = dynamicPressurePa / 1000;

  const machConeDeg = safeMach > 1.0 ? (Math.asin(1 / safeMach) * 180) / Math.PI : null;

  // Lift & Drag model with stall > 15 deg and transonic drag divergence (M 0.85..1.25)
  const alphaRad = (angleOfAttackDeg * Math.PI) / 180;
  const stalled = Math.abs(angleOfAttackDeg) > 15;
  const clBase = 2 * Math.PI * alphaRad;
  const prandtlGlauertBoost =
    safeMach < 0.88 ? 1 / Math.sqrt(1 - safeMach * safeMach) : 1 / Math.sqrt(Math.max(0.2, Math.abs(safeMach * safeMach - 1)));
  const cl = stalled
    ? clBase * 0.45 * Math.sign(clBase || 1)
    : Math.min(1.65, clBase * Math.min(1.8, 0.75 + 0.25 * prandtlGlauertBoost));

  const cdZero = 0.022;
  const waveDrag =
    safeMach >= 0.82 ? 0.085 * Math.exp(-Math.pow(safeMach - 1.12, 2) / 0.14) + 0.025 * Math.min(2, safeMach - 0.82) : 0;
  const inducedDrag = (cl * cl) / (Math.PI * 6.5 * 0.82) + (stalled ? 0.22 : 0);
  const cd = cdZero + waveDrag + inducedDrag;

  const liftKn = (dynamicPressurePa * wingAreaM2 * cl) / 1000;
  const dragKn = (dynamicPressurePa * wingAreaM2 * cd) / 1000;
  const liftToDragRatio = cl / Math.max(0.01, cd);

  // Stagnation aerodynamic heating T0 = T * (1 + (gamma - 1)/2 * M^2)
  const stagnationTempK = ambientTempK * (1 + 0.2 * safeMach * safeMach);

  let jetEfficiencyPct = 0;
  let jetOperationalNote = '';
  if (jetCycle === 'turbofan') {
    jetEfficiencyPct = safeMach <= 1.2 ? Math.max(25, 96 - Math.abs(safeMach - 0.82) * 45) : Math.max(0, 45 - (safeMach - 1.2) * 40);
    jetOperationalNote =
      safeMach > 1.35 ? 'Compressor surge / supersonic shock chokes subsonic fan blades!' : 'Optimal high-bypass efficiency (B787/A350 cruise regime).';
  } else if (jetCycle === 'afterburner') {
    jetEfficiencyPct = safeMach <= 3.0 ? Math.max(30, 88 - Math.abs(safeMach - 1.8) * 26) : Math.max(0, 40 - (safeMach - 3.0) * 35);
    jetOperationalNote =
      safeMach > 3.1 ? 'Turbine blades exceed melting temperature (>1,900 K)!' : 'Afterburner reheats exhaust for supersonic fighter Mach 1.2–2.5 flight.';
  } else if (jetCycle === 'ramjet') {
    jetEfficiencyPct = safeMach < 1.8 ? Math.max(0, safeMach * 25) : safeMach <= 5.5 ? 92 - Math.abs(safeMach - 3.5) * 12 : Math.max(5, 65 - (safeMach - 5.5) * 25);
    jetOperationalNote =
      safeMach < 1.8 ? 'Cannot compress air stationary—needs booster acceleration past Mach 1.8!' : 'Moving shocks compress intake air down to subsonic burn with zero moving turbines.';
  } else {
    jetEfficiencyPct = safeMach < 4.5 ? Math.max(0, (safeMach / 4.5) * 35) : Math.min(95, 70 + (safeMach - 4.5) * 7);
    jetOperationalNote =
      safeMach < 4.5 ? 'Flameout / Unstart: air too slow for supersonic combustion!' : 'Supersonic combustion ramjet (X-43 / BrahMos-II Mach 5–8 frontier).';
  }

  return {
    mach: safeMach,
    speedOfSoundMs,
    airspeedMs,
    airspeedKmh,
    airDensityKgM3,
    dynamicPressureKpa,
    machConeDeg,
    liftKn,
    dragKn,
    liftToDragRatio,
    stalled,
    stagnationTempK,
    jetEfficiencyPct,
    jetOperationalNote,
  };
}

export interface PayloadSpec {
  id: string;
  name: string;
  agency: string;
  massTons: number;
  category: 'Crewed' | 'Deep Space' | 'Constellation' | 'Heavy Cargo';
  summary: string;
}

export const PAYLOAD_CATALOG: PayloadSpec[] = [
  {
    id: 'chandrayaan-3',
    name: 'Chandrayaan-3 Moon Lander',
    agency: 'ISRO (India)',
    massTons: 3.9,
    category: 'Deep Space',
    summary: '3.9-ton lunar south-pole lander & Pragyan rover delivered by LVM3 CE-20.',
  },
  {
    id: 'jwst',
    name: 'James Webb Space Telescope',
    agency: 'NASA / ESA / CSA',
    massTons: 6.2,
    category: 'Deep Space',
    summary: '6.5 m origami gold-beryllium mirror orbiting L2 (1.5 million km away).',
  },
  {
    id: 'crew-dragon',
    name: 'Crew Dragon / Gaganyaan Capsule',
    agency: 'SpaceX / ISRO',
    massTons: 12.5,
    category: 'Crewed',
    summary: 'Pressurized astronaut capsule with heat shield & orbital maneuvering thrusters.',
  },
  {
    id: 'starlink-batch',
    name: '60-Satellite Broadband Stack',
    agency: 'SpaceX / OneWeb',
    massTons: 16.5,
    category: 'Constellation',
    summary: 'Flat-packed orbital deployment dispenser releasing dozens of satellites at once.',
  },
  {
    id: 'starship-cargo',
    name: 'Lunar Habitat / Mega-Cargo',
    agency: 'Artemis / Starship',
    massTons: 85.0,
    category: 'Heavy Cargo',
    summary: 'Heavy interplanetary module demanding cluster thrust & multi-stage orbital boost.',
  },
];

export interface OrbitTargetSpec {
  id: 'leo' | 'gto' | 'lunar' | 'mars';
  label: string;
  altitudeKm: number;
  requiredDeltaVKmS: number; // includes ~1.5 km/s gravity+drag ascent loss
}

export const ORBIT_TARGETS: OrbitTargetSpec[] = [
  { id: 'leo', label: 'Low Earth Orbit (400 km ISS)', altitudeKm: 400, requiredDeltaVKmS: 9.3 },
  { id: 'gto', label: 'Geostationary Transfer (35,786 km)', altitudeKm: 35786, requiredDeltaVKmS: 11.8 },
  { id: 'lunar', label: 'Moon Transfer (TLI 384,400 km)', altitudeKm: 384400, requiredDeltaVKmS: 13.1 },
  { id: 'mars', label: 'Mars Injection (TMI Deep Space)', altitudeKm: 54600000, requiredDeltaVKmS: 13.7 },
];

export interface RocketMissionResult {
  clusterThrustSlKn: number;
  clusterThrustVacKn: number;
  padTotalMassTons: number;
  liftoffTwr: number;
  massFractionPct: number;
  payloadFractionPct: number;
  twoStageDeltaVKmS: number;
  requiredDeltaVKmS: number;
  canLiftoffPad: boolean;
  payloadDelivered: boolean;
  maxRecommendedPayloadTons: number;
}

/**
 * Evaluates full two-stage Rocket Centre + Payload Centre mission viability
 * combining booster cluster liftoff TWR (>= 1.15) with Tsiolkovsky 2-stage Δv.
 */
export function calculateRocketMissionPayload(
  engine: RocketEngineSpec,
  clusterCount: number,
  propellantTons: number,
  payloadTons: number,
  orbitTarget: OrbitTargetSpec
): RocketMissionResult {
  const safeClusters = Math.max(1, Math.min(33, Math.round(clusterCount)));
  const safeProp = Math.max(20, propellantTons);
  const safePayload = Math.max(0.5, payloadTons);

  // Two-stage aerospace mass fractions: ~6.5% booster tank dry, ~4.5% upper-stage dry + large vac nozzle bell
  const s1Prop = safeProp * 0.75;
  const s2Prop = safeProp * 0.25;
  const s1Dry = s1Prop * 0.065;
  const s2Dry = s2Prop * 0.045;
  const stageDryTons = s1Dry + s2Dry;
  const padTotalMassTons = safeProp + stageDryTons + safePayload;

  const clusterThrustSlKn = engine.thrustSlKn * safeClusters;
  const clusterThrustVacKn = engine.thrustVacKn * safeClusters;
  const liftoffTwr = (clusterThrustSlKn * 1000) / (padTotalMassTons * 1000 * G0_STANDARD);

  const upperMassBeforeIgn = s2Prop + s2Dry + safePayload;
  const s1IspAvg = (engine.ispSlSec + engine.ispVacSec) * 0.52;
  const s2IspVac = engine.ispVacSec * 1.08;
  const s1Dv = ((s1IspAvg * G0_STANDARD) * Math.log(padTotalMassTons / (s1Dry + upperMassBeforeIgn))) / 1000;
  const s2Dv = ((s2IspVac * G0_STANDARD) * Math.log(upperMassBeforeIgn / (s2Dry + safePayload))) / 1000;
  const twoStageDeltaVKmS = s1Dv + s2Dv;

  const payloadFractionPct = (safePayload / padTotalMassTons) * 100;
  const massFractionPct = (safeProp / padTotalMassTons) * 100;
  const canLiftoffPad = liftoffTwr >= 1.15;
  const payloadDelivered = canLiftoffPad && twoStageDeltaVKmS >= orbitTarget.requiredDeltaVKmS;

  // Estimate rough max payload cap (~3.8% for RP-1/CH4 or ~4.8% for high-Isp Hydrolox) clamped by TWR
  const rawOrbitalYieldFrac = engine.ispVacSec >= 400 ? 0.045 : 0.036;
  const maxByTwr = Math.max(0, (clusterThrustSlKn * 1000) / (1.15 * 1000 * G0_STANDARD) - safeProp - stageDryTons);
  const maxRecommendedPayloadTons = Math.max(0, Math.min(maxByTwr, safeProp * rawOrbitalYieldFrac * (9.3 / orbitTarget.requiredDeltaVKmS)));

  return {
    clusterThrustSlKn,
    clusterThrustVacKn,
    padTotalMassTons,
    liftoffTwr,
    massFractionPct,
    payloadFractionPct,
    twoStageDeltaVKmS,
    requiredDeltaVKmS: orbitTarget.requiredDeltaVKmS,
    canLiftoffPad,
    payloadDelivered,
    maxRecommendedPayloadTons,
  };
}

export interface PropellantMixtureSpec {
  id: string;
  name: string;
  formulaLabel: string;
  category: 'Cryogenic' | 'Semicryo' | 'Hypergolic' | 'Solid';
  optimalOfRatio: number;
  stoichOfRatio: number;
  minOfRatio: number;
  maxOfRatio: number;
  peakTempK: number;
  peakCStarMs: number;
  flameFuelRichRgb: string;
  flameOptimalRgb: string;
  flameOxRichRgb: string;
  examples: string;
  description: string;
}

export const PROPELLANT_MIXTURES: PropellantMixtureSpec[] = [
  {
    id: 'lox-lh2',
    name: 'LOX / LH₂ (Hydrolox)',
    formulaLabel: 'O₂ + 2H₂ → 2H₂O',
    category: 'Cryogenic',
    optimalOfRatio: 6.0,
    stoichOfRatio: 7.94,
    minOfRatio: 3.0,
    maxOfRatio: 9.5,
    peakTempK: 3550,
    peakCStarMs: 2390,
    flameFuelRichRgb: '96, 165, 250',
    flameOptimalRgb: '0, 229, 255',
    flameOxRichRgb: '244, 63, 94',
    examples: 'NASA RS-25, ISRO CE-20, ESA Vulcain 2.1, JAXA LE-9',
    description: 'Lightest molecular exhaust (H₂O + excess H₂) yields the highest chemical Isp (~450 s vac).',
  },
  {
    id: 'lox-lch4',
    name: 'LOX / LCH₄ (Methalox)',
    formulaLabel: '2O₂ + CH₄ → CO₂ + 2H₂O',
    category: 'Cryogenic',
    optimalOfRatio: 3.6,
    stoichOfRatio: 4.0,
    minOfRatio: 2.0,
    maxOfRatio: 5.0,
    peakTempK: 3620,
    peakCStarMs: 1860,
    flameFuelRichRgb: '168, 85, 247',
    flameOptimalRgb: '56, 189, 248',
    flameOxRichRgb: '52, 211, 153',
    examples: 'SpaceX Raptor 3, Blue Origin BE-4',
    description: 'Clean-burning, zero-coking methane forms dazzling violet-blue Mach diamonds for rapid reuse.',
  },
  {
    id: 'lox-rp1',
    name: 'LOX / RP-1 (Kerolox)',
    formulaLabel: 'LOX + Refined Kerosene',
    category: 'Semicryo',
    optimalOfRatio: 2.56,
    stoichOfRatio: 3.4,
    minOfRatio: 1.5,
    maxOfRatio: 4.0,
    peakTempK: 3670,
    peakCStarMs: 1790,
    flameFuelRichRgb: '249, 115, 22',
    flameOptimalRgb: '251, 191, 36',
    flameOxRichRgb: '163, 230, 53',
    examples: 'SpaceX Merlin 1D+, Saturn V F-1, ISRO SCE-200, CNSA YF-100',
    description: 'Ultra-dense room-temperature kerosene packs massive thrust in compact booster tanks; fuel-rich runs glow bright orange-gold.',
  },
  {
    id: 'n2o4-udmh',
    name: 'N₂O₄ / UDMH (Hypergolic)',
    formulaLabel: 'N₂O₄ + (CH₃)₂N₂H₂',
    category: 'Hypergolic',
    optimalOfRatio: 2.6,
    stoichOfRatio: 3.05,
    minOfRatio: 1.4,
    maxOfRatio: 3.8,
    peakTempK: 3420,
    peakCStarMs: 1715,
    flameFuelRichRgb: '239, 68, 68',
    flameOptimalRgb: '251, 146, 60',
    flameOxRichRgb: '234, 179, 8',
    examples: 'ISRO PSLV Vikas, Long March 2F/3B, Apollo Lunar Module',
    description: 'Spontaneously ignites on contact without spark plugs—ideal for storable orbit insertion and deep-space thrusters.',
  },
  {
    id: 'lox-ethanol',
    name: 'LOX / Ethanol (75%)',
    formulaLabel: '3O₂ + C₂H₅OH → 2CO₂ + 3H₂O',
    category: 'Semicryo',
    optimalOfRatio: 1.35,
    stoichOfRatio: 2.08,
    minOfRatio: 0.7,
    maxOfRatio: 2.6,
    peakTempK: 3150,
    peakCStarMs: 1610,
    flameFuelRichRgb: '251, 146, 60',
    flameOptimalRgb: '253, 224, 71',
    flameOxRichRgb: '56, 189, 248',
    examples: 'Historic A-4 / Redstone / Educational Static-Fire Stands',
    description: '25% water cools chamber walls organically—used cleanly for small university & commercial test stands.',
  },
  {
    id: 'apcp-solid',
    name: 'APCP / HTPB / Al Solid',
    formulaLabel: 'NH₄ClO₄ + Al + HTPB Binder',
    category: 'Solid',
    optimalOfRatio: 6.8,
    stoichOfRatio: 7.4,
    minOfRatio: 5.0,
    maxOfRatio: 8.5,
    peakTempK: 3480,
    peakCStarMs: 1585,
    flameFuelRichRgb: '254, 240, 138',
    flameOptimalRgb: '255, 255, 255',
    flameOxRichRgb: '248, 113, 113',
    examples: 'SLS SRBs, ISRO S200, Ariane P120C Boosters',
    description: 'Powdered aluminum burns blindingly white-gold with alumina smoke contrails; cannot throttle down once lit.',
  },
];

export interface StaticFireTestResult {
  mixtureName: string;
  ofRatio: number;
  chamberTempK: number;
  cStarMs: number;
  thrustCoeffCf: number;
  ispVacSec: number;
  ispSlSec: number;
  thrustKn: number;
  massFlowKgS: number;
  exhaustExitMach: number;
  shockDiamondCount: number;
  chemistryRegime: 'FUEL-RICH SOOTY' | 'OPTIMAL PEAK C*' | 'OXIDIZER-RICH EROSION';
  flameRgb: string;
  chamberMeltWarning: boolean;
}

/**
 * Evaluates rocket engine static-fire chamber chemistry and nozzle performance across
 * O/F mixture ratios, chamber pressures, and expansion ratios.
 * Peak c* occurs slightly fuel-rich of stoichiometric due to lower exhaust molecular weight.
 */
export function calculateStaticFireTest(
  mixture: PropellantMixtureSpec,
  ofRatio: number,
  chamberPressureBar: number,
  expansionRatio: number,
  throatAreaCm2 = 450,
  ambientPressureBar = 1.013
): StaticFireTestResult {
  const safeOf = Math.max(mixture.minOfRatio, Math.min(mixture.maxOfRatio, ofRatio));
  const safePcBar = Math.max(20, Math.min(360, chamberPressureBar));
  const safeEps = Math.max(5, Math.min(120, expansionRatio));
  const safeThroatM2 = Math.max(10, throatAreaCm2) * 1e-4;

  // Temperature peaks near stoichiometric, while c* peaks slightly fuel-rich (optimalOfRatio)
  const tempNorm = Math.exp(-Math.pow((safeOf - mixture.stoichOfRatio) / (mixture.stoichOfRatio * 0.52), 2));
  const cStarNorm = Math.exp(-Math.pow((safeOf - mixture.optimalOfRatio) / (mixture.optimalOfRatio * 0.62), 2));

  const chamberTempK = 1650 + (mixture.peakTempK - 1650) * (0.45 + 0.55 * tempNorm);
  const cStarMs = mixture.peakCStarMs * (0.76 + 0.24 * cStarNorm);

  // Isentropic nozzle expansion efficiency CF (depends on epsilon and Pc/Pa pressure ratio)
  const pressureRatioLog = Math.log(Math.max(4, (safePcBar / Math.max(0.01, ambientPressureBar)) * (safeEps / 16)));
  const thrustCoeffCfVac = 1.38 + 0.145 * Math.log(safeEps) + 0.015 * Math.min(4, pressureRatioLog);
  const ambientPenalty = (ambientPressureBar / safePcBar) * safeEps;
  const thrustCoeffCfSl = Math.max(0.85, thrustCoeffCfVac - ambientPenalty);

  const ispVacSec = (cStarMs * thrustCoeffCfVac) / G0_STANDARD;
  const ispSlSec = (cStarMs * thrustCoeffCfSl) / G0_STANDARD;

  // Mass flow m_dot = Pc * At / c* (1 bar = 1e5 Pa)
  const pcPa = safePcBar * 1e5;
  const massFlowKgS = (pcPa * safeThroatM2) / cStarMs;
  const thrustKn = (thrustCoeffCfSl * pcPa * safeThroatM2) / 1000;
  const exhaustExitMach = 2.1 + 0.62 * Math.log(safeEps);

  // Overexpanded ambient pressure creates visible Shock Diamonds on the test stand
  const overExpansionRatio = (ambientPressureBar * safeEps) / (safePcBar * 0.16);
  const shockDiamondCount = Math.max(2, Math.min(10, Math.round(3 + overExpansionRatio * 2.5)));

  const richCutoff = mixture.optimalOfRatio * 0.88;
  const oxCutoff = mixture.stoichOfRatio * 1.03;

  let chemistryRegime: StaticFireTestResult['chemistryRegime'] = 'OPTIMAL PEAK C*';
  let flameRgb = mixture.flameOptimalRgb;
  if (safeOf < richCutoff) {
    chemistryRegime = 'FUEL-RICH SOOTY';
    flameRgb = mixture.flameFuelRichRgb;
  } else if (safeOf > oxCutoff) {
    chemistryRegime = 'OXIDIZER-RICH EROSION';
    flameRgb = mixture.flameOxRichRgb;
  }

  // Oxidizer-rich beyond stoichiometric or extreme Pc (>320 bar off-optimum) risks copper liner burn-through
  const chamberMeltWarning = chemistryRegime === 'OXIDIZER-RICH EROSION' || safePcBar > 335;

  return {
    mixtureName: mixture.name,
    ofRatio: safeOf,
    chamberTempK,
    cStarMs,
    thrustCoeffCf: thrustCoeffCfSl,
    ispVacSec,
    ispSlSec,
    thrustKn,
    massFlowKgS,
    exhaustExitMach,
    shockDiamondCount,
    chemistryRegime,
    flameRgb,
    chamberMeltWarning,
  };
}

export type SlingshotPlanetId = 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn';

export interface SlingshotPlanetSpec {
  id: SlingshotPlanetId;
  name: string;
  muKm3S2: number;
  radiusKm: number;
  orbitalSpeedKmS: number;
  colorHex: string;
}

export const SLINGSHOT_PLANETS: SlingshotPlanetSpec[] = [
  { id: 'venus', name: 'Venus', muKm3S2: 324859, radiusKm: 6051.8, orbitalSpeedKmS: 35.02, colorHex: '#FBBF24' },
  { id: 'earth', name: 'Earth', muKm3S2: 398600.4, radiusKm: 6371, orbitalSpeedKmS: 29.78, colorHex: '#38BDF8' },
  { id: 'mars', name: 'Mars', muKm3S2: 42828.4, radiusKm: 3389.5, orbitalSpeedKmS: 24.07, colorHex: '#F97316' },
  { id: 'jupiter', name: 'Jupiter', muKm3S2: 126686534, radiusKm: 69911, orbitalSpeedKmS: 13.07, colorHex: '#F59E0B' },
  { id: 'saturn', name: 'Saturn', muKm3S2: 37931187, radiusKm: 58232, orbitalSpeedKmS: 9.68, colorHex: '#FDE047' },
];

export interface GravityAssistResult {
  planetName: string;
  periapsisRadiusKm: number;
  eccentricity: number;
  turningAngleDeg: number;
  periapsisSpeedKmS: number;
  outgoingVInfKmS: number;
  heliocentricGainKmS: number;
  oberthMultiplier: number;
  crashesIntoPlanet: boolean;
}

/**
 * Computes hyperbolic planetary flyby turning angle, periapsis velocity,
 * heliocentric gravity-assist delta-v gain, and periapsis Oberth burn leverage.
 */
export function calculateGravityAssistPhysics(
  planetId: SlingshotPlanetId,
  flybyAltitudeKm: number,
  incomingVInfKmS: number,
  oberthBurnKmS = 0
): GravityAssistResult {
  const planet = SLINGSHOT_PLANETS.find((p) => p.id === planetId) ?? SLINGSHOT_PLANETS[3];
  const safeAlt = Math.max(50, flybyAltitudeKm);
  const safeVInf = Math.max(1.5, Math.min(30, incomingVInfKmS));
  const safeBurn = Math.max(0, Math.min(5, oberthBurnKmS));

  const rp = planet.radiusKm + safeAlt;
  const crashesIntoPlanet = safeAlt < 120;

  // Hyperbolic eccentricity e = 1 + (rp * v_inf^2) / mu
  const eccentricity = 1 + (rp * safeVInf * safeVInf) / planet.muKm3S2;
  const turningAngleRad = 2 * Math.asin(Math.min(1, 1 / Math.max(1.0001, eccentricity)));
  const turningAngleDeg = (turningAngleRad * 180) / Math.PI;

  // Energy conservation at periapsis: v_p = sqrt(v_inf^2 + 2*mu / rp)
  const vPeriapsisIn = Math.sqrt(safeVInf * safeVInf + (2 * planet.muKm3S2) / rp);
  const vPeriapsisOut = vPeriapsisIn + safeBurn;
  const vEscSq = (2 * planet.muKm3S2) / rp;
  const outgoingVInfKmS = Math.sqrt(Math.max(0, vPeriapsisOut * vPeriapsisOut - vEscSq));

  // Vector rotation of v_inf by delta in planet frame produces up to 2*v_inf*sin(delta/2) heliocentric gain
  const pureSlingshotGain = 2 * safeVInf * Math.sin(turningAngleRad / 2);
  const oberthBonusVInf = Math.max(0, outgoingVInfKmS - safeVInf);
  const heliocentricGainKmS = pureSlingshotGain + oberthBonusVInf;
  const oberthMultiplier = safeBurn > 0.05 ? oberthBonusVInf / safeBurn : vPeriapsisIn / safeVInf;

  return {
    planetName: planet.name,
    periapsisRadiusKm: rp,
    eccentricity,
    turningAngleDeg,
    periapsisSpeedKmS: vPeriapsisOut,
    outgoingVInfKmS,
    heliocentricGainKmS,
    oberthMultiplier,
    crashesIntoPlanet,
  };
}

export type ReentryProfileId = 'leo-dragon' | 'lunar-orion' | 'mars-entry';

export interface ReentryPlasmaResult {
  profileLabel: string;
  entryVelocityKmS: number;
  flightPathAngleDeg: number;
  peakHeatFluxWCm2: number;
  stagnationTempK: number;
  peakDecelerationG: number;
  peakHeatingAltitudeKm: number;
  radioBlackoutActive: boolean;
  thermalOverloadRisk: boolean;
  regime: 'NOMINAL GLIDE' | 'IONIZED BLACKOUT' | 'G-LOAD / ABLATION LIMIT';
}

/**
 * Computes Sutton-Graves convective aerodynamic heating, Allen-Eggers peak g-load,
 * plasma stagnation temperature, and S-band radio blackout window during atmospheric re-entry.
 */
export function calculateReentryPlasmaPhysics(
  profile: ReentryProfileId,
  entryVelocityKmS: number,
  flightPathAngleDeg: number,
  noseRadiusM: number,
  ballisticCoeffKgM2: number
): ReentryPlasmaResult {
  const safeV = Math.max(4.0, Math.min(15.0, entryVelocityKmS));
  const safeGammaDeg = Math.max(0.8, Math.min(14.0, flightPathAngleDeg));
  const safeRn = Math.max(0.3, Math.min(8.0, noseRadiusM));
  const safeBeta = Math.max(40, Math.min(1200, ballisticCoeffKgM2));

  const gammaRad = (safeGammaDeg * Math.PI) / 180;
  const sinG = Math.sin(gammaRad);

  // Atmospheric parameters (Earth vs Mars CO2 Sutton-Graves constants)
  const kSg = profile === 'mars-entry' ? 1.898e-4 : 1.7415e-4;
  const scaleHeightM = profile === 'mars-entry' ? 11100 : 7200;
  const surfaceRho = profile === 'mars-entry' ? 0.02 : 1.225;

  // Allen-Eggers peak deceleration: g_peak = v^2 * sin(gamma) / (2 * e * H * g0)
  const vMs = safeV * 1000;
  const peakDecelerationG = (vMs * vMs * sinG) / (2 * Math.E * scaleHeightM * G0_STANDARD);

  // Peak convective heating happens at air density rho_q = (beta * sin(gamma)) / (3 * H)
  const rhoPeakHeating = Math.min(surfaceRho, (safeBeta * sinG) / (3 * scaleHeightM));
  const peakHeatingAltitudeKm = Math.max(5, (-scaleHeightM * Math.log(Math.max(1e-8, rhoPeakHeating / surfaceRho))) / 1000);

  // Sutton-Graves q_conv [W/m^2] -> / 1e4 [W/cm^2]
  const qConvWm2 = kSg * Math.sqrt(rhoPeakHeating / safeRn) * Math.pow(vMs, 3);
  const peakHeatFluxWCm2 = qConvWm2 / 1e4;

  // Dissociating real-gas bow-shock stagnation plasma temp approximation (caps realistically via ionization endothermic sink)
  const idealTemp = 280 + 0.00042 * vMs * vMs;
  const stagnationTempK = Math.min(14500, idealTemp / (1 + idealTemp / 15500));

  const radioBlackoutActive = stagnationTempK > 3200;
  const thermalOverloadRisk = peakHeatFluxWCm2 > 450 || peakDecelerationG > 12.0;

  let regime: ReentryPlasmaResult['regime'] = 'NOMINAL GLIDE';
  if (thermalOverloadRisk) regime = 'G-LOAD / ABLATION LIMIT';
  else if (radioBlackoutActive) regime = 'IONIZED BLACKOUT';

  const profileLabel =
    profile === 'lunar-orion'
      ? 'Lunar Return (Orion / Apollo)'
      : profile === 'mars-entry'
      ? 'Mars CO₂ Entry (Curiosity / Starship)'
      : 'LEO Return (Crew Dragon)';

  return {
    profileLabel,
    entryVelocityKmS: safeV,
    flightPathAngleDeg: safeGammaDeg,
    peakHeatFluxWCm2,
    stagnationTempK,
    peakDecelerationG,
    peakHeatingAltitudeKm,
    radioBlackoutActive,
    thermalOverloadRisk,
    regime,
  };
}

export type DeepPropulsionType = 'chemical' | 'hall-ion' | 'nerva' | 'solar-sail';

export interface DeepSpacePropulsionResult {
  thrusterName: string;
  ispSec: number;
  thrustN: number;
  accelerationMmS2: number;
  deltaVKmS: number;
  exhaustSpeedKmS: number;
  marsTransitDays: number;
  massRatio: number;
}

/**
 * Compares deep-space propulsion regimes: Chemical Methalox, Hall-Effect Xenon Ion,
 * NERVA Nuclear Thermal Hydrogen, and Photon Solar Sail.
 */
export function calculateDeepSpacePropulsion(
  thrusterType: DeepPropulsionType,
  reactorPowerKw: number,
  propellantMassKg: number,
  dryMassKg: number,
  sailAreaM2 = 10000
): DeepSpacePropulsionResult {
  const safePowerW = Math.max(5, Math.min(2000, reactorPowerKw)) * 1000;
  const safePropKg = thrusterType === 'solar-sail' ? 0 : Math.max(50, Math.min(50000, propellantMassKg));
  const safeDryKg = Math.max(200, Math.min(30000, dryMassKg));
  const wetMassKg = safeDryKg + safePropKg;
  const massRatio = wetMassKg / safeDryKg;

  let thrusterName = 'Hall-Effect Xenon Ion';
  let ispSec = 3000;
  let thrustN = 1;
  let deltaVKmS = 0;

  if (thrusterType === 'chemical') {
    thrusterName = 'Chemical LOX / CH4';
    ispSec = 380;
    thrustN = 120000;
    deltaVKmS = (ispSec * G0_STANDARD * Math.log(massRatio)) / 1000;
  } else if (thrusterType === 'nerva') {
    thrusterName = 'Nuclear Thermal (NERVA LH2)';
    ispSec = 900;
    thrustN = 45000 * (reactorPowerKw / 250);
    deltaVKmS = (ispSec * G0_STANDARD * Math.log(massRatio)) / 1000;
  } else if (thrusterType === 'solar-sail') {
    thrusterName = 'Reflective Solar Photon Sail';
    ispSec = 99999; // propellantless photon momentum
    const safeArea = Math.max(500, Math.min(250000, sailAreaM2));
    // 1 AU solar radiation pressure (fully reflective) ~ 9.08e-6 N/m^2
    thrustN = 9.08e-6 * safeArea;
    // Integrated over 180 days at 1 AU average
    const accelMs2 = thrustN / safeDryKg;
    deltaVKmS = (accelMs2 * (180 * 86400)) / 1000;
  } else {
    thrusterName = 'Hall-Effect Xenon Ion';
    ispSec = 3000;
    const eta = 0.62;
    thrustN = (2 * eta * safePowerW) / (ispSec * G0_STANDARD);
    deltaVKmS = (ispSec * G0_STANDARD * Math.log(massRatio)) / 1000;
  }

  const avgMassKg = (wetMassKg + safeDryKg) / 2;
  const accelMs2 = thrustN / avgMassKg;
  const accelerationMmS2 = accelMs2 * 1000;
  const exhaustSpeedKmS = thrusterType === 'solar-sail' ? 299792.458 : (ispSec * G0_STANDARD) / 1000;

  // Approximate Mars transfer time scaling between classic 259-day Hohmann vs fast NERVA vs low-thrust spiral
  const marsTransitDays =
    thrusterType === 'nerva'
      ? Math.max(95, 220 - deltaVKmS * 12)
      : thrusterType === 'chemical'
      ? Math.max(150, 265 - deltaVKmS * 8)
      : thrusterType === 'solar-sail'
      ? Math.max(190, 520 / Math.max(0.25, accelerationMmS2))
      : Math.max(140, 420 / Math.max(0.25, Math.sqrt(Math.max(0.05, accelerationMmS2))));

  return {
    thrusterName,
    ispSec,
    thrustN,
    accelerationMmS2,
    deltaVKmS,
    exhaustSpeedKmS,
    marsTransitDays,
    massRatio,
  };
}

export type LandingVehicleId =
  | 'starship-sh'
  | 'starship-ship'
  | 'falcon-9'
  | 'new-glenn'
  | 'neutron';

export interface ReusableLandingVehicleSpec {
  id: LandingVehicleId;
  agency: 'SpaceX' | 'Blue Origin' | 'Rocket Lab';
  vehicle: string;
  stageLabel: string;
  heightM: number;
  diameterM: number;
  dryMassTons: number;
  maxLandingThrustKn: number;
  ispSlSec: number;
  propellantType: 'Methalox' | 'Kerolox';
  recoveryMethod: 'MECHAZILLA CHOPSTICKS' | 'AUTONOMOUS DRONESHIP / PAD' | 'JACKLYN BARGE PAD';
  canHover: boolean;
  hasBellyFlopFlip: boolean;
  accentHex: string;
  flameRgb: string;
  defaultIgniteAltM: number;
  defaultEntrySpeedMs: number;
  defaultReserveTons: number;
  summary: string;
}

/** Published / reference stage recovery specifications across leading orbital boosters. */
export const REUSABLE_LANDING_VEHICLES: ReusableLandingVehicleSpec[] = [
  {
    id: 'starship-sh',
    agency: 'SpaceX',
    vehicle: 'Starship Super Heavy',
    stageLabel: 'Booster 12+ · 3 Raptor Landing',
    heightM: 71.0,
    diameterM: 9.0,
    dryMassTons: 205,
    maxLandingThrustKn: 8238, // 3 center gimbaled Raptor 3 engines
    ispSlSec: 327,
    propellantType: 'Methalox',
    recoveryMethod: 'MECHAZILLA CHOPSTICKS',
    canHover: true,
    hasBellyFlopFlip: false,
    accentHex: '#00E5FF',
    flameRgb: '168, 85, 247',
    defaultIgniteAltM: 1200,
    defaultEntrySpeedMs: 145,
    defaultReserveTons: 28,
    summary:
      '205 t stainless-steel booster steers with grid fins and hovers on 3 gimbaled Raptor 3 engines straight into Starbase Mechazilla chopstick arms.',
  },
  {
    id: 'starship-ship',
    agency: 'SpaceX',
    vehicle: 'Starship Upper Stage',
    stageLabel: 'Belly-Flop Flip -> Tower Catch',
    heightM: 50.3,
    diameterM: 9.0,
    dryMassTons: 100,
    maxLandingThrustKn: 6850, // 3 sea-level Raptors executing flip & catch
    ispSlSec: 327,
    propellantType: 'Methalox',
    recoveryMethod: 'MECHAZILLA CHOPSTICKS',
    canHover: true,
    hasBellyFlopFlip: true,
    accentHex: '#C084FC',
    flameRgb: '192, 132, 252',
    defaultIgniteAltM: 950,
    defaultEntrySpeedMs: 92,
    defaultReserveTons: 18,
    summary:
      'Drops horizontally at ~92 m/s terminal velocity using four actuated flaps, then fires 3 Raptors for a rapid 90° flip maneuver onto tower pins.',
  },
  {
    id: 'falcon-9',
    agency: 'SpaceX',
    vehicle: 'Falcon 9 Block 5',
    stageLabel: '1-Engine Hoverslam (ASDS / LZ-1)',
    heightM: 41.2,
    diameterM: 3.7,
    dryMassTons: 25.6,
    maxLandingThrustKn: 845, // 1 center Merlin 1D+ (min thrust ~420 kN > 251 kN weight => cannot hover!)
    ispSlSec: 282,
    propellantType: 'Kerolox',
    recoveryMethod: 'AUTONOMOUS DRONESHIP / PAD',
    canHover: false,
    hasBellyFlopFlip: false,
    accentHex: '#FBBF24',
    flameRgb: '251, 146, 60',
    defaultIgniteAltM: 1650,
    defaultEntrySpeedMs: 185,
    defaultReserveTons: 12,
    summary:
      'Single Merlin 1D+ minimum throttle still exceeds empty booster weight—forcing a pinpoint Suicide Burn reaching 0 m/s exactly at landing-leg contact.',
  },
  {
    id: 'new-glenn',
    agency: 'Blue Origin',
    vehicle: 'New Glenn GS1',
    stageLabel: '2× BE-4 · 6-Leg Sea Barge',
    heightM: 57.5,
    diameterM: 7.0,
    dryMassTons: 68.0,
    maxLandingThrustKn: 4800, // 2 central BE-4 engines (deep throttle)
    ispSlSec: 310,
    propellantType: 'Methalox',
    recoveryMethod: 'JACKLYN BARGE PAD',
    canHover: true,
    hasBellyFlopFlip: false,
    accentHex: '#38BDF8',
    flameRgb: '56, 189, 248',
    defaultIgniteAltM: 1100,
    defaultEntrySpeedMs: 155,
    defaultReserveTons: 18,
    summary:
      '7 m Methalox first stage glides on four strakes and deploys six ruggedized landing legs down onto the moving Atlantic landing platform.',
  },
  {
    id: 'neutron',
    agency: 'Rocket Lab',
    vehicle: 'Neutron Stage 1',
    stageLabel: 'Carbon Composite · Archimedes',
    heightM: 34.0,
    diameterM: 7.0,
    dryMassTons: 32.0,
    maxLandingThrustKn: 2670, // 3 Archimedes Methalox throttled cluster
    ispSlSec: 318,
    propellantType: 'Methalox',
    recoveryMethod: 'AUTONOMOUS DRONESHIP / PAD',
    canHover: true,
    hasBellyFlopFlip: false,
    accentHex: '#00FF66',
    flameRgb: '0, 229, 255',
    defaultIgniteAltM: 900,
    defaultEntrySpeedMs: 140,
    defaultReserveTons: 10,
    summary:
      'Wide flared carbon-composite architecture survives hot re-entry without entry burns and touches down smoothly on integrated non-retracting legs.',
  },
];

export interface PropulsiveLandingResult {
  vehicleSpec: ReusableLandingVehicleSpec;
  landingThrustKn: number;
  effectiveTwr: number;
  terminalTwr: number;
  netDecelMs2: number;
  requiredIgnitionAltM: number;
  touchdownSpeedMs: number;
  burnDurationSec: number;
  propellantConsumedTons: number;
  remainingFuelTons: number;
  peakLandingG: number;
  tvcGimbalDeg: number;
  lateralDriftM: number;
  outcome:
    | 'MECHAZILLA CHOPSTICKS CATCH'
    | 'PINPOINT PAD TOUCHDOWN'
    | 'FUEL EXHAUSTED MID-AIR'
    | 'HARD IMPACT / RUD';
  catchSuccess: boolean;
}

/**
 * Evaluates terminal descent kinematics, suicide-burn stopping altitude, Tsiolkovsky propellant burn,
 * and crosswind TVC gimbal compensation for reusable orbital rocket recovery.
 */
export function calculatePropulsiveLandingPhysics(
  vehicleId: LandingVehicleId,
  ignitionAltitudeM: number,
  entrySpeedMs: number,
  burnThrottlePct: number,
  horizontalWindMs: number,
  propellantReserveTons: number
): PropulsiveLandingResult {
  const vehicleSpec =
    REUSABLE_LANDING_VEHICLES.find((v) => v.id === vehicleId) ?? REUSABLE_LANDING_VEHICLES[0];

  const safeAltM = Math.max(200, Math.min(4000, ignitionAltitudeM));
  const safeSpeedMs = Math.max(40, Math.min(320, entrySpeedMs));
  const safeThrottle = Math.max(0.35, Math.min(1.0, burnThrottlePct / 100));
  const safeWindMs = Math.max(0, Math.min(35, horizontalWindMs));
  const safeReserveTons = Math.max(1.5, Math.min(60, propellantReserveTons));

  const mDryKg = vehicleSpec.dryMassTons * 1000;
  const mFuelKg = safeReserveTons * 1000;
  const mStartKg = mDryKg + mFuelKg;
  const avgMassKg = mDryKg + mFuelKg * 0.5;

  const landingThrustKn = vehicleSpec.maxLandingThrustKn * safeThrottle;
  const tvcGimbalDeg = Math.min(14.0, safeWindMs * 0.42);
  const cosTilt = Math.cos((tvcGimbalDeg * Math.PI) / 180);

  // Belly-flop horizontal attitude creates much higher aerodynamic drag assistance during terminal drop
  const aeroDragDecelMs2 = vehicleSpec.hasBellyFlopFlip
    ? 0.0014 * safeSpeedMs * safeSpeedMs
    : 0.00028 * safeSpeedMs * safeSpeedMs;

  const thrustVertN = landingThrustKn * 1000 * cosTilt;
  const effectiveTwr = (landingThrustKn * 1000) / (mStartKg * G0_STANDARD);
  const terminalTwr = (landingThrustKn * 1000) / (mDryKg * G0_STANDARD);
  const netDecelMs2 = thrustVertN / avgMassKg + aeroDragDecelMs2 - G0_STANDARD;

  const requiredIgnitionAltM =
    netDecelMs2 > 0.35 ? (safeSpeedMs * safeSpeedMs) / (2 * netDecelMs2) : 9999;

  const massFlowKgS = (landingThrustKn * 1000) / (vehicleSpec.ispSlSec * G0_STANDARD);

  let touchdownSpeedMs = safeSpeedMs;
  let burnDurationSec = 0;
  let propellantConsumedKg = mFuelKg;
  let fuelStarved = false;

  if (netDecelMs2 <= 0.35) {
    // Insufficient thrust-to-weight: vehicle continues accelerating or drops hard into pad
    const netFallAccel = Math.max(0.4, G0_STANDARD - thrustVertN / avgMassKg);
    touchdownSpeedMs = Math.sqrt(safeSpeedMs * safeSpeedMs + 2 * netFallAccel * safeAltM);
    burnDurationSec = safeAltM / Math.max(20, (safeSpeedMs + touchdownSpeedMs) * 0.5);
    propellantConsumedKg = Math.min(mFuelKg, massFlowKgS * burnDurationSec);
  } else if (safeAltM < requiredIgnitionAltM) {
    // Ignited too late: burns continuously through deck impact
    const residualV2 = Math.max(0, safeSpeedMs * safeSpeedMs - 2 * netDecelMs2 * safeAltM);
    touchdownSpeedMs = Math.sqrt(residualV2);
    burnDurationSec = Math.max(0.5, (safeSpeedMs - touchdownSpeedMs) / netDecelMs2);
    propellantConsumedKg = massFlowKgS * burnDurationSec;
    if (propellantConsumedKg > mFuelKg) {
      fuelStarved = true;
      propellantConsumedKg = mFuelKg;
      touchdownSpeedMs = Math.max(12, touchdownSpeedMs + 14);
    }
  } else {
    // Started high enough: hoverslam / guided catch arrests velocity cleanly unless fuel starves
    const extraAltM = safeAltM - requiredIgnitionAltM;
    const stopTimeSec = safeSpeedMs / netDecelMs2;
    const extraTimeSec = vehicleSpec.canHover
      ? (extraAltM / 42) * 0.65
      : (extraAltM / 48) * 0.95; // Hoverslam vehicles waste steep fuel margin if lit early
    burnDurationSec = stopTimeSec + extraTimeSec;
    propellantConsumedKg = massFlowKgS * (stopTimeSec + extraTimeSec * 0.62);

    if (propellantConsumedKg > mFuelKg) {
      fuelStarved = true;
      propellantConsumedKg = mFuelKg;
      const fracShort = 1 - mFuelKg / Math.max(1, massFlowKgS * stopTimeSec);
      const dropHeightM = Math.max(8, safeAltM * Math.max(0.08, fracShort));
      touchdownSpeedMs = Math.sqrt(2 * G0_STANDARD * dropHeightM);
    } else {
      // Closed-loop final approach targets ~0.9 - 2.4 m/s soft capture
      touchdownSpeedMs = vehicleSpec.canHover
        ? Math.min(2.2, 0.8 + safeWindMs * 0.04)
        : Math.min(3.4, 1.4 + safeWindMs * 0.06);
    }
  }

  const propellantConsumedTons = Math.min(safeReserveTons, propellantConsumedKg / 1000);
  const remainingFuelTons = Math.max(0, safeReserveTons - propellantConsumedTons);
  const peakLandingG = Math.max(1.0, (thrustVertN / mDryKg + aeroDragDecelMs2) / G0_STANDARD);

  // Wind drift scales with wind speed relative to lateral authority (chopsticks tighter than barge!)
  const controlGain = vehicleSpec.recoveryMethod === 'MECHAZILLA CHOPSTICKS' ? 0.08 : 0.14;
  const lateralDriftM = Math.max(0.12, safeWindMs * controlGain * (1.25 - safeThrottle * 0.4));
  const maxDriftTolM = vehicleSpec.recoveryMethod === 'MECHAZILLA CHOPSTICKS' ? 2.4 : 4.8;

  let outcome: PropulsiveLandingResult['outcome'] = 'HARD IMPACT / RUD';
  if (fuelStarved) {
    outcome = 'FUEL EXHAUSTED MID-AIR';
  } else if (touchdownSpeedMs <= 4.5 && lateralDriftM <= maxDriftTolM && effectiveTwr >= 1.02) {
    outcome =
      vehicleSpec.recoveryMethod === 'MECHAZILLA CHOPSTICKS'
        ? 'MECHAZILLA CHOPSTICKS CATCH'
        : 'PINPOINT PAD TOUCHDOWN';
  }

  const catchSuccess =
    outcome === 'MECHAZILLA CHOPSTICKS CATCH' || outcome === 'PINPOINT PAD TOUCHDOWN';

  return {
    vehicleSpec,
    landingThrustKn,
    effectiveTwr,
    terminalTwr,
    netDecelMs2,
    requiredIgnitionAltM,
    touchdownSpeedMs,
    burnDurationSec,
    propellantConsumedTons,
    remainingFuelTons,
    peakLandingG,
    tvcGimbalDeg,
    lateralDriftM,
    outcome,
    catchSuccess,
  };
}
