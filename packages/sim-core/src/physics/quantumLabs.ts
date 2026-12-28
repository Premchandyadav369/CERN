/**
 * Quantum Mechanics, Qubit Computing, Nuclear Fission/Fusion, BEC Laser Cooling & PET Decay Models.
 */

export interface DoubleSlitResult {
  fringeVisibility: number;
  whichWayDistinguishability: number;
  complementaritySumSq: number;
  fringeSpacingMm: number;
  intensityCurve: number[]; // Normalized 61-point screen distribution
  regime: 'COHERENT WAVE INTERFERENCE' | 'ERASER RESTORED FRINGES' | 'PARTICLE PARTIAL WHICH-WAY' | 'CLASSICAL TWO-BUMP';
}

/**
 * Evaluates wave-particle duality complementarity V^2 + D^2 <= 1, single-slit Fraunhofer
 * envelope modulation, and quantum-eraser coherence recovery across a virtual screen.
 */
export function calculateDoubleSlitInterference(
  wavelengthNm: number,
  slitSepUm: number,
  slitWidthUm: number,
  whichWayDetectorFrac: number,
  eraserOn: boolean,
  screenDistM = 1.5
): DoubleSlitResult {
  const lambdaM = Math.max(380, Math.min(780, wavelengthNm)) * 1e-9;
  const dM = Math.max(20, Math.min(250, slitSepUm)) * 1e-6;
  const aM = Math.max(5, Math.min(80, slitWidthUm)) * 1e-6;
  const D_det = Math.max(0, Math.min(1, whichWayDetectorFrac));

  const D_effective = eraserOn ? D_det * 0.12 : D_det;
  const fringeVisibility = Math.sqrt(Math.max(0, 1 - D_effective * D_effective));
  const complementaritySumSq = fringeVisibility * fringeVisibility + D_effective * D_effective;

  const fringeSpacingMm = ((lambdaM * screenDistM) / dM) * 1000;

  // Sample 61 positions from -12 mm to +12 mm
  const intensityCurve: number[] = [];
  for (let i = 0; i <= 60; i++) {
    const yMm = -12 + (i / 60) * 24;
    const sinTheta = (yMm * 1e-3) / screenDistM;
    const alpha = (Math.PI * aM * sinTheta) / lambdaM;
    const beta = (Math.PI * dM * sinTheta) / lambdaM;
    const env = Math.abs(alpha) < 1e-6 ? 1 : Math.pow(Math.sin(alpha) / alpha, 2);
    const inter = 0.5 * (1 + fringeVisibility * Math.cos(2 * beta));
    intensityCurve.push(env * inter);
  }

  let regime: DoubleSlitResult['regime'] = 'COHERENT WAVE INTERFERENCE';
  if (eraserOn && D_det > 0.35) regime = 'ERASER RESTORED FRINGES';
  else if (fringeVisibility < 0.15) regime = 'CLASSICAL TWO-BUMP';
  else if (fringeVisibility < 0.85) regime = 'PARTICLE PARTIAL WHICH-WAY';

  return {
    fringeVisibility,
    whichWayDistinguishability: D_effective,
    complementaritySumSq,
    fringeSpacingMm,
    intensityCurve,
    regime,
  };
}

export type QuantumGateId = 'H' | 'X' | 'Z' | 'S' | 'T' | 'CNOT';

export interface QubitBlochResult {
  rx: number;
  ry: number;
  rz: number;
  probZeroPct: number;
  probOnePct: number;
  purity: number;
  fidelityPct: number;
  coherenceLabel: string;
  isEntangled: boolean;
  concurrence: number;
  bellStateLabel: string;
  prob00Pct: number;
  prob01Pct: number;
  prob10Pct: number;
  prob11Pct: number;
}

/**
 * Propagates a 2-qubit register |00> through single-qubit gates on Qubit A (H, X, Z, S, T)
 * and 2-qubit CNOT(A->B) entanglement, tracing out Qubit B for the reduced Bloch vector + T1/T2 noise.
 */
