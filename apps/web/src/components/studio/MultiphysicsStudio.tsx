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
  drawPhosphorCurve,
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
  Activity,
  Atom,
  Compass,
  Crosshair,
  Magnet,
  MousePointer,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Trash2,
  Zap,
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

const TOOLS: { id: StudioTool; label: string; group: 'Cursor' | 'Particles' | 'Cosmos' | 'Fields'; color: string }[] = [
  { id: 'inspect', label: 'Select / Drag', group: 'Cursor', color: '#FFFFFF' },
  { id: 'proton', label: 'Proton p⁺', group: 'Particles', color: '#00E5FF' },
  { id: 'electron', label: 'Electron e⁻', group: 'Particles', color: '#FFE600' },
  { id: 'positron', label: 'Positron e⁺', group: 'Particles', color: '#FF0055' },
  { id: 'alpha', label: 'Alpha ⁴He²⁺', group: 'Particles', color: '#00FF66' },
  { id: 'probe', label: 'Space Probe', group: 'Particles', color: '#E2E8F0' },
  { id: 'photon', label: 'Photon γ', group: 'Particles', color: '#C084FC' },
  { id: 'blackHole', label: 'Black Hole', group: 'Cosmos', color: '#A855F7' },
  { id: 'star', label: 'Main Star', group: 'Cosmos', color: '#FFE600' },
  { id: 'planet', label: 'Planet', group: 'Cosmos', color: '#38BDF8' },
  { id: 'dipoleB', label: 'Magnet B-Zone', group: 'Fields', color: '#00FF66' },
  { id: 'electrodePos', label: 'Electrode +Q', group: 'Fields', color: '#00E5FF' },
  { id: 'electrodeNeg', label: 'Electrode −Q', group: 'Fields', color: '#FF0055' },
  { id: 'rfGap', label: 'RF Accel Gap', group: 'Fields', color: '#FFE600' },
];

const MAX_HISTORY_FRAMES = 240;

