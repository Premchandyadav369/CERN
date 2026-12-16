/**
 * Extended CERN Frontier Experiments & Accelerator Subsystems Physics Models.
 * Covers forward neutrino/LLP detectors (FASER/SND/SHiP), NA62 rare kaon decays,
 * CLOUD aerosol nucleation, Linac4 H- stripping, HL-LHC collimator/dump shockwaves,
 * Muon g-2 storage ring precession, Anti-kT calorimeter jets, and Run 3/HL-LHC events.
 */

export type ForwardDetectorId = 'faser' | 'snd' | 'ship';

export interface ForwardPhysicsResult {
  detectorLabel: string;
  baselineM: number;
  rockShieldingM: number;
  muonSuppressionFactor: number;
  neutrinoInteractionsPerFbInv: number;
  darkPhotonDecayLengthM: number;
  probDecayInVolumePct: number;
  signatureSummary: string;
}

/**
 * Computes forward neutrino yield behind rock/iron shielding and boosted dark-photon decay
 * reach at CERN FASER, SND@LHC, and the proposed SHiP Beam Dump Facility.
 */
export function calculateForwardPhysicsNeutrinos(
  beamEnergyTev: number,
  detectorId: ForwardDetectorId,
  darkPhotonMassMev: number,
  couplingLog10: number
): ForwardPhysicsResult {
  const safeBeam = Math.max(0.4, Math.min(50.0, beamEnergyTev));
  const safeMass = Math.max(10, Math.min(2000, darkPhotonMassMev));
  const eps = Math.pow(10, Math.max(-8, Math.min(-3, couplingLog10)));

  const cfg =
    detectorId === 'ship'
      ? { label: 'SHiP Beam Dump (SPS ECN3)', baselineM: 50, rockM: 42, lengthM: 50, normNu: 240 }
      : detectorId === 'snd'
      ? { label: 'SND@LHC (TI18 Forward)', baselineM: 480, rockM: 100, lengthM: 2.0, normNu: 4.8 }
      : { label: 'FASERν / FASER2 (TI12)', baselineM: 480, rockM: 100, lengthM: 1.5, normNu: 6.2 };

  const energyScale = detectorId === 'ship' ? 1.0 : Math.pow(safeBeam / 6.8, 1.35);
  const muonSuppressionFactor = Math.exp(cfg.rockM / 12.5);
  const neutrinoInteractionsPerFbInv = cfg.normNu * energyScale;

  // Relativistic boosted dark photon decay length L = gamma * c * tau ~ (E / m^2) * eps^-2
  const typicalPhotonE_Mev = (detectorId === 'ship' ? 65000 : safeBeam * 140000);
  const gamma = typicalPhotonE_Mev / safeMass;
  const cTauProperM = (3e-12 * (100 / safeMass)) / Math.max(1e-16, eps * eps);
  const darkPhotonDecayLengthM = Math.max(0.05, Math.min(1e7, gamma * cTauProperM));

  // Exponential decay probability inside instrumented decay vessel
  const pEnter = Math.exp(-cfg.baselineM / darkPhotonDecayLengthM);
  const pDecay = pEnter * (1 - Math.exp(-cfg.lengthM / darkPhotonDecayLengthM));
  const probDecayInVolumePct = Math.min(99.9, pDecay * 100);

  return {
    detectorLabel: cfg.label,
    baselineM: cfg.baselineM,
    rockShieldingM: cfg.rockM,
    muonSuppressionFactor,
    neutrinoInteractionsPerFbInv,
    darkPhotonDecayLengthM,
    probDecayInVolumePct,
    signatureSummary:
      probDecayInVolumePct > 2
        ? 'STRONG LLP e⁺e⁻ VERTEX EXCESS BEHIND ROCK SHIELDING'
        : 'NEUTRINO CC INTERACTIONS DOMINATE SIGNAL BUDGET',
  };
}