export function calculateQubitBlochState(
  gates: QuantumGateId[],
  t1Us: number,
  t2Us: number,
  circuitTimeUs: number
): QubitBlochResult {
  // Complex state amplitudes for |00>, |01>, |10>, |11>
  let s00r = 1, s00i = 0;
  let s01r = 0, s01i = 0;
  let s10r = 0, s10i = 0;
  let s11r = 0, s11i = 0;

  const invSqrt2 = Math.SQRT1_2;
  for (const g of gates) {
    if (g === 'H') {
      const n00r = (s00r + s10r) * invSqrt2, n00i = (s00i + s10i) * invSqrt2;
      const n10r = (s00r - s10r) * invSqrt2, n10i = (s00i - s10i) * invSqrt2;
      const n01r = (s01r + s11r) * invSqrt2, n01i = (s01i + s11i) * invSqrt2;
      const n11r = (s01r - s11r) * invSqrt2, n11i = (s01i - s11i) * invSqrt2;
      s00r = n00r; s00i = n00i; s10r = n10r; s10i = n10i;
      s01r = n01r; s01i = n01i; s11r = n11r; s11i = n11i;
    } else if (g === 'X') {
      [s00r, s10r] = [s10r, s00r]; [s00i, s10i] = [s10i, s00i];
      [s01r, s11r] = [s11r, s01r]; [s01i, s11i] = [s11i, s01i];
    } else if (g === 'Z') {
      s10r = -s10r; s10i = -s10i;
      s11r = -s11r; s11i = -s11i;
    } else if (g === 'S') {
      const n10r = -s10i, n10i = s10r;
      const n11r = -s11i, n11i = s11r;
      s10r = n10r; s10i = n10i; s11r = n11r; s11i = n11i;
    } else if (g === 'T') {
      const n10r = (s10r - s10i) * invSqrt2, n10i = (s10r + s10i) * invSqrt2;
      const n11r = (s11r - s11i) * invSqrt2, n11i = (s11r + s11i) * invSqrt2;
      s10r = n10r; s10i = n10i; s11r = n11r; s11i = n11i;
    } else if (g === 'CNOT') {
      [s10r, s11r] = [s11r, s10r];
      [s10i, s11i] = [s11i, s10i];
    }
  }

  // Exact partial trace rho_A = Tr_B(|psi><psi|):
  // rho00 = |00|^2 + |01|^2, rho11 = |10|^2 + |11|^2
  // rho01 = c00 * c10* + c01 * c11* -> idealRx = 2 Re(rho01), idealRy = -2 Im(rho01)
  const rho00 = s00r * s00r + s00i * s00i + s01r * s01r + s01i * s01i;
  const rho11 = s10r * s10r + s10i * s10i + s11r * s11r + s11i * s11i;
  const rho01r = s00r * s10r + s00i * s10i + s01r * s11r + s01i * s11i;
  const rho01i = s00i * s10r - s00r * s10i + s01i * s11r - s01r * s11i;

  const idealRx = 2 * rho01r;
  const idealRy = -2 * rho01i;
  const idealRz = rho00 - rho11;

  // Decoherence factors over circuitTimeUs
  const safeT1 = Math.max(5, t1Us);
  const safeT2 = Math.max(2, Math.min(safeT1 * 2, t2Us));
  const dt = Math.max(0, circuitTimeUs);
  const decayT1 = Math.exp(-dt / safeT1);
  const decayT2 = Math.exp(-dt / safeT2);

  const rx = idealRx * decayT2;
  const ry = idealRy * decayT2;
  const rz = 1 + (idealRz - 1) * decayT1;

  // Wootters pure-state concurrence C = 2 |c00*c11 - c01*c10| damped by T2 dephasing
  const detRe = (s00r * s11r - s00i * s11i) - (s01r * s10r - s01i * s10i);
  const detIm = (s00r * s11i + s00i * s11r) - (s01r * s10i + s01i * s10r);
  const concurrence = Math.min(1, 2 * Math.hypot(detRe, detIm) * decayT2);
  const isEntangled = concurrence > 0.15;

  // Joint Born probabilities blended toward thermal ground population under T1 damping
  const p00i = s00r * s00r + s00i * s00i;
  const p01i = s01r * s01r + s01i * s01i;
  const p10i = s10r * s10r + s10i * s10i;
  const p11i = s11r * s11r + s11i * s11i;
  const prob00Pct = (p00i * decayT1 + (1 - decayT1)) * 100;
  const prob01Pct = p01i * decayT1 * 100;
  const prob10Pct = p10i * decayT1 * 100;
  const prob11Pct = p11i * decayT1 * 100;

  const probZeroPct = Math.min(100, Math.max(0, 50 * (1 + rz)));
  const probOnePct = 100 - probZeroPct;
  const rSq = rx * rx + ry * ry + rz * rz;
  const purity = 0.5 * (1 + rSq);
  const overlap = 0.5 * (1 + rx * idealRx + ry * idealRy + rz * idealRz);
  const fidelityPct = Math.min(100, Math.max(0, overlap * 100));

  const bellStateLabel = !isEntangled
    ? 'SEPARABLE PRODUCT STATE'
    : p11i > 0.25 && p00i > 0.25
    ? '|Φ±⟩ BELL MAX-ENTANGLED PAIR'
    : '|Ψ±⟩ ANTI-CORRELATED BELL PAIR';

  return {
    rx,
    ry,
    rz,
    probZeroPct,
    probOnePct,
    purity,
    fidelityPct,
    coherenceLabel:
      isEntangled
        ? `BELL CONCURRENCE C = ${concurrence.toFixed(2)}`
        : fidelityPct > 92
        ? 'HIGH-FIDELITY SUPERPOSITION'
        : fidelityPct > 72
        ? 'DEPHASING NOISE DRIFT'
        : 'THERMAL DECOHERENCE LIMIT',
    isEntangled,
    concurrence,
    bellStateLabel,
    prob00Pct,
    prob01Pct,
    prob10Pct,
    prob11Pct,
  };
}

