/**
 * Pure Physics & Engineering Kernels for:
 * - Cut-Flow S/sqrt(B) Optimizer
 * - Custom Layered Detector Designer (X0, lambda_I, Momentum Resolution)
 * - LHC Control Centre Fault-Recovery Drills
 * - CERN Medical & Applied Spin-Offs (FLASH RT, ToF-PET, CHARM Space Rad)
 * - Cryo-Quantum Dilution Fridge + Surface Code Error Correction
 * - Gravitational-Wave Interferometers (LIGO / Einstein Telescope / LISA)
 */

// =========================================================================
// 1. Live Cut-Flow Signal & Significance Optimizer (H -> 4l vs Backgrounds)
// =========================================================================
export interface CutFlowParams {
  ptCutGev: number; // 5 .. 45 GeV
  maxAbsEta: number; // 1.0 .. 2.8
  isoMaxRel: number; // 0.05 .. 0.50 relative calorimeter isolation
  massHalfWindowGev: number; // 1.5 .. 15 GeV around 125.25 GeV
}

export interface CutFlowResult {
  signalEvents: number;
  bkgEvents: number;
  sOverSqrtB: number;
  asimovZ0: number;
  signalEffPct: number;
  purityPct: number;
  bdtAsimovZ0: number;
}

export function calculateCutFlowSignificance(params: CutFlowParams): CutFlowResult {
  const pt = Math.max(5, Math.min(50, params.ptCutGev));
  const eta = Math.max(0.8, Math.min(3.0, params.maxAbsEta));
  const iso = Math.max(0.04, Math.min(0.6, params.isoMaxRel));
  const win = Math.max(1.0, Math.min(20.0, params.massHalfWindowGev));

  // Total pre-cut Run-2/3-like yields inside broad [105, 145] GeV band
  const rawSignal = 38.0;
  const rawBkg = 420.0;

  // Signal retains high pT, central eta, tight isolation, and peaks within +-2.2 GeV
  const sPtEff = Math.exp(-Math.pow(Math.max(0, pt - 16) / 26, 2));
  const sEtaEff = 1 - Math.exp(-eta / 0.85);
  const sIsoEff = 1 - Math.exp(-iso / 0.085);
  const sMassEff = Math.min(1, win / (win + 1.45));
  const signalEvents = Math.max(0.1, rawSignal * sPtEff * sEtaEff * sIsoEff * sMassEff);

  // Continuum ZZ + Z+jets QCD drops sharply with ptCut & tight isolation & narrow mass window
  const bPtEff = Math.exp(-pt / 11.5);
  const bEtaEff = Math.min(1, eta / 2.5);
  const bIsoEff = Math.pow(iso / 0.4, 1.35);
  const bMassEff = win / 18.0;
  const bkgEvents = Math.max(0.5, rawBkg * bPtEff * bEtaEff * bIsoEff * bMassEff);

  const sOverSqrtB = signalEvents / Math.sqrt(bkgEvents);
  const asimovZ0 = Math.sqrt(
    Math.max(0, 2 * ((signalEvents + bkgEvents) * Math.log(1 + signalEvents / bkgEvents) - signalEvents))
  );

  // Multi-variate BDT / Transformer classifier gains ~18-25% higher sensitivity on same dataset
  const bdtAsimovZ0 = asimovZ0 * 1.24;

  return {
    signalEvents,
    bkgEvents,
    sOverSqrtB,
    asimovZ0,
    signalEffPct: (signalEvents / rawSignal) * 100,
    purityPct: (signalEvents / (signalEvents + bkgEvents)) * 100,
    bdtAsimovZ0,
  };
}

// =========================================================================
// 2. Custom Layered Particle Detector Designer
// =========================================================================
export type TrackerOption = 'silicon-pixel-lite' | 'all-silicon-hl' | 'gaseous-tpc';
export type EcalOption = 'pbwo4-crystal' | 'lar-accordion' | 'si-w-sampling';
export type HcalOption = 'brass-scint' | 'steel-tile' | 'uranium-comp';

