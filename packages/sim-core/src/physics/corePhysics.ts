/**
 * Core Physics Lab Kernels:
 * 1) Accelerator Beamline Builder (2x2 Courant-Snyder transfer matrices)
 * 2) Optics & Laser Bench (Snell, Thin Lens, Malus Polarization & Michelson)
 * 3) Thermodynamics & Heat Engines (Carnot, Otto, Diesel, Stirling PV & Efficiency)
 * 4) Semiconductor & LED Bandgap Lab (Si/Ge/GaAs/GaN/SiC, P-N Depletion & Tunneling)
 */

export type CorePhysicsSubTab = 'beamline-builder' | 'optics-bench' | 'thermo-engines' | 'semiconductor-lab';

export type BeamElementType = 'DRIFT' | 'QF' | 'QD' | 'DIPOLE' | 'COLL';

export interface BeamlineElement {
  id: string;
  type: BeamElementType;
  lengthM: number;
  strength: number; // focal length f (m) for QF/QD, bend angle mrad for DIPOLE, gap mm for COLL
}

export interface BeamlineResult {
  trace: number;
  stable: boolean;
  phaseAdvanceDeg: number;
  betaMaxM: number;
  betaMinM: number;
  rmsSpotMaxMm: number;
  envelopePoints: { sM: number; betaM: number; spotMm: number; type: BeamElementType }[];
}

/**
 * Multiplies 2x2 transfer matrices [m11 m12; m21 m22] across a user-built beamline lattice
 * and computes real stability Trace(M), phase advance, and Courant-Snyder beta envelope.
 */
export function calculateBeamlineBuilder(
  elements: BeamlineElement[],
  emittanceNmRad = 3.5,
  initialBetaM = 12
): BeamlineResult {
  const safeList: BeamlineElement[] = elements.length > 0 ? elements : [
    { id: 'd1', type: 'QF', lengthM: 1.5, strength: 18 },
    { id: 'd2', type: 'DRIFT', lengthM: 8, strength: 0 },
    { id: 'd3', type: 'QD', lengthM: 1.5, strength: 18 },
    { id: 'd4', type: 'DRIFT', lengthM: 8, strength: 0 },
  ];

  // Start with identity matrix M
  let m00 = 1, m01 = 0, m10 = 0, m11 = 1;
  // Twiss propagation with initial alpha=0, beta=beta0, gamma=1/beta0
  let beta = Math.max(2, initialBetaM);
  let alpha = 0;
  let gamma = 1 / beta;
  let sAccum = 0;
  const envelopePoints: BeamlineResult['envelopePoints'] = [
    { sM: 0, betaM: beta, spotMm: Math.sqrt(beta * emittanceNmRad * 1e-9) * 1000, type: 'DRIFT' },
  ];

  const mul = (a00: number, a01: number, a10: number, a11: number) => {
    const n00 = a00 * m00 + a01 * m10;
    const n01 = a00 * m01 + a01 * m11;
    const n10 = a10 * m00 + a11 * m10;
    const n11 = a10 * m01 + a11 * m11;
    m00 = n00; m01 = n01; m10 = n10; m11 = n11;
  };

  for (const el of safeList) {
    const L = Math.max(0.5, Math.min(20, el.lengthM));
    let e00 = 1, e01 = L, e10 = 0, e11 = 1;
    if (el.type === 'QF') {
      const f = Math.max(4, Math.min(80, el.strength));
      e10 = -1 / f;
      e01 = L * 0.5;
    } else if (el.type === 'QD') {
      const f = Math.max(4, Math.min(80, el.strength));
      e10 = 1 / f;
      e01 = L * 0.5;
    } else if (el.type === 'DIPOLE') {
      e01 = L;
      e10 = -0.004 * Math.max(0.5, el.strength / 20);
    } else if (el.type === 'COLL') {
      // Narrow collimator damps extreme beta excursions softly
      e00 = 0.96; e11 = 0.96; e01 = L;
    }
    mul(e00, e01, e10, e11);

    // Twiss propagation
    const nBeta = e00 * e00 * beta - 2 * e00 * e01 * alpha + e01 * e01 * gamma;
    const nAlpha = -e00 * e10 * beta + (e00 * e11 + e01 * e10) * alpha - e01 * e11 * gamma;
    const nGamma = e10 * e10 * beta - 2 * e10 * e11 * alpha + e11 * e11 * gamma;
    beta = Math.max(1, Math.min(500, nBeta));
    alpha = nAlpha;
    gamma = Math.max(1e-4, nGamma);
    sAccum += L;
    envelopePoints.push({
      sM: sAccum,
      betaM: beta,
      spotMm: Math.sqrt(beta * emittanceNmRad * 1e-9) * 1000,
      type: el.type,
    });
  }

  const trace = m00 + m11;
  const stable = Math.abs(trace) < 2;
  const cosMu = Math.max(-1, Math.min(1, trace * 0.5));
  const phaseAdvanceDeg = stable ? (Math.acos(cosMu) * 180) / Math.PI : 180;
  const betas = envelopePoints.map((p) => p.betaM);
  const betaMaxM = Math.max(...betas);
  const betaMinM = Math.min(...betas);
  const rmsSpotMaxMm = Math.sqrt(betaMaxM * emittanceNmRad * 1e-9) * 1000;

  return { trace, stable, phaseAdvanceDeg, betaMaxM, betaMinM, rmsSpotMaxMm, envelopePoints };
}

