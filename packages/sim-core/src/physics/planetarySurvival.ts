/**
 * Planetary Survival & Off-World ISRU Chemical Life-Support Solvers
 * - Calculates unprotected vs spacesuit survival times across Earth, LEO Vacuum, Moon,
 *   Mars, Venus (Surface & Cloud Deck), Mercury, Titan, and Europa using barometric boiling
 *   (Armstrong Limit 6.25 kPa), convective/radiative thermal load, O2/CO2 metabolism, and radiation dose.
 * - Calculates stoichiometric production rates of H2O (water), O2 (oxygen), H2 (hydrogen),
 *   and CH4 (methane propellant) via Sabatier, MOXIE SOXE, Lunar Ilmenite, Venus Acid Cracking,
 *   Cryo-Ice Electrolysis, Titan Methane Pyrolysis, and Earth Green Electrolysis.
 */

export type PlanetEnvId =
  | 'earth-sea'
  | 'earth-armstrong'
  | 'space-leo'
  | 'moon'
  | 'mars'
  | 'venus-surface'
  | 'venus-clouds'
  | 'mercury'
  | 'titan'
  | 'europa';

export type SuitProfileId = 'none' | 'flight-pressure' | 'nasa-eva' | 'armored-bathysphere';

export type SurvivalBottleneck =
  | 'HABITABLE'
  | 'PRESSURE_CRUSH'
  | 'EBULLISM_VACUUM'
  | 'ANOXIA_TOXIC_GAS'
  | 'THERMAL_OVERHEAT'
  | 'THERMAL_HYPOTHERMIA'
  | 'O2_DEPLETION'
  | 'CO2_TOXICITY'
  | 'RADIATION_DOSE';

export interface PlanetEnvironmentSpec {
  id: PlanetEnvId;
  name: string;
  shortName: string;
  pressureKpa: number;
  baseTempC: number;
  diurnalMinC: number;
  diurnalMaxC: number;
  gravityG: number;
  o2Fraction: number;
  dominantGas: string;
  gasHeatTransferCoeff: number; // W/(m^2*K) effective convective + conductive coupling
  radiationMSvPerHr: number;
  solarFluxWm2: number;
  corrosiveAcidHazard: boolean;
  skyColorTop: string;
  skyColorBottom: string;
  surfaceColor: string;
  summary: string;
}

