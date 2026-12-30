'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  calculateArtemisLunarMission,
  calculateDysonAndClimate,
  calculateJwstThermalShield,
  calculateOneillHabitat,
  calculateOrbitalRendezvous,
  calculatePorkchopMission,
  type PorkchopTargetId,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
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
import {
  Compass,
  Moon,
  Orbit,
  Pause,
  Play,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Telescope,
  type LucideIcon,
} from 'lucide-react';

export type SpaceMissionSubTab =
  | 'porkchop'
  | 'artemis-lunar'
  | 'rendezvous'
  | 'oneill-gravity'
  | 'jwst-shield'
  | 'dyson-climate';

const SPACE_TABS: { id: SpaceMissionSubTab; label: string; icon: LucideIcon }[] = [
  { id: 'porkchop', label: 'Mars Porkchop Plot', icon: Compass },
  { id: 'artemis-lunar', label: 'Artemis Lunar Landing', icon: Moon },
  { id: 'rendezvous', label: 'ISS Orbital Rendezvous', icon: Orbit },
  { id: 'oneill-gravity', label: "O'Neill 1g Centrifuge", icon: RotateCw },
  { id: 'jwst-shield', label: 'JWST 5-Layer Sunshield', icon: Telescope },
  { id: 'dyson-climate', label: 'Dyson Swarm & Climate', icon: Sun },
];