export const MultiphysicsStudio: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const recordLabVisit = useGlobalStore((s) => s.recordLabVisit);

  const [presetId, setPresetId] = useState<StudioPresetId>('lhc-ring');
  const [world, setWorld] = useState<StudioWorldState>(() => getStudioPreset('lhc-ring'));
  const worldRef = useRef<StudioWorldState>(world);
  worldRef.current = world;

  const historyRef = useRef<StudioWorldState[]>([]);
  const [historyLen, setHistoryLen] = useState<number>(0);
  const [scrubIdx, setScrubIdx] = useState<number | null>(null);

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
  }, [recordLabVisit]);

  const loadPreset = useCallback((id: StudioPresetId) => {
    playTemPadClick();
    const fresh = getStudioPreset(id);
    worldRef.current = fresh;
    historyRef.current = [fresh];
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

  // Real-time simulation + HiDPI 60 FPS Canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const detachVisibility = observeOffscreenVisibility(canvas, (vis) => {
      visibleRef.current = vis;
    });

    let rafId = 0;
    let lastTs = performance.now();
    let hudSyncAcc = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;

      let activeWorld =
        scrubIdx !== null && historyRef.current[scrubIdx]
          ? historyRef.current[scrubIdx]
          : worldRef.current;

      if (visibleRef.current && playing && scrubIdx === null) {
        const dt = elapsed * (reduceMotion ? 0.25 : timeScale);
        activeWorld = stepStudioSimulation(activeWorld, Math.max(0.004, dt), 4);
        worldRef.current = activeWorld;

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
            accentColor: 'rgba(0, 229, 255, 0.06)',
          });

          ctx.save();
          ctx.scale(sx, sy);

          const wSim = activeWorld.config.width;
          const hSim = activeWorld.config.height;

          // 1. Optional Spacetime Gravity Well Warp Grid
          if (showGravityGrid && activeWorld.bodies.length > 0) {
            ctx.strokeStyle = 'rgba(168, 85, 247, 0.22)';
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
                  const pull = Math.min(26, (b.mass * 24) / (d + 22));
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

          // 2. Optional Vector Field Overlay (E-field cyan, Gravity amber)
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
                    'rgba(255, 230, 0, 0.32)',
                    1.1,
                    4
                  );
                }
              }
            }
          }

          // 3. Draw Field Zones (Dipole B, Electrodes, RF Gaps)
          for (const z of activeWorld.zones) {
            const isSel = selectedId === z.id;
            ctx.save();
            if (z.kind === 'dipoleB') {
              ctx.fillStyle = z.strength >= 0 ? 'rgba(0, 229, 255, 0.08)' : 'rgba(255, 0, 85, 0.08)';
              ctx.strokeStyle = isSel ? '#FFFFFF' : z.color;
              ctx.lineWidth = isSel ? 2.4 : 1.5;
              ctx.setLineDash([6, 4]);
              ctx.beginPath();
              ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.setLineDash([]);
              drawCanvasTag(ctx, z.x, z.y - z.radius - 10, `${z.label} (${z.strength.toFixed(1)} T)`, z.color, 'center');
            } else if (z.kind === 'rfGap') {
              ctx.fillStyle = 'rgba(255, 230, 0, 0.12)';
              ctx.strokeStyle = isSel ? '#FFFFFF' : '#FFE600';
              ctx.lineWidth = isSel ? 2.4 : 1.8;
              ctx.beginPath();
              ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              drawCanvasTag(ctx, z.x, z.y - z.radius - 10, z.label, '#FFE600', 'center');
            } else {
              drawAdditiveGlowDot(
                ctx,
                z.x,
                z.y,
                z.radius * 1.4,
                z.strength >= 0 ? '0, 229, 255' : '255, 0, 85',
                0.75
              );
              ctx.fillStyle = z.strength >= 0 ? '#00E5FF' : '#FF0055';
              ctx.strokeStyle = isSel ? '#FFFFFF' : '#000000';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(z.x, z.y, 12, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#000000';
              ctx.font = 'bold 12px monospace';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(z.strength >= 0 ? '+' : '−', z.x, z.y + 0.5);
            }
            ctx.restore();
          }

          // 4. Draw Massive Bodies (Planets, Stars, Black Holes)
          for (const b of activeWorld.bodies) {
            const isSel = selectedId === b.id;
            if (b.kind === 'blackHole') {
              drawAdditiveGlowDot(ctx, b.x, b.y, b.schwarzschildRadiusPx * 2.8, '168, 85, 247', 0.85);
              ctx.save();
              ctx.strokeStyle = 'rgba(255, 230, 0, 0.55)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(b.x, b.y, b.schwarzschildRadiusPx * 1.9, b.schwarzschildRadiusPx * 0.72, -0.32, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = '#000000';
              ctx.strokeStyle = isSel ? '#FFFFFF' : '#C084FC';
              ctx.lineWidth = isSel ? 2.5 : 1.8;
              ctx.beginPath();
              ctx.arc(b.x, b.y, b.schwarzschildRadiusPx, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
              drawCanvasTag(ctx, b.x, b.y + b.schwarzschildRadiusPx + 14, `Event Horizon r_s`, '#C084FC', 'center');
            } else {
              drawAdditiveGlowDot(
                ctx,
                b.x,
                b.y,
                b.radius * 2.2,
                b.kind === 'star' ? '255, 230, 0' : '56, 189, 248',
                b.kind === 'star' ? 0.9 : 0.45
              );
              ctx.save();
              ctx.fillStyle = b.color;
              ctx.strokeStyle = isSel ? '#FFFFFF' : '#000000';
              ctx.lineWidth = isSel ? 2.8 : 2;
              ctx.beginPath();
              ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
              drawCanvasTag(ctx, b.x, b.y + b.radius + 13, b.label, b.color, 'center');
            }
          }

          // 5. Draw Particle & Probe Trails + Heads
          for (const p of activeWorld.particles) {
            if (p.trail.length >= 2) {
              drawPhosphorCurve(ctx, p.trail, p.color, p.captured ? 1.0 : 1.8, p.captured ? 0.35 : 0.9);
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
              drawAdditiveGlowDot(ctx, p.x, p.y, p.radius * 2.6, rgb, 0.9);
              ctx.save();
              ctx.fillStyle = p.color;
              ctx.strokeStyle = selectedId === p.id ? '#FFFFFF' : '#000000';
              ctx.lineWidth = selectedId === p.id ? 2.5 : 1.5;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          }

          // 6. Draw Live Slingshot Aim Arrow When Dragging
          if (dragState && dragState.mode === 'sling') {
            const dx = dragState.curX - dragState.startX;
            const dy = dragState.curY - dragState.startY;
            const speed = Math.min(480, Math.hypot(dx, dy) * 2.4);
            drawVectorArrow(ctx, dragState.startX, dragState.startY, dragState.curX, dragState.curY, '#FFE600', 2.2, 8);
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

          // Top canvas status chip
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
  }, [playing, scrubIdx, timeScale, reduceMotion, showVectors, showGravityGrid, selectedId, dragState]);

  const toSimCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * world.config.width;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * world.config.height;
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = toSimCoords(e);
    e.currentTarget.setPointerCapture(e.pointerId);

    // Inspect / drag existing elements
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

    // Place Static Massive Body
    if (activeTool === 'blackHole' || activeTool === 'star' || activeTool === 'planet') {
      const body = createGravityBody(`body-${Date.now()}`, activeTool, x, y);
      const next = { ...worldRef.current, bodies: [...worldRef.current.bodies, body] };
      worldRef.current = next;
      setWorld(next);
      setSelectedId(body.id);
      playParticlePulse(320, 0.08, 0.05);
      return;
    }

    // Place Field Zone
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

    // Slingshot launch particle/probe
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
            Spawn and slingshot protons, positrons, spacecraft, black holes, magnet sectors, electrodes &amp; RF cavities together in ONE unified 60 FPS field simulator with time-scrubbing.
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
        analogy="Think of this Studio as physical clay for invisible forces: drop a glowing magnet to bend charged protons in circles, drop a Black Hole to slingshot rockets at high speed, then drag the Time Bar backwards to replay the exact moment everything crossed!"
        keyPoints={[
          'Pick a particle tool (Proton p⁺, Electron e⁻, Space Probe) and click-drag anywhere on the canvas to launch with an aiming arrow.',
          'Use Select / Drag to grab planets, electrodes, or magnet zones and see vector fields reshape in real time.',
        ]}
        whatToTry="Load 'Planetary Magnetosphere Shield', then spawn extra Protons from the left to watch them curl away around Earth's B-field!"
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

      {/* Main Workspace Grid: Left Canvas + Dock | Right Inspector + Live Chart */}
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

              <div className="flex items-center gap-1.5">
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

            {/* Interactive Frame Replay Scrubber */}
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
          {/* Live Field & Physics Environment Controls */}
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
          </div>

          {/* Cursor Probe & Selected Particle Telemetry */}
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
              <div className="p-2.5 bg-canvas-sub border border-black space-y-1 text-[11px]">
                <div className="flex justify-between">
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
