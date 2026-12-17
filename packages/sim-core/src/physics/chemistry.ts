/**
 * Interactive General, Physical & Electrochemistry Simulation Solvers
 * 1. Acid-Base & Buffer Titration Equilibrium (exact H+/OH- quadratic + pKa)
 * 2. Arrhenius Collision Kinetics & Catalysis Barrier Model
 * 3. VSEPR 3D Molecular Geometry, Hybridization & Pauling Bond Polarity
 * 4. Ideal vs. Van der Waals Real Gas Piston Thermodynamics
 * 5. Galvanic Battery & Nernst Equation Half-Cell Electrochemistry
 */

// ============================================================================
// 1. ACID-BASE TITRATION & PH INDICATOR SOLVER
// ============================================================================

export type AcidAnalyteId = 'hcl' | 'acetic' | 'formic' | 'hf' | 'carbonic';
export type IndicatorId = 'phenolphthalein' | 'bromothymol' | 'methyl-orange' | 'universal';

export interface AcidAnalyteSpec {
  id: AcidAnalyteId;
  name: string;
  formula: string;
  isStrong: boolean;
  pKa: number; // ignored when isStrong = true
  ka: number;
  summary: string;
}

export const ACID_ANALYTES: Record<AcidAnalyteId, AcidAnalyteSpec> = {
  hcl: {
    id: 'hcl',
    name: 'Hydrochloric Acid (Strong)',
    formula: 'HCl',
    isStrong: true,
    pKa: -6.3,
    ka: 2e6,
    summary: '100% ionized strong acid: sharp vertical equivalence jump at pH 7.00.',
  },
  acetic: {
    id: 'acetic',
    name: 'Acetic Acid (Vinegar)',
    formula: 'CH₃COOH',
    isStrong: false,
    pKa: 4.76,
    ka: 1.7378e-5,
    summary: 'Weak carboxylic acid: forms an acetate buffer plateau around pH 4.76; equivalence pH > 7.',
  },
  formic: {
    id: 'formic',
    name: 'Formic Acid',
    formula: 'HCOOH',
    isStrong: false,
    pKa: 3.75,
    ka: 1.7783e-4,
    summary: 'Ant-sting carboxylic acid: slightly stronger weak acid with half-equivalence at pH 3.75.',
  },
  hf: {
    id: 'hf',
    name: 'Hydrofluoric Acid',
    formula: 'HF',
    isStrong: false,
    pKa: 3.17,
    ka: 6.7608e-4,
    summary: 'Strong H-F covalent bond makes HF a weak acid in water despite etching glass.',
  },
  carbonic: {
    id: 'carbonic',
    name: 'Carbonic Acid (Blood/Ocean)',
    formula: 'H₂CO₃ (pKa₁)',
    isStrong: false,
    pKa: 6.35,
    ka: 4.4668e-7,
    summary: 'Buffers Earth’s oceans & human blood near neutral pH using CO₂/HCO₃⁻ equilibrium.',
  },
};

export interface TitrationPoint {
  vBaseMl: number;
  ph: number;
}

export interface TitrationInput {
  analyte: AcidAnalyteId;
  indicator: IndicatorId;
  acidVolumeMl: number; // 10 to 50 mL
  acidMolarity: number; // 0.05 to 0.50 M
  baseMolarity: number; // 0.05 to 0.50 M (NaOH)
  baseAddedMl: number; // 0 to 60 mL
}

export interface TitrationResult {
  spec: AcidAnalyteSpec;
  ph: number;
  poh: number;
  hPlusMolarity: number;
  ohMinusMolarity: number;
  equivalenceMl: number;
  equivalencePh: number;
  regime: 'INITIAL_ACID' | 'BUFFER_ZONE' | 'EQUIVALENCE_POINT' | 'EXCESS_BASE';
  indicatorColorHex: string;
  indicatorColorLabel: string;
  curve: TitrationPoint[];
}

function solvePointPh(
  spec: AcidAnalyteSpec,
  vaMl: number,
  ca: number,
  vbMl: number,
  cb: number
): number {
  const va = Math.max(0.001, vaMl / 1000);
  const vb = Math.max(0, vbMl / 1000);
  const vTot = va + vb;
  const molAcid = ca * va;
  const molBase = cb * vb;
  const kw = 1e-14;

  if (spec.isStrong) {
    const netMol = molAcid - molBase;
    if (netMol > 1e-9) {
      const hExc = netMol / vTot;
      // Solve [H+]^2 - hExc [H+] - Kw = 0
      const h = 0.5 * (hExc + Math.sqrt(hExc * hExc + 4 * kw));
      return Math.max(0, Math.min(14, -Math.log10(h)));
    } else if (netMol < -1e-9) {
      const ohExc = -netMol / vTot;
      const oh = 0.5 * (ohExc + Math.sqrt(ohExc * ohExc + 4 * kw));
      return Math.max(0, Math.min(14, 14 + Math.log10(oh)));
    }
    return 7.0;
  }

  // Exact cubic / charge-balance solve for weak acid HA + strong base NaOH via bisection on pH in [0, 14]:
  // [H+] + [Na+] = [OH-] + [A-] => H + cb_eff = Kw/H + ca_eff * Ka/(H + Ka)
  const caEff = molAcid / vTot;
  const cbEff = molBase / vTot;
  const ka = spec.ka;

  let lo = 0.0;
  let hi = 14.0;
  for (let i = 0; i < 42; i++) {
    const mid = 0.5 * (lo + hi);
    const h = Math.pow(10, -mid);
    const lhs = h + cbEff;
    const rhs = kw / h + caEff * (ka / (h + ka));
    if (lhs > rhs) {
      lo = mid; // H too high -> pH must be higher
    } else {
      hi = mid;
    }
  }
  return 0.5 * (lo + hi);
}

function getIndicatorAppearance(indicator: IndicatorId, ph: number): { hex: string; label: string } {
  if (indicator === 'phenolphthalein') {
    if (ph < 8.2) return { hex: '#E0F2FE', label: 'Colorless (Acid/Neutral)' };
    if (ph < 9.6) return { hex: '#F472B6', label: 'Faint Pale Pink (Endpoint!)' };
    return { hex: '#EC4899', label: 'Deep Magenta (Basic)' };
  }
  if (indicator === 'bromothymol') {
    if (ph < 6.0) return { hex: '#FACC15', label: 'Acid Yellow' };
    if (ph <= 7.6) return { hex: '#22C55E', label: 'Neutral Emerald Green' };
    return { hex: '#2563EB', label: 'Basic Deep Blue' };
  }
  if (indicator === 'methyl-orange') {
    if (ph < 3.1) return { hex: '#EF4444', label: 'Strong Acid Red' };
    if (ph <= 4.4) return { hex: '#F97316', label: 'Transition Amber' };
    return { hex: '#FDE047', label: 'Base Yellow' };
  }
  // Universal
  if (ph < 3) return { hex: '#EF4444', label: 'Universal: Strong Acid Red' };
  if (ph < 5.5) return { hex: '#FB923C', label: 'Universal: Weak Acid Orange' };
  if (ph < 6.6) return { hex: '#FACC15', label: 'Universal: Mild Yellow' };
  if (ph <= 7.6) return { hex: '#10B981', label: 'Universal: Neutral Green' };
  if (ph < 10) return { hex: '#06B6D4', label: 'Universal: Weak Base Teal' };
  return { hex: '#8B5CF6', label: 'Universal: Strong Base Violet' };
}

