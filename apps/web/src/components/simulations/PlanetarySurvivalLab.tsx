'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  calculatePlanetaryISRU,
  calculatePlanetarySurvival,
  ISRU_SITES,
  PLANET_ENVIRONMENTS,
  type IsruSiteId,
  type PlanetEnvId,
  type SuitProfileId,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider, type ThresholdZone } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCanvasTag,
  drawCernGridBackdrop,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  Activity,
  Droplets,
  Flame,
  Globe,
  Pause,
  Play,
  Radiation,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Wind,
  type LucideIcon,
} from 'lucide-react';

export type PlanetarySurvivalSubTab = 'survival' | 'isru-chemistry';

const SURVIVAL_TABS: { id: PlanetarySurvivalSubTab; label: string; icon: LucideIcon }[] = [
  { id: 'survival', label: 'Planet & Vacuum Survival (With vs Without Suit)', icon: ShieldAlert },
  { id: 'isru-chemistry', label: 'Off-World Water, O₂, H₂ & Methane Factory (ISRU)', icon: Droplets },
];

const SUIT_OPTIONS: { id: SuitProfileId; label: string; short: string }[] = [
  { id: 'none', label: 'No Suit (Bare Skin)', short: 'NO SUIT' },
  { id: 'flight-pressure', label: 'Flight / IVA Suit', short: 'IVA SUIT' },
  { id: 'nasa-eva', label: 'NASA xEMU EVA Suit', short: 'EVA SUIT' },
  { id: 'armored-bathysphere', label: 'Armored Titanium Bathysphere', short: 'ARMOR SUIT' },
];

const ENV_LIST = Object.values(PLANET_ENVIRONMENTS);
const ISRU_LIST = Object.entries(ISRU_SITES).map(([id, cfg]) => ({
  id: id as IsruSiteId,
  ...cfg,
}));