export const PLANET_ENVIRONMENTS: Record<PlanetEnvId, PlanetEnvironmentSpec> = {
  'earth-sea': {
    id: 'earth-sea',
    name: 'Earth Sea Level (1 atm)',
    shortName: 'Earth',
    pressureKpa: 101.325,
    baseTempC: 15,
    diurnalMinC: -15,
    diurnalMaxC: 45,
    gravityG: 1.0,
    o2Fraction: 0.2095,
    dominantGas: '78% N₂ + 21% O₂',
    gasHeatTransferCoeff: 12.0,
    radiationMSvPerHr: 0.0003,
    solarFluxWm2: 1361,
    corrosiveAcidHazard: false,
    skyColorTop: '#032B4C',
    skyColorBottom: '#38BDF8',
    surfaceColor: '#10B981',
    summary: 'Breathable 21% O₂ at 101.3 kPa with ozone & geomagnetic shielding.',
  },
  'earth-armstrong': {
    id: 'earth-armstrong',
    name: 'Earth Stratosphere (19.2 km Armstrong)',
    shortName: '19 km Sky',
    pressureKpa: 6.25,
    baseTempC: -56.5,
    diurnalMinC: -70,
    diurnalMaxC: -40,
    gravityG: 0.994,
    o2Fraction: 0.2095,
    dominantGas: 'Thin Air (6.25 kPa)',
    gasHeatTransferCoeff: 3.5,
    radiationMSvPerHr: 0.015,
    solarFluxWm2: 1361,
    corrosiveAcidHazard: false,
    skyColorTop: '#020617',
    skyColorBottom: '#1E3A8A',
    surfaceColor: '#60A5FA',
    summary: 'Exact Armstrong Limit (6.25 kPa): water & saliva boil at 37 °C body temp.',
  },
  'space-leo': {
    id: 'space-leo',
    name: 'Deep Space / LEO Vacuum',
    shortName: 'Space',
    pressureKpa: 0,
    baseTempC: 10,
    diurnalMinC: -157,
    diurnalMaxC: 121,
    gravityG: 0,
    o2Fraction: 0,
    dominantGas: 'Hard Vacuum (0 kPa)',
    gasHeatTransferCoeff: 0,
    radiationMSvPerHr: 0.08,
    solarFluxWm2: 1361,
    corrosiveAcidHazard: false,
    skyColorTop: '#020408',
    skyColorBottom: '#070D18',
    surfaceColor: '#38BDF8',
    summary: 'No air conduction; radiative ±150 °C swing + ebullism + cosmic rays.',
  },
  moon: {
    id: 'moon',
    name: "Earth's Moon (Regolith Vacuum)",
    shortName: 'Moon',
    pressureKpa: 0,
    baseTempC: -20,
    diurnalMinC: -173,
    diurnalMaxC: 127,
    gravityG: 0.165,
    o2Fraction: 0,
    dominantGas: 'Vacuum + Abrasive Dust',
    gasHeatTransferCoeff: 0,
    radiationMSvPerHr: 0.06,
    solarFluxWm2: 1361,
    corrosiveAcidHazard: false,
    skyColorTop: '#030508',
    skyColorBottom: '#111827',
    surfaceColor: '#94A3B8',
    summary: 'Vacuum exosphere with ±150 °C sun/shadow extremes & sharp basalt dust.',
  },
  mars: {
    id: 'mars',
    name: 'Mars Surface (Jezero / CO₂ 6 mbar)',
    shortName: 'Mars',
    pressureKpa: 0.61,
    baseTempC: -63,
    diurnalMinC: -140,
    diurnalMaxC: 20,
    gravityG: 0.378,
    o2Fraction: 0.0017,
    dominantGas: '95.3% CO₂ (0.61 kPa)',
    gasHeatTransferCoeff: 1.4,
    radiationMSvPerHr: 0.03,
    solarFluxWm2: 589,
    corrosiveAcidHazard: false,
    skyColorTop: '#451A12',
    skyColorBottom: '#B4533C',
    surfaceColor: '#D97757',
    summary: '10× below Armstrong Limit; cold thin CO₂ gives weak heat loss & fast hypoxia.',
  },
  'venus-surface': {
    id: 'venus-surface',
    name: 'Venus Surface (92 bar Crusher)',
    shortName: 'Venus',
    pressureKpa: 9200,
    baseTempC: 464,
    diurnalMinC: 455,
    diurnalMaxC: 475,
    gravityG: 0.904,
    o2Fraction: 0,
    dominantGas: '96.5% Supercritical CO₂',
    gasHeatTransferCoeff: 115.0,
    radiationMSvPerHr: 0.0001,
    solarFluxWm2: 65,
    corrosiveAcidHazard: true,
    skyColorTop: '#78350F',
    skyColorBottom: '#D97706',
    surfaceColor: '#F59E0B',
    summary: '92× Earth pressure (900 m ocean depth) + lead-melting 464 °C CO₂ oven.',
  },
  'venus-clouds': {
    id: 'venus-clouds',
    name: 'Venus 52 km Cloud Deck (Habitable Pressure)',
    shortName: 'Venus 52km',
    pressureKpa: 100,
    baseTempC: 35,
    diurnalMinC: 20,
    diurnalMaxC: 75,
    gravityG: 0.89,
    o2Fraction: 0,
    dominantGas: 'CO₂ + H₂SO₄ Cloud Mist',
    gasHeatTransferCoeff: 14.0,
    radiationMSvPerHr: 0.005,
    solarFluxWm2: 1100,
    corrosiveAcidHazard: true,
    skyColorTop: '#713F12',
    skyColorBottom: '#FDE047',
    surfaceColor: '#FACC15',
    summary: 'Earth-like 1 bar pressure & 35 °C! Only needs oxygen mask + PTFE acid skin.',
  },
  mercury: {
    id: 'mercury',
    name: 'Mercury (430 °C Noon / -180 °C Night)',
    shortName: 'Mercury',
    pressureKpa: 0,
    baseTempC: 167,
    diurnalMinC: -180,
    diurnalMaxC: 430,
    gravityG: 0.378,
    o2Fraction: 0,
    dominantGas: 'Hard Vacuum (0 kPa)',
    gasHeatTransferCoeff: 0,
    radiationMSvPerHr: 0.14,
    solarFluxWm2: 9126,
    corrosiveAcidHazard: false,
    skyColorTop: '#030508',
    skyColorBottom: '#1F2937',
    surfaceColor: '#78716C',
    summary: '6.7× Earth solar glare broils sunlit suits; polar crater shadows sit at -180 °C.',
  },
  titan: {
    id: 'titan',
    name: 'Titan Surface (1.45 bar Cryo Haze)',
    shortName: 'Titan',
    pressureKpa: 146.7,
    baseTempC: -179.5,
    diurnalMinC: -181,
    diurnalMaxC: -177,
    gravityG: 0.138,
    o2Fraction: 0,
    dominantGas: '94.2% N₂ + 5.7% CH₄',
    gasHeatTransferCoeff: 28.0,
    radiationMSvPerHr: 0.001,
    solarFluxWm2: 15,
    corrosiveAcidHazard: false,
    skyColorTop: '#422006',
    skyColorBottom: '#CA8A04',
    surfaceColor: '#A16207',
    summary: 'No ebullism (1.45 bar), zero O₂, and super-dense -180 °C fog drains suit heat fast!',
  },
  europa: {
    id: 'europa',
    name: 'Europa Surface (Jovian Radiation Belt)',
    shortName: 'Europa',
    pressureKpa: 0,
    baseTempC: -171,
    diurnalMinC: -220,
    diurnalMaxC: -140,
    gravityG: 0.134,
    o2Fraction: 0.00001,
    dominantGas: 'Vacuum + 540 rem/day',
    gasHeatTransferCoeff: 0,
    radiationMSvPerHr: 380.0, // Peak leading-hemisphere Jovian synchrotron belt (~9.1 Sv/day unshielded)
    solarFluxWm2: 50,
    corrosiveAcidHazard: false,
    skyColorTop: '#081024',
    skyColorBottom: '#1D4ED8',
    surfaceColor: '#BAE6FD',
    summary: 'Cryogenic vacuum inside Jupiter’s magnetosphere: radiation kills faster than O₂ empties!',
  },
};

export interface SurvivalSimulationInput {
  environment: PlanetEnvId;
  suit: SuitProfileId;
  tempOffsetC: number;
  pressureScale: number; // 0.001 to 3.0 multiplier on ambient atmospheric pressure
  metabolicWatts: number; // 100 (rest) to 550 (heavy work)
  o2ReserveHoursNominal: number; // 2 to 24 hrs baseline suit life-support size
  solarStormMultiplier: number; // 1 to 50x radiation surge
}

export interface SurvivalWorldSummary {
  id: PlanetEnvId;
  shortName: string;
  unprotectedSeconds: number;
  unprotectedLabel: string;
  suitedHours: number;
  suitedLabel: string;
  limiter: SurvivalBottleneck;
}