export interface CustomDetectorParams {
  tracker: TrackerOption;
  ecal: EcalOption;
  hcal: HcalOption;
  solenoidFieldT: number; // 0.5 .. 6.0 T
  muonLayers: number; // 1 .. 6 stations
}

export interface CustomDetectorResult {
  totalX0: number; // radiation lengths (drives EM stopping)
  totalLambdaI: number; // nuclear interaction lengths (drives hadron containment)
  emContainmentPct: number;
  hadronContainmentPct: number;
  muonIdEfficiencyPct: number;
  momentumResPctAt100Gev: number;
  estimatedMassTonnes: number;
  estimatedCostMChf: number;
  verdict: string;
}

export function calculateCustomDetectorDesign(params: CustomDetectorParams): CustomDetectorResult {
  const b = Math.max(0.4, Math.min(6.0, params.solenoidFieldT));
  const muonL = Math.max(1, Math.min(6, Math.round(params.muonLayers)));

  const trkX0 = params.tracker === 'silicon-pixel-lite' ? 0.45 : params.tracker === 'all-silicon-hl' ? 1.15 : 0.08;
  const trkResBase = params.tracker === 'silicon-pixel-lite' ? 1.6 : params.tracker === 'all-silicon-hl' ? 0.95 : 2.3;
  const trkMass = params.tracker === 'silicon-pixel-lite' ? 45 : params.tracker === 'all-silicon-hl' ? 85 : 28;
  const trkCost = params.tracker === 'silicon-pixel-lite' ? 75 : params.tracker === 'all-silicon-hl' ? 160 : 45;

  const ecalX0 = params.ecal === 'pbwo4-crystal' ? 25.8 : params.ecal === 'lar-accordion' ? 22.0 : 24.0;
  const ecalLam = params.ecal === 'pbwo4-crystal' ? 1.1 : params.ecal === 'lar-accordion' ? 1.2 : 1.0;
  const ecalMass = params.ecal === 'pbwo4-crystal' ? 120 : params.ecal === 'lar-accordion' ? 210 : 145;
  const ecalCost = params.ecal === 'pbwo4-crystal' ? 190 : params.ecal === 'lar-accordion' ? 140 : 220;

  const hcalX0 = params.hcal === 'brass-scint' ? 35 : params.hcal === 'steel-tile' ? 32 : 48;
  const hcalLam = params.hcal === 'brass-scint' ? 7.4 : params.hcal === 'steel-tile' ? 6.8 : 9.5;
  const hcalMass = params.hcal === 'brass-scint' ? 1850 : params.hcal === 'steel-tile' ? 2400 : 2900;
  const hcalCost = params.hcal === 'brass-scint' ? 130 : params.hcal === 'steel-tile' ? 95 : 260;

  const totalX0 = trkX0 + ecalX0 + hcalX0;
  const totalLambdaI = ecalLam + hcalLam + 0.15;

  const emContainmentPct = Math.min(99.95, 100 * (1 - Math.exp(-ecalX0 / 5.2)));
  const hadronContainmentPct = Math.min(99.9, 100 * (1 - Math.exp(-totalLambdaI / 2.2)));
  const muonIdEfficiencyPct = Math.min(99.6, 55 + muonL * 8.6);
  const momentumResPctAt100Gev = Number(((trkResBase * 3.8) / b).toFixed(2));

  const magMass = 220 * b;
  const muonMass = muonL * 1150;
  const estimatedMassTonnes = Math.round(trkMass + ecalMass + hcalMass + magMass + muonMass);
  const estimatedCostMChf = Math.round(trkCost + ecalCost + hcalCost + 45 * b + muonL * 42);

  let verdict = 'BALANCED GENERAL-PURPOSE DETECTOR';
  if (momentumResPctAt100Gev <= 1.2 && hadronContainmentPct >= 97 && muonIdEfficiencyPct >= 95) {
    verdict = 'DISCOVERY-GRADE HERMETIC TWIN (CMS / FCC CLASS)';
  } else if (muonL <= 2) {
    verdict = 'MUON SPECTROMETER UNDER-INSTRUMENTED';
  }

  return {
    totalX0,
    totalLambdaI,
    emContainmentPct,
    hadronContainmentPct,
    muonIdEfficiencyPct,
    momentumResPctAt100Gev,
    estimatedMassTonnes,
    estimatedCostMChf,
    verdict,
  };
}