export const PlanetarySurvivalLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [subTab, setSubTabState] = useState<PlanetarySurvivalSubTab>('survival');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sub = new URLSearchParams(window.location.search).get('sub') as PlanetarySurvivalSubTab | null;
    if (sub && SURVIVAL_TABS.some((t) => t.id === sub)) {
      setSubTabState(sub);
    }
  }, []);

  const setSubTab = (id: PlanetarySurvivalSubTab) => {
    setSubTabState(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('module', 'planetary-survival');
      url.searchParams.set('sub', id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  // --- Sub-tab 1 controls: Survival across worlds ---
  const [envId, setEnvId] = useState<PlanetEnvId>('mars');
  const [suitId, setSuitId] = useState<SuitProfileId>('nasa-eva');
  const [tempOffsetC, setTempOffsetC] = useState<number>(0);
  const [pressureScale, setPressureScale] = useState<number>(1.0);
  const [metabolicWatts, setMetabolicWatts] = useState<number>(180);
  const [o2ReserveHr, setO2ReserveHr] = useState<number>(8.5);
  const [solarStormMult, setSolarStormMult] = useState<number>(1);
  const [hoveredBarEnv, setHoveredBarEnv] = useState<PlanetEnvId | null>(null);

  // --- Sub-tab 2 controls: ISRU Water / O2 / H2 / CH4 Chemistry ---
  const [isruSite, setIsruSite] = useState<IsruSiteId>('mars-sabatier');
  const [reactorPowerKw, setReactorPowerKw] = useState<number>(40);
  const [feedstockKgHr, setFeedstockKgHr] = useState<number>(14);
  const [efficiencyPct, setEfficiencyPct] = useState<number>(72);
  const [crewSize, setCrewSize] = useState<number>(6);
  const [waterReserveFrac, setWaterReserveFrac] = useState<number>(0.25);
  const [selectedStageIdx, setSelectedStageIdx] = useState<number>(2); // Default inspect Electrolysis Cell

  const survivalResult = useMemo(
    () =>
      calculatePlanetarySurvival({
        environment: envId,
        suit: suitId,
        tempOffsetC,
        pressureScale,
        metabolicWatts,
        o2ReserveHoursNominal: o2ReserveHr,
        solarStormMultiplier: solarStormMult,
      }),
    [envId, suitId, tempOffsetC, pressureScale, metabolicWatts, o2ReserveHr, solarStormMult]
  );

  const isruResult = useMemo(
    () =>
      calculatePlanetaryISRU({
        site: isruSite,
        reactorPowerKw,
        feedstockKgPerHr: feedstockKgHr,
        efficiencyPct,
        crewSize,
        waterReserveFraction: waterReserveFrac,
      }),
    [isruSite, reactorPowerKw, feedstockKgHr, efficiencyPct, crewSize, waterReserveFrac]
  );

  // Interactive bar bounds stored for pointer hit-testing inside the survival comparison canvas
  const worldBarHitboxesRef = useRef<{ id: PlanetEnvId; x: number; y: number; w: number; h: number }[]>([]);
  const stageHitboxesRef = useRef<{ idx: number; x: number; y: number; w: number; h: number }[]>([]);

  const handleCanvasClick = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = e.currentTarget;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      if (subTab === 'survival') {
        const hit = worldBarHitboxesRef.current.find(
          (b) => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h
        );
        if (hit) {
          setEnvId(hit.id);
          setTempOffsetC(0);
          setPressureScale(1.0);
        }
      } else {
        const hitStage = stageHitboxesRef.current.find(
          (b) => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h
        );
        if (hitStage) {
          setSelectedStageIdx(hitStage.idx);
        }
      }
    },
    [subTab]
  );

  const handleCanvasMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (subTab !== 'survival') return;
      const canvas = e.currentTarget;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const hit = worldBarHitboxesRef.current.find(
        (b) => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h
      );
      setHoveredBarEnv(hit ? hit.id : null);
    },
    [subTab]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const survRef = useRef(survivalResult);
  survRef.current = survivalResult;
  const isruRef = useRef(isruResult);
  isruRef.current = isruResult;
  const hoveredRef = useRef(hoveredBarEnv);
  hoveredRef.current = hoveredBarEnv;
  const stageIdxRef = useRef(selectedStageIdx);
  stageIdxRef.current = selectedStageIdx;
  const suitIdRef = useRef(suitId);
  suitIdRef.current = suitId;
  const waterFracRef = useRef(waterReserveFrac);
  waterFracRef.current = waterReserveFrac;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const container = canvas.parentElement;
    if (!container) return;

    let rafId = 0;
    let isVisible = true;
    let t = 0;

    const visCleanup = observeOffscreenVisibility(canvas, (v) => {
      isVisible = v;
    });

    const renderFrame = () => {
      if (!isVisible) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      if (isPlaying && !reduceMotion) t += 0.032;

      const targetW = Math.max(320, Math.floor(container.clientWidth));
      const targetH = 380;
      const setup = setupHiDpiCanvas(canvas, targetW, targetH);
      if (!setup) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      const { ctx, width, height } = setup;

      drawCernGridBackdrop(ctx, width, height, { gridStep: 28, showCrosshair: true });

      if (subTab === 'survival') {
        const s = survRef.current;
        const env = s.environment;
        const leftW = Math.floor(width * 0.44);
        const rightX = leftW + 12;
        const rightW = width - rightX - 12;

        // Left pane: atmospheric column + animated astronaut stress graphic
        const skyGrad = ctx.createLinearGradient(12, 16, 12, height - 34);
        skyGrad.addColorStop(0, env.skyColorTop);
        skyGrad.addColorStop(1, env.skyColorBottom);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(12, 16, leftW - 20, height - 48);
        ctx.strokeStyle = 'rgba(0,229,255,0.35)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(12, 16, leftW - 20, height - 48);

        // Ground strip
        ctx.fillStyle = env.surfaceColor;
        ctx.globalAlpha = 0.35;
        ctx.fillRect(12, height - 66, leftW - 20, 34);
        ctx.globalAlpha = 1;

        // Animated environmental hazards (radiation slashes, acid droplets, or boiling Armstrong bubbles)
        if (s.effectiveRadiationMSvPerHr > 0.5) {
          for (let i = 0; i < 8; i++) {
            const rx = 20 + ((i * 37 + Math.floor(t * 70)) % Math.max(40, leftW - 40));
            const ry = 28 + ((i * 53 + Math.floor(t * 140)) % (height - 96));
            ctx.strokeStyle = '#FF0055';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 9, ry + 15);
            ctx.stroke();
          }
        }
        if (env.corrosiveAcidHazard) {
          for (let i = 0; i < 14; i++) {
            const dx = 22 + ((i * 29 + t * 25) % Math.max(40, leftW - 44));
            const dy = 24 + ((i * 41 + t * 85) % (height - 96));
            ctx.fillStyle = 'rgba(250, 204, 21, 0.72)';
            ctx.beginPath();
            ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (s.armstrongExceeded) {
          for (let i = 0; i < 7; i++) {
            const bx = leftW * 0.5 + Math.sin(t * 2 + i) * 28;
            const by = height - 92 - ((t * 48 + i * 24) % 90);
            ctx.strokeStyle = 'rgba(255, 80, 120, 0.8)';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(bx, by, 3 + (i % 3), 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Stylized Astronaut / Pressure Hull Icon in center of Left Pane
        const ax = 12 + (leftW - 20) * 0.5;
        const ay = height * 0.5;
        const suitBroken =
          (suitIdRef.current === 'none' && s.unprotectedSeconds < 600) || s.suitedHours < 0.05;
        const pulse = suitBroken ? 0.5 + 0.5 * Math.sin(t * 8) : 0.85;
        const haloRgb =
          s.limitingFactor === 'HABITABLE'
            ? '0, 255, 102'
            : suitBroken
              ? '255, 0, 85'
              : '0, 229, 255';

        drawAdditiveGlowDot(ctx, ax, ay - 8, 36, haloRgb, suitBroken ? 0.55 + 0.35 * pulse : 0.78);

        // Suit torso & helmet geometry
        ctx.fillStyle = suitIdRef.current === 'none' ? '#FDE68A' : '#E2E8F0';
        ctx.strokeStyle = suitBroken ? '#FF0055' : '#00E5FF';
        ctx.lineWidth = suitIdRef.current === 'armored-bathysphere' ? 3.5 : 2;
        ctx.beginPath();
        ctx.roundRect(ax - 20, ay - 6, 40, 46, 8);
        ctx.fill();
        ctx.stroke();
        // Helmet
        ctx.beginPath();
        ctx.arc(ax, ay - 26, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Visor
        ctx.fillStyle = suitIdRef.current === 'none' ? '#1E293B' : '#0EA5E9';
        ctx.beginPath();
        ctx.roundRect(ax - 11, ay - 33, 22, 13, 4);
        ctx.fill();

        // Ambient pressure inward crush arrows when > 2 bar
        if (s.ambientPressureBar > 2) {
          for (const dir of [-1, 1]) {
            ctx.strokeStyle = '#FF9900';
            ctx.lineWidth = 2;
            const xEdge = ax + dir * (44 + Math.sin(t * 4) * 4);
            ctx.beginPath();
            ctx.moveTo(xEdge, ay - 10);
            ctx.lineTo(ax + dir * 24, ay - 10);
            ctx.stroke();
          }
        }

        drawCanvasTag(ctx, 20, 28, env.name.toUpperCase(), '#00E5FF', 'left');
        drawCanvasTag(
          ctx,
          20,
          height - 52,
          `${s.ambientPressureBar.toFixed(3)} bar · ${s.ambientTempC.toFixed(0)}°C · ${s.effectiveRadiationMSvPerHr.toFixed(2)} mSv/h`,
          suitBroken ? '#FF0055' : '#FFE600',
          'left'
        );

        // Right pane: Interactive 10-World Survival Comparison Chart (Log Hours scale!)
        drawCanvasTag(
          ctx,
          rightX,
          24,
          'CLICK ANY PLANET BAR TO COMPARE SUITED vs NO-SUIT SURVIVAL',
          '#FFE600',
          'left'
        );

        const worlds = s.comparisonAllWorlds;
        const chartTop = 44;
        const chartH = height - 80;
        const rowH = Math.floor(chartH / worlds.length);
        const labelColW = 78;
        const barAreaX = rightX + labelColW;
        const barMaxW = Math.max(80, rightW - labelColW - 70);

        const nextHitboxes: { id: PlanetEnvId; x: number; y: number; w: number; h: number }[] = [];

        worlds.forEach((wItem, idx) => {
          const ry = chartTop + idx * rowH;
          const isSelected = wItem.id === env.id;
          const isHover = wItem.id === hoveredRef.current;

          if (isSelected || isHover) {
            ctx.fillStyle = isSelected ? 'rgba(0, 229, 255, 0.14)' : 'rgba(255, 230, 0, 0.08)';
            ctx.fillRect(rightX, ry, rightW, rowH - 2);
          }

          nextHitboxes.push({
            id: wItem.id,
            x: rightX,
            y: ry,
            w: rightW,
            h: rowH,
          });

          ctx.fillStyle = isSelected ? '#00E5FF' : '#CBD5E1';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(wItem.shortName, rightX + 4, ry + rowH * 0.56);

          // Map log10(hours) from -4 (0.36 sec) up to +3 (~41 days; habitable caps at 100%)
          const toBarWidth = (hrs: number) => {
            if (!Number.isFinite(hrs) || hrs > 1000) return barMaxW;
            const logV = Math.log10(Math.max(0.0001, hrs));
            const norm = Math.max(0.03, Math.min(1, (logV + 4) / 6.2));
            return norm * barMaxW;
          };

          const noSuitW = toBarWidth(wItem.unprotectedSeconds / 3600);
          const withSuitW = toBarWidth(wItem.suitedHours);

          // Top thin bar: Unprotected
          ctx.fillStyle = wItem.unprotectedSeconds > 3600 * 100 ? '#10B981' : '#FF0055';
          ctx.fillRect(barAreaX, ry + 5, noSuitW, 6);

          // Bottom bar: With Suit
          ctx.fillStyle =
            wItem.suitedHours > 1000
              ? '#00FF66'
              : wItem.suitedHours < 0.5
                ? '#F59E0B'
                : '#00E5FF';
          ctx.fillRect(barAreaX, ry + 13, withSuitW, 9);

          ctx.fillStyle = '#94A3B8';
          ctx.font = '10px monospace';
          ctx.fillText(
            wItem.suitedLabel === 'Habitable (Lifetime)' ? 'Lifetime' : wItem.suitedLabel,
            barAreaX + barMaxW + 6,
            ry + 19
          );
        });

        worldBarHitboxesRef.current = nextHitboxes;

        // Legend at bottom right
        ctx.fillStyle = '#FF0055';
        ctx.fillRect(barAreaX, height - 24, 14, 6);
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '10px monospace';
        ctx.fillText('No Suit', barAreaX + 18, height - 18);
        ctx.fillStyle = '#00E5FF';
        ctx.fillRect(barAreaX + 82, height - 24, 14, 6);
        ctx.fillStyle = '#E2E8F0';
        ctx.fillText('With Suit (Click Row)', barAreaX + 100, height - 18);
      } else {
        // Sub-Tab 2: Off-World ISRU Chemical Pipeline Canvas
        const ir = isruRef.current;
        const stages = ir.pipelineStages;
        const stageW = Math.max(96, Math.floor((width - 68) / 4) - 18);
        const stageH = 128;
        const stageY = 58;
        const gap = (width - 40 - stageW * 4) / 3;

        drawCanvasTag(
          ctx,
          16,
          24,
          `${ir.siteLabel.toUpperCase()} — CLICK ANY REACTOR STAGE TO INSPECT`,
          '#00E5FF',
          'left'
        );

        const nextStageHitboxes: { idx: number; x: number; y: number; w: number; h: number }[] = [];

        // Flowing molecular streams between stages
        const streamRate = Math.min(10, Math.max(1, Math.round(ir.effectivePowerKwUsed / 20) + 1));
        for (let sIdx = 0; sIdx < 3; sIdx++) {
          const sx1 = 20 + sIdx * (stageW + gap) + stageW;
          const sx2 = 20 + (sIdx + 1) * (stageW + gap);
          const midY = stageY + stageH * 0.5;
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(sx1, midY);
          ctx.lineTo(sx2, midY);
          ctx.stroke();

          for (let p = 0; p < streamRate; p++) {
            const frac = ((t * (1.2 + ir.effectivePowerKwUsed / 120) + p / streamRate) % 1 + 1) % 1;
            const mx = sx1 + (sx2 - sx1) * frac;
            const my = midY + Math.sin(frac * Math.PI * 2 + p) * 3;
            const mRgb = sIdx === 2 ? (p % 2 === 0 ? '0, 255, 102' : '255, 230, 0') : '0, 229, 255';
            drawAdditiveGlowDot(ctx, mx, my, 8, mRgb, 0.92);
          }
        }

        stages.forEach((st, idx) => {
          const sx = 20 + idx * (stageW + gap);
          const isSel = stageIdxRef.current === idx;
          nextStageHitboxes.push({ idx, x: sx, y: stageY, w: stageW, h: stageH });

          ctx.fillStyle = isSel ? 'rgba(0, 229, 255, 0.16)' : '#0B1220';
          ctx.strokeStyle = isSel ? '#FFE600' : '#00E5FF';
          ctx.lineWidth = isSel ? 2.5 : 1.5;
          ctx.beginPath();
          ctx.roundRect(sx, stageY, stageW, stageH, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isSel ? '#FFE600' : '#00E5FF';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(st.name, sx + 8, stageY + 22);

          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 10px monospace';
          ctx.fillText(st.formula, sx + 8, stageY + 46);

          ctx.fillStyle = '#00FF66';
          ctx.font = 'bold 12px monospace';
          ctx.fillText(st.throughputLabel, sx + 8, stageY + 76);

          ctx.fillStyle = '#94A3B8';
          ctx.font = '10px monospace';
          ctx.fillText(`${st.kwhSharePct}% power share`, sx + 8, stageY + 100);
          ctx.fillStyle = '#CBD5E1';
          ctx.fillText(st.note.slice(0, 24), sx + 8, stageY + 116);
        });

        stageHitboxesRef.current = nextStageHitboxes;

        // Bottom Product Tank Visuals: H2O, O2, H2, CH4
        const tanks = [
          {
            label: 'H₂O WATER',
            val: `${ir.waterLitersPerDay.toFixed(1)} L/d`,
            ratio: Math.min(1, ir.waterLitersPerDay / 450),
            color: '#38BDF8',
          },
          {
            label: 'O₂ OXYGEN',
            val: `${ir.oxygenKgPerDay.toFixed(1)} kg/d`,
            ratio: Math.min(1, ir.oxygenKgPerDay / 450),
            color: '#00FF66',
          },
          {
            label: 'H₂ HYDROGEN',
            val: `${ir.hydrogenKgPerDay.toFixed(1)} kg/d`,
            ratio: Math.min(1, ir.hydrogenKgPerDay / 85),
            color: '#FFE600',
          },
          {
            label: 'CH₄ METHANE',
            val: `${ir.methaneKgPerDay.toFixed(1)} kg/d`,
            ratio: Math.min(1, ir.methaneKgPerDay / 120),
            color: '#FF0055',
          },
        ];

        const tankW = Math.floor((width - 40 - 36) / 4);
        const tankY = 228;
        const tankH = 118;

        tanks.forEach((tk, idx) => {
          const tx = 20 + idx * (tankW + 12);
          ctx.fillStyle = '#070B14';
          ctx.strokeStyle = tk.color;
          ctx.lineWidth = 1.5;
          ctx.fillRect(tx, tankY, tankW, tankH);
          ctx.strokeRect(tx, tankY, tankW, tankH);

          // Animated fill wave inside tank
          const fillH = Math.max(4, Math.floor((tankH - 36) * tk.ratio));
          ctx.fillStyle = tk.color;
          ctx.globalAlpha = 0.28 + 0.06 * Math.sin(t * 2.5 + idx);
          ctx.fillRect(tx + 2, tankY + tankH - 2 - fillH, tankW - 4, fillH);
          ctx.globalAlpha = 1;

          ctx.fillStyle = tk.color;
          ctx.font = 'bold 10px monospace';
          ctx.fillText(tk.label, tx + 8, tankY + 18);

          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 14px monospace';
          ctx.fillText(tk.val, tx + 8, tankY + 42);
        });

        drawCanvasTag(
          ctx,
          20,
          height - 16,
          `ELECTROLYSIS SPLIT: ${(100 - waterFracRef.current * 100).toFixed(0)}% → O₂/H₂ · ${(waterFracRef.current * 100).toFixed(0)}% POTABLE WATER`,
          ir.powerLimited ? '#FFE600' : '#00FF66',
          'left'
        );
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      visCleanup();
    };
  }, [subTab, isPlaying, reduceMotion]);

  const activeStage = isruResult.pipelineStages[selectedStageIdx] ?? isruResult.pipelineStages[0];

  return (
    <div className="space-y-6">
      {/* Header & Top Sub-Tab Selector */}
      <div className="p-4 sm:p-5 bg-canvas-surface border-2 border-black shadow-[6px_6px_0px_#000] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <FidelityBadge type="ANALYTIC" />
              <span className="px-2 py-0.5 text-[11px] font-mono font-bold bg-[#00FF66]/15 text-[#00FF66] border border-[#00FF66]">
                THERMODYNAMICS · BAROMETRY · STOICHIOMETRIC ISRU
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight">
              Planetary Survival Hours &amp; Off-World Water / O₂ / H₂ Factory
            </h2>
            <p className="text-xs font-mono text-text-secondary max-w-3xl">
              Compare how long a human survives with vs. without a spacesuit on Earth, in vacuum, Mars, Venus,
              Mercury, Titan, and Europa — then run stoichiometric Sabatier, MOXIE, Ilmenite &amp; acid-cracking
              reactors to manufacture breathable O₂, drinking water, hydrogen &amp; methane off-world.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="px-3 py-2 bg-canvas-sub hover:bg-canvas-raised text-white font-mono text-xs border-2 border-black shadow-[3px_3px_0px_#000] flex items-center gap-1.5 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 text-cern-cyan" /> : <Play className="w-3.5 h-3.5 text-[#00FF66]" />}
            <span>{isPlaying ? 'Pause Live Telemetry' : 'Resume Telemetry'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {SURVIVAL_TABS.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`px-3 py-2 font-mono text-xs font-bold border-2 border-black cursor-pointer transition-all flex items-center gap-2 ${
                  active
                    ? 'bg-cern-cyan text-black shadow-[3px_3px_0px_#000]'
                    : 'bg-canvas-sub text-text-secondary hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ELI5 Banner */}
      {subTab === 'survival' ? (
        <Eli5Card
          title="ELI5: Why Blood Boils at 19 km & Why Titan Freezes Suits Faster Than Space"
          analogy="Your blood boils like a kettle lid popping off if air pressure drops below 6.25 kPa (the Armstrong Limit)—so on Mars or in empty space you pass out in 15 seconds without a suit. Meanwhile, vacuum has no air to touch your suit so it leaks heat slowly, whereas Titan's freezing -180°C thick nitrogen soup pulls heat out fast like falling into an icy lake!"
          keyPoints={[
            'Armstrong Limit (6.25 kPa): body fluids boil at 37°C without pressure containment.',
            'Venus 52 km cloud deck sits near 1 bar & 35°C—longest off-world suit survival with acid shielding.',
            'Europa kills suited astronauts via radiation hours long before O₂ runs dry.',
          ]}
          whatToTry="Switch worlds or click planet bars inside the live canvas, then toggle NO SUIT vs NASA xEMU EVA!"
        />
      ) : (
        <Eli5Card
          title="ELI5: How Astronauts Brew Water, Breathable Oxygen & Rocket Hydrogen Out of Alien Rocks & Air"
          analogy="On Mars you don't fly heavy tanks of air and fuel from Earth—you scoop frozen glacier ice or split Mars's 95% CO₂ sky with electricity! Electricity snaps H₂O into breathing oxygen + hydrogen gas, and the Sabatier reactor combines that hydrogen with Mars air to cook methane rocket fuel plus recycled water."
          keyPoints={[
            'Electrolysis (2H₂O → 2H₂ + O₂) harvests both breathing oxygen and clean hydrogen fuel.',
            'Mars MOXIE (2CO₂ → 2CO + O₂) makes oxygen from air alone even with zero ice.',
            'Venus clouds carry H₂SO₄ sulfuric acid that cracks thermally into water & hydrogen!',
          ]}
          whatToTry="Raise Reactor kW & slide the Water Drinking Split to balance crew hydration vs rocket propellant!"
        />
      )}

      {/* Main Split Viewport: Controls Left + HiDPI Canvas & Readouts Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Control Panel */}
        <div className="lg:col-span-5 space-y-4">
          {subTab === 'survival' ? (
            <>
              {/* World Grid */}
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-cern-cyan flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" /> SELECT WORLD OR ATMOSPHERE (10)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setTempOffsetC(0);
                      setPressureScale(1.0);
                      setSolarStormMult(1);
                    }}
                    className="text-[11px] font-mono text-amber-300 hover:underline cursor-pointer"
                  >
                    Reset Weather
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {ENV_LIST.map((w) => {
                    const active = envId === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => {
                          setEnvId(w.id);
                          setTempOffsetC(0);
                          setPressureScale(1.0);
                        }}
                        className={`px-2.5 py-2 text-left font-mono text-[11px] border-2 border-black cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#FFE600] text-black font-bold shadow-[2px_2px_0px_#000]'
                            : 'bg-canvas-sub text-text-secondary hover:text-white'
                        }`}
                      >
                        <div className="truncate font-bold">{w.shortName}</div>
                        <div className={`text-[10px] truncate ${active ? 'text-black/80' : 'text-text-muted'}`}>
                          {w.baseTempC}°C · {w.pressureKpa === 0 ? 'Vacuum' : `${(w.pressureKpa / 101.325).toFixed(2)} bar`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Suit Tier */}
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2.5">
                <span className="text-xs font-mono font-bold text-[#00FF66] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> SPACESUIT / PROTECTION LEVEL
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {SUIT_OPTIONS.map((opt) => {
                    const active = suitId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSuitId(opt.id)}
                        className={`px-2.5 py-2 font-mono text-[11px] font-bold border-2 border-black cursor-pointer ${
                          active
                            ? 'bg-cern-cyan text-black shadow-[2px_2px_0px_#000]'
                            : 'bg-canvas-sub text-text-secondary hover:text-white'
                        }`}
                      >
                        {opt.short}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Sliders */}
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
                <ThresholdSlider
                  label="Ambient Temperature Swing"
                  unit="°C"
                  value={tempOffsetC}
                  min={-140}
                  max={140}
                  step={5}
                  onChange={setTempOffsetC}
                  thresholdValue={0}
                  thresholdLabel="Nominal"
                  zones={[
                    {
                      upTo: -40,
                      label: 'Deep Cryo',
                      tone: 'caution',
                      meaning: `Ambient ${survivalResult.ambientTempC.toFixed(0)} °C drains suit heaters.`,
                    },
                    {
                      upTo: 40,
                      label: 'Nominal Range',
                      tone: 'nominal',
                      meaning: `Ambient ${survivalResult.ambientTempC.toFixed(0)} °C.`,
                    },
                    {
                      upTo: 140,
                      label: 'Extreme Heat',
                      tone: 'critical',
                      meaning: `Ambient ${survivalResult.ambientTempC.toFixed(0)} °C stresses cooling loop.`,
                    },
                  ]}
                />
                <ThresholdSlider
                  label="Atmospheric Pressure Multiplier"
                  unit="×"
                  value={pressureScale}
                  min={0.05}
                  max={2.5}
                  step={0.05}
                  onChange={setPressureScale}
                  thresholdValue={1}
                  thresholdLabel="1× Planet"
                  zones={[
                    {
                      upTo: 0.25,
                      label: survivalResult.armstrongExceeded ? 'Boiling Zone' : 'Thin Air',
                      tone: survivalResult.armstrongExceeded ? 'critical' : 'caution',
                      meaning: `${survivalResult.ambientPressureKpa.toFixed(2)} kPa (${survivalResult.armstrongExceeded ? 'Below 6.25 kPa Armstrong Limit!' : 'Thin gas'}).`,
                    },
                    {
                      upTo: 1.5,
                      label: 'Nominal Bar',
                      tone: 'nominal',
                      meaning: `${survivalResult.ambientPressureKpa.toFixed(2)} kPa.`,
                    },
                    {
                      upTo: 2.5,
                      label: 'High Density',
                      tone: 'caution',
                      meaning: `${survivalResult.ambientPressureKpa.toFixed(1)} kPa increases hull stress & heat transfer.`,
                    },
                  ]}
                />
                <ThresholdSlider
                  label="Astronaut Activity / Metabolic Burn"
                  unit="W"
                  value={metabolicWatts}
                  min={100}
                  max={500}
                  step={20}
                  onChange={setMetabolicWatts}
                  thresholdValue={260}
                  thresholdLabel="EVA Pace"
                  zones={[
                    { upTo: 200, label: 'Calm Rest', tone: 'nominal', meaning: 'Minimal O₂ & CO₂ scrubber load.' },
                    { upTo: 360, label: 'EVA Work', tone: 'caution', meaning: 'Standard spacewalk exertion.' },
                    { upTo: 500, label: 'Peak Effort', tone: 'critical', meaning: 'Rapid O₂ burn & internal heat.' },
                  ]}
                />
                <ThresholdSlider
                  label="Nominal Suit O₂ / Scrubber Tank Size"
                  unit="hr"
                  value={o2ReserveHr}
                  min={2}
                  max={24}
                  step={0.5}
                  onChange={setO2ReserveHr}
                  thresholdValue={8}
                  thresholdLabel="NASA xEMU"
                  zones={[
                    { upTo: 5, label: 'Short EVA', tone: 'caution', meaning: 'Tight emergency O₂ margin.' },
                    { upTo: 14, label: 'xEMU Spec', tone: 'nominal', meaning: 'Standard 8–12 hr EVA reserve.' },
                    { upTo: 24, label: 'Umbilical', tone: 'discovery', meaning: 'Extended surface rover tether.' },
                  ]}
                />
                <ThresholdSlider
                  label="Solar Particle Storm / Radiation Surge"
                  unit="×"
                  value={solarStormMult}
                  min={1}
                  max={50}
                  step={1}
                  onChange={setSolarStormMult}
                  thresholdValue={10}
                  thresholdLabel="CME Flare"
                  zones={[
                    {
                      upTo: 4,
                      label: 'Quiet Sun',
                      tone: 'nominal',
                      meaning: `${survivalResult.effectiveRadiationMSvPerHr.toFixed(2)} mSv/hr inside suit.`,
                    },
                    {
                      upTo: 18,
                      label: 'SPE Flare',
                      tone: 'caution',
                      meaning: `${survivalResult.effectiveRadiationMSvPerHr.toFixed(1)} mSv/hr dose rate.`,
                    },
                    {
                      upTo: 50,
                      label: 'Lethal Storm',
                      tone: 'critical',
                      meaning: `${survivalResult.effectiveRadiationMSvPerHr.toFixed(1)} mSv/hr acute belt.`,
                    },
                  ]}
                />
              </div>
            </>
          ) : (
            <>
              {/* ISRU Planet & Chemical Pathway Selector */}
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
                <span className="text-xs font-mono font-bold text-[#00FF66] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> SELECT ALIEN WORLD &amp; CHEMICAL ROUTE (7)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {ISRU_LIST.map((site) => {
                    const active = isruSite === site.id;
                    return (
                      <button
                        key={site.id}
                        type="button"
                        onClick={() => setIsruSite(site.id)}
                        className={`px-2.5 py-2 text-left font-mono text-[11px] border-2 border-black cursor-pointer ${
                          active
                            ? 'bg-[#00FF66] text-black font-bold shadow-[2px_2px_0px_#000]'
                            : 'bg-canvas-sub text-text-secondary hover:text-white'
                        }`}
                      >
                        <div className="truncate font-bold">{site.label}</div>
                        <div className={`text-[10px] truncate ${active ? 'text-black/80' : 'text-text-muted'}`}>
                          {site.pathway}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ISRU Sliders */}
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
                <ThresholdSlider
                  label="Reactor / Solar Array Electrical Power"
                  unit="kW"
                  value={reactorPowerKw}
                  min={5}
                  max={500}
                  step={5}
                  onChange={setReactorPowerKw}
                  thresholdValue={40}
                  thresholdLabel="Kilopower ×4"
                  zones={[
                    {
                      upTo: 35,
                      label: isruResult.powerLimited ? 'Power Starved' : 'Low kW',
                      tone: isruResult.powerLimited ? 'critical' : 'caution',
                      meaning: `Drawing ${isruResult.effectivePowerKwUsed.toFixed(1)} kW (${isruResult.powerLimited ? 'throttling throughput!' : 'steady'}).`,
                    },
                    {
                      upTo: 180,
                      label: 'Habitat Reactor',
                      tone: 'nominal',
                      meaning: `Using ${isruResult.effectivePowerKwUsed.toFixed(1)} / ${reactorPowerKw} kW.`,
                    },
                    {
                      upTo: 500,
                      label: 'Depot Grid',
                      tone: 'discovery',
                      meaning: 'Refuels orbital landers & crew bases rapidly.',
                    },
                  ]}
                />
                <ThresholdSlider
                  label="Ice / CO₂ / Regolith Feedstock Rate"
                  unit="kg/hr"
                  value={feedstockKgHr}
                  min={1}
                  max={250}
                  step={1}
                  onChange={setFeedstockKgHr}
                  thresholdValue={20}
                  thresholdLabel="Habitat Intake"
                  zones={[
                    { upTo: 20, label: 'Pilot Bench', tone: 'caution', meaning: 'Small crew life-support scale.' },
                    { upTo: 100, label: 'Outpost Mill', tone: 'nominal', meaning: 'Supports O₂ + drinking water surplus.' },
                    { upTo: 250, label: 'Propellant Plant', tone: 'discovery', meaning: 'Rocket-scale feedstock flow.' },
                  ]}
                />
                <ThresholdSlider
                  label="Electrolyzer & Catalytic Efficiency"
                  unit="%"
                  value={efficiencyPct}
                  min={35}
                  max={92}
                  step={1}
                  onChange={setEfficiencyPct}
                  thresholdValue={75}
                  thresholdLabel="PEM / SOXE"
                  zones={[
                    {
                      upTo: 55,
                      label: 'Thermal Losses',
                      tone: 'caution',
                      meaning: `${isruResult.specificEnergyKwhPerKgO2.toFixed(1)} kWh/kg O₂.`,
                    },
                    {
                      upTo: 82,
                      label: 'Flight Nominal',
                      tone: 'nominal',
                      meaning: `${isruResult.specificEnergyKwhPerKgO2.toFixed(1)} kWh/kg O₂.`,
                    },
                    {
                      upTo: 92,
                      label: 'High-Eff Stack',
                      tone: 'discovery',
                      meaning: 'Near-Carnot electrolytic conversion.',
                    },
                  ]}
                />
                <ThresholdSlider
                  label="Water Saved for Drinking vs Split into O₂/H₂"
                  unit="ratio"
                  value={waterReserveFrac}
                  min={0}
                  max={0.85}
                  step={0.05}
                  onChange={setWaterReserveFrac}
                  thresholdValue={0.3}
                  thresholdLabel="Crew Balance"
                  zones={[
                    { upTo: 0.15, label: 'Max O₂ / Fuel', tone: 'caution', meaning: 'Nearly all H₂O split into O₂ & H₂.' },
                    { upTo: 0.5, label: 'Balanced Base', tone: 'nominal', meaning: `${(waterReserveFrac * 100).toFixed(0)}% potable water kept.` },
                    { upTo: 0.85, label: 'Greenhouse Priority', tone: 'discovery', meaning: 'Maximum drinking & crop water.' },
                  ]}
                />
                <ThresholdSlider
                  label="Base Astronaut Crew Size"
                  unit="crew"
                  value={crewSize}
                  min={1}
                  max={50}
                  step={1}
                  onChange={setCrewSize}
                  thresholdValue={6}
                  thresholdLabel="Mars 6 Crew"
                  zones={[
                    { upTo: 8, label: 'Scout Team', tone: 'nominal', meaning: '0.84 kg/d O₂ + 4.5 L/d H₂O per crew.' },
                    { upTo: 24, label: 'Research Base', tone: 'caution', meaning: 'Requires >20 kg/d O₂ + 100 L/d H₂O.' },
                    { upTo: 50, label: 'Colony Hab', tone: 'discovery', meaning: 'Industrial-grade reactor sizing.' },
                  ]}
                />
              </div>
            </>
          )}
        </div>

        {/* Right Canvas & Live Diagnostics */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 bg-canvas-surface border-2 border-black shadow-[6px_6px_0px_#000] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold text-cern-cyan">
                {subTab === 'survival'
                  ? `LIVE ENVIRONMENT MONITOR · ${survivalResult.environment.name.toUpperCase()}`
                  : `ISRU CHEMICAL FACTORY PIPELINE · ${isruResult.siteLabel.toUpperCase()}`}
              </span>
              <span className="text-[11px] font-mono text-text-muted">
                {subTab === 'survival'
                  ? 'Click any world bar inside canvas to switch planet'
                  : 'Click any reactor chamber in canvas to inspect reaction'}
              </span>
            </div>

            <div className="relative w-full h-[380px] bg-[#05080F] border-2 border-black overflow-hidden">
              <canvas
                ref={canvasRef}
                onPointerDown={handleCanvasClick}
                onPointerMove={handleCanvasMove}
                onPointerLeave={() => setHoveredBarEnv(null)}
                className="w-full h-full block cursor-pointer touch-none"
                aria-label={
                  subTab === 'survival'
                    ? 'Interactive planetary survival comparison canvas'
                    : 'Interactive off-world ISRU chemical reactor pipeline canvas'
                }
              />
            </div>

            {/* Primary Big Telemetry Cards */}
            {subTab === 'survival' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-canvas-sub border-2 border-black space-y-1">
                  <div className="text-[11px] font-mono text-cern-magenta font-bold flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5" /> WITHOUT SUIT (BARE EXPOSURE)
                  </div>
                  <div className="text-2xl font-display font-bold text-white tabular-nums">
                    {survivalResult.unprotectedFormatted}
                  </div>
                  <p className="text-[11px] font-mono text-text-secondary">
                    {survivalResult.unprotectedReason}
                  </p>
                </div>

                <div className="p-3 bg-canvas-sub border-2 border-black space-y-1">
                  <div className="text-[11px] font-mono text-[#00FF66] font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" /> WITH: {survivalResult.suitLabel.toUpperCase()}
                  </div>
                  <div className="text-2xl font-display font-bold text-cern-cyan tabular-nums">
                    {survivalResult.suitedFormatted}
                  </div>
                  <p className="text-[11px] font-mono text-amber-300">
                    Bottleneck ({survivalResult.limitingFactor}): {survivalResult.limitingReason}
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 bg-canvas-sub border-2 border-black">
                  <div className="text-[10px] font-mono text-sky-400 font-bold">POTABLE WATER</div>
                  <div className="text-lg font-display font-bold text-white tabular-nums">
                    {isruResult.waterLitersPerDay.toFixed(1)} L/d
                  </div>
                  <div className="text-[10px] font-mono text-text-muted">
                    Supports {isruResult.crewWaterSupportedCount.toFixed(1)} crew
                  </div>
                </div>
                <div className="p-3 bg-canvas-sub border-2 border-black">
                  <div className="text-[10px] font-mono text-[#00FF66] font-bold">BREATHABLE O₂</div>
                  <div className="text-lg font-display font-bold text-white tabular-nums">
                    {isruResult.oxygenKgPerDay.toFixed(1)} kg/d
                  </div>
                  <div className="text-[10px] font-mono text-text-muted">
                    {isruResult.crewO2SupportedCount.toFixed(1)} crew O₂ (
                    {(isruResult.crewO2SupportedCount / crewSize * 100).toFixed(0)}%)
                  </div>
                </div>
                <div className="p-3 bg-canvas-sub border-2 border-black">
                  <div className="text-[10px] font-mono text-[#FFE600] font-bold">PURE HYDROGEN</div>
                  <div className="text-lg font-display font-bold text-white tabular-nums">
                    {isruResult.hydrogenKgPerDay.toFixed(1)} kg/d
                  </div>
                  <div className="text-[10px] font-mono text-text-muted">
                    {isruResult.hydrogenKgPerDay > 0 ? 'Hydrolox / Fuel Cell' : 'Need H₂O ice / CH₄'}
                  </div>
                </div>
                <div className="p-3 bg-canvas-sub border-2 border-black">
                  <div className="text-[10px] font-mono text-cern-magenta font-bold">METHANE / BOOSTER</div>
                  <div className="text-lg font-display font-bold text-white tabular-nums">
                    {isruResult.methaneKgPerDay.toFixed(1)} kg/d
                  </div>
                  <div className="text-[10px] font-mono text-text-muted">
                    {isruResult.daysToFillPropellantTank30t < 9000
                      ? `30t fill: ${isruResult.daysToFillPropellantTank30t.toFixed(0)} days`
                      : `Byproduct: ${isruResult.byproductKgPerDay.toFixed(0)} kg/d`}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Secondary Telemetry / Equation Box */}
          {subTab === 'survival' ? (
            <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-white">
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-cern-cyan" /> SUBSYSTEM ENDURANCE BREAKDOWN
                </span>
                <span className="text-text-muted">
                  Gravity: {survivalResult.environment.gravityG}g · Gas: {survivalResult.environment.dominantGas}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center font-mono">
                <div className="p-2 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-text-muted flex items-center justify-center gap-1">
                    <Wind className="w-3 h-3 text-cern-cyan" /> O₂ TANK
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5">
                    {survivalResult.subsystemHours.o2Hours > 1000
                      ? '∞ Air'
                      : `${survivalResult.subsystemHours.o2Hours.toFixed(1)} h`}
                  </div>
                </div>
                <div className="p-2 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-text-muted">CO₂ SCRUB</div>
                  <div className="text-xs font-bold text-white mt-0.5">
                    {survivalResult.subsystemHours.co2Hours > 1000
                      ? '∞ Open'
                      : `${survivalResult.subsystemHours.co2Hours.toFixed(1)} h`}
                  </div>
                </div>
                <div className="p-2 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-text-muted flex items-center justify-center gap-1">
                    <Thermometer className="w-3 h-3 text-amber-300" /> THERMAL
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5">
                    {survivalResult.subsystemHours.thermalHours > 1000
                      ? 'Safe'
                      : `${survivalResult.subsystemHours.thermalHours.toFixed(2)} h`}
                  </div>
                </div>
                <div className="p-2 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-text-muted">HULL SEAL</div>
                  <div className="text-xs font-bold text-white mt-0.5">
                    {survivalResult.subsystemHours.pressureHours > 1000
                      ? 'Intact'
                      : `${(survivalResult.subsystemHours.pressureHours * 60).toFixed(1)} m`}
                  </div>
                </div>
                <div className="p-2 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-text-muted flex items-center justify-center gap-1">
                    <Radiation className="w-3 h-3 text-cern-magenta" /> RAD LIMIT
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5">
                    {survivalResult.subsystemHours.radiationHours > 2000
                      ? '> 2000 h'
                      : `${survivalResult.subsystemHours.radiationHours.toFixed(1)} h`}
                  </div>
                </div>
              </div>
              <div className="p-3 bg-canvas-sub border border-black flex flex-wrap items-center justify-between gap-3">
                <MathFormula tex="P_{\text{Arm}} = 6.25\text{ kPa},\quad q = U_{\text{eff}}(T_{\text{amb}} - T_{\text{suit}})" />
                <button
                  type="button"
                  onClick={() => setSubTab('isru-chemistry')}
                  className="text-xs font-mono text-[#00FF66] hover:underline cursor-pointer"
                >
                  Open H₂O / O₂ / H₂ ISRU Factory →
                </button>
              </div>
              <div className="text-[11px] font-mono text-text-secondary">
                <strong>World Physics:</strong> {survivalResult.environment.summary} Net suit heat load:{' '}
                <span className="text-cern-cyan">{survivalResult.thermalHeatFluxWm2.toFixed(1)} W/m²</span>.
              </div>
            </div>
          ) : (
            <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="font-bold text-[#FFE600]">
                  INSPECTED STAGE: {activeStage.name} ({activeStage.formula})
                </span>
                <span className="text-text-secondary">
                  {activeStage.throughputLabel} · {activeStage.note}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-canvas-sub border border-black">
                <div>
                  <div className="text-[10px] font-mono text-text-muted mb-1">PRIMARY REACTION</div>
                  <MathFormula tex={isruResult.primaryReactionTex} />
                </div>
                <div>
                  <div className="text-[10px] font-mono text-text-muted mb-1">SECONDARY / STOICHIOMETRY</div>
                  <MathFormula tex={isruResult.secondaryReactionTex} />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-text-muted">
                <span>
                  Feedstock Bypass / Stream: <strong className="text-white">{isruResult.byproductLabel}</strong> (
                  {isruResult.byproductKgPerDay.toFixed(1)} kg/d)
                </span>
                <Link href="/simulations?module=space-missions&sub=porkchop" className="text-cern-cyan hover:underline">
                  Plan Mars Transfer Window →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