export interface SurvivalSimulationResult {
  environment: PlanetEnvironmentSpec;
  suitLabel: string;
  ambientPressureKpa: number;
  ambientPressureBar: number;
  ambientTempC: number;
  effectiveRadiationMSvPerHr: number;
  armstrongExceeded: boolean;
  thermalHeatFluxWm2: number;
  unprotectedSeconds: number;
  unprotectedFormatted: string;
  unprotectedReason: string;
  suitedHours: number;
  suitedFormatted: string;
  limitingFactor: SurvivalBottleneck;
  limitingReason: string;
  subsystemHours: {
    o2Hours: number;
    co2Hours: number;
    thermalHours: number;
    pressureHours: number;
    radiationHours: number;
  };
  comparisonAllWorlds: SurvivalWorldSummary[];
}

const SUIT_PROFILES: Record<
  SuitProfileId,
  {
    label: string;
    maxPressureKpa: number;
    canHoldInternalVacuum: boolean;
    radiationAttenuation: number; // fraction passing through (e.g. 0.45)
    insulationUValue: number; // W/(m^2*K) effective thermal conductance
    activeCoolingWatts: number;
    activeHeatingWatts: number;
    batteryHoursBaseline: number;
    acidResistant: boolean;
    co2ScrubberRatio: number;
  }
> = {
  none: {
    label: 'Unprotected Human (No Suit)',
    maxPressureKpa: 320, // lungs rupture around >3 atm rapid / extreme overpressure
    canHoldInternalVacuum: false,
    radiationAttenuation: 1.0,
    insulationUValue: 8.0,
    activeCoolingWatts: 0,
    activeHeatingWatts: 0,
    batteryHoursBaseline: 0,
    acidResistant: false,
    co2ScrubberRatio: 0,
  },
  'flight-pressure': {
    label: 'Flight / IVA Pressure Suit',
    maxPressureKpa: 280,
    canHoldInternalVacuum: true,
    radiationAttenuation: 0.72,
    insulationUValue: 2.2,
    activeCoolingWatts: 180,
    activeHeatingWatts: 220,
    batteryHoursBaseline: 4.0,
    acidResistant: false,
    co2ScrubberRatio: 0.85,
  },
  'nasa-eva': {
    label: 'NASA xEMU / Deep-Space EVA Suit',
    maxPressureKpa: 450,
    canHoldInternalVacuum: true,
    radiationAttenuation: 0.35,
    insulationUValue: 0.38,
    activeCoolingWatts: 550,
    activeHeatingWatts: 520,
    batteryHoursBaseline: 12.0,
    acidResistant: true,
    co2ScrubberRatio: 1.15,
  },
  'armored-bathysphere': {
    label: 'Armored Titanium Bathysphere Suit',
    maxPressureKpa: 13500, // Rated beyond Venus 92 bar!
    canHoldInternalVacuum: true,
    radiationAttenuation: 0.08,
    insulationUValue: 0.14,
    activeCoolingWatts: 1850,
    activeHeatingWatts: 1600,
    batteryHoursBaseline: 18.0,
    acidResistant: true,
    co2ScrubberRatio: 1.4,
  },
};

export function formatDurationSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec >= 500_000 * 3600) return 'Habitable (Lifetime)';
  if (sec < 1) return '< 0.5 sec';
  if (sec < 60) return `${sec.toFixed(0)} sec`;
  const min = sec / 60;
  if (min < 60) return `${min.toFixed(1)} min`;
  const hr = sec / 3600;
  if (hr < 72) return `${hr.toFixed(2)} hrs`;
  const days = hr / 24;
  return `${days.toFixed(1)} days`;
}

export function formatDurationHours(hours: number): string {
  if (!Number.isFinite(hours) || hours >= 500_000) return 'Habitable (Lifetime)';
  if (hours <= 0.0003) return '< 1 sec';
  if (hours < 1 / 60) return `${(hours * 3600).toFixed(1)} sec`;
  if (hours < 1.0) return `${(hours * 60).toFixed(1)} min`;
  if (hours < 72) return `${hours.toFixed(2)} hrs`;
  const days = hours / 24;
  if (days < 400) return `${days.toFixed(1)} days`;
  return 'Habitable (Lifetime)';
}

