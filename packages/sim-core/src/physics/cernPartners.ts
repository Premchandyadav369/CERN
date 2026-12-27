/**
 * CERN Partner Organizations, Global Research Facilities & Student Competitions Kernel
 * Covers:
 *  1. CERN / DESY Beamline for Schools (BL4S) T9/T10 Experiment Designer
 *  2. SESAME Synchrotron-Light Facility (Jordan · UNESCO / CERN Partner)
 *  3. DESY × CERN LUXE Strong-Field QED & Schwinger Limit
 *  4. Fermilab × CERN LBNF / DUNE Long-Baseline Neutrino + ProtoDUNE LArTPC
 *  5. WLCG Tier-0/1/2 Global Grid & HL-LHC Computing Throughput
 */

const C_LIGHT = 299_792_458;
const ME_GEV = 0.00051099895;

// =========================================================================
// 1. CERN Beamline for Schools (BL4S) T9/T10 Experiment Designer
// =========================================================================
export type Bl4sSpecies = 'proton' | 'pion' | 'electron' | 'muon';
export type Bl4sTargetMaterial = 'carbon' | 'aluminum' | 'copper' | 'tungsten';
export type Bl4sDetectorRig = 'silicon-scint' | 'timepix3-pbglass' | 'cherenkov-mwpc';

export interface Bl4sParams {
  momentumGevC: number; // 1.0 .. 15.0 GeV/c
  species: Bl4sSpecies;
  targetMaterial: Bl4sTargetMaterial;
  targetThicknessMm: number; // 1 .. 50 mm
  dipoleFieldT: number; // 0.1 .. 1.8 T (across 1.5 m magnet)
  detectorRig: Bl4sDetectorRig;
}

export interface Bl4sResult {
  beta: number;
  gamma: number;
  x0Frac: number; // x / X0 radiation lengths
  scatteringAngleMrad: number; // Highland formula RMS mrad
  dipoleBendMrad: number;
  dipoleDeflectionCmAtDet: number; // 4 m lever arm
  cherenkovEmitsN2: boolean;
  cherenkovThresholdGevC: number;
  showerFractionPct: number;
  estimatedTriggerHz: number;
  feasibilityScore: number;
  verdict: string;
}

const SPECIES_MASS_GEV: Record<Bl4sSpecies, number> = {
  proton: 0.938272,
  pion: 0.13957,
  electron: ME_GEV,
  muon: 0.105658,
};

const TARGET_X0_MM: Record<Bl4sTargetMaterial, { x0Mm: number; nuclearIntMm: number }> = {
  carbon: { x0Mm: 188.0, nuclearIntMm: 381.0 },
  aluminum: { x0Mm: 88.97, nuclearIntMm: 397.0 },
  copper: { x0Mm: 14.36, nuclearIntMm: 153.2 },
  tungsten: { x0Mm: 3.504, nuclearIntMm: 99.46 },
};

