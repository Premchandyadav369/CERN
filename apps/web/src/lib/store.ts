import { create } from 'zustand';
import type { UnitSystem } from './units';
import type { LocaleCode } from './i18n';

export type UserLevel = 'BEGINNER' | 'UNDERGRAD' | 'RESEARCHER';
export type FontScalePct = 100 | 115 | 130;

export interface OperatorMission {
  id: string;
  title: string;
  badge: string;
  targetHref: string;
  instruction: string;
  eli5Hint: string;
}

export const OPERATOR_MISSIONS: OperatorMission[] = [
  {
    id: 'mission-lhc-beam',
    title: 'Ramp LHC to 6.8 TeV Nominal Beam',
    badge: 'CCC Chief Engineer',
    targetHref: '/simulations?module=lhc',
    instruction: 'Launch LHC Dynamics and set beam energy to ≥ 6,800 GeV without quenching.',
    eli5Hint: 'Open LHC Dynamics and slide the Proton Beam Energy up to 6,800 GeV!',
  },
  {
    id: 'mission-higgs-5sigma',
    title: 'Claim the 5σ Higgs Discovery',
    badge: 'Discovery Laureate',
    targetHref: '/simulations?module=discovery',
    instruction: 'Stream collision data or tune cuts until significance Z₀ reaches ≥ 5.0 σ.',
    eli5Hint: 'Go to 5-Sigma Discovery and hit Stream Collisions until significance crosses 5σ!',
  },
  {
    id: 'mission-isolde-tb161',
    title: 'Isolate Cancer Isotope ¹⁶¹Tb at ISOLDE',
    badge: 'Nuclear Alchemist',
    targetHref: '/simulations?module=isolde',
    instruction: 'Select ¹⁶¹Tb (CERN-MEDICIS) and Auto-Lock the magnetic separator dipole field.',
    eli5Hint: 'Open ISOLDE Nuclear Lab, click ¹⁶¹Tb, and press Auto-Lock!',
  },
  {
    id: 'mission-quench-recovery',
    title: 'Witness & Recover Cryo Superfluidity',
    badge: 'Cryo Specialist',
    targetHref: '/engineering',
    instruction: 'Visit Engineering Digital Twin and inspect the 1.9 K Superfluid He-II phase transition.',
    eli5Hint: 'Drag Temperature above 2.17 K in Engineering Twin, then cool it back to 1.9 K!',
  },
  {
    id: 'mission-ai-trigger',
    title: 'Run Live TriggerMind Neural Inference',
    badge: 'L1 Trigger Architect',
    targetHref: '/ai-lab',
    instruction: 'Execute real TriggerMind-MLP inference on a Higgs event inside AI Lab.',
    eli5Hint: 'Open AI Lab → Live Neural Inference and test a signal candidate event!',
  },
  {
    id: 'mission-rich-kaon',
    title: 'Solve Kaon vs Pion Cherenkov Threshold',
    badge: 'RICH Optics Master',
    targetHref: '/simulations?module=rich-medipix',
    instruction: 'Inspect LHCb RICH-1 Cherenkov emission below 9 GeV/c where Kaons go dark.',
    eli5Hint: 'Open RICH & Medipix and slide Momentum to 6 GeV/c in C₄F₁₀ gas!',
  },
  {
    id: 'mission-tva-prune',
    title: 'Prune a Red Line Nexus Branch',
    badge: 'TVA Timekeeper',
    targetHref: '/simulations?module=tva-timeline',
    instruction: 'Visit TVA Sacred Timeline and trigger Detonate Time-Charge (Prune) on divergent quantum branches.',
    eli5Hint: 'Open TVA Sacred Timeline and press DETONATE TIME-CHARGE (PRUNE)!',
  },
  {
    id: 'mission-tva-intake',
    title: 'Clear 5 Events on 40 MHz Intake Desk',
    badge: 'Minuteman Trigger',
    targetHref: '/simulations?module=tva-intake',
    instruction: 'Stamp Keep (Trigger) or Prune (Discard) on 5 simulated LHC events at the TVA Intake Desk.',
    eli5Hint: 'Go to TVA Intake Desk and accurately sort 5 particle collisions!',
  },
  {
    id: 'mission-arc-magnet',
    title: 'Energize HL-LHC Nb₃Sn Beyond 12 T',
    badge: 'Stark Cryo Engineer',
    targetHref: '/simulations?module=arc-magnet',
    instruction: 'Drive the Arc Magnet HUD above 12 Tesla using HL-LHC Nb₃Sn superconductors without quenching.',
    eli5Hint: 'Open Arc Magnet HUD, pick Nb₃Sn, and slide Magnetic Field above 12 T!',
  },
  {
    id: 'mission-quantum-zoom',
    title: 'Dive to 10⁻¹⁹ m Quark Substructure',
    badge: 'Quantum Explorer',
    targetHref: '/simulations?module=quantum-zoom',
    instruction: 'Zoom down past the Proton radius (10⁻¹⁵ m) into quarks and the electroweak scale (10⁻¹⁹ m).',
    eli5Hint: 'Open Quantum Realm Zoom and slide the scale exponent below -18!',
  },
];