function evaluateWorldForSuit(
  env: PlanetEnvironmentSpec,
  suitId: SuitProfileId,
  tempOffsetC: number,
  pressureScale: number,
  metabolicWatts: number,
  o2ReserveHoursNominal: number,
  solarStormMultiplier: number
) {
  const suit = SUIT_PROFILES[suitId];
  const pKpa = Math.max(0, env.pressureKpa * (env.pressureKpa === 0 ? 1 : pressureScale));
  const tC = env.baseTempC + tempOffsetC;
  const radRate = env.radiationMSvPerHr * solarStormMultiplier * suit.radiationAttenuation;

  // Oxygen partial pressure in kPa
  const po2Kpa = pKpa * env.o2Fraction;
  const breathable = !env.corrosiveAcidHazard && po2Kpa >= 12.5 && po2Kpa <= 160 && pKpa <= 300;
  const armstrongExceeded = pKpa <= 6.25;

  // Compute unprotected human survival first
  let unprotectedSeconds = 90;
  let unprotectedReason = 'Vacancy / Low pressure causes ebullism & anoxia in 90 s (unconscious in 15 s).';

  if (pKpa > 800 || tC > 220) {
    unprotectedSeconds = 0.25;
    unprotectedReason =
      pKpa > 800
        ? `Immediate ${(pKpa / 101.325).toFixed(1)} bar mechanical crush & ${tC.toFixed(0)} °C thermal flash.`
        : `Instantaneous ${tC.toFixed(0)} °C flash incineration.`;
  } else if (armstrongExceeded) {
    unprotectedSeconds = tC > 180 ? 3.5 : 90;
    unprotectedReason =
      'Below 6.25 kPa Armstrong Limit: lung moisture boils at 37 °C; unconscious in 15 s, fatal ~90 s.';
  } else if (env.corrosiveAcidHazard && env.id === 'venus-clouds') {
    unprotectedSeconds = 110;
    unprotectedReason =
      '1 bar prevents boiling, but 96.5% CO₂ asphyxiates in ~2 min alongside H₂SO₄ cloud irritation.';
  } else if (!breathable) {
    // High pressure nitrogen/methane or hypoxic mix
    const cryoPenalty = tC < -100 ? Math.max(0.45, 1 + (tC + 100) / 200) : 1;
    unprotectedSeconds = Math.max(25, 130 * cryoPenalty);
    unprotectedReason =
      tC < -100
        ? `No O₂ + dense ${tC.toFixed(0)} °C gas triggers anoxic blackout & severe cryo heat loss.`
        : `Hypoxic gas (${(env.o2Fraction * 100).toFixed(1)}% O₂): unconscious within 30–60 s.`;
  } else if (tC >= -20 && tC <= 48 && po2Kpa >= 13) {
    unprotectedSeconds = 613_200 * 3600; // Habitable biological life
    unprotectedReason = 'Breathable 21% O₂ near 1 atm & survivable temperature!';
  } else if (tC > 48) {
    unprotectedSeconds = Math.max(120, (5500 / (tC - 40)) * 60);
    unprotectedReason = `Severe hyperthermia risk at ${tC.toFixed(0)} °C ambient heat stress.`;
  } else {
    unprotectedSeconds = Math.max(300, (1200 / Math.max(1, -10 - tC)) * 60);
    unprotectedReason = `Severe hypothermia in ${tC.toFixed(0)} °C cold without thermal gear.`;
  }

  // Now compute suited survival if suitId !== 'none'
  if (suitId === 'none') {
    let limiter: SurvivalBottleneck = 'HABITABLE';
    if (pKpa > 800) limiter = 'PRESSURE_CRUSH';
    else if (armstrongExceeded) limiter = 'EBULLISM_VACUUM';
    else if (!breathable) limiter = 'ANOXIA_TOXIC_GAS';
    else if (tC > 48) limiter = 'THERMAL_OVERHEAT';
    else if (tC < -20) limiter = 'THERMAL_HYPOTHERMIA';

    const unprotectedHours = unprotectedSeconds / 3600;
    return {
      pKpa,
      tC,
      radRate,
      armstrongExceeded,
      unprotectedSeconds,
      unprotectedReason,
      suitedHours: unprotectedHours,
      limitingFactor: limiter,
      limitingReason: unprotectedReason,
      thermalHeatFluxWm2: env.gasHeatTransferCoeff * (tC - 21),
      subsystemHours: {
        o2Hours: breathable ? 999999 : 0.025,
        co2Hours: breathable ? 999999 : 0.03,
        thermalHours: tC >= -20 && tC <= 48 ? 999999 : unprotectedHours,
        pressureHours: pKpa <= 300 && !armstrongExceeded ? 999999 : 0.001,
        radiationHours: 4000 / Math.max(0.0001, radRate),
      },
    };
  }

  // Inside a spacesuit / pressure suit
  const surfaceAreaM2 = 1.9;
  const suitTargetTempC = 21;
  // Combine gas convection/conduction + linearized solar-infrared radiative term
  const radiativeCoupling = env.solarFluxWm2 > 2000 && tC > 50 ? 2.4 : 0.8;
  const effectiveU =
    (suit.insulationUValue * (1 + Math.min(2.2, env.gasHeatTransferCoeff * 0.025))) +
    (env.id === 'mercury' || env.id === 'space-leo' || env.id === 'moon' ? radiativeCoupling * 0.35 : 0);

  // Heat flowing INTO suit (+) or OUT OF suit (-) in Watts
  const netEnvHeatW = surfaceAreaM2 * effectiveU * (tC - suitTargetTempC);
  const totalCoolingNeededW = metabolicWatts + netEnvHeatW;
  const netPowerDrainW =
    totalCoolingNeededW > 0
      ? Math.max(0, totalCoolingNeededW - suit.activeCoolingWatts * 0.15)
      : Math.max(0, -totalCoolingNeededW - suit.activeHeatingWatts * 0.12);

  // Check if pressure hull crushes OR acid dissolves lightweight flight suit
  let pressureHours = 999999;
  if (pKpa > suit.maxPressureKpa) {
    pressureHours = 0.0001; // Instantaneous structural implosion
  } else if (env.corrosiveAcidHazard && !suit.acidResistant) {
    pressureHours = 0.45; // H2SO4 eats unprotected nylon/urethane seals
  }

  // Thermal runaway or freeze time vs active thermal loop + battery reserve
  let thermalHours = suit.batteryHoursBaseline * (220 / Math.max(120, netPowerDrainW + 110));
  if (totalCoolingNeededW > suit.activeCoolingWatts) {
    // Active cooling overwhelmed -> core body rises +5°C from heat storage capacity (~650 kJ before fatal hyperthermia)
    const excessW = totalCoolingNeededW - suit.activeCoolingWatts;
    thermalHours = Math.max(0.02, Math.min(thermalHours, 650_000 / (excessW * 3600)));
  } else if (-totalCoolingNeededW > suit.activeHeatingWatts) {
    // Active heater overwhelmed -> body cools fatally (~750 kJ deficit)
    const deficitW = -totalCoolingNeededW - suit.activeHeatingWatts;
    thermalHours = Math.max(0.05, Math.min(thermalHours, 750_000 / (deficitW * 3600)));
  } else if (breathable) {
    thermalHours = 999999;
  }

  // O2 & CO2 endurance scales with nominal tank size and inverse metabolic rate (180 W nominal baseline)
  const metabolicScale = 180 / Math.max(90, metabolicWatts);
  const o2Hours = breathable
    ? 999999
    : o2ReserveHoursNominal * metabolicScale * (suitId === 'armored-bathysphere' ? 1.5 : suitId === 'flight-pressure' ? 0.55 : 1.0);
  const co2Hours = breathable
    ? 999999
    : o2ReserveHoursNominal * suit.co2ScrubberRatio * metabolicScale;

  // Acute EVA radiation incapacitation (severe ARS) threshold ~ 1,500 mSv (1.5 Sv)
  const radiationHours = 1500 / Math.max(0.00001, radRate);

  const candidates: { key: SurvivalBottleneck; hrs: number; reason: string }[] = [
    {
      key: 'PRESSURE_CRUSH',
      hrs: pressureHours,
      reason:
        pKpa > suit.maxPressureKpa
          ? `Ambient ${(pKpa / 101.325).toFixed(1)} bar exceeds suit hull rating (${(suit.maxPressureKpa / 101.325).toFixed(1)} bar)!`
          : 'Sulfuric acid droplets corrode flight-suit seals rapidly without PTFE outer layer.',
    },
    {
      key: totalCoolingNeededW >= 0 ? 'THERMAL_OVERHEAT' : 'THERMAL_HYPOTHERMIA',
      hrs: thermalHours,
      reason:
        totalCoolingNeededW > suit.activeCoolingWatts
          ? `Inward heat (${totalCoolingNeededW.toFixed(0)} W) saturates cooling loop (+${suit.activeCoolingWatts} W max).`
          : -totalCoolingNeededW > suit.activeHeatingWatts
            ? `Cryo heat loss (${Math.abs(totalCoolingNeededW).toFixed(0)} W) outpaces heater battery!`
            : `Thermal battery runs down keeping inside at 21 °C against ${tC.toFixed(0)} °C outside.`,
    },
    {
      key: 'RADIATION_DOSE',
      hrs: radiationHours,
      reason: `Cumulative radiation hits 1,500 mSv acute EVA limit at ${radRate.toFixed(1)} mSv/hr!`,
    },
    {
      key: 'O2_DEPLETION',
      hrs: o2Hours,
      reason: `High-pressure O₂ breathing tank depletes under ${metabolicWatts.toFixed(0)} W metabolic demand.`,
    },
    {
      key: 'CO2_TOXICITY',
      hrs: co2Hours,
      reason: `CO₂ scrubber saturates at ${metabolicWatts.toFixed(0)} W exertion.`,
    },
  ];

  let minEntry = candidates[0];
  for (const c of candidates) {
    if (c.hrs < minEntry.hrs) minEntry = c;
  }

  let limiter = minEntry.key;
  let suitedHours = minEntry.hrs;
  let limitingReason = minEntry.reason;

  if (breathable && minEntry.hrs > 1000) {
    limiter = 'HABITABLE';
    suitedHours = 999999;
    limitingReason = 'Open Earth atmosphere keeps humans alive indefinitely with helmet visor open.';
  }

  return {
    pKpa,
    tC,
    radRate,
    armstrongExceeded,
    unprotectedSeconds,
    unprotectedReason,
    suitedHours,
    limitingFactor: limiter,
    limitingReason,
    thermalHeatFluxWm2: netEnvHeatW / surfaceAreaM2,
    subsystemHours: {
      o2Hours,
      co2Hours,
      thermalHours,
      pressureHours,
      radiationHours,
    },
  };
}