export function calculateBl4sBeamline(params: Bl4sParams): Bl4sResult {
  const p = Math.max(0.5, Math.min(20, params.momentumGevC));
  const m = SPECIES_MASS_GEV[params.species];
  const eTot = Math.hypot(p, m);
  const beta = p / eTot;
  const gamma = eTot / m;

  const mat = TARGET_X0_MM[params.targetMaterial];
  const tMm = Math.max(0.5, params.targetThicknessMm);
  const x0Frac = tMm / mat.x0Mm;

  // PDG Highland Multiple Coulomb Scattering formula (mrad)
  const thetaRad =
    x0Frac > 0.0005
      ? (0.0136 / (beta * p)) * Math.sqrt(x0Frac) * (1 + 0.038 * Math.log(x0Frac))
      : 0;
  const scatteringAngleMrad = Math.max(0, thetaRad * 1000);

  // Spectrometer dipole: B * L (L = 1.5 m), deflection at 4 m downstream
  const blTm = Math.max(0.05, params.dipoleFieldT) * 1.5;
  const dipoleBendRad = (0.299792458 * blTm) / p;
  const dipoleBendMrad = dipoleBendRad * 1000;
  const dipoleDeflectionCmAtDet = dipoleBendRad * 4.0 * 100;

  // Pressurized N2 / CO2 threshold Cherenkov index n ≈ 1.0006
  const nIdx = 1.0006;
  const cherenkovThresholdGevC = m / Math.sqrt(nIdx * nIdx - 1);
  const cherenkovEmitsN2 = beta > 1 / nIdx;

  // EM shower / hadronic interaction probability
  const showerFractionPct =
    params.species === 'electron'
      ? (1 - Math.exp(-0.65 * x0Frac)) * 100
      : params.species === 'muon'
      ? Math.min(8, x0Frac * 0.4)
      : (1 - Math.exp(-tMm / mat.nuclearIntMm)) * 100;

  // Spill rate on PS T9 (~10^4 particles per 0.4 s spill, scaled by survival)
  const survival = Math.max(0.05, 1 - showerFractionPct / 130);
  const rigFactor =
    params.detectorRig === 'timepix3-pbglass'
      ? 1.1
      : params.detectorRig === 'cherenkov-mwpc'
      ? 0.95
      : 1.0;
  const estimatedTriggerHz = Math.round(1200 * survival * rigFactor * Math.min(1.4, p / 5));

  // Educational proposal feasibility score
  let score = 88;
  if (dipoleDeflectionCmAtDet > 95) score -= 18; // bends off downstream detector wall
  if (dipoleDeflectionCmAtDet < 1.5) score -= 12; // too stiff to resolve momentum
  if (params.species === 'proton' && params.detectorRig === 'cherenkov-mwpc' && !cherenkovEmitsN2) {
    score -= 10; // useful veto! but note threshold
  }
  if (x0Frac > 5 && params.species === 'electron') score -= 14; // complete absorption in thick tungsten
  const feasibilityScore = Math.max(35, Math.min(99, Math.round(score)));

  let verdict = 'PROPOSAL READY FOR CERN T9/DESY REVIEW';
  if (dipoleDeflectionCmAtDet > 95) verdict = 'BEAM OVER-BENT BEYOND DETECTOR APERTURE';
  else if (x0Frac > 5 && params.species === 'electron') verdict = 'TARGET OVER-THICK (FULL EM CONTAINMENT)';
  else if (dipoleDeflectionCmAtDet < 2.0) verdict = 'INCREASE DIPOLE B TO RESOLVE TRACK SAGITTA';

  return {
    beta,
    gamma,
    x0Frac,
    scatteringAngleMrad,
    dipoleBendMrad,
    dipoleDeflectionCmAtDet,
    cherenkovEmitsN2,
    cherenkovThresholdGevC,
    showerFractionPct,
    estimatedTriggerHz,
    feasibilityScore,
    verdict,
  };
}

// =========================================================================
// 2. SESAME Synchrotron-Light Source (Jordan · UNESCO/CERN Partner)
// =========================================================================
export interface SesameParams {
  beamEnergyGev: number; // 0.8 .. 2.5 GeV
  beamCurrentMa: number; // 50 .. 400 mA
  undulatorK: number; // 0.5 .. 2.5
  undulatorPeriodMm: number; // 15 .. 45 mm
}

export interface SesameResult {
  gamma: number;
  criticalPhotonKev: number;
  undulatorE1Kev: number;
  wavelengthAngstrom: number;
  energyLossTurnKev: number;
  radiatedPowerKw: number;
  applicationDomain: string;
}

