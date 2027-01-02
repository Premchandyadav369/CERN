'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LabExportBar } from '@/components/ui/LabExportBar';
import { TechnicalTermDeck } from '@/components/ui/TechTermInfo';
import { BeginnerWelcomeCard } from '@/components/ui/BeginnerWelcomeCard';
import { SiteOrchestratorStrip } from '@/components/navigation/SiteOrchestratorStrip';
import { PhysicsBetArena } from '@/components/simulations/PhysicsBetArena';
import { useGlobalStore } from '@/lib/store';
import { handleTablistKeyDown } from '@/lib/a11y';
import {
  Zap,
  Gauge,
  Sparkles,
  Orbit,
  Atom,
  Flame,
  Rocket,
  Activity,
  Layers,
  Compass,
  Radio,
  BookOpen,
  HeartPulse,
  Box,
  GitBranch,
  CloudLightning,
  Crown,
  EyeOff,
  Magnet,
  Scan,
  Waves,
  Clock,
  Scissors,
  ZoomIn,
  Info,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Play,
  Search,
  X,
  Bot,
  Columns2,
  Star,
  Shuffle,
} from 'lucide-react';

const SimLoading = () => (
  <div className="w-full h-72 bg-canvas-sub border-3 border-black shadow-[6px_6px_0px_#000] flex flex-col items-center justify-center gap-2 font-mono text-xs text-cern-cyan">
    <div className="w-6 h-6 border-2 border-cern-cyan border-t-transparent rounded-full animate-spin" />
    <span>INITIALIZING INSTRUMENT CHUNK...</span>
  </div>
);