export function calculatePlanetarySurvival(input: SurvivalSimulationInput): SurvivalSimulationResult {
  const env = PLANET_ENVIRONMENTS[input.environment] ?? PLANET_ENVIRONMENTS.mars;
  const suitSpec = SUIT_PROFILES[input.suit] ?? SUIT_PROFILES['nasa-eva'];

  const cur = evaluateWorldForSuit(
    env,
    input.suit,
    input.tempOffsetC,
    input.pressureScale,
    input.metabolicWatts,
    input.o2ReserveHoursNominal,
    input.solarStormMultiplier
  );

  // Build side-by-side comparison across all 10 worlds using baseline temperature/pressure for each world
  // paired with the user's selected suit (or NASA xEMU if user chose 'none' so both bars are meaningful!)
  const compareSuit: SuitProfileId = input.suit === 'none' ? 'nasa-eva' : input.suit;
  const comparisonAllWorlds: SurvivalWorldSummary[] = (Object.keys(PLANET_ENVIRONMENTS) as PlanetEnvId[]).map(
    (id) => {
      const world = PLANET_ENVIRONMENTS[id];
      const wRes = evaluateWorldForSuit(
        world,
        compareSuit,
        0,
        1,
        input.metabolicWatts,
        input.o2ReserveHoursNominal,
        input.solarStormMultiplier
      );
      return {
        id,
        shortName: world.shortName,
        unprotectedSeconds: wRes.unprotectedSeconds,
        unprotectedLabel: formatDurationSeconds(wRes.unprotectedSeconds),
        suitedHours: wRes.suitedHours,
        suitedLabel: formatDurationHours(wRes.suitedHours),
        limiter: wRes.limitingFactor,
      };
    }
  );

  return {
    environment: env,
    suitLabel: suitSpec.label,
    ambientPressureKpa: cur.pKpa,
    ambientPressureBar: cur.pKpa / 101.325,
    ambientTempC: cur.tC,
    effectiveRadiationMSvPerHr: cur.radRate,
    armstrongExceeded: cur.armstrongExceeded,
    thermalHeatFluxWm2: cur.thermalHeatFluxWm2,
    unprotectedSeconds: cur.unprotectedSeconds,
    unprotectedFormatted: formatDurationSeconds(cur.unprotectedSeconds),
    unprotectedReason: cur.unprotectedReason,
    suitedHours: cur.suitedHours,
    suitedFormatted: formatDurationHours(cur.suitedHours),
    limitingFactor: cur.limitingFactor,
    limitingReason: cur.limitingReason,
    subsystemHours: cur.subsystemHours,
    comparisonAllWorlds,
  };
}