export const SpaceMissionsLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [subTab, setSubTabState] = useState<SpaceMissionSubTab>('porkchop');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sub = new URLSearchParams(window.location.search).get('sub') as SpaceMissionSubTab | null;
    if (sub && SPACE_TABS.some((t) => t.id === sub)) {
      setSubTabState(sub);
    }
  }, []);

  const setSubTab = (id: SpaceMissionSubTab) => {
    setSubTabState(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('module', 'space-missions');
      url.searchParams.set('sub', id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  // Controls
  const [porkTarget, setPorkTarget] = useState<PorkchopTargetId>('mars');
  const [departOffsetD, setDepartOffsetD] = useState<number>(0);
  const [flightDays, setFlightDays] = useState<number>(259);

  const [tliBurnKmS, setTliBurnKmS] = useState<number>(3.12);
  const [lunarThrustKn, setLunarThrustKn] = useState<number>(65);
  const [lunarAltM, setLunarAltM] = useState<number>(8500);
  const [lunarFuelT, setLunarFuelT] = useState<number>(8.0);

  const [stationAltKm, setStationAltKm] = useState<number>(420);
  const [phaseLagDeg, setPhaseLagDeg] = useState<number>(24);
  const [radialDropKm, setRadialDropKm] = useState<number>(35);

  const [cylRadiusM, setCylRadiusM] = useState<number>(1000);
  const [cylRpm, setCylRpm] = useState<number>(0.95);

  const [sunPitchDeg, setSunPitchDeg] = useState<number>(5);
  const [layersActive, setLayersActive] = useState<number>(5);
  const [cryoPowerPct, setCryoPowerPct] = useState<number>(88);

  const [swarmPct, setSwarmPct] = useState<number>(2.5);
  const [planetId, setPlanetId] = useState<'venus' | 'earth' | 'mars'>('earth');
  const [albedo, setAlbedo] = useState<number>(0.3);
  const [greenhouseTau, setGreenhouseTau] = useState<number>(1.0);

  const porkchop = useMemo(
    () => calculatePorkchopMission(porkTarget, departOffsetD, flightDays),
    [porkTarget, departOffsetD, flightDays]
  );
  const artemis = useMemo(
    () => calculateArtemisLunarMission(tliBurnKmS, lunarThrustKn, lunarAltM, lunarFuelT),
    [tliBurnKmS, lunarThrustKn, lunarAltM, lunarFuelT]
  );
  const rdv = useMemo(
    () => calculateOrbitalRendezvous(stationAltKm, phaseLagDeg, radialDropKm),
    [stationAltKm, phaseLagDeg, radialDropKm]
  );
  const oneill = useMemo(() => calculateOneillHabitat(cylRadiusM, cylRpm, 15), [cylRadiusM, cylRpm]);
  const jwst = useMemo(
    () => calculateJwstThermalShield(sunPitchDeg, layersActive, cryoPowerPct),
    [sunPitchDeg, layersActive, cryoPowerPct]
  );
  const dyson = useMemo(
    () => calculateDysonAndClimate(swarmPct, planetId, albedo, greenhouseTau),
    [swarmPct, planetId, albedo, greenhouseTau]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);
  const coriolisTossPhaseRef = useRef<number>(0);

  const handleSpaceCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>, isMove = false) => {
    if (isMove && e.buttons !== 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 650;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 340;
    if (subTab === 'porkchop') {
      const mapX = 24, mapY = 38, mapW = 650 * 0.44, mapH = 340 - 100;
      if (x >= mapX && x <= mapX + mapW && y >= mapY && y <= mapY + mapH) {
        const u = (x - mapX) / mapW;
        const v = (y - mapY) / mapH;
        const optF = porkchop.optimalFlightDays;
        setDepartOffsetD(Math.round(-160 + u * 320));
        setFlightDays(Math.round(Math.max(2, optF * 0.4 + v * optF * 1.2)));
      }
    } else if (subTab === 'oneill-gravity' && !isMove) {
      coriolisTossPhaseRef.current = 0;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      visible = v;
    });
    let raf = 0;
    let lastTs = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;
      if (isPlaying && !reduceMotion) raf = requestAnimationFrame(render);
      if (!visible) return;
      if (isPlaying && !reduceMotion) phaseRef.current += 2.0 * dt;

      const vp = setupHiDpiCanvas(canvas, 650, 340);
      if (!vp) return;
      const { ctx, width: w, height: h } = vp;
      const t = phaseRef.current;

      drawCernGridBackdrop(ctx, w, h, {
        accentColor: 'rgba(56, 189, 248, 0.06)',
        bgInner: '#071426',
        bgOuter: '#03060D',
        gridStep: 28,
        showScanlines: true,
      });

      const cy = h * 0.47;

      if (subTab === 'porkchop') {
        // Left: Live 2D C3 Porkchop Heatmap Contour Grid
        const mapX = 24, mapY = 38, mapW = w * 0.44, mapH = h - 100;
        const optF = porkchop.optimalFlightDays;
        const cols = 18, rows = 14;
        const cellW = mapW / cols, cellH = mapH / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const dOff = -160 + (c / (cols - 1)) * 320;
            const flt = Math.max(2, optF * 0.4 + (r / (rows - 1)) * optF * 1.2);
            const val = calculatePorkchopMission(porkTarget, dOff, flt).departureC3Km2S2;
            const norm = Math.min(1, Math.max(0, (val - 5) / (porkTarget === 'europa' ? 120 : 45)));
            const hue = Math.round(165 - norm * 165);
            ctx.fillStyle = `hsla(${hue}, 85%, 45%, 0.72)`;
            ctx.fillRect(mapX + c * cellW, mapY + r * cellH, cellW - 1, cellH - 1);
          }
        }
        ctx.strokeStyle = '#00E5FF';
        ctx.strokeRect(mapX, mapY, mapW, mapH);
        const selU = (departOffsetD + 160) / 320;
        const selV = Math.min(1, Math.max(0, (flightDays - optF * 0.4) / (optF * 1.2)));
        const dotX = mapX + selU * mapW, dotY = mapY + selV * mapH;
        ctx.strokeStyle = '#FFE600';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(dotX - 10, dotY); ctx.lineTo(dotX + 10, dotY);
        ctx.moveTo(dotX, dotY - 10); ctx.lineTo(dotX, dotY + 10);
        ctx.stroke();
        drawCanvasTag(ctx, mapX, 22, '2D LAUNCH WINDOW PORKCHOP (C3 km²/s²)', '#00E5FF', 'left');

        // Right: Heliocentric Departure Transfer Ellipse scaled physically by target AU, launch offset, & transit time!
        drawLuminousStarfield(ctx, w * 0.5, 0, w * 0.5, h - 50, t, 36, 101);
        const sx = w * 0.74;
        const rEarth = 44;
        const targetAu = porkTarget === 'moon' ? 1.06 : porkTarget === 'venus' ? 0.72 : porkTarget === 'europa' ? 5.2 : 1.52;
        const rTarg = porkTarget === 'venus' ? 30 : porkTarget === 'moon' ? 56 : porkTarget === 'europa' ? 104 : 78;
        const sweepRad = Math.max(0.75 * Math.PI, Math.min(1.65 * Math.PI, (flightDays / 259) * Math.PI));
        const depAng = -Math.PI + (departOffsetD / 180) * 1.1;
        drawAdditiveGlowDot(ctx, sx, cy, 24, '251, 191, 36', 0.85);
        drawShadedSphere(ctx, sx, cy, 13, '#F59E0B', '#FEF9C3', '#FACC15', 'rgba(0,0,0,0)');
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath(); ctx.arc(sx, cy, rEarth, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.45)';
        ctx.beginPath(); ctx.arc(sx, cy, rTarg, 0, Math.PI * 2); ctx.stroke();

        const transferPts = Array.from({ length: 32 }, (_, i) => {
          const u = i / 31;
          const ang = depAng + u * sweepRad;
          const r = rEarth + (rTarg - rEarth) * (0.5 - 0.5 * Math.cos(u * Math.PI));
          return { x: sx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r };
        });
        drawPhosphorCurve(ctx, transferPts, porkchop.phaseAlignmentScorePct > 75 ? '#00FF66' : '#FBBF24', 2.2);
        drawAdditiveGlowDot(ctx, transferPts[0].x, transferPts[0].y, 6, '56, 189, 248', 0.9);
        drawAdditiveGlowDot(ctx, transferPts[transferPts.length - 1].x, transferPts[transferPts.length - 1].y, 7, '249, 115, 22', 0.9);
        const shipSpeed = Math.max(0.15, Math.min(0.85, 90 / Math.max(60, flightDays)));
        const shipPos = transferPts[Math.floor(((t * shipSpeed) % 1) * (transferPts.length - 1))];
        drawAdditiveGlowDot(ctx, shipPos.x, shipPos.y, 8, '0, 229, 255', 0.95);
        drawCanvasTag(ctx, sx, 22, `${porkchop.windowStatus} (${targetAu.toFixed(2)} AU)`, porkchop.phaseAlignmentScorePct > 75 ? '#00FF66' : '#FBBF24', 'center');
        // Porkchop contour mini axis labels
        ctx.fillStyle = '#94A3B8';
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('← Early   Launch Offset (days)   Late →', mapX + mapW * 0.5, mapY + mapH + 12);
      } else if (subTab === 'artemis-lunar') {
        drawLuminousStarfield(ctx, 0, 0, w, h - 50, t, 46, 202);
        const ex = w * 0.16, mx = w * 0.48;
        drawAdditiveGlowDot(ctx, ex, cy, 30, '56, 189, 248', 0.55);
        drawShadedSphere(ctx, ex, cy, 18, '#0284C7', '#E0F2FE', '#38BDF8');
        drawShadedSphere(ctx, mx, cy, 12, '#94A3B8', '#F8FAFC', '#CBD5E1');
        const fig8 = Array.from({ length: 48 }, (_, i) => {
          const u = (i / 47) * Math.PI * 2;
          return { x: (ex + mx) / 2 + Math.sin(u) * (mx - ex) * 0.65, y: cy + Math.sin(2 * u) * 34 };
        });
        drawPhosphorCurve(ctx, fig8, artemis.freeReturnSafe ? '#00E5FF' : '#FBBF24', 1.8);
        drawCanvasTag(ctx, (ex + mx) / 2, 28, artemis.freeReturnSafe ? 'FREE-RETURN FIGURE-8 SAFE' : 'TLI OFF FREE-RETURN', '#00E5FF', 'center');

        // Right Pane: Powered Lunar Surface Touchdown scaled physically by altitude, thrust & fuel!
        const lx = w * 0.78, gY = h - 66;
        ctx.fillStyle = '#334155';
        ctx.fillRect(w * 0.62, gY, w * 0.34, 6);
        const altNorm = Math.max(0.18, Math.min(1.0, lunarAltM / 3000));
        const lp = (t * (0.18 + Math.max(0.05, artemis.lunarTouchdownSpeedMs * 0.025))) % 1;
        const topY = gY - 26 - altNorm * (gY - 84);
        const landerY = topY + (1 - Math.pow(1 - lp, 2)) * (gY - 24 - topY);
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(lx - 9, landerY - 12, 18, 22);
        const plumeR = Math.max(6, Math.min(28, 6 + (lunarThrustKn / 80) * 18));
        drawAdditiveGlowDot(ctx, lx, landerY + 14, plumeR, artemis.lunarTouchdownSpeedMs <= 4.5 ? '0, 229, 255' : '239, 68, 68', 0.9);
        drawCanvasTag(ctx, lx, 28, `MOON DESCENT (${lunarAltM}m · ${artemis.lunarTouchdownSpeedMs.toFixed(1)} m/s)`, artemis.lunarTouchdownSpeedMs <= 4.5 ? '#FFE600' : '#EF4444', 'center');
      } else if (subTab === 'rendezvous') {
        drawLuminousStarfield(ctx, 0, 0, w, h - 50, t, 52, 303);
        const cx = w * 0.5, rISS = 104;
        const rChaser = Math.max(44, rISS - radialDropKm * 0.52);
        drawAdditiveGlowDot(ctx, cx, cy, 38, '56, 189, 248', 0.42);
        drawShadedSphere(ctx, cx, cy, 25, '#0284C7', '#E0F2FE', '#38BDF8');
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.beginPath(); ctx.arc(cx, cy, rISS, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 230, 0, 0.4)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(cx, cy, rChaser, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);

        const angISS = t * 0.7;
        const speedDiff = rdv.catchupDegPerOrbit * 0.015;
        const phaseRad = (phaseLagDeg * Math.PI) / 180;
        const angChaser = angISS - phaseRad + ((t * speedDiff) % Math.max(0.15, Math.abs(phaseRad) + 0.05));
        const ix = cx + Math.cos(angISS) * rISS, iy = cy + Math.sin(angISS) * rISS;
        const chx = cx + Math.cos(angChaser) * rChaser, chy = cy + Math.sin(angChaser) * rChaser;
        drawAdditiveGlowDot(ctx, ix, iy, 12, '0, 255, 102', 0.95);
        drawAdditiveGlowDot(ctx, chx, chy, 11, '255, 230, 0', 0.95);
        drawCanvasTag(ctx, ix + 10, iy, 'ISS TARGET', '#00FF66', 'left');
        drawCanvasTag(ctx, chx + 10, chy, 'DRAGON CHASER', '#FFE600', 'left');
      } else if (subTab === 'oneill-gravity') {
        const cx = w * 0.5, rad = Math.max(48, Math.min(118, 52 + (cylRadiusM / 1000) * 62));
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * (cylRpm * 0.45));
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); ctx.stroke();
          drawVectorArrow(ctx, Math.cos(a) * (rad * 0.6), Math.sin(a) * (rad * 0.6), Math.cos(a) * (rad * 0.92), Math.sin(a) * (rad * 0.92), '#00FF66', 1.6, 5);
        }
        ctx.restore();
        // Coriolis curved ball drop inside rotating frame (tossed on canvas click!)
        coriolisTossPhaseRef.current = (coriolisTossPhaseRef.current + 0.02) % 1;
        const dropPts = Array.from({ length: 16 }, (_, i) => {
          const u = i / 15;
          const curve = (oneill.coriolisCurveDeg / 45) * 44 * (u * u);
          return { x: cx + curve, y: cy - rad * 0.6 + u * (rad * 1.4) };
        });
        drawPhosphorCurve(ctx, dropPts, '#FFE600', 2.2);
        const ballIdx = Math.min(15, Math.floor(coriolisTossPhaseRef.current * 15));
        drawAdditiveGlowDot(ctx, dropPts[ballIdx].x, dropPts[ballIdx].y, 9, '255, 230, 0', 0.95);
        drawCanvasTag(ctx, cx, 26, `CENTRIFUGAL GRAVITY = ${oneill.centripetalG.toFixed(2)} g · CLICK DRUM TO TOSS BALL`, '#00FF66', 'center');
      } else if (subTab === 'jwst-shield') {
        const sunX = 56, mirrorX = w * 0.72;
        drawAdditiveGlowDot(ctx, sunX, cy, 42, '251, 191, 36', 0.95);
        for (let ray = -2; ray <= 2; ray++) {
          const pulse = (t * 0.8 + Math.abs(ray) * 0.2) % 1;
          const xRayEnd = w * 0.34;
          drawVectorArrow(ctx, sunX + 26, cy + ray * 18, xRayEnd, cy + ray * 22, 'rgba(253, 224, 71, 0.55)', 1.5, 5);
          drawAdditiveGlowDot(ctx, sunX + 26 + pulse * (xRayEnd - sunX - 26), cy + ray * (18 + 4 * pulse), 4, '253, 224, 71', 0.85);
        }
        // 5 Stacked Kapton Layers tilt physically with sunPitchDeg and glow with cryo power!
        const pitchRad = ((sunPitchDeg || 0) * Math.PI) / 180;
        ctx.save();
        ctx.translate(w * 0.45, cy);
        ctx.rotate(pitchRad * 0.65);
        jwst.layerTempsK.forEach((temp, idx) => {
          const lx = -w * 0.09 + idx * 24;
          const active = idx < layersActive;
          ctx.strokeStyle = !active ? '#1E293B' : idx === 0 ? '#EF4444' : idx === 1 ? '#F97316' : idx === 2 ? '#FBBF24' : idx === 3 ? '#38BDF8' : '#00E5FF';
          ctx.lineWidth = active ? 4.5 : 1.5;
          ctx.beginPath(); ctx.moveTo(lx, -68 + idx * 4); ctx.lineTo(lx, 68 - idx * 4); ctx.stroke();
          drawCanvasTag(ctx, lx, 80 - (idx % 2) * 18, `${Math.round(temp)}K`, '#E2E8F0', 'center');
        });
        ctx.restore();
        // Gold Hex Primary Mirror + Cold Shadow scaled by cryoPowerPct
        const cryoGlow = Math.max(0.15, Math.min(0.85, cryoPowerPct / 100));
        drawAdditiveGlowDot(ctx, mirrorX, cy, 34 + cryoGlow * 22, jwst.cryoOptimal ? '0, 229, 255' : '251, 191, 36', cryoGlow * 0.65);
        ctx.fillStyle = '#FBBF24';
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const a = (s / 6) * Math.PI * 2;
          const px = mirrorX + Math.cos(a) * 34, py = cy + Math.sin(a) * 34;
          if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        drawCanvasTag(ctx, mirrorX, cy - 52, `OPTICS ${Math.round(jwst.mirrorTempK)} K · MIRI ${jwst.miriCryoTempK.toFixed(1)} K`, '#00E5FF', 'center');
      } else if (subTab === 'dyson-climate') {
        drawLuminousStarfield(ctx, 0, 0, w, h - 50, t, 54, 404);
        const sunX = w * 0.28, plX = w * 0.74;
        drawAdditiveGlowDot(ctx, sunX, cy, 44, '251, 191, 36', 0.9);
        drawShadedSphere(ctx, sunX, cy, 22, '#F59E0B', '#FEF9C3', '#FACC15', 'rgba(0,0,0,0)');
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
        ctx.beginPath(); ctx.ellipse(sunX, cy, 62, 46, 0.2, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(sunX, cy, 62, 46, -0.5, 0, Math.PI * 2); ctx.stroke();
        const collectorCount = Math.min(28, Math.max(3, Math.round(swarmPct * 0.8 + 2)));
        for (let c = 0; c < collectorCount; c++) {
          const ang = t * 0.8 + (c * Math.PI * 2) / collectorCount;
          const tilt = c % 2 === 0 ? 0.2 : -0.5;
          const ux = Math.cos(ang) * 62, uy = Math.sin(ang) * 46;
          const rx = sunX + ux * Math.cos(tilt) - uy * Math.sin(tilt);
          const ry = cy + ux * Math.sin(tilt) + uy * Math.cos(tilt);
          drawAdditiveGlowDot(ctx, rx, ry, 4.5, '0, 229, 255', 0.9);
        }
        drawCanvasTag(ctx, sunX, 28, `KARDASHEV K = ${dyson.kardashevIndex.toFixed(2)}`, '#FFE600', 'center');

        const plCol = planetId === 'venus' ? '251, 191, 36' : planetId === 'mars' ? '249, 115, 22' : '56, 189, 248';
        const albedoBright = Math.max(0.25, Math.min(1.0, albedo + 0.2));
        drawAdditiveGlowDot(ctx, plX, cy, 40 + Math.min(26, greenhouseTau * 3) + albedo * 14, plCol, 0.35 + albedoBright * 0.55);
        const plBase = planetId === 'venus' ? '#F59E0B' : planetId === 'mars' ? '#EA580C' : '#0284C7';
        drawShadedSphere(ctx, plX, cy, 28, plBase, '#FFFFFF', plCol === '251, 191, 36' ? '#FDE68A' : '#E0F2FE');
        drawCanvasTag(ctx, plX, 28, `${planetId.toUpperCase()} T_surf = ${Math.round(dyson.planetSurfaceK)} K (${Math.round(dyson.planetSurfaceK - 273.15)}°C)`, '#00FF66', 'center');
      }

      const stripTop = h - 46;
      ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
      ctx.fillRect(14, stripTop, w - 28, 32);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
      ctx.strokeRect(14, stripTop, w - 28, 32);
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 9.5px monospace';
      ctx.textAlign = 'left';
      const botTxt =
        subTab === 'porkchop'
          ? `${porkchop.targetLabel.toUpperCase()} · C3 = ${porkchop.departureC3Km2S2.toFixed(1)} km²/s² · Δv = ${porkchop.totalDeltaVKmS.toFixed(2)} km/s`
          : subTab === 'artemis-lunar'
          ? `${artemis.statusLabel} · TLI ${artemis.tliDeltaVKmS.toFixed(2)} km/s · TOUCHDOWN ${artemis.lunarTouchdownSpeedMs.toFixed(1)} m/s`
          : subTab === 'rendezvous'
          ? `${rdv.maneuverInsight} (${rdv.catchupDegPerOrbit.toFixed(2)}°/orbit · ${rdv.orbitsToDock.toFixed(1)} orbits)`
          : subTab === 'oneill-gravity'
          ? `R=${cylRadiusM}m @ ${cylRpm.toFixed(2)} RPM · RIM SPEED ${Math.round(oneill.rimSpeedMs)} m/s · ${oneill.comfortVerdict}`
          : subTab === 'jwst-shield'
          ? `JWST 5-LAYER SHIELD HEAT REJECTION ${Math.round(jwst.rejectionFactor).toLocaleString()}× · ${jwst.cryoOptimal ? 'MIRI CRYO OPTIMAL' : 'WARM RISK'}`
          : `DYSON P = ${(dyson.dysonPowerWatts / 1e24).toFixed(2)}×10²⁴ W · ${dyson.regime}`;
      ctx.fillText(botTxt, 22, stripTop + 20);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [subTab, isPlaying, reduceMotion, porkTarget, departOffsetD, flightDays, porkchop, artemis, lunarAltM, lunarThrustKn, rdv, radialDropKm, phaseLagDeg, oneill, cylRadiusM, cylRpm, jwst, layersActive, cryoPowerPct, sunPitchDeg, dyson, swarmPct, planetId, greenhouseTau, albedo]);

  return (
    <div className="space-y-5">
      <Eli5Card
        betContextId="space-missions"
        title="ELI5: Interplanetary Windows, Moon Landings, Rendezvous, Spinning Habitats & JWST Shields"
        analogy="Space travel is all about timing and counter-intuitive physics: wait for Mars and Earth to line up like runner lanes (Porkchop Plot), drop LOWER to catch up ahead of the Space Station (Rendezvous), and stack 5 shiny space blankets to drop Webb's temperature from boiling water to -235°C!"
        keyPoints={[
          'JWST Sunshield cuts thermal radiation by factor T_hot^4 / T_cold^4 > 6,000× across five thin vacuum-separated Kapton foils.',
          'Clohessy-Wiltshire orbital phasing means firing retrorockets shrinks your orbit period so you overtake targets ahead!',
        ]}
        whatToTry="Switch across all 6 mission labs—drag Departure Date on Mars Porkchop, spin an O'Neill 1.0g cylinder, or test runaway greenhouse!"
        citationLabel="NASA JPL Porkchop Ephemerides, Apollo/Artemis GNC, JWST Optics & Dyson Radiative Balance"
      />

      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          {SPACE_TABS.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button key={t.id} type="button" onClick={() => setSubTab(t.id)} className={`px-2.5 py-2 border-2 border-black inline-flex items-center gap-1.5 cursor-pointer ${active ? 'bg-cern-cyan text-black font-semibold' : 'bg-canvas-sub text-text-secondary hover:text-white'}`}>
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
        <FidelityBadge type="ANALYTIC" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          {subTab === 'porkchop' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] font-mono">
                {(['mars', 'moon', 'venus', 'europa'] as PorkchopTargetId[]).map((tg) => (
                  <button key={tg} type="button" onClick={() => { setPorkTarget(tg); setDepartOffsetD(0); setFlightDays(tg === 'mars' ? 259 : tg === 'moon' ? 3.5 : tg === 'venus' ? 146 : 980); }} className={`py-2 px-1 border border-black uppercase cursor-pointer ${porkTarget === tg ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}>{tg}</button>
                ))}
              </div>
              <ThresholdSlider label="Launch Window Offset" value={departOffsetD} min={-160} max={160} step={5} unit="days" onChange={setDepartOffsetD} zones={[{ upTo: 160, label: porkchop.windowStatus, tone: porkchop.phaseAlignmentScorePct > 75 ? 'nominal' : 'caution', meaning: `Alignment = ${Math.round(porkchop.phaseAlignmentScorePct)}%.` }]} />
              <ThresholdSlider label="Planned Transit Time" value={flightDays} min={porkTarget === 'moon' ? 2 : 60} max={porkTarget === 'moon' ? 12 : 1400} step={porkTarget === 'moon' ? 0.5 : 10} unit="days" onChange={setFlightDays} zones={[{ upTo: 1400, label: `C3 = ${porkchop.departureC3Km2S2.toFixed(1)}`, tone: 'discovery', meaning: `Total mission Δv = ${porkchop.totalDeltaVKmS.toFixed(2)} km/s.` }]} />
            </>
          )}

          {subTab === 'artemis-lunar' && (
            <>
              <ThresholdSlider label="TLI Trans-Lunar Injection Δv" value={tliBurnKmS} min={2.7} max={3.5} step={0.02} unit="km/s" onChange={setTliBurnKmS} zones={[{ upTo: 3.5, label: artemis.freeReturnSafe ? 'Free Return OK' : 'Off-Nominal', tone: artemis.freeReturnSafe ? 'nominal' : 'caution', meaning: '3.05–3.22 km/s secures natural Earth return.' }]} />
              <ThresholdSlider label="Lunar Descent Engine Thrust" value={lunarThrustKn} min={20} max={110} step={5} unit="kN" onChange={setLunarThrustKn} zones={[{ upTo: 110, label: `Moon TWR ${artemis.lunarTwr.toFixed(2)}×`, tone: 'nominal', meaning: 'Under 1.622 m/s² gravity, 65 kN stops quickly.' }]} />
              <ThresholdSlider label="Powered Descent Ignition Alt" value={lunarAltM} min={1000} max={15000} step={250} unit="m" onChange={setLunarAltM} zones={[{ upTo: 15000, label: artemis.statusLabel, tone: artemis.lunarTouchdownSpeedMs <= 4.5 ? 'nominal' : 'critical', meaning: `Touchdown = ${artemis.lunarTouchdownSpeedMs.toFixed(1)} m/s (${artemis.remainingFuelTons.toFixed(1)}t fuel left).` }]} />
              <ThresholdSlider label="Lander Hover Fuel Reserve" value={lunarFuelT} min={1.5} max={14} step={0.5} unit="t" onChange={setLunarFuelT} zones={[{ upTo: 14, label: 'Propellant Tank', tone: 'discovery', meaning: `Remaining = ${artemis.remainingFuelTons.toFixed(1)}t.` }]} />
            </>
          )}

          {subTab === 'rendezvous' && (
            <>
              <ThresholdSlider label="Target Station Altitude (ISS)" value={stationAltKm} min={280} max={750} step={10} unit="km" onChange={setStationAltKm} zones={[{ upTo: 750, label: 'Orbital Speed', tone: 'nominal', meaning: `Station v = ${rdv.stationSpeedKmS.toFixed(2)} km/s.` }]} />
              <ThresholdSlider label="Chaser Phase Separation Lag" value={phaseLagDeg} min={4} max={120} step={2} unit="°" onChange={setPhaseLagDeg} zones={[{ upTo: 120, label: 'Catch-up Gap', tone: 'discovery', meaning: `Will dock in ~${rdv.orbitsToDock.toFixed(1)} phasing orbits.` }]} />
              <ThresholdSlider label="Phasing Orbit Height Drop (-Δh)" value={radialDropKm} min={-40} max={100} step={5} unit="km" onChange={setRadialDropKm} thresholdValue={0} thresholdLabel="Equal Period" zones={[{ upTo: -1, label: 'Higher = Slower!', tone: 'caution', meaning: 'Higher orbit increases period—station pulls away!' }, { upTo: 100, label: 'Lower = Catch Up!', tone: 'nominal', meaning: `Closes ${rdv.catchupDegPerOrbit.toFixed(2)}° per orbit!` }]} />
            </>
          )}

          {subTab === 'oneill-gravity' && (
            <>
              <ThresholdSlider label="Habitat Centrifuge Radius" value={cylRadiusM} min={100} max={3500} step={50} unit="m" onChange={setCylRadiusM} zones={[{ upTo: 3500, label: 'Radius', tone: 'nominal', meaning: `Head-to-foot gradient = ${oneill.headToFootGradientPct.toFixed(2)}%.` }]} />
              <ThresholdSlider label="Rotation Spin Speed" value={cylRpm} min={0.3} max={6.0} step={0.05} unit="RPM" onChange={setCylRpm} thresholdValue={4.0} thresholdLabel="4 RPM Nausea Limit" zones={[{ upTo: 4.0, label: oneill.comfortVerdict, tone: 'nominal', meaning: `Artificial g = ${oneill.centripetalG.toFixed(2)} g.` }, { upTo: 6.0, label: 'Vestibular Stress!', tone: 'critical', meaning: `Strong Coriolis drift ${oneill.coriolisCurveDeg.toFixed(1)}°!` }]} />
            </>
          )}

          {subTab === 'jwst-shield' && (
            <>
              <ThresholdSlider label="Kapton Shield Layers Active" value={layersActive} min={1} max={5} step={1} unit="layers" onChange={setLayersActive} zones={[{ upTo: 5, label: 'V-Groove Foil', tone: jwst.cryoOptimal ? 'nominal' : 'caution', meaning: `Mirror temp = ${Math.round(jwst.mirrorTempK)} K.` }]} />
              <ThresholdSlider label="Sun-Pitch Tilt Angle" value={sunPitchDeg} min={0} max={45} step={2} unit="°" onChange={setSunPitchDeg} zones={[{ upTo: 45, label: 'Solar Incidence', tone: 'discovery', meaning: `Hot layer 1 = ${Math.round(jwst.layerTempsK[0])} K.` }]} />
              <ThresholdSlider label="MIRI Pulse-Tube Cryocooler" value={cryoPowerPct} min={10} max={100} step={5} unit="%" onChange={setCryoPowerPct} zones={[{ upTo: 100, label: `${jwst.miriCryoTempK.toFixed(1)} K MIRI`, tone: jwst.cryoOptimal ? 'nominal' : 'critical', meaning: '6.7 K required for mid-IR detectors!' }]} />
            </>
          )}

          {subTab === 'dyson-climate' && (
            <>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                {(['venus', 'earth', 'mars'] as const).map((pl) => (
                  <button key={pl} type="button" onClick={() => { setPlanetId(pl); setAlbedo(pl === 'venus' ? 0.76 : pl === 'earth' ? 0.3 : 0.25); setGreenhouseTau(pl === 'venus' ? 60 : pl === 'earth' ? 1.0 : 0.08); }} className={`py-2 px-1 border border-black uppercase cursor-pointer ${planetId === pl ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-white'}`}>{pl}</button>
                ))}
              </div>
              <ThresholdSlider label="Solar Dyson Collector Swarm %" value={swarmPct} min={0.1} max={100} step={0.5} unit="%" onChange={setSwarmPct} zones={[{ upTo: 100, label: `K=${dyson.kardashevIndex.toFixed(2)}`, tone: 'nominal', meaning: `Captures ${(dyson.dysonPowerWatts / 1e24).toFixed(2)}×10²⁴ W.` }]} />
              <ThresholdSlider label="Planetary Bond Albedo" value={albedo} min={0.05} max={0.85} step={0.02} unit="α" onChange={setAlbedo} zones={[{ upTo: 0.85, label: 'Reflectivity', tone: 'discovery', meaning: `Blackbody T_eq = ${Math.round(dyson.planetEquilibriumK)} K.` }]} />
              <ThresholdSlider label="CO₂ Greenhouse Optical Depth (τ)" value={greenhouseTau} min={0} max={65} step={0.2} unit="τ" onChange={setGreenhouseTau} zones={[{ upTo: 65, label: dyson.regime, tone: dyson.planetSurfaceK > 380 ? 'critical' : 'nominal', meaning: `Surface T = ${Math.round(dyson.planetSurfaceK)} K.` }]} />
            </>
          )}

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula
              tex={
                subTab === 'porkchop'
                  ? 'C_3 = v_\\infty^2, \\qquad \\Delta v_{\\text{inj}} = \\sqrt{v_{\\text{esc}}^2 + C_3} - v_{\\text{park}}'
                  : subTab === 'artemis-lunar'
                  ? 'g_{\\text{Moon}} = 1.622\\text{ m/s}^2, \\qquad h_{\\text{stop}} = \\frac{v^2}{2(F/m - g_{\\text{Moon}})}'
                  : subTab === 'rendezvous'
                  ? 'T = 2\\pi\\sqrt{\\frac{a^3}{\\mu_\\oplus}}, \\qquad \\Delta\\phi_{\\text{orb}} = \\frac{T_{\\text{target}} - T_{\\text{chaser}}}{T_{\\text{target}}}\\cdot 360^\\circ'
                  : subTab === 'oneill-gravity'
                  ? 'g_{\\text{eff}} = \\frac{\\omega^2 r}{g_0}, \\qquad \\vec{a}_{\\text{Cor}} = -2\\,\\vec{\\omega}\\times\\vec{v}'
                  : subTab === 'jwst-shield'
                  ? 'T_n = T_1\\left(\\varepsilon_{\\text{rad}}\\right)^{(n-1)/4}, \\qquad \\frac{P_1}{P_5} = \\left(\\frac{T_1}{T_5}\\right)^4'
                  : 'T_{\\text{surf}} = \\left[\\frac{S_0(1-\\alpha)}{4\\sigma}\\left(1 + \\frac{3}{4}\\tau\\right)\\right]^{1/4}'
              }
              displayMode
            />
          </div>
        </div>

        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex items-center justify-between border-b border-black pb-2 text-xs font-mono">
            <span className="text-white font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cern-cyan" />
              <span>{SPACE_TABS.find((t) => t.id === subTab)?.label} — Mission Canvas</span>
            </span>
            <button type="button" onClick={() => setIsPlaying((p) => !p)} className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-white border border-black cursor-pointer inline-flex items-center gap-1">
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          </div>
          <div className="border-2 border-black bg-[#03060D] overflow-hidden">
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => handleSpaceCanvasPointer(e, false)}
              onPointerMove={(e) => handleSpaceCanvasPointer(e, true)}
              className="w-full h-[340px] block cursor-crosshair touch-none"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black text-[11px] font-mono text-text-muted">
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/simulations?module=solar-system" className="text-cern-cyan hover:underline flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Jump to Full NASA Solar System Orrery
              </Link>
              <Link href="/simulations?module=planetary-survival" className="text-[#00FF66] hover:underline flex items-center gap-1">
                <span>Check Suit Survival Hours &amp; H₂O/O₂/H₂ ISRU →</span>
              </Link>
            </div>
            <span>Powered by @cern-x/sim-core/spaceMissionsAndWaves</span>
          </div>
        </div>
      </div>
    </div>
  );
};