function loadSavedMissions(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem('cernx_missions_v1');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadSavedTvaMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem('cernx_tva_mode_v1') === 'true';
  } catch {
    return false;
  }
}

export interface BetRecord {
  picked: number;
  won: boolean;
  wager: number;
}

interface SavedBetState {
  credits: number;
  streak: number;
  settled: Record<string, BetRecord>;
}

function loadSavedBets(): SavedBetState {
  if (typeof window === 'undefined') return { credits: 100, streak: 0, settled: {} };
  try {
    const raw = window.localStorage.getItem('cernx_bets_v1');
    if (!raw) return { credits: 100, streak: 0, settled: {} };
    const parsed = JSON.parse(raw) as Partial<SavedBetState>;
    return {
      credits: typeof parsed.credits === 'number' ? parsed.credits : 100,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      settled: parsed.settled && typeof parsed.settled === 'object' ? parsed.settled : {},
    };
  } catch {
    return { credits: 100, streak: 0, settled: {} };
  }
}

interface SavedChallengeState {
  completedChallenges: string[];
  testedLaws: string[];
}

function loadSavedChallenges(): SavedChallengeState {
  if (typeof window === 'undefined') return { completedChallenges: [], testedLaws: [] };
  try {
    const raw = window.localStorage.getItem('parton_challenges_v1');
    if (!raw) return { completedChallenges: [], testedLaws: [] };
    const parsed = JSON.parse(raw) as Partial<SavedChallengeState>;
    return {
      completedChallenges: Array.isArray(parsed.completedChallenges) ? parsed.completedChallenges : [],
      testedLaws: Array.isArray(parsed.testedLaws) ? parsed.testedLaws : [],
    };
  } catch {
    return { completedChallenges: [], testedLaws: [] };
  }
}

export interface A11yAndPrefsState {
  highContrast: boolean;
  colorblindSafe: boolean;
  fontScale: FontScalePct;
  dyslexiaFriendly: boolean;
  audioCaptions: boolean;
  unitSystem: UnitSystem;
  locale: LocaleCode;
}

const DEFAULT_PREFS: A11yAndPrefsState = {
  highContrast: false,
  colorblindSafe: false,
  fontScale: 100,
  dyslexiaFriendly: false,
  audioCaptions: true,
  unitSystem: 'SI',
  locale: 'en',
};