// =========================================================================
// 3. LHC Control Room Fault-Recovery Simulator
// =========================================================================
export type LhcFaultScenario = 'quench-s34' | 'rf-klystron-trip' | 'kicker-mismatch';
export type OperatorAction = 'none' | 'energy-extraction-dump' | 'cryo-bypass-and-rfdamp' | 'kicker-resync-inhibit';

export interface LhcFaultResult {
  hotSpotTempK: number;
  beamStoredEnergyMj: number;
  magnetDamageRiskPct: number;
  verdict: 'ACTIVE ALARM — ACTION REQUIRED' | 'SAFE BEAM DUMP EXECUTED!' | 'FAULT CLEARED IN FLIGHT!' | 'CRITICAL MAGNET QUENCH RISK!';
}

export function evaluateLhcFaultDrill(
  scenario: LhcFaultScenario,
  action: OperatorAction,
  elapsedSec: number
): LhcFaultResult {
  const t = Math.max(0, elapsedSec);
  const optimalForScenario =
    (scenario === 'quench-s34' && action === 'energy-extraction-dump') ||
    (scenario === 'rf-klystron-trip' && (action === 'cryo-bypass-and-rfdamp' || action === 'energy-extraction-dump')) ||
    (scenario === 'kicker-mismatch' && (action === 'kicker-resync-inhibit' || action === 'energy-extraction-dump'));

  if (optimalForScenario && t <= 6.0) {
    return {
      hotSpotTempK: scenario === 'quench-s34' ? 42 : 4.2,
      beamStoredEnergyMj: action === 'cryo-bypass-and-rfdamp' ? 350 : 0,
      magnetDamageRiskPct: 0,
      verdict: action === 'energy-extraction-dump' ? 'SAFE BEAM DUMP EXECUTED!' : 'FAULT CLEARED IN FLIGHT!',
    };
  }

  // Unhandled fault grows hot-spot temperature or beam loss
  const hotSpotTempK =
    scenario === 'quench-s34' ? 1.9 + t * t * 6.5 : scenario === 'kicker-mismatch' ? 1.9 + t * 8 : 1.9 + t * 1.4;
  const magnetDamageRiskPct = Math.min(100, Math.round(Math.max(0, (hotSpotTempK - 80) * 0.45 + t * 7)));

  return {
    hotSpotTempK,
    beamStoredEnergyMj: 362,
    magnetDamageRiskPct,
    verdict: t >= 7.0 || magnetDamageRiskPct >= 65 ? 'CRITICAL MAGNET QUENCH RISK!' : 'ACTIVE ALARM — ACTION REQUIRED',
  };
}

// =========================================================================
// 4. CERN Medical & Applied Spin-Offs (FLASH RT, ToF-PET, CHARM)
// =========================================================================
export interface FlashParams {
  doseGy: number; // 5 .. 35 Gy
  doseRateGyS: number; // 0.1 (CONV) .. 120 Gy/s (FLASH!)
  tissueDepthMm: number; // 20 .. 180 mm
}

export interface FlashResult {
  isFlashRegime: boolean;
  normalTissueSparingPct: number;
  tumorControlPct: number;
  healthyComplicationPct: number;
  status: string;
}