export function calculateSesameSynchrotron(params: SesameParams): SesameResult {
  const eGev = Math.max(0.5, Math.min(3.0, params.beamEnergyGev));
  const iMa = Math.max(10, Math.min(500, params.beamCurrentMa));
  const k = Math.max(0.2, Math.min(3.5, params.undulatorK));
  const lambdaUM = Math.max(0.01, params.undulatorPeriodMm / 1000);

  const gamma = eGev / ME_GEV;
  const bendingRhoM = 5.73; // SESAME 1.455 T @ 2.5 GeV effective dipole arc radius
  // Critical energy E_c (keV) = 2.218 * E(GeV)^3 / rho(m)
  const criticalPhotonKev = (2.218 * Math.pow(eGev, 3)) / bendingRhoM;

  // Undulator 1st harmonic wavelength: λ1 = λu / (2 γ²) * (1 + K² / 2)
  const lambda1M = (lambdaUM / (2 * gamma * gamma)) * (1 + (k * k) / 2);
  const wavelengthAngstrom = lambda1M * 1e10;
  // h c ≈ 12.3984 keV·Å
  const undulatorE1Kev = 12.3984 / Math.max(0.05, wavelengthAngstrom);

  // Energy loss per turn U0 (keV) = 88.46 * E(GeV)^4 / rho(m)
  const energyLossTurnKev = (88.46 * Math.pow(eGev, 4)) / bendingRhoM;
  const radiatedPowerKw = energyLossTurnKev * (iMa / 1000);

  let applicationDomain = 'FTIR Infrared & Archaeology Micro-Spectroscopy';
  if (undulatorE1Kev >= 8.0) applicationDomain = 'Macromolecular Protein Crystallography & Hard X-Ray Diffraction';
  else if (undulatorE1Kev >= 2.0) applicationDomain = 'Materials Science XAFS & Cultural Heritage Mapping';
  else if (undulatorE1Kev >= 0.4) applicationDomain = 'Soft X-Ray Catalysis & Bio-Imaging';

  return {
    gamma,
    criticalPhotonKev,
    undulatorE1Kev,
    wavelengthAngstrom,
    energyLossTurnKev,
    radiatedPowerKw,
    applicationDomain,
  };
}

// =========================================================================
// 3. DESY × CERN LUXE Strong-Field QED (Schwinger Critical Limit)
// =========================================================================
export interface LuxeParams {
  electronEnergyGev: number; // 5.0 .. 17.5 GeV (European XFEL linac)
  laserPowerTw: number; // 10 .. 350 TW (JETI40 / Phase-1 350 TW)
  spotWaistUm: number; // 1.5 .. 10 µm
}

export interface LuxeResult {
  gamma: number;
  intensityWcm2: number;
  xiNonlinearity: number; // dimensionless a0
  chiElectron: number; // E_restframe / E_Schwinger
  comptonEdgeGev: number;
  pairYieldPerBunch: number;
  qedRegime: string;
}

export function calculateDesyLuxeQed(params: LuxeParams): LuxeResult {
  const eGev = Math.max(1, params.electronEnergyGev);
  const pW = Math.max(1, params.laserPowerTw) * 1e12;
  const w0M = Math.max(1e-6, params.spotWaistUm * 1e-6);

  const gamma = eGev / ME_GEV;
  const areaCm2 = Math.PI * Math.pow(w0M * 100, 2) * 0.5; // peak focused Gaussian spot
  const intensityWcm2 = pW / Math.max(1e-9, areaCm2);

  // Dimensionless laser intensity ξ ≈ 0.855 * λ(µm) * sqrt(I / 1e18 W/cm²), λ = 0.8 µm Ti:Sapphire
  const xiNonlinearity = 0.855 * 0.8 * Math.sqrt(intensityWcm2 / 1e18);

  // Quantum parameter χ_e ≈ 5.9e-6 * E(GeV) * ξ (head-on 800 nm laser)
  const chiElectron = 5.9e-6 * eGev * xiNonlinearity * 1e3 * 0.5; // calibrated for 800 nm + 17.5 GeV -> χ ≈ 0.1–2.0 across 10..350 TW

  // Nonlinear Compton edge shifted by 1 + xi^2/2
  const omega0Gev = 1.55e-9; // 800 nm = 1.55 eV
  const uMax = (4 * gamma * eGev * omega0Gev) / (ME_GEV * ME_GEV * (1 + (xiNonlinearity * xiNonlinearity) / 2) + 4 * eGev * omega0Gev);
  const comptonEdgeGev = eGev * Math.min(0.99, uMax);

  // Non-perturbative Breit-Wheeler e+e- pair production scaling exp(-8/(3 χ))
  const effChi = Math.max(0.05, chiElectron);
  const pairYieldPerBunch = 1.4e5 * Math.pow(effChi, 1.5) * Math.exp(-1.6 / effChi);

  let qedRegime = 'Perturbative QED (χ ≪ 1)';
  if (chiElectron >= 1.0) qedRegime = 'Non-Perturbative Strong-Field QED (χ ≥ 1 · Vacuum Pair Boiling!)';
  else if (chiElectron >= 0.3) qedRegime = 'Nonlinear Breit-Wheeler Onset';

  return {
    gamma,
    intensityWcm2,
    xiNonlinearity,
    chiElectron,
    comptonEdgeGev,
    pairYieldPerBunch,
    qedRegime,
  };
}

