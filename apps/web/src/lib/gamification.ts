/**
 * Science-authentic progression, rank tiers, 12 engraved badge definitions, and deterministic
 * daily physics quests for PARTON. Shared across Zustand store, TopBar, ProgressionDrawer, and /profile.
 */

export const TOTAL_LAB_COUNT = 45;

export interface ScientistRankTier {
  level: number;
  minXp: number;
  title: string;
  sigmaTag: string;
  accent: string;
  clearanceNote: string;
}

export const RANK_TIERS: ScientistRankTier[] = [
  {
    level: 1,
    minXp: 0,
    title: 'Summer Applicant',
    sigmaTag: '1σ Candidate',
    accent: '#94A3B8',
    clearanceNote: 'Entry console clearance across open PARTON laboratories.',
  },
  {
    level: 2,
    minXp: 120,
    title: 'Linac4 Operator',
    sigmaTag: '2σ Evidence',
    accent: '#00E5FF',
    clearanceNote: 'Qualified on 160 MeV H⁻ injection & basic magnet sweeps.',
  },
  {
    level: 3,
    minXp: 320,
    title: 'SPS Cryo Engineer',
    sigmaTag: '3σ Observation',
    accent: '#38BDF8',
    clearanceNote: 'Cleared for 1.9 K superfluid cryogenics & 450 GeV optics.',
  },
  {
    level: 4,
    minXp: 650,
    title: 'LHC Shift Leader',
    sigmaTag: '4σ Bump Hunter',
    accent: '#FFE600',
    clearanceNote: 'Authorized for 13.6 TeV collision luminosity & trigger DAQ.',
  },
  {
    level: 5,
    minXp: 1150,
    title: 'HL-LHC Principal Fellow',
    sigmaTag: '5σ Discovery',
    accent: '#FF0055',
    clearanceNote: 'Lead discovery clearance across HL-LHC Nb₃Sn & Higgs peaks.',
  },
  {
    level: 6,
    minXp: 1850,
    title: '5σ Laureate Fellow',
    sigmaTag: 'Laureate',
    accent: '#00FF66',
    clearanceNote: 'Full-spectrum experimental, theoretical & cosmic mastery.',
  },
];

export const SPECIALIZATION_TRACKS = [
  'Accelerator & Magnet Physics',
  'Detectors, DAQ & Trigger',
  'Quantum Field Theory & BSM',
  'Astrophysics, Rockets & NASA',
  'Chemistry, Materials & Nuclear',
] as const;

export type SpecializationTrack = (typeof SPECIALIZATION_TRACKS)[number];

export interface ScientistRankSummary {
  level: number;
  title: string;
  sigmaTag: string;
  accent: string;
  clearanceNote: string;
  xp: number;
  levelFloorXp: number;
  nextLevelXp: number | null;
  progressPct: number;
  isMax: boolean;
}

export function computeScientistRank(rawXp: number): ScientistRankSummary {
  const xp = Math.max(0, Math.floor(rawXp));
  let tierIdx = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (xp >= RANK_TIERS[i].minXp) tierIdx = i;
  }
  const cur = RANK_TIERS[tierIdx];
  const next = RANK_TIERS[tierIdx + 1] ?? null;
  if (!next) {
    return {
      level: cur.level,
      title: cur.title,
      sigmaTag: cur.sigmaTag,
      accent: cur.accent,
      clearanceNote: cur.clearanceNote,
      xp,
      levelFloorXp: cur.minXp,
      nextLevelXp: null,
      progressPct: 100,
      isMax: true,
    };
  }
  const span = Math.max(1, next.minXp - cur.minXp);
  const progressPct = Math.min(100, Math.max(0, Math.round(((xp - cur.minXp) / span) * 100)));
  return {
    level: cur.level,
    title: cur.title,
    sigmaTag: cur.sigmaTag,
    accent: cur.accent,
    clearanceNote: cur.clearanceNote,
    xp,
    levelFloorXp: cur.minXp,
    nextLevelXp: next.minXp,
    progressPct,
    isMax: false,
  };
}