// ============================================================================
// PART B: OFF-WORLD ISRU CHEMICAL FACTORY (H2O, O2, H2 & CH4 PRODUCTION)
// ============================================================================

export type IsruSiteId =
  | 'mars-sabatier'
  | 'mars-moxie'
  | 'moon-ilmenite'
  | 'venus-clouds'
  | 'europa-cryo'
  | 'titan-methane'
  | 'earth-dac';

export interface IsruSimulationInput {
  site: IsruSiteId;
  reactorPowerKw: number; // 5 to 500 kW
  feedstockKgPerHr: number; // 1 to 250 kg/hr
  efficiencyPct: number; // 35 to 92 %
  crewSize: number; // 1 to 50 astronauts
  waterReserveFraction: number; // 0.0 to 0.85 fraction kept as potable liquid H2O
}

export interface IsruStageInfo {
  id: 'intake' | 'cracker' | 'electrolyzer' | 'storage';
  name: string;
  formula: string;
  throughputLabel: string;
  kwhSharePct: number;
  note: string;
}

export interface IsruSimulationResult {
  siteLabel: string;
  pathwayTitle: string;
  primaryReactionTex: string;
  secondaryReactionTex: string;
  waterLitersPerDay: number;
  oxygenKgPerDay: number;
  hydrogenKgPerDay: number;
  methaneKgPerDay: number;
  byproductKgPerDay: number;
  byproductLabel: string;
  powerLimited: boolean;
  effectivePowerKwUsed: number;
  specificEnergyKwhPerKgO2: number;
  crewO2SupportedCount: number;
  crewWaterSupportedCount: number;
  daysToFillPropellantTank30t: number;
  pipelineStages: IsruStageInfo[];
}

export const ISRU_SITES: Record<
  IsruSiteId,
  {
    label: string;
    pathway: string;
    primaryTex: string;
    secondaryTex: string;
    kwhPerKgFeedProcessed: number; // ideal thermodynamic energy demand
  }
> = {
  'mars-sabatier': {
    label: 'Mars Glacier Ice + 95% CO₂ Air',
    pathway: 'PEM Water Electrolysis + Sabatier CH₄ Methanation',
    primaryTex: '2\\text{H}_2\\text{O} \\xrightarrow{\\text{PEM}} 2\\text{H}_2 + \\text{O}_2',
    secondaryTex: '\\text{CO}_2 + 4\\text{H}_2 \\xrightarrow{350^\\circ\\text{C, Ru}} \\text{CH}_4 + 2\\text{H}_2\\text{O}',
    kwhPerKgFeedProcessed: 5.4,
  },
  'mars-moxie': {
    label: 'Mars Atmosphere Only (MOXIE SOXE)',
    pathway: 'Solid-Oxide CO₂ Electrolysis (Zero Water Required)',
    primaryTex: '2\\text{CO}_2 \\xrightarrow{800^\\circ\\text{C, ScSZ}} 2\\text{CO} + \\text{O}_2',
    secondaryTex: '\\eta_{\\text{O}_2} = \\frac{32.00}{88.02} = 36.35\\% \\text{ mass yield}',
    kwhPerKgFeedProcessed: 4.8,
  },
  'moon-ilmenite': {
    label: 'Moon Polar Ice & Ilmenite Rocks',
    pathway: 'Ilmenite H₂ Reduction (FeTiO₃) + Crater Ice Electrolysis',
    primaryTex: '\\text{FeTiO}_3 + \\text{H}_2 \\xrightarrow{900^\\circ\\text{C}} \\text{Fe} + \\text{TiO}_2 + \\text{H}_2\\text{O}',
    secondaryTex: '2\\text{H}_2\\text{O} \\xrightarrow{\\text{PEM}} 2\\text{H}_2\\text{ (recycled)} + \\text{O}_2',
    kwhPerKgFeedProcessed: 6.8,
  },
  'venus-clouds': {
    label: 'Venus 52 km Cloud Acid Harvester',
    pathway: 'H₂SO₄ Cloud Cracking (H₂O + H₂) + CO₂ Oxygen Splitting',
    primaryTex: '\\text{H}_2\\text{SO}_4 \\xrightarrow{450^\\circ\\text{C}} \\text{H}_2\\text{O} + \\text{SO}_3',
    secondaryTex: '2\\text{H}_2\\text{O} \\to 2\\text{H}_2 + \\text{O}_2,\\quad 2\\text{CO}_2 \\to 2\\text{CO} + \\text{O}_2',
    kwhPerKgFeedProcessed: 5.9,
  },
  'europa-cryo': {
    label: 'Europa / Enceladus Ice Crust',
    pathway: 'Nuclear Ice Melt + Hydrolox PEM Electrolysis',
    primaryTex: '\\text{H}_2\\text{O}_{(s)} \\xrightarrow{\\Delta H_{\\text{fus}}} \\text{H}_2\\text{O}_{(l)}',
    secondaryTex: '2\\text{H}_2\\text{O} \\xrightarrow{\\text{PEM}} 2\\text{H}_2\\uparrow + \\text{O}_2\\uparrow',
    kwhPerKgFeedProcessed: 4.95,
  },
  'titan-methane': {
    label: 'Titan Methane Lakes + Water Ice Bedrock',
    pathway: 'Cryo Ice Electrolysis (O₂/H₂O) + CH₄ Pyrolysis (Pure H₂)',
    primaryTex: '\\text{CH}_4 \\xrightarrow{1100^\\circ\\text{C}} \\text{C}_{(s)} + 2\\text{H}_2\\uparrow',
    secondaryTex: '2\\text{H}_2\\text{O} \\to 2\\text{H}_2 + \\text{O}_2',
    kwhPerKgFeedProcessed: 4.4,
  },
  'earth-dac': {
    label: 'Earth Solar Green Hydrogen & O₂',
    pathway: 'Desalination + Zero-Carbon PEM Electrolysis',
    primaryTex: '2\\text{H}_2\\text{O}_{(l)} \\xrightarrow{\\text{PEM}} 2\\text{H}_2 + \\text{O}_2',
    secondaryTex: '1\\text{ kg H}_2\\text{O} \\to 0.888\\text{ kg O}_2 + 0.112\\text{ kg H}_2',
    kwhPerKgFeedProcessed: 4.5,
  },
};