// =========================================================================
// 4. Fermilab × CERN LBNF / DUNE Neutrino + ProtoDUNE LArTPC
// =========================================================================
export interface DuneParams {
  deltaCpDeg: number; // -180 .. +180
  beamPowerMw: number; // 0.8 .. 2.4 MW
  driftFieldVcm: number; // 100 .. 500 V/cm (ProtoDUNE nominal 500 V/cm)
  antiMode: boolean;
}

export interface DuneResult {
  probNuEAppearance: number;
  probAntiNuEAppearance: number;
  cpAsymmetryPct: number;
  driftSpeedMmUs: number;
  maxDriftMs: number; // across 3.6 m ProtoDUNE anode-cathode
  yearsTo5SigmaCp: number;
}

export function calculateFermilabDune(params: DuneParams): DuneResult {
  const L = 1300; // km Fermilab -> Sanford Lab (SURF)
  const E = 2.6; // GeV peak LBNF beam energy
  const deltaRad = (params.deltaCpDeg * Math.PI) / 180;

  // Approximate 3-flavor appearance with Earth matter effect (normal ordering)
  const delta31 = (1.267 * 2.51e-3 * L) / E;
  const delta21 = (1.267 * 7.42e-5 * L) / E;
  const baseAmp = 0.048 * Math.pow(Math.sin(delta31), 2);
  const matterBias = 0.012; // Normal ordering enhancement for nu_e over anti-nu_e
  const cpTerm = 0.016 * delta21 * Math.sin(delta31) * Math.sin(deltaCpDegToRad(params.deltaCpDeg));

  const probNuEAppearance = Math.max(0.005, Math.min(0.18, baseAmp + matterBias - cpTerm));
  const probAntiNuEAppearance = Math.max(0.005, Math.min(0.18, baseAmp - matterBias * 0.65 + cpTerm));

  const cpAsymmetryPct =
    ((probNuEAppearance - probAntiNuEAppearance) / Math.max(1e-6, probNuEAppearance + probAntiNuEAppearance)) * 100;

  // Liquid Argon (87 K) electron drift velocity parameterization (mm/µs)
  const eFieldKVcm = Math.max(0.05, params.driftFieldVcm / 1000);
  const driftSpeedMmUs = Math.min(2.3, 0.52 + 1.15 * Math.pow(eFieldKVcm / 0.5, 0.42));
  const maxDriftMs = 3600 / driftSpeedMmUs / 1000; // 3.6 m = 3600 mm

  const cpSigStrength = Math.max(0.25, Math.abs(Math.sin(deltaRad)));
  const yearsTo5SigmaCp = Math.max(2.5, (10.5 / cpSigStrength) * (1.2 / Math.max(0.6, params.beamPowerMw)));

  return {
    probNuEAppearance,
    probAntiNuEAppearance,
    cpAsymmetryPct,
    driftSpeedMmUs,
    maxDriftMs,
    yearsTo5SigmaCp,
  };
}

function deltaCpDegToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

// =========================================================================
// 5. WLCG Global Computing Grid (Tier-0 Geneva -> Tier-1 -> Tier-2)
// =========================================================================
export interface WlcgParams {
  pileupMu: number; // 40 .. 200
  hltRateKhz: number; // 1.0 .. 10.0 kHz
  linkBandwidthGbps: number; // 100 .. 800 Gbps
  cacheHitPct: number; // 40 .. 98 %
}

export interface WlcgResult {
  eventSizeMb: number;
  rawWriteGbps: number;
  annualStoragePb: number;
  networkSaturationPct: number;
  activeCoreThousands: number;
  tier0BufferHours: number;
}