export interface ProgressionSnapshotStats {
  xp: number;
  exploredLabs: string[];
  completedMissions: string[];
  completedChallenges: string[];
  testedLawViolations: string[];
  betStreak: number;
  wonBetsCount: number;
  aiSimsExecuted: number;
  notebookSaves: number;
}

export type BadgeRarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Mythic';

export interface AchievementBadgeDef {
  id: string;
  title: string;
  description: string;
  lore: string;
  category: 'Explore' | 'Mastery' | 'Research' | 'Frontier';
  rarity: BadgeRarity;
  accent: string;
  secondary: string;
  symbolCode: string;
  xpBonus: number;
  href: string;
  check: (s: ProgressionSnapshotStats) => boolean;
  progress: (s: ProgressionSnapshotStats) => { current: number; target: number; label: string };
}

const SPACE_IDS = ['solar-system', 'universe-laws', 'space-missions', 'planetary-survival', 'rocket-aero'];
const MATTER_IDS = ['periodic-table', 'create-element', 'chemistry-lab', 'quantum-nuclear', 'materials'];

export const ACHIEVEMENT_BADGES: AchievementBadgeDef[] = [
  {
    id: 'first-beam',
    title: 'First Beam Sighting',
    description: 'Open your first interactive physics simulator module.',
    lore: 'Twin collimator jaws align as the first injected particle bunch strikes IP1.',
    category: 'Explore',
    rarity: 'Common',
    accent: '#00E5FF',
    secondary: '#FFE600',
    symbolCode: 'IP1-B0',
    xpBonus: 25,
    href: '/simulations',
    check: (s) => s.exploredLabs.length >= 1,
    progress: (s) => ({
      current: Math.min(1, s.exploredLabs.length),
      target: 1,
      label: `${Math.min(1, s.exploredLabs.length)} / 1 lab opened`,
    }),
  },
  {
    id: 'explorer-5',
    title: 'Sector Surveyor',
    description: 'Explore 5 distinct PARTON simulation laboratories.',
    lore: 'Five octagonal LHC magnet sectors commissioned across live simulator hubs.',
    category: 'Explore',
    rarity: 'Uncommon',
    accent: '#00E5FF',
    secondary: '#00FF66',
    symbolCode: 'OCT-5',
    xpBonus: 50,
    href: '/simulations',
    check: (s) => s.exploredLabs.length >= 5,
    progress: (s) => ({
      current: Math.min(5, s.exploredLabs.length),
      target: 5,
      label: `${Math.min(5, s.exploredLabs.length)} / 5 distinct labs`,
    }),
  },
  {
    id: 'explorer-15',
    title: 'Complex Navigator',
    description: 'Explore 15 distinct laboratories across colliders, space & chemistry.',
    lore: 'Concentric beamlines tracing Linac4 → PS → SPS → 27 km LHC → 91 km FCC.',
    category: 'Explore',
    rarity: 'Rare',
    accent: '#FFE600',
    secondary: '#00E5FF',
    symbolCode: 'FCC-15',
    xpBonus: 100,
    href: '/simulations',
    check: (s) => s.exploredLabs.length >= 15,
    progress: (s) => ({
      current: Math.min(15, s.exploredLabs.length),
      target: 15,
      label: `${Math.min(15, s.exploredLabs.length)} / 15 distinct labs`,
    }),
  },
  {
    id: 'bet-sharpshooter',
    title: '3σ Prediction Streak',
    description: 'Win 3 hypothesis predictions in the interactive Prediction Arena.',
    lore: 'Gaussian diphoton invariant-mass bump rising 3σ above background expectation.',
    category: 'Mastery',
    rarity: 'Rare',
    accent: '#FF0055',
    secondary: '#FFE600',
    symbolCode: 'SIGMA-3',
    xpBonus: 60,
    href: '/simulations?module=lhc',
    check: (s) => s.betStreak >= 3 || s.wonBetsCount >= 3,
    progress: (s) => {
      const best = Math.max(s.betStreak, s.wonBetsCount);
      return {
        current: Math.min(3, best),
        target: 3,
        label: `${Math.min(3, best)} / 3 winning predictions`,
      };
    },
  },
  {
    id: 'law-breaker',
    title: 'Constant Stress-Tester',
    description: 'Probe a fundamental conservation boundary in the Law Violation Lab.',
    lore: 'Classical invariance shield fractured under ultra-relativistic Lorentz limits.',
    category: 'Mastery',
    rarity: 'Rare',
    accent: '#FF0055',
    secondary: '#00E5FF',
    symbolCode: 'DELTA-C',
    xpBonus: 50,
    href: '/challenges',
    check: (s) => s.testedLawViolations.length >= 1,
    progress: (s) => ({
      current: Math.min(1, s.testedLawViolations.length),
      target: 1,
      label: `${Math.min(1, s.testedLawViolations.length)} / 1 law probed`,
    }),
  },
  {
    id: 'challenge-master',
    title: 'Benchmark Tactician',
    description: 'Solve 3 quantitative particle & orbital mechanics challenges.',
    lore: 'Calibrated Lorentz calipers locking 4-momentum invariants within 0.1%.',
    category: 'Mastery',
    rarity: 'Epic',
    accent: '#FFE600',
    secondary: '#FB923C',
    symbolCode: 'QED-3',
    xpBonus: 100,
    href: '/challenges',
    check: (s) => s.completedChallenges.length >= 3,
    progress: (s) => ({
      current: Math.min(3, s.completedChallenges.length),
      target: 3,
      label: `${Math.min(3, s.completedChallenges.length)} / 3 benchmarks solved`,
    }),
  },
  {
    id: 'mission-vet',
    title: 'CERN Shift Specialist',
    description: 'Complete 3 guided CERN operator missions from the briefing drawer.',
    lore: 'Triple barrel calorimeter chevron worn by CCC shift commissioning leads.',
    category: 'Research',
    rarity: 'Epic',
    accent: '#38BDF8',
    secondary: '#00FF66',
    symbolCode: 'CCC-OPS',
    xpBonus: 90,
    href: '/simulations',
    check: (s) => s.completedMissions.length >= 3,
    progress: (s) => ({
      current: Math.min(3, s.completedMissions.length),
      target: 3,
      label: `${Math.min(3, s.completedMissions.length)} / 3 missions cleared`,
    }),
  },
  {
    id: 'ai-pilot',
    title: 'AI Co-Pilot Operator',
    description: 'Execute a live calculation or scenario with the PARTON AI Sim Bot.',
    lore: 'Diamond neural-physics tensor bridged directly to deterministic @sim-core kernels.',
    category: 'Frontier',
    rarity: 'Uncommon',
    accent: '#00E5FF',
    secondary: '#C084FC',
    symbolCode: 'AI-120B',
    xpBonus: 40,
    href: '/simulations',
    check: (s) => s.aiSimsExecuted >= 1,
    progress: (s) => ({
      current: Math.min(1, s.aiSimsExecuted),
      target: 1,
      label: `${Math.min(1, s.aiSimsExecuted)} / 1 AI simulation run`,
    }),
  },
  {
    id: 'archivist',
    title: 'Reproducible Archivist',
    description: 'Save a reproducible lab telemetry snapshot to your Lab Notebook.',
    lore: 'Sealed logbook telemetry plate guaranteeing parameter reproducibility.',
    category: 'Research',
    rarity: 'Uncommon',
    accent: '#00FF66',
    secondary: '#FFE600',
    symbolCode: 'LOG-01',
    xpBonus: 40,
    href: '/notebook',
    check: (s) => s.notebookSaves >= 1,
    progress: (s) => ({
      current: Math.min(1, s.notebookSaves),
      target: 1,
      label: `${Math.min(1, s.notebookSaves)} / 1 notebook snapshot`,
    }),
  },
  {
    id: 'cosmos-voyager',
    title: 'Deep-Space & Rocket Pilot',
    description: 'Inspect 2 orbital, NASA, planetary survival, or rocket re-landing labs.',
    lore: 'Hohmann transfer trajectory hugging a ringed exoplanet beyond Earth orbit.',
    category: 'Frontier',
    rarity: 'Rare',
    accent: '#FBBF24',
    secondary: '#38BDF8',
    symbolCode: 'DELTA-V',
    xpBonus: 65,
    href: '/nasa',
    check: (s) => s.exploredLabs.filter((id) => SPACE_IDS.includes(id)).length >= 2,
    progress: (s) => {
      const count = s.exploredLabs.filter((id) => SPACE_IDS.includes(id)).length;
      return {
        current: Math.min(2, count),
        target: 2,
        label: `${Math.min(2, count)} / 2 space or rocket labs`,
      };
    },
  },
  {
    id: 'matter-alchemist',
    title: 'Matter & Quantum Synth',
    description: 'Inspect 2 chemistry, periodic matrix, crystal, or nuclear fusion labs.',
    lore: 'Hexagonal valence lattice intertwined with resonant s/p orbital lobes.',
    category: 'Research',
    rarity: 'Rare',
    accent: '#00FF66',
    secondary: '#C084FC',
    symbolCode: 'Z-118',
    xpBonus: 65,
    href: '/simulations?module=chemistry-lab',
    check: (s) => s.exploredLabs.filter((id) => MATTER_IDS.includes(id)).length >= 2,
    progress: (s) => {
      const count = s.exploredLabs.filter((id) => MATTER_IDS.includes(id)).length;
      return {
        current: Math.min(2, count),
        target: 2,
        label: `${Math.min(2, count)} / 2 matter/chem labs`,
      };
    },
  },
  {
    id: 'nobel-sigma',
    title: '5σ Laureate Track',
    description: 'Reach 1,000 XP or explore 25+ interactive labs across PARTON.',
    lore: 'Grand 5σ discovery star awarded for mastering collider, quantum & cosmic scale.',
    category: 'Frontier',
    rarity: 'Mythic',
    accent: '#FFE600',
    secondary: '#00FF66',
    symbolCode: 'SIGMA-5',
    xpBonus: 150,
    href: '/learn',
    check: (s) => s.xp >= 1000 || s.exploredLabs.length >= 25,
    progress: (s) => {
      const xpPct = Math.min(1000, s.xp) / 1000;
      const labPct = Math.min(25, s.exploredLabs.length) / 25;
      return xpPct >= labPct
        ? { current: Math.min(1000, s.xp), target: 1000, label: `${Math.min(1000, s.xp)} / 1000 XP` }
        : {
            current: Math.min(25, s.exploredLabs.length),
            target: 25,
            label: `${Math.min(25, s.exploredLabs.length)} / 25 labs explored`,
          };
    },
  },
];