const LhcSimulator = dynamic(() => import('@/components/simulations/LhcSimulator').then((m) => m.LhcSimulator), { loading: SimLoading });
const TriggerLab = dynamic(() => import('@/components/simulations/TriggerLab').then((m) => m.TriggerLab), { loading: SimLoading });
const DiscoveryExercise = dynamic(() => import('@/components/simulations/DiscoveryExercise').then((m) => m.DiscoveryExercise), { loading: SimLoading });
const BeamOpticsSandbox = dynamic(() => import('@/components/simulations/BeamOpticsSandbox').then((m) => m.BeamOpticsSandbox), { loading: SimLoading });
const AntimatterSimulator = dynamic(() => import('@/components/simulations/AntimatterSimulator').then((m) => m.AntimatterSimulator), { loading: SimLoading });
const AwakeSimulator = dynamic(() => import('@/components/simulations/AwakeSimulator').then((m) => m.AwakeSimulator), { loading: SimLoading });
const AliceFlowSimulator = dynamic(() => import('@/components/simulations/AliceFlowSimulator').then((m) => m.AliceFlowSimulator), { loading: SimLoading });
const LhcbDecaySimulator = dynamic(() => import('@/components/simulations/LhcbDecaySimulator').then((m) => m.LhcbDecaySimulator), { loading: SimLoading });
const CrabCavitySimulator = dynamic(() => import('@/components/simulations/CrabCavitySimulator').then((m) => m.CrabCavitySimulator), { loading: SimLoading });
const FccSimulator = dynamic(() => import('@/components/simulations/FccSimulator').then((m) => m.FccSimulator), { loading: SimLoading });
const BraggPeakSimulator = dynamic(() => import('@/components/simulations/BraggPeakSimulator').then((m) => m.BraggPeakSimulator), { loading: SimLoading });
const FeynmanLab = dynamic(() => import('@/components/simulations/FeynmanLab').then((m) => m.FeynmanLab), { loading: SimLoading });
const CloudChamberSimulator = dynamic(() => import('@/components/simulations/CloudChamberSimulator').then((m) => m.CloudChamberSimulator), { loading: SimLoading });
const HiggsMechanismSimulator = dynamic(() => import('@/components/simulations/HiggsMechanismSimulator').then((m) => m.HiggsMechanismSimulator), { loading: SimLoading });
const DarkMatterHaloscope = dynamic(() => import('@/components/simulations/DarkMatterHaloscope').then((m) => m.DarkMatterHaloscope), { loading: SimLoading });
const StandardModelLab = dynamic(() => import('@/components/simulations/StandardModelLab').then((m) => m.StandardModelLab), { loading: SimLoading });
const IsoldeSimulator = dynamic(() => import('@/components/simulations/IsoldeSimulator').then((m) => m.IsoldeSimulator), { loading: SimLoading });
const MedipixRichSimulator = dynamic(() => import('@/components/simulations/MedipixRichSimulator').then((m) => m.MedipixRichSimulator), { loading: SimLoading });
const CosmicHistoryLab = dynamic(() => import('@/components/simulations/CosmicHistoryLab').then((m) => m.CosmicHistoryLab), { loading: SimLoading });
const LiveCollisionDirector = dynamic(() => import('@/components/simulations/LiveCollisionDirector').then((m) => m.LiveCollisionDirector), { loading: SimLoading });
const ParticleRaceSimulator = dynamic(() => import('@/components/simulations/ParticleRaceSimulator').then((m) => m.ParticleRaceSimulator), { loading: SimLoading });
const NeutrinoOscillationSimulator = dynamic(() => import('@/components/simulations/NeutrinoOscillationSimulator').then((m) => m.NeutrinoOscillationSimulator), { loading: SimLoading });
const LhcFillCockpitSimulator = dynamic(() => import('@/components/simulations/LhcFillCockpitSimulator').then((m) => m.LhcFillCockpitSimulator), { loading: SimLoading });
const TvaTimelineSimulator = dynamic(() => import('@/components/simulations/TvaTimelineSimulator').then((m) => m.TvaTimelineSimulator), { loading: SimLoading });
const TvaIntakeDeskSimulator = dynamic(() => import('@/components/simulations/TvaIntakeDeskSimulator').then((m) => m.TvaIntakeDeskSimulator), { loading: SimLoading });
const ArcMagnetSimulator = dynamic(() => import('@/components/simulations/ArcMagnetSimulator').then((m) => m.ArcMagnetSimulator), { loading: SimLoading });
const StarkArcReactorLab = dynamic(() => import('@/components/simulations/StarkArcReactorLab').then((m) => m.StarkArcReactorLab), { loading: SimLoading });
const AvengersMcuHub = dynamic(() => import('@/components/simulations/AvengersMcuHub').then((m) => m.AvengersMcuHub), { loading: SimLoading });
const DcUniverseHub = dynamic(() => import('@/components/simulations/DcUniverseHub').then((m) => m.DcUniverseHub), { loading: SimLoading });
const QuantumScaleZoomSimulator = dynamic(() => import('@/components/simulations/QuantumScaleZoomSimulator').then((m) => m.QuantumScaleZoomSimulator), { loading: SimLoading });
const MirrorDimensionLab = dynamic(() => import('@/components/simulations/MirrorDimensionLab').then((m) => m.MirrorDimensionLab), { loading: SimLoading });
const SpiderVertexLab = dynamic(() => import('@/components/simulations/SpiderVertexLab').then((m) => m.SpiderVertexLab), { loading: SimLoading });
const MonopoleArenaSimulator = dynamic(() => import('@/components/simulations/MonopoleArenaSimulator').then((m) => m.MonopoleArenaSimulator), { loading: SimLoading });
const BifrostHeavyIonSimulator = dynamic(() => import('@/components/simulations/BifrostHeavyIonSimulator').then((m) => m.BifrostHeavyIonSimulator), { loading: SimLoading });
const DetectorMaterialViewer = dynamic(() => import('@/components/detectors/DetectorMaterialViewer').then((m) => m.DetectorMaterialViewer), { loading: SimLoading });
const PeriodicTableLab = dynamic(() => import('@/components/simulations/PeriodicTableLab').then((m) => m.PeriodicTableLab), { loading: SimLoading });
const CreateNewElementLab = dynamic(() => import('@/components/simulations/CreateNewElementLab').then((m) => m.CreateNewElementLab), { loading: SimLoading });
const ChemistrySuiteLab = dynamic(() => import('@/components/simulations/ChemistrySuiteLab').then((m) => m.ChemistrySuiteLab), { loading: SimLoading });
const UniverseLawsLab = dynamic(() => import('@/components/simulations/UniverseLawsLab').then((m) => m.UniverseLawsLab), { loading: SimLoading });
const SolarSystemLab = dynamic(() => import('@/components/simulations/SolarSystemLab').then((m) => m.SolarSystemLab), { loading: SimLoading });
const RocketAeroLab = dynamic(() => import('@/components/simulations/RocketAeroLab').then((m) => m.RocketAeroLab), { loading: SimLoading });
const CernFrontiersLab = dynamic(() => import('@/components/simulations/CernFrontiersLab').then((m) => m.CernFrontiersLab), { loading: SimLoading });
const QuantumNuclearLab = dynamic(() => import('@/components/simulations/QuantumNuclearLab').then((m) => m.QuantumNuclearLab), { loading: SimLoading });
const SpaceMissionsLab = dynamic(() => import('@/components/simulations/SpaceMissionsLab').then((m) => m.SpaceMissionsLab), { loading: SimLoading });
const PlanetarySurvivalLab = dynamic(() => import('@/components/simulations/PlanetarySurvivalLab').then((m) => m.PlanetarySurvivalLab), { loading: SimLoading });
const WavesChaosEarthLab = dynamic(() => import('@/components/simulations/WavesChaosEarthLab').then((m) => m.WavesChaosEarthLab), { loading: SimLoading });
const PlaygroundSandboxLab = dynamic(() => import('@/components/simulations/PlaygroundSandboxLab').then((m) => m.PlaygroundSandboxLab), { loading: SimLoading });
const CollisionEventPlayer = dynamic(() => import('@/components/simulations/CollisionEventPlayer').then((m) => m.CollisionEventPlayer), { loading: SimLoading });
const PhysicsChallengesArena = dynamic(() => import('@/components/simulations/PhysicsChallengesArena').then((m) => m.PhysicsChallengesArena), { loading: SimLoading });
const CernPartnersLab = dynamic(() => import('@/components/simulations/CernPartnersLab').then((m) => m.CernPartnersLab), { loading: SimLoading });
const UnsolvedFrontiersLab = dynamic(() => import('@/components/frontiers/UnsolvedFrontiersLab').then((m) => m.UnsolvedFrontiersLab), { loading: SimLoading });
const AppliedFrontierLab = dynamic(() => import('@/components/simulations/AppliedFrontierLab').then((m) => m.AppliedFrontierLab), { loading: SimLoading });
const CorePhysicsLab = dynamic(() => import('@/components/simulations/CorePhysicsLab').then((m) => m.CorePhysicsLab), { loading: SimLoading });
const SweepOscilloscopeLab = dynamic(() => import('@/components/simulations/SweepOscilloscopeLab').then((m) => m.SweepOscilloscopeLab), { loading: SimLoading });
const ScienceLiteratureBridge = dynamic(() => import('@/components/knowledge/ScienceLiteratureBridge').then((m) => m.ScienceLiteratureBridge), { loading: SimLoading });

type SimCategory = 'all' | 'rockets' | 'space' | 'marvel' | 'colliders' | 'detectors' | 'quantum' | 'data';

const SIM_CATEGORIES: { id: SimCategory; label: string }[] = [
  { id: 'all', label: 'All Labs (45)' },
  { id: 'rockets', label: 'Rockets, Propellants & Aero (1)' },
  { id: 'space', label: 'Solar System & Deep Space (4)' },
  { id: 'marvel', label: 'Marvel & DC Heroes (3)' },
  { id: 'colliders', label: 'Colliders & Optics (10)' },
  { id: 'detectors', label: 'Chemistry, Elements & Detectors (11)' },
  { id: 'quantum', label: 'Quantum & Neutrinos (6)' },
  { id: 'data', label: 'Trigger, Medical & AI (10)' },
];