export function calculateAcidBaseTitration(input: TitrationInput): TitrationResult {
  const spec = ACID_ANALYTES[input.analyte] ?? ACID_ANALYTES.acetic;
  const va = Math.max(5, input.acidVolumeMl);
  const ca = Math.max(0.01, input.acidMolarity);
  const cb = Math.max(0.01, input.baseMolarity);
  const vb = Math.max(0, input.baseAddedMl);

  const equivalenceMl = (va * ca) / cb;
  const ph = solvePointPh(spec, va, ca, vb, cb);
  const equivalencePh = solvePointPh(spec, va, ca, equivalenceMl, cb);
  const poh = 14 - ph;
  const hPlusMolarity = Math.pow(10, -ph);
  const ohMinusMolarity = Math.pow(10, -poh);

  let regime: TitrationResult['regime'] = 'INITIAL_ACID';
  if (Math.abs(vb - equivalenceMl) <= Math.max(0.35, equivalenceMl * 0.02)) {
    regime = 'EQUIVALENCE_POINT';
  } else if (vb > equivalenceMl) {
    regime = 'EXCESS_BASE';
  } else if (!spec.isStrong && vb > equivalenceMl * 0.12) {
    regime = 'BUFFER_ZONE';
  }

  const ind = getIndicatorAppearance(input.indicator, ph);
  const maxPlotMl = Math.max(50, Math.ceil(equivalenceMl * 2.1));
  const curve: TitrationPoint[] = [];
  for (let i = 0; i <= 100; i++) {
    const vStep = (i / 100) * maxPlotMl;
    curve.push({ vBaseMl: vStep, ph: solvePointPh(spec, va, ca, vStep, cb) });
  }

  return {
    spec,
    ph,
    poh,
    hPlusMolarity,
    ohMinusMolarity,
    equivalenceMl,
    equivalencePh,
    regime,
    indicatorColorHex: ind.hex,
    indicatorColorLabel: ind.label,
    curve,
  };
}

// ============================================================================
// 2. ARRHENIUS REACTION KINETICS & CATALYSIS SOLVER
// ============================================================================

export type KineticsPresetId = 'haber-nh3' | 'peroxide-o2' | 'combustion-h2o' | 'ester-eq';

export interface KineticsInput {
  preset: KineticsPresetId;
  temperatureK: number; // 250 to 1200 K
  activationEnergyKjMol: number; // 20 to 160 kJ/mol
  catalystReductionPct: number; // 0 to 75 % Ea barrier drop
  reactantMolarity: number; // 0.2 to 3.0 M
}

export interface KineticsResult {
  presetName: string;
  reactionTex: string;
  effectiveEaKjMol: number;
  rateConstantNorm: number; // relative rate normalized against 300 K uncatalyzed baseline
  reactionRateMolLs: number;
  boltzmannFractionAboveEa: number; // 0..1 fraction of energetic collisions
  catalyticSpeedupFactor: number;
  halfLifeSeconds: number;
  regimeLabel: 'FROZEN / SLOW' | 'MODERATE KINETICS' | 'FAST CATALYTIC' | 'EXPLOSIVE / RUNAWAY';
  energyCurve: { rxnCoord: number; uncatalyzedKj: number; catalyzedKj: number }[];
}

const KINETICS_PRESETS: Record<
  KineticsPresetId,
  { name: string; tex: string; deltaHKj: number; preExp: number }
> = {
  'haber-nh3': {
    name: 'Haber-Bosch Ammonia Synthesis',
    tex: '\\text{N}_2 + 3\\text{H}_2 \\xrightarrow{\\text{Fe catalyst}} 2\\text{NH}_3\\quad(\\Delta H = -92\\text{ kJ})',
    deltaHKj: -46,
    preExp: 1.8e6,
  },
  'peroxide-o2': {
    name: 'Peroxide Decomposition (Catalase / MnO₂)',
    tex: '2\\text{H}_2\\text{O}_2 \\xrightarrow{\\text{MnO}_2} 2\\text{H}_2\\text{O} + \\text{O}_2\\uparrow',
    deltaHKj: -58,
    preExp: 4.5e6,
  },
  'combustion-h2o': {
    name: 'Hydrogen-Oxygen Ignition Kinetics',
    tex: '2\\text{H}_2 + \\text{O}_2 \\to 2\\text{H}_2\\text{O}\\quad(\\Delta H = -484\\text{ kJ})',
    deltaHKj: -82,
    preExp: 8.2e6,
  },
  'ester-eq': {
    name: 'Fischer Esterification (Acid Catalyst)',
    tex: '\\text{CH}_3\\text{COOH} + \\text{C}_2\\text{H}_5\\text{OH} \\xrightleftharpoons{\\text{H}^+} \\text{Ester} + \\text{H}_2\\text{O}',
    deltaHKj: -12,
    preExp: 9.0e5,
  },
};

export function calculateReactionKinetics(input: KineticsInput): KineticsResult {
  const cfg = KINETICS_PRESETS[input.preset] ?? KINETICS_PRESETS['haber-nh3'];
  const tempK = Math.max(200, Math.min(1500, input.temperatureK));
  const eaBase = Math.max(15, input.activationEnergyKjMol);
  const catDrop = Math.max(0, Math.min(0.75, input.catalystReductionPct / 100));
  const conc = Math.max(0.1, input.reactantMolarity);
  const R_KJ = 0.00831446;

  const effectiveEaKjMol = eaBase * (1 - catDrop);
  const expUncat = Math.exp(-eaBase / (R_KJ * tempK));
  const expCat = Math.exp(-effectiveEaKjMol / (R_KJ * tempK));

  // Scale Boltzmann tail nicely for human visualization while preserving exact Arrhenius scaling ratio
  const boltzmannFractionAboveEa = Math.min(1, expCat);
  const catalyticSpeedupFactor = expCat / Math.max(1e-30, expUncat);

  const kVal = cfg.preExp * expCat;
  const reactionRateMolLs = kVal * conc * conc;
  const halfLifeSeconds = Math.min(1e7, Math.max(0.001, 1 / Math.max(1e-7, kVal * conc)));

  // Normalize display speed factor relative to a clear reference (e.g., 45 kJ @ 500K uncatalyzed)
  const refExp = Math.exp(-45 / (R_KJ * 500));
  const rateConstantNorm = expCat / refExp;

  let regimeLabel: KineticsResult['regimeLabel'] = 'MODERATE KINETICS';
  if (reactionRateMolLs < 0.01) regimeLabel = 'FROZEN / SLOW';
  else if (reactionRateMolLs > 2500) regimeLabel = 'EXPLOSIVE / RUNAWAY';
  else if (reactionRateMolLs > 25) regimeLabel = 'FAST CATALYTIC';

  const energyCurve: KineticsResult['energyCurve'] = [];
  for (let i = 0; i <= 50; i++) {
    const x = i / 50; // 0 reactants -> 1 products
    const baseline = x < 0.5 ? 0 : cfg.deltaHKj * Math.sin(((x - 0.5) / 0.5) * (Math.PI / 2));
    // Smooth bump peaked around x = 0.45
    const peakUncat = eaBase * Math.exp(-Math.pow((x - 0.45) / 0.19, 2));
    // Catalyzed double-humped intermediate dip
    const peakCat =
      effectiveEaKjMol *
      (Math.exp(-Math.pow((x - 0.35) / 0.14, 2)) + 0.85 * Math.exp(-Math.pow((x - 0.62) / 0.13, 2)) - 0.18 * Math.exp(-Math.pow((x - 0.48) / 0.08, 2)));
    energyCurve.push({
      rxnCoord: x,
      uncatalyzedKj: 40 + baseline * 0.4 + peakUncat,
      catalyzedKj: 40 + baseline * 0.4 + Math.max(0, peakCat),
    });
  }

  return {
    presetName: cfg.name,
    reactionTex: cfg.tex,
    effectiveEaKjMol,
    rateConstantNorm,
    reactionRateMolLs,
    boltzmannFractionAboveEa,
    catalyticSpeedupFactor,
    halfLifeSeconds,
    regimeLabel,
    energyCurve,
  };
}