export interface Na62KaonResult {
  kaonMomentumGev: number;
  signalEventsExpected: number;
  backgroundMuNuEvents: number;
  signalToNoise: number;
  missingMassResolutionGev2: number;
  smBranchingRatioE11: number;
  purityPct: number;
}

/**
 * Models CERN SPS NA62 ultra-rare K+ -> pi+ nu nubar missing-mass kinematics
 * vs. K+ -> mu+ nu and K+ -> pi+ pi0 backgrounds using GTK timing & RICH veto.
 */
export function calculateNa62KaonDecay(
  kaonMomentumGev: number,
  gigaTrackerPs: number,
  cherenkovVetoEffPct: number,
  missingMassMaxGev2: number
): Na62KaonResult {
  const safeP = Math.max(20, Math.min(120, kaonMomentumGev));
  const safeGtk = Math.max(30, Math.min(400, gigaTrackerPs));
  const vetoLeak = Math.max(1e-7, 1 - Math.min(99.999, Math.max(85, cherenkovVetoEffPct)) / 100);
  const cutWindow = Math.max(0.002, Math.min(0.045, missingMassMaxGev2));

  const missingMassResolutionGev2 = 0.0011 * (safeGtk / 130) * (safeP / 75);
  const signalAcceptance = Math.min(1, cutWindow / 0.014) * (1 - (safeP - 75) * 0.002);
  const smBranchingRatioE11 = 8.4; // SM BR = 8.4 x 10^-11
  const signalEventsExpected = Math.max(1.2, 24.0 * Math.max(0.2, signalAcceptance));

  // Residual K+ -> pi+ pi0 and accidental pileup background scales with veto leakage + GTK jitter
  const pi0Overlap = cutWindow > 0.018 ? Math.exp(-Math.pow((0.024 - cutWindow) / 0.006, 2)) * 45 : 0.4;
  const backgroundMuNuEvents = Math.max(0.3, (vetoLeak * 18000) + (safeGtk / 130) * 1.9 + pi0Overlap);

  const signalToNoise = signalEventsExpected / backgroundMuNuEvents;
  const purityPct = (signalEventsExpected / (signalEventsExpected + backgroundMuNuEvents)) * 100;

  return {
    kaonMomentumGev: safeP,
    signalEventsExpected,
    backgroundMuNuEvents,
    signalToNoise,
    missingMassResolutionGev2,
    smBranchingRatioE11,
    purityPct,
  };
}

export interface CloudNucleationResult {
  ionPairRateCm3S: number;
  nucleationRateCm3S: number;
  criticalRadiusNm: number;
  ionEnhancementFactor: number;
  cloudSeedGainPct: number;
  regime: 'ORGANIC ION-DRIVEN' | 'BINARY H2SO4-H2O' | 'FREEZE-SUPPRESSED';
}

/**
 * Evaluates CERN CLOUD chamber galactic cosmic ray (PS pi+ beam) ion-induced aerosol nucleation.
 */
export function calculateCloudNucleation(
  beamRateKhz: number,
  so2Ppt: number,
  organicsPpt: number,
  tempK: number
): CloudNucleationResult {
  const safeBeam = Math.max(0, Math.min(150, beamRateKhz));
  const safeSo2 = Math.max(10, Math.min(2000, so2Ppt));
  const safeOrg = Math.max(5, Math.min(1000, organicsPpt));
  const safeT = Math.max(205, Math.min(305, tempK));

  // Background ground ion pair rate ~2 cm^-3 s^-1 + PS pion beam ionization
  const ionPairRateCm3S = 2.1 + safeBeam * 0.65;
  const tempBoost = Math.exp((278 - safeT) / 24);
  const neutralJ = 0.02 * Math.pow(safeSo2 / 200, 1.8) * Math.pow(safeOrg / 100, 1.1) * tempBoost;
  const ionEnhancementFactor = 1.0 + Math.sqrt(ionPairRateCm3S) * 0.45 * (safeT < 280 ? 1.4 : 0.7);
  const nucleationRateCm3S = neutralJ * ionEnhancementFactor;
  const criticalRadiusNm = Math.max(0.65, 1.75 - 0.14 * Math.log10(Math.max(0.05, nucleationRateCm3S + 1)));
  const cloudSeedGainPct = Math.min(280, (ionEnhancementFactor - 1) * 32);

  const regime: CloudNucleationResult['regime'] =
    safeT > 292
      ? 'FREEZE-SUPPRESSED'
      : safeOrg > safeSo2 * 0.35
      ? 'ORGANIC ION-DRIVEN'
      : 'BINARY H2SO4-H2O';

  return {
    ionPairRateCm3S,
    nucleationRateCm3S,
    criticalRadiusNm,
    ionEnhancementFactor,
    cloudSeedGainPct,
    regime,
  };
}