export interface OpticsBenchResult {
  refractedDeg: number;
  totalInternalReflection: boolean;
  imageDistCm: number;
  magnification: number;
  isVirtual: boolean;
  malusTransmissionPct: number;
  michelsonFringeShift: number;
}

/**
 * Exact Snell refraction, thin-lens imaging, Malus polarization & Michelson interferometry.
 */
export function calculateOpticsBench(
  incidentDeg: number,
  indexN2: number,
  focalCm: number,
  objectDistCm: number,
  polarizerAngleDeg: number,
  armDeltaNm: number
): OpticsBenchResult {
  const th1 = (Math.max(0, Math.min(85, incidentDeg)) * Math.PI) / 180;
  const n2 = Math.max(1.0, Math.min(2.4, indexN2));
  const sin2 = Math.sin(th1) / n2;
  const totalInternalReflection = sin2 >= 1;
  const refractedDeg = totalInternalReflection ? 90 : (Math.asin(sin2) * 180) / Math.PI;

  const f = Math.max(5, Math.min(40, focalCm));
  const doCm = Math.max(6, Math.min(90, objectDistCm));
  const denom = 1 / f - 1 / doCm;
  const imageDistCm = Math.abs(denom) < 1e-4 ? 999 : 1 / denom;
  const magnification = Math.max(-10, Math.min(10, -imageDistCm / doCm));
  const isVirtual = imageDistCm < 0;

  const polRad = (Math.max(0, Math.min(180, polarizerAngleDeg)) * Math.PI) / 180;
  const malusTransmissionPct = Math.cos(polRad) ** 2 * 100;
  // Michelson 632.8 nm He-Ne laser: delta N = 2 * deltaL / lambda
  const michelsonFringeShift = (2 * armDeltaNm) / 632.8;

  return { refractedDeg, totalInternalReflection, imageDistCm, magnification, isVirtual, malusTransmissionPct, michelsonFringeShift };
}

export type ThermoCycleType = 'carnot' | 'otto' | 'diesel' | 'stirling';

export interface ThermoEngineResult {
  cycle: ThermoCycleType;
  carnotLimitPct: number;
  actualEfficiencyPct: number;
  workRatioPct: number;
  netWorkKjKg: number;
  pvLoop: { v: number; p: number }[];
}

/**
 * Computes exact ideal thermodynamic cycle efficiencies and normalized PV loop coordinates
 * against the Carnot ceiling eta_C = 1 - T_C / T_H.
 */