export function calculateFlashRadiotherapy(params: FlashParams): FlashResult {
  const dose = Math.max(2, params.doseGy);
  const rate = Math.max(0.05, params.doseRateGyS);
  const isFlashRegime = rate >= 40;

  // FLASH oxygen-depletion sparing kicks in sharply above ~40 Gy/s
  const sparingFactor = 1 / (1 + Math.exp(-(rate - 38) / 8));
  const normalTissueSparingPct = Math.round(sparingFactor * 52);

  const tumorControlPct = Math.min(99.5, 100 / (1 + Math.exp(-(dose - 15) / 3.2)));
  const baseNtcp = 100 / (1 + Math.exp(-(dose - 18) / 3.5));
  const healthyComplicationPct = Math.max(1.0, baseNtcp * (1 - normalTissueSparingPct / 100));

  return {
    isFlashRegime,
    normalTissueSparingPct,
    tumorControlPct,
    healthyComplicationPct,
    status: isFlashRegime
      ? 'FLASH EFFECT ACTIVE (MICROSECOND HEALTHY-TISSUE SPARING!)'
      : 'CONVENTIONAL DOSE RATE',
  };
}

export interface TofPetResult {
  spatialLocalizationMm: number;
  snrGainFactor: number;
  effectiveSensitivityBoost: number;
  status: string;
}

export function calculateTofPetMri(coincidencePs: number, ringDiameterCm: number): TofPetResult {
  const dtS = Math.max(15e-12, coincidencePs * 1e-12);
  const cMmS = 299.792458e9;
  const spatialLocalizationMm = (cMmS * dtS) / 2;
  const diamMm = Math.max(200, ringDiameterCm * 10);
  const snrGainFactor = Math.sqrt(Math.max(1, diamMm / spatialLocalizationMm));
  const effectiveSensitivityBoost = Math.pow(snrGainFactor, 2);

  return {
    spatialLocalizationMm,
    snrGainFactor,
    effectiveSensitivityBoost,
    status: coincidencePs <= 120 ? 'CERN SiPM 100ps CLASS (DIRECT RECONSTRUCTION)' : 'STANDARD TOF-PET',
  };
}

export interface CharmRadResult {
  annualTidKrad: number;
  seuRatePerDay: number;
  tmrFailureRatePerDay: number;
  status: 'SPACE-QUALIFIED RAD-HARD' | 'MITIGATED VIA TMR VOTING' | 'HIGH SEU CORRUPTION RISK!';
}

export function calculateCharmRadTest(
  fluxLog10Cm2S: number,
  alShieldingMm: number,
  tmrEnabled: boolean
): CharmRadResult {
  const flux = Math.pow(10, Math.max(3, Math.min(10, fluxLog10Cm2S)));
  const atten = Math.exp(-Math.max(0, alShieldingMm) / 14);
  const effFlux = flux * atten;

  const annualTidKrad = effFlux * 2.5e-6;
  const singleBitProb = Math.min(0.4, effFlux * 3.5e-9);
  const seuRatePerDay = singleBitProb * 86400;
  // Triple Modular Redundancy squares error probability (~3 * p^2)
  const tmrFailureRatePerDay = tmrEnabled ? Math.min(seuRatePerDay, 3 * singleBitProb * singleBitProb * 86400 * 0.05) : seuRatePerDay;

  let status: CharmRadResult['status'] = 'HIGH SEU CORRUPTION RISK!';
  if (tmrFailureRatePerDay < 0.2) status = 'SPACE-QUALIFIED RAD-HARD';
  else if (tmrEnabled && tmrFailureRatePerDay < 5.0) status = 'MITIGATED VIA TMR VOTING';

  return { annualTidKrad, seuRatePerDay, tmrFailureRatePerDay, status };
}

// =========================================================================
// 5. Cryo-Quantum Hardware Stack (Dilution Fridge + Surface Code)
// =========================================================================
export interface CryoQuantumParams {
  physicalQubits: number; // 50 .. 2000
  gateErrorPct: number; // 0.05 .. 1.8 % (Surface Code threshold ~ 1.0%)
  surfaceCodeDistD: number; // 3, 5, 7, 9, 11, 13
  coolingPowerMxcUw: number; // 400 .. 2500 uW at 15 mK mixing chamber
}