export function calculatePlanetaryISRU(input: IsruSimulationInput): IsruSimulationResult {
  const cfg = ISRU_SITES[input.site] ?? ISRU_SITES['mars-sabatier'];
  const eff = Math.max(0.2, Math.min(0.95, input.efficiencyPct / 100));
  const powerKw = Math.max(1, input.reactorPowerKw);
  const requestedFeedKgHr = Math.max(0.5, input.feedstockKgPerHr);
  const crew = Math.max(1, Math.round(input.crewSize));
  const waterFrac = Math.max(0, Math.min(0.85, input.waterReserveFraction));

  // Actual kWh required per kg processed considering efficiency loss
  const realKwhPerKg = cfg.kwhPerKgFeedProcessed / eff;
  const maxFeedByPowerKgHr = powerKw / realKwhPerKg;
  const powerLimited = maxFeedByPowerKgHr < requestedFeedKgHr;
  const actualFeedKgHr = Math.min(requestedFeedKgHr, maxFeedByPowerKgHr);
  const actualFeedKgDay = actualFeedKgHr * 24;
  const effectivePowerKwUsed = actualFeedKgHr * realKwhPerKg;

  // Exact stoichiometric mass partitioning by planet chemistry:
  let waterLitersPerDay = 0;
  let oxygenKgPerDay = 0;
  let hydrogenKgPerDay = 0;
  let methaneKgPerDay = 0;
  let byproductKgPerDay = 0;
  let byproductLabel = 'Carbon Monoxide (CO) Vent';

  if (input.site === 'mars-sabatier') {
    // 1 kg mined glacier water -> reserve fraction potable H2O; remaining electrolyzed
    const potableH2O = actualFeedKgDay * waterFrac;
    const electrolyzedH2O = actualFeedKgDay * (1 - waterFrac);
    const o2FromWater = electrolyzedH2O * (16.0 / 18.015);
    const h2Produced = electrolyzedH2O * (2.016 / 18.015);
    // 65% of generated H2 reacts with Mars atmospheric CO2 in Sabatier to yield CH4 + loops H2O back; 35% stored as pure H2
    const h2ToSabatier = h2Produced * 0.65;
    hydrogenKgPerDay = h2Produced * 0.35;
    // Sabatier stoichiometry: 8.064 g H2 + 44.01 g CO2 -> 16.043 g CH4 + 36.03 g H2O
    methaneKgPerDay = h2ToSabatier * (16.043 / 8.064);
    const recoveredSabatierWater = h2ToSabatier * (36.03 / 8.064);
    waterLitersPerDay = potableH2O + recoveredSabatierWater * 0.55;
    const extraO2FromRecycled = (recoveredSabatierWater * 0.45) * (16.0 / 18.015);
    oxygenKgPerDay = o2FromWater + extraO2FromRecycled;
    byproductKgPerDay = h2ToSabatier * (44.01 / 8.064); // CO2 drawn from Mars air
    byproductLabel = 'Mars CO₂ Air Consumed';
  } else if (input.site === 'mars-moxie') {
    // Pure atmospheric CO2 -> 36.35% O2, 63.65% CO; no native hydrogen without ice
    oxygenKgPerDay = actualFeedKgDay * (32.0 / 88.02);
    byproductKgPerDay = actualFeedKgDay * (56.02 / 88.02);
    byproductLabel = 'Carbon Monoxide (CO) Vent';
  } else if (input.site === 'moon-ilmenite') {
    // Mix of polar crater ice (60%) & ilmenite ore oxygen extraction (40%, enriched 22% yield)
    const iceMass = actualFeedKgDay * 0.6;
    const regolithMass = actualFeedKgDay * 0.4;
    const h2oFromRegolith = regolithMass * 0.14; // extracted water before recycling H2
    const totalRawWater = iceMass + h2oFromRegolith;
    waterLitersPerDay = totalRawWater * waterFrac;
    const splitWater = totalRawWater * (1 - waterFrac);
    oxygenKgPerDay = splitWater * (16.0 / 18.015);
    hydrogenKgPerDay = (iceMass * (1 - waterFrac)) * (2.016 / 18.015);
    byproductKgPerDay = regolithMass * 0.86;
    byproductLabel = 'Depleted Fe/TiO₂ Slag';
  } else if (input.site === 'venus-clouds') {
    // Cloud H2SO4 (55%) yields H2O (18.37% mass) + SO3; Mars/Venus CO2 (45%) splits in SOXE for O2
    const acidFeed = actualFeedKgDay * 0.55;
    const co2Feed = actualFeedKgDay * 0.45;
    const crackedWater = acidFeed * (18.015 / 98.08);
    waterLitersPerDay = crackedWater * waterFrac;
    const splitWater = crackedWater * (1 - waterFrac);
    oxygenKgPerDay = splitWater * (16.0 / 18.015) + co2Feed * (32.0 / 88.02);
    hydrogenKgPerDay = splitWater * (2.016 / 18.015);
    byproductKgPerDay = acidFeed * (80.06 / 98.08) + co2Feed * (56.02 / 88.02);
    byproductLabel = 'SO₃ & CO Byproduct Stream';
  } else if (input.site === 'europa-cryo' || input.site === 'earth-dac') {
    waterLitersPerDay = actualFeedKgDay * waterFrac;
    const splitWater = actualFeedKgDay * (1 - waterFrac);
    oxygenKgPerDay = splitWater * (16.0 / 18.015);
    hydrogenKgPerDay = splitWater * (2.016 / 18.015);
    byproductKgPerDay = input.site === 'earth-dac' ? actualFeedKgDay * 0.035 : actualFeedKgDay * 0.01;
    byproductLabel = input.site === 'earth-dac' ? 'Brine Salts' : 'Trace Silicate/Sulfate Ice';
  } else {
    // Titan: 55% water ice bedrock + 45% liquid methane pyrolysis (CH4 -> C + 2 H2 -> 25.13% H2 mass!)
    const iceMass = actualFeedKgDay * 0.55;
    const ch4Mass = actualFeedKgDay * 0.45;
    waterLitersPerDay = iceMass * waterFrac;
    const splitIce = iceMass * (1 - waterFrac);
    oxygenKgPerDay = splitIce * (16.0 / 18.015);
    hydrogenKgPerDay = splitIce * (2.016 / 18.015) + ch4Mass * (4.032 / 16.043);
    methaneKgPerDay = ch4Mass; // harvested natively from lakes as fuel!
    byproductKgPerDay = ch4Mass * (12.011 / 16.043);
    byproductLabel = 'Pyrolytic Carbon Black (C)';
  }

  const crewO2SupportedCount = oxygenKgPerDay / 0.84; // ~0.84 kg O2/person/day NASA BVAD
  const crewWaterSupportedCount = waterLitersPerDay / 4.5; // ~4.5 L/person/day drinking + hygiene makeup
  const propellantKgPerDay = oxygenKgPerDay + hydrogenKgPerDay + methaneKgPerDay;
  const daysToFillPropellantTank30t = propellantKgPerDay > 0.1 ? 30_000 / propellantKgPerDay : 999999;
  const specificEnergyKwhPerKgO2 = oxygenKgPerDay > 0.01 ? (effectivePowerKwUsed * 24) / oxygenKgPerDay : 0;

  // Compute crew ratio feedback metric even though crewSize informs the UI comparison
  void crew;

  const pipelineStages: IsruStageInfo[] = [
    {
      id: 'intake',
      name: '1. Resource Intake',
      formula: input.site === 'mars-moxie' ? 'CO₂ Blower' : input.site === 'venus-clouds' ? 'Mist Cyclone' : 'Ice / Ore Auger',
      throughputLabel: `${actualFeedKgHr.toFixed(1)} kg/hr`,
      kwhSharePct: 14,
      note: powerLimited ? `Power-throttled (${actualFeedKgHr.toFixed(1)} / ${requestedFeedKgHr.toFixed(0)} kg/hr)` : 'Full feedstock capacity',
    },
    {
      id: 'cracker',
      name: input.site === 'mars-moxie' ? '2. SOXE Stack' : '2. Thermal Prep',
      formula: input.site === 'venus-clouds' ? 'H₂SO₄ → H₂O+SO₃' : input.site === 'titan-methane' ? 'CH₄ → C+2H₂' : 'Melt / Dust Filter',
      throughputLabel: `${(actualFeedKgDay / 24).toFixed(1)} kg/hr`,
      kwhSharePct: 24,
      note: `${(eff * 100).toFixed(0)}% thermal recovery`,
    },
    {
      id: 'electrolyzer',
      name: '3. Electrolysis Cell',
      formula: input.site === 'mars-moxie' ? '2CO₂ → 2CO+O₂' : '2H₂O → 2H₂+O₂',
      throughputLabel: `${oxygenKgPerDay.toFixed(1)} kg O₂/d`,
      kwhSharePct: 48,
      note: `H₂ out: ${hydrogenKgPerDay.toFixed(1)} kg/d`,
    },
    {
      id: 'storage',
      name: input.site === 'mars-sabatier' ? '4. Sabatier & Tanks' : '4. Cryo Liquefaction',
      formula: input.site === 'mars-sabatier' ? 'CO₂+4H₂ → CH₄+2H₂O' : 'H₂O / O₂ / H₂ Tanks',
      throughputLabel: `${waterLitersPerDay.toFixed(0)} L H₂O/d`,
      kwhSharePct: 14,
      note: methaneKgPerDay > 0 ? `CH₄: ${methaneKgPerDay.toFixed(1)} kg/d` : `${daysToFillPropellantTank30t < 9000 ? `${daysToFillPropellantTank30t.toFixed(0)}d/30t tank` : 'O₂ life support'}`,
    },
  ];

  return {
    siteLabel: cfg.label,
    pathwayTitle: cfg.pathway,
    primaryReactionTex: cfg.primaryTex,
    secondaryReactionTex: cfg.secondaryTex,
    waterLitersPerDay,
    oxygenKgPerDay,
    hydrogenKgPerDay,
    methaneKgPerDay,
    byproductKgPerDay,
    byproductLabel,
    powerLimited,
    effectivePowerKwUsed,
    specificEnergyKwhPerKgO2,
    crewO2SupportedCount,
    crewWaterSupportedCount,
    daysToFillPropellantTank30t,
    pipelineStages,
  };
}