// ============================================================================
// 3. VSEPR MOLECULAR GEOMETRY, HYBRIDIZATION & BOND POLARITY
// ============================================================================

export type MoleculePresetId = 'h2o' | 'ch4' | 'nh3' | 'co2' | 'bf3' | 'sf6' | 'nacl' | 'custom';

export interface MolecularStructureInput {
  preset: MoleculePresetId;
  bondingDomains: number; // 1 to 6
  lonePairs: number; // 0 to 3
  centerElectronegativity: number; // 0.8 to 3.98 (Pauling)
  outerElectronegativity: number; // 0.8 to 3.98 (Pauling)
  doubleBondSymmetric?: boolean;
}

export interface AtomNode3D {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  kind: 'center' | 'outer' | 'lone-pair';
  color: string;
}

export interface MolecularStructureResult {
  formulaLabel: string;
  electronGeometry: string;
  molecularShape: string;
  hybridization: string;
  idealBondAngleDeg: number;
  stericNumber: number;
  deltaChi: number;
  ionicCharacterPct: number;
  bondTypeLabel: 'Nonpolar Covalent' | 'Polar Covalent' | 'Ionic / Salt';
  netDipoleDebye: number;
  isPolarMolecule: boolean;
  nodes3D: AtomNode3D[];
}

export const MOLECULE_PRESETS: Record<
  Exclude<MoleculePresetId, 'custom'>,
  {
    formula: string;
    name: string;
    bonds: number;
    lones: number;
    chiC: number;
    chiO: number;
    centerAtom: string;
    outerAtom: string;
    angleDeg?: number;
  }
> = {
  h2o: { formula: 'H₂O', name: 'Water', bonds: 2, lones: 2, chiC: 3.44, chiO: 2.2, centerAtom: 'O', outerAtom: 'H', angleDeg: 104.5 },
  ch4: { formula: 'CH₄', name: 'Methane', bonds: 4, lones: 0, chiC: 2.55, chiO: 2.2, centerAtom: 'C', outerAtom: 'H', angleDeg: 109.5 },
  nh3: { formula: 'NH₃', name: 'Ammonia', bonds: 3, lones: 1, chiC: 3.04, chiO: 2.2, centerAtom: 'N', outerAtom: 'H', angleDeg: 107.0 },
  co2: { formula: 'CO₂', name: 'Carbon Dioxide', bonds: 2, lones: 0, chiC: 2.55, chiO: 3.44, centerAtom: 'C', outerAtom: 'O', angleDeg: 180.0 },
  bf3: { formula: 'BF₃', name: 'Boron Trifluoride', bonds: 3, lones: 0, chiC: 2.04, chiO: 3.98, centerAtom: 'B', outerAtom: 'F', angleDeg: 120.0 },
  sf6: { formula: 'SF₆', name: 'Sulfur Hexafluoride', bonds: 6, lones: 0, chiC: 2.58, chiO: 3.98, centerAtom: 'S', outerAtom: 'F', angleDeg: 90.0 },
  nacl: { formula: 'NaCl', name: 'Sodium Chloride (Ion Pair)', bonds: 1, lones: 0, chiC: 0.93, chiO: 3.16, centerAtom: 'Na⁺', outerAtom: 'Cl⁻', angleDeg: 180.0 },
};

