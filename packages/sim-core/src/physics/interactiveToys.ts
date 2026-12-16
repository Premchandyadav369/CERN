/**
 * Real-Time Interactive Physics Playground & Toybox Solvers.
 * Powers 6 direct-manipulation, click/drag simulations in PlaygroundSandboxLab:
 * 1. Magnetic Cyclotron Dee Accelerator
 * 2. N-Body Gravitational Slingshot Golf
 * 3. Multi-Source 2D Wave Ripple Tank
 * 4. Coulomb Electrostatic Field Painter & Proton Cannon
 * 5. Cosmic-Ray Muon Time-Dilation Survival Game
 * 6. Quadrupole Betatron Focusing & Beam Steering
 */

export type CyclotronIonId = 'proton' | 'deuteron' | 'helium' | 'carbon';

export interface CyclotronResult {
  ionLabel: string;
  chargeZ: number;
  massNumberA: number;
  resonantFreqMhz: number;
  freqDetunePct: number;
  resonanceLocked: boolean;
  extractionEnergyMev: number;
  exitSpeedBeta: number;
  turnsRequired: number;
  captureStatus: 'EXTRACTION BEAM LOCKED' | 'RF PHASE SLIP / DETUNED' | 'BELOW EXTRACTION ENERGY';
}

/**
 * Evaluates cyclotron orbital resonance frequency f_c = qB / (2*pi*m), RF synchronization
 * match, turn count under Dee voltage, and maximum extraction kinetic energy.
 */
export function calculateCyclotronDynamics(
  ion: CyclotronIonId,
  bFieldT: number,
  deeVoltageKv: number,
  rfFreqMhz: number,
  extractionRadiusCm: number
): CyclotronResult {
  const cfgs: Record<CyclotronIonId, { label: string; z: number; a: number; massKg: number }> = {
    proton: { label: 'Proton (¹H⁺)', z: 1, a: 1, massKg: 1.6726e-27 },
    deuteron: { label: 'Deuteron (²H⁺)', z: 1, a: 2, massKg: 3.3444e-27 },
    helium: { label: 'Alpha (⁴He²⁺)', z: 2, a: 4, massKg: 6.6465e-27 },
    carbon: { label: 'Carbon (¹²C⁶⁺)', z: 6, a: 12, massKg: 1.9926e-26 },
  };
  const cfg = cfgs[ion] ?? cfgs.proton;
  const safeB = Math.max(0.2, Math.min(4.0, bFieldT));
  const safeV = Math.max(5, Math.min(250, deeVoltageKv));
  const safeR_m = Math.max(0.1, Math.min(1.5, extractionRadiusCm / 100));
  const qCoul = cfg.z * 1.6021766e-19;

  const resonantFreqMhz = (qCoul * safeB) / (2 * Math.PI * cfg.massKg) / 1e6;
  const freqDetunePct = (Math.abs(rfFreqMhz - resonantFreqMhz) / Math.max(0.1, resonantFreqMhz)) * 100;
  const resonanceLocked = freqDetunePct <= 8.0;

  // Non-relativistic / weak-relativity extraction K.E. = (q B R)^2 / (2 m) converted to MeV
  const idealKineticJ = Math.pow(qCoul * safeB * safeR_m, 2) / (2 * cfg.massKg);
  const idealKineticMev = idealKineticJ / 1.6021766e-13;
  // Phase slip limits effective reach unless RF clock stays close to cyclotron frequency
  const slipPenalty = Math.exp(-Math.pow(freqDetunePct / 12.0, 2));
  const extractionEnergyMev = idealKineticMev * slipPenalty;

  const energyGainPerTurnMev = (2 * cfg.z * safeV) / 1000;
  const turnsRequired = Math.max(2, Math.round(extractionEnergyMev / Math.max(0.001, energyGainPerTurnMev)));
  const restMassMev = cfg.a * 931.5;
  const gamma = 1 + extractionEnergyMev / restMassMev;
  const exitSpeedBeta = Math.sqrt(Math.max(0, 1 - 1 / (gamma * gamma)));

  const captureStatus: CyclotronResult['captureStatus'] = !resonanceLocked
    ? 'RF PHASE SLIP / DETUNED'
    : extractionEnergyMev >= 5.0
    ? 'EXTRACTION BEAM LOCKED'
    : 'BELOW EXTRACTION ENERGY';

  return {
    ionLabel: cfg.label,
    chargeZ: cfg.z,
    massNumberA: cfg.a,
    resonantFreqMhz,
    freqDetunePct,
    resonanceLocked,
    extractionEnergyMev,
    exitSpeedBeta,
    turnsRequired,
    captureStatus,
  };
}