export const DOMAIN_COVERAGE_TRACKS: {
  id: string;
  label: string;
  accent: string;
  labIds: string[];
  href: string;
}[] = [
  {
    id: 'colliders',
    label: 'Colliders & Beam Optics',
    accent: '#00E5FF',
    labIds: [
      'lhc', 'lhc-fill', 'collision-director', 'race', 'optics',
      'core-physics', 'crab', 'fcc', 'cern-frontiers', 'cern-partners',
    ],
    href: '/simulations?module=lhc',
  },
  {
    id: 'detectors-chem',
    label: 'Detectors, Crystals & Chemistry',
    accent: '#00FF66',
    labIds: [
      'antimatter', 'awake', 'alice', 'lhcb', 'isolde', 'rich-medipix',
      'cloud-chamber', 'materials', 'periodic-table', 'create-element', 'chemistry-lab',
    ],
    href: '/simulations?module=chemistry-lab',
  },
  {
    id: 'space-rockets',
    label: 'NASA, Space & Rockets',
    accent: '#FBBF24',
    labIds: ['rocket-aero', 'solar-system', 'universe-laws', 'space-missions', 'planetary-survival'],
    href: '/nasa',
  },
  {
    id: 'quantum-frontiers',
    label: 'Quantum, Fusion & Unsolved',
    accent: '#C084FC',
    labIds: ['neutrinos', 'feynman', 'sm-3d', 'higgs-ewsb', 'quantum-nuclear', 'unsolved-frontiers'],
    href: '/frontiers',
  },
  {
    id: 'data-applied',
    label: 'Trigger, Medical & Playground',
    accent: '#FF0055',
    labIds: [
      'waves-earth', 'sweep-oscilloscope', 'multiphysics-studio', 'physics-playground', 'event-player', 'mission-exam',
      'applied-frontier', 'bragg-peak', 'trigger', 'discovery', 'literature',
    ],
    href: '/simulations?module=applied-frontier',
  },
];