export interface HMinusInjectionResult {
  strippingEfficiencyPct: number;
  unstrippedH0LossPct: number;
  foilPeakTempK: number;
  paintedEmittanceUm: number;
  spaceChargeTuneShift: number;
  foilSafe: boolean;
}

/**
 * Models Linac4 160 MeV H- -> Proton charge-exchange injection through stripping foil into PSB.
 */
export function calculateHMinusInjection(
  foilDensityUgCm2: number,
  beamEnergyMev: number,
  turnsPainted: number,
  laserAssist: boolean
): HMinusInjectionResult {
  const safeFoil = Math.max(30, Math.min(600, foilDensityUgCm2));
  const safeE = Math.max(50, Math.min(300, beamEnergyMev));
  const safeTurns = Math.max(10, Math.min(250, turnsPainted));

  const effBase = 1 - Math.exp(-safeFoil / (75 * Math.sqrt(safeE / 160)));
  const strippingEfficiencyPct = Math.min(99.96, (laserAssist ? 0.996 : effBase) * 100);
  const unstrippedH0LossPct = Math.max(0.04, 100 - strippingEfficiencyPct);

  const foilPeakTempK = laserAssist
    ? 620 + safeTurns * 1.1
    : 940 + (safeFoil / 200) * (safeTurns * 4.8) * (160 / safeE);
  const paintedEmittanceUm = 0.8 + (safeTurns / 60) * 1.45 + (laserAssist ? 0 : (safeFoil / 220) * 0.35);
  const spaceChargeTuneShift = Math.max(0.04, Math.min(0.45, 0.34 / Math.sqrt(paintedEmittanceUm)));

  return {
    strippingEfficiencyPct,
    unstrippedH0LossPct,
    foilPeakTempK,
    paintedEmittanceUm,
    spaceChargeTuneShift,
    foilSafe: foilPeakTempK < 2100,
  };
}

export type CollimatorMaterial = 'tungsten' | 'graphite' | 'cfc';

export interface CollimatorShockResult {
  peakTempRiseK: number;
  maxThermalTempK: number;
  vonMisesStressMpa: number;
  safeLimitMpa: number;
  structuralIntact: boolean;
  materialLabel: string;
}

/**
 * Evaluates HL-LHC primary/secondary collimator jaw or 362 MJ graphite beam dump block thermal shock.
 */