export interface GravityBody {
  id: string;
  x: number;
  y: number;
  mass: number;
  radius: number;
  color: string;
  label: string;
}

export interface OrbitalProbe {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: { x: number; y: number }[];
  escaped: boolean;
  crashed: boolean;
}

/**
 * Integrates one Velocity-Verlet symplectic step for clickable slingshot probes
 * moving under N-body Newtonian point-mass gravity.
 */
export function stepNBodyOrbits(
  bodies: GravityBody[],
  probes: OrbitalProbe[],
  gScale: number,
  dt: number
): OrbitalProbe[] {
  const safeG = Math.max(0.2, Math.min(4.0, gScale)) * 3800;
  const accelAt = (px: number, py: number): [number, number] => {
    let ax = 0;
    let ay = 0;
    for (const b of bodies) {
      const dx = b.x - px;
      const dy = b.y - py;
      const rSq = dx * dx + dy * dy + 140;
      const r = Math.sqrt(rSq);
      const aMag = (safeG * b.mass) / rSq;
      ax += (aMag * dx) / r;
      ay += (aMag * dy) / r;
    }
    return [ax, ay];
  };

  return probes
    .map((p) => {
      if (p.crashed) return p;
      const [ax0, ay0] = accelAt(p.x, p.y);
      const nx = p.x + p.vx * dt + 0.5 * ax0 * dt * dt;
      const ny = p.y + p.vy * dt + 0.5 * ay0 * dt * dt;
      const [ax1, ay1] = accelAt(nx, ny);
      const nvx = p.vx + 0.5 * (ax0 + ax1) * dt;
      const nvy = p.vy + 0.5 * (ay0 + ay1) * dt;

      const hit = bodies.some((b) => Math.hypot(nx - b.x, ny - b.y) < b.radius + 3);
      const farOut = nx < -120 || nx > 840 || ny < -120 || ny > 540;
      const nextTrail = p.trail.length > 90 ? [...p.trail.slice(1), { x: nx, y: ny }] : [...p.trail, { x: nx, y: ny }];
      return {
        ...p,
        x: nx,
        y: ny,
        vx: nvx,
        vy: nvy,
        trail: nextTrail,
        crashed: hit,
        escaped: farOut,
      };
    })
    .filter((p) => !p.escaped || p.trail.length > 0);
}

export interface RippleSource {
  x: number;
  y: number;
  phaseOffset: number;
}

/**
 * Evaluates 2D wave superposition amplitude from multiple user-placed oscillating point sources.
 */
export function evaluateRippleAmplitude(
  x: number,
  y: number,
  timeS: number,
  sources: RippleSource[],
  freqHz: number,
  waveSpeedPx: number,
  damping: number
): number {
  const omega = 2 * Math.PI * Math.max(0.4, Math.min(8, freqHz));
  const k = omega / Math.max(30, Math.min(260, waveSpeedPx));
  let sum = 0;
  for (const s of sources) {
    const r = Math.hypot(x - s.x, y - s.y);
    const atten = Math.exp(-r * damping * 0.002) / Math.sqrt(Math.max(12, r));
    sum += Math.sin(k * r - omega * timeS + s.phaseOffset) * atten * 7.2;
  }
  return Math.max(-1.5, Math.min(1.5, sum));
}

export interface ElectricChargeNode {
  id: number;
  x: number;
  y: number;
  qSign: 1 | -1;
}