export interface ReactorFusionResult {
  mode: 'fission' | 'fusion';
  keff: number;
  thermalPowerMw: number;
  tripleProductE20: number;
  fusionGainQ: number;
  ignitionAchieved: boolean;
  regime: 'SUBCRITICAL / COOL' | 'CRITICAL STEADY-STATE' | 'PROMPT EXCURSION / SCRAM' | 'DT IGNITION (Q ≥ 10)';
}

/**
 * Evaluates either a PWR uranium fission chain reaction (rod insertion -> k_eff) or an
 * ITER-class D-T magnetic confinement tokamak (Lawson criterion triple product n T tau_E).
 */
export function calculateNuclearReactorFusion(
  mode: 'fission' | 'fusion',
  controlRodInsertionPct: number,
  plasmaTempKev: number,
  densityE20: number,
  confinementTauS: number
): ReactorFusionResult {
  if (mode === 'fission') {
    const safeRod = Math.max(0, Math.min(100, controlRodInsertionPct));
    const keff = Math.max(0.45, Math.min(1.06, 1.045 - (safeRod / 100) * 0.55));
    const reactivity = keff - 1.0;
    const thermalPowerMw = keff < 0.995 ? Math.max(20, 450 * keff) : Math.min(6500, 3000 * Math.exp(reactivity * 45));
    let regime: ReactorFusionResult['regime'] = 'CRITICAL STEADY-STATE';
    if (keff < 0.992) regime = 'SUBCRITICAL / COOL';
    else if (keff > 1.007) regime = 'PROMPT EXCURSION / SCRAM';

    return {
      mode,
      keff,
      thermalPowerMw,
      tripleProductE20: 0,
      fusionGainQ: 0,
      ignitionAchieved: false,
      regime,
    };
  }

  const safeT = Math.max(2, Math.min(45, plasmaTempKev));
  const safeN = Math.max(0.2, Math.min(4.0, densityE20));
  const safeTau = Math.max(0.2, Math.min(8.0, confinementTauS));

  // D-T fusion reactivity peak around 14-22 keV
  const sigmaVNorm = Math.exp(-Math.pow((Math.log(safeT) - Math.log(16)) / 0.95, 2));
  const tripleProductE20 = safeN * safeT * safeTau;
  // ITER nominal Q ~ 10 around n*T*tau ~ 25..35 x 10^20 keV s / m^3
  const fusionGainQ = Math.min(35, (tripleProductE20 / 3.2) * (0.45 + 0.55 * sigmaVNorm));
  const thermalPowerMw = fusionGainQ * 50; // 50 MW heating input -> 500 MW at Q=10
  const ignitionAchieved = fusionGainQ >= 10.0;

  return {
    mode,
    keff: 1.0,
    thermalPowerMw,
    tripleProductE20,
    fusionGainQ,
    ignitionAchieved,
    regime: ignitionAchieved ? 'DT IGNITION (Q ≥ 10)' : 'SUBCRITICAL / COOL',
  };
}