export function calculateCollimatorDumpShock(
  impactEnergyMj: number,
  beamSigmaMm: number,
  sweepRadiusMm: number,
  material: CollimatorMaterial
): CollimatorShockResult {
  const safeMj = Math.max(5, Math.min(700, impactEnergyMj));
  const safeSig = Math.max(0.2, Math.min(3.5, beamSigmaMm));
  const safeSweep = Math.max(0, Math.min(80, sweepRadiusMm));

  const props =
    material === 'tungsten'
      ? { label: 'Inermet Tungsten Alloy', kScale: 4.8, meltK: 3695, limitMpa: 520, coeffStress: 0.72 }
      : material === 'cfc'
      ? { label: 'Carbon-Carbon MoGR / CFC', kScale: 0.92, meltK: 3900, limitMpa: 185, coeffStress: 0.19 }
      : { label: 'TDE Isostatic Graphite', kScale: 0.85, meltK: 3920, limitMpa: 140, coeffStress: 0.16 };

  const dilutionArea = (safeSig * safeSig) + safeSweep * 0.85;
  const peakTempRiseK = (safeMj * 14.5 * props.kScale) / Math.max(0.25, dilutionArea);
  const maxThermalTempK = 300 + peakTempRiseK;
  const vonMisesStressMpa = peakTempRiseK * props.coeffStress;

  return {
    peakTempRiseK,
    maxThermalTempK,
    vonMisesStressMpa,
    safeLimitMpa: props.limitMpa,
    structuralIntact: maxThermalTempK < props.meltK && vonMisesStressMpa < props.limitMpa,
    materialLabel: props.label,
  };
}

export interface MuonG2Result {
  magicMomentumGevC: number;
  actualMomentumGevC: number;
  anomalousFreqMhz: number;
  timeDilatedLifetimeUs: number;
  electricSystematicShiftPpm: number;
  magicMatched: boolean;
}

/**
 * Computes Muon g-2 anomalous spin precession omega_a = a_mu (e/m) B and 3.094 GeV/c magic-momentum cancellation.
 */
export function calculateMuonGMinus2(
  storageFieldT: number,
  muonGamma: number,
  eFieldGradientMvM2: number
): MuonG2Result {
  const safeB = Math.max(0.5, Math.min(5.0, storageFieldT));
  const safeGamma = Math.max(12, Math.min(60, muonGamma));
  const safeGrad = Math.max(0.5, Math.min(10, eFieldGradientMvM2));

  const aMu = 0.00116592059;
  const mMuGev = 0.1056583755;
  const magicGamma = Math.sqrt(1 + 1 / aMu); // ~29.304
  const magicMomentumGevC = magicGamma * mMuGev * Math.sqrt(1 - 1 / (magicGamma * magicGamma)); // ~3.094 GeV/c
  const actualMomentumGevC = safeGamma * mMuGev * Math.sqrt(Math.max(0.01, 1 - 1 / (safeGamma * safeGamma)));

  // omega_a / (2*pi) in MHz: ~(a_mu * e * B) / (2 * pi * m_mu) = 0.1583 MHz/T * 1.45 -> ~0.229 MHz at 1.45 T
  const anomalousFreqMhz = (aMu * 1.60217663e-19 * safeB) / (2 * Math.PI * 1.8835316e-28) / 1e6;
  const timeDilatedLifetimeUs = 2.19698 * safeGamma;

  // Electrostatic focusing systematic proportional to (beta^2 - 1/(a_mu * gamma^2))
  const betaSq = 1 - 1 / (safeGamma * safeGamma);
  const mismatch = Math.abs(betaSq - 1 / (aMu * safeGamma * safeGamma));
  const electricSystematicShiftPpm = mismatch * safeGrad * 68;

  return {
    magicMomentumGevC,
    actualMomentumGevC,
    anomalousFreqMhz,
    timeDilatedLifetimeUs,
    electricSystematicShiftPpm,
    magicMatched: Math.abs(actualMomentumGevC - magicMomentumGevC) < 0.08,
  };
}

export interface JetClusteringResult {
  reconstructedJetPtGev: number;
  truePartonPtGev: number;
  pileupContaminationGev: number;
  jetMassGev: number;
  nSubjettinessTau21: number;
  topologyTag: 'RESOLVED QCD DI-JET' | 'BOOSTED W/Z FAT JET' | 'PILEUP-CONTAMINATED CONE';
}

/**
 * Evaluates Anti-kT calorimeter jet energy reconstruction, area pi*R^2 pileup noise,
 * and boosted W/Z two-prong jet substructure vs cone radius R.
 */