export interface CoulombTestIon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: { x: number; y: number }[];
}

/**
 * Evaluates total electrostatic field E(x, y) and steps mobile test protons dynamically
 * around clickable positive/negative point charges.
 */
export function evaluateElectricField(
  charges: ElectricChargeNode[],
  x: number,
  y: number,
  chargeStrength: number
): { ex: number; ey: number; mag: number } {
  let ex = 0;
  let ey = 0;
  const kQ = 18000 * Math.max(0.2, Math.min(5, chargeStrength));
  for (const c of charges) {
    const dx = x - c.x;
    const dy = y - c.y;
    const rSq = dx * dx + dy * dy + 220;
    const r = Math.sqrt(rSq);
    const eMag = (kQ * c.qSign) / rSq;
    ex += (eMag * dx) / r;
    ey += (eMag * dy) / r;
  }
  return { ex, ey, mag: Math.hypot(ex, ey) };
}

export function stepCoulombIons(
  charges: ElectricChargeNode[],
  ions: CoulombTestIon[],
  chargeStrength: number,
  dt: number
): CoulombTestIon[] {
  return ions
    .map((ion) => {
      const { ex, ey } = evaluateElectricField(charges, ion.x, ion.y, chargeStrength);
      const nvx = ion.vx + ex * dt * 2.8;
      const nvy = ion.vy + ey * dt * 2.8;
      const nx = ion.x + nvx * dt;
      const ny = ion.y + nvy * dt;
      const absorbed = charges.some((c) => c.qSign < 0 && Math.hypot(nx - c.x, ny - c.y) < 12);
      if (absorbed || nx < -30 || nx > 720 || ny < -30 || ny > 400) return null;
      const trail = ion.trail.length > 42 ? [...ion.trail.slice(1), { x: nx, y: ny }] : [...ion.trail, { x: nx, y: ny }];
      return { x: nx, y: ny, vx: nvx, vy: nvy, trail };
    })
    .filter((v): v is CoulombTestIon => v !== null);
}

export interface CosmicMuonResult {
  lorentzGamma: number;
  speedBeta: number;
  dilatedLifetimeUs: number;
  classicalSurvivalPct: number;
  relativisticSurvivalPct: number;
  dilationBoostFactor: number;
  verdictLabel: string;
}

/**
 * Calculates atmospheric cosmic-ray muon survival with vs without Einstein special relativity.
 */
export function calculateCosmicMuonSurvival(
  energyGev: number,
  altitudeKm: number,
  properLifetimeUs: number
): CosmicMuonResult {
  const mMuonGev = 0.105658;
  const safeE = Math.max(0.15, Math.min(50, energyGev));
  const safeAltM = Math.max(1000, Math.min(35000, altitudeKm * 1000));
  const safeTauS = Math.max(0.5, Math.min(10, properLifetimeUs)) * 1e-6;
  const c = 2.99792e8;

  const lorentzGamma = safeE / mMuonGev;
  const speedBeta = Math.sqrt(Math.max(0, 1 - 1 / (lorentzGamma * lorentzGamma)));
  const v = speedBeta * c;

  const tFlightLabS = safeAltM / Math.max(1e5, v);
  const classicalDecayRatio = tFlightLabS / safeTauS;
  const relativisticDecayRatio = tFlightLabS / (lorentzGamma * safeTauS);

  const classicalSurvivalPct = Math.exp(-Math.min(80, classicalDecayRatio)) * 100;
  const relativisticSurvivalPct = Math.exp(-Math.min(80, relativisticDecayRatio)) * 100;
  const dilatedLifetimeUs = lorentzGamma * properLifetimeUs;
  const dilationBoostFactor = relativisticSurvivalPct / Math.max(1e-12, classicalSurvivalPct);

  return {
    lorentzGamma,
    speedBeta,
    dilatedLifetimeUs,
    classicalSurvivalPct,
    relativisticSurvivalPct,
    dilationBoostFactor,
    verdictLabel:
      relativisticSurvivalPct > 35
        ? 'EINSTEIN TIME DILATION OPENS SEA-LEVEL DETECTOR FLOOD!'
        : relativisticSurvivalPct > 5
        ? 'MODERATE RELATIVISTIC SURVIVAL REACHING GROUND'
        : 'LOW BOOST: MOST MUONS DECAY MID-AIR TO e±νν̄',
  };
}