function getStericVectors(steric: number): [number, number, number][] {
  const s = Math.max(1, Math.min(6, steric));
  if (s === 1) return [[1, 0, 0]];
  if (s === 2) return [[1, 0, 0], [-1, 0, 0]];
  if (s === 3) {
    return [
      [0, 1, 0],
      [-Math.sqrt(3) / 2, -0.5, 0],
      [Math.sqrt(3) / 2, -0.5, 0],
    ];
  }
  if (s === 4) {
    const k = 1 / Math.sqrt(3);
    return [
      [k, k, k],
      [-k, -k, k],
      [-k, k, -k],
      [k, -k, -k],
    ];
  }
  if (s === 5) {
    return [
      [0, 1, 0],
      [0, -1, 0],
      [1, 0, 0],
      [-0.5, 0, Math.sqrt(3) / 2],
      [-0.5, 0, -Math.sqrt(3) / 2],
    ];
  }
  // s === 6 octahedral
  return [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
}

export function calculateMolecularStructure(input: MolecularStructureInput): MolecularStructureResult {
  const pSpec = input.preset !== 'custom' ? MOLECULE_PRESETS[input.preset] : null;
  const bonds = pSpec ? pSpec.bonds : Math.max(1, Math.min(6, Math.round(input.bondingDomains)));
  const lones = pSpec ? pSpec.lones : Math.max(0, Math.min(3, Math.round(input.lonePairs)));
  const chiC = pSpec ? pSpec.chiC : input.centerElectronegativity;
  const chiO = pSpec ? pSpec.chiO : input.outerElectronegativity;
  const stericNumber = Math.max(1, Math.min(6, bonds + lones));

  let electronGeometry = 'Tetrahedral';
  let hybridization = 'sp³';
  if (stericNumber <= 2) {
    electronGeometry = 'Linear';
    hybridization = 'sp';
  } else if (stericNumber === 3) {
    electronGeometry = 'Trigonal Planar';
    hybridization = 'sp²';
  } else if (stericNumber === 4) {
    electronGeometry = 'Tetrahedral';
    hybridization = 'sp³';
  } else if (stericNumber === 5) {
    electronGeometry = 'Trigonal Bipyramidal';
    hybridization = 'sp³d';
  } else {
    electronGeometry = 'Octahedral';
    hybridization = 'sp³d²';
  }

  let molecularShape = electronGeometry;
  let idealBondAngleDeg = 109.5;
  if (pSpec?.angleDeg) {
    idealBondAngleDeg = pSpec.angleDeg;
  } else if (stericNumber <= 2) {
    molecularShape = 'Linear';
    idealBondAngleDeg = 180;
  } else if (stericNumber === 3) {
    molecularShape = lones === 1 ? 'Bent (Trigonal)' : 'Trigonal Planar';
    idealBondAngleDeg = lones === 1 ? 117 : 120;
  } else if (stericNumber === 4) {
    if (lones === 0) {
      molecularShape = 'Tetrahedral';
      idealBondAngleDeg = 109.5;
    } else if (lones === 1) {
      molecularShape = 'Trigonal Pyramidal';
      idealBondAngleDeg = 107.0;
    } else {
      molecularShape = 'Bent';
      idealBondAngleDeg = 104.5;
    }
  } else if (stericNumber === 5) {
    if (lones === 0) {
      molecularShape = 'Trigonal Bipyramidal';
      idealBondAngleDeg = 90;
    } else if (lones === 1) {
      molecularShape = 'See-Saw';
      idealBondAngleDeg = 101;
    } else if (lones === 2) {
      molecularShape = 'T-Shaped';
      idealBondAngleDeg = 88;
    } else {
      molecularShape = 'Linear';
      idealBondAngleDeg = 180;
    }
  } else {
    if (lones === 0) {
      molecularShape = 'Octahedral';
      idealBondAngleDeg = 90;
    } else if (lones === 1) {
      molecularShape = 'Square Pyramidal';
      idealBondAngleDeg = 85;
    } else {
      molecularShape = 'Square Planar';
      idealBondAngleDeg = 90;
    }
  }

  if (pSpec) {
    if (input.preset === 'h2o') molecularShape = 'Bent';
    else if (input.preset === 'nh3') molecularShape = 'Trigonal Pyramidal';
    else if (input.preset === 'co2') molecularShape = 'Linear';
    else if (input.preset === 'nacl') molecularShape = 'Ionic Crystal Ion Pair';
  }

  const deltaChi = Math.abs(chiO - chiC);
  // Pauling empirical ionic character formula: % = 100 * (1 - exp(-0.25 * dChi^2))
  const ionicCharacterPct = (1 - Math.exp(-0.25 * deltaChi * deltaChi)) * 100;
  let bondTypeLabel: MolecularStructureResult['bondTypeLabel'] = 'Nonpolar Covalent';
  if (deltaChi >= 1.7) bondTypeLabel = 'Ionic / Salt';
  else if (deltaChi >= 0.4) bondTypeLabel = 'Polar Covalent';

  const vecs = getStericVectors(stericNumber);
  // Sum outer bond vectors cleanly to test exact geometric symmetry cancellation!
  let sx = 0, sy = 0, sz = 0;
  const bondVecs = vecs.slice(0, bonds);
  const loneVecs = vecs.slice(bonds, stericNumber);
  for (const [vx, vy, vz] of bondVecs) {
    sx += vx;
    sy += vy;
    sz += vz;
  }
  const geometricAsymmetry = Math.sqrt(sx * sx + sy * sy + sz * sz);
  const netDipoleDebye =
    deltaChi < 0.05 ? 0 : geometricAsymmetry * deltaChi * 1.45 + (lones > 0 && bonds > 1 && geometricAsymmetry > 0.1 ? 0.35 : 0);
  const isPolarMolecule = netDipoleDebye > 0.25;

  const nodes3D: AtomNode3D[] = [
    {
      id: 'center',
      label: pSpec?.centerAtom ?? 'X',
      x: 0,
      y: 0,
      z: 0,
      kind: 'center',
      color: '#00E5FF',
    },
    ...bondVecs.map(([x, y, z], i) => ({
      id: `outer-${i}`,
      label: pSpec?.outerAtom ?? 'Y',
      x,
      y,
      z,
      kind: 'outer' as const,
      color: deltaChi >= 1.7 ? '#FFE600' : '#00FF66',
    })),
    ...loneVecs.map(([x, y, z], i) => ({
      id: `lp-${i}`,
      label: 'e⁻ pair',
      x: x * 0.85,
      y: y * 0.85,
      z: z * 0.85,
      kind: 'lone-pair' as const,
      color: '#C084FC',
    })),
  ];

  return {
    formulaLabel: pSpec ? `${pSpec.formula} (${pSpec.name})` : `AX${bonds}E${lones} Custom`,
    electronGeometry,
    molecularShape,
    hybridization,
    idealBondAngleDeg,
    stericNumber,
    deltaChi,
    ionicCharacterPct,
    bondTypeLabel,
    netDipoleDebye,
    isPolarMolecule,
    nodes3D,
  };
}

// ============================================================================
// 4. IDEAL GAS & VAN DER WAALS REAL GAS PISTON SOLVER
// ============================================================================

export type GasSpeciesId = 'he' | 'n2' | 'co2' | 'h2o' | 'nh3';

export interface GasPistonInput {
  gas: GasSpeciesId;
  volumeLiters: number; // 0.35 to 12 L
  temperatureK: number; // 150 to 900 K
  molesN: number; // 0.2 to 3.0 mol
}

export interface GasPistonResult {
  gasName: string;
  idealPressureAtm: number;
  realPressureAtm: number;
  compressibilityZ: number; // PV / nRT using real pressure
  vRmsMetersSec: number;
  nearCondensationRisk: boolean;
  deviationNote: string;
}

const GAS_SPECS: Record<
  GasSpeciesId,
  { name: string; molarMassKgMol: number; aAtmL2: number; bLMol: number; tcK: number }
> = {
  he: { name: 'Helium (He)', molarMassKgMol: 0.0040026, aAtmL2: 0.0346, bLMol: 0.0238, tcK: 5.2 },
  n2: { name: 'Nitrogen (N₂)', molarMassKgMol: 0.028014, aAtmL2: 1.37, bLMol: 0.0387, tcK: 126.2 },
  co2: { name: 'Carbon Dioxide (CO₂)', molarMassKgMol: 0.04401, aAtmL2: 3.658, bLMol: 0.0429, tcK: 304.1 },
  h2o: { name: 'Steam (H₂O)', molarMassKgMol: 0.018015, aAtmL2: 5.537, bLMol: 0.0305, tcK: 647.1 },
  nh3: { name: 'Ammonia (NH₃)', molarMassKgMol: 0.017031, aAtmL2: 4.225, bLMol: 0.0371, tcK: 405.4 },
};

export function calculateGasLawPiston(input: GasPistonInput): GasPistonResult {
  const spec = GAS_SPECS[input.gas] ?? GAS_SPECS.co2;
  const n = Math.max(0.1, input.molesN);
  const t = Math.max(80, input.temperatureK);
  const minExcludedV = n * spec.bLMol * 1.15;
  const v = Math.max(minExcludedV, input.volumeLiters);

  const R_ATM = 0.082057;
  const R_SI = 8.31446;

  const idealPressureAtm = (n * R_ATM * t) / v;
  // Van der Waals: P_real = (nRT / (V - nb)) - a(n/V)^2
  const realPressureAtm = Math.max(
    0.02,
    (n * R_ATM * t) / (v - n * spec.bLMol) - spec.aAtmL2 * Math.pow(n / v, 2)
  );
  const compressibilityZ = realPressureAtm / idealPressureAtm;
  const vRmsMetersSec = Math.sqrt((3 * R_SI * t) / spec.molarMassKgMol);
  const nearCondensationRisk = t < spec.tcK && compressibilityZ < 0.72;

  let deviationNote = 'Follows Ideal Gas Law closely (Z ≈ 1).';
  if (compressibilityZ < 0.85) {
    deviationNote = 'Intermolecular attraction pulls molecules inward → lower real pressure (Z < 1)!';
  } else if (compressibilityZ > 1.12) {
    deviationNote = 'Finite molecular volume (nb) dominates at high squeeze → higher pressure (Z > 1)!';
  }

  return {
    gasName: spec.name,
    idealPressureAtm,
    realPressureAtm,
    compressibilityZ,
    vRmsMetersSec,
    nearCondensationRisk,
    deviationNote,
  };
}

// ============================================================================
// 5. ELECTROCHEMISTRY & GALVANIC CELL (NERNST EQUATION) SOLVER
// ============================================================================

export type HalfCellId = 'li' | 'mg' | 'zn' | 'fe' | 'h2' | 'cu' | 'ag' | 'au';

export interface HalfCellSpec {
  id: HalfCellId;
  symbol: string;
  halfReaction: string;
  ionLabel: string;
  e0Volts: number; // Standard reduction potential vs SHE (V)
  electronsN: number;
  metalColor: string;
  solutionColor: string;
}

export const HALF_CELLS: Record<HalfCellId, HalfCellSpec> = {
  li: { id: 'li', symbol: 'Li', halfReaction: 'Li⁺ + e⁻ → Li', ionLabel: 'Li⁺', e0Volts: -3.04, electronsN: 1, metalColor: '#CBD5E1', solutionColor: '#475569' },
  mg: { id: 'mg', symbol: 'Mg', halfReaction: 'Mg²⁺ + 2e⁻ → Mg', ionLabel: 'Mg²⁺', e0Volts: -2.37, electronsN: 2, metalColor: '#E2E8F0', solutionColor: '#64748B' },
  zn: { id: 'zn', symbol: 'Zn', halfReaction: 'Zn²⁺ + 2e⁻ → Zn', ionLabel: 'Zn²⁺', e0Volts: -0.76, electronsN: 2, metalColor: '#94A3B8', solutionColor: '#38BDF8' },
  fe: { id: 'fe', symbol: 'Fe', halfReaction: 'Fe²⁺ + 2e⁻ → Fe', ionLabel: 'Fe²⁺', e0Volts: -0.44, electronsN: 2, metalColor: '#78716C', solutionColor: '#10B981' },
  h2: { id: 'h2', symbol: 'Pt(H₂)', halfReaction: '2H⁺ + 2e⁻ → H₂', ionLabel: 'H⁺', e0Volts: 0.0, electronsN: 2, metalColor: '#E5E7EB', solutionColor: '#0EA5E9' },
  cu: { id: 'cu', symbol: 'Cu', halfReaction: 'Cu²⁺ + 2e⁻ → Cu', ionLabel: 'Cu²⁺', e0Volts: +0.34, electronsN: 2, metalColor: '#EA580C', solutionColor: '#0284C7' },
  ag: { id: 'ag', symbol: 'Ag', halfReaction: 'Ag⁺ + e⁻ → Ag', ionLabel: 'Ag⁺', e0Volts: +0.8, electronsN: 1, metalColor: '#F8FAFC', solutionColor: '#7DD3FC' },
  au: { id: 'au', symbol: 'Au', halfReaction: 'Au³⁺ + 3e⁻ → Au', ionLabel: 'Au³⁺', e0Volts: +1.5, electronsN: 3, metalColor: '#FACC15', solutionColor: '#CA8A04' },
};

export interface GalvanicCellInput {
  leftCell: HalfCellId;
  rightCell: HalfCellId;
  leftIonMolarity: number; // 0.01 to 3.0 M
  rightIonMolarity: number; // 0.01 to 3.0 M
  temperatureK: number; // 250 to 400 K
  loadOhms: number; // 1 to 100 Ohm
}

export interface GalvanicCellResult {
  anode: HalfCellSpec;
  cathode: HalfCellSpec;
  electronFlowDirection: 'LEFT_TO_RIGHT' | 'RIGHT_TO_LEFT' | 'EQUILIBRIUM';
  e0CellVolts: number;
  nernstCellVolts: number;
  reactionQuotientQ: number;
  currentAmps: number;
  powerWatts: number;
  deltaGKjPerMol: number;
  spontaneous: boolean;
}

export function calculateGalvanicCell(input: GalvanicCellInput): GalvanicCellResult {
  const left = HALF_CELLS[input.leftCell] ?? HALF_CELLS.zn;
  const right = HALF_CELLS[input.rightCell] ?? HALF_CELLS.cu;
  const cLeft = Math.max(0.005, input.leftIonMolarity);
  const cRight = Math.max(0.005, input.rightIonMolarity);
  const tempK = Math.max(200, input.temperatureK);
  const load = Math.max(0.5, input.loadOhms);

  // Higher E0 acts as Cathode (Reduction); lower E0 acts as Anode (Oxidation)
  const leftIsAnode = left.e0Volts <= right.e0Volts;
  const anode = leftIsAnode ? left : right;
  const cathode = leftIsAnode ? right : left;
  const cAnode = leftIsAnode ? cLeft : cRight;
  const cCathode = leftIsAnode ? cRight : cLeft;

  const e0CellVolts = cathode.e0Volts - anode.e0Volts;
  const lcmN = anode.electronsN === cathode.electronsN ? anode.electronsN : anode.electronsN * cathode.electronsN;
  const expA = lcmN / anode.electronsN;
  const expC = lcmN / cathode.electronsN;

  const reactionQuotientQ = Math.pow(cAnode, expA) / Math.pow(cCathode, expC);
  const R = 8.31446;
  const F = 96485.33;
  const rawNernst = e0CellVolts - ((R * tempK) / (lcmN * F)) * Math.log(reactionQuotientQ);
  const nernstCellVolts = Math.abs(rawNernst);

  let electronFlowDirection: GalvanicCellResult['electronFlowDirection'] = 'EQUILIBRIUM';
  if (rawNernst > 0.002) {
    electronFlowDirection = leftIsAnode ? 'LEFT_TO_RIGHT' : 'RIGHT_TO_LEFT';
  } else if (rawNernst < -0.002) {
    electronFlowDirection = leftIsAnode ? 'RIGHT_TO_LEFT' : 'LEFT_TO_RIGHT';
  }

  const currentAmps = nernstCellVolts / load;
  const powerWatts = nernstCellVolts * currentAmps;
  // ΔG = -n F E_cell (in kJ per mole of reaction at lcmN basis)
  const deltaGKjPerMol = -(lcmN * F * Math.max(0, rawNernst)) / 1000;

  return {
    anode,
    cathode,
    electronFlowDirection,
    e0CellVolts,
    nernstCellVolts,
    reactionQuotientQ,
    currentAmps,
    powerWatts,
    deltaGKjPerMol,
    spontaneous: rawNernst > 0.005,
  };
}

// ============================================================================
// 6. LE CHATELIER EQUILIBRIUM & THERMODYNAMIC SHIFT SOLVER
// ============================================================================

export type EquilibriumSystemId = 'haber-nh3' | 'no2-dimer' | 'cobalt-thermo';

export interface LeChatelierInput {
  system: EquilibriumSystemId;
  temperatureK: number; // 250 to 900 K
  pressureAtm: number; // 1 to 250 atm
  reactantInjectionRatio: number; // 0.3 to 3.0 multiplier on reactant load
  productInjectionRatio: number; // 0.3 to 3.0 multiplier on product load
}

export interface LeChatelierResult {
  systemLabel: string;
  reactionTex: string;
  deltaHKjMol: number;
  deltaNGas: number;
  keq: number;
  reactionQuotientQ: number;
  equilibriumYieldPct: number;
  shiftDirection: 'FORWARD → PRODUCTS' | 'REVERSE ← REACTANTS' | 'AT EQUILIBRIUM';
  colorHex: string;
  explanation: string;
}

const EQ_SYSTEMS: Record<
  EquilibriumSystemId,
  {
    label: string;
    tex: string;
    kRef: number;
    tRefK: number;
    deltaHKj: number;
    deltaNGas: number;
    baseNote: string;
  }
> = {
  'haber-nh3': {
    label: 'Haber Ammonia (N₂ + 3H₂ ⇌ 2NH₃)',
    tex: '\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)',
    kRef: 0.055,
    tRefK: 650,
    deltaHKj: -92.4,
    deltaNGas: -2, // 4 mol gas -> 2 mol gas: high pressure pushes forward!
    baseNote: 'Exothermic & fewer gas moles on right: high P & cool T boost NH₃ yield.',
  },
  'no2-dimer': {
    label: 'NO₂ / N₂O₄ Glass Bulb (Colorless ⇌ Brown)',
    tex: '\\text{N}_2\\text{O}_4\\text{ (colorless)} \\rightleftharpoons 2\\,\\text{NO}_2\\text{ (brown)}',
    kRef: 0.14,
    tRefK: 298,
    deltaHKj: +57.2,
    deltaNGas: +1, // 1 mol -> 2 mol gas: compression favors colorless N2O4!
    baseNote: 'Endothermic & 1→2 gas moles: heating turns bulb deep brown; squeezing turns it pale!',
  },
  'cobalt-thermo': {
    label: 'Cobalt Complex Color Switch (Pink ⇌ Blue)',
    tex: '[\\text{Co(H}_2\\text{O)}_6]^{2+}\\text{ (pink)} + 4\\text{Cl}^- \\rightleftharpoons [\\text{CoCl}_4]^{2-}\\text{ (blue)} + 6\\text{H}_2\\text{O}',
    kRef: 1.0,
    tRefK: 315,
    deltaHKj: +48.0,
    deltaNGas: 0,
    baseNote: 'Endothermic ligand exchange: hot turns bright cobalt blue; ice bath turns rose pink!',
  },
};

export function calculateLeChatelierEquilibrium(input: LeChatelierInput): LeChatelierResult {
  const cfg = EQ_SYSTEMS[input.system] ?? EQ_SYSTEMS['no2-dimer'];
  const T = Math.max(200, Math.min(1100, input.temperatureK));
  const P = Math.max(0.5, Math.min(300, input.pressureAtm));
  const R_KJ = 0.00831446;

  // Van 't Hoff equation: ln(K2 / K1) = -(dH / R) * (1/T2 - 1/T1)
  const keqThermal = cfg.kRef * Math.exp((-cfg.deltaHKj / R_KJ) * (1 / T - 1 / cfg.tRefK));
  // Effective partial-pressure quotient shift factor from P^(-deltaN)
  const keq = Math.max(1e-6, Math.min(1e6, keqThermal));

  const rMult = Math.max(0.2, input.reactantInjectionRatio);
  const pMult = Math.max(0.2, input.productInjectionRatio);

  // Compute equilibrium yield curve analytically via effective extent modulated by K & pressure factor
  const pressBoost = cfg.deltaNGas !== 0 ? Math.pow(Math.max(0.2, P / 15), -cfg.deltaNGas * 0.42) : 1;
  const effDrive = keqThermal * pressBoost * (rMult / pMult);
  const equilibriumYieldPct = Math.max(2, Math.min(98, (effDrive / (1 + effDrive)) * 100));

  // Instantaneous stress Q immediately after injection or pressure jump before relaxing:
  const instantaneousQ = keq * (pMult / rMult) * (cfg.deltaNGas !== 0 ? Math.pow(Math.max(0.2, P / 15), cfg.deltaNGas * 0.42) : 1);
  let shiftDirection: LeChatelierResult['shiftDirection'] = 'AT EQUILIBRIUM';
  if (instantaneousQ < keq * 0.92) shiftDirection = 'FORWARD → PRODUCTS';
  else if (instantaneousQ > keq * 1.08) shiftDirection = 'REVERSE ← REACTANTS';

  // Interpolate liquid/gas indicator color smoothly by yield%
  const yNorm = equilibriumYieldPct / 100;
  let colorHex = '#00FF66';
  if (input.system === 'no2-dimer') {
    const r = Math.round(235 - yNorm * 75);
    const g = Math.round(215 - yNorm * 145);
    const b = Math.round(195 - yNorm * 165);
    colorHex = `rgb(${r}, ${g}, ${b})`;
  } else if (input.system === 'cobalt-thermo') {
    const r = Math.round(244 - yNorm * 210);
    const g = Math.round(114 + yNorm * 40);
    const b = Math.round(182 + yNorm * 70);
    colorHex = `rgb(${r}, ${g}, ${b})`;
  } else {
    colorHex = yNorm > 0.5 ? '#00FF66' : '#38BDF8';
  }

  return {
    systemLabel: cfg.label,
    reactionTex: cfg.tex,
    deltaHKjMol: cfg.deltaHKj,
    deltaNGas: cfg.deltaNGas,
    keq,
    reactionQuotientQ: instantaneousQ,
    equilibriumYieldPct,
    shiftDirection,
    colorHex,
    explanation: cfg.baseNote,
  };
}

// ============================================================================
// 7. PHASE DIAGRAMS, SUPERCRITICAL FLUIDS & COLLIGATIVE PROPERTIES SOLVER
// ============================================================================

export type PhaseSubstanceId = 'h2o' | 'co2' | 'ch4';

export interface PhaseDiagramInput {
  substance: PhaseSubstanceId;
  temperatureK: number; // 120 to 750 K
  pressureBar: number; // 0.001 to 300 bar
  soluteMolalityM: number; // 0 to 6 mol/kg (electrolyte i=2 e.g. NaCl)
  vantHoffI: number; // 1 (sugar) to 3 (CaCl2)
}

export interface PhaseDiagramResult {
  substanceName: string;
  phase: 'SOLID (CRYSTAL)' | 'LIQUID' | 'GAS / VAPOR' | 'SUPERCRITICAL FLUID';
  tripleTempK: number;
  triplePressBar: number;
  critTempK: number;
  critPressBar: number;
  freezingPointC: number;
  boilingPointC: number;
  deltaTfC: number;
  deltaTbC: number;
  vaporPressureAtTempBar: number;
  fusionNegSlope: boolean;
  phaseNote: string;
}

const PHASE_SPECS: Record<
  PhaseSubstanceId,
  {
    name: string;
    tTriple: number;
    pTriple: number;
    tCrit: number;
    pCrit: number;
    tBoil1Bar: number;
    kf: number;
    kb: number;
    deltaHVapJ: number;
    negMeltSlope: boolean;
  }
> = {
  h2o: {
    name: 'Water (H₂O)',
    tTriple: 273.16,
    pTriple: 0.006117,
    tCrit: 647.1,
    pCrit: 220.6,
    tBoil1Bar: 373.15,
    kf: 1.86,
    kb: 0.512,
    deltaHVapJ: 40650,
    negMeltSlope: true, // Ice expands! High pressure lowers melting point slightly.
  },
  co2: {
    name: 'Carbon Dioxide (CO₂ Dry Ice)',
    tTriple: 216.58,
    pTriple: 5.185,
    tCrit: 304.13,
    pCrit: 73.77,
    tBoil1Bar: 194.65, // Sublimation point at 1 bar
    kf: 3.4,
    kb: 1.4,
    deltaHVapJ: 25200,
    negMeltSlope: false,
  },
  ch4: {
    name: 'Methane (CH₄ Titan Cryo)',
    tTriple: 90.69,
    pTriple: 0.117,
    tCrit: 190.56,
    pCrit: 45.99,
    tBoil1Bar: 111.65,
    kf: 1.1,
    kb: 0.72,
    deltaHVapJ: 8190,
    negMeltSlope: false,
  },
};

export function calculatePhaseDiagramAndColligative(input: PhaseDiagramInput): PhaseDiagramResult {
  const s = PHASE_SPECS[input.substance] ?? PHASE_SPECS.h2o;
  const T = Math.max(50, Math.min(800, input.temperatureK));
  const P = Math.max(0.0005, Math.min(400, input.pressureBar));
  const m = Math.max(0, input.soluteMolalityM);
  const i = Math.max(1, Math.min(3, input.vantHoffI));
  const R = 8.31446;

  // Colligative shifts around 1 bar liquid range
  const deltaTfC = input.substance === 'co2' ? 0 : i * s.kf * m;
  const deltaTbC = i * s.kb * m;
  const freezingPointC = s.tTriple - 273.15 - deltaTfC;
  const boilingPointC = s.tBoil1Bar - 273.15 + deltaTbC;

  // Clausius-Clapeyron vapor/sublimation pressure from Triple Point:
  const pVapRaw = s.pTriple * Math.exp((-s.deltaHVapJ / R) * (1 / T - 1 / s.tTriple));
  // Lower vapor pressure slightly via Raoult's Law dilution (water solvent)
  const raoultFactor = input.substance === 'h2o' ? 55.5 / (55.5 + i * m) : 1;
  const vaporPressureAtTempBar = pVapRaw * raoultFactor;

  // Fusion melting temperature as a function of pressure (adjusted by colligative ΔTf)
  const colligativeTK = s.tTriple - (input.substance === 'h2o' ? deltaTfC : 0);
  const pExcess = Math.max(0, P - s.pTriple);
  const meltTempAtP = s.negMeltSlope
    ? colligativeTK - pExcess * 0.0075
    : colligativeTK + pExcess * 0.022;

  let phase: PhaseDiagramResult['phase'] = 'LIQUID';
  let phaseNote = 'Fluid liquid phase: molecules slide rapidly with short-range attraction.';
  if (T >= s.tCrit && P >= s.pCrit) {
    phase = 'SUPERCRITICAL FLUID';
    phaseNote =
      'Above BOTH Critical Temperature & Pressure: zero surface tension meniscus—diffuses like gas while dissolving like liquid!';
  } else if (P < vaporPressureAtTempBar) {
    phase = 'GAS / VAPOR';
    phaseNote =
      P < s.pTriple
        ? 'Below Triple Point pressure: heating sublimates solid straight into vapor with no liquid stage!'
        : 'Vapor pressure exceeds confining pressure: molecules escape freely into gas phase.';
  } else if (T < meltTempAtP) {
    phase = 'SOLID (CRYSTAL)';
    phaseNote =
      s.negMeltSlope
        ? 'Hydrogen-bonded open hex crystal (less dense than liquid water—pressure squeezing actually melts ice!).'
        : 'Tightly locked crystalline lattice vibrating about equilibrium nodes.';
  }

  return {
    substanceName: s.name,
    phase,
    tripleTempK: s.tTriple,
    triplePressBar: s.pTriple,
    critTempK: s.tCrit,
    critPressBar: s.pCrit,
    freezingPointC,
    boilingPointC,
    deltaTfC,
    deltaTbC,
    vaporPressureAtTempBar,
    fusionNegSlope: s.negMeltSlope,
    phaseNote,
  };
}

// ============================================================================
// 8. ATOMIC FLAME EMISSION & BEER-LAMBERT UV-VIS SPECTROSCOPY SOLVER
// ============================================================================

export type FlameMetalId = 'na' | 'li' | 'k' | 'cu' | 'ba' | 'sr' | 'cs';

export interface EmissionLine {
  wavelengthNm: number;
  photonEnergyEv: number;
  colorHex: string;
  relIntensity: number;
  orbitalTransition: string;
}

export interface FlameAndBeerLambertInput {
  metal: FlameMetalId;
  concentrationM: number; // 0.01 to 2.0 M
  pathLengthCm: number; // 0.5 to 5.0 cm
  molarAbsorptivity: number; // 0.2 to 3.0 L/(mol*cm)
  probeWavelengthNm: number; // 400 to 700 nm
}

export interface FlameAndBeerLambertResult {
  metalLabel: string;
  flameColorHex: string;
  dominantWavelengthNm: number;
  dominantPhotonEv: number;
  lines: EmissionLine[];
  absorbance: number;
  transmittancePct: number;
  cuvetteOpacity: number;
  probeColorHex: string;
  linearRegimeValid: boolean;
}

const FLAME_METALS: Record<
  FlameMetalId,
  { label: string; flameHex: string; lines: { nm: number; hex: string; rel: number; jump: string }[] }
> = {
  na: {
    label: 'Sodium (Na⁺ Streetlamp Yellow)',
    flameHex: '#FACC15',
    lines: [
      { nm: 589.0, hex: '#FDE047', rel: 1.0, jump: '3p₁/₂ → 3s₁/₂ (D2/D1 Doublet)' },
      { nm: 589.6, hex: '#FACC15', rel: 0.72, jump: '3p₃/₂ → 3s₁/₂' },
    ],
  },
  li: {
    label: 'Lithium (Li⁺ Crimson Fireworks)',
    flameHex: '#EF4444',
    lines: [
      { nm: 670.8, hex: '#EF4444', rel: 1.0, jump: '2p → 2s (Crimson Resonance)' },
      { nm: 610.3, hex: '#F97316', rel: 0.35, jump: '3d → 2p' },
      { nm: 460.3, hex: '#3B82F6', rel: 0.18, jump: '4d → 2p' },
    ],
  },
  k: {
    label: 'Potassium (K⁺ Lilac Flame)',
    flameHex: '#C084FC',
    lines: [
      { nm: 404.4, hex: '#A855F7', rel: 0.9, jump: '5p → 4s (Violet)' },
      { nm: 700.0, hex: '#DC2626', rel: 0.45, jump: '4p → 4s Edge' },
    ],
  },
  cu: {
    label: 'Copper (Cu²⁺ Emerald Green)',
    flameHex: '#10B981',
    lines: [
      { nm: 515.3, hex: '#10B981', rel: 1.0, jump: 'Cu-O / CuCl Band + 4d→4p' },
      { nm: 521.8, hex: '#34D399', rel: 0.85, jump: '4d → 4p Green' },
      { nm: 578.2, hex: '#FACC15', rel: 0.32, jump: '4p → 4s²' },
    ],
  },
  ba: {
    label: 'Barium (Ba²⁺ Apple Green)',
    flameHex: '#84CC16',
    lines: [
      { nm: 553.5, hex: '#A3E635', rel: 1.0, jump: '6p → 6s Green' },
      { nm: 493.4, hex: '#2DD4BF', rel: 0.55, jump: 'Ba⁺ Cyan Line' },
    ],
  },
  sr: {
    label: 'Strontium (Sr²⁺ Deep Scarlet)',
    flameHex: '#F43F5E',
    lines: [
      { nm: 650.4, hex: '#F43F5E', rel: 1.0, jump: 'SrOH Molecular Red' },
      { nm: 460.7, hex: '#3B82F6', rel: 0.65, jump: '5p → 5s Blue' },
    ],
  },
  cs: {
    label: 'Cesium (Cs⁺ Indigo-Violet)',
    flameHex: '#6366F1',
    lines: [
      { nm: 455.5, hex: '#6366F1', rel: 1.0, jump: '7p → 6s Blue-Violet' },
      { nm: 459.3, hex: '#818CF8', rel: 0.82, jump: '7p₁/₂ → 6s' },
    ],
  },
};

export function wavelengthNmToHex(nm: number): string {
  if (nm < 440) return '#8B5CF6';
  if (nm < 490) return '#3B82F6';
  if (nm < 520) return '#06B6D4';
  if (nm < 565) return '#22C55E';
  if (nm < 590) return '#EAB308';
  if (nm < 625) return '#F97316';
  return '#EF4444';
}

export function calculateFlameAndBeerLambert(input: FlameAndBeerLambertInput): FlameAndBeerLambertResult {
  const m = FLAME_METALS[input.metal] ?? FLAME_METALS.cu;
  const hcEvNm = 1239.842;
  const lines: EmissionLine[] = m.lines.map((l) => ({
    wavelengthNm: l.nm,
    photonEnergyEv: hcEvNm / l.nm,
    colorHex: l.hex,
    relIntensity: l.rel,
    orbitalTransition: l.jump,
  }));

  const dom = lines[0];
  // Peak absorption near complementary wavelength (~530nm for purple permanganate style benchmark)
  const spectralShape = Math.exp(-Math.pow((input.probeWavelengthNm - 535) / 85, 2));
  const rawAbs = input.molarAbsorptivity * spectralShape * input.pathLengthCm * input.concentrationM;
  const absorbance = Math.max(0.01, rawAbs);
  const transmittancePct = Math.pow(10, -absorbance) * 100;
  const cuvetteOpacity = Math.min(0.95, 0.12 + 0.83 * (1 - transmittancePct / 100));

  return {
    metalLabel: m.label,
    flameColorHex: m.flameHex,
    dominantWavelengthNm: dom.wavelengthNm,
    dominantPhotonEv: dom.photonEnergyEv,
    lines,
    absorbance,
    transmittancePct,
    cuvetteOpacity,
    probeColorHex: wavelengthNmToHex(input.probeWavelengthNm),
    linearRegimeValid: absorbance <= 1.8,
  };
}

// ============================================================================
// 9. ORGANIC FUNCTIONAL GROUPS & HYDROCARBON CHAIN BUILDER
// ============================================================================

export type OrganicFamilyId = 'alkane' | 'alkene' | 'alcohol' | 'aldehyde' | 'carboxylic-acid' | 'ester' | 'aromatic';
export type SubstituentGroupId = 'none' | 'oh' | 'cooh' | 'nh2' | 'cl';

export interface OrganicMoleculeInput {
  family: OrganicFamilyId;
  chainCarbons: number; // 1 to 8
  ringSubstituent: SubstituentGroupId; // clickable substitution when in aromatic or general builder!
}

export interface OrganicMoleculeResult {
  iupacName: string;
  formulaString: string;
  molarMassGmol: number;
  hBondDonors: number;
  hBondAcceptors: number;
  estimatedBoilingC: number;
  waterSolubility: 'Miscible / Highly Soluble' | 'Moderately Soluble' | 'Hydrophobic / Oily';
  functionalTag: string;
  aromaOrRole: string;
}

const ALK_PREFIXES = ['', 'Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex', 'Hept', 'Oct'];

export function calculateOrganicMoleculeProperties(input: OrganicMoleculeInput): OrganicMoleculeResult {
  const nRaw = Math.max(1, Math.min(8, Math.round(input.chainCarbons)));
  const n = input.family === 'alkene' || input.family === 'ester' ? Math.max(2, nRaw) : nRaw;
  const sub = input.ringSubstituent;

  let c = n;
  let h = 2 * n + 2;
  let o = 0;
  let nit = 0;
  let cl = 0;
  let donors = 0;
  let acceptors = 0;
  let bpOffset = 0;
  let iupacName = '';
  let functionalTag = 'C–C Single Sigma';
  let aromaOrRole = 'Clean fuel hydrocarbon (sp³ tetrahedral backbone).';

  const pref = ALK_PREFIXES[n] ?? 'Oct';

  if (input.family === 'aromatic') {
    c = 6;
    h = 6;
    if (sub === 'oh') {
      h = 6;
      o = 1;
      donors = 1;
      acceptors = 1;
      bpOffset = 182;
      iupacName = 'Phenol (Hydroxybenzene)';
      functionalTag = 'Aromatic 6π + –OH';
      aromaOrRole = 'Antiseptic precursor & resin monomer with delocalized π electron stabilization.';
    } else if (sub === 'cooh') {
      c = 7;
      h = 6;
      o = 2;
      donors = 1;
      acceptors = 2;
      bpOffset = 249;
      iupacName = 'Benzoic Acid';
      functionalTag = 'Aromatic + –COOH';
      aromaOrRole = 'Food preservative & carboxylic acid intermediate stabilized by aromatic ring.';
    } else if (sub === 'nh2') {
      h = 7;
      nit = 1;
      donors = 2;
      acceptors = 1;
      bpOffset = 184;
      iupacName = 'Aniline (Aminobenzene)';
      functionalTag = 'Aromatic + –NH₂';
      aromaOrRole = 'Organic dye, pharmaceutical & polyurethane feedstock amine.';
    } else if (sub === 'cl') {
      h = 5;
      cl = 1;
      bpOffset = 132;
      iupacName = 'Chlorobenzene';
      functionalTag = 'Aryl Halide –Cl';
      aromaOrRole = 'Dense aromatic solvent with polarizable C–Cl bond.';
    } else {
      bpOffset = 80.1;
      iupacName = 'Benzene (Aromatic 6π Ring)';
      functionalTag = 'Resonance Hybrid C₆H₆';
      aromaOrRole = 'Prototypical Hückel (4n+2 = 6π) conjugated ring where electrons glide seamlessly.';
    }
  } else {
    if (input.family === 'alkene') {
      h = 2 * n;
      bpOffset = -104 + (n - 2) * 32;
      iupacName = `${pref}ene (C=C Pi Bond)`;
      functionalTag = 'Unsaturated C=C';
      aromaOrRole = 'Trigonal planar 120° double bond reactive toward polymerization into plastics.';
    } else if (input.family === 'alcohol') {
      o = 1;
      donors = 1;
      acceptors = 1;
      bpOffset = 65 + (n - 1) * 19;
      iupacName = `${pref}an-1-ol (Alcohol)`;
      functionalTag = 'Hydroxyl –OH';
      aromaOrRole = n <= 3 ? 'Hydrogen bonding spikes boiling point; polar fuel & antiseptic solvent.' : 'Long nonpolar tail turns oily while –OH head still forms H-bonds.';
    } else if (input.family === 'aldehyde') {
      h = 2 * n;
      o = 1;
      acceptors = 1;
      bpOffset = -19 + (n - 1) * 28;
      iupacName = `${pref}anal (Aldehyde)`;
      functionalTag = 'Carbonyl C=O (Terminal)';
      aromaOrRole = 'Reactive electrophilic carbonyl central to sugars, fragrances, and preservation.';
    } else if (input.family === 'carboxylic-acid') {
      h = 2 * n;
      o = 2;
      donors = 1;
      acceptors = 2;
      bpOffset = 101 + (n - 1) * 22;
      iupacName = `${pref}anoic Acid`;
      functionalTag = 'Carboxyl –COOH';
      aromaOrRole = n === 2 ? 'Vinegar active acid (pKa 4.76) forming strong dimeric hydrogen bonds.' : 'Weak organic acid; fatty-acid chains above C4 drive soap & cell membranes!';
    } else if (input.family === 'ester') {
      c = n + 2; // ethyl ester of n-carbon chain or methyl/ethyl build
      h = 2 * c;
      o = 2;
      acceptors = 2;
      bpOffset = 57 + (c - 3) * 21;
      iupacName = n <= 2 ? 'Ethyl Acetate (Nail Solvent)' : n <= 4 ? 'Ethyl Butyrate (Pineapple Aroma!)' : 'Octyl Ester (Orange Aroma!)';
      functionalTag = 'Ester –COO–';
      aromaOrRole = 'Pleasant fruit & flower aromas created when acid + alcohol condense and lose H₂O!';
    } else {
      bpOffset = -161 + (n - 1) * 35;
      iupacName = `${pref}ane (Alkane)`;
      functionalTag = 'Saturated sp³ Chain';
      aromaOrRole = n <= 4 ? 'Flammable gas fuel at room temp; weak London dispersion forces.' : 'Liquid hydrocarbon solvent & gasoline/kerosene range fraction.';
    }

    // Apply optional substituent on chain if chosen in chain mode!
    if (sub === 'oh') {
      o += 1;
      donors += 1;
      acceptors += 1;
      bpOffset += 48;
      iupacName += ' + –OH';
    } else if (sub === 'cooh') {
      c += 1;
      o += 2;
      donors += 1;
      acceptors += 2;
      bpOffset += 65;
      iupacName += ' + –COOH';
    } else if (sub === 'nh2') {
      h += 1;
      nit += 1;
      donors += 2;
      acceptors += 1;
      bpOffset += 38;
      iupacName += ' + –NH₂';
    } else if (sub === 'cl') {
      h = Math.max(0, h - 1);
      cl += 1;
      bpOffset += 28;
      iupacName += ' + –Cl';
    }
  }

  const molarMassGmol = c * 12.011 + h * 1.008 + o * 15.999 + nit * 14.007 + cl * 35.45;
  const formulaString =
    `C${c > 1 ? c : ''}` +
    `H${h > 1 ? h : ''}` +
    (o > 0 ? `O${o > 1 ? o : ''}` : '') +
    (nit > 0 ? `N${nit > 1 ? nit : ''}` : '') +
    (cl > 0 ? `Cl${cl > 1 ? cl : ''}` : '');

  let waterSolubility: OrganicMoleculeResult['waterSolubility'] = 'Hydrophobic / Oily';
  if ((donors >= 1 || acceptors >= 2) && c <= 4) waterSolubility = 'Miscible / Highly Soluble';
  else if (donors >= 1 || acceptors >= 1) waterSolubility = 'Moderately Soluble';

  return {
    iupacName,
    formulaString,
    molarMassGmol,
    hBondDonors: donors,
    hBondAcceptors: acceptors,
    estimatedBoilingC: bpOffset,
    waterSolubility,
    functionalTag,
    aromaOrRole,
  };
}