export function calculateCalorimeterJets(
  truePartonPtGev: number,
  radiusR: number,
  ecalFraction: number,
  puVertices: number
): JetClusteringResult {
  const safePt = Math.max(30, Math.min(1200, truePartonPtGev));
  const safeR = Math.max(0.2, Math.min(1.2, radiusR));
  const safeEcal = Math.max(0.1, Math.min(0.95, ecalFraction));
  const safePu = Math.max(0, Math.min(200, puVertices));

  const area = Math.PI * safeR * safeR;
  const pileupContaminationGev = area * (safePu * 0.42); // ~0.42 GeV/rad^2 per vertex rho density
  const outOfConeLossPct = Math.max(0.01, Math.exp(-safeR / 0.25) * 0.24);
  const reconstructedJetPtGev =
    safePt * (1 - outOfConeLossPct) + pileupContaminationGev * (1 - safeEcal * 0.15);

  // Typical two-prong W opening angle DeltaR ~ 2 * 80.4 / pT
  const wOpeningR = 160.8 / safePt;
  const capturesBothProngs = safeR >= wOpeningR * 0.95 && safePt > 220;
  const jetMassGev = capturesBothProngs ? 80.4 + safeR * 6.5 : 14 + safeR * 22;
  const nSubjettinessTau21 = capturesBothProngs ? 0.24 : 0.68;

  let topologyTag: JetClusteringResult['topologyTag'] = 'RESOLVED QCD DI-JET';
  if (pileupContaminationGev > safePt * 0.35) topologyTag = 'PILEUP-CONTAMINATED CONE';
  else if (capturesBothProngs) topologyTag = 'BOOSTED W/Z FAT JET';

  return {
    reconstructedJetPtGev,
    truePartonPtGev: safePt,
    pileupContaminationGev,
    jetMassGev,
    nSubjettinessTau21,
    topologyTag,
  };
}

export type CollisionEraId = 'run3-13.6' | 'hl-lhc-14' | 'oo-ion';
export type EventChannelId = 'h-zz-4l' | 'h-gammagamma' | 'ttbar' | 'qgp-jet';

export interface ReconstructedTrackNode {
  id: number;
  particleType: 'muon' | 'electron' | 'photon' | 'hadron';
  phiRad: number;
  eta: number;
  ptGev: number;
  curvatureSign: 1 | -1 | 0;
  colorHex: string;
}

export interface LhcCollisionEventSnapshot {
  runNumber: number;
  eventNumber: number;
  sqrtSTev: number;
  pileupMu: number;
  invariantMassGev: number;
  missingEtGev: number;
  tracks: ReconstructedTrackNode[];
  higgsCandidate: boolean;
}

/**
 * Generates deterministic Run 3 / HL-LHC / Oxygen-Ion reconstructed collision tracks
 * and invariant-mass peak realizations for the interactive Event Display Player.
 */