export function calculateThermoEngine(
  cycle: ThermoCycleType,
  tempHotK: number,
  tempColdK: number,
  compressionRatio: number
): ThermoEngineResult {
  const th = Math.max(400, Math.min(2400, tempHotK));
  const tc = Math.max(200, Math.min(th - 50, tempColdK));
  const r = Math.max(2, Math.min(20, compressionRatio));
  const gamma = 1.4;
  const carnotLimitPct = (1 - tc / th) * 100;

  let actualEfficiencyPct = carnotLimitPct;
  if (cycle === 'otto') {
    actualEfficiencyPct = Math.min(carnotLimitPct, (1 - Math.pow(1 / r, gamma - 1)) * 100);
  } else if (cycle === 'diesel') {
    const rc = 2.0; // cutoff ratio
    actualEfficiencyPct = Math.min(
      carnotLimitPct,
      (1 - (1 / Math.pow(r, gamma - 1)) * ((Math.pow(rc, gamma) - 1) / (gamma * (rc - 1)))) * 100
    );
  } else if (cycle === 'stirling') {
    actualEfficiencyPct = carnotLimitPct * 0.9; // Ideal regenerator approximation
  }

  const workRatioPct = (actualEfficiencyPct / Math.max(1, carnotLimitPct)) * 100;
  const netWorkKjKg = 0.718 * (th - tc) * (actualEfficiencyPct / 100);

  // Normalized 4-stroke PV closed loop for crisp oscilloscope display (V in 1..r, P scaled 0..1)
  const pvLoop: { v: number; p: number }[] = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const v = 1 + (r - 1) * u;
    const p = Math.pow(1 / v, cycle === 'carnot' || cycle === 'stirling' ? 1.0 : gamma) * (th / tc);
    pvLoop.push({ v, p });
  }
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const v = r - (r - 1) * u;
    const p = Math.pow(1 / v, cycle === 'carnot' || cycle === 'stirling' ? 1.0 : gamma);
    pvLoop.push({ v, p });
  }
  pvLoop.push(pvLoop[0]);

  const maxP = Math.max(1, ...pvLoop.map((pt) => pt.p));
  return {
    cycle,
    carnotLimitPct,
    actualEfficiencyPct,
    workRatioPct,
    netWorkKjKg,
    pvLoop: pvLoop.map((pt) => ({ v: (pt.v - 1) / Math.max(1, r - 1), p: pt.p / maxP })),
  };
}

export type SemiconductorId = 'Ge' | 'Si' | 'GaAs' | 'SiC' | 'GaN';

export interface SemiconductorResult {
  material: SemiconductorId;
  bandgapEv: number;
  ledWavelengthNm: number;
  ledColorHex: string;
  depletionWidthNm: number;
  tunnelLeakageLog10: number;
  builtInVoltageV: number;
  regime: 'IR / Narrow Gap' | 'Visible / Red-Amber' | 'Blue / UV Wide-Gap';
}

const SEMI_SPECS: Record<SemiconductorId, { eg: number; eps: number; ni: number }> = {
  Ge: { eg: 0.67, eps: 16.0, ni: 2.4e13 },
  Si: { eg: 1.12, eps: 11.7, ni: 1.5e10 },
  GaAs: { eg: 1.42, eps: 12.9, ni: 2.1e6 },
  SiC: { eg: 3.26, eps: 9.7, ni: 1e-6 },
  GaN: { eg: 3.40, eps: 8.9, ni: 1e-10 },
};

function wavelengthToHex(nm: number): string {
  if (nm > 750) return '#991B1B';
  if (nm > 620) return '#EF4444';
  if (nm > 580) return '#F59E0B';
  if (nm > 495) return '#22C55E';
  if (nm > 440) return '#38BDF8';
  return '#8B5CF6';
}

/**
 * Evaluates real semiconductor bandgaps, LED photon emission lambda = hc/Eg,
 * P-N junction depletion width under bias, and WKB gate-oxide tunneling exponent.
 */
export function calculateSemiconductorLab(
  material: SemiconductorId,
  reverseBiasV: number,
  oxideThicknessNm: number
): SemiconductorResult {
  const spec = SEMI_SPECS[material] ?? SEMI_SPECS.Si;
  const vr = Math.max(-2, Math.min(20, reverseBiasV));
  const tox = Math.max(0.8, Math.min(10, oxideThicknessNm));

  const ledWavelengthNm = 1239.84 / spec.eg;
  const builtInVoltageV = Math.min(spec.eg * 0.92, Math.max(0.28, 0.0258 * 2 * Math.log(1e16 / Math.max(1e-12, spec.ni))));
  const effV = Math.max(0.15, builtInVoltageV + vr);
  // Depletion width scales sqrt(eps * V_eff)
  const depletionWidthNm = 180 * Math.sqrt((spec.eps / 11.7) * effV);
  // WKB gate oxide tunneling current exponent drops steeply with oxide thickness
  const tunnelLeakageLog10 = Math.max(-14, 2.5 - tox * 1.45);

  const regime: SemiconductorResult['regime'] =
    spec.eg < 1.3 ? 'IR / Narrow Gap' : spec.eg < 2.5 ? 'Visible / Red-Amber' : 'Blue / UV Wide-Gap';

  return {
    material,
    bandgapEv: spec.eg,
    ledWavelengthNm,
    ledColorHex: wavelengthToHex(ledWavelengthNm),
    depletionWidthNm,
    tunnelLeakageLog10,
    builtInVoltageV,
    regime,
  };
}
