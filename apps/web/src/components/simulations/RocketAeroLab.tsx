'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  ROCKET_ENGINES,
  PAYLOAD_CATALOG,
  ORBIT_TARGETS,
  PROPELLANT_MIXTURES,
  calculateRocketPropulsion,
  calculateRocketMissionPayload,
  calculateAeroAndJet,
  calculateStaticFireTest,
  SLINGSHOT_PLANETS,
  calculateGravityAssistPhysics,
  calculateReentryPlasmaPhysics,
  calculateDeepSpacePropulsion,
  REUSABLE_LANDING_VEHICLES,
  calculatePropulsiveLandingPhysics,
  type JetCycleType,
  type SlingshotPlanetId,
  type ReentryProfileId,
  type DeepPropulsionType,
  type LandingVehicleId,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  drawVectorArrow,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  Rocket,
  Flame,
  Wind,
  Package,
  FlaskConical,
  Play,
  Pause,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  BookOpen,
  Compass,
  Zap,
  Sparkles,
  ArrowDownToLine,
} from 'lucide-react';

export type AeroSubTab =
  | 'rockets'
  | 'landing'
  | 'test-stand'
  | 'slingshot'
  | 'reentry'
  | 'deep-propulsion'
  | 'jets'
  | 'aero';

interface RocketAeroLabProps {
  activeSubTab?: AeroSubTab;
  onSubTabChange?: (tab: AeroSubTab) => void;
  embedded?: boolean;
}

const ELI5_BY_AERO_TAB: Record<
  AeroSubTab,
  { title: string; analogy: string; points: [string, string]; prompt: string }
> = {
  rockets: {
    title: 'ELI5: Rocket Centre & Payload Centre (Why Space Needs Huge Fuel Tanks)',
    analogy:
      'Think of a Diwali sky-rocket or letting go of a blown-up balloon: hot gas shoots DOWN at extreme speed, pushing the rocket UP even in empty space where there is zero air! Look at our Payload Centre: ~85% of a rocket at liftoff is pure liquid fuel & oxygen, just to put a tiny 2–4% satellite or crew capsule into orbit!',
    points: [
      'Mach Shock Diamonds form when Earth’s air pressure squeezes the supersonic exhaust beam into criss-cross light pulses—then vanish in vacuum!',
      'Staging (dropping heavy empty tanks) + Fairing release (shedding nose shells in space) lets light upper stages reach 28,000 km/h orbital speed.',
    ],
    prompt: 'Pick Merlin 1D (9x Falcon 9), Raptor 3, or ISRO CE-20, select a Payload + Orbit target, and press Launch Mission Sequence!',
  },
  landing: {
    title: 'ELI5: How SpaceX Catches Starship With Chopsticks & Lands Boosters Back From Space',
    analogy:
      'Throwing a skyscraper-tall booster back down from space and stopping it at exact 0 km/h on a tiny barge—or catching it mid-air between two metal tower arms ("Mechazilla chopsticks")—requires steering with waffle grid fins, flipping upright with gimbaled engines, and firing a precisely timed Suicide Burn!',
    points: [
      'Falcon 9 Hoverslam: Even 1 Merlin engine throttled down pushes harder than the empty booster weighs, so it CANNOT hover—velocity must reach 0 m/s right at deck contact!',
      'Starship Belly-Flop & Chopsticks Catch: Starship falls sideways like a skydiver on 4 flaps to shed speed in air, flips upright onto 3 Raptor 3s, and settles gently onto Starbase catch pins.',
    ],
    prompt: 'Switch between Starship Super Heavy Catch, Starship Ship Belly-Flop, Falcon 9 ASDS Drone Ship, New Glenn, and Neutron—then tune Ignition Altitude or Crosswind!',
  },
  'test-stand': {
    title: 'ELI5: Rocket Engine Static-Fire Test Stand & Propellant Mixture Chemistry',
    analogy:
      'Bolting a full rocket engine sideways to concrete lets engineers test how different fuel recipes behave before ever leaving Earth! Just like tuning air-fuel on a race-car carburetor: too much fuel leaves black soot, slightly fuel-rich gives peak lighter-gas speed (Isp), and too much oxygen turns the chamber into a cutting torch that melts copper walls!',
    points: [
      'LOX/LH2 (Hydrolox) burns lightest (~450 s Isp), LOX/LCH4 (Methalox) burns clean violet-blue for reuse, and LOX/RP-1 packs high density for massive liftoff thrust!',
      'Deluge water cannons blast thousands of gallons into the trench so roaring 200 dB sound shockwaves don’t tear the concrete test stand apart.',
    ],
    prompt: 'Switch between Hydrolox, Methalox, Kerolox & Solid boosters, then sweep the O/F Mixture Ratio from Fuel-Rich Soot to Oxidizer-Rich Erosion!',
  },
  slingshot: {
    title: 'ELI5: Gravity Assist Slingshot & the Oberth Effect (Free Orbital Speed!)',
    analogy:
      'Imagine throwing a tennis ball straight at the front of a speeding train: it bounces back way faster than you threw it because it stole a tiny fraction of the train’s momentum! Spacecraft whip behind moving Jupiter or Saturn to gain massive speed without burning extra fuel—and firing your thruster right at closest approach (Oberth Effect) multiplies the kick!',
    points: [
      'Jupiter’s huge gravity swings Voyager-class probes by up to 80–120°, slingshotting them out of the Solar System!',
      'Firing engines at maximum diving speed (periapsis) extracts extra kinetic energy because KE = ½mv² grows fastest when v is already huge.',
    ],
    prompt: 'Select Jupiter or Earth, lower Flyby Altitude close to the cloud tops, and crank Periapsis Oberth Burn to see speed multiply!',
  },
  reentry: {
    title: 'ELI5: Atmospheric Re-entry & Blazing Bow-Shock Heat Shield',
    analogy:
      'Diving back into Earth’s air at 28,000–40,000 km/h squeezes the air molecules directly ahead of the capsule so violently that the air turns into 5,000–11,000 K glowing plasma! That superheated plasma barrier briefly blocks all radio signals (blackout) while the curved heat shield sheds blazing char particles until parachutes open.',
    points: [
      'Lunar returns (~11.2 km/s) generate nearly 4× the heating power of Space Station returns (~7.8 km/s) because heat flux scales with v³!',
      'Too shallow = skip back out into space; too steep = lethal 12+ g deceleration crush and heat-shield burn-through!',
    ],
    prompt: 'Switch between Crew Dragon LEO, Orion Lunar Return & Mars Entry, and sweep Entry Angle from gentle skip to steep high-G!',
  },
  'deep-propulsion': {
    title: 'ELI5: Chemical Rockets vs Xenon Ion Plasma, Nuclear Thermal & Solar Sails',
    analogy:
      'Chemical rockets are sprinting drag-racers: giant fireballs for 3 minutes, then coasting empty. A Hall-Effect Xenon Ion engine pushes gently like holding a single sheet of paper—yet running silently for months turns that gentle continuous push into blistering deep-space speed using 8× less fuel!',
    points: [
      'Hall-Effect Xenon Ion thrusters glow electric cyan as magnetic fields accelerate charged xenon atoms up to ~30 km/s exhaust velocity (Isp ~ 3,000 s)!',
      'Solar Sails burn ZERO propellant—mirror-thin foils surf pure sunlight photon pressure all the way across the Solar System.',
    ],
    prompt: 'Toggle between Hall-Effect Ion, Nuclear NERVA, Chemical & Solar Sail and watch Δv vs propellant efficiency transform!',
  },
  jets: {
    title: 'ELI5: Jet Engines (Breathing Free Air vs Carrying Heavy Oxygen)',
    analogy:
      'Unlike rockets that haul heavy oxygen tanks, passenger jets act like giant vacuum-cleaner leaf-blowers: spinning front blades scoop free oxygen right out of the sky, squeeze it tight, burn fuel inside, and blast fast hot air backward!',
    points: [
      'Turbofans spin huge front fans quietly at ~900 km/h (Mach 0.85); Afterburners dump extra fuel behind turbines to break Mach 2!',
      'Past Mach 3, spinning metal fan blades would melt—so Ramjets & Scramjets ditch ALL moving blades and use shock waves alone to squeeze air!',
    ],
    prompt: 'Switch between Turbofan, Afterburner, Ramjet & Scramjet cycles and push Mach from 0.85 up to 6.0!',
  },
  aero: {
    title: 'ELI5: Supersonic Aerodynamics, Lift, Stall & Sonic Booms',
    analogy:
      'Stick your hand flat out of a fast car or train window and tilt it slightly upward: rushing air gets pushed downward, which pushes your hand UP (Lift)! Tilt too steeply (>15°), air tumbles behind your hand (Stall!), and fly faster than sound (Mach 1), air cannot move aside fast enough—stacking into a V-shaped sonic boom cone!',
    points: [
      'Subsonic airplanes create gentle ripples ahead of their nose; above Mach 1.0, pressure waves stack into a sharp yellow Mach shock cone sin μ = 1/M.',
      'Hypersonic speed (>Mach 3) squeezes air molecules so fiercely at the nose that air itself glows like plasma (>1,000 K)!',
    ],
    prompt: 'Push Flight Speed past Mach 1.0 to see the V-shaped shock cone snap back, then raise Wing Angle past 15° to watch Stall eddies!',
  },
};