function loadSavedPrefs(): A11yAndPrefsState {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem('parton_a11y_prefs_v1');
    if (!raw) return DEFAULT_PREFS;
    const p = JSON.parse(raw) as Partial<A11yAndPrefsState>;
    return {
      highContrast: Boolean(p.highContrast),
      colorblindSafe: Boolean(p.colorblindSafe),
      fontScale: p.fontScale === 115 || p.fontScale === 130 ? p.fontScale : 100,
      dyslexiaFriendly: Boolean(p.dyslexiaFriendly),
      audioCaptions: p.audioCaptions !== undefined ? Boolean(p.audioCaptions) : true,
      unitSystem: p.unitSystem === 'AEROSPACE' || p.unitSystem === 'NATURAL' ? p.unitSystem : 'SI',
      locale: p.locale === 'fr' || p.locale === 'hi' || p.locale === 'es' ? p.locale : 'en',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePrefsToStorage(next: A11yAndPrefsState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem('parton_a11y_prefs_v1', JSON.stringify(next));
  } catch {}
}

export interface DailyProgressState {
  date: string;
  labsToday: string[];
  aiRunsToday: number;
  notebookSavesToday: number;
  challengesToday: number;
  lawProbesToday: number;
}

export interface AchievementToastItem {
  id: string;
  kind: 'badge' | 'rank' | 'quest';
  title: string;
  subtitle: string;
  xpDelta: number;
  timestamp: number;
}

const PROGRESSION_STORAGE_KEY = 'parton_progression_v1';

function todayIsoKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function emptyDailyProgress(date = todayIsoKey()): DailyProgressState {
  return {
    date,
    labsToday: [],
    aiRunsToday: 0,
    notebookSavesToday: 0,
    challengesToday: 0,
    lawProbesToday: 0,
  };
}

function normalizeDailyProgress(cur: DailyProgressState): DailyProgressState {
  const today = todayIsoKey();
  return cur.date === today ? cur : emptyDailyProgress(today);
}

interface PersistedProgression {
  xp: number;
  exploredLabs: string[];
  aiSimsExecuted: number;
  notebookSaves: number;
  unlockedBadges: string[];
  claimedDailyQuests: string[];
  gameHudEnabled: boolean;
  dailyProgress: DailyProgressState;
}

function loadSavedProgression(): PersistedProgression {
  const today = todayIsoKey();
  const fallback: PersistedProgression = {
    xp: 0,
    exploredLabs: [],
    aiSimsExecuted: 0,
    notebookSaves: 0,
    unlockedBadges: [],
    claimedDailyQuests: [],
    gameHudEnabled: true,
    dailyProgress: emptyDailyProgress(today),
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(PROGRESSION_STORAGE_KEY);
    if (!raw) return fallback;
    const p = JSON.parse(raw) as Partial<PersistedProgression>;
    const daily = p.dailyProgress && p.dailyProgress.date === today
      ? {
          date: today,
          labsToday: Array.isArray(p.dailyProgress.labsToday) ? p.dailyProgress.labsToday.filter((x): x is string => typeof x === 'string') : [],
          aiRunsToday: typeof p.dailyProgress.aiRunsToday === 'number' ? p.dailyProgress.aiRunsToday : 0,
          notebookSavesToday: typeof p.dailyProgress.notebookSavesToday === 'number' ? p.dailyProgress.notebookSavesToday : 0,
          challengesToday: typeof p.dailyProgress.challengesToday === 'number' ? p.dailyProgress.challengesToday : 0,
          lawProbesToday: typeof p.dailyProgress.lawProbesToday === 'number' ? p.dailyProgress.lawProbesToday : 0,
        }
      : emptyDailyProgress(today);
    return {
      xp: typeof p.xp === 'number' && Number.isFinite(p.xp) ? Math.max(0, p.xp) : 0,
      exploredLabs: Array.isArray(p.exploredLabs) ? p.exploredLabs.filter((x): x is string => typeof x === 'string') : [],
      aiSimsExecuted: typeof p.aiSimsExecuted === 'number' ? Math.max(0, p.aiSimsExecuted) : 0,
      notebookSaves: typeof p.notebookSaves === 'number' ? Math.max(0, p.notebookSaves) : 0,
      unlockedBadges: Array.isArray(p.unlockedBadges) ? p.unlockedBadges.filter((x): x is string => typeof x === 'string') : [],
      claimedDailyQuests: Array.isArray(p.claimedDailyQuests)
        ? p.claimedDailyQuests.filter((x): x is string => typeof x === 'string' && x.startsWith(`${today}:`))
        : [],
      gameHudEnabled: typeof p.gameHudEnabled === 'boolean' ? p.gameHudEnabled : true,
      dailyProgress: daily,
    };
  } catch {
    return fallback;
  }
}

function saveProgressionToStorage(next: PersistedProgression) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(next));
  } catch {}
}

