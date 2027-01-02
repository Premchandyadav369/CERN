'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  DEFAULT_STUDIO_CONFIG,
  STUDIO_PRESETS,
  createGravityBody,
  createParticle,
  getStudioPreset,
  sampleStudioFieldAt,
  stepStudioSimulation,
  type StudioFieldZone,
  type StudioParticleKind,
  type StudioPresetId,
  type StudioWorldState,
} from '@cern-x/sim-core';
import {
  drawAdditiveGlowDot,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawLuminousStarfield,
  drawPhosphorCurve,
  drawShadedSphere,
  drawVectorArrow,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import { useGlobalStore } from '@/lib/store';
import { TelemetryChart } from '@/components/ui/TelemetryChart';
import { LabExportBar } from '@/components/ui/LabExportBar';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { playParticlePulse, playTemPadClick } from '@/lib/sonifier';
import {
  BookmarkPlus,
  Crosshair,
  FolderOpen,
  Magnet,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Trash2,
} from 'lucide-react';

type StudioTool =
  | 'inspect'
  | 'proton'
  | 'electron'
  | 'positron'
  | 'alpha'
  | 'probe'
  | 'photon'
  | 'blackHole'
  | 'star'
  | 'planet'
  | 'dipoleB'
  | 'electrodePos'
  | 'electrodeNeg'
  | 'rfGap';

const TOOLS: { id: StudioTool; label: string; color: string }[] = [
  { id: 'inspect', label: 'Select / Drag', color: '#FFFFFF' },
  { id: 'proton', label: 'Proton p⁺', color: '#00E5FF' },
  { id: 'electron', label: 'Electron e⁻', color: '#FFE600' },
  { id: 'positron', label: 'Positron e⁺', color: '#FF0055' },
  { id: 'alpha', label: 'Alpha ⁴He²⁺', color: '#00FF66' },
  { id: 'probe', label: 'Space Probe', color: '#E2E8F0' },
  { id: 'photon', label: 'Photon γ', color: '#C084FC' },
  { id: 'blackHole', label: 'Black Hole', color: '#A855F7' },
  { id: 'star', label: 'Main Star', color: '#FFE600' },
  { id: 'planet', label: 'Planet', color: '#38BDF8' },
  { id: 'dipoleB', label: 'Magnet B-Zone', color: '#00FF66' },
  { id: 'electrodePos', label: 'Electrode +Q', color: '#00E5FF' },
  { id: 'electrodeNeg', label: 'Electrode −Q', color: '#FF0055' },
  { id: 'rfGap', label: 'RF Accel Gap', color: '#FFE600' },
];

interface StudioBurst {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  color: string;
  rgb: string;
}

const MAX_HISTORY_FRAMES = 240;
const CUSTOM_SCENE_KEY = 'parton_studio_custom_v1';

export const MultiphysicsStudio: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const recordLabVisit = useGlobalStore((s) => s.recordLabVisit);

  const [presetId, setPresetId] = useState<StudioPresetId>('lhc-ring');
  const [world, setWorld] = useState<StudioWorldState>(() => getStudioPreset('lhc-ring'));
  const worldRef = useRef<StudioWorldState>(world);
  worldRef.current = world;

  const historyRef = useRef<StudioWorldState[]>([]);
  const burstsRef = useRef<StudioBurst[]>([]);
  const [historyLen, setHistoryLen] = useState<number>(0);
  const [scrubIdx, setScrubIdx] = useState<number | null>(null);
  const [hasSavedScene, setHasSavedScene] = useState<boolean>(false);
  const [sceneToast, setSceneToast] = useState<string | null>(null);

  const [playing, setPlaying] = useState<boolean>(true);
  const [timeScale, setTimeScale] = useState<number>(1.0);
  const [activeTool, setActiveTool] = useState<StudioTool>('proton');
  const [showVectors, setShowVectors] = useState<boolean>(true);
  const [showGravityGrid, setShowGravityGrid] = useState<boolean>(true);
  const [selectedId, setSelectedId] = useState<string | null>('p-1');

  const [keHistory, setKeHistory] = useState<{ x: number; y: number }[]>([]);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);
  const [dragState, setDragState] = useState<{
    mode: 'sling' | 'moveBody' | 'moveZone' | 'moveParticle';
    targetId?: string;
    startX: number;
    startY: number;
    curX: number;
    curY: number;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef<boolean>(true);

  useEffect(() => {
    recordLabVisit('multiphysics-studio');
    try {
      setHasSavedScene(Boolean(window.localStorage.getItem(CUSTOM_SCENE_KEY)));
    } catch {}
  }, [recordLabVisit]);

  const saveCustomScene = useCallback(() => {
    try {
      window.localStorage.setItem(CUSTOM_SCENE_KEY, JSON.stringify(worldRef.current));
      setHasSavedScene(true);
      setSceneToast('Saved!');
      playParticlePulse(920, 0.06, 0.05);
      window.setTimeout(() => setSceneToast(null), 1600);
    } catch {}
  }, []);

  const loadCustomScene = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(CUSTOM_SCENE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as StudioWorldState;
      if (!parsed || !Array.isArray(parsed.particles) || !Array.isArray(parsed.bodies)) return;
      worldRef.current = parsed;
      historyRef.current = [parsed];
      burstsRef.current = [];
      setHistoryLen(1);
      setScrubIdx(null);
      setWorld(parsed);
      setKeHistory([]);
      setSelectedId(parsed.particles[0]?.id ?? parsed.bodies[0]?.id ?? parsed.zones[0]?.id ?? null);
      playTemPadClick();
    } catch {}
  }, []);

  const loadPreset = useCallback((id: StudioPresetId) => {
    playTemPadClick();
    const fresh = getStudioPreset(id);
    worldRef.current = fresh;
    historyRef.current = [fresh];
    burstsRef.current = [];
    setHistoryLen(1);
    setScrubIdx(null);
    setPresetId(id);
    setWorld(fresh);
    setKeHistory([]);
    setSelectedId(fresh.particles[0]?.id ?? fresh.bodies[0]?.id ?? null);
    setPlaying(true);
  }, []);

  const clearWorld = useCallback(() => {
    playTemPadClick();
    const empty: StudioWorldState = {
      time: 0,
      stepCount: 0,
      particles: [],
      bodies: [],
      zones: [],
      config: { ...DEFAULT_STUDIO_CONFIG, gravityG: 3200, coulombK: 4200, globalBz: 0.3 },
      totalKineticEnergy: 0,
      meanSpeed: 0,
      activeCount: 0,
    };
    worldRef.current = empty;
    historyRef.current = [empty];
    burstsRef.current = [];
    setHistoryLen(1);
    setScrubIdx(null);
    setWorld(empty);
    setKeHistory([]);
    setSelectedId(null);
  }, []);

  const stepOnce = useCallback(() => {
    const base = scrubIdx !== null ? historyRef.current[scrubIdx] || worldRef.current : worldRef.current;
    const next = stepStudioSimulation(base, 0.016, 4);
    worldRef.current = next;
    const nextHist = [...historyRef.current.slice(-(MAX_HISTORY_FRAMES - 1)), next];
    historyRef.current = nextHist;
    setHistoryLen(nextHist.length);
    setScrubIdx(null);
    setWorld(next);
    setKeHistory((prev) => [...prev.slice(-49), { x: Number(next.time.toFixed(2)), y: next.totalKineticEnergy }]);
  }, [scrubIdx]);

  // Real-time simulation + cinema-grade HiDPI 60 FPS visual renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const detachVisibility = observeOffscreenVisibility(canvas, (vis) => {
      visibleRef.current = vis;
    });

    let rafId = 0;
    let lastTs = performance.now();
    let hudSyncAcc = 0;
    let animPhase = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;
      if (!reduceMotion) animPhase += elapsed;

      // Advance capture/annihilation shockwave bursts
      if (burstsRef.current.length > 0) {
        burstsRef.current = burstsRef.current
          .map((b) => ({ ...b, age: b.age + elapsed }))
          .filter((b) => b.age < b.maxAge);
      }

      let activeWorld =
        scrubIdx !== null && historyRef.current[scrubIdx]
          ? historyRef.current[scrubIdx]
          : worldRef.current;

      if (visibleRef.current && playing && scrubIdx === null) {
        const prevCapturedSet = new Set(activeWorld.particles.filter((p) => p.captured).map((p) => p.id));
        const dt = elapsed * (reduceMotion ? 0.25 : timeScale);
        activeWorld = stepStudioSimulation(activeWorld, Math.max(0.004, dt), 4);
        worldRef.current = activeWorld;

        for (const p of activeWorld.particles) {
          if (p.captured && !prevCapturedSet.has(p.id)) {
            burstsRef.current.push({
              x: p.x,
              y: p.y,
              age: 0,
              maxAge: 0.75,
              color: p.color,
              rgb: p.kind === 'positron' ? '255, 0, 85' : '0, 229, 255',
            });
            playParticlePulse(p.kind === 'positron' ? 540 : 420, 0.05, 0.03);
          }
        }

        hudSyncAcc += elapsed;
        if (hudSyncAcc >= 0.06) {
          hudSyncAcc = 0;
          const nextHist = [...historyRef.current.slice(-(MAX_HISTORY_FRAMES - 1)), activeWorld];
          historyRef.current = nextHist;
          setHistoryLen(nextHist.length);
          setWorld(activeWorld);
          setKeHistory((prev) => [
            ...prev.slice(-49),
            { x: Number(activeWorld.time.toFixed(2)), y: activeWorld.totalKineticEnergy },
          ]);
        }
      }

      if (visibleRef.current) {
        const vp = setupHiDpiCanvas(canvas, activeWorld.config.width, activeWorld.config.height);
        if (vp) {
          const { ctx, width, height } = vp;
          const sx = width / activeWorld.config.width;
          const sy = height / activeWorld.config.height;

          drawCernGridBackdrop(ctx, width, height, {
            showCrosshair: true,
            gridStep: 36,
            accentColor: 'rgba(0, 229, 255, 0.055)',
          });

          if (activeWorld.bodies.length > 0) {
            drawLuminousStarfield(ctx, 0, 0, width, height, animPhase, 52, 9);
          }

          ctx.save();
          ctx.scale(sx, sy);

          const wSim = activeWorld.config.width;
          const hSim = activeWorld.config.height;

          // 1. Animated Spacetime Gravity Well Warp Grid
          if (showGravityGrid && activeWorld.bodies.length > 0) {
            ctx.strokeStyle = 'rgba(168, 85, 247, 0.25)';
            ctx.lineWidth = 1;
            const step = 36;
            const warpPoint = (gx0: number, gy0: number) => {
              let px = gx0;
              let py = gy0;
              for (const b of activeWorld.bodies) {
                const dx = b.x - gx0;
                const dy = b.y - gy0;
                const d = Math.hypot(dx, dy);
                if (d > 4) {
                  const pull = Math.min(28, (b.mass * 24) / (d + 22));
                  px += (dx / d) * pull;
                  py += (dy / d) * pull;
                }
              }
              return { x: px, y: py };
            };

            for (let gx0 = step; gx0 < wSim; gx0 += step) {
              ctx.beginPath();
              for (let gy0 = 0; gy0 <= hSim; gy0 += 18) {
                const pt = warpPoint(gx0, gy0);
                if (gy0 === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
              }
              ctx.stroke();
            }
            for (let gy0 = step; gy0 < hSim; gy0 += step) {
              ctx.beginPath();
              for (let gx0 = 0; gx0 <= wSim; gx0 += 18) {
                const pt = warpPoint(gx0, gy0);
                if (gx0 === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
              }
              ctx.stroke();
            }
          }

          // 2. Animated Vector Field Overlay
          if (showVectors) {
            const vStep = 75;
            for (let vx0 = 45; vx0 < wSim - 20; vx0 += vStep) {
              for (let vy0 = 45; vy0 < hSim - 20; vy0 += vStep) {
                const probe = sampleStudioFieldAt(
                  vx0,
                  vy0,
                  activeWorld.bodies,
                  activeWorld.zones,
                  activeWorld.config,
                  []
                );
                if (probe.eMag > 0.35) {
                  const len = Math.min(20, Math.max(6, Math.log1p(probe.eMag) * 4));
                  drawVectorArrow(
                    ctx,
                    vx0,
                    vy0,
                    vx0 + (probe.ex / probe.eMag) * len,
                    vy0 + (probe.ey / probe.eMag) * len,
                    'rgba(0, 229, 255, 0.36)',
                    1.1,
                    4
                  );
                } else if (probe.gMag > 0.4) {
                  const len = Math.min(20, Math.max(6, Math.log1p(probe.gMag) * 4.5));
                  drawVectorArrow(
                    ctx,
                    vx0,
                    vy0,
                    vx0 + (probe.gx / probe.gMag) * len,
                    vy0 + (probe.gy / probe.gMag) * len,
                    'rgba(255, 230, 0, 0.34)',
                    1.1,
                    4
                  );
                }
              }
            }
          }

          // 3. Animated Field Zones (Spinning Dipole Flux, Sweeping RF Waves, Pulsing Equipotentials)
          for (const z of activeWorld.zones) {
            const isSel = selectedId === z.id;
            ctx.save();
            if (z.kind === 'dipoleB') {
              ctx.fillStyle = z.strength >= 0 ? 'rgba(0, 255, 102, 0.07)' : 'rgba(255, 0, 85, 0.07)';
              ctx.strokeStyle = isSel ? '#FFFFFF' : z.color;
              ctx.lineWidth = isSel ? 2.4 : 1.5;
              ctx.setLineDash([7, 5]);
              ctx.lineDashOffset = -animPhase * 18;
              ctx.beginPath();
              ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.setLineDash([]);

              // Rotating inner flux contour ring + polarity glyph
              ctx.strokeStyle = 'rgba(0, 229, 255, 0.28)';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.arc(z.x, z.y, z.radius * 0.62, animPhase, animPhase + Math.PI * 1.45);
              ctx.stroke();

              ctx.fillStyle = 'rgba(255,255,255,0.45)';
              ctx.font = 'bold 12px monospace';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(z.strength >= 0 ? '⊙' : '⊗', z.x, z.y);

              drawCanvasTag(ctx, z.x, z.y - z.radius - 10, `${z.label} (${z.strength.toFixed(1)} T)`, z.color, 'center');
            } else if (z.kind === 'rfGap') {
              ctx.fillStyle = 'rgba(255, 230, 0, 0.1)';
              ctx.strokeStyle = isSel ? '#FFFFFF' : '#FFE600';
              ctx.lineWidth = isSel ? 2.4 : 1.8;
              ctx.beginPath();
              ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();

              // Traveling RF accelerating wave crests aligned to kick direction
              const ang = z.angleRad ?? 0;
              ctx.save();
              ctx.translate(z.x, z.y);
              ctx.rotate(ang);
              ctx.beginPath();
              ctx.arc(0, 0, z.radius - 2, 0, Math.PI * 2);
              ctx.clip();
              for (let wIdx = 0; wIdx < 3; wIdx++) {
                const off = (((animPhase * 42 + wIdx * 24) % (z.radius * 2)) - z.radius);
                ctx.strokeStyle = `rgba(255, 230, 0, ${0.65 - Math.abs(off) / z.radius * 0.4})`;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.moveTo(off - 6, -16);
                ctx.lineTo(off + 4, 0);
                ctx.lineTo(off - 6, 16);
                ctx.stroke();
              }
              ctx.restore();

              drawCanvasTag(ctx, z.x, z.y - z.radius - 10, z.label, '#FFE600', 'center');
            } else {
              // Pulsing Equipotential Ring (+Q radiates outward, -Q pulses inward)
              const pulseFrac = (animPhase * 0.9) % 1;
              const ringR = z.strength >= 0 ? 12 + pulseFrac * 34 : 46 - pulseFrac * 34;
              ctx.strokeStyle = z.strength >= 0 ? 'rgba(0, 229, 255, 0.5)' : 'rgba(255, 0, 85, 0.5)';
              ctx.globalAlpha = 1 - Math.abs(pulseFrac - 0.5) * 1.4;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(z.x, z.y, ringR, 0, Math.PI * 2);
              ctx.stroke();
              ctx.globalAlpha = 1;

              drawAdditiveGlowDot(ctx, z.x, z.y, z.radius * 1.5, z.strength >= 0 ? '0, 229, 255' : '255, 0, 85', 0.85);
              drawShadedSphere(ctx, z.x, z.y, 12, z.strength >= 0 ? '#00E5FF' : '#FF0055', '#FFFFFF');
              ctx.fillStyle = '#000000';
              ctx.font = 'bold 13px monospace';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(z.strength >= 0 ? '+' : '−', z.x, z.y + 0.5);
            }
            ctx.restore();
          }

          // 4. Cinematic Black Holes (Rotating Doppler Accretion Disk) & 3D-Lit Stars/Planets
          for (const b of activeWorld.bodies) {
            const isSel = selectedId === b.id;
            if (b.kind === 'blackHole') {
              const rs = b.schwarzschildRadiusPx;
              drawAdditiveGlowDot(ctx, b.x, b.y, rs * 3.4, '168, 85, 247', 0.9);

              // Multi-band tilted rotating accretion disk
              ctx.save();
              ctx.translate(b.x, b.y);
              ctx.rotate(-0.34);
              for (let band = 0; band < 3; band++) {
                const rx = rs * (1.55 + band * 0.48);
                const ry = rx * 0.34;
                ctx.strokeStyle =
                  band === 0 ? 'rgba(255, 230, 0, 0.82)' : band === 1 ? 'rgba(251, 146, 60, 0.58)' : 'rgba(192, 132, 252, 0.4)';
                ctx.lineWidth = 2.6 - band * 0.5;
                ctx.setLineDash([16, 7]);
                ctx.lineDashOffset = -animPhase * (55 - band * 14);
                ctx.beginPath();
                ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
                ctx.stroke();
              }
              ctx.setLineDash([]);

              // Orbiting plasma hot-spots along accretion plane (Doppler beaming brighter on left approaching arc)
              for (let hs = 0; hs < 6; hs++) {
                const ang = animPhase * (2.6 + (hs % 2) * 0.8) + hs * 1.05;
                const radX = rs * (1.6 + (hs % 3) * 0.35);
                const px = Math.cos(ang) * radX;
                const py = Math.sin(ang) * radX * 0.34;
                const approaching = px < 0 ? 1.0 : 0.48;
                drawAdditiveGlowDot(ctx, px, py, 7, approaching > 0.7 ? '255, 230, 0' : '255, 0, 85', approaching);
              }
              ctx.restore();

              // Photon sphere Einstein ring + dark singularity core
              ctx.save();
              ctx.strokeStyle = `rgba(255, 230, 0, ${0.4 + 0.25 * Math.sin(animPhase * 4)})`;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(b.x, b.y, rs * 1.18, 0, Math.PI * 2);
              ctx.stroke();

              ctx.fillStyle = '#000000';
              ctx.strokeStyle = isSel ? '#FFFFFF' : '#C084FC';
              ctx.lineWidth = isSel ? 2.6 : 1.9;
              ctx.beginPath();
              ctx.arc(b.x, b.y, rs, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
              drawCanvasTag(ctx, b.x, b.y + rs + 16, `Schwarzschild r_s`, '#C084FC', 'center');
            } else if (b.kind === 'star') {
              drawAdditiveGlowDot(ctx, b.x, b.y, b.radius * 2.8, '255, 230, 0', 0.95);
              // Rotating solar corona rays
              ctx.save();
              ctx.strokeStyle = 'rgba(255, 230, 0, 0.42)';
              ctx.lineWidth = 1.5;
              for (let rIdx = 0; rIdx < 8; rIdx++) {
                const a = animPhase * 0.55 + (rIdx * Math.PI) / 4;
                ctx.beginPath();
                ctx.moveTo(b.x + Math.cos(a) * (b.radius + 2), b.y + Math.sin(a) * (b.radius + 2));
                ctx.lineTo(b.x + Math.cos(a) * (b.radius + 11), b.y + Math.sin(a) * (b.radius + 11));
                ctx.stroke();
              }
              ctx.restore();
              drawShadedSphere(ctx, b.x, b.y, b.radius, '#F59E0B', '#FFFFFF', '#FFE600');
              drawCanvasTag(ctx, b.x, b.y + b.radius + 14, b.label, '#FFE600', 'center');
            } else {
              drawAdditiveGlowDot(ctx, b.x, b.y, b.radius * 2.2, '56, 189, 248', 0.5);
              drawShadedSphere(ctx, b.x, b.y, b.radius, b.color, '#E0F2FE', '#00E5FF');
              drawCanvasTag(ctx, b.x, b.y + b.radius + 14, b.label, b.color, 'center');
            }
          }

          // 5. Shockwave Burst Animations on Capture/Annihilation
          for (const burst of burstsRef.current) {
            const p = burst.age / burst.maxAge;
            const ringRad = 6 + p * 38;
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - p);
            ctx.strokeStyle = burst.color;
            ctx.lineWidth = 2.5 * (1 - p);
            ctx.beginPath();
            ctx.arc(burst.x, burst.y, ringRad, 0, Math.PI * 2);
            ctx.stroke();
            drawAdditiveGlowDot(ctx, burst.x, burst.y, ringRad * 0.8, burst.rgb, 1 - p);
            ctx.restore();
          }

          // 6. Luminous Particle Trails & 3D-Lit Cores
          for (const p of activeWorld.particles) {
            if (p.trail.length >= 2) {
              drawPhosphorCurve(ctx, p.trail, p.color, p.captured ? 1.0 : 1.9, p.captured ? 0.3 : 0.92);
            }
            if (!p.captured) {
              const rgb =
                p.kind === 'positron'
                  ? '255, 0, 85'
                  : p.kind === 'electron'
                  ? '255, 230, 0'
                  : p.kind === 'alpha'
                  ? '0, 255, 102'
                  : p.kind === 'photon'
                  ? '192, 132, 252'
                  : '0, 229, 255';
              drawAdditiveGlowDot(ctx, p.x, p.y, p.radius * 2.8, rgb, 0.95);
              drawShadedSphere(ctx, p.x, p.y, p.radius, p.color, '#FFFFFF');
            }
          }

          // 7. Live Predictive Slingshot Trajectory Preview while Aiming!
          if (dragState && dragState.mode === 'sling') {
            const dx = dragState.curX - dragState.startX;
            const dy = dragState.curY - dragState.startY;
            const vx0 = Math.hypot(dx, dy) < 6 ? 150 : Math.max(-440, Math.min(440, dx * 2.4));
            const vy0 = Math.hypot(dx, dy) < 6 ? 0 : Math.max(-440, Math.min(440, dy * 2.4));
            const previewParticle = createParticle(
              'preview-probe',
              activeTool as StudioParticleKind,
              dragState.startX,
              dragState.startY,
              vx0,
              vy0
            );
            let simPreview: StudioWorldState = {
              ...activeWorld,
              particles: [previewParticle],
            };
            const previewPts: { x: number; y: number }[] = [{ x: dragState.startX, y: dragState.startY }];
            for (let stepIdx = 0; stepIdx < 28; stepIdx++) {
              simPreview = stepStudioSimulation(simPreview, 0.025, 2);
              const pr = simPreview.particles[0];
              if (!pr || pr.captured) break;
              previewPts.push({ x: pr.x, y: pr.y });
            }

            ctx.save();
            ctx.strokeStyle = 'rgba(255, 230, 0, 0.72)';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([4, 4]);
            ctx.lineDashOffset = -animPhase * 28;
            ctx.beginPath();
            previewPts.forEach((pt, idx) => {
              if (idx === 0) ctx.moveTo(pt.x, pt.y);
              else ctx.lineTo(pt.x, pt.y);
            });
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            drawVectorArrow(ctx, dragState.startX, dragState.startY, dragState.curX, dragState.curY, '#FFE600', 2.2, 8);
            const speed = Math.hypot(vx0, vy0);
            drawCanvasTag(
              ctx,
              dragState.startX,
              dragState.startY - 16,
              `v₀ ≈ ${speed.toFixed(0)} px/s`,
              '#FFE600',
              'center',
              '#000'
            );
          }

          drawCanvasTag(
            ctx,
            14,
            16,
            `t = ${activeWorld.time.toFixed(2)}s · ${activeWorld.activeCount} active · Bz = ${activeWorld.config.globalBz.toFixed(2)} T`,
            '#00E5FF',
            'left',
            '#00E5FF'
          );

          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      detachVisibility();
      cancelAnimationFrame(rafId);
    };
  }, [playing, scrubIdx, timeScale, reduceMotion, showVectors, showGravityGrid, selectedId, dragState, activeTool]);

  const toSimCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * world.config.width;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * world.config.height;
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = toSimCoords(e);
    e.currentTarget.setPointerCapture(e.pointerId);

    if (activeTool === 'inspect') {
      const hitParticle = world.particles.find((p) => !p.captured && Math.hypot(p.x - x, p.y - y) <= p.radius + 12);
      if (hitParticle) {
        setSelectedId(hitParticle.id);
        setDragState({ mode: 'moveParticle', targetId: hitParticle.id, startX: x, startY: y, curX: x, curY: y });
        return;
      }
      const hitBody = world.bodies.find((b) => Math.hypot(b.x - x, b.y - y) <= b.radius + 10);
      if (hitBody) {
        setSelectedId(hitBody.id);
        setDragState({ mode: 'moveBody', targetId: hitBody.id, startX: x, startY: y, curX: x, curY: y });
        return;
      }
      const hitZone = world.zones.find((z) => Math.hypot(z.x - x, z.y - y) <= Math.min(z.radius, 40));
      if (hitZone) {
        setSelectedId(hitZone.id);
        setDragState({ mode: 'moveZone', targetId: hitZone.id, startX: x, startY: y, curX: x, curY: y });
        return;
      }
      return;
    }

    if (activeTool === 'blackHole' || activeTool === 'star' || activeTool === 'planet') {
      const body = createGravityBody(`body-${Date.now()}`, activeTool, x, y);
      const next = { ...worldRef.current, bodies: [...worldRef.current.bodies, body] };
      worldRef.current = next;
      setWorld(next);
      setSelectedId(body.id);
      playParticlePulse(320, 0.08, 0.05);
      return;
    }

    if (activeTool === 'dipoleB' || activeTool === 'electrodePos' || activeTool === 'electrodeNeg' || activeTool === 'rfGap') {
      const zone: StudioFieldZone =
        activeTool === 'dipoleB'
          ? { id: `zone-${Date.now()}`, kind: 'dipoleB', label: 'Magnet', x, y, radius: 75, strength: 1.4, color: '#00FF66' }
          : activeTool === 'rfGap'
          ? { id: `zone-${Date.now()}`, kind: 'rfGap', label: 'RF Gap', x, y, radius: 55, strength: 2.0, angleRad: 0, color: '#FFE600' }
          : {
              id: `zone-${Date.now()}`,
              kind: 'electrode',
              label: activeTool === 'electrodePos' ? '+Q Electrode' : '−Q Electrode',
              x,
              y,
              radius: 28,
              strength: activeTool === 'electrodePos' ? 1.8 : -1.8,
              color: activeTool === 'electrodePos' ? '#00E5FF' : '#FF0055',
            };
      const next = { ...worldRef.current, zones: [...worldRef.current.zones, zone] };
      worldRef.current = next;
      setWorld(next);
      setSelectedId(zone.id);
      playParticlePulse(620, 0.06, 0.05);
      return;
    }

    setDragState({ mode: 'sling', startX: x, startY: y, curX: x, curY: y });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = toSimCoords(e);
    setHoverPos({ x, y });
    if (!dragState) return;
    setDragState((prev) => (prev ? { ...prev, curX: x, curY: y } : null));

    if (dragState.mode === 'moveBody' && dragState.targetId) {
      const next = {
        ...worldRef.current,
        bodies: worldRef.current.bodies.map((b) => (b.id === dragState.targetId ? { ...b, x, y } : b)),
      };
      worldRef.current = next;
      setWorld(next);
    } else if (dragState.mode === 'moveZone' && dragState.targetId) {
      const next = {
        ...worldRef.current,
        zones: worldRef.current.zones.map((z) => (z.id === dragState.targetId ? { ...z, x, y } : z)),
      };
      worldRef.current = next;
      setWorld(next);
    } else if (dragState.mode === 'moveParticle' && dragState.targetId) {
      const next = {
        ...worldRef.current,
        particles: worldRef.current.particles.map((p) => (p.id === dragState.targetId ? { ...p, x, y, vx: 0, vy: 0 } : p)),
      };
      worldRef.current = next;
      setWorld(next);
    }
  };

  const handlePointerUp = () => {
    if (!dragState) return;
    if (dragState.mode === 'sling') {
      const dx = dragState.curX - dragState.startX;
      const dy = dragState.curY - dragState.startY;
      const vx = Math.hypot(dx, dy) < 6 ? 150 : Math.max(-440, Math.min(440, dx * 2.4));
      const vy = Math.hypot(dx, dy) < 6 ? 0 : Math.max(-440, Math.min(440, dy * 2.4));
      const kind = activeTool as StudioParticleKind;
      const p = createParticle(`p-${Date.now()}`, kind, dragState.startX, dragState.startY, vx, vy);
      const next = {
        ...worldRef.current,
        particles: [...worldRef.current.particles.slice(-59), p],
      };
      worldRef.current = next;
      setWorld(next);
      setSelectedId(p.id);
      playParticlePulse(880, 0.06, 0.05);
    }
    setDragState(null);
  };

  const selectedParticle = useMemo(
    () => world.particles.find((p) => p.id === selectedId) ?? null,
    [world.particles, selectedId]
  );
  const selectedBody = useMemo(
    () => world.bodies.find((b) => b.id === selectedId) ?? null,
    [world.bodies, selectedId]
  );
  const selectedZone = useMemo(
    () => world.zones.find((z) => z.id === selectedId) ?? null,
    [world.zones, selectedId]
  );

  const deleteSelectedEntity = () => {
    if (!selectedId) return;
    const next: StudioWorldState = {
      ...worldRef.current,
      particles: worldRef.current.particles.filter((p) => p.id !== selectedId),
      bodies: worldRef.current.bodies.filter((b) => b.id !== selectedId),
      zones: worldRef.current.zones.filter((z) => z.id !== selectedId),
    };
    worldRef.current = next;
    setWorld(next);
    setSelectedId(null);
    playTemPadClick();
  };

  const cursorProbe = useMemo(() => {
    if (!hoverPos) return null;
    return sampleStudioFieldAt(hoverPos.x, hoverPos.y, world.bodies, world.zones, world.config, world.particles);
  }, [hoverPos, world]);

  const displayedFrameIdx = scrubIdx ?? Math.max(0, historyLen - 1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Studio Header */}
      <div className="bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 bg-[#00FF66] text-black font-mono text-[10px] font-black uppercase border border-black">
              Free-Form Sandbox
            </span>
            <FidelityBadge type="ANALYTIC" formula="m\frac{d\vec{v}}{dt} = q(\vec{E}+\vec{v}\times\vec{B}) - \sum \frac{G M_i m}{r_i^3}\vec{r}_i" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-cern-cyan" />
            <span>PARTON Multiphysics &amp; Universe Studio</span>
          </h1>
          <p className="text-xs sm:text-sm font-sans text-text-secondary max-w-3xl">
            Spawn and slingshot protons, positrons, spacecraft, Schwarzschild black holes, magnet sectors, electrodes &amp; RF cavities together with predictive trajectory previews and time-scrubbing.
          </p>
        </div>

        <LabExportBar
          title={`Multiphysics Studio (${presetId})`}
          shareQuery={{ preset: presetId, bz: world.config.globalBz, g: world.config.gravityG }}
        />
      </div>

      <Eli5Card
        betContextId="studio"
        title="ELI5: Build Your Own Mini Particle Collider or Solar System on One Canvas"
        analogy="Think of this Studio as physical clay for invisible forces: pull back any particle to see a live dotted path forecast before releasing it, drop spinning black holes with golden accretion rings, and rewind frames on the Time Bar anytime!"
        keyPoints={[
          'Pick a particle tool (Proton p⁺, Electron e⁻, Space Probe) and drag on canvas to see its curved trajectory forecast in real time before release.',
          'Switch to Select / Drag to grab magnets, planets, black holes, or electrodes and reshape fields live.',
        ]}
        whatToTry="Load 'Schwarzschild Gravity Assist' and slowly drag a Space Probe launch vector past the glowing black hole accretion disk!"
      />

      {/* Preset Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono font-bold text-text-muted uppercase mr-1">Experiments:</span>
        {STUDIO_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => loadPreset(p.id)}
            className={`px-3 py-1.5 border-2 border-black font-mono text-xs font-bold cursor-pointer transition-colors ${
              presetId === p.id
                ? 'bg-cern-cyan text-black shadow-[3px_3px_0px_#000]'
                : 'bg-canvas-surface text-text-secondary hover:text-white'
            }`}
            title={p.description}
          >
            {p.title}
          </button>
        ))}
      </div>

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-3">
          {/* Palette Strip */}
          <div className="bg-canvas-surface border-2 border-black p-2.5 flex flex-wrap gap-1.5">
            {TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  playTemPadClick();
                  setActiveTool(t.id);
                }}
                aria-pressed={activeTool === t.id}
                className={`px-2.5 py-1 border border-black font-mono text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activeTool === t.id
                    ? 'bg-white text-black shadow-[2px_2px_0px_#00E5FF]'
                    : 'bg-canvas-sub text-text-secondary hover:text-white'
                }`}
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: t.color }} />
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* Direct-Manipulation 60 FPS Canvas */}
          <div className="relative bg-canvas border-3 border-black shadow-[6px_6px_0px_#000] overflow-hidden">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={() => {
                setHoverPos(null);
                handlePointerUp();
              }}
              className="w-full h-[380px] sm:h-[480px] block cursor-crosshair touch-none"
              aria-label="Unified Multiphysics Sandbox Interactive Canvas"
            />
          </div>

          {/* Time Transport & Time-Travel Scrubber Dock */}
          <div className="bg-canvas-surface border-2 border-black p-3 space-y-2.5 font-mono text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setScrubIdx(null);
                    setPlaying((p) => !p);
                  }}
                  className="px-3 py-1.5 bg-cern-cyan text-black font-black border-2 border-black flex items-center gap-1 cursor-pointer"
                >
                  {playing && scrubIdx === null ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{playing && scrubIdx === null ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    stepOnce();
                  }}
                  className="px-2.5 py-1.5 bg-canvas-sub hover:bg-canvas-raised text-white border border-black flex items-center gap-1 cursor-pointer"
                  title="Advance simulation by +1 frame"
                >
                  <SkipForward className="w-3.5 h-3.5 text-cern-cyan" />
                  <span>+1f</span>
                </button>
                {[0.25, 0.5, 1, 2].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setTimeScale(spd)}
                    className={`px-2 py-1 border border-black text-[11px] font-bold cursor-pointer ${
                      timeScale === spd ? 'bg-[#FFE600] text-black' : 'bg-canvas-sub text-text-muted hover:text-white'
                    }`}
                  >
                    {spd}×
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={saveCustomScene}
                  className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-amber-300 border border-black flex items-center gap-1 cursor-pointer"
                  title="Save custom scene layout & parameters locally"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>{sceneToast || 'Save Scene'}</span>
                </button>
                {hasSavedScene && (
                  <button
                    type="button"
                    onClick={loadCustomScene}
                    className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-emerald-400 border border-black flex items-center gap-1 cursor-pointer"
                    title="Restore your saved custom scene"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Load</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => loadPreset(presetId)}
                  className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-text-secondary hover:text-white border border-black flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={clearWorld}
                  className="px-2.5 py-1 bg-canvas-sub hover:bg-red-950 text-red-300 border border-black flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-text-muted shrink-0">Time Scrubber:</span>
              <input
                type="range"
                min={0}
                max={Math.max(0, historyLen - 1)}
                step={1}
                value={displayedFrameIdx}
                aria-label="Time travel frame scrubber"
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  setPlaying(false);
                  setScrubIdx(idx);
                  if (historyRef.current[idx]) setWorld(historyRef.current[idx]);
                }}
                className="flex-1 cursor-pointer"
              />
              <span className="text-cern-cyan font-bold tabular-nums shrink-0">
                Frame {displayedFrameIdx + 1}/{Math.max(1, historyLen)}
              </span>
            </div>
          </div>
        </div>

        {/* Right Telemetry, Sliders & Oscilloscope Inspector */}
        <aside className="xl:col-span-4 space-y-4">
          <div className="bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] p-4 space-y-3 font-mono text-xs">
            <h2 className="text-xs font-black uppercase text-cern-cyan flex items-center gap-1.5 border-b border-black pb-2">
              <Magnet className="w-3.5 h-3.5" />
              <span>Global Field &amp; Overlay Controls</span>
            </h2>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-text-secondary">Global Magnetic Field Bz</span>
                <span className="text-[#FFE600] font-bold">{world.config.globalBz.toFixed(2)} T</span>
              </div>
              <input
                type="range"
                min={-2.5}
                max={2.5}
                step={0.05}
                value={world.config.globalBz}
                aria-label="Global magnetic field Bz"
                onChange={(e) => {
                  const bz = Number(e.target.value);
                  const next = { ...worldRef.current, config: { ...worldRef.current.config, globalBz: bz } };
                  worldRef.current = next;
                  setWorld(next);
                }}
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-text-secondary">Gravity Constant G</span>
                <span className="text-purple-300 font-bold">{world.config.gravityG}</span>
              </div>
              <input
                type="range"
                min={0}
                max={8000}
                step={200}
                value={world.config.gravityG}
                aria-label="Gravitational constant G"
                onChange={(e) => {
                  const g = Number(e.target.value);
                  const next = { ...worldRef.current, config: { ...worldRef.current.config, gravityG: g } };
                  worldRef.current = next;
                  setWorld(next);
                }}
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-text-secondary">Coulomb Strength ke</span>
                <span className="text-cern-cyan font-bold">{world.config.coulombK}</span>
              </div>
              <input
                type="range"
                min={0}
                max={9000}
                step={200}
                value={world.config.coulombK}
                aria-label="Coulomb constant ke"
                onChange={(e) => {
                  const k = Number(e.target.value);
                  const next = { ...worldRef.current, config: { ...worldRef.current.config, coulombK: k } };
                  worldRef.current = next;
                  setWorld(next);
                }}
                className="w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowVectors((v) => !v)}
                aria-pressed={showVectors}
                className={`py-1.5 border border-black font-bold text-[11px] cursor-pointer ${
                  showVectors ? 'bg-cern-cyan text-black' : 'bg-canvas-sub text-text-muted'
                }`}
              >
                Vectors: {showVectors ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => setShowGravityGrid((v) => !v)}
                aria-pressed={showGravityGrid}
                className={`py-1.5 border border-black font-bold text-[11px] cursor-pointer ${
                  showGravityGrid ? 'bg-purple-400 text-black' : 'bg-canvas-sub text-text-muted'
                }`}
              >
                Warp Grid: {showGravityGrid ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="space-y-1 pt-1">
              <span className="text-[10px] text-text-muted uppercase block">Chamber Boundary</span>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    ['bounce', 'Bounce'],
                    ['wrap', 'Torus Wrap'],
                    ['absorb', 'Absorb'],
                  ] as const
                ).map(([bMode, bLbl]) => (
                  <button
                    key={bMode}
                    type="button"
                    onClick={() => {
                      const next = {
                        ...worldRef.current,
                        config: { ...worldRef.current.config, boundaryMode: bMode },
                      };
                      worldRef.current = next;
                      setWorld(next);
                    }}
                    className={`py-1 border border-black text-[10px] font-bold cursor-pointer ${
                      world.config.boundaryMode === bMode
                        ? 'bg-[#FFE600] text-black'
                        : 'bg-canvas-sub text-text-muted hover:text-white'
                    }`}
                  >
                    {bLbl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] p-4 space-y-3 font-mono text-xs">
            <h2 className="text-xs font-black uppercase text-[#FFE600] flex items-center gap-1.5 border-b border-black pb-2">
              <Crosshair className="w-3.5 h-3.5" />
              <span>Field Probe &amp; Object Inspector</span>
            </h2>

            {cursorProbe ? (
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 bg-canvas-sub border border-black">
                  <span className="text-text-muted block">Local |E| Field</span>
                  <span className="text-cern-cyan font-bold tabular-nums">{cursorProbe.eMag.toFixed(1)} N/C</span>
                </div>
                <div className="p-2 bg-canvas-sub border border-black">
                  <span className="text-text-muted block">Clock Rate dτ/dt</span>
                  <span className="text-purple-300 font-bold tabular-nums">
                    {(cursorProbe.clockRateTauOverT * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-text-muted">Move cursor over canvas to probe live E, Bz, g &amp; GR clock rate.</p>
            )}

            {selectedParticle && (
              <div className="p-2.5 bg-canvas-sub border border-black space-y-2 text-[11px]">
                <div className="flex justify-between items-center">
                  <span className="text-white font-bold">Selected: {selectedParticle.label}</span>
                  <span className="text-emerald-400 font-bold">
                    q = {selectedParticle.charge > 0 ? `+${selectedParticle.charge}` : selectedParticle.charge}
                  </span>
                </div>
                <div className="flex justify-between text-text-secondary tabular-nums">
                  <span>Speed |v|</span>
                  <span>{Math.hypot(selectedParticle.vx, selectedParticle.vy).toFixed(1)} px/s</span>
                </div>
                <div className="flex justify-between text-text-secondary tabular-nums">
                  <span>Effective β = v / c_sim</span>
                  <span>{Math.min(0.9999, Math.hypot(selectedParticle.vx, selectedParticle.vy) / 530).toFixed(4)} c</span>
                </div>
                <div className="grid grid-cols-3 gap-1 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const next = {
                        ...worldRef.current,
                        particles: worldRef.current.particles.map((p) =>
                          p.id === selectedParticle.id ? { ...p, vx: p.vx * 1.35, vy: p.vy * 1.35 } : p
                        ),
                      };
                      worldRef.current = next;
                      setWorld(next);
                    }}
                    className="py-1 bg-canvas-surface hover:bg-canvas-raised text-cern-cyan border border-black font-bold cursor-pointer"
                  >
                    +35% v
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = {
                        ...worldRef.current,
                        particles: worldRef.current.particles.map((p) =>
                          p.id === selectedParticle.id ? { ...p, vx: -p.vx, vy: -p.vy } : p
                        ),
                      };
                      worldRef.current = next;
                      setWorld(next);
                    }}
                    className="py-1 bg-canvas-surface hover:bg-canvas-raised text-[#FFE600] border border-black font-bold cursor-pointer"
                  >
                    Flip v
                  </button>
                  <button
                    type="button"
                    onClick={deleteSelectedEntity}
                    className="py-1 bg-red-950/60 hover:bg-red-900 text-red-200 border border-black font-bold cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}

            {selectedBody && (
              <div className="p-2.5 bg-canvas-sub border border-black space-y-2 text-[11px]">
                <div className="flex justify-between items-center">
                  <span className="text-white font-bold">{selectedBody.label}</span>
                  <span className="text-purple-300 font-bold tabular-nums">M = {selectedBody.mass.toFixed(0)}</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={110}
                  step={2}
                  value={selectedBody.mass}
                  aria-label="Selected body mass"
                  onChange={(e) => {
                    const m = Number(e.target.value);
                    const next = {
                      ...worldRef.current,
                      bodies: worldRef.current.bodies.map((b) =>
                        b.id === selectedBody.id
                          ? {
                              ...b,
                              mass: m,
                              schwarzschildRadiusPx:
                                b.kind === 'blackHole' ? Math.max(12, Math.min(28, 8 + m * 0.28)) : b.schwarzschildRadiusPx,
                            }
                          : b
                      ),
                    };
                    worldRef.current = next;
                    setWorld(next);
                  }}
                  className="w-full"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = {
                        ...worldRef.current,
                        bodies: worldRef.current.bodies.map((b) =>
                          b.id === selectedBody.id ? { ...b, fixed: !b.fixed } : b
                        ),
                      };
                      worldRef.current = next;
                      setWorld(next);
                    }}
                    className="py-1 bg-canvas-surface hover:bg-canvas-raised text-white border border-black font-bold cursor-pointer"
                  >
                    {selectedBody.fixed ? 'Pinned (Fix)' : 'Free Orbit'}
                  </button>
                  <button
                    type="button"
                    onClick={deleteSelectedEntity}
                    className="py-1 bg-red-950/60 hover:bg-red-900 text-red-200 border border-black font-bold cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}

            {selectedZone && (
              <div className="p-2.5 bg-canvas-sub border border-black space-y-2 text-[11px]">
                <div className="flex justify-between items-center">
                  <span className="text-white font-bold">{selectedZone.label}</span>
                  <span className="text-cern-cyan font-bold tabular-nums">{selectedZone.strength.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={selectedZone.kind === 'rfGap' ? 0.5 : -3.0}
                  max={3.5}
                  step={0.1}
                  value={selectedZone.strength}
                  aria-label="Selected field zone strength"
                  onChange={(e) => {
                    const st = Number(e.target.value);
                    const next = {
                      ...worldRef.current,
                      zones: worldRef.current.zones.map((z) =>
                        z.id === selectedZone.id ? { ...z, strength: st } : z
                      ),
                    };
                    worldRef.current = next;
                    setWorld(next);
                  }}
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-text-muted">
                  <span>Radius: {selectedZone.radius}px</span>
                  {selectedZone.kind === 'rfGap' && (
                    <span>Angle: {Math.round(((selectedZone.angleRad ?? 0) * 180) / Math.PI)}°</span>
                  )}
                </div>
                <input
                  type="range"
                  min={25}
                  max={160}
                  step={5}
                  value={selectedZone.radius}
                  aria-label="Selected field zone radius"
                  onChange={(e) => {
                    const rad = Number(e.target.value);
                    const next = {
                      ...worldRef.current,
                      zones: worldRef.current.zones.map((z) =>
                        z.id === selectedZone.id ? { ...z, radius: rad } : z
                      ),
                    };
                    worldRef.current = next;
                    setWorld(next);
                  }}
                  className="w-full"
                />
                <button
                  type="button"
                  onClick={deleteSelectedEntity}
                  className="w-full py-1 bg-red-950/60 hover:bg-red-900 text-red-200 border border-black font-bold cursor-pointer"
                >
                  Delete Field Zone
                </button>
              </div>
            )}

            <TelemetryChart
              title="System Total Kinetic Energy (live)"
              legend={`${world.totalKineticEnergy.toFixed(1)} keV_sim`}
              points={keHistory}
              xRange={[keHistory[0]?.x ?? 0, Math.max((keHistory[0]?.x ?? 0) + 2, keHistory[keHistory.length - 1]?.x ?? 2)]}
              yRange={[0, Math.max(20, ...keHistory.map((k) => k.y * 1.15))]}
              xTicks={[
                { value: keHistory[0]?.x ?? 0, label: `${(keHistory[0]?.x ?? 0).toFixed(1)}s` },
                { value: keHistory[keHistory.length - 1]?.x ?? 2, label: `${(keHistory[keHistory.length - 1]?.x ?? 2).toFixed(1)}s` },
              ]}
              yTicks={[
                { value: 0, label: '0' },
                { value: Math.max(20, ...keHistory.map((k) => Math.round(k.y))), label: `${Math.max(20, ...keHistory.map((k) => Math.round(k.y)))}` },
              ]}
              color="#00FF66"
              heightClass="h-32"
            />

            <div className="flex justify-between pt-1 text-[11px]">
              <Link href="/simulations?module=sweep-oscilloscope" className="text-cern-cyan hover:underline font-bold">
                Open Sweep Oscilloscope →
              </Link>
              <Link href="/profile" className="text-[#FFE600] hover:underline font-bold">
                Profile &amp; Badges →
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