export interface CryoQuantumResult {
  mxcHeatLoadUw: number;
  mxcTempMk: number;
  thermalMarginOk: boolean;
  belowThreshold: boolean;
  logicalErrorRate: number;
  status: string;
}

export function calculateCryoQuantumStack(params: CryoQuantumParams): CryoQuantumResult {
  const nQ = Math.max(10, params.physicalQubits);
  const p = Math.max(0.0001, params.gateErrorPct / 100);
  const d = Math.max(3, Math.round(params.surfaceCodeDistD));
  const capUw = Math.max(200, params.coolingPowerMxcUw);

  // Coax attenuation + active readout microwave dissipation ~ 0.65 uW/qubit at 15 mK
  const mxcHeatLoadUw = 45 + nQ * 0.65;
  const loadRatio = mxcHeatLoadUw / capUw;
  const mxcTempMk = 12 * Math.sqrt(Math.max(0.8, loadRatio * 1.4));
  const thermalMarginOk = loadRatio <= 0.95;

  const pTh = 0.01; // ~1% circuit-level surface code threshold
  const belowThreshold = p < pTh;
  const logicalErrorRate = Math.min(0.5, 0.1 * Math.pow(p / pTh, (d + 1) / 2));

  return {
    mxcHeatLoadUw,
    mxcTempMk,
    thermalMarginOk,
    belowThreshold,
    logicalErrorRate,
    status: !thermalMarginOk
      ? 'DILUTION FRIDGE OVERLOAD (>25 mK DECOHERENCE!)'
      : !belowThreshold
      ? 'ABOVE SURFACE CODE THRESHOLD (p > 1%)'
      : 'FAULT-TOLERANT EXPONENTIAL ERROR SUPPRESSION!',
  };
}

// =========================================================================
// 6. Gravitational-Wave Interferometers (LIGO / Einstein Telescope / LISA)
// =========================================================================
export type GwObservatoryId = 'ligo' | 'et' | 'lisa';

export interface GwDetParams {
  observatory: GwObservatoryId;
  m1Solar: number;
  m2Solar: number;
  distanceMpc: number;
}

export interface GwDetResult {
  chirpMassSolar: number;
  iscoFreqHz: number;
  peakStrainH: number;
  snrEstimate: number;
  inBand: boolean;
  status: string;
}

export function calculateGravitationalWaveDet(params: GwDetParams): GwDetResult {
  const m1 = Math.max(0.5, params.m1Solar);
  const m2 = Math.max(0.5, params.m2Solar);
  const dMpc = Math.max(10, params.distanceMpc);

  const mTot = m1 + m2;
  const chirpMassSolar = Math.pow(m1 * m2, 3 / 5) / Math.pow(mTot, 1 / 5);
  // ISCO frequency: f_ISCO ≈ 4400 / M_tot Hz
  const iscoFreqHz = 4400 / mTot;

  // Peak strain ~ 1e-21 * (Mc / 30)^(5/3) * (400 / D_Mpc)
  const peakStrainH = 1.0e-21 * Math.pow(chirpMassSolar / 28, 5 / 3) * (400 / dMpc);

  let minBand = 20, maxBand = 2000, refStrainNoise = 4e-23;
  if (params.observatory === 'et') {
    minBand = 3;
    maxBand = 4000;
    refStrainNoise = 3e-24;
  } else if (params.observatory === 'lisa') {
    minBand = 1e-4;
    maxBand = 0.2;
    refStrainNoise = 1e-20;
  }

  const inBand = iscoFreqHz >= minBand * 0.4 && iscoFreqHz <= maxBand * 1.8;
  const snrEstimate = (inBand ? 1 : 0.08) * (peakStrainH / refStrainNoise);

  return {
    chirpMassSolar,
    iscoFreqHz,
    peakStrainH,
    snrEstimate,
    inBand,
    status: inBand && snrEstimate >= 8 ? 'HIGH-CONFIDENCE CHIRP DETECTION!' : inBand ? 'MARGINAL SUB-THRESHOLD' : 'OUT OF OBSERVATORY FREQUENCY BAND',
  };
}
