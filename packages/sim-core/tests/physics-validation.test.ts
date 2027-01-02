import { describe, it, expect } from 'vitest';
import {
  PROTON_MASS_GEV,
  LHC_BENDING_RADIUS_M,
} from '../src/physics/constants.js';
import {
  calculateFromKineticEnergy,
  calculateFromTotalEnergy,
  colliderCenterOfMassEnergy,
  fixedTargetCenterOfMassEnergy,
  twoBodyInvariantMass,
} from '../src/physics/kinematics.js';
import {
  calculateMagneticRigidity,
  calculateRequiredDipoleField,
} from '../src/physics/rigidity.js';
import {
  simpleSignificance,
  asimovSignificance,
  calculateAMS,
} from '../src/physics/statistics.js';
import {
  validateInteractionConservation,
  calculateEeToMumuCrossSectionNb,
  calculateCyclotronRadiusMeters,
  calculateVacuumMetrics,
} from '../src/physics/feynman.js';
import {
  calculateElectroweakPhase,
  calculatePrimakoffConversion,
  calculateSacredTimelineVacuum,
  calculateSuperconductingMagnetMetrics,
  calculateDisplacedVertexDecay,
  calculateExtraDimensionKaluzaKlein,
  calculateDiracMonopoleMetrics,
  HIGGS_VEV_GEV,
  ELECTROWEAK_TC_GEV,
} from '../src/physics/bsm.js';
import {
  calculateSemiEmpiricalBindingEnergy,
  calculateMassSeparatorDeflection,
  calculateCherenkovCone,
  calculateSpectralXRayAttenuation,
  calculateNeutrinoOscillation,
  calculateLhcFillCycle,
} from '../src/physics/nuclear.js';
import {
  evaluateProtonPdf,
  evaluateLhcPartonLuminosity,
} from '../src/physics/parton.js';
import {
  calculateBlackHolePhysics,
  calculateSolarLimbDeflectionArcsec,
  calculateGravitationalLensing,
  calculateWormholePhysics,
  calculateCosmicExpansion,
  calculateGravitationalWaveMerger,
  calculateNeutronStarPhysics,
  calculateKerrBlackHolePhysics,
  calculateOrbitalAndLagrangePhysics,
  calculateSupernovaPhysics,
  calculateTidalDisruptionPhysics,
  calculateExoplanetTransitPhysics,
  calculateAlcubierreWarpPhysics,
  calculateSpaceWeatherPhysics,
  calculateKesslerCascadePhysics,
  SOLAR_SYSTEM_BODIES,
  SOLAR_SYSTEM_PROBES,
  calculateSolarSystemBodyState,
} from '../src/physics/universe.js';
import {
  ROCKET_ENGINES,
  PAYLOAD_CATALOG,
  ORBIT_TARGETS,
  calculateRocketPropulsion,
  calculateRocketMissionPayload,
  calculateAeroAndJet,
  PROPELLANT_MIXTURES,
  calculateStaticFireTest,
  calculateGravityAssistPhysics,
  REUSABLE_LANDING_VEHICLES,
  calculatePropulsiveLandingPhysics,
  calculateReentryPlasmaPhysics,
  calculateDeepSpacePropulsion,
} from '../src/physics/aerospace.js';
import {
  calculateForwardPhysicsNeutrinos,
  calculateNa62KaonDecay,
  calculateCloudNucleation,
  calculateHMinusInjection,
  calculateCollimatorDumpShock,
  calculateMuonGMinus2,
  calculateCalorimeterJets,
  generateLhcRunCollisionEvent,
} from '../src/physics/cernFrontiers.js';
import {
  calculateDoubleSlitInterference,
  calculateQubitBlochState,
  calculateNuclearReactorFusion,
  calculateLaserCoolingBec,
  calculateIsotopeDecayPet,
  calculateBindingEnergyAndNucleosynthesis,
} from '../src/physics/quantumLabs.js';
import {
  calculateAvengersQuantumTunnel,
  calculateFalconExoWings,
  calculatePymParticles,
  calculateStormbreakerBifrost,
  calculateWakandaVibraniumTech,
  calculateWarMachineArmor,
} from '../src/physics/mcuTech.js';
import {
  calculateCaptainMarvelPhoton,
  calculateCyclopsOptic,
  calculateDocOckFusion,
  calculateHelicarrierLift,
  calculateQuicksilverMach,
  calculateScarletWitchHex,
  calculateSilverSurfer,
  calculateSlingRingPortal,
  calculateSpiderWebSwing,
  calculateWolverineAdamantium,
} from '../src/physics/mcuPack2.js';
import {
  calculateAquamanTrench,
  calculateBatmanCape,
  calculateCyborgBoomTube,
  calculateDrManhattan,
  calculateFlashSpeedForce,
  calculateGreenLantern,
  calculateKryptoniteDecay,
  calculateSupermanSolar,
  calculateWonderWomanLasso,
} from '../src/physics/dcUniverse.js';
import {
  calculateBeamlineBuilder,
  calculateOpticsBench,
  calculateThermoEngine,
  calculateSemiconductorLab,
} from '../src/physics/corePhysics.js';
import {
  getStudioPreset,
  stepStudioSimulation,
  sampleStudioFieldAt,
  executeParameterSweep,
  computeLinearRegression,
  findClosestScaleLandmark,
} from '../src/physics/studioAndSweep.js';
import {
  calculatePorkchopMission,
  calculateArtemisLunarMission,
  calculateOrbitalRendezvous,
  calculateOneillHabitat,
  calculateJwstThermalShield,
  calculateDysonAndClimate,
  calculateWavePacketUncertainty,
  calculateChaosStep,
  calculateSeismicTomography,
  calculateFluidVortexStreet,
  calculateDoublePendulumChaos,
  calculateAirfoilLiftPolar,
} from '../src/physics/spaceMissionsAndWaves.js';
import {
  calculateBetatronFocusing,
  calculateCosmicMuonSurvival,
  calculateCyclotronDynamics,
  evaluateElectricField,
  evaluateRippleAmplitude,
  stepNBodyOrbits,
} from '../src/physics/interactiveToys.js';
import {
  calculatePlanetaryISRU,
  calculatePlanetarySurvival,
} from '../src/physics/planetarySurvival.js';
import {
  calculateAcidBaseTitration,
  calculateFlameAndBeerLambert,
  calculateGalvanicCell,
  calculateGasLawPiston,
  calculateLeChatelierEquilibrium,
  calculateMolecularStructure,
  calculateOrganicMoleculeProperties,
  calculatePhaseDiagramAndColligative,
  calculateReactionKinetics,
} from '../src/physics/chemistry.js';
import {
  calculateAntimatterYield,
  calculateDysonSwarm,
  calculateInterstellarMission,
  calculateKugelblitzCore,
  calculateMassDriver,
  calculateMatrioshkaBrain,
  calculateRotatingHabitat,
  calculateSpaceElevatorTether,
  HABITAT_PRESETS,
} from '../src/physics/futureHabitats.js';
import {
  calculateBl4sBeamline,
  calculateDesyLuxeQed,
  calculateFermilabDune,
  calculateSesameSynchrotron,
  calculateWlcgGrid,
} from '../src/physics/cernPartners.js';
import {
  calculateAbiogenesis,
  calculateBaryogenesis,
  calculateDarkCosmos,
  calculateHierarchyVacuum,
  calculateInfoParadox,
  calculateNavierStokesCascade,
  calculateQcdMassGap,
  calculateQuantumGravityProbe,
  calculateQuantumMeasurement,
  calculateRiemannPrimes,
  calculateRoomTempSupercondFusion,
  calculateStrongCpAxion,
} from '../src/physics/unsolvedFrontiers.js';
import {
  calculateCharmRadTest,
  calculateCryoQuantumStack,
  calculateCustomDetectorDesign,
  calculateCutFlowSignificance,
  calculateFlashRadiotherapy,
  calculateGravitationalWaveDet,
  calculateTofPetMri,
  evaluateLhcFaultDrill,
} from '../src/physics/appliedAndQuantumTech.js';
import { SeededRNG } from '../src/rng/prng.js';

