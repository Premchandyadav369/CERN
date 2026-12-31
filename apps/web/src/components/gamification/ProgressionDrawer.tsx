'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useGlobalStore, OPERATOR_MISSIONS } from '@/lib/store';
import { useFocusTrap } from '@/lib/a11y';
import { playParticlePulse, playTemPadClick } from '@/lib/sonifier';
import {
  ACHIEVEMENT_BADGES,
  TOTAL_LAB_COUNT,
  computeScientistRank,
  evaluateNewlyUnlockedBadges,
  getDailyQuestsForDate,
  getTodayIsoDate,
} from '@/lib/gamification';
import { AchievementBadgeEmblem, RARITY_STYLE, RankSealSvg } from './BadgeArt';
import {
  Trophy,
  X,
  Zap,
  CheckCircle2,
  Lock,
  Pin,
  ArrowRight,
  Compass,
  Award,
  Eye,
  EyeOff,
  RotateCcw,
  UserCheck,
} from 'lucide-react';

export const ProgressionDrawer: React.FC = () => {
  const progressionOpen = useGlobalStore((s) => s.progressionOpen);
  const setProgressionOpen = useGlobalStore((s) => s.setProgressionOpen);
  const setMissionsOpen = useGlobalStore((s) => s.setMissionsOpen);
  const xp = useGlobalStore((s) => s.xp);
  const exploredLabs = useGlobalStore((s) => s.exploredLabs);
  const aiSimsExecuted = useGlobalStore((s) => s.aiSimsExecuted);
  const notebookSaves = useGlobalStore((s) => s.notebookSaves);
  const unlockedBadges = useGlobalStore((s) => s.unlockedBadges);
  const pinnedBadges = useGlobalStore((s) => s.pinnedBadges);
  const researcherName = useGlobalStore((s) => s.researcherName);
  const togglePinnedBadge = useGlobalStore((s) => s.togglePinnedBadge);
  const claimedDailyQuests = useGlobalStore((s) => s.claimedDailyQuests);
  const dailyProgress = useGlobalStore((s) => s.dailyProgress);
  const completedMissions = useGlobalStore((s) => s.completedMissions);
  const completedChallenges = useGlobalStore((s) => s.completedChallenges);
  const testedLawViolations = useGlobalStore((s) => s.testedLawViolations);
  const betCredits = useGlobalStore((s) => s.betCredits);
  const betStreak = useGlobalStore((s) => s.betStreak);
  const settledBets = useGlobalStore((s) => s.settledBets);
  const gameHudEnabled = useGlobalStore((s) => s.gameHudEnabled);
  const setGameHudEnabled = useGlobalStore((s) => s.setGameHudEnabled);
  const progressionHydrated = useGlobalStore((s) => s.progressionHydrated);
  const lastAchievementToast = useGlobalStore((s) => s.lastAchievementToast);
  const dismissAchievementToast = useGlobalStore((s) => s.dismissAchievementToast);
  const pushAchievementToast = useGlobalStore((s) => s.pushAchievementToast);
  const hydrateProgression = useGlobalStore((s) => s.hydrateProgression);
  const hydrateMissions = useGlobalStore((s) => s.hydrateMissions);
  const hydrateBets = useGlobalStore((s) => s.hydrateBets);
  const hydrateChallenges = useGlobalStore((s) => s.hydrateChallenges);
  const grantUnlockedBadges = useGlobalStore((s) => s.grantUnlockedBadges);
  const claimDailyQuest = useGlobalStore((s) => s.claimDailyQuest);
  const resetProgression = useGlobalStore((s) => s.resetProgression);
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const prevRankLevelRef = useRef<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useFocusTrap(progressionOpen, dialogRef, () => setProgressionOpen(false));

  // Hydrate all persisted progression stores once on client mount
  useEffect(() => {
    hydrateProgression();
    hydrateMissions();
    hydrateBets();
    hydrateChallenges();
  }, [hydrateProgression, hydrateMissions, hydrateBets, hydrateChallenges]);

  const wonBetsCount = Object.values(settledBets).filter((b) => b.won).length;
  const stats = {
    xp,
    exploredLabs,
    completedMissions,
    completedChallenges,
    testedLawViolations,
    betStreak,
    wonBetsCount,
    aiSimsExecuted,
    notebookSaves,
  };

  // Single-source-of-truth achievement evaluation
  useEffect(() => {
    if (!progressionHydrated) return;
    const wonCount = Object.values(settledBets).filter((b) => b.won).length;
    const fresh = evaluateNewlyUnlockedBadges(
      {
        xp,
        exploredLabs,
        completedMissions,
        completedChallenges,
        testedLawViolations,
        betStreak,
        wonBetsCount: wonCount,
        aiSimsExecuted,
        notebookSaves,
      },
      unlockedBadges
    );
    if (fresh.length > 0) {
      grantUnlockedBadges(
        fresh.map((b) => ({ id: b.id, title: b.title, xpBonus: b.xpBonus }))
      );
      playParticlePulse(988, 0.08, 0.06);
    }
  }, [
    progressionHydrated,
    xp,
    exploredLabs,
    completedMissions,
    completedChallenges,
    testedLawViolations,
    betStreak,
    settledBets,
    aiSimsExecuted,
    notebookSaves,
    unlockedBadges,
    grantUnlockedBadges,
  ]);

  const rank = computeScientistRank(xp);

  // Detect rank promotions cleanly without triggering on initial mount hydration
  useEffect(() => {
    if (!progressionHydrated) return;
    if (prevRankLevelRef.current === null) {
      prevRankLevelRef.current = rank.level;
      return;
    }
    if (rank.level > prevRankLevelRef.current) {
      prevRankLevelRef.current = rank.level;
      pushAchievementToast({
        id: `rank-${rank.level}`,
        kind: 'rank',
        title: `Promoted: Level ${rank.level} · ${rank.title}`,
        subtitle: `Clearance upgraded to ${rank.sigmaTag}`,
        xpDelta: 0,
      });
      playParticlePulse(1175, 0.1, 0.07);
    } else if (rank.level < prevRankLevelRef.current) {
      prevRankLevelRef.current = rank.level;
    }
  }, [progressionHydrated, rank.level, rank.title, rank.sigmaTag, pushAchievementToast]);

  // Auto-dismiss transient achievement toast
  useEffect(() => {
    if (!lastAchievementToast) return;
    const timer = window.setTimeout(() => {
      dismissAchievementToast();
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [lastAchievementToast, dismissAchievementToast]);

  const todayIso = getTodayIsoDate();
  const dailyQuests = getDailyQuestsForDate(todayIso);

  return (
    <>
      {/* Non-intrusive Achievement / Rank-Up Toast */}
      {gameHudEnabled && lastAchievementToast && !progressionOpen && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-[65] w-[calc(100%-2rem)] max-w-md bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#00E5FF] p-3 flex items-center justify-between gap-3 ${
            reduceMotion ? '' : 'transition-transform duration-200'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              playTemPadClick();
              dismissAchievementToast();
              setProgressionOpen(true);
            }}
            className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
          >
            <span className="shrink-0">
              {lastAchievementToast.kind === 'rank' ? (
                <RankSealSvg level={rank.level} size={42} />
              ) : lastAchievementToast.kind === 'badge' ? (
                (() => {
                  const badgeId = lastAchievementToast.id.replace(/^badge-/, '');
                  const badgeDef = ACHIEVEMENT_BADGES.find((b) => b.id === badgeId);
                  return badgeDef ? (
                    <AchievementBadgeEmblem
                      badgeId={badgeDef.id}
                      accent={badgeDef.accent}
                      secondary={badgeDef.secondary}
                      unlocked
                      size={42}
                    />
                  ) : (
                    <span className="p-2 bg-[#FFE600] text-black border-2 border-black inline-block">
                      <Trophy className="w-4 h-4" />
                    </span>
                  );
                })()
              ) : (
                <span className="p-2 bg-[#FFE600] text-black border-2 border-black inline-block">
                  <Trophy className="w-4 h-4" />
                </span>
              )}
            </span>
            <span className="min-w-0 block">
              <span className="block text-[10px] font-mono uppercase tracking-wider text-cern-cyan font-bold">
                {lastAchievementToast.kind === 'rank'
                  ? 'Clearance Promotion'
                  : lastAchievementToast.kind === 'badge'
                  ? 'Achievement Unlocked'
                  : 'Milestone Reached'}
              </span>
              <span className="block text-xs font-display font-black text-white truncate">
                {lastAchievementToast.title}
              </span>
              <span className="block text-[11px] font-mono text-text-secondary truncate">
                {lastAchievementToast.subtitle}
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={dismissAchievementToast}
            aria-label="Dismiss achievement notification"
            className="p-1 text-text-muted hover:text-white border border-white/15 bg-canvas-sub cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Focus-Trapped Progression & Daily Quests Drawer */}
      {progressionOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
          onClick={() => setProgressionOpen(false)}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="PARTON Scientist Progression, Daily Quests and Badges"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg h-full bg-canvas-surface border-l-4 border-black p-5 flex flex-col justify-between overflow-y-auto shadow-[-8px_0px_0px_#00E5FF]"
          >
            <div className="space-y-4">
              {/* Top Header */}
              <div className="flex items-center justify-between border-b-2 border-black pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-[#FFE600] border-2 border-black text-black">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-display font-black text-white uppercase tracking-tight">
                      Scientist Clearance &amp; Quests
                    </h2>
                    <p className="text-[11px] font-mono text-text-muted">
                      Earn XP exploring labs, solving benchmarks &amp; running AI sims ·{' '}
                      <kbd className="px-1 py-0.5 bg-canvas-sub border border-black text-cern-cyan font-bold">
                        Shift+R
                      </kbd>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setProgressionOpen(false)}
                  aria-label="Close progression drawer"
                  className="p-1.5 bg-canvas-sub border-2 border-black text-white hover:bg-cern-cyan hover:text-black cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scientist Clearance Card */}
              <div className="bg-canvas-sub border-2 border-black p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <RankSealSvg level={rank.level} size={56} className="shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono uppercase text-cern-cyan tracking-wider truncate">
                        {researcherName}
                      </div>
                      <div className="text-base font-display font-black text-white mt-0.5 truncate">
                        Level {rank.level} · {rank.title}
                      </div>
                      <Link
                        href="/profile"
                        onClick={() => setProgressionOpen(false)}
                        className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#FFE600] hover:underline mt-0.5"
                      >
                        <UserCheck className="w-3 h-3" />
                        <span>Open Profile &amp; Badge Vault →</span>
                      </Link>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className="inline-block px-2 py-0.5 text-[11px] font-mono font-black border-2 border-black text-black"
                      style={{ backgroundColor: rank.accent }}
                    >
                      {rank.sigmaTag}
                    </span>
                    <div className="text-xs font-mono font-bold text-[#FFE600] mt-1 tabular-nums">
                      {rank.xp.toLocaleString()} XP
                    </div>
                  </div>
                </div>

                {/* Progress Bar to Next Tier */}
                <div className="space-y-1">
                  <div className="w-full h-3 bg-canvas border border-black overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${rank.progressPct}%`, backgroundColor: rank.accent }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-text-muted tabular-nums">
                    <span>Tier floor: {rank.levelFloorXp} XP</span>
                    <span>
                      {rank.nextLevelXp !== null
                        ? `${rank.nextLevelXp - rank.xp} XP to Level ${rank.level + 1} (${rank.nextLevelXp} XP)`
                        : 'Maximum 5σ Laureate Clearance Reached'}
                    </span>
                  </div>
                </div>

                {/* 4 Live Domain KPIs + Credits */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <div className="bg-canvas-surface border border-black p-2">
                    <div className="text-[10px] font-mono text-text-muted uppercase">Labs Seen</div>
                    <div className="text-sm font-mono font-black text-cern-cyan tabular-nums">
                      {exploredLabs.length}/{TOTAL_LAB_COUNT}
                    </div>
                  </div>
                  <div className="bg-canvas-surface border border-black p-2">
                    <div className="text-[10px] font-mono text-text-muted uppercase">Challenges</div>
                    <div className="text-sm font-mono font-black text-emerald-400 tabular-nums">
                      {completedChallenges.length}/12
                    </div>
                  </div>
                  <div className="bg-canvas-surface border border-black p-2">
                    <div className="text-[10px] font-mono text-text-muted uppercase">Credits</div>
                    <div className="text-sm font-mono font-black text-[#FFE600] tabular-nums">
                      {betCredits} CR
                    </div>
                  </div>
                  <div className="bg-canvas-surface border border-black p-2">
                    <div className="text-[10px] font-mono text-text-muted uppercase">Win Streak</div>
                    <div className="text-sm font-mono font-black text-cern-magenta tabular-nums">
                      {betStreak}x
                    </div>
                  </div>
                </div>
              </div>

              {/* Daily Physics Quests */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono font-black uppercase tracking-wider text-cern-cyan flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Daily Shift Quests ({todayIso})</span>
                  </h3>
                  <span className="text-[10px] font-mono text-text-muted">Rotates daily UTC</span>
                </div>

                <div className="space-y-2">
                  {dailyQuests.map((q) => {
                    const claimKey = `${todayIso}:${q.id}`;
                    const claimed = claimedDailyQuests.includes(claimKey);
                    const curProgress = q.progress(dailyProgress, stats);
                    const ready = curProgress >= q.target;
                    const pct = Math.min(100, Math.round((curProgress / Math.max(1, q.target)) * 100));

                    return (
                      <div
                        key={q.id}
                        className={`p-3 border-2 border-black space-y-2 ${
                          claimed
                            ? 'bg-emerald-950/35'
                            : ready
                            ? 'bg-canvas-raised border-cern-cyan'
                            : 'bg-canvas-sub'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-display font-bold text-white flex items-center gap-1.5">
                              {claimed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                              <span>{q.title}</span>
                            </div>
                            <p className="text-[11px] font-sans text-text-secondary mt-0.5">
                              {q.description}
                            </p>
                          </div>
                          <div className="text-right shrink-0 font-mono text-[10px]">
                            <span className="block font-black text-[#FFE600]">+{q.rewardXp} XP</span>
                            <span className="block text-emerald-400">+{q.rewardCredits} CR</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 flex items-center gap-2">
                            <div className="flex-1 h-2 bg-canvas border border-black overflow-hidden">
                              <div
                                className="h-full bg-cern-cyan"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-mono text-text-muted tabular-nums">
                              {curProgress}/{q.target}
                            </span>
                          </div>

                          {claimed ? (
                            <span className="px-2 py-0.5 bg-emerald-400 text-black border border-black font-mono text-[10px] font-black uppercase">
                              Claimed
                            </span>
                          ) : ready ? (
                            <button
                              type="button"
                              onClick={() => {
                                playParticlePulse(1046, 0.08, 0.06);
                                claimDailyQuest(q.id, q.rewardXp, q.rewardCredits);
                              }}
                              className="px-2.5 py-1 bg-[#FFE600] hover:bg-amber-300 text-black border-2 border-black shadow-[2px_2px_0px_#000] font-mono text-[10px] font-black uppercase cursor-pointer"
                            >
                              Claim +{q.rewardXp} XP
                            </button>
                          ) : (
                            <Link
                              href={q.href}
                              onClick={() => setProgressionOpen(false)}
                              className="px-2 py-0.5 bg-cern-blue hover:bg-cern-accent text-white border border-black font-mono text-[10px] font-bold flex items-center gap-1"
                            >
                              <span>{q.actionLabel}</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 10 Achievement Badges */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono font-black uppercase tracking-wider text-[#FFE600] flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5" />
                    <span>
                      Domain Badges ({unlockedBadges.length}/{ACHIEVEMENT_BADGES.length})
                    </span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setProgressionOpen(false);
                      setMissionsOpen(true);
                    }}
                    className="text-[11px] font-mono text-cern-cyan hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Compass className="w-3 h-3" />
                    <span>Missions ({completedMissions.length}/{OPERATOR_MISSIONS.length})</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ACHIEVEMENT_BADGES.map((badge) => {
                    const unlocked = unlockedBadges.includes(badge.id);
                    const pinned = pinnedBadges.includes(badge.id);
                    const rarity = RARITY_STYLE[badge.rarity];
                    return (
                      <div
                        key={badge.id}
                        className={`p-2.5 border-2 border-black flex flex-col justify-between gap-2 ${
                          unlocked
                            ? 'bg-canvas-raised border-emerald-400'
                            : 'bg-canvas-sub opacity-85'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <AchievementBadgeEmblem
                            badgeId={badge.id}
                            accent={badge.accent}
                            secondary={badge.secondary}
                            unlocked={unlocked}
                            size={44}
                            className="shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-1">
                              <span
                                className={`text-xs font-display font-bold truncate ${
                                  unlocked ? 'text-white' : 'text-text-secondary'
                                }`}
                              >
                                {badge.title}
                              </span>
                              <span className="text-[10px] font-mono font-bold text-[#FFE600] shrink-0">
                                +{badge.xpBonus}
                              </span>
                            </div>
                            <p className="text-[10.5px] font-sans text-text-muted leading-snug mt-0.5">
                              {badge.description}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-0.5 text-[10px] font-mono">
                          <span
                            className="px-1.5 py-0.5 border font-bold"
                            style={{
                              backgroundColor: rarity.bg,
                              color: rarity.text,
                              borderColor: rarity.border,
                            }}
                          >
                            {rarity.label}
                          </span>
                          {unlocked ? (
                            <button
                              type="button"
                              onClick={() => {
                                playTemPadClick();
                                togglePinnedBadge(badge.id);
                              }}
                              className={`flex items-center gap-1 font-bold uppercase cursor-pointer ${
                                pinned ? 'text-[#FFE600]' : 'text-emerald-400 hover:text-white'
                              }`}
                              title="Pin or unpin this medallion to your Scientist Profile"
                            >
                              {pinned ? <Pin className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                              <span>{pinned ? 'Pinned' : 'Pin'}</span>
                            </button>
                          ) : (
                            <Link
                              href={badge.href}
                              onClick={() => setProgressionOpen(false)}
                              className="text-text-secondary hover:text-white underline flex items-center gap-1"
                            >
                              <Lock className="w-2.5 h-2.5" />
                              <span>Go unlock →</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer Controls */}
            <div className="pt-4 mt-4 border-t-2 border-black space-y-3 text-xs font-mono">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setGameHudEnabled(!gameHudEnabled)}
                  aria-pressed={gameHudEnabled}
                  className={`px-2.5 py-1.5 border-2 border-black font-bold flex items-center gap-1.5 cursor-pointer ${
                    gameHudEnabled
                      ? 'bg-cern-cyan text-black'
                      : 'bg-canvas-sub text-text-secondary hover:text-white'
                  }`}
                  title="Show or mute non-intrusive achievement popups and XP numbers in header"
                >
                  {gameHudEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>Game HUD: {gameHudEnabled ? 'Active' : 'Muted'}</span>
                </button>

                <Link
                  href="/profile"
                  onClick={() => setProgressionOpen(false)}
                  className="px-2.5 py-1.5 bg-[#FFE600] text-black border-2 border-black font-black hover:bg-amber-300 flex items-center gap-1"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Full Badge Vault →</span>
                </Link>
              </div>

              <div className="flex items-center justify-between pt-1">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="text-text-muted hover:text-red-400 flex items-center gap-1 font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset XP &amp; Quests</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetProgression();
                        setConfirmReset(false);
                      }}
                      className="px-2 py-0.5 bg-red-600 text-white border border-black font-bold cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2 py-0.5 bg-canvas-sub text-text-secondary border border-black cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
                <span className="text-text-muted">Saved locally · Zero login</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
