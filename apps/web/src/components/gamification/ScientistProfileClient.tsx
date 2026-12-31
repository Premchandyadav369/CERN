'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useGlobalStore, OPERATOR_MISSIONS } from '@/lib/store';
import {
  ACHIEVEMENT_BADGES,
  DOMAIN_COVERAGE_TRACKS,
  RANK_TIERS,
  SPECIALIZATION_TRACKS,
  TOTAL_LAB_COUNT,
  computeScientistRank,
  getDailyQuestsForDate,
  getTodayIsoDate,
  type AchievementBadgeDef,
} from '@/lib/gamification';
import { AchievementBadgeEmblem, RARITY_STYLE, RankSealSvg } from './BadgeArt';
import { playParticlePulse, playTemPadClick } from '@/lib/sonifier';
import {
  Trophy,
  Award,
  CheckCircle2,
  Lock,
  Pin,
  PinOff,
  Camera,
  ArrowRight,
  Zap,
  Compass,
  Edit3,
  Check,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

type BadgeFilter = 'ALL' | 'UNLOCKED' | 'LOCKED' | 'Explore' | 'Mastery' | 'Research' | 'Frontier';

export const ScientistProfileClient: React.FC = () => {
  const xp = useGlobalStore((s) => s.xp);
  const exploredLabs = useGlobalStore((s) => s.exploredLabs);
  const aiSimsExecuted = useGlobalStore((s) => s.aiSimsExecuted);
  const notebookSaves = useGlobalStore((s) => s.notebookSaves);
  const unlockedBadges = useGlobalStore((s) => s.unlockedBadges);
  const pinnedBadges = useGlobalStore((s) => s.pinnedBadges);
  const researcherName = useGlobalStore((s) => s.researcherName);
  const specializationTrack = useGlobalStore((s) => s.specializationTrack);
  const completedMissions = useGlobalStore((s) => s.completedMissions);
  const completedChallenges = useGlobalStore((s) => s.completedChallenges);
  const testedLawViolations = useGlobalStore((s) => s.testedLawViolations);
  const betCredits = useGlobalStore((s) => s.betCredits);
  const betStreak = useGlobalStore((s) => s.betStreak);
  const settledBets = useGlobalStore((s) => s.settledBets);
  const claimedDailyQuests = useGlobalStore((s) => s.claimedDailyQuests);
  const dailyProgress = useGlobalStore((s) => s.dailyProgress);

  const setResearcherName = useGlobalStore((s) => s.setResearcherName);
  const setSpecializationTrack = useGlobalStore((s) => s.setSpecializationTrack);
  const togglePinnedBadge = useGlobalStore((s) => s.togglePinnedBadge);
  const claimDailyQuest = useGlobalStore((s) => s.claimDailyQuest);
  const setMissionsOpen = useGlobalStore((s) => s.setMissionsOpen);
  const resetProgression = useGlobalStore((s) => s.resetProgression);

  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [filter, setFilter] = useState<BadgeFilter>('ALL');
  const [selectedBadgeId, setSelectedBadgeId] = useState<string>(ACHIEVEMENT_BADGES[0].id);
  const [confirmReset, setConfirmReset] = useState(false);

  const wonBetsCount = useMemo(
    () => Object.values(settledBets).filter((b) => b.won).length,
    [settledBets]
  );

  const stats = useMemo(
    () => ({
      xp,
      exploredLabs,
      completedMissions,
      completedChallenges,
      testedLawViolations,
      betStreak,
      wonBetsCount,
      aiSimsExecuted,
      notebookSaves,
    }),
    [
      xp,
      exploredLabs,
      completedMissions,
      completedChallenges,
      testedLawViolations,
      betStreak,
      wonBetsCount,
      aiSimsExecuted,
      notebookSaves,
    ]
  );

  const rank = computeScientistRank(xp);
  const todayIso = getTodayIsoDate();
  const dailyQuests = getDailyQuestsForDate(todayIso);

  const filteredBadges = useMemo(() => {
    return ACHIEVEMENT_BADGES.filter((b) => {
      const owned = unlockedBadges.includes(b.id);
      if (filter === 'ALL') return true;
      if (filter === 'UNLOCKED') return owned;
      if (filter === 'LOCKED') return !owned;
      return b.category === filter;
    });
  }, [filter, unlockedBadges]);

  const inspectedBadge: AchievementBadgeDef =
    ACHIEVEMENT_BADGES.find((b) => b.id === selectedBadgeId) || ACHIEVEMENT_BADGES[0];
  const inspectedOwned = unlockedBadges.includes(inspectedBadge.id);
  const inspectedPinned = pinnedBadges.includes(inspectedBadge.id);
  const inspectedProgress = inspectedBadge.progress(stats);
  const inspectedRarity = RARITY_STYLE[inspectedBadge.rarity];

  const equippedList: AchievementBadgeDef[] = pinnedBadges
    .map((id) => ACHIEVEMENT_BADGES.find((b) => b.id === id))
    .filter((b): b is AchievementBadgeDef => Boolean(b));

  const handleSaveName = () => {
    if (draftName.trim()) setResearcherName(draftName);
    setEditingName(false);
    playTemPadClick();
  };

  const handleExportDossierPng = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background plate
    ctx.fillStyle = '#05080F';
    ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = '#090F1D';
    ctx.fillRect(28, 28, 1144, 574);
    ctx.strokeStyle = rank.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 1144, 574);

    // Header band
    ctx.fillStyle = '#0D1628';
    ctx.fillRect(30, 30, 1140, 112);
    ctx.fillStyle = rank.accent;
    ctx.fillRect(30, 138, 1140, 4);

    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#00E5FF';
    ctx.fillText('PARTON // CERN-INSPIRED SCIENTIFIC WORKBENCH DOSSIER', 56, 62);

    ctx.font = 'bold 34px sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(researcherName, 56, 106);

    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = rank.accent;
    ctx.textAlign = 'right';
    ctx.fillText(`LEVEL ${rank.level} · ${rank.title.toUpperCase()} (${rank.sigmaTag})`, 1140, 86);
    ctx.fillStyle = '#FFE600';
    ctx.fillText(`${rank.xp.toLocaleString()} XP · ${unlockedBadges.length}/12 BADGES`, 1140, 114);
    ctx.textAlign = 'left';

    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(`SPECIALIZATION TRACK: ${specializationTrack.toUpperCase()}`, 56, 178);

    // KPI Row
    const kpis = [
      { label: 'LABS EXPLORED', val: `${exploredLabs.length}/${TOTAL_LAB_COUNT}`, color: '#00E5FF' },
      { label: 'CHALLENGES', val: `${completedChallenges.length}/12`, color: '#00FF66' },
      { label: 'MISSIONS', val: `${completedMissions.length}/${OPERATOR_MISSIONS.length}`, color: '#38BDF8' },
      { label: 'BEAM CREDITS', val: `${betCredits} CR`, color: '#FFE600' },
      { label: 'WIN STREAK', val: `${betStreak}x`, color: '#FF0055' },
    ];
    kpis.forEach((k, idx) => {
      const bx = 56 + idx * 220;
      ctx.fillStyle = '#0D1628';
      ctx.fillRect(bx, 200, 204, 88);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, 200, 204, 88);
      ctx.font = 'bold 12px monospace';
      ctx.fillStyle = '#94A3B8';
      ctx.fillText(k.label, bx + 14, 228);
      ctx.font = 'bold 28px monospace';
      ctx.fillStyle = k.color;
      ctx.fillText(k.val, bx + 14, 268);
    });

    // Unlocked Badge Seals Strip
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#FFE600';
    ctx.fillText(`EARNED MEDALLION VAULT (${unlockedBadges.length}/${ACHIEVEMENT_BADGES.length})`, 56, 330);

    ACHIEVEMENT_BADGES.forEach((b, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const x = 56 + col * 276;
      const y = 348 + row * 72;
      const owned = unlockedBadges.includes(b.id);

      ctx.fillStyle = owned ? '#101C33' : '#070B14';
      ctx.fillRect(x, y, 262, 58);
      ctx.strokeStyle = owned ? b.accent : '#1E293B';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 262, 58);

      ctx.beginPath();
      ctx.arc(x + 28, y + 29, 15, 0, Math.PI * 2);
      ctx.fillStyle = owned ? b.accent : '#1E293B';
      ctx.fill();
      ctx.font = 'bold 10px monospace';
      ctx.fillStyle = owned ? '#000000' : '#64748B';
      ctx.textAlign = 'center';
      ctx.fillText(owned ? 'OK' : '--', x + 28, y + 33);
      ctx.textAlign = 'left';

      ctx.font = 'bold 13px sans-serif';
      ctx.fillStyle = owned ? '#FFFFFF' : '#64748B';
      ctx.fillText(b.title.slice(0, 22), x + 54, y + 26);

      ctx.font = '11px monospace';
      ctx.fillStyle = owned ? b.secondary : '#475569';
      ctx.fillText(`${b.symbolCode} · ${b.rarity.toUpperCase()}`, x + 54, y + 44);
    });

    ctx.font = '12px monospace';
    ctx.fillStyle = '#64748B';
    ctx.fillText(
      `Exported ${new Date().toISOString().slice(0, 10)} UTC · parton.vercel.app/profile`,
      56,
      584
    );

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `parton-scientist-profile-${researcherName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.click();
    playParticlePulse(988, 0.08, 0.06);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Dossier Banner */}
      <section className="bg-canvas-surface border-3 border-black shadow-[8px_8px_0px_#000] p-5 sm:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left: Rank Seal + Editable Callsign */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="shrink-0 flex items-center justify-center bg-canvas-sub border-2 border-black p-2.5 shadow-[4px_4px_0px_#000]">
              <RankSealSvg level={rank.level} size={96} />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-mono font-black uppercase bg-cern-cyan text-black border border-black">
                  Scientist Dossier
                </span>
                <span
                  className="px-2 py-0.5 text-[10px] font-mono font-black uppercase border border-black text-black"
                  style={{ backgroundColor: rank.accent }}
                >
                  Level {rank.level} · {rank.sigmaTag}
                </span>
              </div>

              {!editingName ? (
                <div className="flex items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-display font-black text-white tracking-tight">
                    {researcherName}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(researcherName);
                      setEditingName(true);
                    }}
                    aria-label="Edit researcher callsign"
                    className="p-1.5 bg-canvas-sub hover:bg-canvas-raised border border-black text-text-secondary hover:text-white cursor-pointer"
                    title="Customize your display callsign"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                    maxLength={36}
                    aria-label="Researcher callsign input"
                    className="px-3 py-1.5 bg-[#05080F] border-2 border-cern-cyan text-white font-display font-bold text-lg outline-none placeholder:text-text-muted"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleSaveName}
                    className="px-3 py-1.5 bg-[#00FF66] text-black font-mono text-xs font-black border-2 border-black flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                </div>
              )}

              <p className="text-xs font-sans text-text-secondary max-w-xl">
                <strong className="text-white">{rank.title}:</strong> {rank.clearanceNote}
              </p>

              {/* Specialization Track Selector */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[10px] font-mono uppercase text-text-muted">Focus Track:</span>
                <select
                  value={specializationTrack}
                  onChange={(e) => setSpecializationTrack(e.target.value)}
                  aria-label="Select research specialization track"
                  className="px-2.5 py-1 bg-canvas-sub border-2 border-black text-xs font-mono text-cern-cyan font-bold cursor-pointer"
                >
                  {SPECIALIZATION_TRACKS.map((track) => (
                    <option key={track} value={track}>
                      {track}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Right: Equipped Ribbon Showcase + Export PNG */}
          <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
            <div className="w-full lg:w-auto bg-canvas-sub border-2 border-black p-3 space-y-2">
              <div className="flex items-center justify-between gap-4 text-[10px] font-mono uppercase">
                <span className="text-[#FFE600] font-bold flex items-center gap-1">
                  <Pin className="w-3 h-3" />
                  Equipped Profile Ribbons ({equippedList.length}/3)
                </span>
                <span className="text-text-muted">Click any unlocked badge below</span>
              </div>
              <div className="flex items-center gap-2.5">
                {[0, 1, 2].map((slot) => {
                  const item = equippedList[slot];
                  if (!item) {
                    return (
                      <div
                        key={slot}
                        className="w-16 h-16 bg-canvas border border-dashed border-white/20 flex items-center justify-center text-[10px] font-mono text-text-muted"
                        title="Pin any unlocked badge to display here"
                      >
                        Slot {slot + 1}
                      </div>
                    );
                  }
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedBadgeId(item.id)}
                      className="w-16 h-16 bg-canvas-surface border-2 border-black hover:border-cern-cyan p-1 flex flex-col items-center justify-center cursor-pointer transition-colors"
                      title={`${item.title} (${item.symbolCode})`}
                    >
                      <AchievementBadgeEmblem
                        badgeId={item.id}
                        accent={item.accent}
                        secondary={item.secondary}
                        unlocked
                        size={46}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportDossierPng}
                className="px-3 py-2 bg-[#FFE600] hover:bg-amber-300 text-black font-mono text-xs font-black border-2 border-black shadow-[3px_3px_0px_#000] flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>Export Profile Card PNG</span>
              </button>
              <Link
                href="/simulations"
                className="px-3 py-2 bg-cern-blue hover:bg-cern-accent text-white font-mono text-xs font-bold border-2 border-black shadow-[3px_3px_0px_#000] flex items-center gap-1.5"
              >
                <span>Open 44 Labs</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* XP Tier Progress + 6 KPIs */}
        <div className="space-y-3 pt-2 border-t-2 border-black">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-white font-bold">
              Experience: <strong className="text-[#FFE600]">{rank.xp.toLocaleString()} XP</strong>
            </span>
            <span className="text-text-secondary">
              {rank.nextLevelXp !== null
                ? `${rank.nextLevelXp - rank.xp} XP needed for Level ${rank.level + 1} (${rank.nextLevelXp} XP)`
                : 'Maximum 5σ Laureate Clearance achieved'}
            </span>
          </div>
          <div className="w-full h-3.5 bg-canvas border-2 border-black overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${rank.progressPct}%`, backgroundColor: rank.accent }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
            {[
              { label: 'Badges Earned', val: `${unlockedBadges.length}/${ACHIEVEMENT_BADGES.length}`, color: 'text-[#FFE600]' },
              { label: 'Labs Explored', val: `${exploredLabs.length}/${TOTAL_LAB_COUNT}`, color: 'text-cern-cyan' },
              { label: 'Challenges', val: `${completedChallenges.length}/12`, color: 'text-emerald-400' },
              { label: 'Missions', val: `${completedMissions.length}/${OPERATOR_MISSIONS.length}`, color: 'text-sky-400' },
              { label: 'Beam Credits', val: `${betCredits} CR`, color: 'text-amber-300' },
              { label: 'AI Runs / Saves', val: `${aiSimsExecuted} / ${notebookSaves}`, color: 'text-cern-magenta' },
            ].map((k) => (
              <div key={k.label} className="bg-canvas-sub border-2 border-black p-2.5">
                <div className="text-[10px] font-mono uppercase text-text-muted">{k.label}</div>
                <div className={`text-base font-mono font-black tabular-nums mt-0.5 ${k.color}`}>
                  {k.val}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Vault Grid: Left Badge Vault + Right Inspector */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-display font-black text-white uppercase tracking-tight flex items-center gap-2">
              <Award className="w-5 h-5 text-[#FFE600]" />
              <span>Custom Medallion &amp; Badge Vault (12)</span>
            </h2>
            <p className="text-xs font-sans text-text-secondary">
              Each badge features custom-engineered scientific geometry. Select any badge to inspect its physics motif or pin it to your profile.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 font-mono text-[10.5px] shrink-0">
            {(
              [
                ['ALL', `All (${ACHIEVEMENT_BADGES.length})`],
                ['UNLOCKED', `Unlocked (${unlockedBadges.length})`],
                ['LOCKED', `Locked (${ACHIEVEMENT_BADGES.length - unlockedBadges.length})`],
                ['Explore', 'Explore'],
                ['Mastery', 'Mastery'],
                ['Research', 'Research'],
                ['Frontier', 'Frontier'],
              ] as [BadgeFilter, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`px-2 py-1 border-2 border-black font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  filter === id
                    ? 'bg-cern-cyan text-black'
                    : 'bg-canvas-surface text-text-secondary hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Vault Cards Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            {filteredBadges.map((b) => {
              const owned = unlockedBadges.includes(b.id);
              const pinned = pinnedBadges.includes(b.id);
              const selected = inspectedBadge.id === b.id;
              const prog = b.progress(stats);
              const pct = Math.min(100, Math.round((prog.current / Math.max(1, prog.target)) * 100));
              const rarity = RARITY_STYLE[b.rarity];

              return (
                <div
                  key={b.id}
                  onClick={() => setSelectedBadgeId(b.id)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedBadgeId(b.id)}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected}
                  className={`text-left p-3.5 border-3 border-black flex flex-col justify-between gap-3 cursor-pointer transition-all ${
                    selected
                      ? 'bg-canvas-raised shadow-[5px_5px_0px_#00E5FF] border-cern-cyan'
                      : owned
                      ? 'bg-canvas-surface shadow-[4px_4px_0px_#000] hover:bg-canvas-raised'
                      : 'bg-canvas-sub shadow-[3px_3px_0px_#000] opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="px-1.5 py-0.5 text-[9px] font-mono font-black uppercase border"
                      style={{
                        backgroundColor: rarity.bg,
                        color: rarity.text,
                        borderColor: rarity.border,
                      }}
                    >
                      {rarity.label}
                    </span>
                    <div className="flex items-center gap-1">
                      {pinned && (
                        <span
                          className="p-0.5 bg-[#FFE600] text-black border border-black"
                          title="Pinned to Profile Ribbons"
                        >
                          <Pin className="w-3 h-3" />
                        </span>
                      )}
                      {owned ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-text-muted" />
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-center py-1">
                    <AchievementBadgeEmblem
                      badgeId={b.id}
                      accent={b.accent}
                      secondary={b.secondary}
                      unlocked={owned}
                      size={74}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="text-sm font-display font-black text-white truncate">
                        {b.title}
                      </h3>
                      <span className="text-[10px] font-mono font-black text-[#FFE600] shrink-0">
                        +{b.xpBonus}
                      </span>
                    </div>
                    <p className="text-[11px] font-sans text-text-secondary line-clamp-2 min-h-[30px]">
                      {b.description}
                    </p>
                    <div className="space-y-1 pt-0.5">
                      <div className="w-full h-1.5 bg-canvas border border-black overflow-hidden">
                        <div
                          className="h-full"
                          style={{
                            width: `${owned ? 100 : pct}%`,
                            backgroundColor: owned ? '#00FF66' : b.accent,
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[9.5px] font-mono text-text-muted">
                        <span>{b.symbolCode}</span>
                        <span>{owned ? 'UNLOCKED' : prog.label}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Dedicated Badge Inspector */}
          <aside className="lg:col-span-4 bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] p-5 space-y-4 sticky top-20">
            <div className="flex items-center justify-between border-b-2 border-black pb-2.5">
              <span className="text-[11px] font-mono font-black uppercase text-cern-cyan">
                Medallion Inspector · {inspectedBadge.symbolCode}
              </span>
              <span
                className="px-2 py-0.5 text-[10px] font-mono font-black uppercase border"
                style={{
                  backgroundColor: inspectedRarity.bg,
                  color: inspectedRarity.text,
                  borderColor: inspectedRarity.border,
                }}
              >
                {inspectedRarity.label}
              </span>
            </div>

            <div className="flex flex-col items-center justify-center bg-canvas-sub border-2 border-black p-6">
              <AchievementBadgeEmblem
                badgeId={inspectedBadge.id}
                accent={inspectedBadge.accent}
                secondary={inspectedBadge.secondary}
                unlocked={inspectedOwned}
                size={124}
              />
              <span className="mt-3 text-xs font-mono font-bold uppercase text-text-muted">
                {inspectedBadge.category} Division · +{inspectedBadge.xpBonus} XP Bonus
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-display font-black text-white">
                {inspectedBadge.title}
              </h3>
              <p className="text-xs font-sans text-text-secondary leading-relaxed">
                {inspectedBadge.description}
              </p>
              <div className="p-3 bg-canvas-sub border border-black text-[11px] font-mono text-cern-cyan leading-relaxed">
                &ldquo;{inspectedBadge.lore}&rdquo;
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono text-text-secondary">
                <span>Unlock Progress</span>
                <span className={inspectedOwned ? 'text-emerald-400 font-bold' : 'text-white'}>
                  {inspectedOwned ? 'Completed' : inspectedProgress.label}
                </span>
              </div>
              <div className="w-full h-2.5 bg-canvas border border-black overflow-hidden">
                <div
                  className="h-full"
                  style={{
                    width: `${
                      inspectedOwned
                        ? 100
                        : Math.min(
                            100,
                            Math.round(
                              (inspectedProgress.current / Math.max(1, inspectedProgress.target)) * 100
                            )
                          )
                    }%`,
                    backgroundColor: inspectedOwned ? '#00FF66' : inspectedBadge.accent,
                  }}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {inspectedOwned ? (
                <button
                  type="button"
                  onClick={() => {
                    playTemPadClick();
                    togglePinnedBadge(inspectedBadge.id);
                  }}
                  className={`flex-1 px-3 py-2 border-2 border-black font-mono text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
                    inspectedPinned
                      ? 'bg-[#FFE600] text-black'
                      : 'bg-canvas-sub hover:bg-canvas-raised text-white'
                  }`}
                >
                  {inspectedPinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                  <span>{inspectedPinned ? 'Unpin Ribbon' : 'Pin to Profile Ribbon'}</span>
                </button>
              ) : (
                <Link
                  href={inspectedBadge.href}
                  className="flex-1 px-3 py-2 bg-cern-cyan hover:bg-[#5df0ff] text-black border-2 border-black shadow-[3px_3px_0px_#000] font-mono text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <span>Go Unlock This Badge</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* Bottom 2-Column Section: 6-Tier Clearance Seals + Domain Coverage & Quests */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 6 Rank Seal Tiers */}
        <div className="lg:col-span-7 bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-black text-white uppercase flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>6 Clearance Seals &amp; Rank Ladder</span>
            </h2>
            <button
              type="button"
              onClick={() => setMissionsOpen(true)}
              className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Missions ({completedMissions.length}/{OPERATOR_MISSIONS.length})</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {RANK_TIERS.map((tier) => {
              const unlocked = xp >= tier.minXp;
              const isCurrent = rank.level === tier.level;
              return (
                <div
                  key={tier.level}
                  className={`p-3 border-2 border-black flex items-center gap-3 ${
                    isCurrent
                      ? 'bg-canvas-raised border-cern-cyan shadow-[3px_3px_0px_#00E5FF]'
                      : unlocked
                      ? 'bg-canvas-sub'
                      : 'bg-canvas opacity-70'
                  }`}
                >
                  <RankSealSvg level={tier.level} size={56} className="shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="text-[10px] font-mono font-black px-1.5 py-0.5 text-black border border-black"
                        style={{ backgroundColor: unlocked ? tier.accent : '#64748B' }}
                      >
                        L{tier.level} · {tier.sigmaTag}
                      </span>
                      <span className="text-[10px] font-mono text-[#FFE600] font-bold">
                        {tier.minXp} XP
                      </span>
                    </div>
                    <div className="text-sm font-display font-bold text-white truncate mt-1">
                      {tier.title}
                    </div>
                    <p className="text-[11px] font-sans text-text-muted line-clamp-2">
                      {tier.clearanceNote}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Daily Shift Quests + 5-Division Lab Coverage */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] p-5 space-y-3">
            <h2 className="text-base font-display font-black text-white uppercase flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#FFE600]" />
              <span>Today&apos;s Shift Quests ({todayIso})</span>
            </h2>
            <div className="space-y-2">
              {dailyQuests.map((q) => {
                const claimKey = `${todayIso}:${q.id}`;
                const claimed = claimedDailyQuests.includes(claimKey);
                const cur = q.progress(dailyProgress, stats);
                const ready = cur >= q.target;
                return (
                  <div key={q.id} className="p-2.5 bg-canvas-sub border border-black flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-display font-bold text-white truncate">{q.title}</div>
                      <div className="text-[10px] font-mono text-text-muted">
                        {cur}/{q.target} · +{q.rewardXp} XP · +{q.rewardCredits} CR
                      </div>
                    </div>
                    {claimed ? (
                      <span className="px-2 py-0.5 bg-emerald-400 text-black font-mono text-[10px] font-black border border-black">
                        Claimed
                      </span>
                    ) : ready ? (
                      <button
                        type="button"
                        onClick={() => {
                          playParticlePulse(1046, 0.08, 0.06);
                          claimDailyQuest(q.id, q.rewardXp, q.rewardCredits);
                        }}
                        className="px-2 py-1 bg-[#FFE600] text-black font-mono text-[10px] font-black border border-black cursor-pointer shrink-0"
                      >
                        Claim +{q.rewardXp} XP
                      </button>
                    ) : (
                      <Link
                        href={q.href}
                        className="px-2 py-0.5 bg-cern-blue text-white font-mono text-[10px] font-bold border border-black shrink-0"
                      >
                        {q.actionLabel}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] p-5 space-y-3">
            <h2 className="text-base font-display font-black text-white uppercase flex items-center gap-2">
              <Trophy className="w-4 h-4 text-cern-cyan" />
              <span>Division Lab Coverage</span>
            </h2>
            <div className="space-y-2.5">
              {DOMAIN_COVERAGE_TRACKS.map((track) => {
                const seenCount = track.labIds.filter((id) => exploredLabs.includes(id)).length;
                const pct = Math.round((seenCount / track.labIds.length) * 100);
                return (
                  <Link
                    key={track.id}
                    href={track.href}
                    className="block p-2.5 bg-canvas-sub hover:bg-canvas-raised border border-black space-y-1 transition-colors"
                  >
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-white font-bold">{track.label}</span>
                      <span className="tabular-nums" style={{ color: track.accent }}>
                        {seenCount}/{track.labIds.length} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-canvas border border-black overflow-hidden">
                      <div
                        className="h-full"
                        style={{ width: `${pct}%`, backgroundColor: track.accent }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 border-t border-black flex items-center justify-between text-[11px] font-mono">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-text-muted hover:text-red-400 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Local Profile</span>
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
                    className="px-2 py-0.5 bg-canvas text-text-secondary border border-black cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
              <Link href="/learn" className="text-[#FFE600] hover:underline font-bold">
                Earn Printable Certificate →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