export interface GlobalState {
  highContrast: boolean;
  setHighContrast: (v: boolean) => void;
  colorblindSafe: boolean;
  setColorblindSafe: (v: boolean) => void;
  fontScale: FontScalePct;
  setFontScale: (v: FontScalePct) => void;
  dyslexiaFriendly: boolean;
  setDyslexiaFriendly: (v: boolean) => void;
  audioCaptions: boolean;
  setAudioCaptions: (v: boolean) => void;
  lastAudioCaption: string | null;
  announceAudioCaption: (caption: string) => void;
  unitSystem: UnitSystem;
  setUnitSystem: (u: UnitSystem) => void;
  locale: LocaleCode;
  setLocale: (loc: LocaleCode) => void;
  aiDrawerOpen: boolean;
  setAiDrawerOpen: (open: boolean) => void;
  toggleAiDrawer: () => void;
  pendingAiPrompt: string | null;
  openAiWithPrompt: (prompt: string) => void;
  clearPendingAiPrompt: () => void;
  liveSrAnnouncement: string;
  setLiveSrAnnouncement: (msg: string) => void;
  hydrateAccessibilityPrefs: () => void;
  userLevel: UserLevel;
  setUserLevel: (level: UserLevel) => void;
  complexityLevel?: 'beginner' | 'undergrad' | 'researcher';
  eli5Mode: boolean;
  setEli5Mode: (active: boolean) => void;
  toggleEli5Mode: () => void;
  reduceMotion: boolean;
  setReduceMotion: (reduce: boolean) => void;
  dataClassOverlay: boolean;
  setDataClassOverlay: (active: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSoundEnabled: () => void;
  tvaMode: boolean;
  setTvaMode: (active: boolean) => void;
  toggleTvaMode: () => void;
  hydrateTvaMode: () => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  citationDrawerOpen: boolean;
  setCitationDrawerOpen: (open: boolean) => void;
  activeManifestId: string | null;
  setActiveManifestId: (id: string | null) => void;
  missionsOpen: boolean;
  setMissionsOpen: (open: boolean) => void;
  companionOpen: boolean;
  setCompanionOpen: (open: boolean) => void;
  toggleCompanion: () => void;
  completedMissions: string[];
  completeMission: (id: string) => void;
  resetMissions: () => void;
  hydrateMissions: () => void;
  betCredits: number;
  betStreak: number;
  settledBets: Record<string, BetRecord>;
  placePhysicsBet: (id: string, picked: number, correctIndex: number, wager: number) => void;
  resetBets: () => void;
  hydrateBets: () => void;
  completedChallenges: string[];
  testedLawViolations: string[];
  hydrateChallenges: () => void;
  completeChallenge: (id: string, rewardCredits: number) => void;
  recordLawViolation: (lawId: string) => void;
  xp: number;
  exploredLabs: string[];
  aiSimsExecuted: number;
  notebookSaves: number;
  unlockedBadges: string[];
  claimedDailyQuests: string[];
  dailyProgress: DailyProgressState;
  progressionOpen: boolean;
  setProgressionOpen: (open: boolean) => void;
  toggleProgression: () => void;
  gameHudEnabled: boolean;
  setGameHudEnabled: (enabled: boolean) => void;
  progressionHydrated: boolean;
  lastAchievementToast: AchievementToastItem | null;
  dismissAchievementToast: () => void;
  pushAchievementToast: (toast: Omit<AchievementToastItem, 'timestamp'>) => void;
  hydrateProgression: () => void;
  recordLabVisit: (labId: string) => void;
  recordAiSimRun: () => void;
  recordNotebookSave: () => void;
  grantUnlockedBadges: (badges: { id: string; title: string; xpBonus: number }[]) => void;
  claimDailyQuest: (questId: string, rewardXp: number, rewardCredits: number) => void;
  resetProgression: () => void;
}

export const useGlobalStore = create<GlobalState>((set, get) => ({
  highContrast: false,
  setHighContrast: (v) => {
    set({ highContrast: v });
    const s = get();
    savePrefsToStorage({
      highContrast: v,
      colorblindSafe: s.colorblindSafe,
      fontScale: s.fontScale,
      dyslexiaFriendly: s.dyslexiaFriendly,
      audioCaptions: s.audioCaptions,
      unitSystem: s.unitSystem,
      locale: s.locale,
    });
  },
  colorblindSafe: false,
  setColorblindSafe: (v) => {
    set({ colorblindSafe: v });
    const s = get();
    savePrefsToStorage({
      highContrast: s.highContrast,
      colorblindSafe: v,
      fontScale: s.fontScale,
      dyslexiaFriendly: s.dyslexiaFriendly,
      audioCaptions: s.audioCaptions,
      unitSystem: s.unitSystem,
      locale: s.locale,
    });
  },
  fontScale: 100,
  setFontScale: (v) => {
    set({ fontScale: v });
    const s = get();
    savePrefsToStorage({
      highContrast: s.highContrast,
      colorblindSafe: s.colorblindSafe,
      fontScale: v,
      dyslexiaFriendly: s.dyslexiaFriendly,
      audioCaptions: s.audioCaptions,
      unitSystem: s.unitSystem,
      locale: s.locale,
    });
  },
  dyslexiaFriendly: false,
  setDyslexiaFriendly: (v) => {
    set({ dyslexiaFriendly: v });
    const s = get();
    savePrefsToStorage({
      highContrast: s.highContrast,
      colorblindSafe: s.colorblindSafe,
      fontScale: s.fontScale,
      dyslexiaFriendly: v,
      audioCaptions: s.audioCaptions,
      unitSystem: s.unitSystem,
      locale: s.locale,
    });
  },
  audioCaptions: true,
  setAudioCaptions: (v) => {
    set({ audioCaptions: v });
    const s = get();
    savePrefsToStorage({
      highContrast: s.highContrast,
      colorblindSafe: s.colorblindSafe,
      fontScale: s.fontScale,
      dyslexiaFriendly: s.dyslexiaFriendly,
      audioCaptions: v,
      unitSystem: s.unitSystem,
      locale: s.locale,
    });
  },
  lastAudioCaption: null,
  announceAudioCaption: (caption) => set({ lastAudioCaption: caption }),
  unitSystem: 'SI',
  setUnitSystem: (u) => {
    set({ unitSystem: u });
    const s = get();
    savePrefsToStorage({
      highContrast: s.highContrast,
      colorblindSafe: s.colorblindSafe,
      fontScale: s.fontScale,
      dyslexiaFriendly: s.dyslexiaFriendly,
      audioCaptions: s.audioCaptions,
      unitSystem: u,
      locale: s.locale,
    });
  },
  locale: 'en',
  setLocale: (loc) => {
    set({ locale: loc });
    const s = get();
    savePrefsToStorage({
      highContrast: s.highContrast,
      colorblindSafe: s.colorblindSafe,
      fontScale: s.fontScale,
      dyslexiaFriendly: s.dyslexiaFriendly,
      audioCaptions: s.audioCaptions,
      unitSystem: s.unitSystem,
      locale: loc,
    });
  },
  aiDrawerOpen: false,
  setAiDrawerOpen: (open) => set({ aiDrawerOpen: open }),
  toggleAiDrawer: () => set((state) => ({ aiDrawerOpen: !state.aiDrawerOpen })),
  pendingAiPrompt: null,
  openAiWithPrompt: (prompt) => set({ aiDrawerOpen: true, pendingAiPrompt: prompt }),
  clearPendingAiPrompt: () => set({ pendingAiPrompt: null }),
  liveSrAnnouncement: '',
  setLiveSrAnnouncement: (msg) => set({ liveSrAnnouncement: msg }),
  hydrateAccessibilityPrefs: () => {
    const p = loadSavedPrefs();
    set(p);
  },
  userLevel: 'BEGINNER',
  complexityLevel: 'beginner',
  setUserLevel: (level) =>
    set(() => ({
      userLevel: level,
      complexityLevel: level.toLowerCase() as 'beginner' | 'undergrad' | 'researcher',
      eli5Mode: level === 'BEGINNER',
    })),
  eli5Mode: true,
  setEli5Mode: (active) => set({ eli5Mode: active }),
  toggleEli5Mode: () => set((state) => ({ eli5Mode: !state.eli5Mode })),
  reduceMotion: false,
  setReduceMotion: (reduce) => set({ reduceMotion: reduce }),
  dataClassOverlay: false,
  setDataClassOverlay: (active) => set({ dataClassOverlay: active }),
  soundEnabled: false,
  setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
  toggleSoundEnabled: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
  tvaMode: false,
  setTvaMode: (active) => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('cernx_tva_mode_v1', String(active));
      } catch {}
      document.documentElement.classList.toggle('cern-tva-theme', active);
    }
    set({ tvaMode: active });
  },
  toggleTvaMode: () =>
    set((state) => {
      const next = !state.tvaMode;
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem('cernx_tva_mode_v1', String(next));
        } catch {}
        document.documentElement.classList.toggle('cern-tva-theme', next);
      }
      return { tvaMode: next };
    }),
  hydrateTvaMode: () => {
    const saved = loadSavedTvaMode();
    if (typeof window !== 'undefined') {
      document.documentElement.classList.toggle('cern-tva-theme', saved);
    }
    set({ tvaMode: saved });
  },
  commandPaletteOpen: false,
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  citationDrawerOpen: false,
  setCitationDrawerOpen: (open) => set({ citationDrawerOpen: open }),
  activeManifestId: null,
  setActiveManifestId: (id) => set({ activeManifestId: id, citationDrawerOpen: id !== null }),
  missionsOpen: false,
  setMissionsOpen: (open) => set({ missionsOpen: open }),
  companionOpen: false,
  setCompanionOpen: (open) => set({ companionOpen: open }),
  toggleCompanion: () => set((state) => ({ companionOpen: !state.companionOpen })),
  completedMissions: [],
  hydrateMissions: () => set({ completedMissions: loadSavedMissions() }),
  completeMission: (id) =>
    set((state) => {
      if (state.completedMissions.includes(id)) return state;
      const next = [...state.completedMissions, id];
      const nextXp = state.xp + 80;
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem('cernx_missions_v1', JSON.stringify(next));
        } catch {}
      }
      saveProgressionToStorage({
        xp: nextXp,
        exploredLabs: state.exploredLabs,
        aiSimsExecuted: state.aiSimsExecuted,
        notebookSaves: state.notebookSaves,
        unlockedBadges: state.unlockedBadges,
        claimedDailyQuests: state.claimedDailyQuests,
        gameHudEnabled: state.gameHudEnabled,
        dailyProgress: normalizeDailyProgress(state.dailyProgress),
      });
      return {
        completedMissions: next,
        xp: nextXp,
        lastAchievementToast: state.gameHudEnabled
          ? {
              id: `mission-${id}`,
              kind: 'quest',
              title: 'Mission Cleared',
              subtitle: 'CERN operator milestone logged (+80 XP)',
              xpDelta: 80,
              timestamp: Date.now(),
            }
          : state.lastAchievementToast,
      };
    }),
  resetMissions: () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem('cernx_missions_v1');
      } catch {}
    }
    set({ completedMissions: [] });
  },
  betCredits: 100,
  betStreak: 0,
  settledBets: {},
  hydrateBets: () => {
    const saved = loadSavedBets();
    set({ betCredits: saved.credits, betStreak: saved.streak, settledBets: saved.settled });
  },
  placePhysicsBet: (id, picked, correctIndex, wager) =>
    set((state) => {
      const cleanWager = Math.max(10, Math.min(wager, Math.max(10, state.betCredits)));
      const won = picked === correctIndex;
      const nextCredits = Math.max(25, state.betCredits + (won ? cleanWager : -cleanWager));
      const nextStreak = won ? state.betStreak + 1 : 0;
      const nextSettled = { ...state.settledBets, [id]: { picked, won, wager: cleanWager } };
      const xpGain = won ? (nextStreak >= 3 ? 50 : 35) : 10;
      const nextXp = state.xp + xpGain;
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(
            'cernx_bets_v1',
            JSON.stringify({ credits: nextCredits, streak: nextStreak, settled: nextSettled })
          );
        } catch {}
      }
      saveProgressionToStorage({
        xp: nextXp,
        exploredLabs: state.exploredLabs,
        aiSimsExecuted: state.aiSimsExecuted,
        notebookSaves: state.notebookSaves,
        unlockedBadges: state.unlockedBadges,
        claimedDailyQuests: state.claimedDailyQuests,
        gameHudEnabled: state.gameHudEnabled,
        dailyProgress: normalizeDailyProgress(state.dailyProgress),
      });
      return {
        betCredits: nextCredits,
        betStreak: nextStreak,
        settledBets: nextSettled,
        xp: nextXp,
      };
    }),
  resetBets: () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem('cernx_bets_v1');
      } catch {}
    }
    set({ betCredits: 100, betStreak: 0, settledBets: {} });
  },
  completedChallenges: [],
  testedLawViolations: [],
  hydrateChallenges: () => {
    const saved = loadSavedChallenges();
    set({
      completedChallenges: saved.completedChallenges,
      testedLawViolations: saved.testedLaws,
    });
  },
  completeChallenge: (id, rewardCredits) =>
    set((state) => {
      if (state.completedChallenges.includes(id)) return state;
      const nextChallenges = [...state.completedChallenges, id];
      const nextCredits = state.betCredits + Math.max(0, rewardCredits);
      const nextXp = state.xp + 100;
      const daily = normalizeDailyProgress(state.dailyProgress);
      const nextDaily: DailyProgressState = { ...daily, challengesToday: daily.challengesToday + 1 };
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(
            'parton_challenges_v1',
            JSON.stringify({
              completedChallenges: nextChallenges,
              testedLaws: state.testedLawViolations,
            })
          );
          window.localStorage.setItem(
            'cernx_bets_v1',
            JSON.stringify({
              credits: nextCredits,
              streak: state.betStreak,
              settled: state.settledBets,
            })
          );
        } catch {}
      }
      saveProgressionToStorage({
        xp: nextXp,
        exploredLabs: state.exploredLabs,
        aiSimsExecuted: state.aiSimsExecuted,
        notebookSaves: state.notebookSaves,
        unlockedBadges: state.unlockedBadges,
        claimedDailyQuests: state.claimedDailyQuests,
        gameHudEnabled: state.gameHudEnabled,
        dailyProgress: nextDaily,
      });
      return {
        completedChallenges: nextChallenges,
        betCredits: nextCredits,
        xp: nextXp,
        dailyProgress: nextDaily,
        lastAchievementToast: state.gameHudEnabled
          ? {
              id: `challenge-${id}`,
              kind: 'quest',
              title: 'Challenge Solved',
              subtitle: `+100 XP · +${Math.max(0, rewardCredits)} Beam Credits`,
              xpDelta: 100,
              timestamp: Date.now(),
            }
          : state.lastAchievementToast,
      };
    }),
  recordLawViolation: (lawId) =>
    set((state) => {
      const daily = normalizeDailyProgress(state.dailyProgress);
      const isNewLaw = !state.testedLawViolations.includes(lawId);
      const nextLaws = isNewLaw ? [...state.testedLawViolations, lawId] : state.testedLawViolations;
      const nextDaily: DailyProgressState = { ...daily, lawProbesToday: daily.lawProbesToday + 1 };
      const xpGain = isNewLaw ? 40 : 0;
      const nextXp = state.xp + xpGain;
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(
            'parton_challenges_v1',
            JSON.stringify({
              completedChallenges: state.completedChallenges,
              testedLaws: nextLaws,
            })
          );
        } catch {}
      }
      saveProgressionToStorage({
        xp: nextXp,
        exploredLabs: state.exploredLabs,
        aiSimsExecuted: state.aiSimsExecuted,
        notebookSaves: state.notebookSaves,
        unlockedBadges: state.unlockedBadges,
        claimedDailyQuests: state.claimedDailyQuests,
        gameHudEnabled: state.gameHudEnabled,
        dailyProgress: nextDaily,
      });
      return { testedLawViolations: nextLaws, dailyProgress: nextDaily, xp: nextXp };
    }),
  xp: 0,
  exploredLabs: [],
  aiSimsExecuted: 0,
  notebookSaves: 0,
  unlockedBadges: [],
  claimedDailyQuests: [],
  dailyProgress: emptyDailyProgress(),
  progressionOpen: false,
  setProgressionOpen: (open) => set({ progressionOpen: open }),
  toggleProgression: () => set((s) => ({ progressionOpen: !s.progressionOpen })),
  gameHudEnabled: true,
  setGameHudEnabled: (enabled) =>
    set((state) => {
      const daily = normalizeDailyProgress(state.dailyProgress);
      saveProgressionToStorage({
        xp: state.xp,
        exploredLabs: state.exploredLabs,
        aiSimsExecuted: state.aiSimsExecuted,
        notebookSaves: state.notebookSaves,
        unlockedBadges: state.unlockedBadges,
        claimedDailyQuests: state.claimedDailyQuests,
        gameHudEnabled: enabled,
        dailyProgress: daily,
      });
      return {
        gameHudEnabled: enabled,
        lastAchievementToast: enabled ? state.lastAchievementToast : null,
      };
    }),
  progressionHydrated: false,
  lastAchievementToast: null,
  dismissAchievementToast: () => set({ lastAchievementToast: null }),
  pushAchievementToast: (toast) =>
    set((state) =>
      state.gameHudEnabled
        ? { lastAchievementToast: { ...toast, timestamp: Date.now() } }
        : state
    ),
  hydrateProgression: () => {
    const saved = loadSavedProgression();
    set({
      xp: saved.xp,
      exploredLabs: saved.exploredLabs,
      aiSimsExecuted: saved.aiSimsExecuted,
      notebookSaves: saved.notebookSaves,
      unlockedBadges: saved.unlockedBadges,
      claimedDailyQuests: saved.claimedDailyQuests,
      gameHudEnabled: saved.gameHudEnabled,
      dailyProgress: saved.dailyProgress,
      progressionHydrated: true,
    });
  },
  recordLabVisit: (labId) =>
    set((state) => {
      const cleanId = labId.trim();
      if (!cleanId) return state;
      const daily = normalizeDailyProgress(state.dailyProgress);
      const isNewGlobal = !state.exploredLabs.includes(cleanId);
      const isNewToday = !daily.labsToday.includes(cleanId);
      if (!isNewGlobal && !isNewToday && daily.date === state.dailyProgress.date) return state;
      const nextExplored = isNewGlobal ? [...state.exploredLabs, cleanId] : state.exploredLabs;
      const nextDaily: DailyProgressState = {
        ...daily,
        labsToday: isNewToday ? [...daily.labsToday, cleanId] : daily.labsToday,
      };
      const nextXp = state.xp + (isNewGlobal ? 15 : 0);
      saveProgressionToStorage({
        xp: nextXp,
        exploredLabs: nextExplored,
        aiSimsExecuted: state.aiSimsExecuted,
        notebookSaves: state.notebookSaves,
        unlockedBadges: state.unlockedBadges,
        claimedDailyQuests: state.claimedDailyQuests,
        gameHudEnabled: state.gameHudEnabled,
        dailyProgress: nextDaily,
      });
      return { exploredLabs: nextExplored, dailyProgress: nextDaily, xp: nextXp };
    }),
  recordAiSimRun: () =>
    set((state) => {
      const daily = normalizeDailyProgress(state.dailyProgress);
      const xpGain = daily.aiRunsToday < 10 ? 20 : 0;
      const nextAi = state.aiSimsExecuted + 1;
      const nextXp = state.xp + xpGain;
      const nextDaily: DailyProgressState = { ...daily, aiRunsToday: daily.aiRunsToday + 1 };
      saveProgressionToStorage({
        xp: nextXp,
        exploredLabs: state.exploredLabs,
        aiSimsExecuted: nextAi,
        notebookSaves: state.notebookSaves,
        unlockedBadges: state.unlockedBadges,
        claimedDailyQuests: state.claimedDailyQuests,
        gameHudEnabled: state.gameHudEnabled,
        dailyProgress: nextDaily,
      });
      return { aiSimsExecuted: nextAi, dailyProgress: nextDaily, xp: nextXp };
    }),
  recordNotebookSave: () =>
    set((state) => {
      const daily = normalizeDailyProgress(state.dailyProgress);
      const xpGain = daily.notebookSavesToday < 5 ? 25 : 0;
      const nextSaves = state.notebookSaves + 1;
      const nextXp = state.xp + xpGain;
      const nextDaily: DailyProgressState = {
        ...daily,
        notebookSavesToday: daily.notebookSavesToday + 1,
      };
      saveProgressionToStorage({
        xp: nextXp,
        exploredLabs: state.exploredLabs,
        aiSimsExecuted: state.aiSimsExecuted,
        notebookSaves: nextSaves,
        unlockedBadges: state.unlockedBadges,
        claimedDailyQuests: state.claimedDailyQuests,
        gameHudEnabled: state.gameHudEnabled,
        dailyProgress: nextDaily,
      });
      return { notebookSaves: nextSaves, dailyProgress: nextDaily, xp: nextXp };
    }),
  grantUnlockedBadges: (badges) =>
    set((state) => {
      const existing = new Set(state.unlockedBadges);
      const fresh = badges.filter((b) => !existing.has(b.id));
      if (fresh.length === 0) return state;
      const nextBadges = [...state.unlockedBadges, ...fresh.map((b) => b.id)];
      const bonusXp = fresh.reduce((sum, b) => sum + b.xpBonus, 0);
      const nextXp = state.xp + bonusXp;
      const daily = normalizeDailyProgress(state.dailyProgress);
      saveProgressionToStorage({
        xp: nextXp,
        exploredLabs: state.exploredLabs,
        aiSimsExecuted: state.aiSimsExecuted,
        notebookSaves: state.notebookSaves,
        unlockedBadges: nextBadges,
        claimedDailyQuests: state.claimedDailyQuests,
        gameHudEnabled: state.gameHudEnabled,
        dailyProgress: daily,
      });
      const lead = fresh[fresh.length - 1];
      return {
        unlockedBadges: nextBadges,
        xp: nextXp,
        lastAchievementToast: state.gameHudEnabled
          ? {
              id: `badge-${lead.id}`,
              kind: 'badge',
              title: fresh.length > 1 ? `${fresh.length} Badges Unlocked!` : `Badge: ${lead.title}`,
              subtitle: `+${bonusXp} XP awarded`,
              xpDelta: bonusXp,
              timestamp: Date.now(),
            }
          : state.lastAchievementToast,
      };
    }),
  claimDailyQuest: (questId, rewardXp, rewardCredits) =>
    set((state) => {
      const today = todayIsoKey();
      const key = `${today}:${questId}`;
      if (state.claimedDailyQuests.includes(key)) return state;
      const nextClaimed = [...state.claimedDailyQuests.filter((x) => x.startsWith(`${today}:`)), key];
      const nextXp = state.xp + Math.max(0, rewardXp);
      const nextCredits = state.betCredits + Math.max(0, rewardCredits);
      const daily = normalizeDailyProgress(state.dailyProgress);
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(
            'cernx_bets_v1',
            JSON.stringify({
              credits: nextCredits,
              streak: state.betStreak,
              settled: state.settledBets,
            })
          );
        } catch {}
      }
      saveProgressionToStorage({
        xp: nextXp,
        exploredLabs: state.exploredLabs,
        aiSimsExecuted: state.aiSimsExecuted,
        notebookSaves: state.notebookSaves,
        unlockedBadges: state.unlockedBadges,
        claimedDailyQuests: nextClaimed,
        gameHudEnabled: state.gameHudEnabled,
        dailyProgress: daily,
      });
      return {
        claimedDailyQuests: nextClaimed,
        xp: nextXp,
        betCredits: nextCredits,
        lastAchievementToast: state.gameHudEnabled
          ? {
              id: `daily-${questId}`,
              kind: 'quest',
              title: 'Daily Quest Claimed',
              subtitle: `+${rewardXp} XP · +${rewardCredits} Beam Credits`,
              xpDelta: rewardXp,
              timestamp: Date.now(),
            }
          : state.lastAchievementToast,
      };
    }),
  resetProgression: () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(PROGRESSION_STORAGE_KEY);
      } catch {}
    }
    set({
      xp: 0,
      exploredLabs: [],
      aiSimsExecuted: 0,
      notebookSaves: 0,
      unlockedBadges: [],
      claimedDailyQuests: [],
      dailyProgress: emptyDailyProgress(),
      lastAchievementToast: null,
    });
  },
}));