export interface LaserCoolingBecResult {
  dopplerTempUk: number;
  criticalTempNk: number;
  actualTempNk: number;
  condensateFractionPct: number;
  deBroglieUm: number;
  isCondensed: boolean;
}

/**
 * Evaluates Rubidium-87 laser optical molasses Doppler limit and Bose-Einstein
 * condensation phase-space onset N_0/N = 1 - (T/T_c)^3.
 */
export function calculateLaserCoolingBec(
  atomCountThousands: number,
  trapFreqHz: number,
  evaporativeTempNk: number,
  detuningGamma: number
): LaserCoolingBecResult {
  const N = Math.max(10, Math.min(2000, atomCountThousands)) * 1000;
  const omegaBar = 2 * Math.PI * Math.max(20, Math.min(800, trapFreqHz));
  const safeDetune = Math.max(0.2, Math.min(3.0, Math.abs(detuningGamma)));

  // Rb-87 Doppler cooling minimum around ~146 uK at optimal delta = -Gamma/2
  const dopplerTempUk = 146 * ((safeDetune / 0.5 + 0.5 / safeDetune) * 0.5);

  // Critical BEC temperature k_B T_c = hbar * omega * (N / 1.202)^(1/3)
  const hbar = 1.0545718e-34;
  const kB = 1.380649e-23;
  const criticalTempNk = ((hbar * omegaBar * Math.cbrt(N / 1.202)) / kB) * 1e9;
  const actualTempNk = Math.max(15, Math.min(1200, evaporativeTempNk));

  const ratio = actualTempNk / Math.max(1, criticalTempNk);
  const condensateFractionPct = ratio >= 1 ? 0 : (1 - Math.pow(ratio, 3)) * 100;
  const deBroglieUm = Math.min(12, 1.9 * Math.sqrt(100 / actualTempNk));

  return {
    dopplerTempUk,
    criticalTempNk,
    actualTempNk,
    condensateFractionPct,
    deBroglieUm,
    isCondensed: condensateFractionPct > 5,
  };
}

export type IsotopeId = 'c14' | 'f18' | 'tc99m' | 'u238';

export interface IsotopePetResult {
  label: string;
  halfLifeDisplay: string;
  remainingPct: number;
  decayRateRel: number;
  radiocarbonAgeYears: number;
  petLorResolutionMm: number;
}

/**
 * Computes exponential radioactive decay N(t) = N0 exp(-lambda*t), Carbon-14 dating age,
 * and F-18 medical PET scan 511 keV back-to-back gamma coincidence Line-of-Response precision.
 */