export interface BetatronFocusingResult {
  stableFocusing: boolean;
  phaseAdvanceDeg: number;
  transmissionPct: number;
  beamCentroidOffsetMm: number;
  trajectorySamples: { sFrac: number; centroidMm: number; envelopeMm: number }[];
  statusLabel: '100% TARGET LOCKED' | 'PARTIAL APERTURE SCRAPE' | 'FODO UNSTABLE BLOW-UP';
}

/**
 * Evaluates thin-lens quadrupole focusing channel + dipole trim deflection toward a downstream
 * target aperture with betatron oscillatory envelope sampling.
 */
export function calculateBetatronFocusing(
  quadStrength: number,
  trimDipoleMrad: number,
  initialOffsetMm: number,
  apertureHalfMm: number
): BetatronFocusingResult {
  const k = Math.max(0.1, Math.min(2.6, quadStrength));
  // Symmetric normalized FODO trace stability: stable when k in (0.15, 1.98)
  const cosMu = 1 - 0.5 * k * k;
  const stableFocusing = Math.abs(cosMu) < 0.999;
  const muRad = stableFocusing ? Math.acos(Math.max(-0.999, Math.min(0.999, cosMu))) : Math.PI;
  const phaseAdvanceDeg = (muRad * 180) / Math.PI;

  const safeAp = Math.max(8, Math.min(40, apertureHalfMm));
  const samples: { sFrac: number; centroidMm: number; envelopeMm: number }[] = [];
  let maxExcursion = 0;

  for (let i = 0; i <= 36; i++) {
    const sFrac = i / 36;
    const kickDeflectionMm = trimDipoleMrad * 2.8 * Math.sin(sFrac * Math.PI * 0.95);
    const oscillation = stableFocusing
      ? Math.cos(sFrac * muRad * 3.0) * (initialOffsetMm * 0.85) + kickDeflectionMm
      : (initialOffsetMm + Math.sign(initialOffsetMm || 1) * 4) * Math.exp(sFrac * (k - 1.85) * 4.2) + kickDeflectionMm;

    const envMod = stableFocusing
      ? 4.2 + 2.4 * Math.abs(Math.sin(sFrac * muRad * 1.5)) + Math.max(0, (1.0 - k) * 3.5)
      : 5.0 * Math.exp(sFrac * (k - 1.85) * 3.8);

    const peakAtS = Math.abs(oscillation) + envMod;
    if (peakAtS > maxExcursion) maxExcursion = peakAtS;
    samples.push({ sFrac, centroidMm: oscillation, envelopeMm: envMod });
  }

  const endSample = samples[samples.length - 1];
  const beamCentroidOffsetMm = endSample.centroidMm;
  const targetHitFrac = stableFocusing
    ? Math.max(0, Math.min(1, (safeAp - Math.abs(beamCentroidOffsetMm)) / Math.max(2, endSample.envelopeMm * 0.85)))
    : 0.05;
  const scrapePenalty = maxExcursion > safeAp ? Math.max(0.1, safeAp / maxExcursion) : 1.0;
  const transmissionPct = stableFocusing ? Math.min(100, Math.round(targetHitFrac * scrapePenalty * 100)) : 4;

  const statusLabel: BetatronFocusingResult['statusLabel'] = !stableFocusing
    ? 'FODO UNSTABLE BLOW-UP'
    : transmissionPct >= 88
    ? '100% TARGET LOCKED'
    : 'PARTIAL APERTURE SCRAPE';

  return {
    stableFocusing,
    phaseAdvanceDeg,
    transmissionPct,
    beamCentroidOffsetMm,
    trajectorySamples: samples,
    statusLabel,
  };
}