export interface DailyProgressMetrics {
  date: string;
  labsToday: string[];
  aiRunsToday: number;
  notebookSavesToday: number;
  challengesToday: number;
  lawProbesToday: number;
}

export interface DailyQuestDef {
  id: string;
  title: string;
  description: string;
  rewardXp: number;
  rewardCredits: number;
  target: number;
  href: string;
  actionLabel: string;
  progress: (daily: DailyProgressMetrics, s: ProgressionSnapshotStats) => number;
}

const DAILY_QUEST_POOL: DailyQuestDef[] = [
  {
    id: 'q-explore-3',
    title: 'Daily Beamline Inspection',
    description: 'Open 3 interactive simulation labs today to calibrate instruments.',
    rewardXp: 75,
    rewardCredits: 50,
    target: 3,
    href: '/simulations',
    actionLabel: 'Open Labs',
    progress: (d) => Math.min(3, d.labsToday.length),
  },
  {
    id: 'q-lhc-or-fcc',
    title: 'Collider Luminosity Check',
    description: 'Inspect either the 13.6 TeV LHC Dynamics or 91 km FCC Collider lab.',
    rewardXp: 65,
    rewardCredits: 45,
    target: 1,
    href: '/simulations?module=fcc',
    actionLabel: 'Run Collider',
    progress: (d, s) =>
      d.labsToday.includes('lhc') ||
      d.labsToday.includes('fcc') ||
      s.exploredLabs.includes('lhc') ||
      s.exploredLabs.includes('fcc')
        ? 1
        : 0,
  },
  {
    id: 'q-ai-run',
    title: 'AI Co-Pilot Dispatch',
    description: 'Execute 1 live physics simulation or Q&A query with PARTON AI.',
    rewardXp: 70,
    rewardCredits: 50,
    target: 1,
    href: '/simulations',
    actionLabel: 'Ask AI Sim',
    progress: (d) => Math.min(1, d.aiRunsToday),
  },
  {
    id: 'q-challenge',
    title: 'Quantitative Benchmark',
    description: 'Solve 1 quantitative physics challenge today in Challenges Arena.',
    rewardXp: 85,
    rewardCredits: 60,
    target: 1,
    href: '/challenges',
    actionLabel: 'Solve Now',
    progress: (d) => Math.min(1, d.challengesToday),
  },
  {
    id: 'q-law-probe',
    title: 'Conservation Limit Probe',
    description: 'Stress-test 1 fundamental law boundary in Law Violation Lab.',
    rewardXp: 70,
    rewardCredits: 50,
    target: 1,
    href: '/challenges',
    actionLabel: 'Probe Limit',
    progress: (d) => Math.min(1, d.lawProbesToday),
  },
  {
    id: 'q-notebook',
    title: 'Reproducible Lab Snapshot',
    description: 'Save 1 parameter snapshot to your local Lab Notebook today.',
    rewardXp: 65,
    rewardCredits: 45,
    target: 1,
    href: '/simulations',
    actionLabel: 'Save State',
    progress: (d) => Math.min(1, d.notebookSavesToday),
  },
];

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getDailyQuestsForDate(dateIso: string): DailyQuestDef[] {
  let hash = 0;
  for (let i = 0; i < dateIso.length; i++) {
    hash = (hash * 31 + dateIso.charCodeAt(i)) >>> 0;
  }
  const n = DAILY_QUEST_POOL.length;
  const firstIdx = hash % n;
  const secondIdx = (firstIdx + 2) % n;
  const thirdIdx = (firstIdx + 4) % n;
  return [DAILY_QUEST_POOL[firstIdx], DAILY_QUEST_POOL[secondIdx], DAILY_QUEST_POOL[thirdIdx]];
}

export function evaluateNewlyUnlockedBadges(
  stats: ProgressionSnapshotStats,
  alreadyUnlocked: string[]
): AchievementBadgeDef[] {
  const owned = new Set(alreadyUnlocked);
  return ACHIEVEMENT_BADGES.filter((b) => !owned.has(b.id) && b.check(stats));
}