export function calculateIsotopeDecayPet(
  isotopeId: IsotopeId,
  halfLivesElapsed: number,
  detectorRingRadiusMm: number
): IsotopePetResult {
  const specs: Record<IsotopeId, { label: string; halfLifeDisplay: string; halfLifeYears: number }> = {
    c14: { label: 'Carbon-14 (β⁻ Archeology Dating)', halfLifeDisplay: '5,730 years', halfLifeYears: 5730 },
    f18: { label: 'Fluorine-18 (PET 511 keV e⁺)', halfLifeDisplay: '109.7 min', halfLifeYears: 0.0002087 },
    tc99m: { label: 'Technetium-99m (Medical SPECT)', halfLifeDisplay: '6.01 hours', halfLifeYears: 0.000686 },
    u238: { label: 'Uranium-238 (Geochronology)', halfLifeDisplay: '4.468 Gyr', halfLifeYears: 4.468e9 },
  };
  const spec = specs[isotopeId] ?? specs.c14;
  const hl = Math.max(0, Math.min(6, halfLivesElapsed));
  const remainingPct = Math.pow(0.5, hl) * 100;
  const radiocarbonAgeYears = Math.round(hl * spec.halfLifeYears);

  // Photon non-collinearity (0.25 deg) blurs PET LOR proportional to ring radius
  const ringR = Math.max(180, Math.min(550, detectorRingRadiusMm));
  const petLorResolutionMm = 1.2 + ringR * 0.0044;

  return {
    label: spec.label,
    halfLifeDisplay: spec.halfLifeDisplay,
    remainingPct,
    decayRateRel: remainingPct / 100,
    radiocarbonAgeYears,
    petLorResolutionMm,
  };
}

export interface BindingEnergyCurvePoint {
  massA: number;
  bindingMeVPerNucleon: number;
}

export interface BindingStellarResult {
  massNumberA: number;
  atomicNumberZ: number;
  nuclideLabel: string;
  bindingMeVPerNucleon: number;
  totalBindingMeV: number;
  processRegion: 'FUSION CLIMB (A < 56, STARS RELEASE Δmc²)' | 'IRON PEAK STABILITY (A ≈ 56–62)' | 'CONTROLLED FISSION DESCENT (A > 56)';
  reactorKeff: number;
  reactorPowerMw: number;
  reactorState: 'SUBCRITICAL SHUTDOWN' | 'CRITICAL STEADY POWER' | 'AUTOMATIC SCRAM TRIP';
  stellarPpRateRel: number;
  stellarLuminosityRel: number;
  curvePoints: BindingEnergyCurvePoint[];
}

const ELEMENT_SYMBOLS = [
  '', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne',
  'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca',
  'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn',
  'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb', 'Sr', 'Y', 'Zr',
  'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn',
  'Sb', 'Te', 'I', 'Xe', 'Cs', 'Ba', 'La', 'Ce', 'Pr', 'Nd',
  'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb',
  'Lu', 'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg',
  'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn', 'Fr', 'Ra', 'Ac', 'Th',
  'Pa', 'U', 'Np', 'Pu', 'Am', 'Cm',
];

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
};

function formatNuclide(a: number, z: number): string {
  const sup = String(a).split('').map((d) => SUPERSCRIPT_DIGITS[d] ?? d).join('');
  return `${sup}${ELEMENT_SYMBOLS[z] ?? `Z${z}`}`;
}

/**
 * Computes peaceful nuclear binding energy per nucleon via the Bethe-Weizsacker semi-empirical mass
 * formula (maximizing integer Z along the beta-stability valley, anchored to AME2020 canonical
 * nuclides) across A = 2..238, alongside moderated reactor k_eff and stellar p-p/CNO scaling.
 */