export const RocketAeroLab: React.FC<RocketAeroLabProps> = ({
  activeSubTab,
  onSubTabChange,
  embedded = false,
}) => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [internalTab, setInternalTab] = useState<AeroSubTab>('rockets');
  const subTab = activeSubTab ?? internalTab;

  // Sync deep-linked sub-tab (?sub=rockets, landing, test-stand, slingshot, reentry, deep-propulsion, jets, aero)
  useEffect(() => {
    if (embedded || typeof window === 'undefined') return;
    const sub = new URLSearchParams(window.location.search).get('sub') as AeroSubTab | null;
    if (
      sub &&
      (sub === 'rockets' ||
        sub === 'landing' ||
        sub === 'test-stand' ||
        sub === 'slingshot' ||
        sub === 'reentry' ||
        sub === 'deep-propulsion' ||
        sub === 'jets' ||
        sub === 'aero')
    ) {
      setInternalTab(sub);
    }
  }, [embedded]);

  const setSubTab = (t: AeroSubTab) => {
    setInternalTab(t);
    onSubTabChange?.(t);
    if (!embedded && typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('sub', t);
      window.history.replaceState(null, '', url.toString());
    }
  };

  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Rocket Centre State
  const [engineId, setEngineId] = useState<string>('merlin-1d');
  const [clusterCount, setClusterCount] = useState<number>(9);
  const [propellantTons, setPropellantTons] = useState<number>(505);
  const [throttlePct, setThrottlePct] = useState<number>(100);
  const [altitudeKm, setAltitudeKm] = useState<number>(12);

  // Payload Centre State
  const [payloadId, setPayloadId] = useState<string>('starlink-batch');
  const [payloadTons, setPayloadTons] = useState<number>(16.5);
  const [orbitId, setOrbitId] = useState<'leo' | 'gto' | 'lunar' | 'mars'>('leo');

  // Jet & Aerodynamics State
  const [jetCycle, setJetCycle] = useState<JetCycleType>('afterburner');
  const [mach, setMach] = useState<number>(1.85);
  const [jetAltKm, setJetAltKm] = useState<number>(12);
  const [aoaDeg, setAoaDeg] = useState<number>(6);
  const [wingAreaM2] = useState<number>(42);

  // Static Fire Test Stand & Propellant Mixture State
  const [mixtureId, setMixtureId] = useState<string>('lox-lch4');
  const [ofRatio, setOfRatio] = useState<number>(3.6);
  const [chamberPressureBar, setChamberPressureBar] = useState<number>(240);
  const [expansionRatio, setExpansionRatio] = useState<number>(38);

  // Gravity Assist & Oberth Slingshot State
  const [slingshotPlanetId, setSlingshotPlanetId] = useState<SlingshotPlanetId>('jupiter');
  const [flybyAltKm, setFlybyAltKm] = useState<number>(180000);
  const [incomingVInfKmS, setIncomingVInfKmS] = useState<number>(8.2);
  const [oberthBurnKmS, setOberthBurnKmS] = useState<number>(0.8);

  // Atmospheric Re-entry & Heat Shield State
  const [reentryProfile, setReentryProfile] = useState<ReentryProfileId>('lunar-orion');
  const [reentryVelKmS, setReentryVelKmS] = useState<number>(11.0);
  const [reentryGammaDeg, setReentryGammaDeg] = useState<number>(4.2);
  const [reentryNoseM, setReentryNoseM] = useState<number>(2.5);

  // Deep Space Propulsion (Ion, NERVA, Solar Sail) State
  const [deepPropType, setDeepPropType] = useState<DeepPropulsionType>('hall-ion');
  const [reactorPowerKw, setReactorPowerKw] = useState<number>(150);
  const [deepPropKg, setDeepPropKg] = useState<number>(1400);
  const [deepDryKg, setDeepDryKg] = useState<number>(1800);

  // Reusable Booster Propulsive Re-Landing & Starship Mechazilla Catch State
  const [landingVehicleId, setLandingVehicleId] = useState<LandingVehicleId>('starship-sh');
  const [landingIgniteAltM, setLandingIgniteAltM] = useState<number>(1200);
  const [landingEntrySpeedMs, setLandingEntrySpeedMs] = useState<number>(145);
  const [landingThrottlePct, setLandingThrottlePct] = useState<number>(78);
  const [landingWindMs, setLandingWindMs] = useState<number>(8);
  const [landingReserveTons, setLandingReserveTons] = useState<number>(28);

  const landing = useMemo(
    () =>
      calculatePropulsiveLandingPhysics(
        landingVehicleId,
        landingIgniteAltM,
        landingEntrySpeedMs,
        landingThrottlePct,
        landingWindMs,
        landingReserveTons
      ),
    [landingVehicleId, landingIgniteAltM, landingEntrySpeedMs, landingThrottlePct, landingWindMs, landingReserveTons]
  );

  const slingshot = useMemo(
    () => calculateGravityAssistPhysics(slingshotPlanetId, flybyAltKm, incomingVInfKmS, oberthBurnKmS),
    [slingshotPlanetId, flybyAltKm, incomingVInfKmS, oberthBurnKmS]
  );

  const reentry = useMemo(
    () => calculateReentryPlasmaPhysics(reentryProfile, reentryVelKmS, reentryGammaDeg, reentryNoseM, 360),
    [reentryProfile, reentryVelKmS, reentryGammaDeg, reentryNoseM]
  );

  const deepProp = useMemo(
    () => calculateDeepSpacePropulsion(deepPropType, reactorPowerKw, deepPropKg, deepDryKg, 18000),
    [deepPropType, reactorPowerKw, deepPropKg, deepDryKg]
  );

  const selectedMixture = useMemo(
    () => PROPELLANT_MIXTURES.find((m) => m.id === mixtureId) ?? PROPELLANT_MIXTURES[0],
    [mixtureId]
  );

  const staticFire = useMemo(
    () => calculateStaticFireTest(selectedMixture, ofRatio, chamberPressureBar, expansionRatio),
    [selectedMixture, ofRatio, chamberPressureBar, expansionRatio]
  );

  const selectedEngine = useMemo(
    () => ROCKET_ENGINES.find((e) => e.id === engineId) ?? ROCKET_ENGINES[0],
    [engineId]
  );
  const selectedPayload = useMemo(
    () => PAYLOAD_CATALOG.find((p) => p.id === payloadId) ?? PAYLOAD_CATALOG[0],
    [payloadId]
  );
  const selectedOrbit = useMemo(
    () => ORBIT_TARGETS.find((o) => o.id === orbitId) ?? ORBIT_TARGETS[0],
    [orbitId]
  );

  const mission = useMemo(
    () => calculateRocketMissionPayload(selectedEngine, clusterCount, propellantTons, payloadTons, selectedOrbit),
    [selectedEngine, clusterCount, propellantTons, payloadTons, selectedOrbit]
  );

  const rocket = useMemo(
    () =>
      calculateRocketPropulsion(
        selectedEngine,
        throttlePct,
        altitudeKm,
        mission.padTotalMassTons / Math.max(2, mission.padTotalMassTons - propellantTons),
        mission.padTotalMassTons
      ),
    [selectedEngine, throttlePct, altitudeKm, mission.padTotalMassTons, propellantTons]
  );

  const aero = useMemo(
    () => calculateAeroAndJet(mach, jetAltKm, aoaDeg, wingAreaM2, jetCycle),
    [mach, jetAltKm, aoaDeg, wingAreaM2, jetCycle]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);
  const launchProgressRef = useRef<number>(0.18); // 0 -> 1 orbital mission sequence
  const landingProgressRef = useRef<number>(0.42); // 0 -> 1 descent/flip/burn/catch sequence

  const triggerLaunchSequence = () => {
    launchProgressRef.current = 0.02;
    setIsPlaying(true);
  };

  const triggerLandingSequence = () => {
    landingProgressRef.current = 0.02;
    setIsPlaying(true);
  };

  // Live Quantitative SVG Plot
  const curveSvg = useMemo(() => {
    const pts: string[] = [];
    if (subTab === 'rockets') {
      // Plot 2-stage Delta-v vs Payload Mass (1t..100t)
      for (let i = 0; i <= 28; i++) {
        const pTons = 1 + (i / 28) * 99;
        const dv = calculateRocketMissionPayload(selectedEngine, clusterCount, propellantTons, pTons, selectedOrbit).twoStageDeltaVKmS;
        const x = 14 + ((pTons - 1) / 99) * 252;
        const y = 84 - Math.min(72, (dv / 18) * 72);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: `2-Stage Δv vs Payload Mass (${clusterCount}× ${selectedEngine.name})`,
        legend: `Req ${selectedOrbit.requiredDeltaVKmS} km/s`,
        path: pts.join(' '),
        dotX: 14 + ((Math.min(100, payloadTons) - 1) / 99) * 252,
        dotY: 84 - Math.min(72, (mission.twoStageDeltaVKmS / 18) * 72),
        threshY: 84 - Math.min(72, (selectedOrbit.requiredDeltaVKmS / 18) * 72),
        threshLabel: `${selectedOrbit.id.toUpperCase()} ${selectedOrbit.requiredDeltaVKmS} km/s`,
        xLabels: ['1 t', '50 t', '100 t'] as [string, string, string],
        yLabels: ['0', '9', '18 km/s'] as [string, string, string],
      };
    }
    if (subTab === 'landing') {
      for (let i = 0; i <= 28; i++) {
        const vSpd = 60 + (i / 28) * 220;
        const hReq = calculatePropulsiveLandingPhysics(
          landingVehicleId,
          landingIgniteAltM,
          vSpd,
          landingThrottlePct,
          landingWindMs,
          landingReserveTons
        ).requiredIgnitionAltM;
        const x = 14 + ((vSpd - 60) / 220) * 252;
        const y = 84 - Math.min(72, (hReq / 3500) * 72);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: `Suicide-Burn Ignition Height vs Terminal Speed (${landing.vehicleSpec.vehicle})`,
        legend: `${Math.round(landingIgniteAltM)} m Ign`,
        path: pts.join(' '),
        dotX: 14 + ((Math.max(60, Math.min(280, landingEntrySpeedMs)) - 60) / 220) * 252,
        dotY: 84 - Math.min(72, (landingIgniteAltM / 3500) * 72),
        threshY: 84 - Math.min(72, (Math.min(3500, landing.requiredIgnitionAltM) / 3500) * 72),
        threshLabel: `Min Ignite ${Math.round(landing.requiredIgnitionAltM)} m`,
        xLabels: ['60 m/s', '170 m/s', '280 m/s'] as [string, string, string],
        yLabels: ['0', '1.75k', '3.5k m'] as [string, string, string],
      };
    }
    if (subTab === 'test-stand') {
      const span = Math.max(0.5, selectedMixture.maxOfRatio - selectedMixture.minOfRatio);
      for (let i = 0; i <= 28; i++) {
        const rOf = selectedMixture.minOfRatio + (i / 28) * span;
        const isp = calculateStaticFireTest(selectedMixture, rOf, chamberPressureBar, expansionRatio).ispVacSec;
        const x = 14 + ((rOf - selectedMixture.minOfRatio) / span) * 252;
        const y = 84 - Math.min(72, (isp / 480) * 72);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      const optIsp = calculateStaticFireTest(selectedMixture, selectedMixture.optimalOfRatio, chamberPressureBar, expansionRatio).ispVacSec;
      return {
        title: `${selectedMixture.name} Vacuum Isp vs O/F Mixture Ratio`,
        legend: `${staticFire.ispVacSec.toFixed(0)} s Isp`,
        path: pts.join(' '),
        dotX: 14 + ((Math.max(selectedMixture.minOfRatio, Math.min(selectedMixture.maxOfRatio, ofRatio)) - selectedMixture.minOfRatio) / span) * 252,
        dotY: 84 - Math.min(72, (staticFire.ispVacSec / 480) * 72),
        threshY: 84 - Math.min(72, (optIsp / 480) * 72),
        threshLabel: `Peak O/F ${selectedMixture.optimalOfRatio.toFixed(2)}`,
        xLabels: [selectedMixture.minOfRatio.toFixed(1), (selectedMixture.minOfRatio + span * 0.5).toFixed(1), `${selectedMixture.maxOfRatio.toFixed(1)} O/F`] as [string, string, string],
        yLabels: ['0', '240', '480 s'] as [string, string, string],
      };
    }
    if (subTab === 'slingshot') {
      for (let i = 0; i <= 28; i++) {
        const b = (i / 28) * 4.0;
        const gain = calculateGravityAssistPhysics(slingshotPlanetId, flybyAltKm, incomingVInfKmS, b).heliocentricGainKmS;
        const x = 14 + (b / 4.0) * 252;
        const y = 84 - Math.min(72, (gain / 25) * 72);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: `${slingshot.planetName} Heliocentric Δv Gain vs Oberth Burn`,
        legend: `+${slingshot.heliocentricGainKmS.toFixed(1)} km/s`,
        path: pts.join(' '),
        dotX: 14 + (Math.min(4.0, oberthBurnKmS) / 4.0) * 252,
        dotY: 84 - Math.min(72, (slingshot.heliocentricGainKmS / 25) * 72),
        threshY: null as number | null,
        threshLabel: '',
        xLabels: ['0 km/s', '2.0', '4.0 Oberth'] as [string, string, string],
        yLabels: ['0', '12.5', '25 km/s'] as [string, string, string],
      };
    }
    if (subTab === 'reentry') {
      for (let i = 0; i <= 28; i++) {
        const gDeg = 1.0 + (i / 28) * 11.0;
        const q = calculateReentryPlasmaPhysics(reentryProfile, reentryVelKmS, gDeg, reentryNoseM, 360).peakHeatFluxWCm2;
        const x = 14 + ((gDeg - 1.0) / 11.0) * 252;
        const y = 84 - Math.min(72, (q / 900) * 72);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: 'Sutton-Graves Peak Heat Flux vs Entry Angle',
        legend: `${reentry.peakHeatFluxWCm2.toFixed(0)} W/cm²`,
        path: pts.join(' '),
        dotX: 14 + ((Math.max(1, Math.min(12, reentryGammaDeg)) - 1.0) / 11.0) * 252,
        dotY: 84 - Math.min(72, (reentry.peakHeatFluxWCm2 / 900) * 72),
        threshY: 84 - Math.min(72, (450 / 900) * 72),
        threshLabel: '450 W/cm² Shield Limit',
        xLabels: ['1.0°', '6.5°', '12.0° γ'] as [string, string, string],
        yLabels: ['0', '450', '900 W/cm²'] as [string, string, string],
      };
    }
    if (subTab === 'deep-propulsion') {
      for (let i = 0; i <= 28; i++) {
        const pKg = 200 + (i / 28) * 4800;
        const dv = calculateDeepSpacePropulsion(deepPropType, reactorPowerKw, pKg, deepDryKg, 18000).deltaVKmS;
        const x = 14 + ((pKg - 200) / 4800) * 252;
        const y = 84 - Math.min(72, (dv / 45) * 72);
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: `${deepProp.thrusterName} Total Δv vs Fuel Tank Mass`,
        legend: `${deepProp.deltaVKmS.toFixed(1)} km/s`,
        path: pts.join(' '),
        dotX: 14 + ((Math.max(200, Math.min(5000, deepPropKg)) - 200) / 4800) * 252,
        dotY: 84 - Math.min(72, (deepProp.deltaVKmS / 45) * 72),
        threshY: 84 - Math.min(72, (6.0 / 45) * 72),
        threshLabel: 'Mars Transfer (~6 km/s)',
        xLabels: ['0.2 t', '2.6 t', '5.0 t Fuel'] as [string, string, string],
        yLabels: ['0', '22.5', '45 km/s'] as [string, string, string],
      };
    }
    if (subTab === 'jets') {
      for (let i = 0; i <= 30; i++) {
        const m = 0.2 + (i / 30) * 6.8;
        const eff = calculateAeroAndJet(m, jetAltKm, aoaDeg, wingAreaM2, jetCycle).jetEfficiencyPct;
        const x = 14 + ((m - 0.2) / 6.8) * 252;
        const y = 84 - (eff / 100) * 70;
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return {
        title: `${jetCycle.toUpperCase()} Propulsion Envelope vs Mach`,
        legend: `${aero.jetEfficiencyPct.toFixed(0)}% Eff`,
        path: pts.join(' '),
        dotX: 14 + ((Math.min(7.0, mach) - 0.2) / 6.8) * 252,
        dotY: 84 - (aero.jetEfficiencyPct / 100) * 70,
        threshY: null as number | null,
        threshLabel: '',
        xLabels: ['M 0.2', 'M 3.6', 'M 7.0'] as [string, string, string],
        yLabels: ['0%', '50%', '100%'] as [string, string, string],
      };
    }
    for (let i = 0; i <= 30; i++) {
      const m = 0.3 + (i / 30) * 4.7;
      const ld = calculateAeroAndJet(m, jetAltKm, aoaDeg, wingAreaM2, jetCycle).liftToDragRatio;
      const x = 14 + ((m - 0.3) / 4.7) * 252;
      const y = 84 - Math.min(72, (ld / 22) * 72);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return {
      title: 'Aerodynamic Lift-to-Drag (L/D) vs Mach Number',
      legend: `L/D ${aero.liftToDragRatio.toFixed(1)}`,
      path: pts.join(' '),
      dotX: 14 + ((Math.min(5.0, mach) - 0.3) / 4.7) * 252,
      dotY: 84 - Math.min(72, (aero.liftToDragRatio / 22) * 72),
      threshY: null as number | null,
      threshLabel: '',
      xLabels: ['M 0.3', 'M 2.6', 'M 5.0'] as [string, string, string],
      yLabels: ['0', '11', '22 L/D'] as [string, string, string],
    };
  }, [subTab, selectedEngine, clusterCount, propellantTons, selectedOrbit, payloadTons, mission.twoStageDeltaVKmS, jetAltKm, aoaDeg, wingAreaM2, jetCycle, mach, aero, selectedMixture, ofRatio, chamberPressureBar, expansionRatio, staticFire, slingshotPlanetId, flybyAltKm, incomingVInfKmS, oberthBurnKmS, slingshot, reentryProfile, reentryVelKmS, reentryGammaDeg, reentryNoseM, reentry, deepPropType, reactorPowerKw, deepPropKg, deepDryKg, deepProp, landingVehicleId, landingIgniteAltM, landingEntrySpeedMs, landingThrottlePct, landingWindMs, landingReserveTons, landing]);

  // Cinema-Grade HiDPI 60 FPS Aerospace & Launch Pad Mission Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let isVisible = true;
    const cleanupVis = observeOffscreenVisibility(canvas, (v) => {
      isVisible = v;
    });

    let raf = 0;
    let lastTs = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;

      if (isPlaying && !reduceMotion) {
        raf = requestAnimationFrame(render);
      }
      if (!isVisible) return;

      if (isPlaying && !reduceMotion) {
        phaseRef.current += 2.4 * dt;
        // Loop launch & landing sequences deterministically in real wall-clock seconds (~5-6s cycle)
        launchProgressRef.current += 0.16 * dt;
        if (launchProgressRef.current > 1.12) launchProgressRef.current = 0.0;
        landingProgressRef.current += 0.19 * dt;
        if (landingProgressRef.current > 1.18) landingProgressRef.current = 0.0;
      }

      const vp = setupHiDpiCanvas(canvas, 640, 390);
      if (!vp) return;
      const { ctx, width: w, height: h } = vp;
      const t = phaseRef.current;
      const lp = Math.min(1, launchProgressRef.current);
      const dp = Math.min(1, landingProgressRef.current);

      drawCernGridBackdrop(ctx, w, h, {
        accentColor: subTab === 'aero' ? 'rgba(56, 189, 248, 0.08)' : 'rgba(255, 176, 32, 0.075)',
        bgInner: subTab === 'aero' ? '#07152B' : '#120D1B',
        bgOuter: '#03060D',
        gridStep: 26,
        showScanlines: true,
        showCrosshair: false,
      });

      if (subTab === 'rockets') {
        const splitX = w * 0.42;

        // Vertical separator between Launch/Payload Pad & Engine Cutaway
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(splitX, 34);
        ctx.lineTo(splitX, h - 58);
        ctx.stroke();

        // === LEFT PANE: ROCKET LAUNCH STACK & PAYLOAD DEPLOYMENT CENTRE ===
        const rx = splitX * 0.5;
        const groundY = h - 78;
        const padLift = mission.canLiftoffPad ? lp * 175 : Math.sin(t * 14) * 1.2;
        const baseY = groundY - padLift;

        // Atmospheric Ascent Sky Ramp (Pad Twilight -> Stratosphere Cobalt -> Orbital Stars)
        const skyFade = Math.max(0, 1 - lp * 1.35);
        if (skyFade > 0.02) {
          const skyGrad = ctx.createLinearGradient(12, 34, 12, groundY + 6);
          skyGrad.addColorStop(0, `rgba(14, 116, 144, ${0.12 * skyFade})`);
          skyGrad.addColorStop(1, `rgba(2, 132, 199, ${0.26 * skyFade})`);
          ctx.fillStyle = skyGrad;
          ctx.fillRect(14, 34, splitX - 24, groundY - 28);
        }
        ctx.fillStyle = `rgba(226, 232, 240, ${0.35 + lp * 0.55})`;
        for (let s = 0; s < 24; s++) {
          ctx.fillRect(((s * 67 + 19) % (splitX - 24)) + 12, ((s * 41 + 36) % (h - 140)), 1.5, 1.5);
        }

        // Launch Tower + Retracting Umbilical Clamp Arm + Concrete Flame Trench
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(20, groundY + 6, splitX - 36, 10);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(rx - 44, groundY - 120, 12, 126);
        for (let gy = groundY - 110; gy < groundY; gy += 18) {
          ctx.beginPath();
          ctx.moveTo(rx - 44, gy);
          ctx.lineTo(rx - 32, gy + 12);
          ctx.stroke();
        }
        const armSwing = lp > 0.04 ? Math.min(0.65, (lp - 0.04) * 8) : 0;
        ctx.save();
        ctx.translate(rx - 32, groundY - 78);
        ctx.rotate(-armSwing);
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(24, 0);
        ctx.stroke();
        ctx.restore();
        ctx.lineWidth = 1.5;

        // Pad Steam & Ignition Exhaust Billows when near pad (lp < 0.35)
        if (lp < 0.35) {
          const steamAlpha = Math.max(0.15, 1 - lp / 0.35);
          for (let sm = -3; sm <= 3; sm++) {
            const puffX = rx + sm * 18 + Math.sin(t * 7 + sm) * 6;
            drawAdditiveGlowDot(ctx, puffX, groundY + 2, 18 * steamAlpha, '255, 180, 90', 0.55 * steamAlpha);
          }
        }

        // Stage Separation offsets
        const s1Sep = lp > 0.52 ? (lp - 0.52) * 120 : 0;
        const fairingOpen = lp > 0.68 ? Math.min(28, (lp - 0.68) * 95) : 0;
        const payloadPop = lp > 0.78 ? Math.min(34, (lp - 0.78) * 165) : 0;

        // Stage 1 Booster (Drops away after MECO at lp=0.52!)
        ctx.save();
        ctx.globalAlpha = lp > 0.52 ? Math.max(0.2, 1 - (lp - 0.52) * 2.2) : 1;
        ctx.fillStyle = '#E2E8F0';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.4;
        ctx.fillRect(rx - 9, baseY - 56 + s1Sep, 18, 52);
        ctx.strokeRect(rx - 9, baseY - 56 + s1Sep, 18, 52);
        // Agency accent stripe
        ctx.fillStyle = selectedEngine.accentHex;
        ctx.fillRect(rx - 9, baseY - 20 + s1Sep, 18, 6);
        // Stage 1 Engine Flame
        if (lp <= 0.52 && mission.canLiftoffPad) {
          drawAdditiveGlowDot(ctx, rx, baseY + 4, 18 + Math.sin(t * 25) * 4, '255, 180, 40', 0.95);
        }
        ctx.restore();

        // Stage 2 Upper Tank + Vacuum Engine
        const s2Y = baseY - 88;
        ctx.fillStyle = '#CBD5E1';
        ctx.strokeStyle = '#0F172A';
        ctx.fillRect(rx - 8, s2Y, 16, 28);
        ctx.strokeRect(rx - 8, s2Y, 16, 28);
        if (lp > 0.52) {
          drawAdditiveGlowDot(ctx, rx, s2Y + 32, 14 + Math.sin(t * 18) * 3, '0, 229, 255', 0.9);
        }

        // Max-Q Transonic Vapor Cone flashing between lp 0.22..0.40
        if (lp > 0.22 && lp < 0.42 && mission.canLiftoffPad) {
          drawPhosphorCurve(
            ctx,
            [
              { x: rx - 28, y: s2Y + 6 },
              { x: rx, y: s2Y - 12 },
              { x: rx + 28, y: s2Y + 6 },
            ],
            '#FFFFFF',
            1.6,
            0.75
          );
        }

        // Payload Satellite / Capsule inside Fairing Bay
        const payY = s2Y - 18 - payloadPop;
        drawAdditiveGlowDot(ctx, rx, payY, 12, '0, 255, 102', lp > 0.72 ? 0.9 : 0.45);
        ctx.fillStyle = '#FFE600';
        ctx.fillRect(rx - 5, payY - 5, 10, 10);
        if (lp > 0.78) {
          // Unfolded Solar Arrays + Pulsing Telemetry Beacon Rings!
          ctx.fillStyle = '#00E5FF';
          ctx.fillRect(rx - 22, payY - 3, 15, 6);
          ctx.fillRect(rx + 7, payY - 3, 15, 6);
          const pingR = 14 + ((t * 24) % 24);
          ctx.strokeStyle = `rgba(0, 255, 102, ${Math.max(0.1, 1 - pingR / 38)})`;
          ctx.beginPath();
          ctx.arc(rx, payY, pingR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Fairing Clam-Shell Halves opening at lp > 0.68
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(rx + side * fairingOpen, s2Y - 2);
          ctx.rotate(side * (fairingOpen / 28) * 0.45);
          ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(side * 10, 0);
          ctx.quadraticCurveTo(side * 9, -22, 0, -32);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Orbital Trajectory Arc on Payload Deployment
        if (lp > 0.75 && mission.payloadDelivered) {
          const arcPts = Array.from({ length: 18 }, (_, i) => ({
            x: rx + i * 7,
            y: payY - Math.sin((i / 17) * 1.4) * 26,
          }));
          drawPhosphorCurve(ctx, arcPts, '#00FF66', 1.4, 0.75);
        }

        // Left Pane Phase Label
        const phaseTxt = !mission.canLiftoffPad
          ? `TWR ${mission.liftoffTwr.toFixed(2)} < 1.15 · TOO HEAVY TO LIFTOFF!`
          : lp < 0.22
          ? 'STAGE 1 LIFTOFF · PAD CLAMP RELEASE'
          : lp < 0.52
          ? 'MAX-Q SUPERSONIC CLIMB'
          : lp < 0.68
          ? 'MECO & STAGE 2 IGNITION'
          : lp < 0.82
          ? 'FAIRING JETTISON · PAYLOAD EXPOSED'
          : mission.payloadDelivered
          ? `PAYLOAD IN ${selectedOrbit.id.toUpperCase()} ORBIT!`
          : `FUEL EXHAUSTED (${mission.twoStageDeltaVKmS.toFixed(1)}/${selectedOrbit.requiredDeltaVKmS} km/s)`;

        drawCanvasTag(
          ctx,
          rx,
          22,
          phaseTxt,
          mission.payloadDelivered || lp < 0.75 ? '#00E5FF' : '#FFB020',
          'center',
          'rgba(0, 229, 255, 0.3)'
        );

        // === RIGHT PANE: CUTAWAY ENGINE NOZZLE, TURBOPUMP & MACH DIAMONDS ===
        const rCy = h * 0.43;
        const engLeft = splitX + 26;
        const throatX = engLeft + 62;
        const exitX = throatX + 76;
        const thrustNorm = Math.min(1, rocket.effectiveThrustKn / 2800);
        const vacExpand = 1 - rocket.ambientPressureAtm;

        // Animated LOX (cyan) + Fuel (amber) feed pipes + flowing droplets
        drawPhosphorCurve(ctx, [{ x: engLeft - 8, y: rCy - 46 }, { x: engLeft + 18, y: rCy - 20 }], '#00E5FF', 2.0, 0.8);
        drawPhosphorCurve(ctx, [{ x: engLeft - 8, y: rCy + 46 }, { x: engLeft + 18, y: rCy + 20 }], '#FBBF24', 2.0, 0.8);
        const dropProg = (t * 1.8) % 1;
        drawAdditiveGlowDot(ctx, engLeft - 8 + dropProg * 26, rCy - 46 + dropProg * 26, 7, '0, 229, 255', 0.9);
        drawAdditiveGlowDot(ctx, engLeft - 8 + dropProg * 26, rCy + 46 - dropProg * 26, 7, '251, 191, 36', 0.9);

        // Chamber & De Laval Regenerative Cooling Bell Profile
        const bellGrad = ctx.createLinearGradient(engLeft, rCy - 40, exitX, rCy + 40);
        bellGrad.addColorStop(0, '#475569');
        bellGrad.addColorStop(0.5, '#1E293B');
        bellGrad.addColorStop(1, '#334155');
        ctx.fillStyle = bellGrad;
        ctx.strokeStyle = selectedEngine.accentHex;
        ctx.lineWidth = 1.8;
        ctx.fillRect(engLeft + 12, rCy - 26, 36, 52);
        ctx.strokeRect(engLeft + 12, rCy - 26, 36, 52);

        // Spinning Turbopump Impeller inside Preburner Dome
        const pumpX = engLeft + 26;
        for (let b = 0; b < 4; b++) {
          const a = t * 14 + (b * Math.PI) / 2;
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(pumpX, rCy);
          ctx.lineTo(pumpX + Math.cos(a) * 11, rCy + Math.sin(a) * 11);
          ctx.stroke();
        }

        // Nozzle Skirt
        ctx.beginPath();
        ctx.moveTo(engLeft + 48, rCy - 22);
        ctx.lineTo(throatX, rCy - 12);
        ctx.quadraticCurveTo(throatX + 34, rCy - 32, exitX, rCy - 40);
        ctx.lineTo(exitX, rCy + 40);
        ctx.quadraticCurveTo(throatX + 34, rCy + 32, throatX, rCy + 12);
        ctx.lineTo(engLeft + 48, rCy + 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const isMethalox = selectedEngine.propellant.includes('Methane');
        const isHydrolox = selectedEngine.propellant.includes('LH');
        const fTuple = isMethalox ? '168, 85, 247' : isHydrolox ? '0, 229, 255' : '255, 160, 40';
        const fHex = isMethalox ? '#C084FC' : isHydrolox ? '#38BDF8' : '#FBBF24';

        drawAdditiveGlowDot(ctx, throatX, rCy, 24 + (throttlePct / 100) * 10, fTuple, 0.95);

        // Dynamic Supersonic Exhaust Beam + Crisp Mach Shock-Diamond Lattice
        const plumeLen = Math.min(w - exitX - 18, 115 + thrustNorm * 110 + vacExpand * 35);
        const flareR = 38 * (1 - (1 - vacExpand) * 0.14 + vacExpand * 1.35);
        const topE: { x: number; y: number }[] = [];
        const botE: { x: number; y: number }[] = [];
        for (let i = 0; i <= 20; i++) {
          const u = i / 20;
          const pinch = (1 - vacExpand) * Math.sin(u * 18 - t * 16) * 6 * (1 - u * 0.35);
          const ry = 38 + (flareR - 38) * Math.pow(u, 0.72) + pinch;
          topE.push({ x: exitX + u * plumeLen, y: rCy - ry });
          botE.push({ x: exitX + u * plumeLen, y: rCy + ry });
        }
        drawPhosphorCurve(ctx, topE, fHex, 1.8, 0.9);
        drawPhosphorCurve(ctx, botE, fHex, 1.8, 0.9);

        const dCount = Math.max(1, Math.round(6 * (1 - vacExpand * 0.75)));
        for (let d = 1; d <= dCount; d++) {
          const du = d / (dCount + 0.5);
          const dx = exitX + du * plumeLen;
          const fade = Math.max(0.2, (1 - du * 0.7) * (1 - vacExpand * 0.6));
          drawAdditiveGlowDot(ctx, dx, rCy, 15 * fade, fTuple, fade);
        }

        ctx.fillStyle = '#CBD5E1';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${selectedEngine.agency} ${selectedEngine.name} CUTAWAY (${rocket.expansionRegime})`, splitX + (w - splitX) / 2, 44);

        // Bottom Global Mission Telemetry Bar
        const stripTop = h - 50;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 34);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 34);
        ctx.fillStyle = selectedEngine.accentHex;
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `${clusterCount}× ${selectedEngine.name} · LIFTOFF THRUST ${Math.round(mission.clusterThrustSlKn).toLocaleString()} kN · PAYLOAD: ${payloadTons.toFixed(1)}t (${mission.payloadFractionPct.toFixed(1)}% OF ROCKET MASS)`,
          24,
          stripTop + 21
        );
      } else if (subTab === 'test-stand') {
        // === HORIZONTAL CONCRETE FLAME-TRENCH STATIC-FIRE ENGINE TEST STAND ===
        const cy = h * 0.44;
        const vibY = staticFire.chamberMeltWarning ? Math.sin(t * 42) * 2.2 : Math.sin(t * 28) * 1.1;
        const vibX = Math.cos(t * 36) * 0.8;
        const anchorX = 94 + vibX;
        const chamberX = anchorX + 34;
        const throatX = chamberX + 54;
        const exitX = throatX + 38 + Math.min(44, expansionRatio * 0.42);
        const exitFlare = 24 + Math.min(28, expansionRatio * 0.25);

        // 1. Concrete Reinforced Thrust Block & Flame Deflector Trench
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(24, cy - 58, 62, 118);
        ctx.fillRect(24, cy + 56, w - 48, 20);
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(24, cy - 58, 62, 118);

        // Acoustic Vibration Shockwave Rings on Load Cell Strut
        ctx.strokeStyle = staticFire.chamberMeltWarning ? '#EF4444' : '#00E5FF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(86, cy - 16);
        ctx.lineTo(chamberX, cy - 16 + vibY);
        ctx.moveTo(86, cy + 16);
        ctx.lineTo(chamberX, cy + 16 + vibY);
        ctx.stroke();

        // 2. Animated Oxidizer (Cyan) & Fuel (Amber) Cryogenic Feed Lines into Injector Plate
        const flowSpeed = 1.4 + (chamberPressureBar / 350) * 1.8;
        drawPhosphorCurve(ctx, [{ x: 44, y: 42 }, { x: chamberX + 10, y: 42 }, { x: chamberX + 10, y: cy - 26 + vibY }], '#00E5FF', 2.2, 0.85);
        drawPhosphorCurve(ctx, [{ x: 44, y: h - 78 }, { x: chamberX + 10, y: h - 78 }, { x: chamberX + 10, y: cy + 26 + vibY }], '#FBBF24', 2.2, 0.85);
        for (let d = 0; d < 3; d++) {
          const p = (t * flowSpeed + d / 3) % 1;
          drawAdditiveGlowDot(ctx, 44 + p * (chamberX - 34), 42, 6, '0, 229, 255', 0.9);
          drawAdditiveGlowDot(ctx, 44 + p * (chamberX - 34), h - 78, 6, '251, 191, 36', 0.9);
        }

        // 3. Combustion Chamber & Expanding Regeneratively Cooled Bell Nozzle
        const bellGrad = ctx.createLinearGradient(chamberX, cy - 28, exitX, cy + 28);
        bellGrad.addColorStop(0, staticFire.chamberMeltWarning ? '#7F1D1D' : '#334155');
        bellGrad.addColorStop(0.5, '#0F172A');
        bellGrad.addColorStop(1, staticFire.chamberMeltWarning ? '#991B1B' : '#475569');
        ctx.fillStyle = bellGrad;
        ctx.strokeStyle = staticFire.chamberMeltWarning ? '#EF4444' : '#38BDF8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(chamberX, cy - 26 + vibY);
        ctx.lineTo(throatX - 16, cy - 26 + vibY);
        ctx.lineTo(throatX, cy - 11 + vibY);
        ctx.quadraticCurveTo(throatX + 18, cy - exitFlare * 0.72 + vibY, exitX, cy - exitFlare + vibY);
        ctx.lineTo(exitX, cy + exitFlare + vibY);
        ctx.quadraticCurveTo(throatX + 18, cy + exitFlare * 0.72 + vibY, throatX, cy + 11 + vibY);
        ctx.lineTo(throatX - 16, cy + 26 + vibY);
        ctx.lineTo(chamberX, cy + 26 + vibY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Chamber Interior Combustion Core Glow + Heated Throat Copper Radiance
        drawAdditiveGlowDot(ctx, throatX - 12, cy + vibY, 22 + (chamberPressureBar / 350) * 10, staticFire.flameRgb, 0.95);
        const throatHeatAlpha = Math.min(0.65, Math.max(0.15, (staticFire.chamberTempK - 2200) / 1800));
        ctx.strokeStyle = `rgba(251, 146, 60, ${throatHeatAlpha})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(throatX - 4, cy - 12 + vibY);
        ctx.lineTo(throatX + 8, cy - 15 + vibY);
        ctx.moveTo(throatX - 4, cy + 12 + vibY);
        ctx.lineTo(throatX + 8, cy + 15 + vibY);
        ctx.stroke();
        ctx.lineWidth = 1.5;

        // Expanding Acoustic Sound Pressure Waves radiating out from Nozzle Exit
        for (let ac = 0; ac < 3; ac++) {
          const acR = 14 + ((t * 58 + ac * 28) % 86);
          ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0.04, 0.36 - acR / 240)})`;
          ctx.beginPath();
          ctx.arc(exitX + 10, cy + vibY, acR, -0.9, 0.9);
          ctx.stroke();
        }

        // 4. Supersonic Exhaust Plume + Dynamic Shock Diamonds + Fuel-Rich Carbon Soot!
        const plumeLen = Math.min(w - exitX - 24, 150 + (staticFire.thrustKn / 1200) * 115);
        const plumePtsTop: { x: number; y: number }[] = [];
        const plumePtsBot: { x: number; y: number }[] = [];
        for (let i = 0; i <= 26; i++) {
          const u = i / 26;
          const waveAmp = (1 - u * 0.35) * 6.5;
          const wave = Math.sin(u * staticFire.shockDiamondCount * 3.1 - t * 22) * waveAmp;
          const rad = exitFlare * (1 - u * 0.32) + wave;
          plumePtsTop.push({ x: exitX + u * plumeLen, y: cy + vibY - rad });
          plumePtsBot.push({ x: exitX + u * plumeLen, y: cy + vibY + rad });
        }
        const fCol = `rgb(${staticFire.flameRgb})`;
        drawPhosphorCurve(ctx, plumePtsTop, fCol, 2.2, 0.92);
        drawPhosphorCurve(ctx, plumePtsBot, fCol, 2.2, 0.92);

        // Standing Mach Shock Diamond Criss-Cross Nodes along exhaust center
        for (let d = 1; d <= staticFire.shockDiamondCount; d++) {
          const u = d / (staticFire.shockDiamondCount + 0.6);
          const dx = exitX + u * plumeLen;
          const fade = Math.max(0.22, 1 - u * 0.68);
          drawAdditiveGlowDot(ctx, dx, cy + vibY, 17 * fade, staticFire.flameRgb, fade);
          if (staticFire.chemistryRegime === 'FUEL-RICH SOOTY') {
            drawAdditiveGlowDot(ctx, dx + 14, cy + vibY + Math.sin(t * 9 + d) * 12, 12, '120, 60, 20', 0.45);
          }
        }

        // 5. Water Deluge Acoustic Suppression Mist Spray into Flame Trench!
        for (let wIdx = 0; wIdx < 12; wIdx++) {
          const wx = exitX + 18 + ((wIdx * 24 + t * 85) % Math.max(80, plumeLen * 0.85));
          const wy = cy + 54 - Math.abs(Math.sin(t * 7 + wIdx)) * 22;
          drawAdditiveGlowDot(ctx, wx, wy, 13, '226, 232, 240', 0.25);
        }

        // 6. Test Stand HUD Telemetry Bar
        const stripTop = h - 50;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 34);
        ctx.strokeStyle = staticFire.chamberMeltWarning ? 'rgba(239, 68, 68, 0.6)' : 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 34);
        ctx.fillStyle = staticFire.chamberMeltWarning ? '#EF4444' : '#00FF66';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `${selectedMixture.name} · O/F=${ofRatio.toFixed(2)} (${staticFire.chemistryRegime}) · T_c=${Math.round(staticFire.chamberTempK)}K · Isp=${Math.round(staticFire.ispVacSec)}s · ${Math.round(staticFire.thrustKn)} kN`,
          24,
          stripTop + 21
        );
      } else if (subTab === 'jets') {
        const cy = h * 0.45;
        const inX = 95;
        const compEnd = 225;
        const combX = 315;
        const nozX = 415;

        // Cowl Nacelle Profile
        ctx.strokeStyle = '#94A3B8';
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(inX, cy - 52);
        ctx.lineTo(compEnd, cy - 38);
        ctx.lineTo(combX, cy - 44);
        ctx.lineTo(nozX, cy - 28);
        ctx.lineTo(nozX, cy + 28);
        ctx.lineTo(combX, cy + 44);
        ctx.lineTo(compEnd, cy + 38);
        ctx.lineTo(inX, cy + 52);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Station Labels neatly above casing
        const stations = [
          { x: inX, lbl: 'INTAKE' },
          { x: (inX + compEnd) / 2, lbl: 'COMPRESS' },
          { x: combX - 25, lbl: 'COMBUSTOR' },
          { x: nozX, lbl: 'NOZZLE' },
        ];
        ctx.fillStyle = '#94A3B8';
        ctx.font = '600 8.5px monospace';
        ctx.textAlign = 'center';
        for (const st of stations) ctx.fillText(st.lbl, st.x, cy - 62);

        // Spinning Multi-Stage Axial Fan + Compressor Blades
        if (jetCycle === 'turbofan' || jetCycle === 'afterburner') {
          for (let stage = 0; stage < 5; stage++) {
            const sx = inX + 20 + stage * 24;
            const bladeH = 44 - stage * 3.5;
            const rotPhase = t * (16 - stage * 1.5);
            ctx.strokeStyle = stage === 0 ? '#00E5FF' : '#38BDF8';
            ctx.lineWidth = stage === 0 ? 2.6 : 1.8;
            for (let b = -1; b <= 1; b += 2) {
              const tipY = Math.sin(rotPhase + stage * 0.8 + b) * bladeH;
              ctx.beginPath();
              ctx.moveTo(sx, cy);
              ctx.lineTo(sx, cy + tipY);
              ctx.stroke();
            }
          }
        } else {
          // Supersonic Oblique Shock Spike for Ramjet / Scramjet
          drawPhosphorCurve(
            ctx,
            [
              { x: inX - 42, y: cy },
              { x: inX + 30, y: cy - 38 },
              { x: inX + 30, y: cy + 38 },
              { x: inX - 42, y: cy },
            ],
            '#38BDF8',
            2.0,
            0.9
          );
        }

        // Animated Swirling Compressed Air Particles flowing through stages
        for (let p = 0; p < 18; p++) {
          const u = ((t * (0.45 + mach * 0.14) + p / 18) % 1);
          const px = 28 + u * (w - 56);
          const isHot = px > combX - 30;
          const tuple = !isHot ? '56, 189, 248' : aero.jetEfficiencyPct > 25 ? '251, 146, 60' : '239, 68, 68';
          const spread = px < inX ? 28 : px < compEnd ? 18 : isHot ? 14 : 22;
          const py = cy + Math.sin(p * 2.3 + t * 5) * spread;
          drawAdditiveGlowDot(ctx, px, py, isHot ? 8 : 6, tuple, 0.85);
        }

        // Combustor & Afterburner Core
        const flameOk = aero.jetEfficiencyPct > 25;
        drawAdditiveGlowDot(ctx, combX, cy, 26 + (aero.jetEfficiencyPct / 100) * 16, flameOk ? '255, 150, 35' : '239, 68, 68', flameOk ? 0.95 : 0.45);

        // Exhaust Flame Shock Diamonds
        const exhaustTop = Array.from({ length: 18 }, (_, i) => {
          const u = i / 17;
          return { x: nozX + u * (w - nozX - 24), y: cy - 22 + Math.sin(u * 18 - t * 18) * (flameOk ? 6 : 2) };
        });
        const exhaustBot = Array.from({ length: 18 }, (_, i) => {
          const u = i / 17;
          return { x: nozX + u * (w - nozX - 24), y: cy + 22 - Math.sin(u * 18 - t * 18) * (flameOk ? 6 : 2) };
        });
        drawPhosphorCurve(ctx, exhaustTop, flameOk ? '#FB923C' : '#EF4444', 2.0, flameOk ? 0.9 : 0.45);
        drawPhosphorCurve(ctx, exhaustBot, flameOk ? '#FB923C' : '#EF4444', 2.0, flameOk ? 0.9 : 0.45);

        const stripTop = h - 50;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 34);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 34);
        ctx.fillStyle = flameOk ? '#00FF66' : '#EF4444';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `CYCLE: ${jetCycle.toUpperCase()} · MACH ${mach.toFixed(2)} (${Math.round(aero.airspeedKmh).toLocaleString()} km/h) · EFFICIENCY: ${Math.round(aero.jetEfficiencyPct)}% · T_stag = ${Math.round(aero.stagnationTempK)} K`,
          24,
          stripTop + 21
        );
      } else if (subTab === 'aero') {
        // === SUPERSONIC AERODYNAMICS WIND TUNNEL ===
        const cy = h * 0.45;
        const wingCx = w * 0.47;
        const radAoa = (-aoaDeg * Math.PI) / 180;

        // 1. Continuous Streamlines + Flowing Animated Air Tracer Droplets
        for (let s = -4; s <= 4; s++) {
          const baseY = cy + s * 22;
          const pts: { x: number; y: number }[] = [];
          for (let i = 0; i <= 34; i++) {
            const x = 24 + (i / 34) * (w - 48);
            const dx = x - wingCx;
            const distSq = dx * dx + (baseY - cy) * (baseY - cy);
            const foilBump = Math.exp(-distSq / 4200);
            const upwash = s <= 0 ? -20 * foilBump * (1 + aoaDeg / 18) : 11 * foilBump;
            const wakeTurb =
              aero.stalled && x > wingCx + 32 && Math.abs(s) <= 2 ? Math.sin(x * 0.25 - t * 14 + s) * 14 : 0;
            pts.push({ x, y: baseY + upwash + wakeTurb });
          }
          drawPhosphorCurve(ctx, pts, aero.stalled && Math.abs(s) <= 2 ? '#EF4444' : '#38BDF8', 1.25, 0.58);

          // Tracer particle sliding along this exact streamline proportional to flight speed!
          const pFrac = ((t * (0.35 + mach * 0.22) + (s + 4) * 0.11) % 1);
          const pt = pts[Math.min(pts.length - 1, Math.floor(pFrac * pts.length))];
          drawAdditiveGlowDot(
            ctx,
            pt.x,
            pt.y,
            7,
            aero.stalled && Math.abs(s) <= 2 ? '239, 68, 68' : s <= 0 ? '0, 229, 255' : '148, 163, 184',
            0.85
          );
        }

        // 2. Twin Bow & Tail Mach Shock Cones when Mach > 1.0
        if (aero.machConeDeg !== null) {
          const noseX = wingCx - 66;
          const muRad = (aero.machConeDeg * Math.PI) / 180;
          const spanX = 250;
          const riseY = Math.tan(muRad) * spanX;
          drawPhosphorCurve(
            ctx,
            [
              { x: noseX + spanX, y: cy - riseY },
              { x: noseX, y: cy },
              { x: noseX + spanX, y: cy + riseY },
            ],
            '#FFE600',
            2.3,
            0.95
          );
          if (mach > 2.4) {
            drawAdditiveGlowDot(ctx, noseX, cy, 20 + (mach - 2.4) * 6, '255, 110, 40', 0.92);
          }
        }

        // 3. Machined Wing Airfoil Cross-Section rotated cleanly by AoA
        ctx.save();
        ctx.translate(wingCx, cy);
        ctx.rotate(radAoa);
        const wingGrad = ctx.createLinearGradient(-64, -12, 64, 12);
        wingGrad.addColorStop(0, '#E2E8F0');
        wingGrad.addColorStop(0.5, '#64748B');
        wingGrad.addColorStop(1, '#1E293B');
        ctx.fillStyle = wingGrad;
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-66, 0);
        ctx.quadraticCurveTo(-18, -21, 70, 2);
        ctx.quadraticCurveTo(0, 9, -66, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 4. Lift & Drag Force Vector Arrows
        const liftPx = Math.min(76, 18 + Math.abs(aero.liftKn) * 0.08);
        const dragPx = Math.min(76, 14 + aero.dragKn * 0.25);
        drawVectorArrow(ctx, wingCx, cy, wingCx, cy - liftPx, aero.stalled ? '#EF4444' : '#00FF66', 2.4, 7);
        drawVectorArrow(ctx, wingCx, cy, wingCx + dragPx, cy, '#FBBF24', 2.2, 6);
        ctx.fillStyle = aero.stalled ? '#EF4444' : '#00FF66';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(aero.stalled ? 'STALL (FLOW SEPARATED)' : `LIFT ${Math.round(aero.liftKn)} kN`, wingCx + 6, cy - liftPx + 6);
        ctx.fillStyle = '#FBBF24';
        ctx.fillText(`DRAG ${Math.round(aero.dragKn)} kN`, wingCx + dragPx + 6, cy + 4);

        const stripTop = h - 50;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 34);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 34);
        ctx.fillStyle = '#00E5FF';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          aero.machConeDeg !== null
            ? `SUPERSONIC MACH ${mach.toFixed(2)} · SHOCK CONE μ = ${aero.machConeDeg.toFixed(1)}° · MAX-Q = ${aero.dynamicPressureKpa.toFixed(1)} kPa · L/D = ${aero.liftToDragRatio.toFixed(1)}`
            : `SUBSONIC MACH ${mach.toFixed(2)} · CLEAN LAMINAR FLOW · MAX-Q = ${aero.dynamicPressureKpa.toFixed(1)} kPa · L/D = ${aero.liftToDragRatio.toFixed(1)}`,
          24,
          stripTop + 21
        );
      } else if (subTab === 'slingshot') {
        const cx = w * 0.52;
        const cy = h * 0.5;
        const planetSpec = SLINGSHOT_PLANETS.find((p) => p.id === slingshotPlanetId) ?? SLINGSHOT_PLANETS[3];

        // Starfield + gravitational potential concentric wells
        for (let s = 0; s < 36; s++) {
          const sx = ((s * 97 + 19) % (w - 40)) + 20;
          const sy = ((s * 61 + 29) % (h - 90)) + 30;
          ctx.fillStyle = `rgba(226, 232, 240, ${0.22 + (s % 4) * 0.14})`;
          ctx.fillRect(sx, sy, 1.5, 1.5);
        }

        // Planet orbital motion vector (why slingshots work: planet moves right at orbitalSpeedKmS)
        drawVectorArrow(ctx, cx, cy - 86, cx + 88, cy - 86, planetSpec.colorHex, 2.5, 7);
        ctx.fillStyle = planetSpec.colorHex;
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`PLANET ORBITAL MOTION v = ${planetSpec.orbitalSpeedKmS.toFixed(1)} km/s`, cx - 72, cy - 94);

        const pRad = slingshotPlanetId === 'jupiter' ? 38 : slingshotPlanetId === 'saturn' ? 32 : 24;
        for (let ring = 1; ring <= 4; ring++) {
          ctx.strokeStyle = `rgba(0, 229, 255, ${0.22 - ring * 0.04})`;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(cx, cy, pRad + ring * 26, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.setLineDash([]);

        if (slingshotPlanetId === 'saturn') {
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(cx, cy, 56, 16, -0.25, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = 1.5;
        }
        drawAdditiveGlowDot(ctx, cx, cy, pRad * 2.1, slingshotPlanetId === 'earth' ? '56, 189, 248' : '245, 158, 11', 0.45);
        const pGrad = ctx.createRadialGradient(cx - pRad * 0.3, cy - pRad * 0.3, 4, cx, cy, pRad);
        pGrad.addColorStop(0, '#FFFFFF');
        pGrad.addColorStop(0.28, planetSpec.colorHex);
        pGrad.addColorStop(1, '#1E293B');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, pRad, 0, Math.PI * 2);
        ctx.fill();

        // Hyperbolic trajectory curve bending by turningAngleDeg
        const turnRad = (slingshot.turningAngleDeg * Math.PI) / 180;
        const flyPx = pRad + Math.min(82, 16 + (flybyAltKm / 500000) * 65);
        const hypPts: { x: number; y: number }[] = [];
        for (let i = 0; i <= 48; i++) {
          const u = (i / 48) * 2 - 1; // -1..1
          const theta = u * Math.max(0.45, turnRad * 0.72 + 0.35);
          const r = flyPx * (1 + 1.45 * u * u);
          const x = cx + Math.cos(theta - Math.PI * 0.5) * r;
          const y = cy + Math.sin(theta - Math.PI * 0.5) * r;
          hypPts.push({ x, y });
        }
        drawPhosphorCurve(ctx, hypPts, slingshot.crashesIntoPlanet ? '#EF4444' : '#00E5FF', 2.4);

        // Moving Probe along hyperbolic slingshot
        const prog = (t * 0.28) % 1;
        const pIdx = Math.min(hypPts.length - 1, Math.floor(prog * (hypPts.length - 1)));
        const probePos = hypPts[pIdx];

        // Oberth Burn flash near periapsis (prog between 0.42 and 0.58)
        if (oberthBurnKmS > 0.05 && prog > 0.4 && prog < 0.62) {
          drawAdditiveGlowDot(ctx, probePos.x, probePos.y, 26 + oberthBurnKmS * 6, '56, 189, 248', 0.9);
          ctx.strokeStyle = '#38BDF8';
          ctx.beginPath();
          ctx.arc(probePos.x, probePos.y, 16 + Math.sin(t * 14) * 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#FFE600';
          ctx.font = '700 9px monospace';
          ctx.fillText(`OBERTH BURN +${oberthBurnKmS.toFixed(1)} km/s!`, probePos.x + 14, probePos.y - 10);
        }
        drawAdditiveGlowDot(ctx, probePos.x, probePos.y, 12, '0, 255, 102', 0.95);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(probePos.x, probePos.y, 3.8, 0, Math.PI * 2);
        ctx.fill();

        const stripTop = h - 50;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 34);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 34);
        ctx.fillStyle = slingshot.crashesIntoPlanet ? '#EF4444' : '#00FF66';
        ctx.font = '600 9.5px monospace';
        ctx.fillText(
          `SLINGSHOT ${slingshot.planetName.toUpperCase()} · BEND δ=${slingshot.turningAngleDeg.toFixed(1)}° · PERIAPSIS=${slingshot.periapsisSpeedKmS.toFixed(1)} km/s · GAIN=+${slingshot.heliocentricGainKmS.toFixed(2)} km/s`,
          24,
          stripTop + 21
        );
      } else if (subTab === 'reentry') {
        const cx = w * 0.44;
        const cy = h * 0.48;
        const isMars = reentryProfile === 'mars-entry';

        // Atmospheric Entry Density Background Gradient
        const atmoGrad = ctx.createLinearGradient(0, 0, w, h);
        atmoGrad.addColorStop(0, '#020612');
        atmoGrad.addColorStop(0.55, isMars ? 'rgba(154, 52, 18, 0.35)' : 'rgba(14, 116, 144, 0.25)');
        atmoGrad.addColorStop(1, isMars ? 'rgba(234, 88, 12, 0.55)' : 'rgba(56, 189, 248, 0.38)');
        ctx.fillStyle = atmoGrad;
        ctx.fillRect(10, 10, w - 20, h - 70);

        // High-speed oncoming air molecules streaming past capsule
        for (let i = 0; i < 38; i++) {
          const streamX = ((i * 53 - t * (110 + reentryVelKmS * 18)) % (w - 40) + (w - 40)) % (w - 40) + 20;
          const streamY = 48 + ((i * 31) % (h - 135));
          ctx.strokeStyle = streamY > cy - 55 && streamY < cy + 55 ? 'rgba(251, 191, 36, 0.72)' : 'rgba(148, 163, 184, 0.3)';
          ctx.beginPath();
          ctx.moveTo(streamX, streamY);
          ctx.lineTo(streamX - 24, streamY + Math.sin(reentryGammaDeg * 0.08) * 6);
          ctx.stroke();
        }

        // Bow-Shock Plasma Sheath wrapping blunt heat shield (rightward velocity vector)
        const plasmaHot = Math.min(1, reentry.peakHeatFluxWCm2 / 550);
        const plasmaRgb = reentry.thermalOverloadRisk ? '239, 68, 68' : plasmaHot > 0.5 ? '251, 146, 60' : '56, 189, 248';
        drawAdditiveGlowDot(ctx, cx + 32, cy, 78 + plasmaHot * 34, plasmaRgb, 0.42 + plasmaHot * 0.35);

        ctx.strokeStyle = reentry.thermalOverloadRisk ? '#EF4444' : '#FBBF24';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx + 8, cy, 52, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
        ctx.lineWidth = 1.5;

        // Ablative Char / Plasma Wake Sparks streaming left behind capsule
        for (let k = 0; k < 22; k++) {
          const wakeProg = ((t * 1.4 + k * 0.13) % 1);
          const wx = cx + 38 - wakeProg * 210;
          const wy = cy + (k % 2 === 0 ? -1 : 1) * (34 + wakeProg * 26 + Math.sin(t * 7 + k) * 4);
          drawAdditiveGlowDot(ctx, wx, wy, 5 * (1 - wakeProg * 0.6), plasmaRgb, 0.8 * (1 - wakeProg));
        }

        // Blunt Re-entry Capsule Body (Orion/Dragon cone + glowing PICA-X shield)
        ctx.fillStyle = '#E2E8F0';
        ctx.beginPath();
        ctx.moveTo(cx + 28, cy - 26);
        ctx.lineTo(cx - 26, cy - 14);
        ctx.lineTo(cx - 26, cy + 14);
        ctx.lineTo(cx + 28, cy + 26);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.stroke();

        // Glowing Front Heat Shield Tile Cap
        ctx.strokeStyle = reentry.thermalOverloadRisk ? '#FCA5A5' : '#FB923C';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx + 12, cy, 30, -0.82, 0.82);
        ctx.stroke();
        ctx.lineWidth = 1.5;

        // Radio Blackout Indicator (pulsing antenna wave blocked by ionized plasma)
        if (reentry.radioBlackoutActive) {
          ctx.fillStyle = '#EF4444';
          ctx.font = '700 10px monospace';
          ctx.fillText('✖ S-BAND RADIO BLACKOUT (PLASMA IONIZED)', cx - 108, cy - 72);
        } else {
          ctx.fillStyle = '#00FF66';
          ctx.font = '600 10px monospace';
          ctx.fillText('✓ TELEMETRY LINK CLEAR', cx - 64, cy - 72);
        }

        const stripTop = h - 50;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 34);
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.45)';
        ctx.strokeRect(16, stripTop, w - 32, 34);
        ctx.fillStyle = reentry.thermalOverloadRisk ? '#EF4444' : '#FBBF24';
        ctx.font = '600 9.5px monospace';
        ctx.fillText(
          `HEAT FLUX ${Math.round(reentry.peakHeatFluxWCm2)} W/cm² · STAGNATION ${Math.round(reentry.stagnationTempK).toLocaleString()} K · PEAK G = ${reentry.peakDecelerationG.toFixed(1)} g`,
          24,
          stripTop + 21
        );
      } else if (subTab === 'deep-propulsion') {
        const leftX = w * 0.3;
        const cy = h * 0.48;

        // Left: Spacecraft + Thruster Plume (Ion vs NERVA vs Chemical vs Solar Sail)
        if (deepPropType === 'solar-sail') {
          // Giant Diamond Mirror Sail + Sun Photon Beams
          ctx.fillStyle = '#FBBF24';
          drawAdditiveGlowDot(ctx, 48, cy, 34, '251, 191, 36', 0.85);
          for (let ray = -3; ray <= 3; ray++) {
            const pX = 64 + ((t * 95 + Math.abs(ray) * 35) % (leftX - 55));
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.5)';
            ctx.beginPath();
            ctx.moveTo(pX, cy + ray * 18);
            ctx.lineTo(pX + 24, cy + ray * 18);
            ctx.stroke();
          }
          ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(leftX + 12, cy - 68);
          ctx.lineTo(leftX + 32, cy);
          ctx.lineTo(leftX + 12, cy + 68);
          ctx.lineTo(leftX - 4, cy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          const isIon = deepPropType === 'hall-ion';
          const isNerva = deepPropType === 'nerva';
          const plumeRgb = isIon ? '0, 229, 255' : isNerva ? '168, 85, 247' : '251, 146, 60';
          const plumeLen = isIon ? 145 : isNerva ? 120 : 88;
          for (let p = 0; p < 18; p++) {
            const frac = ((t * 1.9 + p * 0.17) % 1);
            const px = leftX - 24 - frac * plumeLen;
            const py = cy + Math.sin(t * 8 + p) * (isIon ? 8 + frac * 14 : 6 + frac * 18);
            drawAdditiveGlowDot(ctx, px, py, isIon ? 9 : 13, plumeRgb, 0.72 * (1 - frac));
          }
          // Probe Bus + Solar/Reactor Wings
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(leftX + 4, cy - 58, 22, 42);
          ctx.fillRect(leftX + 4, cy + 16, 22, 42);
          ctx.fillStyle = '#CBD5E1';
          ctx.fillRect(leftX - 18, cy - 16, 48, 32);
          ctx.fillStyle = '#475569';
          ctx.fillRect(leftX - 28, cy - 10, 10, 20);
        }

        // Right Half: Earth -> Mars Low-Thrust Spiral / Transfer Map
        const sunX = w * 0.74;
        const sunY = h * 0.46;
        drawAdditiveGlowDot(ctx, sunX, sunY, 26, '251, 191, 36', 0.9);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        ctx.beginPath();
        ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.4)';
        ctx.beginPath();
        ctx.arc(sunX, sunY, 90, 0, Math.PI * 2);
        ctx.stroke();

        // Spiral Trajectory Arc
        const spiralPts: { x: number; y: number }[] = [];
        const loops = deepPropType === 'hall-ion' || deepPropType === 'solar-sail' ? 1.8 : 0.55;
        for (let i = 0; i <= 40; i++) {
          const u = i / 40;
          const r = 52 + u * 38;
          const ang = -Math.PI * 0.5 + u * Math.PI * loops;
          spiralPts.push({ x: sunX + Math.cos(ang) * r, y: sunY + Math.sin(ang) * r });
        }
        drawPhosphorCurve(ctx, spiralPts, '#00FF66', 2);
        const shipIdx = Math.floor(((t * 0.35) % 1) * (spiralPts.length - 1));
        drawAdditiveGlowDot(ctx, spiralPts[shipIdx].x, spiralPts[shipIdx].y, 9, '0, 229, 255', 0.95);

        ctx.fillStyle = '#38BDF8';
        ctx.font = '600 9px monospace';
        ctx.fillText('EARTH (1 AU)', sunX - 30, sunY + 64);
        ctx.fillStyle = '#F97316';
        ctx.fillText('MARS (1.52 AU)', sunX - 36, sunY + 104);

        const stripTop = h - 50;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 34);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(16, stripTop, w - 32, 34);
        ctx.fillStyle = '#00E5FF';
        ctx.font = '600 9.5px monospace';
        ctx.fillText(
          `${deepProp.thrusterName.toUpperCase()} · Isp=${deepPropType === 'solar-sail' ? '∞ (PHOTON)' : `${deepProp.ispSec} s`} · Δv=${deepProp.deltaVKmS.toFixed(1)} km/s · MARS TRANSIT ~${Math.round(deepProp.marsTransitDays)}d`,
          24,
          stripTop + 21
        );
      } else if (subTab === 'landing') {
        // === REUSABLE BOOSTER PROPULSIVE RE-LANDING & MECHAZILLA CHOPSTICKS CATCH ===
        const spec = landing.vehicleSpec;
        const isTowerCatch = spec.recoveryMethod === 'MECHAZILLA CHOPSTICKS';
        const groundY = h - 68;
        const padX = isTowerCatch ? w * 0.44 : w * 0.5;
        const topSkyY = 66;
        const catchArmY = groundY - 74;
        const contactBaseY = isTowerCatch ? catchArmY + 12 : groundY - 8;

        // 1. Atmospheric Entry Layer Backdrop & Crosswind Shear Arrows
        const windArrows = Math.max(0, Math.min(4, Math.floor(landingWindMs / 6)));
        for (let wa = 0; wa < windArrows; wa++) {
          const wy = 92 + wa * 46;
          const wx = ((t * (18 + landingWindMs * 1.4) + wa * 140) % (w - 80)) + 28;
          drawVectorArrow(ctx, wx, wy, wx + 28, wy, 'rgba(56, 189, 248, 0.35)', 1.2, 5);
        }

        // 2. Landing Infrastructure: Starbase Mechazilla Tower OR Autonomous Ocean Droneship
        if (isTowerCatch) {
          const towerX = padX + 54;
          // Starbase Orbit Mount Pedestal
          ctx.fillStyle = '#1E293B';
          ctx.strokeStyle = '#64748B';
          ctx.lineWidth = 1.6;
          ctx.fillRect(padX - 38, groundY - 22, 76, 22);
          ctx.strokeRect(padX - 38, groundY - 22, 76, 22);

          // Main Steel Lattice Integration Tower
          ctx.fillStyle = '#0F172A';
          ctx.strokeStyle = '#94A3B8';
          ctx.fillRect(towerX, groundY - 178, 32, 178);
          ctx.strokeRect(towerX, groundY - 178, 32, 178);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
          ctx.beginPath();
          for (let seg = 0; seg < 7; seg++) {
            const sy = groundY - seg * 25;
            ctx.moveTo(towerX, sy);
            ctx.lineTo(towerX + 32, sy - 25);
            ctx.moveTo(towerX + 32, sy);
            ctx.lineTo(towerX, sy - 25);
          }
          ctx.stroke();

          // Mechazilla Hydraulic Catch Carriage & Sweeping Chopsticks Arms
          const armCloseFrac = dp > 0.72 && landing.catchSuccess ? Math.min(1, (dp - 0.72) / 0.18) : 0;
          const armSpread = 22 - armCloseFrac * 12;
          ctx.fillStyle = '#F59E0B';
          ctx.fillRect(towerX - 4, catchArmY - 12, 40, 14);
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(towerX, catchArmY - 6);
          ctx.lineTo(padX - 24, catchArmY - armSpread * 0.2);
          ctx.moveTo(towerX, catchArmY - 2);
          ctx.lineTo(padX - 24, catchArmY + armSpread * 0.55);
          ctx.stroke();
          ctx.lineWidth = 1.5;

          drawCanvasTag(ctx, towerX + 16, groundY - 190, 'MECHAZILLA TOWER', '#FBBF24', 'center');
        } else {
          // Ocean Waves + ASDS Autonomous Droneship / Jacklyn Barge Deck
          const swell = Math.sin(t * 2.1) * 2.5;
          ctx.fillStyle = 'rgba(14, 116, 144, 0.25)';
          ctx.fillRect(20, groundY + 4, w - 40, 18);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.beginPath();
          for (let ox = 20; ox <= w - 20; ox += 16) {
            const oy = groundY + 4 + Math.sin(ox * 0.05 + t * 2.5) * 2.2;
            if (ox === 20) ctx.moveTo(ox, oy);
            else ctx.lineTo(ox, oy);
          }
          ctx.stroke();

          ctx.fillStyle = '#1E293B';
          ctx.strokeStyle = '#00E5FF';
          ctx.lineWidth = 1.8;
          ctx.fillRect(padX - 88, groundY - 8 + swell * 0.4, 176, 14);
          ctx.strokeRect(padX - 88, groundY - 8 + swell * 0.4, 176, 14);
          ctx.fillStyle = '#FBBF24';
          ctx.fillRect(padX - 24, groundY - 9 + swell * 0.4, 48, 2.5);
          drawCanvasTag(
            ctx,
            padX,
            groundY + 12,
            spec.recoveryMethod === 'JACKLYN BARGE PAD' ? 'JACKLYN SEA BARGE' : 'ASDS DRONESHIP',
            '#38BDF8',
            'center'
          );
        }

        // Concrete / Steel Ground Horizon
        ctx.fillStyle = '#09111E';
        ctx.fillRect(16, groundY + 16, w - 32, 4);

        // 3. Kinematic Trajectory Curve (Descent Deceleration Profile reactive to Wind, Throttle & Failure)
        const easeDecel = 1 - Math.pow(1 - Math.min(1, dp / 0.94), 2.15);
        const crashDrop = !landing.catchSuccess && dp > 0.85 ? (dp - 0.85) * 44 : 0;
        const shipCenterY = topSkyY + easeDecel * (contactBaseY - 38 - topSkyY) + crashDrop;
        const windDriftPx = (landingWindMs / 25) * 26 * (1 - easeDecel * 0.4);
        const driftScale = (landing.lateralDriftM / 3.0) * 24 + windDriftPx;
        const shipCenterX =
          padX -
          22 * (1 - easeDecel) +
          (landing.catchSuccess ? Math.sin(dp * Math.PI) * windDriftPx * 0.35 : easeDecel * driftScale);

        // Dynamic Attitude: Belly-Flop Flip + Crosswind Lean + Impact Tip-Over on Hard Crash
        const windTiltRad = (landingWindMs / 28) * 0.14 * (1 - dp * 0.5);
        let rotRad = 0;
        if (spec.hasBellyFlopFlip) {
          if (dp < 0.42) rotRad = Math.PI * 0.48 + windTiltRad;
          else if (dp < 0.64) rotRad = Math.PI * 0.48 * (1 - (dp - 0.42) / 0.22) + windTiltRad;
          else rotRad = (landing.tvcGimbalDeg * Math.PI) / 180 * (1 - dp) * 0.65 + windTiltRad;
        } else {
          rotRad = ((landing.tvcGimbalDeg * Math.PI) / 180) * (1 - Math.max(0, (dp - 0.7) / 0.3)) * 0.75 + windTiltRad;
        }
        if (!landing.catchSuccess && dp > 0.88) {
          rotRad += Math.min(0.65, (dp - 0.88) * 4.5) * (landing.lateralDriftM >= 0 ? 1 : -1);
        }

        // Laser Altimeter Radar Cone beneath Vehicle
        if (dp < 0.92) {
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.28)';
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(shipCenterX, shipCenterY + 20);
          ctx.lineTo(padX - 12, groundY - 8);
          ctx.moveTo(shipCenterX, shipCenterY + 20);
          ctx.lineTo(padX + 12, groundY - 8);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Draw Vehicle + Flaps / Grid Fins + Legs + Gimbaled Engine Plume
        ctx.save();
        ctx.translate(shipCenterX, shipCenterY);
        ctx.rotate(rotRad);

        const bodyH = spec.id === 'starship-sh' ? 76 : spec.id === 'new-glenn' ? 66 : 58;
        const bodyW = spec.diameterM >= 7 ? 17 : 11;

        // Fuselage Stainless / Carbon-Composite Body
        const bodyGrad = ctx.createLinearGradient(-bodyW / 2, 0, bodyW / 2, 0);
        if (spec.id === 'neutron') {
          bodyGrad.addColorStop(0, '#334155');
          bodyGrad.addColorStop(0.5, '#64748B');
          bodyGrad.addColorStop(1, '#0F172A');
        } else if (spec.hasBellyFlopFlip) {
          bodyGrad.addColorStop(0, '#111827'); // Black silica heat tiles side
          bodyGrad.addColorStop(0.55, '#E2E8F0');
          bodyGrad.addColorStop(1, '#94A3B8');
        } else {
          bodyGrad.addColorStop(0, '#94A3B8');
          bodyGrad.addColorStop(0.5, '#F8FAFC');
          bodyGrad.addColorStop(1, '#475569');
        }
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.4;
        ctx.fillRect(-bodyW / 2, -bodyH / 2, bodyW, bodyH);
        ctx.strokeRect(-bodyW / 2, -bodyH / 2, bodyW, bodyH);

        // Nosecone for Starship Upper Stage OR Top Interstage + Deployed Grid Fins for Boosters
        if (spec.hasBellyFlopFlip) {
          ctx.beginPath();
          ctx.moveTo(-bodyW / 2, -bodyH / 2);
          ctx.quadraticCurveTo(0, -bodyH / 2 - 22, bodyW / 2, -bodyH / 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Forward & Aft Aerodynamic Flaps
          ctx.fillStyle = '#334155';
          ctx.fillRect(-bodyW / 2 - 6, -bodyH / 2 + 4, 6, 12);
          ctx.fillRect(bodyW / 2, -bodyH / 2 + 4, 6, 12);
          ctx.fillRect(-bodyW / 2 - 8, bodyH / 2 - 18, 8, 16);
          ctx.fillRect(bodyW / 2, bodyH / 2 - 18, 8, 16);
        } else {
          // Deployed Waffle Grid Fins at top of booster
          ctx.fillStyle = '#0F172A';
          ctx.strokeStyle = '#00E5FF';
          ctx.lineWidth = 1.2;
          ctx.fillRect(-bodyW / 2 - 9, -bodyH / 2 + 5, 9, 6);
          ctx.strokeRect(-bodyW / 2 - 9, -bodyH / 2 + 5, 9, 6);
          ctx.fillRect(bodyW / 2, -bodyH / 2 + 5, 9, 6);
          ctx.strokeRect(bodyW / 2, -bodyH / 2 + 5, 9, 6);
        }

        // Deploying Carbon Landing Legs (Falcon 9, New Glenn, Neutron)
        if (!isTowerCatch) {
          const legDeploy = dp > 0.66 ? Math.min(1, (dp - 0.66) / 0.2) : 0;
          const legAng = 0.12 + legDeploy * 0.82;
          ctx.strokeStyle = '#E2E8F0';
          ctx.lineWidth = 2.4;
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(side * (bodyW / 2), bodyH / 2 - 4);
            ctx.lineTo(
              side * (bodyW / 2 + Math.sin(legAng) * 18),
              bodyH / 2 - 4 + Math.cos(legAng * 0.65) * 14
            );
            ctx.stroke();
          }
          ctx.lineWidth = 1.4;
        }

        // Upper RCS Cold-Gas Nitrogen Thruster Puffs fighting Crosswind Shear
        if (dp > 0.15 && dp < 0.9 && Math.abs(landingWindMs) >= 4) {
          const rcsSide = landingWindMs >= 0 ? 1 : -1;
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.75)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(rcsSide * (bodyW / 2), -bodyH / 2 + 12);
          ctx.lineTo(rcsSide * (bodyW / 2 + 14 + Math.abs(landingWindMs) * 0.5 + Math.sin(t * 24) * 3), -bodyH / 2 + 9);
          ctx.stroke();
        }

        // Active Propulsive Landing Burn Engine Plume (scales dynamically with throttle & shuts down on fuel exhaustion!)
        const fuelCutOff = landing.outcome === 'FUEL EXHAUSTED MID-AIR' && dp > 0.74;
        const engineFiring = dp >= 0.38 && dp <= 0.94 && !fuelCutOff;
        if (engineFiring) {
          const tvcTilt = (landing.tvcGimbalDeg * Math.PI) / 180 * 0.72;
          ctx.save();
          ctx.translate(0, bodyH / 2);
          ctx.rotate(-tvcTilt);
          const throttleNorm = Math.max(0.25, landingThrottlePct / 100);
          const plumeLen = 28 + throttleNorm * 54 + Math.sin(t * 28) * 5;
          drawAdditiveGlowDot(ctx, 0, 8, 12 + throttleNorm * 10, spec.flameRgb, 0.95);
          const diamonds = Math.max(2, Math.round(2 + throttleNorm * 4));
          for (let d = 1; d <= diamonds; d++) {
            const py = (d / (diamonds + 0.5)) * plumeLen;
            const alpha = Math.max(0.2, 1 - d * (0.8 / (diamonds + 1)));
            drawAdditiveGlowDot(ctx, 0, py, (7 + throttleNorm * 6) * alpha, spec.flameRgb, alpha);
          }
          ctx.restore();
        } else if (fuelCutOff) {
          drawAdditiveGlowDot(ctx, 0, bodyH / 2 + 8, 12, '148, 163, 184', 0.45);
        }
        ctx.restore();

        // Pad / Deck Backwash Spray (Catch Success) OR Impact Shockwave + Debris Sparks (Crash!)
        if (dp > 0.76 && dp < 0.96 && landing.catchSuccess) {
          const sprayY = isTowerCatch ? groundY - 22 : groundY - 8;
          for (const dir of [-1, 1]) {
            const sx = padX + dir * (16 + ((dp - 0.76) * 260));
            drawAdditiveGlowDot(ctx, sx, sprayY, 12, '226, 232, 240', 0.55);
          }
        } else if (!landing.catchSuccess && dp > 0.87) {
          const blastProg = (dp - 0.87) / 0.13;
          ctx.strokeStyle = `rgba(244, 63, 94, ${Math.max(0.1, 1 - blastProg)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(shipCenterX, groundY - 4, 18 + blastProg * 68, 6 + blastProg * 18, 0, 0, Math.PI * 2);
          ctx.stroke();
          drawAdditiveGlowDot(ctx, shipCenterX, groundY - 10, 26, '249, 115, 22', 0.75);
        }

        // Terminal Status Banner inside Sky (Touchdown Lock OR RUD Alert)
        const remFrac = Math.max(0, 1 - easeDecel);
        const curAltM = Math.round(landingIgniteAltM * remFrac);
        const curSpdMs = Math.round(
          dp < 0.38
            ? landingEntrySpeedMs
            : landing.touchdownSpeedMs + (landingEntrySpeedMs - landing.touchdownSpeedMs) * remFrac
        );

        drawCanvasTag(
          ctx,
          18,
          44,
          `ALT: ${curAltM} m · V_z: -${curSpdMs} m/s · TVC: ${landing.tvcGimbalDeg.toFixed(1)}°`,
          '#00E5FF',
          'left',
          'rgba(0, 229, 255, 0.35)'
        );

        if (dp >= 0.88) {
          drawAdditiveGlowDot(
            ctx,
            padX,
            contactBaseY - 12,
            26,
            landing.catchSuccess ? '0, 255, 102' : '239, 68, 68',
            0.55
          );
          drawCanvasTag(
            ctx,
            padX,
            34,
            landing.catchSuccess
              ? `${landing.outcome} · ${landing.touchdownSpeedMs.toFixed(1)} m/s`
              : `${landing.outcome} (${landing.touchdownSpeedMs.toFixed(0)} m/s!)`,
            landing.catchSuccess ? '#00FF66' : '#FCA5A5',
            'center',
            landing.catchSuccess ? '#00FF66' : '#EF4444'
          );
        }

        const stripTop = h - 50;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(16, stripTop, w - 32, 34);
        ctx.strokeStyle = landing.catchSuccess ? 'rgba(0, 255, 102, 0.45)' : 'rgba(239, 68, 68, 0.55)';
        ctx.strokeRect(16, stripTop, w - 32, 34);
        ctx.fillStyle = landing.catchSuccess ? '#00FF66' : '#FCA5A5';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `${spec.vehicle.toUpperCase()} · SUICIDE BURN MIN: ${Math.round(landing.requiredIgnitionAltM)}m · TWR: ${landing.effectiveTwr.toFixed(2)}× · FUEL LEFT: ${landing.remainingFuelTons.toFixed(1)}t`,
          24,
          stripTop + 21
        );
      }

      // Top Left Telemetry Badge
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`PARTON × AEROSPACE CAD // ${subTab.toUpperCase()}`, 18, 22);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      cleanupVis();
    };
  }, [subTab, isPlaying, selectedEngine, clusterCount, throttlePct, rocket, mission, aero, mach, aoaDeg, jetCycle, payloadTons, selectedOrbit, selectedMixture, ofRatio, chamberPressureBar, expansionRatio, staticFire, reduceMotion, slingshotPlanetId, flybyAltKm, incomingVInfKmS, oberthBurnKmS, slingshot, reentryProfile, reentryVelKmS, reentryGammaDeg, reentryNoseM, reentry, deepPropType, reactorPowerKw, deepPropKg, deepDryKg, deepProp, landingVehicleId, landingIgniteAltM, landingEntrySpeedMs, landingThrottlePct, landingWindMs, landingReserveTons, landing]);

  const eli5 = ELI5_BY_AERO_TAB[subTab];

  return (
    <div className="space-y-5">
      {/* Focused Per-Mode Everyday ELI5 Card (Always Visible!) */}
      <Eli5Card
        betContextId="rocket-aero"
        title={eli5.title}
        analogy={eli5.analogy}
        keyPoints={eli5.points}
        whatToTry={eli5.prompt}
        citationLabel="NASA SP-125, Tsiolkovsky Equation, ISA Compressible Aero & Global Spaceflight Specs"
      />

      {/* Standalone Switcher if NOT embedded inside UniverseLawsLab */}
      {!embedded && (
        <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            {[
              { id: 'rockets' as const, label: 'Rocket & Payload Centre', icon: Rocket },
              { id: 'landing' as const, label: 'Starship Catch & Booster Re-Landing', icon: ArrowDownToLine },
              { id: 'test-stand' as const, label: 'Static Fire Propellant Stand', icon: FlaskConical },
              { id: 'slingshot' as const, label: 'Gravity Assist & Oberth Slingshot', icon: Compass },
              { id: 'reentry' as const, label: 'Re-entry Heat Shield Plasma', icon: Sparkles },
              { id: 'deep-propulsion' as const, label: 'Ion, Nuclear NERVA & Solar Sail', icon: Zap },
              { id: 'jets' as const, label: 'Jet Engines (Fan -> Scramjet)', icon: Flame },
              { id: 'aero' as const, label: 'Supersonic Wind Tunnel', icon: Wind },
            ].map((t) => {
              const Icon = t.icon;
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id)}
                  className={`px-3 py-2 border-2 border-black inline-flex items-center gap-1.5 cursor-pointer ${
                    active ? 'bg-cern-cyan text-black font-semibold' : 'bg-canvas-sub text-text-secondary hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
          <FidelityBadge type="ANALYTIC" />
        </div>
      )}

      {/* Global Rocket Centre + Payload Centre Selection Matrix */}
      {subTab === 'rockets' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Engine Picker (7 cols) */}
          <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-white font-semibold flex items-center gap-1.5">
                <Rocket className="w-3.5 h-3.5 text-cern-cyan" />
                <span>Rocket Centre — Global Engine Catalog (USA · India · Europe · Japan · China)</span>
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
              {ROCKET_ENGINES.map((eng) => {
                const active = eng.id === engineId;
                return (
                  <button
                    key={eng.id}
                    type="button"
                    onClick={() => {
                      setEngineId(eng.id);
                      if (eng.id === 'merlin-1d') { setClusterCount(9); setPropellantTons(505); }
                      else if (eng.id === 'raptor-3') { setClusterCount(9); setPropellantTons(1200); }
                      else if (eng.id === 'f-1') { setClusterCount(5); setPropellantTons(2150); }
                      else if (eng.id === 'ce-20') { setClusterCount(2); setPropellantTons(180); }
                      else if (eng.id === 'sce-200') { setClusterCount(3); setPropellantTons(560); }
                      else { setClusterCount(4); setPropellantTons(450); }
                      triggerLaunchSequence();
                    }}
                    className={`p-2 border-2 border-black text-left cursor-pointer transition-colors duration-150 ${
                      active
                        ? 'bg-cern-cyan text-black font-semibold shadow-[2px_2px_0px_#000]'
                        : 'bg-canvas-sub text-text-secondary hover:text-white hover:bg-canvas-raised'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] opacity-85">
                      <span>{eng.agency} · {eng.country}</span>
                      <span>{eng.chamberPressureMpa} MPa</span>
                    </div>
                    <div className="text-xs font-bold mt-0.5">{eng.name}</div>
                    <div className="text-[10px] opacity-80 truncate">{eng.vehicle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payload Centre Picker (5 cols) */}
          <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-white font-semibold flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-emerald-400" />
                <span>Payload Centre &amp; Target Orbit</span>
              </span>
              <span className="text-[10px] text-emerald-400">{payloadTons.toFixed(1)}t Payload</span>
            </div>
            <div className="grid grid-cols-1 gap-1.5 text-[11px] font-mono">
              {PAYLOAD_CATALOG.map((p) => {
                const active = p.id === payloadId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPayloadId(p.id);
                      setPayloadTons(p.massTons);
                      if (p.id === 'chandrayaan-3') setOrbitId('lunar');
                      else if (p.id === 'jwst') setOrbitId('gto');
                      else setOrbitId('leo');
                      triggerLaunchSequence();
                    }}
                    className={`px-2.5 py-1.5 border border-black text-left cursor-pointer flex items-center justify-between ${
                      active ? 'bg-emerald-400 text-black font-semibold' : 'bg-canvas-sub text-text-secondary hover:text-white'
                    }`}
                  >
                    <span className="truncate pr-2">{p.name}</span>
                    <span className="shrink-0 font-bold">{p.massTons} t</span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 pt-1 text-[10px] font-mono">
              {ORBIT_TARGETS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setOrbitId(o.id)}
                  className={`py-1.5 px-1 border border-black uppercase cursor-pointer ${
                    orbitId === o.id ? 'bg-[#FFE600] text-black font-bold' : 'bg-canvas-sub text-white'
                  }`}
                >
                  {o.id} ({o.requiredDeltaVKmS})
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Reusable Booster Recovery Fleet Matrix */}
      {subTab === 'landing' && (
        <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-white font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cern-cyan" />
              <span>Reusable Booster Fleet — Mechazilla Tower Catch, Belly-Flop Flip &amp; Sea Barge Landings</span>
            </span>
            <span className="text-[10px] text-emerald-400">
              {landing.vehicleSpec.agency} · {landing.vehicleSpec.recoveryMethod}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-xs font-mono">
            {REUSABLE_LANDING_VEHICLES.map((v) => {
              const active = v.id === landingVehicleId;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setLandingVehicleId(v.id);
                    setLandingIgniteAltM(v.defaultIgniteAltM);
                    setLandingEntrySpeedMs(v.defaultEntrySpeedMs);
                    setLandingReserveTons(v.defaultReserveTons);
                    setLandingThrottlePct(v.id === 'falcon-9' ? 92 : 78);
                    triggerLandingSequence();
                  }}
                  className={`p-2.5 border-2 border-black text-left cursor-pointer transition-colors duration-150 ${
                    active
                      ? 'bg-cern-cyan text-black font-semibold shadow-[2px_2px_0px_#000]'
                      : 'bg-canvas-sub text-text-secondary hover:text-white hover:bg-canvas-raised'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] opacity-85">
                    <span>{v.agency}</span>
                    <span>{v.dryMassTons}t Dry</span>
                  </div>
                  <div className="text-xs font-bold mt-0.5 truncate">{v.vehicle}</div>
                  <div className="text-[10px] opacity-80 truncate">{v.stageLabel}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Static Fire Propellant Mixture Matrix */}
      {subTab === 'test-stand' && (
        <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-white font-semibold flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5 text-cern-cyan" />
              <span>Propellant Recipe Selector — Static-Fire Chemistry Test Bed</span>
            </span>
            <span className="text-[10px] text-emerald-400">Optimal O/F = {selectedMixture.optimalOfRatio} · Stoich = {selectedMixture.stoichOfRatio}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
            {PROPELLANT_MIXTURES.map((mix) => {
              const active = mix.id === mixtureId;
              return (
                <button
                  key={mix.id}
                  type="button"
                  onClick={() => {
                    setMixtureId(mix.id);
                    setOfRatio(mix.optimalOfRatio);
                  }}
                  className={`p-2.5 border-2 border-black text-left cursor-pointer transition-colors duration-150 ${
                    active
                      ? 'bg-cern-cyan text-black font-semibold shadow-[2px_2px_0px_#000]'
                      : 'bg-canvas-sub text-text-secondary hover:text-white hover:bg-canvas-raised'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] opacity-85">
                    <span>{mix.category}</span>
                    <span>Peak c* {mix.peakCStarMs} m/s</span>
                  </div>
                  <div className="text-xs font-bold mt-0.5">{mix.name}</div>
                  <div className="text-[10px] opacity-80 truncate">{mix.examples}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main 2-Column Interactive Aerospace Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Sliders, Controls & Quantitative Chart */}
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          {subTab === 'rockets' && (
            <>
              <ThresholdSlider
                label="Booster Engine Cluster Count"
                value={clusterCount}
                min={1}
                max={33}
                step={1}
                unit="×"
                onChange={setClusterCount}
                zones={[
                  { upTo: 3, label: 'Upper / Small', tone: 'discovery', meaning: `Cluster thrust = ${Math.round(mission.clusterThrustSlKn).toLocaleString()} kN.` },
                  { upTo: 33, label: 'Heavy Lifter', tone: 'nominal', meaning: `Pad TWR = ${mission.liftoffTwr.toFixed(2)}× (Falcon 9 uses 9×; Super Heavy uses 33×!).` },
                ]}
              />
              <ThresholdSlider
                label="Custom Payload Mass (Fairing)"
                value={payloadTons}
                min={0.5}
                max={120}
                step={0.5}
                unit="t"
                onChange={setPayloadTons}
                thresholdValue={Math.max(1, Math.round(mission.maxRecommendedPayloadTons))}
                thresholdLabel="Max Orbit Cap"
                zones={[
                  { upTo: Math.max(1, mission.maxRecommendedPayloadTons), label: 'Orbit Ready', tone: 'nominal', meaning: `Leaves ${mission.payloadFractionPct.toFixed(1)}% payload fraction cleanly below limit.` },
                  { upTo: 120, label: 'Overweight!', tone: 'critical', meaning: 'Payload exceeds rocket Δv or TWR budget—add more engines/fuel!' },
                ]}
              />
              <ThresholdSlider
                label="Nozzle Altitude (Expansion Check)"
                value={altitudeKm}
                min={0}
                max={100}
                step={2}
                unit="km"
                onChange={setAltitudeKm}
                thresholdValue={25}
                thresholdLabel="Upper Air"
                zones={[
                  { upTo: 9, label: 'Sea Level', tone: 'caution', meaning: 'Dense air squeezes plume into visible Mach shock diamonds!' },
                  { upTo: 100, label: 'Vacuum Flare', tone: 'nominal', meaning: `Isp improves to ${Math.round(rocket.effectiveIspSec)} s in vacuum!` },
                ]}
              />
              <ThresholdSlider
                label="Engine Throttle"
                value={throttlePct}
                min={30}
                max={109}
                step={2}
                unit="%"
                onChange={setThrottlePct}
                zones={[
                  { upTo: 109, label: 'Throttle Active', tone: 'nominal', meaning: `Chamber runs at ${Math.round(rocket.massFlowKgS)} kg/s mass flow.` },
                ]}
              />
            </>
          )}

          {subTab === 'landing' && (
            <>
              <ThresholdSlider
                label="Suicide-Burn Ignition Altitude"
                value={landingIgniteAltM}
                min={300}
                max={3500}
                step={50}
                unit="m"
                onChange={setLandingIgniteAltM}
                thresholdValue={Math.round(landing.requiredIgnitionAltM)}
                thresholdLabel="Min Suicide Burn"
                zones={[
                  {
                    upTo: Math.max(300, Math.round(landing.requiredIgnitionAltM) - 1),
                    label: 'Ignited Too Low!',
                    tone: 'critical',
                    meaning: `Vehicle slams into deck at ${landing.touchdownSpeedMs.toFixed(1)} m/s—raise ignition height above ${Math.round(landing.requiredIgnitionAltM)} m!`,
                  },
                  {
                    upTo: 3500,
                    label: 'Safe Capture Window',
                    tone: 'nominal',
                    meaning: `Stops cleanly within ${landing.burnDurationSec.toFixed(1)} s with ${landing.remainingFuelTons.toFixed(1)}t fuel left.`,
                  },
                ]}
              />
              <ThresholdSlider
                label="Terminal Entry Speed (Pre-Burn)"
                value={landingEntrySpeedMs}
                min={60}
                max={280}
                step={5}
                unit="m/s"
                onChange={setLandingEntrySpeedMs}
                zones={[
                  {
                    upTo: 280,
                    label: 'Kinetic Energy',
                    tone: 'discovery',
                    meaning: `Requires ${Math.round(landing.requiredIgnitionAltM)} m minimum stopping distance at current throttle.`,
                  },
                ]}
              />
              <ThresholdSlider
                label="Landing Engine Throttle"
                value={landingThrottlePct}
                min={40}
                max={100}
                step={2}
                unit="%"
                onChange={setLandingThrottlePct}
                zones={[
                  {
                    upTo: 100,
                    label: `TWR ${landing.effectiveTwr.toFixed(2)}×`,
                    tone: landing.effectiveTwr >= 1.05 ? 'nominal' : 'critical',
                    meaning: `${Math.round(landing.landingThrustKn).toLocaleString()} kN braking thrust (peak ${landing.peakLandingG.toFixed(1)} g).`,
                  },
                ]}
              />
              <ThresholdSlider
                label="Crosswind Shear & Reserve Fuel"
                value={landingWindMs}
                min={0}
                max={30}
                step={1}
                unit="m/s"
                onChange={setLandingWindMs}
                thresholdValue={20}
                thresholdLabel="Catch Drift Limit"
                zones={[
                  {
                    upTo: 20,
                    label: 'TVC Gimbal Trim',
                    tone: 'nominal',
                    meaning: `Nozzles gimbal ${landing.tvcGimbalDeg.toFixed(1)}° into wind (lateral error ${landing.lateralDriftM.toFixed(2)} m).`,
                  },
                  {
                    upTo: 30,
                    label: 'Excess Lateral Drift',
                    tone: 'critical',
                    meaning: `Crosswind pushes booster ${landing.lateralDriftM.toFixed(2)} m off centerline!`,
                  },
                ]}
              />
              <ThresholdSlider
                label="Landing Propellant Tank Reserve"
                value={landingReserveTons}
                min={2}
                max={45}
                step={0.5}
                unit="t"
                onChange={setLandingReserveTons}
                thresholdValue={Math.max(2, Number(landing.propellantConsumedTons.toFixed(1)))}
                thresholdLabel="Burn Fuel Need"
                zones={[
                  {
                    upTo: 45,
                    label: landing.remainingFuelTons > 0 ? 'Margin OK' : 'Empty Tank!',
                    tone: landing.outcome === 'FUEL EXHAUSTED MID-AIR' ? 'critical' : 'nominal',
                    meaning: `Consumes ${landing.propellantConsumedTons.toFixed(1)}t over ${landing.burnDurationSec.toFixed(1)} s descent burn.`,
                  },
                ]}
              />
            </>
          )}

          {subTab === 'test-stand' && (
            <>
              <ThresholdSlider
                label="Oxidizer-to-Fuel Ratio (O/F)"
                value={ofRatio}
                min={selectedMixture.minOfRatio}
                max={selectedMixture.maxOfRatio}
                step={0.1}
                unit="O/F"
                onChange={setOfRatio}
                thresholdValue={selectedMixture.stoichOfRatio}
                thresholdLabel="Stoichiometric Burn"
                zones={[
                  { upTo: selectedMixture.optimalOfRatio * 0.87, label: 'Fuel-Rich Soot', tone: 'caution', meaning: 'Excess fuel cools the chamber & lowers soot molecular weight—good cooling film, lower thrust!' },
                  { upTo: selectedMixture.stoichOfRatio * 1.02, label: 'Peak c* Sweet Spot', tone: 'nominal', meaning: `Light exhaust gas maximizes Isp = ${Math.round(staticFire.ispVacSec)} s vac without melting chamber walls!` },
                  { upTo: selectedMixture.maxOfRatio, label: 'Ox-Rich Erosion!', tone: 'critical', meaning: 'Excess hot oxygen oxidizes & melts copper cooling channels—CRITICAL TEST ABORT!' },
                ]}
              />
              <ThresholdSlider
                label="Combustion Chamber Pressure (Pc)"
                value={chamberPressureBar}
                min={30}
                max={350}
                step={10}
                unit="bar"
                onChange={setChamberPressureBar}
                thresholdValue={330}
                thresholdLabel="330 bar Structural"
                zones={[
                  { upTo: 120, label: 'Gas-Generator', tone: 'discovery', meaning: 'Moderate chamber pressure (Merlin / Vulcain class).' },
                  { upTo: 330, label: 'Staged Combustion', tone: 'nominal', meaning: `Dense high-pressure burn packs ${Math.round(staticFire.thrustKn)} kN into compact nozzle bell!` },
                  { upTo: 350, label: 'Overpressure Risk', tone: 'critical', meaning: 'Raptor-3 territory (350 bar)—extreme hoop stress & cooling heat flux!' },
                ]}
              />
              <ThresholdSlider
                label="Nozzle Area Expansion Ratio (Ae/At)"
                value={expansionRatio}
                min={5}
                max={110}
                step={2}
                unit=":1"
                onChange={setExpansionRatio}
                zones={[
                  { upTo: 110, label: 'Expansion Tune', tone: 'nominal', meaning: `Mach ${staticFire.exhaustExitMach.toFixed(1)} exit flow · Vacuum Isp = ${Math.round(staticFire.ispVacSec)} s.` },
                ]}
              />
            </>
          )}

          {(subTab === 'jets' || subTab === 'aero') && (
            <>
              {subTab === 'jets' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] font-mono">
                  {(['turbofan', 'afterburner', 'ramjet', 'scramjet'] as JetCycleType[]).map((jc) => (
                    <button
                      key={jc}
                      type="button"
                      onClick={() => {
                        setJetCycle(jc);
                        if (jc === 'turbofan') setMach(0.85);
                        if (jc === 'afterburner') setMach(1.85);
                        if (jc === 'ramjet') setMach(3.2);
                        if (jc === 'scramjet') setMach(5.8);
                      }}
                      className={`py-2 px-1 border border-black uppercase cursor-pointer ${
                        jetCycle === jc ? 'bg-cern-cyan text-black font-semibold' : 'bg-canvas-sub text-white'
                      }`}
                    >
                      {jc}
                    </button>
                  ))}
                </div>
              )}

              <ThresholdSlider
                label="Flight Speed (Mach Number)"
                value={mach}
                min={0.25}
                max={7.5}
                step={0.05}
                unit="M"
                onChange={setMach}
                thresholdValue={1.0}
                thresholdLabel="Mach 1.0 Sound"
                zones={[
                  { upTo: 0.99, label: 'Subsonic', tone: 'nominal', meaning: 'Clean flow ahead of wings; zero sonic shock wave.' },
                  { upTo: 5.0, label: 'Supersonic', tone: 'discovery', meaning: `Breaks sound barrier with shock cone half-angle μ = ${aero.machConeDeg?.toFixed(1) ?? '--'}°.` },
                  { upTo: 7.5, label: 'Hypersonic', tone: 'critical', meaning: `Stagnation heating spikes nose temperature to ${Math.round(aero.stagnationTempK)} K!` },
                ]}
              />

              <ThresholdSlider
                label="Wing Angle of Attack (α)"
                value={aoaDeg}
                min={0}
                max={22}
                step={1}
                unit="°"
                onChange={setAoaDeg}
                thresholdValue={15}
                thresholdLabel="15° Stall!"
                zones={[
                  { upTo: 15, label: 'Attached Lift', tone: 'nominal', meaning: `Smooth airflow generates ${Math.round(aero.liftKn)} kN lift.` },
                  { upTo: 22, label: 'Aerodynamic Stall', tone: 'critical', meaning: 'Air separates violently off the wing—lift collapses!' },
                ]}
              />

              <ThresholdSlider
                label="Flight Altitude"
                value={jetAltKm}
                min={0}
                max={32}
                step={1}
                unit="km"
                onChange={setJetAltKm}
                zones={[
                  { upTo: 12, label: 'Dense Max-Q', tone: 'caution', meaning: `Dynamic air pressure = ${aero.dynamicPressureKpa.toFixed(1)} kPa.` },
                  { upTo: 32, label: 'Thin Stratosphere', tone: 'nominal', meaning: 'Thin air cuts drag steeply for efficient high-speed cruise!' },
                ]}
              />
            </>
          )}

          {subTab === 'slingshot' && (
            <>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 text-[10px] font-mono">
                {SLINGSHOT_PLANETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSlingshotPlanetId(p.id);
                      setFlybyAltKm(p.id === 'jupiter' ? 180000 : p.id === 'saturn' ? 120000 : 1200);
                    }}
                    className={`py-2 px-1 border border-black uppercase cursor-pointer ${
                      slingshotPlanetId === p.id ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
              <ThresholdSlider
                label="Flyby Periapsis Altitude"
                value={flybyAltKm}
                min={80}
                max={450000}
                step={200}
                unit="km"
                onChange={setFlybyAltKm}
                thresholdValue={120}
                thresholdLabel="120 km Atmosphere"
                zones={[
                  { upTo: 120, label: 'Impact Risk!', tone: 'critical', meaning: 'Probe grazes upper atmosphere—increase flyby altitude!' },
                  { upTo: 450000, label: 'Gravity Slingshot', tone: 'nominal', meaning: `Bend angle δ = ${slingshot.turningAngleDeg.toFixed(1)}° around ${slingshot.planetName}.` },
                ]}
              />
              <ThresholdSlider
                label="Incoming Excess Speed (v∞)"
                value={incomingVInfKmS}
                min={2.0}
                max={20.0}
                step={0.2}
                unit="km/s"
                onChange={setIncomingVInfKmS}
                zones={[
                  { upTo: 20, label: 'Hyperbolic Approach', tone: 'discovery', meaning: `Dives through periapsis at ${slingshot.periapsisSpeedKmS.toFixed(1)} km/s!` },
                ]}
              />
              <ThresholdSlider
                label="Periapsis Oberth Burn (Δv)"
                value={oberthBurnKmS}
                min={0.0}
                max={3.5}
                step={0.1}
                unit="km/s"
                onChange={setOberthBurnKmS}
                zones={[
                  { upTo: 3.5, label: 'Oberth Multiply', tone: 'nominal', meaning: `Oberth leverage = ${slingshot.oberthMultiplier.toFixed(2)}× boost! Total Δv = +${slingshot.heliocentricGainKmS.toFixed(2)} km/s.` },
                ]}
              />
            </>
          )}

          {subTab === 'reentry' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[10px] font-mono">
                {[
                  { id: 'leo-dragon' as const, label: 'LEO Dragon (7.8 km/s)', v: 7.8, g: 1.8, r: 2.0 },
                  { id: 'lunar-orion' as const, label: 'Lunar Orion (11.0 km/s)', v: 11.0, g: 4.2, r: 2.5 },
                  { id: 'mars-entry' as const, label: 'Mars CO2 Entry (6.2 km/s)', v: 6.2, g: 5.5, r: 3.2 },
                ].map((pr) => (
                  <button
                    key={pr.id}
                    type="button"
                    onClick={() => {
                      setReentryProfile(pr.id);
                      setReentryVelKmS(pr.v);
                      setReentryGammaDeg(pr.g);
                      setReentryNoseM(pr.r);
                    }}
                    className={`py-2 px-1.5 border border-black cursor-pointer ${
                      reentryProfile === pr.id ? 'bg-amber-300 text-black font-bold' : 'bg-canvas-sub text-white'
                    }`}
                  >
                    {pr.label}
                  </button>
                ))}
              </div>
              <ThresholdSlider
                label="Entry Velocity"
                value={reentryVelKmS}
                min={4.5}
                max={13.5}
                step={0.1}
                unit="km/s"
                onChange={setReentryVelKmS}
                thresholdValue={10.5}
                thresholdLabel="Lunar v³ Regime"
                zones={[
                  { upTo: 9.0, label: 'Orbital Return', tone: 'nominal', meaning: `Heat flux = ${Math.round(reentry.peakHeatFluxWCm2)} W/cm².` },
                  { upTo: 13.5, label: 'Extreme v³ Heating', tone: 'critical', meaning: `Bow-shock plasma temp hits ${Math.round(reentry.stagnationTempK).toLocaleString()} K!` },
                ]}
              />
              <ThresholdSlider
                label="Flight-Path Dive Angle (γ)"
                value={reentryGammaDeg}
                min={1.0}
                max={12.0}
                step={0.2}
                unit="°"
                onChange={setReentryGammaDeg}
                thresholdValue={6.5}
                thresholdLabel="Steep G Limit"
                zones={[
                  { upTo: 6.5, label: 'Corridor Safe', tone: 'nominal', meaning: `Peak deceleration = ${reentry.peakDecelerationG.toFixed(1)} g.` },
                  { upTo: 12.0, label: 'Over-G Risk', tone: 'critical', meaning: `Extreme ${reentry.peakDecelerationG.toFixed(1)} g load stresses crew & tiles!` },
                ]}
              />
              <ThresholdSlider
                label="Heat Shield Blunt Nose Radius (Rn)"
                value={reentryNoseM}
                min={0.5}
                max={5.0}
                step={0.1}
                unit="m"
                onChange={setReentryNoseM}
                zones={[
                  { upTo: 5.0, label: 'Blunt Bow Shock', tone: 'discovery', meaning: 'Wider nose pushes shock plasma away—cutting peak flux via 1/√Rn!' },
                ]}
              />
            </>
          )}

          {subTab === 'deep-propulsion' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] font-mono">
                {[
                  { id: 'hall-ion' as const, label: 'Hall Xenon Ion' },
                  { id: 'nerva' as const, label: 'Nuclear NERVA' },
                  { id: 'chemical' as const, label: 'Chemical Methalox' },
                  { id: 'solar-sail' as const, label: 'Solar Photon Sail' },
                ].map((dt) => (
                  <button
                    key={dt.id}
                    type="button"
                    onClick={() => setDeepPropType(dt.id)}
                    className={`py-2 px-1 border border-black cursor-pointer ${
                      deepPropType === dt.id ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'
                    }`}
                  >
                    {dt.label}
                  </button>
                ))}
              </div>
              <ThresholdSlider
                label="Power Supply / Thermal Flux"
                value={reactorPowerKw}
                min={15}
                max={1200}
                step={15}
                unit="kW"
                onChange={setReactorPowerKw}
                zones={[
                  { upTo: 1200, label: 'Active Power', tone: 'nominal', meaning: `Thrust = ${deepProp.thrustN.toFixed(2)} N · Mars trip ~${Math.round(deepProp.marsTransitDays)} days.` },
                ]}
              />
              <ThresholdSlider
                label="Propellant Tank / Sail Reserve"
                value={deepPropKg}
                min={200}
                max={5000}
                step={50}
                unit="kg"
                onChange={setDeepPropKg}
                zones={[
                  { upTo: 5000, label: 'Mass Fraction', tone: 'discovery', meaning: `Δv budget = ${deepProp.deltaVKmS.toFixed(1)} km/s.` },
                ]}
              />
              <ThresholdSlider
                label="Spacecraft Dry Bus Mass"
                value={deepDryKg}
                min={400}
                max={6000}
                step={100}
                unit="kg"
                onChange={setDeepDryKg}
                zones={[
                  { upTo: 6000, label: 'Bus Mass', tone: 'nominal', meaning: `Acceleration = ${deepProp.accelerationMmS2.toFixed(2)} mm/s².` },
                ]}
              />
            </>
          )}

          {/* Calibrated Quantitative Telemetry Chart */}
          <div className="p-2.5 bg-canvas-sub border border-black space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono">
              <span className="text-text-secondary font-semibold truncate">{curveSvg.title}</span>
              <span className="text-cern-cyan font-bold shrink-0">{curveSvg.legend}</span>
            </div>
            <svg viewBox="0 0 318 112" className="w-full h-32 bg-[#030712] border border-black block">
              <defs>
                <linearGradient id="rocket-chart-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#00E5FF" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {/* Calibrated Y grid & labels */}
              {[
                { y: 12, label: curveSvg.yLabels[2] },
                { y: 48, label: curveSvg.yLabels[1] },
                { y: 84, label: curveSvg.yLabels[0] },
              ].map((tk) => (
                <g key={tk.y}>
                  <line x1={44} y1={tk.y} x2={296} y2={tk.y} stroke="rgba(148,163,184,0.14)" strokeWidth="0.8" />
                  <text x={40} y={tk.y + 3} textAnchor="end" fill="#94A3B8" fontSize="7.5" fontFamily="monospace">{tk.label}</text>
                </g>
              ))}
              {/* Calibrated X grid & labels */}
              {[
                { x: 44, label: curveSvg.xLabels[0], anchor: 'start' as const },
                { x: 170, label: curveSvg.xLabels[1], anchor: 'middle' as const },
                { x: 296, label: curveSvg.xLabels[2], anchor: 'end' as const },
              ].map((tk) => (
                <g key={tk.x}>
                  <line x1={tk.x} y1={12} x2={tk.x} y2={84} stroke="rgba(148,163,184,0.12)" strokeWidth="0.8" />
                  <text x={tk.x} y={98} textAnchor={tk.anchor} fill="#94A3B8" fontSize="7.5" fontFamily="monospace">{tk.label}</text>
                </g>
              ))}
              <rect x={44} y={12} width={252} height={72} fill="none" stroke="rgba(0,229,255,0.35)" strokeWidth="1" />
              <g transform="translate(30, 0)">
                <path d={`${curveSvg.path} L 266 84 L 14 84 Z`} fill="url(#rocket-chart-fill)" />
                {curveSvg.threshY !== null && (
                  <>
                    <line x1={14} y1={curveSvg.threshY} x2={266} y2={curveSvg.threshY} stroke="#00FF66" strokeWidth="1" strokeDasharray="3 3" />
                    <text
                      x={262}
                      y={curveSvg.threshY < 26 ? curveSvg.threshY + 10 : curveSvg.threshY - 4}
                      textAnchor="end"
                      fill="#00FF66"
                      fontSize="7.5"
                      fontFamily="monospace"
                      stroke="#030712"
                      strokeWidth="3"
                      paintOrder="stroke"
                    >
                      {curveSvg.threshLabel}
                    </text>
                  </>
                )}
                <line x1={curveSvg.dotX} y1={12} x2={curveSvg.dotX} y2={84} stroke="rgba(255,230,0,0.32)" strokeWidth="0.9" strokeDasharray="2 2" />
                <path d={curveSvg.path} fill="none" stroke="#00E5FF" strokeWidth="2.1" strokeLinecap="round" />
                <circle cx={curveSvg.dotX} cy={curveSvg.dotY} r="6" fill="rgba(255,230,0,0.22)" />
                <circle cx={curveSvg.dotX} cy={curveSvg.dotY} r="3.8" fill="#FFE600" stroke="#000" strokeWidth="1.2" />
              </g>
            </svg>
          </div>

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula
              tex={
                subTab === 'rockets'
                  ? '\\Delta v = I_{\\text{sp}}\\,g_0\\,\\ln\\left(\\frac{m_{\\text{wet}}}{m_{\\text{dry}}}\\right), \\qquad \\text{TWR} = \\frac{F_{\\text{cluster}}}{m_{\\text{pad}}\\,g_0}'
                  : subTab === 'landing'
                  ? 'h_{\\text{burn}} = \\frac{v_{\\text{entry}}^2}{2\\,a_{\\text{net}}}, \\qquad a_{\\text{net}} = \\frac{F\\cos\\theta_{\\text{TVC}} + D_{\\text{aero}}}{m} - g_0'
                  : subTab === 'test-stand'
                  ? 'c^* = \\frac{P_c\\,A_t}{\\dot{m}} \\propto \\sqrt{\\frac{T_c}{M_{\\text{mol}}}}, \\qquad I_{\\text{sp}} = \\frac{c^*\\,C_F}{g_0}'
                  : subTab === 'slingshot'
                  ? '\\sin\\left(\\frac{\\delta}{2}\\right) = \\frac{1}{1 + r_p v_\\infty^2 / \\mu}, \\qquad \\Delta KE \\propto v_p\\,\\Delta v_{\\text{burn}}'
                  : subTab === 'reentry'
                  ? 'q_{\\text{conv}} = k_{\\text{SG}}\\sqrt{\\frac{\\rho}{R_n}}\\,v^3, \\qquad g_{\\text{peak}} = \\frac{v_E^2\\sin\\gamma}{2 e H g_0}'
                  : subTab === 'deep-propulsion'
                  ? 'F_{\\text{ion}} = \\frac{2\\eta P}{g_0 I_{\\text{sp}}}, \\qquad I_{\\text{sp}} \\approx 3{,}000\\text{ s}'
                  : subTab === 'jets'
                  ? 'T_0 = T_a\\left(1 + \\frac{\\gamma - 1}{2}M^2\\right), \\qquad F = \\dot{m}(v_j - V)'
                  : '\\sin\\mu = \\frac{1}{M}, \\qquad L = \\tfrac{1}{2}\\rho V^2 A\\,C_L'
              }
              displayMode
            />
          </div>
        </div>

        {/* Right Dual-Pane Mission Canvas & Telemetry */}
        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-black text-xs font-mono">
              <span className="text-white font-semibold">
                {subTab === 'rockets' && `Mission Control: ${clusterCount}× ${selectedEngine.name} -> ${selectedPayload.name}`}
                {subTab === 'landing' && `Propulsive Recovery: ${landing.vehicleSpec.vehicle} (${landing.vehicleSpec.recoveryMethod})`}
                {subTab === 'test-stand' && `Static-Fire Stand: ${selectedMixture.name} @ O/F ${ofRatio.toFixed(2)} (${chamberPressureBar} bar)`}
                {subTab === 'slingshot' && `Interplanetary Slingshot: ${slingshot.planetName} Gravity Assist + Oberth`}
                {subTab === 'reentry' && `Heat-Shield Tunnel: ${reentry.profileLabel} (${reentryVelKmS.toFixed(1)} km/s)`}
                {subTab === 'deep-propulsion' && `Deep-Space Thruster Bench: ${deepProp.thrusterName}`}
                {subTab === 'jets' && `Compressible Air-Breathing Cycle (${jetCycle.toUpperCase()})`}
                {subTab === 'aero' && 'Supersonic Wind Tunnel & Shock Cone Analyzer'}
              </span>
              <div className="flex items-center gap-1.5">
                {subTab === 'rockets' && (
                  <button
                    type="button"
                    onClick={triggerLaunchSequence}
                    className="px-2.5 py-1 bg-cern-cyan hover:bg-sky-300 text-black font-semibold border border-black cursor-pointer inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Launch Mission Sequence</span>
                  </button>
                )}
                {subTab === 'landing' && (
                  <button
                    type="button"
                    onClick={triggerLandingSequence}
                    className="px-2.5 py-1 bg-cern-cyan hover:bg-sky-300 text-black font-semibold border border-black cursor-pointer inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Replay Descent &amp; Catch</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-white border border-black cursor-pointer inline-flex items-center gap-1"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
              </div>
            </div>

            <div className="border-2 border-black bg-[#03060D] overflow-hidden">
              <canvas ref={canvasRef} className="w-full h-[390px] block" />
            </div>

            {/* 4 Telemetry Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
              {subTab === 'rockets' ? (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Liftoff TWR ({Math.round(mission.padTotalMassTons)}t)</span>
                    <span className={mission.canLiftoffPad ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                      {mission.liftoffTwr.toFixed(2)}× {mission.canLiftoffPad ? 'CLIMB' : 'NO LIFT'}
                    </span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">2-Stage Δv</span>
                    <span className="text-cern-cyan font-semibold">{mission.twoStageDeltaVKmS.toFixed(2)} km/s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Payload / Pad Mass</span>
                    <span className="text-white font-semibold">{mission.payloadFractionPct.toFixed(2)}%</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Mission Verdict</span>
                    <span className={mission.payloadDelivered ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'}>
                      {mission.payloadDelivered ? 'IN ORBIT' : 'NEED MORE Δv'}
                    </span>
                  </div>
                </>
              ) : subTab === 'landing' ? (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Min Suicide-Burn Alt</span>
                    <span className="text-cern-cyan font-semibold">{Math.round(landing.requiredIgnitionAltM)} m</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Touchdown Speed</span>
                    <span className={landing.touchdownSpeedMs <= 4.5 ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                      {landing.touchdownSpeedMs.toFixed(2)} m/s
                    </span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">TVC Gimbal / Drift</span>
                    <span className="text-white font-semibold">
                      {landing.tvcGimbalDeg.toFixed(1)}° · {landing.lateralDriftM.toFixed(2)} m
                    </span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Recovery Verdict</span>
                    <span className={landing.catchSuccess ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                      {landing.outcome}
                    </span>
                  </div>
                </>
              ) : subTab === 'test-stand' ? (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Vac / SL Specific Impulse</span>
                    <span className="text-cern-cyan font-semibold">
                      {Math.round(staticFire.ispVacSec)} / {Math.round(staticFire.ispSlSec)} s
                    </span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Static Thrust (ṁ={Math.round(staticFire.massFlowKgS)} kg/s)</span>
                    <span className="text-white font-semibold">{Math.round(staticFire.thrustKn).toLocaleString()} kN</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Char. Velocity c*</span>
                    <span className="text-amber-300 font-semibold">{Math.round(staticFire.cStarMs)} m/s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Burn Chemistry</span>
                    <span className={staticFire.chamberMeltWarning ? 'text-red-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                      {staticFire.chemistryRegime}
                    </span>
                  </div>
                </>
              ) : subTab === 'slingshot' ? (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Turn Angle (δ)</span>
                    <span className="text-cern-cyan font-semibold">{slingshot.turningAngleDeg.toFixed(1)}°</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Periapsis Speed</span>
                    <span className="text-white font-semibold">{slingshot.periapsisSpeedKmS.toFixed(2)} km/s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Oberth Gain Multiplier</span>
                    <span className="text-amber-300 font-semibold">{slingshot.oberthMultiplier.toFixed(2)}×</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Total Helio Δv</span>
                    <span className={slingshot.crashesIntoPlanet ? 'text-red-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                      +{slingshot.heliocentricGainKmS.toFixed(2)} km/s
                    </span>
                  </div>
                </>
              ) : subTab === 'reentry' ? (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Sutton-Graves Flux</span>
                    <span className="text-amber-300 font-semibold">{Math.round(reentry.peakHeatFluxWCm2)} W/cm²</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Bow-Shock Temp</span>
                    <span className="text-white font-semibold">{Math.round(reentry.stagnationTempK).toLocaleString()} K</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Peak G-Load</span>
                    <span className="text-cern-cyan font-semibold">{reentry.peakDecelerationG.toFixed(1)} g</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Flight Regime</span>
                    <span className={reentry.thermalOverloadRisk ? 'text-red-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                      {reentry.regime}
                    </span>
                  </div>
                </>
              ) : subTab === 'deep-propulsion' ? (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Exhaust Velocity</span>
                    <span className="text-cern-cyan font-semibold">
                      {deepPropType === 'solar-sail' ? 'c (Photons)' : `${deepProp.exhaustSpeedKmS.toFixed(1)} km/s`}
                    </span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Continuous Thrust</span>
                    <span className="text-white font-semibold">{deepProp.thrustN.toFixed(2)} N</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Mission Δv Budget</span>
                    <span className="text-emerald-400 font-semibold">{deepProp.deltaVKmS.toFixed(1)} km/s</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Est. Mars Transit</span>
                    <span className="text-amber-300 font-semibold">~{Math.round(deepProp.marsTransitDays)} Days</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Airspeed</span>
                    <span className="text-cern-cyan font-semibold">{Math.round(aero.airspeedKmh).toLocaleString()} km/h</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Wing Lift / Drag</span>
                    <span className="text-white font-semibold">{aero.liftToDragRatio.toFixed(1)} L/D</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Stagnation Temp</span>
                    <span className="text-amber-300 font-semibold">{Math.round(aero.stagnationTempK)} K</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Mach Cone / State</span>
                    <span className={aero.stalled ? 'text-red-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                      {aero.stalled ? 'STALLED' : aero.machConeDeg ? `${aero.machConeDeg.toFixed(1)}° CONE` : 'SUBSONIC'}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Aerospace Mission Verdict */}
            <div
              className={`p-3 border-2 border-black text-xs font-sans flex items-start gap-2 ${
                (subTab === 'rockets' && !mission.payloadDelivered) ||
                (subTab === 'landing' && !landing.catchSuccess) ||
                (subTab === 'test-stand' && staticFire.chamberMeltWarning) ||
                (subTab === 'slingshot' && slingshot.crashesIntoPlanet) ||
                (subTab === 'reentry' && reentry.thermalOverloadRisk) ||
                (subTab === 'aero' && aero.stalled) ||
                (subTab === 'jets' && aero.jetEfficiencyPct < 30)
                  ? 'bg-amber-950/85 text-amber-100'
                  : 'bg-emerald-950/85 text-emerald-100'
              }`}
            >
              {(subTab === 'rockets' && !mission.payloadDelivered) ||
              (subTab === 'landing' && !landing.catchSuccess) ||
              (subTab === 'test-stand' && staticFire.chamberMeltWarning) ||
              (subTab === 'slingshot' && slingshot.crashesIntoPlanet) ||
              (subTab === 'reentry' && reentry.thermalOverloadRisk) ||
              (subTab === 'aero' && aero.stalled) ||
              (subTab === 'jets' && aero.jetEfficiencyPct < 30) ? (
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <div>
                <strong className="font-mono block mb-0.5">
                  {subTab === 'rockets' &&
                    (mission.payloadDelivered
                      ? `Orbit Achieved: ${payloadTons.toFixed(1)}t Payload Deployed to ${selectedOrbit.label}!`
                      : `Payload Margin Short: Needs ${selectedOrbit.requiredDeltaVKmS} km/s (Current ${mission.twoStageDeltaVKmS.toFixed(1)} km/s)`)}
                  {subTab === 'landing' &&
                    (landing.catchSuccess
                      ? `${landing.outcome}: ${landing.vehicleSpec.vehicle} Recovered Safely (${landing.touchdownSpeedMs.toFixed(1)} m/s)!`
                      : `${landing.outcome}: Touchdown ${landing.touchdownSpeedMs.toFixed(1)} m/s / Drift ${landing.lateralDriftM.toFixed(1)} m`)}
                  {subTab === 'test-stand' &&
                    (staticFire.chamberMeltWarning
                      ? `TEST STAND ABORT ALERT: Oxidizer-Rich / Overpressure Chamber Melt Risk (${Math.round(staticFire.chamberTempK)} K)`
                      : `Nominal Static Fire Complete: ${selectedMixture.name} @ ${Math.round(staticFire.thrustKn)} kN`)}
                  {subTab === 'slingshot' &&
                    (slingshot.crashesIntoPlanet
                      ? `GRAZE ALERT: Altitude ${flybyAltKm} km dips inside ${slingshot.planetName}'s atmosphere!`
                      : `${slingshot.planetName} Flyby Successful: +${slingshot.heliocentricGainKmS.toFixed(2)} km/s Free Solar Gain!`)}
                  {subTab === 'reentry' &&
                    (reentry.thermalOverloadRisk
                      ? `ABLATION / G-LIMIT WARNING: ${reentry.peakDecelerationG.toFixed(1)} g / ${Math.round(reentry.peakHeatFluxWCm2)} W/cm²!`
                      : `Heat Shield Holding Nominal (${reentry.regime})`)}
                  {subTab === 'deep-propulsion' && `${deepProp.thrusterName}: ${deepProp.deltaVKmS.toFixed(1)} km/s Interplanetary Budget`}
                  {subTab === 'jets' && `${jetCycle.toUpperCase()} Regime Analysis`}
                  {subTab === 'aero' && (aero.stalled ? 'Wing Stall Warning (>15° AoA)' : 'Compressible Flow & Sonic Shock Check')}
                </strong>
                <span>
                  {subTab === 'rockets' &&
                    `${selectedEngine.agency} ${selectedEngine.name}: ${selectedPayload.summary} Payload accounts for just ${mission.payloadFractionPct.toFixed(2)}% of the ${Math.round(mission.padTotalMassTons)}t total pad stack!`}
                  {subTab === 'landing' &&
                    `${landing.vehicleSpec.summary} Required burn start ${Math.round(landing.requiredIgnitionAltM)} m vs set ${landingIgniteAltM} m (${landing.burnDurationSec.toFixed(1)} s burn, ${landing.propellantConsumedTons.toFixed(1)}t propellant used, ${landing.peakLandingG.toFixed(1)} g peak).`}
                  {subTab === 'test-stand' &&
                    `${selectedMixture.description} At O/F = ${ofRatio.toFixed(2)} and ${chamberPressureBar} bar, choked mass flow is ${Math.round(staticFire.massFlowKgS)} kg/s with ${staticFire.shockDiamondCount} visible Mach shock diamonds.`}
                  {subTab === 'slingshot' &&
                    `Bending ${slingshot.turningAngleDeg.toFixed(1)}° around ${slingshot.planetName} converts planetary orbital velocity into +${slingshot.heliocentricGainKmS.toFixed(2)} km/s heliocentric Δv (${slingshot.oberthMultiplier.toFixed(2)}× Oberth burn leverage).`}
                  {subTab === 'reentry' &&
                    `At ${reentry.peakHeatingAltitudeKm.toFixed(1)} km altitude, Sutton-Graves flux peaks at ${Math.round(reentry.peakHeatFluxWCm2)} W/cm² with ${Math.round(reentry.stagnationTempK).toLocaleString()} K ionized air.`}
                  {subTab === 'deep-propulsion' &&
                    `Mass ratio ${deepProp.massRatio.toFixed(2)} yields ${deepProp.deltaVKmS.toFixed(1)} km/s total Δv at ${deepProp.accelerationMmS2.toFixed(2)} mm/s² acceleration toward Mars (~${Math.round(deepProp.marsTransitDays)} days).`}
                  {subTab === 'jets' && aero.jetOperationalNote}
                  {subTab === 'aero' &&
                    `At Mach ${mach.toFixed(2)} and ${jetAltKm} km altitude, dynamic Max-Q pressure is ${aero.dynamicPressureKpa.toFixed(1)} kPa and stagnation temp reaches ${Math.round(aero.stagnationTempK)} K.`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black text-[11px] font-mono text-text-muted">
            <Link href="/learn?tab=glossary&term=tsiolkovsky-rocket" className="text-cern-cyan hover:underline flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> Open Rocketry &amp; Aerodynamics Glossary
            </Link>
            <span>2-Stage Rocket Equation &amp; Payload Centre live in @cern-x/sim-core</span>
          </div>
        </div>
      </div>
    </div>
  );
};
