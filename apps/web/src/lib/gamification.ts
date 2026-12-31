/**
 * Science-authentic progression, rank tiers, achievement badges, and deterministic daily
 * physics quests for PARTON. Shared across Zustand store, TopBar HUD, and ProgressionDrawer.
 */

export const TOTAL_LAB_COUNT = 44;

export interface ScientistRankTier {
  level: number;
  minXp: number;
  title: string;
  sigmaTag: string;
  accent: string;
}

export const RANK_TIERS: ScientistRankTier[] = [
  { level: 1, minXp: 0, title: 'Summer Applicant', sigmaTag: '1σ Candidate', accent: '#94A3B8' },
  { level: 2, minXp: 120, title: 'Linac4 Operator', sigmaTag: '2σ Evidence', accent: '#00E5FF' },
  { level: 3, minXp: 320, title: 'SPS Cryo Engineer', sigmaTag: '3σ Observation', accent: '#38BDF8' },
  { level: 4, minXp: 650, title: 'LHC Shift Leader', sigmaTag: '4σ Bump Hunter', accent: '#FFE600' },
  { level: 5, minXp: 1150, title: 'HL-LHC Principal Fellow', sigmaTag: '5σ Discovery', accent: '#FF0055' },
  { level: 6, minXp: 1850, title: '5σ Laureate Fellow', sigmaTag: 'Laureate', accent: '#00FF66' },
];

export interface ScientistRankSummary {
  level: number;
  title: string;
  sigmaTag: string;
  accent: string;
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

export interface AchievementBadgeDef {
  id: string;
  title: string;
  description: string;
  category: 'Explore' | 'Mastery' | 'Research' | 'Frontier';
  xpBonus: number;
  href: string;
  check: (s: ProgressionSnapshotStats) => boolean;
}

export const ACHIEVEMENT_BADGES: AchievementBadgeDef[] = [
  {
    id: 'first-beam',
    title: 'First Beam Sighting',
    description: 'Open your first interactive physics simulator module.',
    category: 'Explore',
    xpBonus: 25,
    href: '/simulations',
    check: (s) => s.exploredLabs.length >= 1,
  },
  {
    id: 'explorer-5',
    title: 'Sector Surveyor',
    description: 'Explore 5 distinct PARTON simulation laboratories.',
    category: 'Explore',
    xpBonus: 50,
    href: '/simulations',
    check: (s) => s.exploredLabs.length >= 5,
  },
  {
    id: 'explorer-15',
    title: 'Complex Navigator',
    description: 'Explore 15 distinct laboratories across colliders, space & chemistry.',
    category: 'Explore',
    xpBonus: 100,
    href: '/simulations',
    check: (s) => s.exploredLabs.length >= 15,
  },
  {
    id: 'bet-sharpshooter',
    title: '3σ Prediction Streak',
    description: 'Win 3 hypothesis bets in the interactive simulator prediction arena.',
    category: 'Mastery',
    xpBonus: 60,
    href: '/simulations?module=lhc',
    check: (s) => s.betStreak >= 3 || s.wonBetsCount >= 3,
  },
  {
    id: 'law-breaker',
    title: 'Constant Stress-Tester',
    description: 'Probe a fundamental conservation limit in the Law Violation Lab.',
    category: 'Mastery',
    xpBonus: 50,
    href: '/challenges',
    check: (s) => s.testedLawViolations.length >= 1,
  },
  {
    id: 'challenge-master',
    title: 'Benchmark Tactician',
    description: 'Solve 3 quantitative particle & orbital mechanics challenges.',
    category: 'Mastery',
    xpBonus: 100,
    href: '/challenges',
    check: (s) => s.completedChallenges.length >= 3,
  },
  {
    id: 'mission-vet',
    title: 'CERN Shift Specialist',
    description: 'Complete 3 guided CERN operator missions from the briefing drawer.',
    category: 'Research',
    xpBonus: 90,
    href: '/simulations',
    check: (s) => s.completedMissions.length >= 3,
  },
  {
    id: 'ai-pilot',
    title: 'AI Co-Pilot Operator',
    description: 'Execute a live calculation or scenario with the PARTON AI Sim Bot.',
    category: 'Frontier',
    xpBonus: 40,
    href: '/simulations',
    check: (s) => s.aiSimsExecuted >= 1,
  },
  {
    id: 'archivist',
    title: 'Reproducible Archivist',
    description: 'Save a reproducible lab telemetry snapshot to your Lab Notebook.',
    category: 'Research',
    xpBonus: 40,
    href: '/notebook',
    check: (s) => s.notebookSaves >= 1,
  },
  {
    id: 'nobel-sigma',
    title: '5σ Laureate Track',
    description: 'Reach 1,000 XP or inspect 25+ interactive labs across the platform.',
    category: 'Frontier',
    xpBonus: 150,
    href: '/learn',
    check: (s) => s.xp >= 1000 || s.exploredLabs.length >= 25,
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
  // Always ensure first slot is reachable directly on /simulations + mix challenge/AI/notebook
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