function SimulationsContent() {
  const searchParams = useSearchParams();
  const initialModule = searchParams.get('module') || 'lhc';
  const [activeTab, setActiveTab] = useState<string>(initialModule);
  const [secondaryTab, setSecondaryTab] = useState<string>('fcc');
  const [splitView, setSplitView] = useState<boolean>(false);
  const [pinnedLabs, setPinnedLabs] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<SimCategory>('all');
  const [labQuery, setLabQuery] = useState<string>('');
  const [showLabGrid, setShowLabGrid] = useState<boolean>(true);
  const [liveCrossings, setLiveCrossings] = useState<number>(40_000_000);
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const openAiWithPrompt = useGlobalStore((s) => s.openAiWithPrompt);
  const recordLabVisit = useGlobalStore((s) => s.recordLabVisit);
  const exploredLabs = useGlobalStore((s) => s.exploredLabs);
  const setProgressionOpen = useGlobalStore((s) => s.setProgressionOpen);
  const gameHudEnabled = useGlobalStore((s) => s.gameHudEnabled);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const activeTabRef = useRef<string>(activeTab);
  activeTabRef.current = activeTab;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('parton-pinned-sims-v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setPinnedLabs(parsed.filter((x): x is string => typeof x === 'string'));
      }
    } catch {}
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        window.requestAnimationFrame(() => searchInputRef.current?.focus());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const togglePinLab = (id: string) => {
    setPinnedLabs((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev].slice(0, 8);
      try {
        window.localStorage.setItem('parton-pinned-sims-v1', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  useEffect(() => {
    if (reduceMotion) return;
    const timer = setInterval(() => {
      setLiveCrossings((prev) => prev + 1_200_000 + Math.floor(Math.random() * 85_000));
    }, 650);
    return () => clearInterval(timer);
  }, [reduceMotion]);

  useEffect(() => {
    const mod = searchParams.get('module');
    if (mod && mod !== activeTabRef.current) {
      setActiveTab(mod);
      setSelectedCategory('all');
    }
  }, [searchParams]);

  useEffect(() => {
    if (activeTab) recordLabVisit(activeTab);
  }, [activeTab, recordLabVisit]);

  useEffect(() => {
    if (splitView && secondaryTab) recordLabVisit(secondaryTab);
  }, [splitView, secondaryTab, recordLabVisit]);

  const EXTRA_MODULE_LABELS: Record<string, string> = {
    'tva-timeline': 'Electroweak Vacuum Stability (RGE)',
    'tva-intake': 'Trigger Intake Buffer Simulator',
    'arc-magnet': '16 T Superconducting Quench Lab',
    'quantum-zoom': 'Quantum Scale Zoom (10²⁶ → 10⁻³⁵ m)',
    'mirror-dimensions': 'Calabi-Yau Extra Dimensions (3D)',
    'displaced-vertex': 'Displaced LLP Vertex Finder',
    'monopole-arena': 'MoEDAL Dirac Monopole Chamber',
    'bifrost-rays': 'Heavy-Ion Centrality & Flow',
    cosmic: 'Big Bang to 10⁻¹² s Thermal Timeline',
    'dark-matter': 'CAST / ADMX Axion Haloscope',
  };

  const tabs = [
    { id: 'lhc', category: 'colliders' as SimCategory, label: 'LHC Dynamics', icon: Zap, color: 'text-cern-cyan', shadow: 'shadow-[4px_4px_0px_#00E5FF]' },
    { id: 'lhc-fill', category: 'colliders' as SimCategory, label: 'LHC 24h Fill Control', icon: Clock, color: 'text-emerald-400', shadow: 'shadow-[4px_4px_0px_#00FF66]' },
    { id: 'collision-director', category: 'colliders' as SimCategory, label: '3D Collision Director', icon: Flame, color: 'text-cern-magenta', shadow: 'shadow-[4px_4px_0px_#FF0055]' },
    { id: 'race', category: 'colliders' as SimCategory, label: 'Relativistic Race', icon: Gauge, color: 'text-[#FFE600]', shadow: 'shadow-[4px_4px_0px_#FFE600]' },
    { id: 'optics', category: 'colliders' as SimCategory, label: 'Beam Optics', icon: Orbit, color: 'text-sky-400', shadow: 'shadow-[4px_4px_0px_#38BDF8]' },
    { id: 'core-physics', category: 'colliders' as SimCategory, label: 'Core Physics Bench (FODO, Optics, Thermo, LED)', icon: Compass, color: 'text-cern-cyan', shadow: 'shadow-[4px_4px_0px_#00E5FF]' },
    { id: 'crab', category: 'colliders' as SimCategory, label: 'HL-LHC Crab Cavity', icon: Layers, color: 'text-emerald-400', shadow: 'shadow-[4px_4px_0px_#00FF66]' },
    { id: 'fcc', category: 'colliders' as SimCategory, label: 'FCC 91km Collider', icon: Compass, color: 'text-cern-cyan', shadow: 'shadow-[4px_4px_0px_#00E5FF]' },
    { id: 'antimatter', category: 'detectors' as SimCategory, label: 'Antimatter & ALPHA-g', icon: Atom, color: 'text-cern-magenta', shadow: 'shadow-[4px_4px_0px_#FF0055]' },
    { id: 'awake', category: 'detectors' as SimCategory, label: 'AWAKE Plasma', icon: Flame, color: 'text-cern-cyan', shadow: 'shadow-[4px_4px_0px_#00E5FF]' },
    { id: 'alice', category: 'detectors' as SimCategory, label: 'ALICE QGP & Flow', icon: Activity, color: 'text-amber-400', shadow: 'shadow-[4px_4px_0px_#FFE600]' },
    { id: 'lhcb', category: 'detectors' as SimCategory, label: 'LHCb Rare Decays', icon: Sparkles, color: 'text-purple-400', shadow: 'shadow-[4px_4px_0px_#C084FC]' },
    { id: 'isolde', category: 'detectors' as SimCategory, label: 'ISOLDE Nuclear Lab', icon: Magnet, color: 'text-cern-cyan', shadow: 'shadow-[4px_4px_0px_#00E5FF]' },
    { id: 'rich-medipix', category: 'detectors' as SimCategory, label: 'RICH & Medipix X-Ray', icon: Scan, color: 'text-purple-400', shadow: 'shadow-[4px_4px_0px_#C084FC]' },
    { id: 'cloud-chamber', category: 'detectors' as SimCategory, label: 'Cloud Chamber Lab', icon: CloudLightning, color: 'text-cern-cyan', shadow: 'shadow-[4px_4px_0px_#00E5FF]' },
    { id: 'materials', category: 'detectors' as SimCategory, label: '3D Detector Crystals & Nb₃Sn', icon: Box, color: 'text-amber-300', shadow: 'shadow-[4px_4px_0px_#FFE600]' },
    { id: 'periodic-table', category: 'detectors' as SimCategory, label: 'Periodic Table & Synthesis', icon: Layers, color: 'text-cern-cyan', shadow: 'shadow-[4px_4px_0px_#00E5FF]' },
    { id: 'create-element', category: 'detectors' as SimCategory, label: 'Create New Element Lab', icon: Atom, color: 'text-emerald-400', shadow: 'shadow-[4px_4px_0px_#00FF66]' },
    { id: 'chemistry-lab', category: 'detectors' as SimCategory, label: 'Chemistry Suite (Acids, VSEPR, Gases, Redox)', icon: Flame, color: 'text-cern-cyan', shadow: 'shadow-[4px_4px_0px_#00E5FF]' },
    { id: 'stark-arc-reactor', category: 'marvel' as SimCategory, label: 'Stark Industries Lab', icon: Zap, color: 'text-cern-cyan', shadow: 'shadow-[4px_4px_0px_#00E5FF]' },
    { id: 'mcu-avengers', category: 'marvel' as SimCategory, label: 'Avengers & MCU Physics Hub', icon: Sparkles, color: 'text-amber-300', shadow: 'shadow-[4px_4px_0px_#FFE600]' },
    { id: 'dc-universe', category: 'marvel' as SimCategory, label: 'DC Universe Physics Hub', icon: CloudLightning, color: 'text-sky-400', shadow: 'shadow-[4px_4px_0px_#38BDF8]' },
    { id: 'neutrinos', category: 'quantum' as SimCategory, label: 'PMNS Neutrinos', icon: Waves, color: 'text-emerald-400', shadow: 'shadow-[4px_4px_0px_#00FF66]' },
    { id: 'feynman', category: 'quantum' as SimCategory, label: 'Feynman S-Matrix', icon: GitBranch, color: 'text-emerald-400', shadow: 'shadow-[4px_4px_0px_#00FF66]' },
    { id: 'sm-3d', category: 'quantum' as SimCategory, label: '3D Standard Model', icon: Atom, color: 'text-[#FFE600]', shadow: 'shadow-[4px_4px_0px_#FFE600]' },
    { id: 'higgs-ewsb', category: 'quantum' as SimCategory, label: 'Higgs Mexican Hat', icon: Crown, color: 'text-[#FFE600]', shadow: 'shadow-[4px_4px_0px_#FFE600]' },
    { id: 'rocket-aero', category: 'rockets' as SimCategory, label: 'Rockets, Re-Landing & Aero', icon: Rocket, color: 'text-amber-300', shadow: 'shadow-[4px_4px_0px_#FBBF24]' },
    { id: 'solar-system', category: 'space' as SimCategory, label: 'Solar System Orrery (NASA 2026)', icon: Compass, color: 'text-[#FFE600]', shadow: 'shadow-[4px_4px_0px_#FFE600]' },
    { id: 'universe-laws', category: 'space' as SimCategory, label: 'Universe Laws & Deep Space', icon: Orbit, color: 'text-cern-cyan', shadow: 'shadow-[4px_4px_0px_#00E5FF]' },
    { id: 'space-missions', category: 'space' as SimCategory, label: 'Space Missions & JWST', icon: Rocket, color: 'text-[#FFE600]', shadow: 'shadow-[4px_4px_0px_#FFE600]' },
    { id: 'planetary-survival', category: 'space' as SimCategory, label: 'Planet Survival & ISRU (H₂O/O₂/H₂)', icon: ShieldCheck, color: 'text-[#00FF66]', shadow: 'shadow-[4px_4px_0px_#00FF66]' },
    { id: 'cern-frontiers', category: 'colliders' as SimCategory, label: 'CERN Frontiers (FASER/SHiP/g-2)', icon: Radio, color: 'text-cern-cyan', shadow: 'shadow-[4px_4px_0px_#00E5FF]' },
    { id: 'cern-partners', category: 'colliders' as SimCategory, label: 'CERN Partners, BL4S & Competitions', icon: ShieldCheck, color: 'text-[#FFE600]', shadow: 'shadow-[4px_4px_0px_#FFE600]' },
    { id: 'quantum-nuclear', category: 'quantum' as SimCategory, label: 'Quantum, ITER Fusion & PET', icon: Atom, color: 'text-emerald-400', shadow: 'shadow-[4px_4px_0px_#00FF66]' },
    { id: 'unsolved-frontiers', category: 'quantum' as SimCategory, label: 'Unsolved Science & Breakthroughs', icon: Sparkles, color: 'text-[#FFE600]', shadow: 'shadow-[4px_4px_0px_#FFE600]' },
    { id: 'waves-earth', category: 'data' as SimCategory, label: 'Fourier, Chaos & Earth CFD', icon: Waves, color: 'text-cern-cyan', shadow: 'shadow-[4px_4px_0px_#00E5FF]' },
    { id: 'sweep-oscilloscope', category: 'data' as SimCategory, label: 'Oscilloscope & Parameter Sweep Lab', icon: Activity, color: 'text-[#00FF66]', shadow: 'shadow-[4px_4px_0px_#00FF66]' },
    { id: 'physics-playground', category: 'data' as SimCategory, label: 'Interactive Physics Playground (6 Toys)', icon: Sparkles, color: 'text-[#00FF66]', shadow: 'shadow-[4px_4px_0px_#00FF66]' },
    { id: 'event-player', category: 'data' as SimCategory, label: 'Run 3 / HL-LHC Event Player', icon: Play, color: 'text-[#00FF66]', shadow: 'shadow-[4px_4px_0px_#00FF66]' },
    { id: 'mission-exam', category: 'data' as SimCategory, label: 'Challenges & 150s Exam', icon: ShieldCheck, color: 'text-[#FFE600]', shadow: 'shadow-[4px_4px_0px_#FFE600]' },
    { id: 'applied-frontier', category: 'data' as SimCategory, label: 'Applied Spin-Offs, Cryo-Quantum & GW', icon: HeartPulse, color: 'text-emerald-400', shadow: 'shadow-[4px_4px_0px_#00FF66]' },
    { id: 'bragg-peak', category: 'data' as SimCategory, label: 'Hadron Therapy & Bragg Peak', icon: HeartPulse, color: 'text-cern-magenta', shadow: 'shadow-[4px_4px_0px_#FF0055]' },
    { id: 'trigger', category: 'data' as SimCategory, label: 'Trigger & DAQ', icon: Gauge, color: 'text-amber-400', shadow: 'shadow-[4px_4px_0px_#FFE600]' },
    { id: 'discovery', category: 'data' as SimCategory, label: '5-Sigma Discovery', icon: Radio, color: 'text-pink-400', shadow: 'shadow-[4px_4px_0px_#FF0055]' },
    { id: 'literature', category: 'data' as SimCategory, label: 'arXiv & Research Bridge', icon: BookOpen, color: 'text-emerald-400', shadow: 'shadow-[4px_4px_0px_#00FF66]' },
  ];

  const trimmedQuery = labQuery.trim().toLowerCase();
  const visibleTabs = tabs.filter((t) => {
    const matchesCat = selectedCategory === 'all' || t.category === selectedCategory;
    if (!matchesCat) return false;
    if (!trimmedQuery) return true;
    return t.label.toLowerCase().includes(trimmedQuery) || t.id.toLowerCase().includes(trimmedQuery);
  });

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('module', tabId);
      window.history.replaceState(null, '', url.toString());
    }
  };

  useEffect(() => {
    const el = tabRefs.current[activeTab];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }, [activeTab, selectedCategory, reduceMotion]);

  const handleCategoryChange = (cat: SimCategory) => {
    setSelectedCategory(cat);
    if (cat !== 'all') {
      const firstInCat = tabs.find((t) => t.category === cat);
      const currentInCat = tabs.some((t) => t.id === activeTab && t.category === cat);
      if (!currentInCat && firstInCat) {
        handleTabChange(firstInCat.id);
      }
    }
  };

  const renderModuleComponent = (modId: string) => {
    switch (modId) {
      case 'lhc': return <LhcSimulator />;
      case 'lhc-fill': return <LhcFillCockpitSimulator />;
      case 'collision-director': return <LiveCollisionDirector />;
      case 'race': return <ParticleRaceSimulator />;
      case 'optics': return <BeamOpticsSandbox />;
      case 'core-physics': return <CorePhysicsLab />;
      case 'antimatter': return <AntimatterSimulator />;
      case 'awake': return <AwakeSimulator />;
      case 'alice': return <AliceFlowSimulator />;
      case 'lhcb': return <LhcbDecaySimulator />;
      case 'crab': return <CrabCavitySimulator />;
      case 'fcc': return <FccSimulator />;
      case 'tva-timeline': return <TvaTimelineSimulator />;
      case 'tva-intake': return <TvaIntakeDeskSimulator />;
      case 'arc-magnet': return <ArcMagnetSimulator />;
      case 'stark-arc-reactor': return <StarkArcReactorLab />;
      case 'mcu-avengers': return <AvengersMcuHub />;
      case 'dc-universe': return <DcUniverseHub />;
      case 'quantum-zoom': return <QuantumScaleZoomSimulator />;
      case 'mirror-dimensions': return <MirrorDimensionLab />;
      case 'displaced-vertex': return <SpiderVertexLab />;
      case 'monopole-arena': return <MonopoleArenaSimulator />;
      case 'bifrost-rays': return <BifrostHeavyIonSimulator />;
      case 'neutrinos': return <NeutrinoOscillationSimulator />;
      case 'feynman': return <FeynmanLab />;
      case 'sm-3d': return <StandardModelLab />;
      case 'isolde': return <IsoldeSimulator />;
      case 'rich-medipix': return <MedipixRichSimulator />;
      case 'cloud-chamber': return <CloudChamberSimulator />;
      case 'higgs-ewsb': return <HiggsMechanismSimulator />;
      case 'cosmic': return <CosmicHistoryLab />;
      case 'solar-system': return <SolarSystemLab />;
      case 'universe-laws': return <UniverseLawsLab />;
      case 'rocket-aero': return <RocketAeroLab />;
      case 'cern-frontiers': return <CernFrontiersLab />;
      case 'cern-partners': return <CernPartnersLab />;
      case 'unsolved-frontiers': return <UnsolvedFrontiersLab />;
      case 'applied-frontier': return <AppliedFrontierLab />;
      case 'quantum-nuclear': return <QuantumNuclearLab />;
      case 'space-missions': return <SpaceMissionsLab />;
      case 'planetary-survival': return <PlanetarySurvivalLab />;
      case 'waves-earth': return <WavesChaosEarthLab />;
      case 'sweep-oscilloscope': return <SweepOscilloscopeLab />;
      case 'physics-playground': return <PlaygroundSandboxLab />;
      case 'event-player': return <CollisionEventPlayer />;
      case 'mission-exam': return <PhysicsChallengesArena />;
      case 'dark-matter': return <DarkMatterHaloscope />;
      case 'bragg-peak': return <BraggPeakSimulator />;
      case 'materials': return <DetectorMaterialViewer />;
      case 'periodic-table': return <PeriodicTableLab />;
      case 'create-element': return <CreateNewElementLab />;
      case 'chemistry-lab': return <ChemistrySuiteLab />;
      case 'trigger': return <TriggerLab />;
      case 'discovery': return <DiscoveryExercise />;
      case 'literature': return <ScienceLiteratureBridge />;
      default: return <LhcSimulator />;
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="p-6 bg-canvas-sub border-2 border-black shadow-[4px_4px_0px_0px_#000000]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block px-2.5 py-1 bg-cern-cyan text-black font-mono font-semibold text-xs border-2 border-black shadow-[2px_2px_0px_#000]">
              Real-time simulation laboratory
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-canvas-surface text-emerald-400 font-mono text-xs border border-black tabular-nums">
              <span className="w-2 h-2 bg-emerald-400" aria-hidden="true" />
              <span>Live beam crossings: {liveCrossings.toLocaleString()}</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LabExportBar title={`PARTON-${activeTab}`} shareQuery={{ module: activeTab }} />
            <Link
              href="/studio"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00FF66] hover:bg-emerald-300 text-black font-mono font-bold text-xs border-2 border-black shadow-[2px_2px_0px_#000] transition-colors duration-150"
              title="Launch the unified free-form Multiphysics & Universe Studio"
            >
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Free-Form Studio</span>
            </Link>
            <a
              href="#tech-glossary-deck"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-canvas-surface hover:bg-canvas-raised text-white font-mono font-medium text-xs border-2 border-black shadow-[2px_2px_0px_#000] transition-colors duration-150"
              title="Jump to interactive technical term info cards for this module"
            >
              <Info className="w-3.5 h-3.5 text-cern-cyan" strokeWidth={1.5} />
              <span>Terms guide</span>
            </a>
            <Link
              href="/challenges"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-cern-cyan hover:bg-[#5df0ff] text-black font-mono font-semibold text-xs border-2 border-black shadow-[2px_2px_0px_#000] transition-colors duration-150"
              title="Solve live Physics Challenges or test Law Violation limits"
            >
              <Zap className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Challenges &amp; laws</span>
            </Link>
          </div>
        </div>
        <h1 className="text-3xl lg:text-4xl font-display font-semibold text-white tracking-tight">
          Interactive Physics &amp; Experiment Simulators
        </h1>
        <p className="text-sm text-text-secondary mt-2 max-w-3xl leading-relaxed font-sans">
          Real-time physics models running live in your browser on exact relativistic laws, magnetic rigidity,
          and seeded particle collisions. Toggle <strong className="text-amber-300">ELI5</strong> in the top bar for plain-English guides.
        </p>

        {/* Beginner / Student 4-Step Guided Starter Path */}
        <div className="mt-4 pt-4 border-t border-black flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-text-muted mr-1">Start here:</span>
          {[
            { id: 'lhc', step: '1. Speed up a proton' },
            { id: 'collision-director', step: '2. Smash in 3D' },
            { id: 'cloud-chamber', step: '3. Watch tracks' },
            { id: 'discovery', step: '4. Discover the Higgs' },
          ].map((starter) => (
            <button
              key={starter.id}
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                handleTabChange(starter.id);
              }}
              className={`px-2.5 py-1 text-xs font-mono border border-black transition-colors duration-150 cursor-pointer ${
                activeTab === starter.id
                  ? 'bg-cern-cyan text-black font-semibold'
                  : 'bg-canvas-surface hover:bg-canvas-raised text-text-secondary hover:text-white'
              }`}
            >
              {starter.step}
            </button>
          ))}
        </div>
      </div>

      {/* Domain Category Filters + Instant Lab Search */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-medium text-text-muted mr-1">
              Filter by topic:
            </span>
            {SIM_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3 py-1.5 border-2 border-black font-mono text-xs cursor-pointer ${
                    active
                      ? 'bg-[#00E5FF] !text-[#000000] font-bold shadow-[2px_2px_0px_#000]'
                      : 'bg-[#0A0F1A] !text-slate-200 hover:!text-white hover:bg-[#131C2E] font-medium'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-cern-cyan absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={labQuery}
                onChange={(e) => {
                  setLabQuery(e.target.value);
                  if (!showLabGrid) setShowLabGrid(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && visibleTabs.length > 0) {
                    handleTabChange(visibleTabs[0].id);
                  }
                }}
                placeholder="Search 45 labs (/ shortcut)..."
                aria-label="Search 45 simulation modules by keyword"
                className="w-full pl-8 pr-7 py-1.5 bg-[#0A0F1A] border-2 border-black text-white font-mono text-xs focus:outline-none focus:border-cern-cyan"
              />
              {labQuery && (
                <button
                  type="button"
                  onClick={() => setLabQuery('')}
                  aria-label="Clear lab search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                const others = tabs.filter((t) => t.id !== activeTab);
                const pick = others[Math.floor(Math.random() * others.length)];
                if (pick) handleTabChange(pick.id);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-300 hover:bg-amber-400 text-black border-2 border-black font-mono text-[11px] font-bold cursor-pointer shrink-0"
              title="Jump to a random PARTON physics, chemistry, or space lab"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Random</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLabGrid((v) => !v)}
              aria-expanded={showLabGrid}
              className="hidden sm:inline-flex items-center px-2.5 py-1.5 bg-[#0A0F1A] hover:bg-[#131C2E] text-text-secondary hover:text-white border-2 border-black font-mono text-[11px] font-bold cursor-pointer shrink-0"
            >
              {showLabGrid ? `Hide Grid (${visibleTabs.length})` : `All Labs (${visibleTabs.length})`}
            </button>
          </div>
        </div>

        {/* Pinned Favorite Labs Strip */}
        {pinnedLabs.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-[#0D1628] border border-amber-300/40 font-mono text-[11px]">
            <span className="text-amber-300 font-bold flex items-center gap-1 mr-1">
              <Star className="w-3 h-3 fill-amber-300" /> Pinned:
            </span>
            {pinnedLabs.map((pid) => {
              const meta = tabs.find((t) => t.id === pid);
              if (!meta) return null;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => handleTabChange(pid)}
                  className={`px-2 py-0.5 border border-black cursor-pointer ${
                    activeTab === pid
                      ? 'bg-amber-300 text-black font-bold'
                      : 'bg-canvas-surface text-white hover:border-amber-300'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Mobile 1-Tap Lab Picker (visible on narrow phones < 640px) */}
        <div className="sm:hidden">
          <label htmlFor="mobile-sim-select" className="block text-[11px] font-mono text-text-muted mb-1">
            Select simulation lab ({visibleTabs.length} available)
          </label>
          <select
            id="mobile-sim-select"
            aria-label="Select simulation module"
            value={activeTab}
            onChange={(e) => handleTabChange(e.target.value)}
            className="w-full px-3 py-2.5 bg-canvas-surface text-white font-mono text-xs font-medium border-2 border-black shadow-[2px_2px_0px_#000]"
          >
            {visibleTabs.map((tab) => (
              <option key={tab.id} value={tab.id}>
                {tab.label}
              </option>
            ))}
          </select>
        </div>

        {/* Responsive Wrapping Accessible Tablist (zero clipped right-edge labels) */}
        {showLabGrid && (
          <div
            role="tablist"
            aria-label="CERN Simulation Modules"
            className="hidden sm:flex flex-wrap items-center gap-2 pb-1 text-xs font-mono"
          >
            {visibleTabs.length === 0 ? (
              <div className="px-3 py-2 bg-canvas-surface border-2 border-black text-amber-300 text-xs font-mono">
                No labs match “{labQuery}”.{' '}
                <button type="button" onClick={() => setLabQuery('')} className="underline text-cern-cyan cursor-pointer">
                  Reset search
                </button>
              </div>
            ) : (
              visibleTabs.map((tab, idx) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => handleTabChange(tab.id)}
                    onKeyDown={(e) =>
                      handleTablistKeyDown(
                        e,
                        idx,
                        visibleTabs.length,
                        (nextIdx) => handleTabChange(visibleTabs[nextIdx].id),
                        (nextIdx) => tabRefs.current[visibleTabs[nextIdx].id]?.focus()
                      )
                    }
                    className={`relative flex-none flex items-center gap-1.5 px-3.5 py-2 border-2 border-black font-mono font-medium transition-colors duration-150 active:translate-y-px whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-canvas-raised text-white border-cern-cyan shadow-[3px_3px_0px_#000]'
                        : 'bg-canvas-surface text-text-secondary hover:text-white shadow-[2px_2px_0px_#000] hover:bg-canvas-raised'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cern-cyan' : 'text-text-muted'} relative z-10`} strokeWidth={1.5} />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Beginner Orientation Card (101 mode) */}
      <BeginnerWelcomeCard compact onSelectSimModule={handleTabChange} />

      {/* Interactive ELI5 Breakdown + Physics Prediction Bet Arena */}
      <PhysicsBetArena activeModule={activeTab} onSelectModule={handleTabChange} />

      {/* Active Simulator Frame Header */}
      {(() => {
        const curTab = tabs.find((t) => t.id === activeTab);
        const curTitle = curTab?.label || EXTRA_MODULE_LABELS[activeTab] || activeTab.toUpperCase();
        const curIdx = tabs.findIndex((t) => t.id === activeTab);
        const prevTab = tabs[(curIdx > 0 ? curIdx : tabs.length) - 1];
        const nextTab = tabs[(curIdx >= 0 ? curIdx + 1 : 0) % tabs.length];
        return (
          <div className="px-3.5 py-2 bg-canvas-sub border-2 border-black shadow-[3px_3px_0px_#000] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <div className="flex items-center gap-2 text-white">
              <span className="w-2 h-2 bg-cern-cyan inline-block" aria-hidden="true" />
              <span className="font-semibold">
                {curTitle}
              </span>
              {curIdx >= 0 && (
                <span className="text-text-muted tabular-nums">
                  ({curIdx + 1}/{tabs.length})
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {gameHudEnabled && (
                <button
                  type="button"
                  onClick={() => setProgressionOpen(true)}
                  className="px-2 py-0.5 bg-canvas-surface hover:bg-canvas-raised text-[#FFE600] border border-black font-bold tabular-nums cursor-pointer"
                  title="Labs explored across PARTON — click to open Quests & Badges"
                >
                  Explored {exploredLabs.length}/{tabs.length}
                </button>
              )}
              <span className="text-emerald-400 hidden lg:inline">HiDPI Calibrated · 60 FPS</span>
              <div className="flex items-center border border-black bg-canvas-surface">
                <button
                  type="button"
                  onClick={() => handleTabChange(prevTab.id)}
                  aria-label={`Previous simulator: ${prevTab.label}`}
                  title={`Previous: ${prevTab.label}`}
                  className="px-2 py-1 text-text-secondary hover:text-white hover:bg-canvas-raised flex items-center gap-0.5 cursor-pointer border-r border-black"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange(nextTab.id)}
                  aria-label={`Next simulator: ${nextTab.label}`}
                  title={`Next: ${nextTab.label}`}
                  className="px-2 py-1 text-text-secondary hover:text-white hover:bg-canvas-raised flex items-center gap-0.5 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => togglePinLab(activeTab)}
                aria-pressed={pinnedLabs.includes(activeTab)}
                className={`px-2 py-1 border border-black font-bold flex items-center gap-1 cursor-pointer ${
                  pinnedLabs.includes(activeTab)
                    ? 'bg-amber-300 text-black'
                    : 'bg-canvas-surface text-text-secondary hover:text-white'
                }`}
                title="Pin or unpin this lab to your quick bar"
              >
                <Star className={`w-3.5 h-3.5 ${pinnedLabs.includes(activeTab) ? 'fill-black' : ''}`} />
                <span>{pinnedLabs.includes(activeTab) ? 'Pinned' : 'Pin'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSplitView((v) => !v)}
                aria-pressed={splitView}
                className={`px-2.5 py-1 border border-black font-bold flex items-center gap-1 cursor-pointer ${
                  splitView
                    ? 'bg-emerald-400 text-black'
                    : 'bg-canvas-surface text-text-secondary hover:text-white'
                }`}
                title="Run two interactive simulators side by side"
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>{splitView ? 'Exit Split' : 'Split View'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openAiWithPrompt(
                    `Explain the physics and run an interactive simulation summary for: ${curTitle} (active module: ${activeTab})`
                  )
                }
                className="px-2.5 py-1 bg-cern-cyan hover:bg-[#5df0ff] text-black font-bold border border-black flex items-center gap-1 cursor-pointer"
                title="Open GPT-OSS 120B AI Bot pre-loaded for this exact simulator"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>Ask AI Bot</span>
              </button>
            </div>
          </div>
        );
      })()}

      {/* Dynamically Lazy-Loaded Active Simulator Viewport (Single OR Dual Split View) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeTab}-${splitView ? 'split' : 'single'}`}
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {splitView ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
              <div className="space-y-2 min-w-0">
                <div className="px-3 py-1.5 bg-canvas-surface border-2 border-cern-cyan flex items-center justify-between font-mono text-xs">
                  <span className="text-cern-cyan font-bold">PANE A · {tabs.find((t) => t.id === activeTab)?.label || activeTab}</span>
                  <span className="text-text-muted text-[10px]">Primary</span>
                </div>
                {renderModuleComponent(activeTab)}
              </div>
              <div className="space-y-2 min-w-0">
                <div className="px-3 py-1.5 bg-canvas-surface border-2 border-emerald-400 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-emerald-400 font-bold">PANE B · Live Compare</span>
                  <select
                    aria-label="Secondary comparison simulator"
                    value={secondaryTab}
                    onChange={(e) => setSecondaryTab(e.target.value)}
                    className="bg-black text-white border border-black px-2 py-0.5 text-[11px] font-mono max-w-[230px]"
                  >
                    {tabs.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                {renderModuleComponent(secondaryTab)}
              </div>
            </div>
          ) : (
            renderModuleComponent(activeTab)
          )}
        </motion.div>
      </AnimatePresence>

      {/* Guided Sequence Flow Bar: Previous Lab <-> Next Lab <-> Challenges */}
      {(() => {
        const idx = tabs.findIndex((t) => t.id === activeTab);
        const prevTab = idx > 0 ? tabs[idx - 1] : tabs[tabs.length - 1];
        const nextTab = idx >= 0 && idx < tabs.length - 1 ? tabs[idx + 1] : tabs[0];
        return (
          <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 font-mono text-xs">
            <button
              type="button"
              onClick={() => handleTabChange(prevTab.id)}
              className="flex items-center justify-center sm:justify-start gap-2 px-3 py-2 bg-canvas-sub hover:bg-canvas-raised text-text-secondary hover:text-white border border-black cursor-pointer transition-colors duration-150"
            >
              <ChevronLeft className="w-4 h-4 text-cern-cyan" strokeWidth={1.5} />
              <span>Prev: {prevTab.label}</span>
            </button>

            <div className="flex items-center justify-center gap-3 text-text-muted tabular-nums">
              {idx >= 0 ? (
                <span>
                  Lab <strong className="text-white">{idx + 1}</strong> of {tabs.length}
                </span>
              ) : (
                <span className="text-cern-cyan">
                  {EXTRA_MODULE_LABELS[activeTab] || 'Special Sub-Module View'}
                </span>
              )}
              <Link
                href="/challenges"
                className="px-2.5 py-1 bg-amber-300 hover:bg-amber-400 text-black font-semibold border border-black transition-colors duration-150"
              >
                Test in Challenges
              </Link>
            </div>

            <button
              type="button"
              onClick={() => handleTabChange(nextTab.id)}
              className="flex items-center justify-center sm:justify-end gap-2 px-3 py-2 bg-cern-cyan hover:bg-[#5df0ff] text-black font-semibold border border-black cursor-pointer transition-colors duration-150"
            >
              <span>Next: {nextTab.label}</span>
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        );
      })()}

      {/* End-to-End Platform Orchestrator */}
      <SiteOrchestratorStrip />

      {/* Per-Module Technical Term Info Cards */}
      <TechnicalTermDeck
        contextId={activeTab}
        heading={`${tabs.find((t) => t.id === activeTab)?.label || EXTRA_MODULE_LABELS[activeTab] || 'Simulator'} — Technical Terms & Symbol Info Cards`}
      />
    </div>
  );
}

export default function SimulationsPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-7xl mx-auto px-4 py-16 text-center font-mono text-xs text-text-muted">
          Loading Simulation Laboratory...
        </div>
      }
    >
      <SimulationsContent />
    </Suspense>
  );
}
