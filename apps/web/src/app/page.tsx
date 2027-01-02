import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { buildRouteMetadata, DEFAULT_DESCRIPTION, DEFAULT_TITLE } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  path: '/',
  absoluteTitle: true,
});
import { HeroBeamTunnel } from '@/components/home/HeroBeamTunnel';
import { Value } from '@/components/provenance/Value';
import { InlineMathText } from '@/components/ui/MathFormula';
import { BeginnerWelcomeCard } from '@/components/ui/BeginnerWelcomeCard';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { NumberTicker, GsapStaggerSection, SpotlightMotionCard } from '@/components/motion/CernMotionPrimitives';

const SectionLoader = () => (
  <div className="w-full h-56 bg-canvas-sub border-2 border-black shadow-[4px_4px_0px_#000] flex items-center justify-center font-mono text-xs text-cern-cyan">
    LOADING INTERACTIVE MODULE...
  </div>
);

const SiteOrchestratorStrip = dynamic(() => import('@/components/navigation/SiteOrchestratorStrip').then((m) => m.SiteOrchestratorStrip), { loading: SectionLoader });
const TechnicalTermDeck = dynamic(() => import('@/components/ui/TechTermInfo').then((m) => m.TechnicalTermDeck), { loading: SectionLoader });

const HomeLivePhysicsBench = dynamic(() => import('@/components/home/HomeLivePhysicsBench').then((m) => m.HomeLivePhysicsBench), { loading: SectionLoader });
const ScaleUniverseExplorer = dynamic(() => import('@/components/home/ScaleUniverseExplorer').then((m) => m.ScaleUniverseExplorer), { loading: SectionLoader });
const ProtonJourneyStepper = dynamic(() => import('@/components/home/ProtonJourneyStepper').then((m) => m.ProtonJourneyStepper), { loading: SectionLoader });
const RingMap = dynamic(() => import('@/components/home/RingMap').then((m) => m.RingMap), { loading: SectionLoader });
const PipelineView = dynamic(() => import('@/components/pipeline/PipelineView').then((m) => m.PipelineView), { loading: SectionLoader });
import {
  Compass,
  Cpu,
  Layers,
  Database,
  ArrowRight,
  ShieldCheck,
  Zap,
  Activity,
  Atom,
  Server,
  Radio,
  ExternalLink,
  GitBranch,
  Crown,
  EyeOff,
  Rocket,
  Telescope,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="w-full flex flex-col space-y-12 px-4 lg:px-8 py-6 max-w-7xl mx-auto">
      {/* 1. Main Signature Hero: 27km LHC Superconducting Beamline Tunnel (<LightTunnel />) */}
      <section className="w-full">
        <HeroBeamTunnel />
      </section>

      {/* 1.5 Interactive Playground-First Gateway (3 Signature Modes) */}
      <section aria-label="Primary Interactive Entry Modes" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/studio"
          className="p-4 bg-canvas-surface border-3 border-black shadow-[5px_5px_0px_#00FF66] hover:bg-canvas-raised hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-2 group"
        >
          <div className="flex items-center justify-between">
            <span className="px-2 py-0.5 bg-[#00FF66] text-black font-mono text-[10px] font-black uppercase border border-black">
              NEW · FREE-FORM SANDBOX
            </span>
            <ArrowRight className="w-4 h-4 text-[#00FF66] group-hover:translate-x-1 transition-transform" />
          </div>
          <div>
            <h2 className="text-base font-display font-black text-white">Multiphysics &amp; Universe Studio</h2>
            <p className="text-xs font-sans text-text-secondary mt-0.5">
              Drag protons, electrodes, magnets &amp; Schwarzschild black holes on one canvas with live vector fields &amp; time-scrubbing.
            </p>
          </div>
        </Link>

        <Link
          href="/simulations?module=sweep-oscilloscope"
          className="p-4 bg-canvas-surface border-3 border-black shadow-[5px_5px_0px_#FFE600] hover:bg-canvas-raised hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-2 group"
        >
          <div className="flex items-center justify-between">
            <span className="px-2 py-0.5 bg-[#FFE600] text-black font-mono text-[10px] font-black uppercase border border-black">
              RESEARCH INSTRUMENT
            </span>
            <ArrowRight className="w-4 h-4 text-[#FFE600] group-hover:translate-x-1 transition-transform" />
          </div>
          <div>
            <h2 className="text-base font-display font-black text-white">Oscilloscope &amp; Parameter Sweep</h2>
            <p className="text-xs font-sans text-text-secondary mt-0.5">
              Sweep energy, luminosity, or Δv across 6 models with dual phosphor curves, dy/dx slope, and OLS R² fits.
            </p>
          </div>
        </Link>

        <Link
          href="/simulations"
          className="p-4 bg-canvas-surface border-3 border-black shadow-[5px_5px_0px_#00E5FF] hover:bg-canvas-raised hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-2 group"
        >
          <div className="flex items-center justify-between">
            <span className="px-2 py-0.5 bg-cern-cyan text-black font-mono text-[10px] font-black uppercase border border-black">
              45 INTERACTIVE LABS
            </span>
            <ArrowRight className="w-4 h-4 text-cern-cyan group-hover:translate-x-1 transition-transform" />
          </div>
          <div>
            <h2 className="text-base font-display font-black text-white">Complete Simulation Directory</h2>
            <p className="text-xs font-sans text-text-secondary mt-0.5">
              LHC 3D collisions, NASA Solar System, chemistry suite, quantum qubits, rockets, and Marvel/DC real-physics hubs.
            </p>
          </div>
        </Link>
      </section>

      {/* 2. Real-Time Operational Telemetry & Physics Constants Ribbon */}
      <section className="space-y-3">
        <div className="flex items-center justify-between pb-1">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-cern-cyan" strokeWidth={1.5} />
            <span className="text-xs font-mono font-medium text-text-secondary">
              CERN Control Centre · Operational Baselines
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/portfolio"
              className="text-xs font-mono text-cern-cyan hover:text-white font-medium flex items-center gap-1.5 px-2.5 py-0.5 border border-black bg-canvas-surface shadow-[1px_1px_0px_#000] transition-colors"
            >
              <span>Recruiter &amp; Live Benchmarks</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
            <span className="text-xs font-mono text-emerald-400 font-medium hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 border border-black bg-canvas-surface shadow-[1px_1px_0px_#000] tabular-nums">
              <span className="w-2 h-2 bg-emerald-400" aria-hidden="true" />
              Cryogenics 1.9 K nominal
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <SpotlightMotionCard className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000]">
            <span className="text-xs font-mono text-text-muted block font-medium">Run 3 beam energy</span>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <NumberTicker value={6.8} decimals={1} suffix=" TeV" className="text-2xl font-mono font-semibold text-cern-cyan tabular-nums" />
              <Value manifestId="lhc-nominal-beam-energy-run3" value="Ref" />
            </div>
            <span className="text-[11px] font-mono text-text-muted block mt-1.5 tabular-nums">13.6 TeV center-of-mass</span>
          </SpotlightMotionCard>

          <SpotlightMotionCard delay={0.04} className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000]">
            <span className="text-xs font-mono text-text-muted block font-medium">Main dipole field</span>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <NumberTicker value={8.33} decimals={2} suffix=" T" className="text-2xl font-mono font-semibold text-white tabular-nums" />
              <Value manifestId="lhc-dipole-field-nominal" value="Ref" />
            </div>
            <span className="text-[11px] font-mono text-text-muted block mt-1.5">Nb-Ti superconducting coil</span>
          </SpotlightMotionCard>

          <SpotlightMotionCard delay={0.08} className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000]">
            <span className="text-xs font-mono text-text-muted block font-medium">Higgs boson mass</span>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <NumberTicker value={125.25} decimals={2} suffix=" GeV" className="text-2xl font-mono font-semibold text-white tabular-nums" />
              <Value manifestId="higgs-boson-mass-pdg" value="PDG" />
            </div>
            <span className="text-[11px] font-mono text-text-muted block mt-1.5 tabular-nums">PDG 2024 reference</span>
          </SpotlightMotionCard>

          <SpotlightMotionCard delay={0.12} className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000]">
            <span className="text-xs font-mono text-text-muted block font-medium">TriggerMind AMS</span>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <NumberTicker value={3.339} decimals={3} className="text-2xl font-mono font-semibold text-white tabular-nums" />
              <Value manifestId="triggermind-xgboost-benchmark" value="Lab" />
            </div>
            <span className="text-[11px] font-mono text-text-muted block mt-1.5">XGBoost L1 benchmark</span>
          </SpotlightMotionCard>
        </div>
      </section>

      {/* 2.2 Beginner-Friendly Orientation Card & End-to-End ELI5 Overview */}
      <BeginnerWelcomeCard />
      <Eli5Card
        betContextId="home"
        title="ELI5: How PARTON Turns Real CERN Accelerators, Detectors & Rockets Into Playable Science"
        analogy="CERN works like a 27 km atomic race-and-camera machine underground, and PARTON puts that entire pipeline on your screen: smash protons near light speed, catch invisible debris inside 3D onion detectors, sort 40 million flashes per second with AI, and explore Rockets & Black Holes with exact physics formulas."
        keyPoints={[
          'Toggle ELI5 in the top bar anytime, or switch between 101 (Plain English), BSc (College), and PhD (Research Equations).',
          'Every live readout on this page runs pure @cern-x/sim-core equations tested against CERN Design Reports and PDG 2024 tolerances.',
        ]}
        whatToTry="Drag any slider in the Instant Multi-Physics Workbench below to compute real beam rigidity, 5σ discoveries, rockets, and black holes live!"
        citationLabel="PARTON End-to-End Interactive Guide"
      />

      {/* 2.5 End-to-End Interactive Guided Tour: Journey of a Single Proton */}
      <ProtonJourneyStepper />

      {/* 3. Signature Component 1: Interactive Ring Map */}
      <section className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-3 border-black pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-mono font-medium bg-canvas-raised text-cern-cyan border-2 border-black shadow-[2px_2px_0px_#000]">
                Module 01
              </span>
              <h2 className="text-xl font-display font-semibold text-white">
                The CERN Accelerator Complex
              </h2>
            </div>
            <p className="text-xs text-text-secondary mt-1 font-sans">
              Explore the multi-tier injector chain from the Hydrogen bottle through Linac4, PSB, PS, SPS, to the LHC.
            </p>
          </div>
          <Link
            href="/accelerators"
            className="px-3.5 py-2 bg-canvas-surface hover:bg-canvas-raised text-white border-2 border-black shadow-[3px_3px_0px_#000] text-xs font-mono font-medium flex items-center gap-1.5 self-start sm:self-auto transition-[transform,background-color] duration-150 active:translate-x-px active:translate-y-px"
          >
            <span>Accelerators guide</span>
            <ArrowRight className="w-3.5 h-3.5 text-cern-cyan" strokeWidth={1.5} />
          </Link>
        </div>
        <RingMap />
      </section>

      {/* 4. Signature Component 2: End-to-End Scientific Pipeline */}
      <section className="space-y-3 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-3 border-black pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-mono font-medium bg-canvas-raised text-cern-cyan border-2 border-black shadow-[2px_2px_0px_#000]">
                Module 02
              </span>
              <h2 className="text-xl font-display font-semibold text-white">
                End-to-End Scientific Pipeline
              </h2>
            </div>
            <p className="text-xs text-text-secondary mt-1 font-sans">
              Trace the trajectory of raw proton bunches through collisions, sensors, triggers, exascale storage, to peer-reviewed discovery.
            </p>
          </div>
          <Link
            href="/open-data"
            className="px-3.5 py-2 bg-canvas-surface hover:bg-canvas-raised text-white border-2 border-black shadow-[3px_3px_0px_#000] text-xs font-mono font-medium flex items-center gap-1.5 self-start sm:self-auto transition-[transform,background-color] duration-150 active:translate-x-px active:translate-y-px"
          >
            <span>Open Data explorer</span>
            <ArrowRight className="w-3.5 h-3.5 text-cern-cyan" strokeWidth={1.5} />
          </Link>
        </div>
        <PipelineView />
      </section>

      {/* 4.35 Logarithmic Scale of the Universe Explorer (10^-35 m -> 10^27 m) */}
      <ScaleUniverseExplorer />

      {/* 4.5 Instant Multi-Physics Live @cern-x/sim-core Sandbox */}
      <HomeLivePhysicsBench />

      {/* 4.75 End-to-End Cross-Platform Concept Orchestrator */}
      <SiteOrchestratorStrip />

      {/* 5. Core Domain Exploration Hub Grid */}
      <section className="space-y-4 pt-4">
        <div>
          <span className="text-xs font-mono text-cern-cyan font-medium">
            Scientific domains &amp; laboratories
          </span>
          <h2 className="text-2xl font-display font-semibold text-white mt-0.5">
            Interactive Research Hubs
          </h2>
          <p className="text-xs text-text-secondary font-sans">
            Direct access to quantitative simulators, detector twins, machine learning benchmarks, and computing architectures.
          </p>
        </div>

        <GsapStaggerSection className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Accelerators Card */}
          <Link
            href="/accelerators"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Zap className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">Physics sim</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  Accelerators &amp; Beam Physics
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  <InlineMathText text="Relativistic kinematics, magnetic rigidity $B\rho$, RF cavity acceleration, and bunch crossing luminosity modeling." />
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>7 accelerators documented</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Detector Twins Card */}
          <Link
            href="/detectors"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Layers className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">Digital twin</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  ATLAS &amp; CMS Detector Twins
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Layered subsystem cutaways, sensor ionization filters, and real CERN Open Data 13 TeV collision event displays.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>Real 13 TeV collision events</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* AI Lab Card */}
          <Link
            href="/ai-lab"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Cpu className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">Benchmark</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  AI Lab &amp; LHC-TriggerMind
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Reproducible ML benchmark on public ATLAS simulation data comparing inference latency,
                  memory footprint, and AMS.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>Research experiment #001</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Computing & WLCG Card */}
          <Link
            href="/computing"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Server className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">Exascale</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  WLCG Grid &amp; Data Centre
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Discrete-event queuing simulator of Tier-0/1/2 pipelines, multi-gigabit replication,
                  link failover, and HL-LHC storage.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>170+ distributed tier nodes</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Discovery Exercise Card */}
          <Link
            href="/simulations?module=discovery"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Activity className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">5-sigma lab</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  Discovery Exercise Lab
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Interactive diphoton resonance fitting, continuous background estimation, and Asimov
                  significance calculations.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>5-sigma threshold lab</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Learn & Glossary Card */}
          <Link
            href="/learn"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Atom className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">Dictionary</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  Physics Glossary &amp; Particles
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  3-tier explanations (Beginner, Undergrad, Researcher) and PDG 2024 particle properties
                  and Standard Model decay trees.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>PDG 2024 verified properties</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Feynman S-Matrix & Cloud Chamber Card */}
          <Link
            href="/simulations?module=feynman"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <GitBranch className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">S-matrix + tracks</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  Feynman Lab &amp; Cloud Chamber
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Build Standard Model reactions with live conservation validation and fire live particles
                  through a 60 FPS magnetic vapor chamber.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>QED, Z⁰ pole &amp; cyclotron tracks</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Higgs Symmetry Breaking Card */}
          <Link
            href="/simulations?module=higgs-ewsb"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Crown className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">Origin of mass</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  Higgs Symmetry Lab
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Cool the Big Bang universe below 159.5 GeV to watch spontaneous electroweak symmetry breaking
                  switch on particle masses.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>V(φ) potential &amp; Yukawa tuning</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Dark Matter & Hadron Therapy Card */}
          <Link
            href="/simulations?module=dark-matter"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">Frontier BSM</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  Dark Matter CAST &amp; Mono-Jet Lab
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Tune a 9-Tesla solar axion telescope via helium Primakoff resonance and reconstruct
                  missing transverse energy dark matter recoils.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>Axions &amp; LHC recoil imbalance</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Complete CERN Projects & 3D Complex Atlas Card */}
          <Link
            href="/projects"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Compass className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">3D site atlas</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  All CERN Projects &amp; 3D Tunnel Map
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  3D underground LHC + 91 km FCC ring topology and complete directory of 22 CERN
                  facilities, WWW history, ROOT, Geant4, and spin-offs.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>22 projects &amp; 3D geo-tunnels</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* 3D Standard Model & Mass Scale Lab Card */}
          <Link
            href="/simulations?module=sm-3d"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Atom className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">3D quantum</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  3D Standard Model Explorer
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Complete 17-particle table with live 3D quantum wave states, color-charge quark knots,
                  and Higgs Yukawa mass hierarchy visualization.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>Quarks, leptons, bosons &amp; Higgs</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* ISOLDE Nuclear & Medipix3 Spin-Off Card */}
          <Link
            href="/simulations?module=isolde"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Database className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">ISOLDE + spin-offs</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  ISOLDE Nuclear &amp; Medipix3 Labs
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Explore magic-shell isotopes on the Segrè chart, steer A/q beams through GPS dipole
                  magnets, and scan spectral color X-ray K-edges.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>Nuclear landscape &amp; RICH PID</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* All CERN Research (2026+ & Live arXiv) Card */}
          <Link
            href="/research"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Telescope className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-emerald-400">Up to 2026+</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  All CERN Research &amp; Live arXiv
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Run 3 Finale (~550 fb⁻¹), LS3 Nb₃Sn → HL-LHC (2030), 2026 FCC-ee Strategy, SHiP/BDF,
                  ALPHA-g, CAST, and real-time arXiv papers.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>10 active CERN frontiers</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Space, Solar System & Universe Laws Hub Card */}
          <Link
            href="/simulations?module=universe-laws&sub=solar-system"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Rocket className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">18 space labs</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  Solar System &amp; Deep Space Hub
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  NASA JPL Solar System Orrery, 2026 Spacecraft Fleet, Exoplanets, Supernovae,
                  Black Holes, Wormholes &amp; Lagrange L1–L5.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>18 Solar System &amp; GR Cosmos labs</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Rockets, Static Fire & Aerospace Hub Card */}
          <Link
            href="/simulations?module=rocket-aero"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Rocket className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-amber-300">Landing + 9 Engines</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  Rockets, Re-Landing &amp; Aero Hub
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Starship Mechazilla Catch &amp; Falcon 9 / New Glenn Re-Landing + Static-Fire LOX/LCH₄/RP-1
                  O/F test stand, jets &amp; Mach cones.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>Re-landing, launch &amp; propellant labs</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* CERN Frontiers, Quantum & Space Missions Hub Card */}
          <Link
            href="/simulations?module=cern-frontiers"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Radio className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-[#00FF66]">45 Sim Hubs + Studio</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  CERN Frontiers, Quantum &amp; Missions
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  FASER/SHiP neutrinos, NA62 kaons, CLOUD aerosols, Run 3/HL-LHC Event Player, ITER D-T fusion, Mars Porkchop, Artemis Moon &amp; Earth Seismic CFD.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>Explore 5 new scientific hubs</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Stark Industries & Avengers MCU Physics Card */}
          <Link
            href="/simulations?module=stark-arc-reactor"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Zap className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-text-muted">Sci-Fi → Real Physics</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  Stark Tech &amp; Avengers Physics
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Arc Reactor fusion CAD, Repulsor human lift-energy by kg, Vibranium kinetic wave
                  damping, Thor plasma arcs, and TVA Sacred Timeline.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>Interactive real-physics debunking</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Core Physics Bench (Hub #44) Card */}
          <Link
            href="/simulations?module=core-physics"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-cern-cyan transition-colors duration-150">
                  <Compass className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-cern-cyan">New Hub #44</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-cern-cyan transition-colors duration-150">
                  Core Physics Bench (4 CAD Labs)
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Build FODO quadrupole beamlines, trace Snell &amp; Michelson lasers, sweep Carnot/Otto PV loops, and tune Si/GaN LED bandgaps.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-cern-cyan pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>FODO, Optics, Thermo &amp; LEDs</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* DC Universe Hub Card */}
          <Link
            href="/simulations?module=dc-universe"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-sky-400 transition-colors duration-150">
                  <Activity className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-sky-400">9 Hero Labs</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-sky-400 transition-colors duration-150">
                  DC Universe Physics Hub
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Flash relativistic punches, Superman solar blackbody flux, Green Lantern 300 MW/N lasers, Aquaman trench &amp; Dr. Manhattan Cherenkov glow.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-sky-400 pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>Grade-1 blueprint CAD visuals</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>

          {/* Lab Notebook & Compare Workbench Card */}
          <Link
            href="/notebook"
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-px active:translate-y-px transition-[transform,border-color] duration-150 space-y-3 group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 flex items-center justify-center bg-canvas-raised border-2 border-black text-text-secondary group-hover:text-amber-300 transition-colors duration-150">
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-mono text-amber-300">Workspace Tools</span>
              </div>
              <div>
                <h3 className="text-base font-display font-semibold text-white group-hover:text-amber-300 transition-colors duration-150">
                  Lab Notebook &amp; Compare Mode
                </h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed font-sans">
                  Save snapshots from any lab with observation notes, export Markdown/PDF reports, and compare NbTi vs Nb₃Sn or Carnot vs Otto live.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-text-secondary group-hover:text-amber-300 pt-2 border-t-2 border-black flex items-center justify-between transition-colors duration-150">
              <span>Local snapshots &amp; exports</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" strokeWidth={1.5} />
            </div>
          </Link>
        </GsapStaggerSection>
      </section>

      {/* 5.5 Why PARTON Is Built to Be the Best Place to Learn Physics (SEO + Learner Roadmap + FAQ) */}
      <section aria-label="Physics learning methodology and FAQ" className="p-6 bg-canvas-sub border-2 border-black shadow-[4px_4px_0px_#000] space-y-5">
        <div className="space-y-1 border-b-2 border-black pb-3">
          <span className="text-xs font-mono text-[#FFE600] font-bold uppercase tracking-wider">
            Built for Curious Beginners, AP/BSc Students &amp; Physics Researchers
          </span>
          <h2 className="text-2xl font-display font-semibold text-white">
            Why Interactive Simulation Beats Passive Physics Lectures
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary font-sans max-w-3xl leading-relaxed">
            Instead of memorizing equations on static slides, PARTON lets you drive real differential and relativistic
            physics live—seeing intuition first (<strong className="text-amber-300">ELI5</strong>), verifying with exact
            math (<strong className="text-cern-cyan">101 / BSc / PhD</strong>), and testing mastery inside timed exams.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-sans text-xs">
          <div className="p-4 bg-canvas-surface border-2 border-black space-y-1.5">
            <div className="font-mono font-bold text-cern-cyan">01 · LEARN BY DOING</div>
            <h3 className="font-display font-semibold text-sm text-white">44 Real-Time Labs</h3>
            <p className="text-text-secondary leading-relaxed">
              Sweep LHC beam energy, fire CNOT Bell qubits, ignite ITER D–T fusion (Q ≥ 10), and fly Mars porkchop trajectories live.
            </p>
          </div>
          <div className="p-4 bg-canvas-surface border-2 border-black space-y-1.5">
            <div className="font-mono font-bold text-[#FFE600]">02 · ZERO PREREQUISITES</div>
            <h3 className="font-display font-semibold text-sm text-white">101 ELI5 → PhD Switcher</h3>
            <p className="text-text-secondary leading-relaxed">
              Every simulator, 51 glossary entries, and 19 animated equations switch instantly from plain-English analogies to research derivations.
            </p>
          </div>
          <div className="p-4 bg-canvas-surface border-2 border-black space-y-1.5">
            <div className="font-mono font-bold text-emerald-400">03 · PROVE YOUR SKILL</div>
            <h3 className="font-display font-semibold text-sm text-white">12 Missions &amp; 150s Exam</h3>
            <p className="text-text-secondary leading-relaxed">
              Pass quantitative physics puzzles—prevent magnet quenches, catch falling rockets, hit 5σ discovery—and earn an Operator Certificate.
            </p>
          </div>
          <div className="p-4 bg-canvas-surface border-2 border-black space-y-1.5">
            <div className="font-mono font-bold text-cern-magenta">04 · VERIFIED MATH</div>
            <h3 className="font-display font-semibold text-sm text-white">87 Automated Tests</h3>
            <p className="text-text-secondary leading-relaxed">
              Shared <code className="text-white">@cern-x/sim-core</code> TypeScript kernels validated against PDG 2024 constants and CERN Design Reports with open provenance tags.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <details className="p-3 bg-canvas-surface border-2 border-black text-xs group">
            <summary className="font-mono font-bold text-white cursor-pointer">
              What topics can I learn on PARTON without signing up or paying?
            </summary>
            <p className="text-text-secondary mt-2 leading-relaxed font-sans">
              Everything is 100% free and instant in your browser: CERN accelerators, ATLAS &amp; CMS 3D detectors, FASER/NA62/CLOUD, Feynman diagrams, Higgs symmetry breaking, 2-qubit CNOT Bloch spheres, ITER fusion, NASA Solar System orbits, Starship re-landing, black holes, twin double pendulums, and NACA airfoil stall dynamics.
            </p>
          </details>
          <details className="p-3 bg-canvas-surface border-2 border-black text-xs group">
            <summary className="font-mono font-bold text-white cursor-pointer">
              Where should a complete beginner vs. physics major start?
            </summary>
            <p className="text-text-secondary mt-2 leading-relaxed font-sans">
              Beginners should toggle <strong className="text-amber-300">ELI5</strong> in the top bar and open the{' '}
              <Link href="/learn" className="text-cern-cyan underline">51-term Glossary &amp; 19 Animated Formulas</Link>. Engineering and physics students can dive into{' '}
              <Link href="/simulations?module=mission-exam" className="text-cern-cyan underline">12 Quantitative Missions</Link> or{' '}
              <Link href="/portfolio" className="text-cern-cyan underline">Live CERN Benchmarks</Link>.
            </p>
          </details>
        </div>
      </section>

      {/* 6. Scientific Provenance & Verification Guarantee */}
      <section className="p-6 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 flex items-center justify-center bg-canvas-raised text-emerald-400 border-2 border-black shadow-[2px_2px_0px_#000]">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
            </span>
            <h3 className="font-display font-semibold text-lg text-white">
              Cryptographically Verified Scientific Provenance
            </h3>
          </div>
          <p className="text-xs text-text-secondary leading-relaxed font-sans">
            Every numeric constant and simulation boundary in PARTON is linked to an official CERN
            Design Report, Particle Data Group review, or CERN Open Data release. Click the provenance
            tag beside any parameter to inspect primary source citations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 font-mono text-xs">
          <Link
            href="/research"
            className="px-4 py-2.5 bg-cern-yellow hover:bg-[#ffe94d] text-black border-2 border-black shadow-[3px_3px_0px_#000] font-bold flex items-center gap-1.5 transition-colors duration-150 active:translate-x-px active:translate-y-px"
          >
            <span>All CERN Research</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
          <Link
            href="/portfolio"
            className="px-4 py-2.5 bg-emerald-400 hover:bg-emerald-300 text-black border-2 border-black shadow-[3px_3px_0px_#000] font-bold flex items-center gap-1.5 transition-colors duration-150 active:translate-x-px active:translate-y-px"
          >
            <span>CERN Tech Dossier</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
          <Link
            href="/methodology"
            className="px-4 py-2.5 bg-canvas-raised hover:bg-black text-white border-2 border-black shadow-[3px_3px_0px_#000] font-medium transition-colors duration-150 active:translate-x-px active:translate-y-px"
          >
            Methodology &amp; limits
          </Link>
          <a
            href="https://github.com/Premchandyadav369/CERN"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 bg-cern-cyan hover:bg-[#5df0ff] text-black border-2 border-black shadow-[3px_3px_0px_#000] font-semibold flex items-center gap-1.5 transition-colors duration-150 active:translate-x-px active:translate-y-px"
          >
            <span>Source code</span>
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
          </a>
        </div>
      </section>

      <TechnicalTermDeck contextId="page-home" heading="CERN Core Vocabulary (ⓘ Interactive Symbol Cards)" />
    </div>
  );
}