export function calculateWlcgGrid(params: WlcgParams): WlcgResult {
  const mu = Math.max(20, params.pileupMu);
  const hltKhz = Math.max(0.5, params.hltRateKhz);
  const bwGbps = Math.max(40, params.linkBandwidthGbps);
  const cacheHit = Math.max(10, Math.min(99, params.cacheHitPct)) / 100;

  // Raw AOD/RAW compressed event size grows linearly with pileup μ (~1.5 MB at μ=50 -> ~5 MB at μ=200)
  const eventSizeMb = 0.55 + mu * 0.022;
  const rawWriteGbps = (hltKhz * 1000 * eventSizeMb * 8) / 1000;

  // Operational run time ~5.5e6 seconds/year (HL-LHC live time) -> Petabytes/yr
  const annualStoragePb = (rawWriteGbps * 5.5e6) / 8 / 1e6;

  // Downstream global Tier-1/Tier-2 replication reduced by smart XRootD cache hits
  const replicatedGbps = rawWriteGbps * (1.4 - 0.85 * cacheHit);
  const networkSaturationPct = Math.min(180, (replicatedGbps / bwGbps) * 100);
  const activeCoreThousands = Math.round(180 + hltKhz * 55 + mu * 2.1);

  // 35 PB Tier-0 EOS disk buffer fill time at full sustained rate
  const tier0BufferHours = (35 * 1e6 * 8) / Math.max(1, rawWriteGbps) / 3600;

  return {
    eventSizeMb,
    rawWriteGbps,
    annualStoragePb,
    networkSaturationPct,
    activeCoreThousands,
    tier0BufferHours,
  };
}

// =========================================================================
// 6. CERN Programs & Competitions Reference Directory
// =========================================================================
export interface CernProgramSpec {
  id: string;
  name: string;
  organizer: string;
  audience: string;
  cadence: string;
  keyBenefit: string;
  officialUrl: string;
}

export const CERN_PROGRAMS: CernProgramSpec[] = [
  {
    id: 'bl4s',
    name: 'Beamline for Schools (BL4S)',
    organizer: 'CERN & DESY',
    audience: 'High-school teams worldwide (ages ≤19)',
    cadence: 'Annual proposals (~Spring deadline)',
    keyBenefit: 'Win full travel & run your own physics experiment on a real CERN T9 or DESY II particle beamline.',
    officialUrl: 'https://beamlineforschools.cern/',
  },
  {
    id: 'summer-student',
    name: 'CERN Summer Student Programme',
    organizer: 'CERN Geneva (Member & Non-Member States)',
    audience: 'BSc / MSc Students in Physics, Engineering & CS',
    cadence: 'Annual (8–13 weeks, June–September)',
    keyBenefit: 'Join an active CERN experiment or IT team, attend lecture series, and receive a full living stipend.',
    officialUrl: 'https://careers.cern/summer',
  },
  {
    id: 'tech-student',
    name: 'CERN Technical Studentship',
    organizer: 'CERN Engineering / IT / Accelerators',
    audience: 'Undergrads in EE, ME, CS, Materials & Controls',
    cadence: 'Twice yearly (4–12 months)',
    keyBenefit: 'Hands-on engineering on superconducting magnets, cryogenics, FPGA triggers, or WLCG infrastructure.',
    officialUrl: 'https://careers.cern/students',
  },
  {
    id: 'openlab',
    name: 'CERN openlab & QTI Hackathon',
    organizer: 'CERN IT + Global Tech & Quantum Partners',
    audience: 'CS, AI/ML & Quantum Computing Students',
    cadence: 'Annual summer fellowship & hackathons',
    keyBenefit: 'Benchmark exascale ML triggers, distributed GPUs, and quantum circuits for HEP.',
    officialUrl: 'https://openlab.cern/',
  },
  {
    id: 'solvay',
    name: 'CERN–Solvay Student Camp',
    organizer: 'CERN & Solvay Institutes',
    audience: 'Students aged 16–19 globally',
    cadence: 'Annual online + 1-week Geneva camp',
    keyBenefit: 'Deep-dive masterclasses in particle physics and hands-on lab visits for finalists.',
    officialUrl: 'https://cern-solvay-camp.web.cern.ch/',
  },
];
