export type UnitSystem = 'SI' | 'AEROSPACE' | 'NATURAL';

export const UNIT_SYSTEM_META: Record<
  UnitSystem,
  { id: UnitSystem; short: string; label: string; description: string }
> = {
  SI: {
    id: 'SI',
    short: 'SI Metric',
    label: 'International SI (km/s, °C, km, GeV)',
    description: 'Standard European / CERN & NASA metric telemetry.',
  },
  AEROSPACE: {
    id: 'AEROSPACE',
    short: 'Aero Imperial',
    label: 'US Aerospace / Flight (mph, ft/s, °F, mi)',
    description: 'Flight deck knots/mph, Fahrenheit & statute miles.',
  },
  NATURAL: {
    id: 'NATURAL',
    short: 'Natural c=ħ=1',
    label: 'Natural Particle Units (β=v/c, GeV, K)',
    description: 'Relativistic velocity fraction c, Kelvin & natural TeV.',
  },
};

export function formatSpeed(kmPerSec: number, system: UnitSystem, decimals = 2): string {
  if (system === 'AEROSPACE') {
    const mph = kmPerSec * 2236.9363;
    return mph >= 10000 ? `${Math.round(mph).toLocaleString()} mph` : `${mph.toFixed(1)} mph`;
  }
  if (system === 'NATURAL') {
    const beta = kmPerSec / 299792.458;
    return beta >= 0.01 ? `${beta.toFixed(4)} c` : `${(beta * 1e6).toFixed(1)}e-6 c`;
  }
  return `${kmPerSec.toFixed(decimals)} km/s`;
}

export function formatSpeedMetersPerSec(mPerSec: number, system: UnitSystem, decimals = 1): string {
  if (system === 'AEROSPACE') {
    const ftSec = mPerSec * 3.28084;
    return `${ftSec.toFixed(decimals)} ft/s`;
  }
  if (system === 'NATURAL') {
    return `${(mPerSec / 299792458).toExponential(2)} c`;
  }
  return `${mPerSec.toFixed(decimals)} m/s`;
}

export function formatTempFromC(celsius: number, system: UnitSystem): string {
  if (system === 'AEROSPACE') {
    return `${Math.round((celsius * 9) / 5 + 32)} °F`;
  }
  if (system === 'NATURAL') {
    return `${(celsius + 273.15).toFixed(1)} K`;
  }
  return `${Math.round(celsius)} °C`;
}

export function formatDistanceKm(km: number, system: UnitSystem): string {
  if (system === 'AEROSPACE') {
    const miles = km * 0.621371;
    return miles >= 1000 ? `${Math.round(miles).toLocaleString()} mi` : `${miles.toFixed(1)} mi`;
  }
  return km >= 1000 ? `${Math.round(km).toLocaleString()} km` : `${km.toFixed(1)} km`;
}

export function formatEnergyGev(gev: number, system: UnitSystem): string {
  if (system === 'SI') {
    const joules = gev * 1.602176634e-10;
    return `${joules.toExponential(2)} J (${gev.toFixed(2)} GeV)`;
  }
  if (system === 'AEROSPACE') {
    const btu = gev * 1.602176634e-10 * 0.000947817;
    return `${btu.toExponential(2)} BTU (${gev.toFixed(2)} GeV)`;
  }
  return gev >= 1000 ? `${(gev / 1000).toFixed(2)} TeV` : `${gev.toFixed(2)} GeV`;
}