export function generateLhcRunCollisionEvent(
  era: CollisionEraId,
  channel: EventChannelId,
  seed: number
): LhcCollisionEventSnapshot {
  const s = Math.abs(Math.floor(seed)) + 1;
  const rand = (offset: number) => {
    const x = Math.sin(s * 12.9898 + offset * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  const sqrtSTev = era === 'oo-ion' ? 5.36 : era === 'hl-lhc-14' ? 14.0 : 13.6;
  const pileupMu = era === 'hl-lhc-14' ? 140 + Math.round(rand(1) * 40) : era === 'oo-ion' ? 1 : 58 + Math.round(rand(1) * 14);
  const runNumber = era === 'hl-lhc-14' ? 512044 : era === 'oo-ion' ? 498112 : 475218;
  const eventNumber = 10482000 + s * 137;

  const tracks: ReconstructedTrackNode[] = [];
  let invariantMassGev = 91.2;
  let missingEtGev = 6 + rand(2) * 14;
  let higgsCandidate = false;

  if (channel === 'h-zz-4l') {
    const isHiggsPeak = rand(3) > 0.35;
    invariantMassGev = isHiggsPeak ? 125.1 + (rand(4) - 0.5) * 2.8 : 88 + rand(5) * 65;
    higgsCandidate = Math.abs(invariantMassGev - 125.25) < 4.0;
    for (let i = 0; i < 4; i++) {
      tracks.push({
        id: i,
        particleType: i < 2 ? 'muon' : 'electron',
        phiRad: (i * Math.PI * 0.48 + rand(10 + i) * 0.4) % (Math.PI * 2),
        eta: (rand(20 + i) - 0.5) * 2.2,
        ptGev: 18 + rand(30 + i) * 44,
        curvatureSign: i % 2 === 0 ? 1 : -1,
        colorHex: i < 2 ? '#FF0055' : '#00E5FF',
      });
    }
  } else if (channel === 'h-gammagamma') {
    const isHiggsPeak = rand(3) > 0.3;
    invariantMassGev = isHiggsPeak ? 125.3 + (rand(4) - 0.5) * 2.2 : 105 + rand(5) * 45;
    higgsCandidate = Math.abs(invariantMassGev - 125.25) < 3.5;
    const phi0 = rand(6) * Math.PI * 2;
    tracks.push(
      { id: 0, particleType: 'photon', phiRad: phi0, eta: 0.4, ptGev: 64, curvatureSign: 0, colorHex: '#00FF66' },
      { id: 1, particleType: 'photon', phiRad: (phi0 + Math.PI - 0.2) % (Math.PI * 2), eta: -0.35, ptGev: 61, curvatureSign: 0, colorHex: '#00FF66' }
    );
  } else if (channel === 'ttbar') {
    invariantMassGev = 172.7 + (rand(4) - 0.5) * 18;
    missingEtGev = 45 + rand(7) * 75;
    for (let i = 0; i < 6; i++) {
      tracks.push({
        id: i,
        particleType: i === 0 ? 'muon' : 'hadron',
        phiRad: (i * 1.04 + rand(40 + i) * 0.3) % (Math.PI * 2),
        eta: (rand(50 + i) - 0.5) * 2.4,
        ptGev: 25 + rand(60 + i) * 65,
        curvatureSign: i % 2 === 0 ? 1 : -1,
        colorHex: i === 0 ? '#FF0055' : '#FBBF24',
      });
    }
  } else {
    // O-O / Pb-Pb Quenched QGP Dijet (leading vs subleading pt asymmetry)
    invariantMassGev = 140 + rand(4) * 120;
    const leadPhi = rand(8) * Math.PI * 2;
    for (let i = 0; i < 12; i++) {
      const side = i < 8 ? leadPhi : leadPhi + Math.PI;
      tracks.push({
        id: i,
        particleType: 'hadron',
        phiRad: side + (rand(70 + i) - 0.5) * 0.45,
        eta: (rand(80 + i) - 0.5) * 1.8,
        ptGev: i < 8 ? 14 + rand(90 + i) * 26 : 3 + rand(90 + i) * 7,
        curvatureSign: i % 2 === 0 ? 1 : -1,
        colorHex: i < 8 ? '#00E5FF' : '#C084FC',
      });
    }
  }

  // Add soft minimum-bias underlying track spray scaling with pileup
  const softCount = Math.min(18, Math.max(4, Math.round(pileupMu / 8)));
  for (let j = 0; j < softCount; j++) {
    tracks.push({
      id: 100 + j,
      particleType: 'hadron',
      phiRad: rand(200 + j) * Math.PI * 2,
      eta: (rand(300 + j) - 0.5) * 3.0,
      ptGev: 1.2 + rand(400 + j) * 4.5,
      curvatureSign: j % 2 === 0 ? 1 : -1,
      colorHex: 'rgba(148, 163, 184, 0.72)',
    });
  }

  return {
    runNumber,
    eventNumber,
    sqrtSTev,
    pileupMu,
    invariantMassGev,
    missingEtGev,
    tracks,
    higgsCandidate,
  };
}