describe('Physics Validation Suite', () => {
  describe('Relativistic Kinematics', () => {
    it('accurately computes beta, gamma, and momentum from kinetic energy for a 7 TeV proton', () => {
      // 7 TeV proton: kinetic energy ~ 6999.06 GeV or total energy 7000 GeV
      const state = calculateFromTotalEnergy(7000, PROTON_MASS_GEV);

      // gamma = 7000 / 0.938272... ≈ 7460.5
      expect(state.gamma).toBeCloseTo(7000 / PROTON_MASS_GEV, 2);

      // beta should be extremely close to 1: beta = sqrt(1 - 1/gamma^2)
      expect(state.beta).toBeGreaterThan(0.9999999);
      expect(state.beta).toBeLessThan(1.0);

      // E^2 = p^2 + m^2 => p = sqrt(E^2 - m^2)
      const pExpected = Math.sqrt(7000 * 7000 - PROTON_MASS_GEV * PROTON_MASS_GEV);
      expect(state.momentumGevC).toBeCloseTo(pExpected, 4);
    });

    it('correctly satisfies E^2 = p^2 + m^2 for various energies', () => {
      const testEnergiesGev = [1.0, 10.0, 450.0, 6800.0, 7000.0];
      for (const e of testEnergiesGev) {
        const state = calculateFromTotalEnergy(e, PROTON_MASS_GEV);
        const reconstructedE = Math.sqrt(
          state.momentumGevC * state.momentumGevC + PROTON_MASS_GEV * PROTON_MASS_GEV
        );
        expect(reconstructedE).toBeCloseTo(e, 5);
      }
    });

    it('validates symmetric collider vs fixed-target sqrt(s)', () => {
      // Symmetric collider at 450 GeV per beam (LHC injection energy) -> sqrt(s) = 900 GeV
      expect(colliderCenterOfMassEnergy(450)).toBe(900);

      // Fixed target: 450 GeV proton onto stationary proton target (m = 0.938 GeV)
      // sqrt(s) = sqrt(m^2 + m^2 + 2 * E * m)
      const sqrtSFixed = fixedTargetCenterOfMassEnergy(450, PROTON_MASS_GEV, PROTON_MASS_GEV);
      // sqrt(2*0.93827^2 + 2*450*0.93827) ≈ sqrt(1.76 + 844.44) ≈ 29.088 GeV
      expect(sqrtSFixed).toBeCloseTo(29.09, 1);
    });
  });

  describe('Magnetic Rigidity & LHC Dipole Field Sanity', () => {
    it('calculates magnetic rigidity B*rho for 7 TeV proton (~23,350 T*m)', () => {
      const p = 7000; // GeV/c
      const bRho = calculateMagneticRigidity(p, 1);
      // B*rho = 7000 / 0.299792458 = 23,349.46 T*m
      expect(bRho).toBeCloseTo(23349.5, 0);
    });

    it('validates LHC dipole field ≈ 8.3 T for nominal bending radius ≈ 2804 m', () => {
      const p = 7000; // GeV/c
      const b = calculateRequiredDipoleField(p, LHC_BENDING_RADIUS_M, 1);
      // B = 23349.46 / 2803.95 = 8.327 T
      expect(b).toBeCloseTo(8.33, 1);
      expect(b).toBeGreaterThan(8.2);
      expect(b).toBeLessThan(8.5);
    });
  });

  describe('Invariant Mass Resonance Reconstruction', () => {
    it('reconstructs a 125 GeV Higgs resonance from two-body diphoton decay', () => {
      // In center of mass of 125 GeV resonance at rest, two back-to-back 62.5 GeV photons
      // pt1 = 62.5, eta1 = 0, phi1 = 0
      // pt2 = 62.5, eta2 = 0, phi2 = pi
      const mass = twoBodyInvariantMass(62.5, 0, 0, 62.5, 0, Math.PI);
      expect(mass).toBeCloseTo(125.0, 4);

      // Photons with pseudorapidity separation:
      // Say pt1 = 50, pt2 = 50, deltaEta = 1.0, deltaPhi = 2.4
      const generalMass = twoBodyInvariantMass(50, 0.5, 0.0, 50, -0.5, 2.4);
      expect(generalMass).toBeGreaterThan(0);
    });

    it('demonstrates mean peak reconstruction within tolerance using seeded RNG', () => {
      const rng = new SeededRNG(1337);
      const trueMass = 125.0;
      const sigma = 1.5; // detector resolution 1.5 GeV
      const reconstructedMasses: number[] = [];

      for (let i = 0; i < 200; i++) {
        const m = rng.gaussian(trueMass, sigma);
        reconstructedMasses.push(m);
      }

      const mean = reconstructedMasses.reduce((a, b) => a + b, 0) / reconstructedMasses.length;
      expect(mean).toBeCloseTo(125.0, 0);
    });
  });

  describe('Poisson Statistical Significance', () => {
    it('verifies naive significance s/sqrt(b)', () => {
      const s = 50;
      const b = 100;
      expect(simpleSignificance(s, b)).toBeCloseTo(5.0, 4);
    });

    it('verifies Asimov significance matches closed-form formula', () => {
      const s = 50;
      const b = 100;
      // Z_A = sqrt(2 * ((150)*ln(1 + 50/100) - 50))
      // 150 * ln(1.5) - 50 = 150 * 0.405465 - 50 = 60.81977 - 50 = 10.81977
      // 2 * 10.81977 = 21.6395
      // sqrt(21.6395) ≈ 4.6518
      const zA = asimovSignificance(s, b);
      expect(zA).toBeCloseTo(4.652, 2);
    });

    it('calculates AMS with regularization for LHC-TriggerMind', () => {
      const s = 100;
      const b = 1000;
      const ams = calculateAMS(s, b, 10.0);
      expect(ams).toBeGreaterThan(0);
      expect(ams).toBeLessThan(simpleSignificance(s, b));
    });
  });

  describe('Seeded PRNG Reproducibility', () => {
    it('produces identical deterministic sequences for the same seed', () => {
      const rng1 = new SeededRNG(42);
      const rng2 = new SeededRNG(42);

      for (let i = 0; i < 20; i++) {
        expect(rng1.nextFloat()).toBe(rng2.nextFloat());
      }
    });

    it('produces different sequences for different seeds', () => {
      const rng1 = new SeededRNG(42);
      const rng2 = new SeededRNG(999);

      const seq1 = Array.from({ length: 5 }, () => rng1.nextFloat());
      const seq2 = Array.from({ length: 5 }, () => rng2.nextFloat());
      expect(seq1).not.toEqual(seq2);
    });
  });

  describe('Feynman Conservation, QED Cross Sections & Engineering Physics', () => {
    it('validates allowed QED muon pair production e+ e- -> mu+ mu- above threshold', () => {
      const res = validateInteractionConservation(['e+', 'e-'], ['mu+', 'mu-'], 10.0);
      expect(res.valid).toBe(true);
      expect(res.quantumValid).toBe(true);
      expect(res.kinematicallyAllowed).toBe(true);
      expect(res.violations).toHaveLength(0);
    });

    it('rejects forbidden lepton-flavor violation e- -> mu- + gamma and below-threshold kinematics', () => {
      const lfv = validateInteractionConservation(['e-'], ['mu-', 'gamma'], 10.0);
      expect(lfv.valid).toBe(false);
      expect(lfv.quantumValid).toBe(false);
      expect(lfv.deltaLe).toBe(-1);
      expect(lfv.deltaLmu).toBe(1);

      const subThreshold = validateInteractionConservation(['e+', 'e-'], ['mu+', 'mu-'], 0.15);
      expect(subThreshold.quantumValid).toBe(true);
      expect(subThreshold.kinematicallyAllowed).toBe(false);
      expect(subThreshold.valid).toBe(false);
    });

    it('validates Z0 Breit-Wigner peak near 91.19 GeV in e+ e- -> mu+ mu-', () => {
      const offPeak = calculateEeToMumuCrossSectionNb(30.0);
      const onPeak = calculateEeToMumuCrossSectionNb(91.1876);
      expect(onPeak.withZResonanceNb).toBeGreaterThan(offPeak.withZResonanceNb * 10);
    });

    it('computes cyclotron curvature radius R = p / (0.2998 * |q| * B)', () => {
      // 0.3 GeV/c unit-charge particle in 1.0 T magnetic field -> R ≈ 1.0 m
      const radius = calculateCyclotronRadiusMeters(0.299792458, 1.0, 1);
      expect(radius).toBeCloseTo(1.0, 4);
      expect(calculateCyclotronRadiusMeters(1.0, 0.0, 1)).toBe(Infinity);
    });

    it('validates LHC ultra-high vacuum beam lifetime (> 100 h at 1e-10 mbar and 1.9 K)', () => {
      const nominal = calculateVacuumMetrics(1e-10, 1.9);
      expect(nominal.beamLifetimeHours).toBeGreaterThan(100);
      const degraded = calculateVacuumMetrics(1e-6, 1.9);
      expect(degraded.beamLifetimeHours).toBeLessThan(0.1);
    });
  });

  describe('Electroweak Symmetry Breaking & CAST Axion Primakoff Physics', () => {
    it('restores symmetry and sets W/Z/top masses to zero above T_c = 159.5 GeV', () => {
      const hotUniverse = calculateElectroweakPhase(ELECTROWEAK_TC_GEV + 40);
      expect(hotUniverse.brokenSymmetry).toBe(false);
      expect(hotUniverse.vevGev).toBe(0);
      expect(hotUniverse.massesGev.wBoson).toBe(0);
      expect(hotUniverse.massesGev.topQuark).toBe(0);

      const presentVacuum = calculateElectroweakPhase(0);
      expect(presentVacuum.brokenSymmetry).toBe(true);
      expect(presentVacuum.vevGev).toBeCloseTo(HIGGS_VEV_GEV, 2);
      expect(presentVacuum.massesGev.wBoson).toBeCloseTo(80.377, 2);
      expect(presentVacuum.massesGev.photon).toBe(0);
    });

    it('peaks Primakoff conversion coherence when plasma photon mass matches axion mass', () => {
      const resonant = calculatePrimakoffConversion({
        axionMassEv: 0.4,
        photonPlasmaMassEv: 0.4,
        axionEnergyKev: 4.2,
        magneticFieldT: 9.0,
        lengthMeters: 9.26,
        couplingG10: 0.66,
      });
      const detuned = calculatePrimakoffConversion({
        axionMassEv: 0.4,
        photonPlasmaMassEv: 0.0,
        axionEnergyKev: 4.2,
        magneticFieldT: 9.0,
        lengthMeters: 9.26,
        couplingG10: 0.66,
      });
      expect(resonant.coherenceFactor).toBeCloseTo(1.0, 4);
      expect(resonant.probability).toBeGreaterThan(detuned.probability * 10);
    });
  });

  describe('ISOLDE Nuclear Physics, LHCb Cherenkov & Medipix Spectral K-Edges', () => {
    it('computes ~8.7 MeV/nucleon peak binding for Fe-56 and detects doubly-magic Sn-132', () => {
      const fe56 = calculateSemiEmpiricalBindingEnergy(26, 30);
      expect(fe56.bindingPerNucleonMev).toBeGreaterThan(8.5);
      expect(fe56.bindingPerNucleonMev).toBeLessThan(9.0);
      expect(fe56.stabilityRegime).toBe('STABLE_VALLEY');

      const sn132 = calculateSemiEmpiricalBindingEnergy(50, 82);
      expect(sn132.isProtonMagic).toBe(true);
      expect(sn132.isNeutronMagic).toBe(true);
      expect(sn132.isDoublyMagic).toBe(true);
    });

    it('separates ISOLDE ion isobars strictly by mass-to-charge ratio', () => {
      const sn132 = calculateMassSeparatorDeflection(132, 1, 50, 0.2414, 1.5, 4.0);
      const cs137 = calculateMassSeparatorDeflection(137, 1, 50, 0.2414, 1.5, 4.0);
      expect(cs137.cyclotronRadiusMeters).toBeGreaterThan(sn132.cyclotronRadiusMeters);
      expect(Math.abs(sn132.focalOffsetMm - cs137.focalOffsetMm)).toBeGreaterThan(30);
    });

    it('enforces Cherenkov velocity threshold beta > 1/n in LHCb RICH-1', () => {
      // Kaon mass ~0.4937 GeV/c^2, C4F10 n = 1.0014 -> threshold momentum ~9.3 GeV/c
      const slowKaon = calculateCherenkovCone(5.0, 0.4937, 1.0014);
      const fastPion = calculateCherenkovCone(5.0, 0.1396, 1.0014);
      expect(slowKaon.emitsCherenkov).toBe(false);
      expect(fastPion.emitsCherenkov).toBe(true);
      expect(fastPion.thetaCherenkovDeg).toBeGreaterThan(2.0);
    });

    it('models Iodine (33.17 keV) and Gold (80.72 keV) K-edge attenuation jumps for Medipix3', () => {
      const belowI = calculateSpectralXRayAttenuation(32.0, 'iodine_contrast');
      const aboveI = calculateSpectralXRayAttenuation(34.0, 'iodine_contrast');
      expect(belowI.kEdgeActive).toBe(false);
      expect(aboveI.kEdgeActive).toBe(true);
      expect(aboveI.muCmInverse).toBeGreaterThan(belowI.muCmInverse * 2.5);

      const belowAu = calculateSpectralXRayAttenuation(79.0, 'gold_marker');
      const aboveAu = calculateSpectralXRayAttenuation(82.0, 'gold_marker');
      expect(belowAu.kEdgeActive).toBe(false);
      expect(aboveAu.kEdgeActive).toBe(true);
      expect(aboveAu.muCmInverse).toBeGreaterThan(belowAu.muCmInverse * 2.0);
    });

    it('conserves 3-flavor neutrino probability and peaks nu_mu -> nu_tau oscillation at first L/E maximum', () => {
      const zeroDist = calculateNeutrinoOscillation(0.01, 5.0);
      expect(zeroDist.probNuMuSurvival).toBeGreaterThan(0.99);
      const sum0 = zeroDist.probNuMuSurvival + zeroDist.probNuMuToNuTau + zeroDist.probNuMuToNuE;
      expect(sum0).toBeCloseTo(1.0, 5);

      // Peak oscillation at firstMaxBaselineKm (e.g. L ≈ 505 km for E = 1 GeV -> CNGS-scale ~732 km at ~1.5 GeV)
      const peak = calculateNeutrinoOscillation(zeroDist.firstMaxBaselineKm, 5.0);
      expect(peak.probNuMuToNuTau).toBeGreaterThan(0.9);
      const sumPeak = peak.probNuMuSurvival + peak.probNuMuToNuTau + peak.probNuMuToNuE;
      expect(sumPeak).toBeCloseTo(1.0, 5);
    });

    it('computes ~350-380 MJ nominal LHC stored beam energy and stable luminosity leveling burn-off', () => {
      const stable = calculateLhcFillCycle(4.0, 2748, 1.2e0, 6800, 2.2, 2.0, 12.0);
      expect(stable.phase).toBe('STABLE_BEAMS');
      expect(stable.storedEnergyBeamMJ).toBeGreaterThan(340);
      expect(stable.storedEnergyBeamMJ).toBeLessThan(390);
      expect(stable.instantaneousLumiE34).toBeLessThanOrEqual(2.0);
      expect(stable.integratedLumiPbInv).toBeGreaterThan(150);
    });

    it('classifies CERN PDG Higgs/Top masses into METASTABLE vs STABLE vs REDLINE electroweak vacuum regimes', () => {
      const cernUniverse = calculateSacredTimelineVacuum(125.25, 172.69, 0.1179);
      expect(cernUniverse.regime).toBe('METASTABLE');
      expect(cernUniverse.instabilityScaleLog10Gev).toBeGreaterThan(9.5);
      expect(cernUniverse.instabilityScaleLog10Gev).toBeLessThan(12.5);
      expect(cernUniverse.runningCouplingSamples.length).toBeGreaterThan(10);

      const lockedStable = calculateSacredTimelineVacuum(133.0, 171.0, 0.1195);
      expect(lockedStable.regime).toBe('STABLE');
      expect(lockedStable.stabilityMarginGev).toBeGreaterThan(0);

      const redlineCollapse = calculateSacredTimelineVacuum(108.0, 178.0, 0.115);
      expect(redlineCollapse.regime).toBe('REDLINE');
      expect(redlineCollapse.branchRiskFraction).toBeGreaterThan(0.7);
    });

    it('computes superconducting magnet energy density, relativistic LLP decay length, ADD scale & Dirac g_D^2 boost', () => {
      const nb3sn = calculateSuperconductingMagnetMetrics(12.0, 28, 1.9, 'Nb3Sn');
      expect(nb3sn.energyDensityMjM3).toBeCloseTo(57.295, 1);
      expect(nb3sn.quenched).toBe(false);

      const overLimit = calculateSuperconductingMagnetMetrics(15.0, 28, 4.2, 'NbTi');
      expect(overLimit.quenched).toBe(true);

      const llp = calculateDisplacedVertexDecay(5000, 10, 100); // ~1.5m proper -> ~15m boosted
      expect(llp.boostedDecayLengthM).toBeGreaterThan(10);
      expect(llp.probInsideTracker + llp.probInsideCalorimeter + llp.probInsideMuonSpec).toBeLessThanOrEqual(1.0);

      const addN2 = calculateExtraDimensionKaluzaKlein(2, 500);
      expect(addN2.effectivePlanckTev).toBeGreaterThan(0.5);
      expect(addN2.effectivePlanckTev).toBeLessThan(10.0);

      const mono = calculateDiracMonopoleMetrics(1, 3.8, 100);
      expect(mono.effectiveChargeRatio).toBeCloseTo(68.518, 1);
      expect(mono.ionizingLossRatioVsProton).toBeGreaterThan(4500);
    });
  });

  describe('Parton Distribution Functions (Bjorken-x & DGLAP Evolution)', () => {
    it('shows gluon sea dominance at small x and u_v > d_v at large valence x', () => {
      const lowX = evaluateProtonPdf(0.0092, 125); // Higgs ~125 GeV at 13.6 TeV
      expect(lowX.xGluon).toBeGreaterThan(lowX.xUv * 5);
      expect(lowX.gluonFraction).toBeGreaterThan(0.7);

      const highX = evaluateProtonPdf(0.45, 125);
      expect(highX.xUv).toBeGreaterThan(highX.xDv);
      expect(highX.xUv).toBeGreaterThan(highX.xGluon);
    });

    it('exhibits DGLAP scaling violations and identifies gluon-gluon Higgs dominance at 13.6 TeV', () => {
      const lowQ = evaluateProtonPdf(0.005, 5);
      const highQ = evaluateProtonPdf(0.005, 500);
      expect(highQ.xGluon).toBeGreaterThan(lowQ.xGluon);

      const higgsMix = evaluateLhcPartonLuminosity(125.25, 13.6);
      expect(higgsMix.typicalX).toBeCloseTo(125.25 / 13600, 4);
      expect(higgsMix.ggChannelShare).toBeGreaterThan(0.8);
    });
  });

  describe('Universe Laws: General Relativity, Black Holes, Wormholes & Cosmic Expansion', () => {
    it('computes ~2.95 km solar Schwarzschild radius, photon sphere = 1.5 r_s, and horizon time dilation', () => {
      const sunBh = calculateBlackHolePhysics(1.0, 2.0);
      expect(sunBh.schwarzschildRadiusKm).toBeCloseTo(2.953, 2);
      expect(sunBh.photonSphereKm).toBeCloseTo(sunBh.schwarzschildRadiusKm * 1.5, 4);
      expect(sunBh.timeDilationFactor).toBeCloseTo(Math.SQRT1_2, 4); // sqrt(1 - 1/2) = 1/sqrt(2)
      expect(sunBh.hawkingTempK).toBeGreaterThan(1e-8);
      expect(sunBh.hawkingTempK).toBeLessThan(1e-6);
    });

    it('reproduces Eddington 1.75 arcsec solar-limb bending (2x Newtonian) and 2.598 r_s capture shadow', () => {
      const sunDeflection = calculateSolarLimbDeflectionArcsec(1.0, 1.0);
      expect(sunDeflection).toBeCloseTo(1.75, 1);

      const captured = calculateGravitationalLensing(2.2);
      const escaped = calculateGravitationalLensing(3.5);
      expect(captured.capturesPhoton).toBe(true);
      expect(escaped.capturesPhoton).toBe(false);
      expect(escaped.deflectionArcsec).toBeCloseTo(escaped.newtonianArcsec * 2, 4);
    });

    it('enforces Morris-Thorne wormhole exotic stabilization threshold and Friedmann redshift 1+z = 1/a', () => {
      const unstable = calculateWormholePhysics(1.0, 1000, 60);
      const stable = calculateWormholePhysics(1.0, 1000, 100);
      expect(unstable.stableThroat).toBe(false);
      expect(stable.stableThroat).toBe(true);
      expect(stable.exoticEnergyDensityJm3).toBeGreaterThan(1e35);

      const past = calculateCosmicExpansion(0.5);
      expect(past.redshiftZ).toBeCloseTo(1.0, 4);
      expect(past.wavelengthStretchRatio).toBeCloseTo(2.0, 4);
    });

    it('computes LIGO binary chirp mass / quadrupole GW power and TOV neutron-star collapse limit', () => {
      const gw150914 = calculateGravitationalWaveMerger(36, 29, 450);
      expect(gw150914.chirpMassSolar).toBeCloseTo(28.1, 0);
      expect(gw150914.frequencyHz).toBeGreaterThan(20);
      expect(gw150914.gwLuminosityWatts).toBeGreaterThan(1e47);

      const pulsar = calculateNeutronStarPhysics(1.4, 11.0, 300);
      expect(pulsar.collapsesToBlackHole).toBe(false);
      expect(pulsar.escapeFractionC).toBeGreaterThan(0.55);
      expect(pulsar.teaspoonMetricTons).toBeGreaterThan(1e9);

      const overTov = calculateNeutronStarPhysics(2.5, 11.0, 300);
      expect(overTov.collapsesToBlackHole).toBe(true);
    });

    it('validates Tsiolkovsky rocket delta-v, Merlin/CE-20/Raptor nozzle regimes & supersonic Mach cones', () => {
      const merlin = ROCKET_ENGINES.find((e) => e.id === 'merlin-1d')!;
      const ce20 = ROCKET_ENGINES.find((e) => e.id === 'ce-20')!;
      const raptor = ROCKET_ENGINES.find((e) => e.id === 'raptor-3')!;
      expect(ROCKET_ENGINES.length).toBeGreaterThanOrEqual(8);
      expect(raptor.chamberPressureMpa).toBeCloseTo(35.0, 1);

      const merlinSl = calculateRocketPropulsion(merlin, 100, 0, 8.0, 60);
      const merlinVac = calculateRocketPropulsion(merlin, 100, 80, 8.0, 60);
      expect(merlinSl.expansionRegime).toBe('OVEREXPANDED');
      expect(merlinVac.expansionRegime).toBe('UNDEREXPANDED');
      expect(merlinVac.effectiveIspSec).toBeGreaterThan(merlinSl.effectiveIspSec);

      const ce20Leo = calculateRocketPropulsion(ce20, 100, 100, 7.0, 15);
      expect(ce20Leo.deltaVKmS).toBeGreaterThan(7.8);

      const subsonic = calculateAeroAndJet(0.8, 10, 6, 40, 'turbofan');
      const mach2 = calculateAeroAndJet(2.0, 15, 6, 40, 'afterburner');
      expect(subsonic.machConeDeg).toBeNull();
      expect(mach2.machConeDeg).toBeCloseTo(30.0, 1); // arcsin(1/2) = 30 deg
      expect(mach2.stagnationTempK).toBeGreaterThan(subsonic.stagnationTempK);

      // Falcon-9 style 9x Merlin cluster lifting 16.5t Starlink to LEO (9.3 km/s total)
      const leo = ORBIT_TARGETS.find((o) => o.id === 'leo')!;
      const starlink = PAYLOAD_CATALOG.find((p) => p.id === 'starlink-batch')!;
      const f9Mission = calculateRocketMissionPayload(merlin, 9, 505, starlink.massTons, leo);
      expect(f9Mission.canLiftoffPad).toBe(true);
      expect(f9Mission.payloadDelivered).toBe(true);
      expect(f9Mission.payloadFractionPct).toBeLessThan(5.0);
    });

    it('computes Kerr black hole spin ISCO shrinkage, Penrose limit, Hohmann LEO->GEO & static-fire propellant chemistry', () => {
      const schwarz = calculateKerrBlackHolePhysics(10, 0.0);
      const extKerr = calculateKerrBlackHolePhysics(10, 0.998);
      expect(schwarz.progradeIscoRg).toBeCloseTo(6.0, 2);
      expect(extKerr.progradeIscoRg).toBeLessThan(1.35);
      expect(extKerr.outerHorizonKm).toBeLessThan(schwarz.outerHorizonKm);
      expect(extKerr.penroseExtractablePct).toBeLessThanOrEqual(29.0);
      expect(extKerr.penroseExtractablePct).toBeGreaterThan(25.0);

      const orb = calculateOrbitalAndLagrangePhysics(400, 35786);
      expect(orb.orbitalVelocityKmS).toBeCloseTo(7.67, 1);
      expect(orb.hohmannTotalDeltaVKmS).toBeCloseTo(3.89, 1);
      expect(orb.sunEarthL2DistanceMillionKm).toBeCloseTo(1.50, 1);

      const hydrolox = PROPELLANT_MIXTURES.find((m) => m.id === 'lox-lh2')!;
      const optTest = calculateStaticFireTest(hydrolox, hydrolox.optimalOfRatio, 200, 45);
      const richTest = calculateStaticFireTest(hydrolox, hydrolox.minOfRatio, 200, 45);
      const oxTest = calculateStaticFireTest(hydrolox, hydrolox.maxOfRatio, 200, 45);
      expect(optTest.chemistryRegime).toBe('OPTIMAL PEAK C*');
      expect(optTest.ispVacSec).toBeGreaterThan(420);
      expect(optTest.cStarMs).toBeGreaterThan(richTest.cStarMs);
      expect(oxTest.chamberMeltWarning).toBe(true);
    });

    it('validates Gravity Assist Oberth gain, Sutton-Graves re-entry, Hall-Ion/NERVA propulsion & 6 deep-space physics engines', () => {
      // 1. Gravity Assist + Oberth
      const jupNoBurn = calculateGravityAssistPhysics('jupiter', 300000, 8.0, 0);
      const jupOberth = calculateGravityAssistPhysics('jupiter', 300000, 8.0, 1.0);
      expect(jupNoBurn.turningAngleDeg).toBeGreaterThan(60);
      expect(jupOberth.heliocentricGainKmS).toBeGreaterThan(jupNoBurn.heliocentricGainKmS + 2.0);
      expect(jupOberth.oberthMultiplier).toBeGreaterThan(2.0);

      // 2. Sutton-Graves Re-entry Plasma
      const dragon = calculateReentryPlasmaPhysics('leo-dragon', 7.8, 1.8, 2.0, 350);
      const orion = calculateReentryPlasmaPhysics('lunar-orion', 11.2, 6.2, 2.5, 400);
      expect(dragon.radioBlackoutActive).toBe(true);
      expect(dragon.peakDecelerationG).toBeLessThan(8);
      expect(orion.peakHeatFluxWCm2).toBeGreaterThan(dragon.peakHeatFluxWCm2 * 2);

      // 3. Deep Space Propulsion (Ion vs Chemical)
      const ion = calculateDeepSpacePropulsion('hall-ion', 100, 1000, 2000);
      const chem = calculateDeepSpacePropulsion('chemical', 100, 1000, 2000);
      expect(ion.ispSec).toBe(3000);
      expect(ion.deltaVKmS).toBeGreaterThan(chem.deltaVKmS * 6);
      expect(chem.thrustN).toBeGreaterThan(ion.thrustN * 1000);

      // 4. Supernova & Chandrasekhar Core Collapse
      const sunFate = calculateSupernovaPhysics(1.0);
      const snNeutron = calculateSupernovaPhysics(14.0);
      const hyperBh = calculateSupernovaPhysics(32.0);
      expect(sunFate.triggersCoreCollapse).toBe(false);
      expect(sunFate.remnantType).toBe('WHITE DWARF');
      expect(snNeutron.triggersCoreCollapse).toBe(true);
      expect(snNeutron.remnantType).toBe('NEUTRON STAR / PULSAR');
      expect(hyperBh.remnantType).toBe('STELLAR BLACK HOLE');

      // 5. Tidal Spaghettification
      const stellarBhClose = calculateTidalDisruptionPhysics(10, 500, 'astronaut');
      const smbhHorizon = calculateTidalDisruptionPhysics(1e8, 3.0e8, 'astronaut');
      expect(stellarBhClose.spaghettifiesOutsideHorizon).toBe(true);
      expect(stellarBhClose.disruptionActive).toBe(true);
      expect(smbhHorizon.spaghettifiesOutsideHorizon).toBe(false);

      // 6. Exoplanet Transit & Goldilocks Zone
      const earthAnalog = calculateExoplanetTransitPhysics(1.0, 1.0, 365.25, 90.0, 1.0);
      expect(earthAnalog.semiMajorAxisAu).toBeCloseTo(1.0, 2);
      expect(earthAnalog.transitDepthPpm).toBeCloseTo(84, 0);
      expect(earthAnalog.habitabilityZone).toBe('HABITABLE GOLDILOCKS ZONE');

      // 7. Alcubierre Warp Metric
      const warp10 = calculateAlcubierreWarpPhysics(10, 100, 5);
      expect(warp10.proximaCentauriDays).toBeCloseTo(155, 0);
      expect(warp10.localProperTimeRate).toBe(1.0);

      // 8. Space Weather CME Compression
      const quietWind = calculateSpaceWeatherPhysics(400, 5, 2);
      const g5Storm = calculateSpaceWeatherPhysics(2200, 45, -35);
      expect(quietWind.magnetopauseEarthRadii).toBeGreaterThan(9);
      expect(g5Storm.magnetopauseEarthRadii).toBeLessThan(6.6);
      expect(g5Storm.geoSatExposed).toBe(true);

      // 9. Kessler Syndrome Cascade
      const cleanShell = calculateKesslerCascadePhysics(450, 2000, 1, 5);
      const congestedLeo = calculateKesslerCascadePhysics(850, 28000, 8, 120);
      expect(cleanShell.kesslerRunaway).toBe(false);
      expect(congestedLeo.kesslerRunaway).toBe(true);
      expect(congestedLeo.projectedFragmentsYear20).toBeGreaterThan(10000);
    });

    it('solves Kepler & Vis-Viva Solar System orbital states and matches NASA JPL planetary speeds & 2026 probes', () => {
      expect(SOLAR_SYSTEM_BODIES.length).toBe(9);
      expect(SOLAR_SYSTEM_PROBES.length).toBeGreaterThanOrEqual(7);

      const earth = calculateSolarSystemBodyState('earth', 0);
      expect(earth.body.semiMajorAu).toBeCloseTo(1.0, 2);
      expect(earth.instantSpeedKmS).toBeGreaterThan(29.0);
      expect(earth.instantSpeedKmS).toBeLessThan(30.6);
      expect(earth.sunLightMinutes).toBeCloseTo(8.32, 0);
      expect(earth.inHabitableZone).toBe(true);

      const jupiter = calculateSolarSystemBodyState('jupiter', 365.25);
      expect(jupiter.body.moonsCount).toBe(95);
      expect(jupiter.body.majorMoons.length).toBe(4);
      expect(jupiter.hohmannDeltaVFromEarthKmS).toBeGreaterThan(12.0);
      expect(jupiter.inHabitableZone).toBe(false);

      const mars = calculateSolarSystemBodyState('mars', 100);
      expect(mars.hohmannTransferDays).toBeCloseTo(259, -1); // ~259 day Hohmann Mars transfer!

      const v1 = SOLAR_SYSTEM_PROBES.find((p) => p.id === 'voyager-1')!;
      expect(v1.distanceAu).toBeGreaterThan(170);
    });

    it('solves reusable rocket suicide-burn altitude, TVC gimbal, and Starship Mechazilla catch vs late ignition', () => {
      expect(REUSABLE_LANDING_VEHICLES.length).toBe(5);
      const starshipNominal = calculatePropulsiveLandingPhysics('starship-sh', 1200, 145, 78, 8, 28);
      expect(starshipNominal.outcome).toBe('MECHAZILLA CHOPSTICKS CATCH');
      expect(starshipNominal.catchSuccess).toBe(true);
      expect(starshipNominal.touchdownSpeedMs).toBeLessThan(3.0);

      // Too-low ignition fails to arrest speed -> Hard Impact / RUD
      const lateFalcon = calculatePropulsiveLandingPhysics('falcon-9', 350, 220, 90, 5, 14);
      expect(lateFalcon.outcome).toBe('HARD IMPACT / RUD');
      expect(lateFalcon.catchSuccess).toBe(false);
      expect(lateFalcon.touchdownSpeedMs).toBeGreaterThan(20);

      // Nominal Falcon 9 ASDS landing succeeds cleanly
      const goodFalcon = calculatePropulsiveLandingPhysics('falcon-9', 1650, 185, 92, 6, 12);
      expect(goodFalcon.outcome).toBe('PINPOINT PAD TOUCHDOWN');
      expect(goodFalcon.catchSuccess).toBe(true);

      // Starved propellant triggers mid-air fuel exhaustion
      const starved = calculatePropulsiveLandingPhysics('starship-sh', 1400, 145, 80, 5, 2.0);
      expect(starved.outcome).toBe('FUEL EXHAUSTED MID-AIR');
      expect(starved.catchSuccess).toBe(false);
    });
  });

  describe('CERN Frontiers, Quantum/Nuclear & Space/Chaos Modules (24 Roadmap Labs)', () => {
    it('computes FASER/NA62/CLOUD/Linac4/Dump/Muon-g2/Anti-kT/Event-Player metrics cleanly', () => {
      const faser = calculateForwardPhysicsNeutrinos(6.8, 'faser', 120, -4.6);
      expect(faser.muonSuppressionFactor).toBeGreaterThan(2000);
      expect(faser.neutrinoInteractionsPerFbInv).toBeGreaterThan(4);

      const na62 = calculateNa62KaonDecay(75, 130, 99.99, 0.012);
      expect(na62.smBranchingRatioE11).toBeCloseTo(8.4, 1);
      expect(na62.signalToNoise).toBeGreaterThan(2.0);

      const cloudLow = calculateCloudNucleation(0, 400, 200, 260);
      const cloudHigh = calculateCloudNucleation(120, 400, 200, 260);
      expect(cloudHigh.nucleationRateCm3S).toBeGreaterThan(cloudLow.nucleationRateCm3S);

      const hMinus = calculateHMinusInjection(220, 160, 80, true);
      expect(hMinus.strippingEfficiencyPct).toBeGreaterThan(99);
      expect(hMinus.foilSafe).toBe(true);

      const dumpShock = calculateCollimatorDumpShock(362, 1.5, 50, 'graphite');
      expect(dumpShock.structuralIntact).toBe(true);

      const magicMuon = calculateMuonGMinus2(1.45, 29.304, 2.0);
      expect(magicMuon.magicMatched).toBe(true);
      expect(magicMuon.electricSystematicShiftPpm).toBeLessThan(0.5);

      const fatJet = calculateCalorimeterJets(320, 0.8, 0.4, 40);
      expect(fatJet.topologyTag).toBe('BOOSTED W/Z FAT JET');

      const ev = generateLhcRunCollisionEvent('run3-13.6', 'h-zz-4l', 7);
      expect(ev.sqrtSTev).toBe(13.6);
      expect(ev.tracks.length).toBeGreaterThanOrEqual(8);
    });

    it('satisfies complementarity V^2 + D^2 <= 1, qubit unitary purity, Lawson fusion Q, BEC condensation, and PET decay', () => {
      const coherent = calculateDoubleSlitInterference(550, 120, 20, 0, false);
      expect(coherent.fringeVisibility).toBeCloseTo(1.0, 2);
      const whichWay = calculateDoubleSlitInterference(550, 120, 20, 1.0, false);
      expect(whichWay.fringeVisibility).toBeCloseTo(0.0, 2);
      expect(whichWay.complementaritySumSq).toBeLessThanOrEqual(1.0001);

      const hadamard = calculateQubitBlochState(['H'], 100, 100, 0);
      expect(hadamard.probZeroPct).toBeCloseTo(50, 1);
      expect(hadamard.rx).toBeCloseTo(1.0, 3);
      expect(hadamard.isEntangled).toBe(false);

      const bellPair = calculateQubitBlochState(['H', 'CNOT'], 200, 200, 0);
      expect(bellPair.isEntangled).toBe(true);
      expect(bellPair.concurrence).toBeCloseTo(1.0, 2);
      expect(bellPair.purity).toBeCloseTo(0.5, 2);
      expect(bellPair.prob00Pct).toBeCloseTo(50, 1);
      expect(bellPair.prob11Pct).toBeCloseTo(50, 1);

      const iterIgnited = calculateNuclearReactorFusion('fusion', 50, 18, 2.5, 2.8);
      expect(iterIgnited.ignitionAchieved).toBe(true);
      expect(iterIgnited.fusionGainQ).toBeGreaterThanOrEqual(10);

      const bec = calculateLaserCoolingBec(400, 180, 90, 0.5);
      expect(bec.isCondensed).toBe(true);
      expect(bec.condensateFractionPct).toBeGreaterThan(50);

      const c14 = calculateIsotopeDecayPet('c14', 2, 320);
      expect(c14.remainingPct).toBeCloseTo(25, 1);
      expect(c14.radiocarbonAgeYears).toBe(11460);
    });

    it('models Mars porkchop, Artemis Moon gravity, ISS phasing, O-Neill 1g, JWST 5-layer cooling, Heisenberg & Seismic shadows', () => {
      const optMars = calculatePorkchopMission('mars', 0, 259);
      const badMars = calculatePorkchopMission('mars', 120, 150);
      expect(optMars.departureC3Km2S2).toBeLessThan(badMars.departureC3Km2S2);

      const artemis = calculateArtemisLunarMission(3.12, 65, 8500, 8.0);
      expect(artemis.freeReturnSafe).toBe(true);
      expect(artemis.statusLabel).toBe('LUNAR TOUCHDOWN NOMINAL');

      const artemisLate = calculateArtemisLunarMission(3.12, 45, 2200, 8.0);
      expect(artemisLate.statusLabel).toBe('HARD CRATER IMPACT');

      const issCatchup = calculateOrbitalRendezvous(420, 24, 30);
      expect(issCatchup.catchupDegPerOrbit).toBeGreaterThan(0);

      const oneill = calculateOneillHabitat(1000, 0.95);
      expect(oneill.centripetalG).toBeCloseTo(1.01, 1);
      expect(oneill.comfortVerdict).toBe('1.0g EARTH-LIKE COMFORT');

      const jwst = calculateJwstThermalShield(5, 5, 85);
      expect(jwst.mirrorTempK).toBeLessThan(48);
      expect(jwst.miriCryoTempK).toBeLessThan(7.5);
      expect(jwst.cryoOptimal).toBe(true);

      const dyson = calculateDysonAndClimate(1.0, 'earth', 0.3, 1.0);
      expect(dyson.kardashevIndex).toBeGreaterThan(1.7);
      expect(dyson.planetSurfaceK).toBeGreaterThan(280);

      const wp = calculateWavePacketUncertainty(9, 0.35, 'gaussian');
      expect(wp.uncertaintyProductHbarOver2).toBeGreaterThanOrEqual(0.99);

      const chaos = calculateChaosStep(28, -5, 10);
      expect(chaos.chaoticOnset).toBe(true);
      expect(chaos.lorenzTrajectory.length).toBeGreaterThan(200);

      const sShadow = calculateSeismicTomography('S', 125);
      expect(sShadow.inShadowZone).toBe(true);

      const karman = calculateFluidVortexStreet(4.0, 0.15, 1.0);
      expect(karman.wakeRegime).toBe('VON KARMAN VORTEX STREET');
      expect(karman.sheddingFreqHz).toBeGreaterThan(1);
    });

    it('integrates twin double pendulum chaos divergence and NACA airfoil stall lift polar', () => {
      const dblPend = calculateDoublePendulumChaos(130, 1.5, -1);
      expect(dblPend.frames.length).toBe(360);
      expect(dblPend.chaosActive).toBe(true);
      expect(dblPend.peakTipSeparationM).toBeGreaterThan(0.15);

      const cruiseWing = calculateAirfoilLiftPolar(6, 4, 45);
      const stalledWing = calculateAirfoilLiftPolar(24, 4, 45);
      expect(cruiseWing.liftToDragRatio).toBeGreaterThan(15);
      expect(stalledWing.flowRegime).toBe('DEEP AERODYNAMIC STALL');
      expect(stalledWing.dragCoeffCd).toBeGreaterThan(cruiseWing.dragCoeffCd * 2);
    });

    it('solves cyclotron resonance, N-body orbital step, 2D ripple tank, Coulomb E-field, muon time dilation & betatron focusing', () => {
      const cycLock = calculateCyclotronDynamics('proton', 1.5, 80, 22.87, 65);
      expect(cycLock.resonanceLocked).toBe(true);
      expect(cycLock.extractionEnergyMev).toBeGreaterThan(35);

      const cycDetuned = calculateCyclotronDynamics('proton', 1.5, 80, 40.0, 65);
      expect(cycDetuned.resonanceLocked).toBe(false);
      expect(cycDetuned.extractionEnergyMev).toBeLessThan(cycLock.extractionEnergyMev);

      const orb = stepNBodyOrbits(
        [{ id: 'sun', x: 300, y: 170, mass: 1.0, radius: 18, color: '#FFE600', label: 'Star' }],
        [{ id: 1, x: 300, y: 70, vx: 120, vy: 0, trail: [], escaped: false, crashed: false }],
        1.0,
        0.02
      );
      expect(orb[0].y).toBeGreaterThan(70);

      const amp = evaluateRippleAmplitude(150, 120, 0.5, [{ x: 100, y: 120, phaseOffset: 0 }], 3.0, 90, 1.0);
      expect(Math.abs(amp)).toBeLessThanOrEqual(1.5);

      const eField = evaluateElectricField([{ id: 1, x: 100, y: 100, qSign: 1 }], 150, 100, 1.0);
      expect(eField.ex).toBeGreaterThan(0);

      const muonSlow = calculateCosmicMuonSurvival(0.25, 15, 2.2);
      const muonFast = calculateCosmicMuonSurvival(12.0, 15, 2.2);
      expect(muonFast.relativisticSurvivalPct).toBeGreaterThan(muonSlow.relativisticSurvivalPct * 50);
      expect(muonFast.relativisticSurvivalPct).toBeGreaterThan(muonFast.classicalSurvivalPct * 1e6);

      const focused = calculateBetatronFocusing(1.2, 0.0, 2.0, 22);
      const blowup = calculateBetatronFocusing(2.4, 0.0, 2.0, 22);
      expect(focused.stableFocusing).toBe(true);
      expect(focused.transmissionPct).toBeGreaterThan(80);
      expect(blowup.stableFocusing).toBe(false);
    });

    it('computes planetary & vacuum human survival durations (Earth habitable, Armstrong limit, Venus crush, Titan cryo & Europa rad belt)', () => {
      const earthOpen = calculatePlanetarySurvival({
        environment: 'earth-sea',
        suit: 'none',
        tempOffsetC: 0,
        pressureScale: 1,
        metabolicWatts: 180,
        o2ReserveHoursNominal: 8.5,
        solarStormMultiplier: 1,
      });
      expect(earthOpen.limitingFactor).toBe('HABITABLE');
      expect(earthOpen.unprotectedSeconds).toBeGreaterThan(100_000 * 3600);

      const marsRaw = calculatePlanetarySurvival({
        environment: 'mars',
        suit: 'none',
        tempOffsetC: 0,
        pressureScale: 1,
        metabolicWatts: 180,
        o2ReserveHoursNominal: 8.5,
        solarStormMultiplier: 1,
      });
      expect(marsRaw.armstrongExceeded).toBe(true);
      expect(marsRaw.unprotectedSeconds).toBeCloseTo(90, 1);

      const marsSuit = calculatePlanetarySurvival({
        environment: 'mars',
        suit: 'nasa-eva',
        tempOffsetC: 0,
        pressureScale: 1,
        metabolicWatts: 180,
        o2ReserveHoursNominal: 8.5,
        solarStormMultiplier: 1,
      });
      expect(marsSuit.suitedHours).toBeGreaterThan(7);

      const venusEva = calculatePlanetarySurvival({
        environment: 'venus-surface',
        suit: 'nasa-eva',
        tempOffsetC: 0,
        pressureScale: 1,
        metabolicWatts: 180,
        o2ReserveHoursNominal: 8.5,
        solarStormMultiplier: 1,
      });
      expect(venusEva.limitingFactor).toBe('PRESSURE_CRUSH');
      expect(venusEva.suitedHours).toBeLessThan(0.01);

      const venusClouds = calculatePlanetarySurvival({
        environment: 'venus-clouds',
        suit: 'nasa-eva',
        tempOffsetC: 0,
        pressureScale: 1,
        metabolicWatts: 180,
        o2ReserveHoursNominal: 8.5,
        solarStormMultiplier: 1,
      });
      expect(venusClouds.suitedHours).toBeGreaterThan(8);

      const europaSuit = calculatePlanetarySurvival({
        environment: 'europa',
        suit: 'nasa-eva',
        tempOffsetC: 0,
        pressureScale: 1,
        metabolicWatts: 180,
        o2ReserveHoursNominal: 12,
        solarStormMultiplier: 1,
      });
      expect(europaSuit.limitingFactor).toBe('RADIATION_DOSE');
      expect(europaSuit.comparisonAllWorlds.length).toBe(10);
    });

    it('solves stoichiometric off-world H2O, O2, H2 & CH4 ISRU chemical reactors (Mars Sabatier, MOXIE, Venus acid, Titan)', () => {
      const earthClean = calculatePlanetaryISRU({
        site: 'earth-dac',
        reactorPowerKw: 100,
        feedstockKgPerHr: 10,
        efficiencyPct: 75,
        crewSize: 6,
        waterReserveFraction: 0,
      });
      // Exact H2O mass ratio O2:H2 = 16.0 / 2.016 ≈ 7.937
      expect(earthClean.oxygenKgPerDay / earthClean.hydrogenKgPerDay).toBeCloseTo(16.0 / 2.016, 2);

      const marsSab = calculatePlanetaryISRU({
        site: 'mars-sabatier',
        reactorPowerKw: 80,
        feedstockKgPerHr: 12,
        efficiencyPct: 72,
        crewSize: 6,
        waterReserveFraction: 0.25,
      });
      expect(marsSab.waterLitersPerDay).toBeGreaterThan(20);
      expect(marsSab.oxygenKgPerDay).toBeGreaterThan(100);
      expect(marsSab.hydrogenKgPerDay).toBeGreaterThan(2);
      expect(marsSab.methaneKgPerDay).toBeGreaterThan(15);

      const marsMoxie = calculatePlanetaryISRU({
        site: 'mars-moxie',
        reactorPowerKw: 60,
        feedstockKgPerHr: 10,
        efficiencyPct: 80,
        crewSize: 4,
        waterReserveFraction: 0.25,
      });
      expect(marsMoxie.waterLitersPerDay).toBe(0);
      expect(marsMoxie.hydrogenKgPerDay).toBe(0);
      // 10 kg/hr * 24 = 240 kg/d CO2 -> * 32 / 88.02 ≈ 87.25 kg O2/d
      expect(marsMoxie.oxygenKgPerDay).toBeCloseTo(240 * (32.0 / 88.02), 1);

      const venusAcid = calculatePlanetaryISRU({
        site: 'venus-clouds',
        reactorPowerKw: 80,
        feedstockKgPerHr: 10,
        efficiencyPct: 70,
        crewSize: 4,
        waterReserveFraction: 0.5,
      });
      expect(venusAcid.waterLitersPerDay).toBeGreaterThan(10);
      expect(venusAcid.oxygenKgPerDay).toBeGreaterThan(30);
    });

    it('solves exact acid-base titration pH, Arrhenius catalysis speedup, 3D VSEPR geometry, Van der Waals gas laws & Nernst battery voltage', () => {
      const hclEq = calculateAcidBaseTitration({
        analyte: 'hcl',
        indicator: 'bromothymol',
        acidVolumeMl: 25,
        acidMolarity: 0.15,
        baseMolarity: 0.15,
        baseAddedMl: 25,
      });
      expect(hclEq.ph).toBeCloseTo(7.0, 2);

      const aceticHalf = calculateAcidBaseTitration({
        analyte: 'acetic',
        indicator: 'phenolphthalein',
        acidVolumeMl: 25,
        acidMolarity: 0.15,
        baseMolarity: 0.15,
        baseAddedMl: 12.5,
      });
      expect(aceticHalf.ph).toBeCloseTo(4.76, 1);
      expect(aceticHalf.regime).toBe('BUFFER_ZONE');

      const slowKin = calculateReactionKinetics({
        preset: 'peroxide-o2',
        temperatureK: 300,
        activationEnergyKjMol: 80,
        catalystReductionPct: 0,
        reactantMolarity: 1.0,
      });
      const catHotKin = calculateReactionKinetics({
        preset: 'peroxide-o2',
        temperatureK: 500,
        activationEnergyKjMol: 80,
        catalystReductionPct: 50,
        reactantMolarity: 1.0,
      });
      expect(catHotKin.effectiveEaKjMol).toBeCloseTo(40, 2);
      expect(catHotKin.reactionRateMolLs).toBeGreaterThan(slowKin.reactionRateMolLs * 100);

      const water = calculateMolecularStructure({
        preset: 'h2o',
        bondingDomains: 2,
        lonePairs: 2,
        centerElectronegativity: 3.44,
        outerElectronegativity: 2.2,
      });
      expect(water.molecularShape).toBe('Bent');
      expect(water.idealBondAngleDeg).toBeCloseTo(104.5, 1);
      expect(water.isPolarMolecule).toBe(true);

      const co2 = calculateMolecularStructure({
        preset: 'co2',
        bondingDomains: 2,
        lonePairs: 0,
        centerElectronegativity: 2.55,
        outerElectronegativity: 3.44,
      });
      expect(co2.molecularShape).toBe('Linear');
      expect(co2.isPolarMolecule).toBe(false);

      const realCo2 = calculateGasLawPiston({
        gas: 'co2',
        volumeLiters: 0.6,
        temperatureK: 300,
        molesN: 1.5,
      });
      expect(realCo2.realPressureAtm).toBeLessThan(realCo2.idealPressureAtm);
      expect(realCo2.compressibilityZ).toBeLessThan(1.0);

      const daniell = calculateGalvanicCell({
        leftCell: 'zn',
        rightCell: 'cu',
        leftIonMolarity: 1.0,
        rightIonMolarity: 1.0,
        temperatureK: 298,
        loadOhms: 10,
      });
      expect(daniell.e0CellVolts).toBeCloseTo(1.1, 2);
      expect(daniell.nernstCellVolts).toBeCloseTo(1.1, 2);
      expect(daniell.spontaneous).toBe(true);
      expect(daniell.deltaGKjPerMol).toBeLessThan(-200);
    });

    it('solves Le Chatelier equilibrium, Supercritical/Colligative Phase Diagrams, Flame Beer-Lambert Spectroscopy & Organic Functional Groups', () => {
      const no2Cool = calculateLeChatelierEquilibrium({
        system: 'no2-dimer',
        temperatureK: 270,
        pressureAtm: 50,
        reactantInjectionRatio: 1,
        productInjectionRatio: 1,
      });
      const no2Hot = calculateLeChatelierEquilibrium({
        system: 'no2-dimer',
        temperatureK: 500,
        pressureAtm: 1,
        reactantInjectionRatio: 1,
        productInjectionRatio: 1,
      });
      expect(no2Hot.equilibriumYieldPct).toBeGreaterThan(no2Cool.equilibriumYieldPct);

      const supercritH2O = calculatePhaseDiagramAndColligative({
        substance: 'h2o',
        temperatureK: 680,
        pressureBar: 260,
        soluteMolalityM: 0,
        vantHoffI: 1,
      });
      expect(supercritH2O.phase).toBe('SUPERCRITICAL FLUID');

      const saltWater = calculatePhaseDiagramAndColligative({
        substance: 'h2o',
        temperatureK: 300,
        pressureBar: 1.0,
        soluteMolalityM: 3.0,
        vantHoffI: 2,
      });
      expect(saltWater.deltaTfC).toBeCloseTo(11.16, 1);
      expect(saltWater.freezingPointC).toBeLessThan(-10);

      const flameNa = calculateFlameAndBeerLambert({
        metal: 'na',
        concentrationM: 1.0,
        pathLengthCm: 1.0,
        molarAbsorptivity: 1.0,
        probeWavelengthNm: 535,
      });
      expect(flameNa.dominantWavelengthNm).toBeCloseTo(589, 1);
      expect(flameNa.transmittancePct).toBeCloseTo(10.0, 0);

      const ethanol = calculateOrganicMoleculeProperties({
        family: 'alcohol',
        chainCarbons: 2,
        ringSubstituent: 'none',
      });
      expect(ethanol.molarMassGmol).toBeCloseTo(46.069, 1);
      expect(ethanol.waterSolubility).toBe('Miscible / Highly Soluble');

      const phenol = calculateOrganicMoleculeProperties({
        family: 'aromatic',
        chainCarbons: 6,
        ringSubstituent: 'oh',
      });
      expect(phenol.molarMassGmol).toBeCloseTo(94.11, 1);
    });
  });

  describe('Future Space Habitats, Megastructures & Interstellar Propulsion', () => {
    it('computes ~1g artificial gravity and structural metrics for O’Neill Cylinder & Kalpana One spin stability', () => {
      const oneill = calculateRotatingHabitat(HABITAT_PRESETS.oneill);
      expect(oneill.centripetalG).toBeGreaterThan(0.95);
      expect(oneill.centripetalG).toBeLessThan(1.03);
      expect(oneill.usableAreaKm2).toBeGreaterThan(380);
      expect(oneill.vestibularComfort).toBe('OPTIMAL (EARTH-LIKE)');

      const kalpana = calculateRotatingHabitat(HABITAT_PRESETS.kalpana);
      expect(kalpana.centripetalG).toBeGreaterThan(0.95);
      expect(kalpana.centripetalG).toBeLessThan(1.05);
      expect(kalpana.passivelySpinStable).toBe(true);
      expect(kalpana.spinStabilityRatio).toBeGreaterThan(1.0);

      const bishop = calculateRotatingHabitat(HABITAT_PRESETS['bishop-ring']);
      expect(bishop.centripetalG).toBeGreaterThan(0.95);
      expect(bishop.openAirRetained).toBe(true);
    });

    it('separates impossible steel vs feasible CNT space elevator tether taper ratios', () => {
      const steelTether = calculateSpaceElevatorTether({
        materialId: 'steel',
        safetyFactor: 1.5,
        payloadTons: 20,
        climberSpeedMs: 100,
      });
      expect(steelTether.feasible).toBe(false);
      expect(steelTether.log10TaperRatio).toBeGreaterThan(10);

      const cntTether = calculateSpaceElevatorTether({
        materialId: 'cnt',
        safetyFactor: 1.5,
        payloadTons: 20,
        climberSpeedMs: 100,
      });
      expect(cntTether.feasible).toBe(true);
      expect(cntTether.taperRatio).toBeLessThan(10);
      expect(cntTether.transitHoursToGeo).toBeCloseTo(99.4, 0);
    });

    it('scales mass driver length as v²/2a and flags crew vs bulk cargo G-limits', () => {
      const humanRail = calculateMassDriver({
        exitVelocityKmS: 8.0,
        accelG: 3.0,
        payloadKg: 1000,
        launchRatePerHr: 4,
        efficiencyPct: 75,
      });
      expect(humanRail.crewSafety).toBe('HUMAN-RATED (≤ 3 g)');
      expect(humanRail.trackLengthKm).toBeCloseTo(1087.7, 0);

      const bulkRail = calculateMassDriver({
        exitVelocityKmS: 2.4,
        accelG: 50,
        payloadKg: 500,
        launchRatePerHr: 60,
        efficiencyPct: 80,
      });
      expect(bulkRail.crewSafety).toBe('BULK PROPELLANT (> 20 g)');
      expect(bulkRail.trackLengthKm).toBeLessThan(10);
    });

    it('evaluates Kardashev index & statite radiation hover condition for Dyson swarms', () => {
      const dyson = calculateDysonSwarm({
        coveragePct: 100,
        orbitAu: 1.0,
        mirrorArealGM2: 1.2,
        wasteHeatEffPct: 40,
      });
      expect(dyson.kardashevIndex).toBeCloseTo(2.02, 1);
      expect(dyson.canHoverAsStatite).toBe(true);
      expect(dyson.statiteBeta).toBeGreaterThan(1.0);
    });

    it('uses special-relativistic rocket equation to cap interstellar speed below c with Lorentz dilation', () => {
      const am = calculateInterstellarMission({
        driveId: 'antimatter-pion',
        targetId: 'alpha-centauri',
        massRatio: 100,
        laserPowerGw: 100,
        payloadTons: 10,
      });
      expect(am.cruiseBetaC).toBeGreaterThan(0.4);
      expect(am.cruiseBetaC).toBeLessThan(1.0);
      expect(am.shipProperTimeYears).toBeLessThan(am.earthTimeYears);
      expect(am.lorentzGamma).toBeGreaterThan(1.1);
    });

    it('computes exact E = 2mc² yield for 1 g antimatter + 1 g matter and CERN production timescale', () => {
      const am = calculateAntimatterYield({ antimatterGrams: 1.0, species: 'proton-antiproton' });
      expect(am.totalMassAnnihilatedG).toBeCloseTo(2.0, 5);
      expect(am.yieldKtTnt).toBeCloseTo(42.96, 1);
      expect(am.cernYearsToProduce).toBeGreaterThan(1e7);
      expect(am.promptGammaFraction).toBeLessThan(1.0);

      const ee = calculateAntimatterYield({ antimatterGrams: 0.001, species: 'electron-positron' });
      expect(ee.promptGammaFraction).toBe(1.0);
      expect(ee.yieldKtTnt).toBeCloseTo(0.04296, 4);
    });

    it('computes cascaded Carnot efficiency & Landauer compute bounds for a Matrioshka Brain', () => {
      const mb = calculateMatrioshkaBrain({
        shellCount: 4,
        innerTempK: 2000,
        outerTempK: 10,
        starLuminositySolar: 1.0,
      });
      expect(mb.shells.length).toBe(4);
      expect(mb.totalCarnotEff).toBeCloseTo(1 - 10 / 2000, 3);
      expect(mb.totalLog10OpsPerSec).toBeGreaterThan(45);
    });

    it('scales Kugelblitz Hawking radiation luminosity as M^-2 and lifetime as M^3', () => {
      const light = calculateKugelblitzCore(8); // 10^8 kg -> ~3.5e16 W
      const heavy = calculateKugelblitzCore(10); // 10^10 kg -> 10000x dimmer
      expect(light.luminosityW / heavy.luminosityW).toBeCloseTo(10000, 0);
      expect(heavy.evaporationYears / light.evaporationYears).toBeCloseTo(1e6, 0);
      expect(light.regime).toBe('EXTREME (PW+)');
    });
  });

  describe('CERN Partner Organizations & Global Competitions', () => {
    it('computes Highland scattering, Cherenkov threshold & dipole bend for BL4S T9 beams', () => {
      const slowProton = calculateBl4sBeamline({
        momentumGevC: 6.0,
        species: 'proton',
        targetMaterial: 'copper',
        targetThicknessMm: 10,
        dipoleFieldT: 1.2,
        detectorRig: 'silicon-scint',
      });
      const fastPion = calculateBl4sBeamline({
        momentumGevC: 6.0,
        species: 'pion',
        targetMaterial: 'copper',
        targetThicknessMm: 10,
        dipoleFieldT: 1.2,
        detectorRig: 'cherenkov-mwpc',
      });
      expect(slowProton.cherenkovEmitsN2).toBe(false);
      expect(fastPion.cherenkovEmitsN2).toBe(true);
      expect(fastPion.dipoleDeflectionCmAtDet).toBeCloseTo(35.97, 0);
    });

    it('computes hard X-ray undulator wavelength & critical energy for SESAME 2.5 GeV ring', () => {
      const sesame = calculateSesameSynchrotron({
        beamEnergyGev: 2.5,
        beamCurrentMa: 300,
        undulatorK: 1.2,
        undulatorPeriodMm: 22,
      });
      expect(sesame.criticalPhotonKev).toBeCloseTo(6.05, 1);
      expect(sesame.undulatorE1Kev).toBeCloseTo(1.57, 1);
      expect(sesame.radiatedPowerKw).toBeGreaterThan(150);
    });

    it('reaches non-perturbative strong-field QED onset on DESY LUXE at high laser intensity', () => {
      const low = calculateDesyLuxeQed({ electronEnergyGev: 14, laserPowerTw: 20, spotWaistUm: 5 });
      const high = calculateDesyLuxeQed({ electronEnergyGev: 17.5, laserPowerTw: 350, spotWaistUm: 2 });
      expect(high.chiElectron).toBeGreaterThan(low.chiElectron * 5);
      expect(high.pairYieldPerBunch).toBeGreaterThan(low.pairYieldPerBunch);
    });

    it('models CP violation asymmetry & ProtoDUNE electron drift time for Fermilab DUNE', () => {
      const maxCp = calculateFermilabDune({ deltaCpDeg: -90, beamPowerMw: 1.2, driftFieldVcm: 500, antiMode: false });
      const zeroCp = calculateFermilabDune({ deltaCpDeg: 0, beamPowerMw: 1.2, driftFieldVcm: 500, antiMode: false });
      expect(Math.abs(maxCp.cpAsymmetryPct)).toBeGreaterThan(Math.abs(zeroCp.cpAsymmetryPct));
      expect(maxCp.maxDriftMs).toBeCloseTo(2.15, 0);
    });

    it('scales WLCG global storage & network saturation with HL-LHC pileup and HLT rate', () => {
      const nominal = calculateWlcgGrid({ pileupMu: 60, hltRateKhz: 2.0, linkBandwidthGbps: 400, cacheHitPct: 80 });
      const hl = calculateWlcgGrid({ pileupMu: 200, hltRateKhz: 7.5, linkBandwidthGbps: 400, cacheHitPct: 80 });
      expect(hl.annualStoragePb).toBeGreaterThan(nominal.annualStoragePb * 5);
      expect(hl.networkSaturationPct).toBeGreaterThan(nominal.networkSaturationPct);
    });
  });

  describe('Unsolved Science Problems & Future Breakthroughs', () => {
    it('crosses Planck micro-BH formation threshold near 1.22e19 GeV in 4D Quantum Gravity', () => {
      const lhc = calculateQuantumGravityProbe({ probeEnergyLog10Gev: 4, extraDimsN: 0, unifiedBreakthrough: false });
      const planck = calculateQuantumGravityProbe({ probeEnergyLog10Gev: 19.2, extraDimsN: 0, unifiedBreakthrough: false });
      expect(lhc.microBhCreated).toBe(false);
      expect(planck.microBhCreated).toBe(true);
    });

    it('reproduces flat outer galaxy rotation curves with DM halo vs Keplerian dropoff without DM', () => {
      const noDm = calculateDarkCosmos({ visibleMass1e10Solar: 6, haloStrength: 0, darkEnergyW: -1.0 });
      const withDm = calculateDarkCosmos({ visibleMass1e10Solar: 6, haloStrength: 1.4, darkEnergyW: -1.0 });
      expect(withDm.outerTotalKmS).toBeGreaterThan(noDm.outerVisibleKmS * 1.4);
      expect(withDm.flatnessRatio).toBeGreaterThan(0.8);
    });

    it('separates pure SM baryogenesis deficit from BSM CP-boosted observed baryon-to-photon ratio', () => {
      const sm = calculateBaryogenesis({ cpBoostLog10: 0, ewptStrength: 0.3 });
      const bsm = calculateBaryogenesis({ cpBoostLog10: 9.7, ewptStrength: 1.0 });
      expect(sm.status).toBe('ANNIHILATED (RADIATION ONLY)');
      expect(bsm.status).toBe('OBSERVED UNIVERSE MATCH!');
    });

    it('contrasts monotonic Hawking entropy rise vs unitary Page Curve returning to zero', () => {
      const hawk = calculateInfoParadox({ evapFrac: 0.99, unitaryPageCurve: false });
      const page = calculateInfoParadox({ evapFrac: 0.99, unitaryPageCurve: true });
      expect(hawk.activeRadiationEntropy).toBeGreaterThan(0.95);
      expect(page.activeRadiationEntropy).toBeLessThan(0.05);
      expect(page.informationRecoveredPct).toBeGreaterThan(95);
    });

    it('triggers QCD flux-tube string breaking near >1.25 fm and deconfinement at T >= 155 MeV', () => {
      const stretched = calculateQcdMassGap({ quarkSeparationFm: 1.45, temperatureMev: 50 });
      const qgp = calculateQcdMassGap({ quarkSeparationFm: 1.45, temperatureMev: 175 });
      expect(stretched.stringBroken).toBe(true);
      expect(qgp.qgpDeconfined).toBe(true);
    });

    it('models B^4 fusion power boost and full cryo elimination for room-temperature superconductors', () => {
      const iter = calculateRoomTempSupercondFusion({ criticalTempK: 9.2, magnetFieldT: 5.3, plasmaTempKev: 16 });
      const rt = calculateRoomTempSupercondFusion({ criticalTempK: 295, magnetFieldT: 16.0, plasmaTempKev: 16 });
      expect(rt.ambientBreakthrough).toBe(true);
      expect(rt.cryoPowerSavedMw).toBeGreaterThan(40);
      expect(rt.fusionPowerBoostVsIter).toBeGreaterThan(70);
      expect(iter.cryoPowerSavedMw).toBe(0);
    });

    it('solves Strong CP nEDM constraint & maps Peccei-Quinn f_a to μeV axion haloscope frequency', () => {
      const naive = calculateStrongCpAxion({ thetaQcdLog10: -2, pqScaleLog10Gev: 12, magneticFieldT: 8 });
      const relaxed = calculateStrongCpAxion({ thetaQcdLog10: -11, pqScaleLog10Gev: 12, magneticFieldT: 14 });
      expect(naive.edmWithinLimit).toBe(false);
      expect(relaxed.edmWithinLimit).toBe(true);
      expect(relaxed.axionMassUev).toBeCloseTo(5.7, 1);
      expect(relaxed.scanSensitivityBoost).toBeGreaterThan(naive.scanSensitivityBoost);
    });

    it('captures coherent fringes at UHV vs environmental decoherence & GRW macroscopic collapse', () => {
      const uhv = calculateQuantumMeasurement({ envCouplingLog10: -2, slitSeparationNm: 80, massLog10Amu: 2, objectiveCollapseEnabled: false });
      const grw = calculateQuantumMeasurement({ envCouplingLog10: -2, slitSeparationNm: 80, massLog10Amu: 12, objectiveCollapseEnabled: true });
      expect(uhv.fringeVisibility).toBeGreaterThan(0.95);
      expect(grw.fringeVisibility).toBeLessThan(0.1);
      expect(grw.regime).toBe('GRW OBJECTIVE COLLAPSE');
    });

    it('evaluates electroweak Higgs vacuum metastability vs TeV SUSY stabilization', () => {
      const sm = calculateHierarchyVacuum({ topMassGev: 172.69, higgsMassGev: 125.25, susyScaleTev: 50 });
      const susy = calculateHierarchyVacuum({ topMassGev: 172.69, higgsMassGev: 125.25, susyScaleTev: 2.0 });
      expect(sm.vacuumVerdict).toBe('METASTABLE (LONGER THAN UNIVERSE AGE)');
      expect(susy.vacuumVerdict).toBe('ABSOLUTE STABILITY');
      expect(susy.fineTuningDigits).toBeLessThan(sm.fineTuningDigits);
    });

    it('models Riemann zeta prime error oscillations on Re(s)=1/2 vs off-line blowup', () => {
      const rh = calculateRiemannPrimes({ maxX: 600, numZeros: 15, offLinePerturb: 0 });
      const broken = calculateRiemannPrimes({ maxX: 600, numZeros: 15, offLinePerturb: 0.35 });
      expect(rh.status).toBe('RH HOLDS: O(√x log x) ERROR BOUND');
      expect(broken.status).toBe('COUNTEREXAMPLE: WILD PRIME ERROR BLOWUP!');
      expect(broken.maxObservedDeviation).toBeGreaterThan(rh.maxObservedDeviation * 3);
    });

    it('computes Kolmogorov -5/3 turbulence cutoff and inviscid blowup enstrophy risk', () => {
      const smooth = calculateNavierStokesCascade({ reynoldsLog10: 4.5, vortexStretchingBoost: 1.0, viscosityRegularized: true });
      const blowup = calculateNavierStokesCascade({ reynoldsLog10: 6.5, vortexStretchingBoost: 2.4, viscosityRegularized: false });
      expect(smooth.status).toBe('SMOOTH VISCOUS CASCADE (-5/3)');
      expect(blowup.status).toBe('FINITE-TIME BLOWUP SINGULARITY RISK!');
      expect(blowup.peakEnstrophyGrowth).toBeGreaterThan(smooth.peakEnstrophyGrowth * 10);
    });

    it('enforces Eigen error threshold and shows catalyst rescue for long prebiotic RNA genomes', () => {
      const catastrophe = calculateAbiogenesis({ genomeLengthBases: 140, copyFidelityPct: 97.0, catalystBoost: 1.0 });
      const viable = calculateAbiogenesis({ genomeLengthBases: 140, copyFidelityPct: 99.2, catalystBoost: 8.0 });
      expect(catastrophe.selfReplicationViable).toBe(false);
      expect(catastrophe.status).toBe('ERROR CATASTROPHE (SEQUENCE MELTS)');
      expect(viable.selfReplicationViable).toBe(true);
      expect(viable.status).toBe('STABLE DARWINIAN PROTOCELLS!');
    });
  });

  describe('Applied CERN Spin-Offs, Cut-Flow, Detector Designer & Cryo-Quantum', () => {
    it('computes realistic Higgs cut-flow significance and BDT improvement', () => {
      const loose = calculateCutFlowSignificance({ ptCutGev: 6, maxAbsEta: 2.5, isoMaxRel: 0.45, massHalfWindowGev: 14 });
      const optimal = calculateCutFlowSignificance({ ptCutGev: 22, maxAbsEta: 2.4, isoMaxRel: 0.12, massHalfWindowGev: 3.0 });
      expect(optimal.asimovZ0).toBeGreaterThan(loose.asimovZ0);
      expect(optimal.bdtAsimovZ0).toBeGreaterThan(optimal.asimovZ0);
    });

    it('models custom layered detector X0, lambda_I containment, and B-field momentum resolution', () => {
      const lowB = calculateCustomDetectorDesign({ tracker: 'gaseous-tpc', ecal: 'lar-accordion', hcal: 'steel-tile', solenoidFieldT: 1.0, muonLayers: 2 });
      const cmsClass = calculateCustomDetectorDesign({ tracker: 'all-silicon-hl', ecal: 'pbwo4-crystal', hcal: 'brass-scint', solenoidFieldT: 4.0, muonLayers: 5 });
      expect(cmsClass.momentumResPctAt100Gev).toBeLessThan(lowB.momentumResPctAt100Gev * 0.25);
      expect(cmsClass.emContainmentPct).toBeGreaterThan(99);
      expect(cmsClass.muonIdEfficiencyPct).toBeGreaterThan(lowB.muonIdEfficiencyPct);
    });

    it('evaluates LHC quench emergency recovery vs critical hot-spot risk', () => {
      const dumped = evaluateLhcFaultDrill('quench-s34', 'energy-extraction-dump', 2.0);
      const ignored = evaluateLhcFaultDrill('quench-s34', 'none', 8.0);
      expect(dumped.verdict).toBe('SAFE BEAM DUMP EXECUTED!');
      expect(ignored.verdict).toBe('CRITICAL MAGNET QUENCH RISK!');
    });

    it('captures >40 Gy/s FLASH radiotherapy sparing, 100ps ToF-PET SNR, and CHARM TMR mitigation', () => {
      const conv = calculateFlashRadiotherapy({ doseGy: 20, doseRateGyS: 0.5, tissueDepthMm: 60 });
      const flash = calculateFlashRadiotherapy({ doseGy: 20, doseRateGyS: 80, tissueDepthMm: 60 });
      expect(flash.isFlashRegime).toBe(true);
      expect(flash.healthyComplicationPct).toBeLessThan(conv.healthyComplicationPct);

      const pet = calculateTofPetMri(100, 80);
      expect(pet.spatialLocalizationMm).toBeCloseTo(15.0, 1);
      expect(pet.effectiveSensitivityBoost).toBeGreaterThan(40);

      const noTmr = calculateCharmRadTest(7.0, 2, false);
      const withTmr = calculateCharmRadTest(7.0, 10, true);
      expect(withTmr.tmrFailureRatePerDay).toBeLessThan(noTmr.tmrFailureRatePerDay);
    });

    it('suppresses Surface Code logical error exponentially below 1% threshold and models LIGO vs LISA bands', () => {
      const d3 = calculateCryoQuantumStack({ physicalQubits: 200, gateErrorPct: 0.2, surfaceCodeDistD: 3, coolingPowerMxcUw: 1000 });
      const d9 = calculateCryoQuantumStack({ physicalQubits: 200, gateErrorPct: 0.2, surfaceCodeDistD: 9, coolingPowerMxcUw: 1000 });
      expect(d3.belowThreshold).toBe(true);
      expect(d9.logicalErrorRate).toBeLessThan(d3.logicalErrorRate * 1e-2);

      const gwLigo = calculateGravitationalWaveDet({ observatory: 'ligo', m1Solar: 36, m2Solar: 29, distanceMpc: 410 });
      const gwLisa = calculateGravitationalWaveDet({ observatory: 'lisa', m1Solar: 1e6, m2Solar: 8e5, distanceMpc: 3000 });
      expect(gwLigo.inBand).toBe(true);
      expect(gwLisa.inBand).toBe(true);
      expect(gwLisa.iscoFreqHz).toBeLessThan(0.01);
    });

    it('computes Bethe-Weizsacker iron peak binding energy, steady PWR k_eff, and stellar p-p fusion scaling', () => {
      const he4 = calculateBindingEnergyAndNucleosynthesis(4, 10, 15);
      const fe56 = calculateBindingEnergyAndNucleosynthesis(56, 8, 15);
      const ni62 = calculateBindingEnergyAndNucleosynthesis(62, 8, 15);
      const u235 = calculateBindingEnergyAndNucleosynthesis(235, 8, 25);
      expect(fe56.atomicNumberZ).toBe(26);
      expect(fe56.nuclideLabel).toBe('⁵⁶Fe');
      expect(fe56.bindingMeVPerNucleon).toBeCloseTo(8.79, 2);
      expect(ni62.atomicNumberZ).toBe(28);
      expect(ni62.nuclideLabel).toBe('⁶²Ni');
      expect(ni62.bindingMeVPerNucleon).toBeGreaterThan(fe56.bindingMeVPerNucleon);
      expect(u235.atomicNumberZ).toBe(92);
      expect(u235.nuclideLabel).toBe('²³⁵U');
      expect(fe56.bindingMeVPerNucleon).toBeGreaterThan(he4.bindingMeVPerNucleon);
      expect(fe56.bindingMeVPerNucleon).toBeGreaterThan(u235.bindingMeVPerNucleon);
      expect(fe56.processRegion).toBe('IRON PEAK STABILITY (A ≈ 56–62)');
      expect(u235.reactorState).toBe('CRITICAL STEADY POWER');
      expect(u235.stellarPpRateRel).toBeGreaterThan(fe56.stellarPpRateRel);
    });
  });

  describe('MCU & Avengers Real-Physics Analogues', () => {
    it('scales Pym Particle density as s^-3 when mass is conserved and flags subatomic realm', () => {
      const shrink = calculatePymParticles(-2, true, 78);
      const giant = calculatePymParticles(1.2, false, 78);
      expect(shrink.densityKgM3).toBeGreaterThan(1e8);
      expect(shrink.squareCubeStrengthRatio).toBeCloseTo(100, 1);
      expect(giant.heightMeters).toBeGreaterThan(25);
      expect(calculatePymParticles(-9, true, 78).subatomicQuantumRegime).toBe(true);
    });

    it('opens Stormbreaker Bifrost above throat radius & star-core radiance thresholds', () => {
      const closed = calculateStormbreakerBifrost(2, 4000, 20);
      const open = calculateStormbreakerBifrost(8, 12000, 80);
      expect(closed.bifrostOpen).toBe(false);
      expect(open.bifrostOpen).toBe(true);
      expect(open.machNumber).toBe(8);
    });

    it('computes Falcon EXO-7 aerodynamics, War Machine recoil/heat, Quantum Tunnel Casimir, and Vibranium tech', () => {
      const falcon = calculateFalconExoWings(320, 2, 45, 3.8);
      expect(falcon.bankGLoad).toBeCloseTo(Math.SQRT2, 2);
      expect(falcon.liftToDragRatio).toBeGreaterThan(5);

      const wm = calculateWarMachineArmor(90, 2200, 6, 120);
      expect(wm.recoilForceKn).toBeGreaterThan(5);
      expect(wm.hullTempK).toBeGreaterThan(300);

      const qtLocked = calculateAvengersQuantumTunnel(12, 180, 180);
      expect(qtLocked.casimirPressureKpa).toBeGreaterThan(1);
      expect(qtLocked.temporalLockAchieved).toBe(true);

      const wk = calculateWakandaVibraniumTech(450, 10, 85);
      expect(wk.pulsePowerMw).toBeCloseTo(45, 1);
      expect(wk.effectiveDensityKgM3).toBeLessThan(350);
    });
  });

  describe('Marvel Pack 2 & DC Universe Real-Physics Analogues', () => {
    it('evaluates Spider-Man silk tension, Helicarrier hover power, and all Pack 2 kernels', () => {
      expect(calculateSpiderWebSwing(2.2, 28, 14).stressGpa).toBeGreaterThan(0);
      expect(calculateSlingRingPortal(2.2, 11, 30).stable).toBe(true);
      expect(calculateSilverSurfer(80, 1e6).gamma).toBeGreaterThan(1.5);
      expect(calculateCyclopsOptic(25, 5, 50).beamPowerMw).toBeCloseTo(12.5, 1);
      expect(calculateWolverineAdamantium(120, 40, 90).fractureToughness).toBeGreaterThan(250);
      expect(calculateScarletWitchHex(0.9, 1.4, 0.8).symmetryBroken).toBe(true);
      expect(calculateQuicksilverMach(6).stagnationTempK).toBeGreaterThan(2000);
      expect(calculateCaptainMarvelPhoton(180, 75).cherenkovGlow).toBe(true);
      expect(calculateHelicarrierLift(100, 18).feasibleConventional).toBe(false);
      expect(calculateDocOckFusion(95, 10.5, 1.2).contained).toBe(true);
    });

    it('evaluates Flash relativity, Green Lantern 300 MW/N, Aquaman trench, Dr. Manhattan Cherenkov, and Kryptonite', () => {
      expect(calculateFlashSpeedForce(99.5).gamma).toBeGreaterThan(9);
      expect(calculateSupermanSolar(14000, 1).starTypeLabel).toBe('BLUE GIANT (Supercharged)');
      expect(calculateBatmanCape(90, 24, 72).glideRatioLD).toBeGreaterThan(4);
      expect(calculateGreenLantern(1, 90).requiredLaserMw).toBeCloseTo(299.8, 0);
      expect(calculateCyborgBoomTube(2.5, 10, 80).portalReady).toBe(true);
      expect(calculateAquamanTrench(10900, 10).pressureBar).toBeGreaterThan(1050);
      expect(calculateWonderWomanLasso(2200, 450, 16).waveSpeedMs).toBeGreaterThan(150);
      expect(calculateDrManhattan(88, 1.33, 120).emittingBlueGlow).toBe(true);
      expect(calculateKryptoniteDecay(0, 1, 0).doseMsvHr).toBeCloseTo(420, 0);
    });
  });

  describe('Core Physics Bench (FODO Beamline, Optics, Thermo, Semiconductors)', () => {
    it('evaluates FODO lattice Trace(M) stability and phase advance', () => {
      const fodo = calculateBeamlineBuilder([
        { id: '1', type: 'QF', lengthM: 1.5, strength: 18 },
        { id: '2', type: 'DRIFT', lengthM: 8, strength: 0 },
        { id: '3', type: 'QD', lengthM: 1.5, strength: 18 },
        { id: '4', type: 'DRIFT', lengthM: 8, strength: 0 },
      ]);
      expect(fodo.stable).toBe(true);
      expect(Math.abs(fodo.trace)).toBeLessThan(2);
      expect(fodo.envelopePoints.length).toBe(5);
      expect(fodo.betaMaxM).toBeGreaterThanOrEqual(fodo.betaMinM);
    });

    it('enforces Snell refraction, Malus cos^2 transmission, and Michelson 632.8nm fringe shift', () => {
      const optics = calculateOpticsBench(30, 1.5, 15, 45, 60, 316.4);
      expect(optics.totalInternalReflection).toBe(false);
      expect(optics.refractedDeg).toBeCloseTo(19.47, 1);
      expect(optics.malusTransmissionPct).toBeCloseTo(25, 1);
      expect(optics.michelsonFringeShift).toBeCloseTo(1.0, 2);
      expect(optics.isVirtual).toBe(false);
    });

    it('bounds Otto, Diesel & Stirling heat engine efficiencies below Carnot ceiling', () => {
      const carnot = calculateThermoEngine('carnot', 1000, 300, 10);
      const otto = calculateThermoEngine('otto', 1000, 300, 10);
      const stirling = calculateThermoEngine('stirling', 1000, 300, 10);
      expect(carnot.carnotLimitPct).toBeCloseTo(70, 1);
      expect(otto.actualEfficiencyPct).toBeLessThanOrEqual(carnot.carnotLimitPct);
      expect(stirling.actualEfficiencyPct).toBeCloseTo(63, 1);
      expect(carnot.pvLoop.length).toBeGreaterThan(10);
    });

    it('computes semiconductor LED emission wavelengths and WKB oxide tunneling reduction', () => {
      const si = calculateSemiconductorLab('Si', 5, 2);
      const gan = calculateSemiconductorLab('GaN', 5, 6);
      expect(si.ledWavelengthNm).toBeGreaterThan(1000);
      expect(gan.ledWavelengthNm).toBeLessThan(400);
      expect(gan.tunnelLeakageLog10).toBeLessThan(si.tunnelLeakageLog10);
      expect(gan.regime).toBe('Blue / UV Wide-Gap');
    });
  });

  describe('Multiphysics Studio, Parameter Sweep Engine & Scale Landmarks', () => {
    it('steps Boris Lorentz proton cyclotron orbits cleanly while preserving orbital speed', () => {
      const world = getStudioPreset('lhc-ring');
      const p0 = world.particles.find((p) => p.id === 'p-1')!;
      const initialSpeed = Math.hypot(p0.vx, p0.vy);
      // Sample 4 steps away from RF zone to confirm pure B_z preserves speed within numerical tolerance
      let cur = { ...world, zones: [] };
      for (let i = 0; i < 6; i++) {
        cur = stepStudioSimulation(cur, 0.016, 4);
      }
      const pAfter = cur.particles.find((p) => p.id === 'p-1')!;
      const finalSpeed = Math.hypot(pAfter.vx, pAfter.vy);
      expect(finalSpeed).toBeCloseTo(initialSpeed, 2);
      expect(cur.stepCount).toBe(6);
      expect(pAfter.trail.length).toBeGreaterThan(1);
    });

    it('samples gravitational escape speed and Schwarzschild time dilation near a black hole', () => {
      const world = getStudioPreset('blackhole-slingshot');
      const bh = world.bodies.find((b) => b.kind === 'blackHole')!;
      const nearProbe = sampleStudioFieldAt(bh.x + bh.schwarzschildRadiusPx + 8, bh.y, world.bodies, world.zones, world.config);
      const farProbe = sampleStudioFieldAt(bh.x + 250, bh.y, world.bodies, world.zones, world.config);
      expect(nearProbe.gMag).toBeGreaterThan(farProbe.gMag);
      expect(nearProbe.escapeSpeed).toBeGreaterThan(farProbe.escapeSpeed);
      expect(nearProbe.clockRateTauOverT).toBeLessThan(farProbe.clockRateTauOverT);
    });

    it('executes deterministic parameter sweeps with accurate linear regression & thresholds', () => {
      const lhcSweep = executeParameterSweep('lhc-rigidity', 450, 7000, 1.0, 40);
      expect(lhcSweep.points.length).toBe(40);
      expect(lhcSweep.regression.rSquared).toBeGreaterThan(0.999);
      const endField = lhcSweep.points[lhcSweep.points.length - 1].y1;
      expect(endField).toBeCloseTo(8.33, 1);

      const higgsSweep = executeParameterSweep('higgs-significance', 5, 140, 80, 30);
      expect(higgsSweep.points[higgsSweep.points.length - 1].y1).toBeGreaterThan(5.0);
      expect(computeLinearRegression([{ x: 0, y: 1 }, { x: 2, y: 5 }]).slope).toBeCloseTo(2, 6);
    });

    it('maps logarithmic spatial exponents cleanly to Planck-to-Universe landmarks', () => {
      expect(findClosestScaleLandmark(-15).id).toBe('proton');
      expect(findClosestScaleLandmark(4.4).id).toBe('lhc-ring');
      expect(findClosestScaleLandmark(26.5).id).toBe('observable');
    });
  });
});