export function calculateBindingEnergyAndNucleosynthesis(
  massNumberA: number,
  controlRodInsertionPct: number,
  stellarCoreTempMk: number
): BindingStellarResult {
  const safeA = Math.max(2, Math.min(238, Math.round(massNumberA)));

  // AME2020 experimental reference anchors for canonical nuclides
  const ameAnchors: Record<number, { z: number; ba: number }> = {
    2: { z: 1, ba: 1.112 },
    4: { z: 2, ba: 7.074 },
    12: { z: 6, ba: 7.680 },
    16: { z: 8, ba: 7.976 },
    56: { z: 26, ba: 8.790 },
    62: { z: 28, ba: 8.795 },
    208: { z: 82, ba: 7.867 },
    235: { z: 92, ba: 7.591 },
    238: { z: 92, ba: 7.570 },
  };

  // Standard Bethe-Weizsacker coefficients (MeV)
  const aV = 15.75, aS = 17.8, aC = 0.711, aA = 23.7, aP = 11.18;
  const evalSemf = (a: number, z: number): number => {
    const n = a - z;
    const delta = a % 2 === 0 ? (z % 2 === 0 ? aP / Math.sqrt(a) : -aP / Math.sqrt(a)) : 0;
    const total =
      aV * a -
      aS * Math.pow(a, 2 / 3) -
      aC * ((z * (z - 1)) / Math.pow(a, 1 / 3)) -
      aA * (Math.pow(n - z, 2) / a) +
      delta;
    return Math.max(0.5, total / a);
  };

  const computeBa = (a: number): { z: number; ba: number } => {
    if (ameAnchors[a]) return ameAnchors[a];
    // Maximize B(A, Z) over integer Z around the continuous beta-stability valley
    const zEst = Math.round(a / (2 + 0.015 * Math.pow(a, 2 / 3)));
    let bestZ = Math.max(1, Math.min(a - 1, zEst));
    let bestBa = -Infinity;
    for (let z = Math.max(1, zEst - 3); z <= Math.min(a - 1, zEst + 3); z++) {
      const ba = evalSemf(a, z);
      if (ba > bestBa) {
        bestBa = ba;
        bestZ = z;
      }
    }
    return { z: bestZ, ba: bestBa };
  };

  const curvePoints: BindingEnergyCurvePoint[] = [];
  for (let a = 2; a <= 238; a += 4) {
    curvePoints.push({ massA: a, bindingMeVPerNucleon: computeBa(a).ba });
  }
  const active = computeBa(safeA);

  let processRegion: BindingStellarResult['processRegion'] = 'IRON PEAK STABILITY (A ≈ 56–62)';
  if (safeA < 52) processRegion = 'FUSION CLIMB (A < 56, STARS RELEASE Δmc²)';
  else if (safeA > 66) processRegion = 'CONTROLLED FISSION DESCENT (A > 56)';

  // Controlled water-moderated PWR reactor k_eff (peaceful steady state near 1.000)
  const safeRod = Math.max(0, Math.min(100, controlRodInsertionPct));
  const reactorKeff = Number(Math.max(0.65, Math.min(1.03, 1.028 - (safeRod / 100) * 0.36)).toFixed(4));
  const reactorPowerMw =
    reactorKeff < 0.99
      ? Math.round(120 * reactorKeff)
      : reactorKeff <= 1.004
      ? Math.round(900 + (reactorKeff - 0.99) * 20000)
      : 0; // Automatic SCRAM trips fuel output safely
  const reactorState: BindingStellarResult['reactorState'] =
    reactorKeff < 0.992 ? 'SUBCRITICAL SHUTDOWN' : reactorKeff <= 1.004 ? 'CRITICAL STEADY POWER' : 'AUTOMATIC SCRAM TRIP';

  // Stellar p-p fusion sensitivity (~T^4 around solar core 15 MK) + CNO onset > 18 MK
  const tMk = Math.max(5, Math.min(40, stellarCoreTempMk));
  const stellarPpRateRel = Math.pow(tMk / 15.0, 4.0) + (tMk > 17 ? Math.pow((tMk - 15) / 15, 16) * 0.8 : 0);
  const stellarLuminosityRel = Math.pow(tMk / 15.0, 3.8);

  return {
    massNumberA: safeA,
    atomicNumberZ: active.z,
    nuclideLabel: formatNuclide(safeA, active.z),
    bindingMeVPerNucleon: active.ba,
    totalBindingMeV: active.ba * safeA,
    processRegion,
    reactorKeff,
    reactorPowerMw,
    reactorState,
    stellarPpRateRel,
    stellarLuminosityRel,
    curvePoints,
  };
}
