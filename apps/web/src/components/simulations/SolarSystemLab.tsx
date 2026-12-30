'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  SOLAR_SYSTEM_BODIES,
  SOLAR_SYSTEM_PROBES,
  calculateSolarSystemBodyState,
  type SolarBodyId,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { MathFormula } from '@/components/ui/MathFormula';
import { TelemetryChart } from '@/components/ui/TelemetryChart';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawLuminousStarfield,
  drawPhosphorCurve,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  BookOpen,
  Compass,
  Eye,
  Orbit,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

type ViewScope = 'all' | 'inner' | 'moons';

interface ScreenHitNode {
  id: SolarBodyId;
  x: number;
  y: number;
  r: number;
}

export const SolarSystemLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [selectedId, setSelectedId] = useState<SolarBodyId>('earth');
  const [viewScope, setViewScope] = useState<ViewScope>('all');
  const [timeRateDaysPerSec, setTimeRateDaysPerSec] = useState<number>(30);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [reverseDir, setReverseDir] = useState<boolean>(false);

  // Interactive Visualization Layers
  const [showBelts, setShowBelts] = useState<boolean>(true);
  const [showProbes, setShowProbes] = useState<boolean>(true);
  const [showKeplerWedge, setShowKeplerWedge] = useState<boolean>(true);
  const [showHohmann, setShowHohmann] = useState<boolean>(true);

  const [daysDisplay, setDaysDisplay] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simDaysRef = useRef<number>(0);
  const hitNodesRef = useRef<ScreenHitNode[]>([]);
  const hoveredIdRef = useRef<SolarBodyId | null>(null);
  const phaseRef = useRef<number>(0);

  // Keep reactive canvas state accessible in RAF without rebuilding observer loop
  const stateRef = useRef({
    selectedId,
    viewScope,
    timeRateDaysPerSec,
    isPlaying,
    reverseDir,
    showBelts,
    showProbes,
    showKeplerWedge,
    showHohmann,
    reduceMotion,
  });
  stateRef.current = {
    selectedId,
    viewScope,
    timeRateDaysPerSec,
    isPlaying,
    reverseDir,
    showBelts,
    showProbes,
    showKeplerWedge,
    showHohmann,
    reduceMotion,
  };

  // Current dynamic NASA Kepler + Vis-Viva state for the selected planet
  const bodyState = useMemo(
    () => calculateSolarSystemBodyState(selectedId, daysDisplay),
    [selectedId, daysDisplay]
  );

  // Quantitative Keplerian v(a) Curve points for calibrated TelemetryChart
  const keplerChartPoints = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 32; i++) {
      const a = Math.pow(10, Math.log10(0.38) + (i / 32) * (Math.log10(40) - Math.log10(0.38)));
      pts.push({ x: a, y: 29.7847 / Math.sqrt(a) });
    }
    return pts;
  }, []);

  // Helper mapping AU distance to screen pixel radius based on active zoom scope
  const mapAuToPx = (au: number, scope: ViewScope, maxR: number) => {
    if (scope === 'inner') {
      // Linearly highlight Parker (0.04) -> Mercury -> Mars (1.52) -> Main Asteroid Belt (3.2)
      return Math.min(maxR * 1.15, 22 + (au / 2.95) * (maxR - 28));
    }
    // Smooth power/log scale fitting 0.38 AU through 40 AU Kuiper comfortably
    return 24 + (Math.pow(Math.max(0.03, au), 0.38) / Math.pow(40, 0.38)) * (maxR - 26);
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
    let hudTick = 0;

    // Seeded belt rock coordinates (deterministic, zero flicker)
    const asteroidRocks = Array.from({ length: 165 }, (_, i) => ({
      au: 2.15 + ((i * 73) % 100) * 0.0115,
      angOffset: (i * 2.39996) % (Math.PI * 2),
      speed: 0.0006 + (i % 7) * 0.0001,
      size: 1.0 + (i % 3) * 0.55,
    }));
    const kuiperRocks = Array.from({ length: 135 }, (_, i) => ({
      au: 31.5 + ((i * 59) % 100) * 0.14,
      angOffset: (i * 1.883) % (Math.PI * 2),
      speed: 0.00012,
      size: 1.1 + (i % 2) * 0.5,
    }));

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const st = stateRef.current;

      if (st.isPlaying && !st.reduceMotion && visible) {
        const dir = st.reverseDir ? -1 : 1;
        simDaysRef.current += dir * st.timeRateDaysPerSec * dt;
        phaseRef.current += dt;
        hudTick++;
        if (hudTick % 6 === 0) {
          setDaysDisplay(Math.round(simDaysRef.current));
        }
      }

      const vp = setupHiDpiCanvas(canvas, 680, 420);
      if (vp && visible) {
        const { ctx, width: w, height: h } = vp;
        const days = simDaysRef.current;
        const t = phaseRef.current;

        drawCernGridBackdrop(ctx, w, h, {
          accentColor: 'rgba(56, 189, 248, 0.065)',
          bgInner: '#071124',
          bgOuter: '#02050B',
          gridStep: 32,
          showCrosshair: false,
          showScanlines: true,
        });

        // Crisp twinkling deep-space parallax starfield
        drawLuminousStarfield(ctx, 10, 10, w - 20, h - 60, t, 84, 77);

        const cx = w * 0.5;
        const cy = h * 0.46;
        const maxOrbitR = Math.min(w * 0.44, h * 0.39);
        hitNodesRef.current = [];

        if (st.viewScope === 'moons') {
          // === PLANET & MAJOR MOONS CLOSE-UP STAGE ===
          const selState = calculateSolarSystemBodyState(st.selectedId, days);
          const p = selState.body;
          const pPx = Math.min(54, Math.max(24, Math.log10(p.radiusKm) * 10.5));

          // Sun directional rim highlight on left
          drawAdditiveGlowDot(ctx, 34, cy, 42, '251, 191, 36', 0.45);
          ctx.fillStyle = '#FBBF24';
          ctx.font = '600 9px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`SUNLIGHT (${selState.sunLightMinutes.toFixed(1)} MIN TRAVEL)`, 16, 44);

          // Axial Tilt vector line
          const tiltRad = (p.axialTiltDeg * Math.PI) / 180;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(Math.min(0.95, Math.max(-0.95, tiltRad * 0.6)));
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(0, -pPx - 24);
          ctx.lineTo(0, pPx + 24);
          ctx.stroke();
          ctx.setLineDash([]);

          // Saturn / Uranus Ring System
          if (p.hasRings) {
            ctx.strokeStyle = p.id === 'saturn' ? 'rgba(253, 224, 71, 0.72)' : 'rgba(103, 232, 249, 0.42)';
            ctx.lineWidth = p.id === 'saturn' ? 8 : 3;
            ctx.beginPath();
            ctx.ellipse(0, 0, pPx * 2.15, pPx * 0.52, -0.18, 0, Math.PI * 2);
            ctx.stroke();
            if (p.id === 'saturn') {
              ctx.strokeStyle = 'rgba(2, 6, 14, 0.75)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(0, 0, pPx * 1.72, pPx * 0.42, -0.18, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.lineWidth = 1.5;
          }

          drawAdditiveGlowDot(ctx, 0, 0, pPx * 1.9, p.glowRgb, 0.6);
          const pGrad = ctx.createRadialGradient(-pPx * 0.35, -pPx * 0.25, 4, 0, 0, pPx);
          pGrad.addColorStop(0, '#FFFFFF');
          pGrad.addColorStop(0.32, p.colorHex);
          pGrad.addColorStop(1, '#0F172A');
          ctx.fillStyle = pGrad;
          ctx.beginPath();
          ctx.arc(0, 0, pPx, 0, Math.PI * 2);
          ctx.fill();

          // Jupiter cloud bands + Great Red Spot
          if (p.id === 'jupiter') {
            ctx.fillStyle = 'rgba(180, 83, 9, 0.45)';
            ctx.fillRect(-pPx * 0.82, -pPx * 0.3, pPx * 1.64, pPx * 0.16);
            ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
            ctx.beginPath();
            ctx.ellipse(Math.sin(t * 0.9) * pPx * 0.45, pPx * 0.24, 9, 5, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

          // Moons orbiting at true relative periods
          if (p.majorMoons.length === 0) {
            ctx.fillStyle = '#94A3B8';
            ctx.font = '600 11px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`${p.name.toUpperCase()} HAS ZERO NATURAL MOONS`, cx, cy + pPx + 42);
          } else {
            p.majorMoons.forEach((m, idx) => {
              const rPx = pPx + 34 + idx * 32;
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
              ctx.beginPath();
              ctx.ellipse(cx, cy, rPx, rPx * 0.44, 0, 0, Math.PI * 2);
              ctx.stroke();

              const ang = (days / Math.max(0.25, m.periodDays)) * 0.55 + idx * 1.4;
              const mx = cx + Math.cos(ang) * rPx;
              const my = cy + Math.sin(ang) * (rPx * 0.44);
              const mRad = Math.max(3.5, Math.min(7.5, Math.log10(Math.max(10, m.radiusKm)) * 1.8));
              drawAdditiveGlowDot(ctx, mx, my, mRad * 2.2, '0, 229, 255', 0.45);
              ctx.fillStyle = m.colorHex;
              ctx.beginPath();
              ctx.arc(mx, my, mRad, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = '#E2E8F0';
              ctx.font = '600 9px monospace';
              ctx.textAlign = 'left';
              ctx.fillText(`${m.name} (${m.periodDays}d)`, mx + 9, my + 3);
            });
          }
        } else {
          // === HELIOCENTRIC SOLAR SYSTEM ORRERY (ALL / INNER) ===
          // 1. Goldilocks Habitable Zone Ring (0.95 - 1.67 AU)
          const hzIn = mapAuToPx(0.95, st.viewScope, maxOrbitR);
          const hzOut = mapAuToPx(1.67, st.viewScope, maxOrbitR);
          ctx.strokeStyle = 'rgba(0, 255, 102, 0.14)';
          ctx.lineWidth = Math.max(6, hzOut - hzIn);
          ctx.beginPath();
          ctx.arc(cx, cy, (hzIn + hzOut) * 0.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = 1;

          // 2. Asteroid Belt & Kuiper Belt
          if (st.showBelts) {
            asteroidRocks.forEach((rock) => {
              const rr = mapAuToPx(rock.au, st.viewScope, maxOrbitR);
              if (rr > maxOrbitR + 30) return;
              const a = rock.angOffset + days * rock.speed;
              ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
              ctx.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86, rock.size, rock.size);
            });
            if (st.viewScope === 'all') {
              kuiperRocks.forEach((rock) => {
                const rr = mapAuToPx(rock.au, st.viewScope, maxOrbitR);
                const a = rock.angOffset + days * rock.speed;
                ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
                ctx.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86, rock.size, rock.size);
              });
            }
          }

          // 3. Elliptical Orbits + Kepler 2nd Law Area Wedge for Selected Planet
          const selState = calculateSolarSystemBodyState(st.selectedId, days);
          const selAngle = selState.heliocentricAngleRad;

          if (st.showKeplerWedge) {
            const rSel = mapAuToPx(selState.distanceAu, st.viewScope, maxOrbitR);
            ctx.fillStyle = 'rgba(0, 229, 255, 0.16)';
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.ellipse(cx, cy, rSel, rSel * 0.86, 0, selAngle - 0.42, selAngle, false);
            ctx.closePath();
            ctx.fill();
          }

          // 4. Hohmann Transfer Bridge Ellipse (Earth 1 AU <-> Target Planet)
          if (st.showHohmann && st.selectedId !== 'earth') {
            const earthSt = calculateSolarSystemBodyState('earth', days);
            const rEarth = mapAuToPx(earthSt.distanceAu, st.viewScope, maxOrbitR);
            const rTarget = mapAuToPx(selState.distanceAu, st.viewScope, maxOrbitR);
            const hPts: { x: number; y: number }[] = [];
            const startAng = earthSt.heliocentricAngleRad;
            for (let i = 0; i <= 32; i++) {
              const u = i / 32;
              const ang = startAng + u * Math.PI;
              const rr = rEarth + (rTarget - rEarth) * (0.5 - 0.5 * Math.cos(u * Math.PI));
              hPts.push({ x: cx + Math.cos(ang) * rr, y: cy + Math.sin(ang) * rr * 0.86 });
            }
            drawPhosphorCurve(ctx, hPts, '#FBBF24', 1.8, 0.85);
          }

          // 5. Render Sun Corona Centerpiece
          drawAdditiveGlowDot(ctx, cx, cy, st.viewScope === 'inner' ? 32 : 24, '251, 191, 36', 0.98);
          for (let ray = 0; ray < 8; ray++) {
            const ra = (ray / 8) * Math.PI * 2 + t * 0.4;
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ra) * 9, cy + Math.sin(ra) * 9);
            ctx.lineTo(cx + Math.cos(ra) * (15 + Math.sin(t * 3 + ray) * 3), cy + Math.sin(ra) * (15 + Math.sin(t * 3 + ray) * 3));
            ctx.stroke();
          }
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(cx, cy, st.viewScope === 'inner' ? 11 : 8, 0, Math.PI * 2);
          ctx.fill();

          // 6. Render Eccentric Periodic Comet + Away-From-Sun Solar Wind Ion Tail
          const cOrbPeriod = 1400;
          const cPhase = ((days / cOrbPeriod) * Math.PI * 2) % (Math.PI * 2);
          const cometAu = (1.9 * (1 - 0.65 * 0.65)) / (1 + 0.65 * Math.cos(cPhase));
          const cR = mapAuToPx(cometAu, st.viewScope, maxOrbitR);
          if (cR < maxOrbitR + 28) {
            const cometX = cx + Math.cos(cPhase + 0.8) * cR;
            const cometY = cy + Math.sin(cPhase + 0.8) * cR * 0.86;
            const tailAng = Math.atan2(cometY - cy, cometX - cx);
            const tailLen = Math.max(12, 42 / Math.max(0.4, cometAu));
            const tailGrad = ctx.createLinearGradient(
              cometX,
              cometY,
              cometX + Math.cos(tailAng) * tailLen,
              cometY + Math.sin(tailAng) * tailLen
            );
            tailGrad.addColorStop(0, 'rgba(56, 189, 248, 0.92)');
            tailGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.strokeStyle = tailGrad;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(cometX, cometY);
            ctx.lineTo(cometX + Math.cos(tailAng) * tailLen, cometY + Math.sin(tailAng) * tailLen);
            ctx.stroke();
            ctx.lineWidth = 1;
            drawAdditiveGlowDot(ctx, cometX, cometY, 6, '186, 230, 253', 0.9);
          }

          // 7. Render Planets with True Eccentric Loops, Orbital Wakes & Non-Overlapping Smart Labels
          const placedRects: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
          const placeCleanTag = (
            anchorX: number,
            anchorY: number,
            rawOffsetX: number,
            text: string,
            color: string,
            preferRight: boolean,
            borderColor?: string
          ) => {
            ctx.font = '600 9.5px monospace';
            const pillW = Math.ceil(ctx.measureText(text).width + 12);
            const pillH = 16;
            const candidates = [0, -18, 18, -36, 36, -54, 54];
            let chosenX = anchorX + rawOffsetX;
            let chosenY = anchorY;
            let align: CanvasTextAlign = preferRight ? 'left' : 'right';

            for (const dy of candidates) {
              const tryY = Math.max(36, Math.min(h - 62, anchorY + dy));
              const tryX = anchorX + rawOffsetX;
              const rx1 = align === 'left' ? tryX : tryX - pillW;
              const rx2 = rx1 + pillW;
              const ry1 = tryY - pillH * 0.5;
              const ry2 = tryY + pillH * 0.5;
              const collides = placedRects.some(
                (r) => !(rx2 + 4 < r.x1 || rx1 - 4 > r.x2 || ry2 + 2 < r.y1 || ry1 - 2 > r.y2)
              );
              if (!collides) {
                chosenX = tryX;
                chosenY = tryY;
                break;
              }
            }

            const fx1 = align === 'left' ? chosenX : chosenX - pillW;
            placedRects.push({ x1: fx1, y1: chosenY - pillH * 0.5, x2: fx1 + pillW, y2: chosenY + pillH * 0.5 });

            if (Math.hypot(chosenX - anchorX, chosenY - anchorY) > 10) {
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
              ctx.lineWidth = 0.85;
              ctx.beginPath();
              ctx.moveTo(anchorX, anchorY);
              ctx.lineTo(chosenX, chosenY);
              ctx.stroke();
            }
            drawCanvasTag(ctx, chosenX, chosenY, text, color, align, borderColor);
          };

          const visibleBodies = SOLAR_SYSTEM_BODIES.filter(
            (b) => !(st.viewScope === 'inner' && b.semiMajorAu > 2.2)
          );
          visibleBodies.forEach((b, bIdx) => {
            const bState = calculateSolarSystemBodyState(b.id, days);
            const isSel = b.id === st.selectedId;
            const isHovered = b.id === hoveredIdRef.current;

            // Draw elliptical path scaled consistently
            ctx.strokeStyle = isSel ? b.colorHex : isHovered ? 'rgba(226, 232, 240, 0.5)' : 'rgba(148, 163, 184, 0.24)';
            ctx.lineWidth = isSel ? 1.65 : isHovered ? 1.25 : 0.9;
            ctx.beginPath();
            for (let k = 0; k <= 56; k++) {
              const nu = (k / 56) * Math.PI * 2;
              const rAu = (b.semiMajorAu * (1 - b.eccentricity * b.eccentricity)) / (1 + b.eccentricity * Math.cos(nu));
              const rPx = mapAuToPx(rAu, st.viewScope, maxOrbitR);
              const ang = nu + ((b.j2000MeanLongDeg * Math.PI) / 180) * 0.25;
              const px = cx + Math.cos(ang) * rPx;
              const py = cy + Math.sin(ang) * rPx * 0.86;
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();

            // Fading orbital wake arc behind planet direction
            const rPx = mapAuToPx(bState.distanceAu, st.viewScope, maxOrbitR);
            const ang = bState.heliocentricAngleRad;
            const wakeDir = st.reverseDir ? 1 : -1;
            const wakePts: { x: number; y: number }[] = [];
            for (let wStep = 8; wStep >= 0; wStep--) {
              const wa = ang + wakeDir * (wStep * 0.055);
              wakePts.push({
                x: cx + Math.cos(wa) * rPx,
                y: cy + Math.sin(wa) * rPx * 0.86,
              });
            }
            drawPhosphorCurve(ctx, wakePts, b.colorHex, isSel ? 2.1 : 1.3, isSel ? 0.85 : 0.45);

            // Planet Current Screen Position
            const px = cx + Math.cos(ang) * rPx;
            const py = cy + Math.sin(ang) * rPx * 0.86;
            const pDotR = b.id === 'jupiter' || b.id === 'saturn' ? 7.5 : b.id === 'earth' || b.id === 'venus' ? 5.2 : 4.2;

            hitNodesRef.current.push({ id: b.id, x: px, y: py, r: Math.max(15, pDotR + 9) });

            if (isSel) {
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(px, py, pDotR + 5, 0, Math.PI * 2);
              ctx.stroke();
            } else if (isHovered) {
              const br = pDotR + 7;
              ctx.strokeStyle = '#00E5FF';
              ctx.lineWidth = 1.3;
              ctx.beginPath();
              ctx.moveTo(px - br, py - br + 4);
              ctx.lineTo(px - br, py - br);
              ctx.lineTo(px - br + 4, py - br);
              ctx.moveTo(px + br - 4, py - br);
              ctx.lineTo(px + br, py - br);
              ctx.lineTo(px + br, py - br + 4);
              ctx.moveTo(px - br, py + br - 4);
              ctx.lineTo(px - br, py + br);
              ctx.lineTo(px - br + 4, py + br);
              ctx.moveTo(px + br - 4, py + br);
              ctx.lineTo(px + br, py + br);
              ctx.lineTo(px + br, py + br - 4);
              ctx.stroke();
            }

            if (b.hasRings) {
              ctx.strokeStyle = b.colorHex;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.ellipse(px, py, pDotR * 1.9, pDotR * 0.6, -0.3, 0, Math.PI * 2);
              ctx.stroke();
            }
            drawAdditiveGlowDot(ctx, px, py, pDotR * (isSel || isHovered ? 3.2 : 2.1), b.glowRgb, isSel ? 0.95 : 0.72);
            ctx.fillStyle = b.colorHex;
            ctx.beginPath();
            ctx.arc(px, py, pDotR, 0, Math.PI * 2);
            ctx.fill();

            if (isSel) {
              const vx = -Math.sin(ang) * 24;
              const vy = Math.cos(ang) * 24 * 0.86;
              ctx.strokeStyle = '#00FF66';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px + vx, py + vy);
              ctx.stroke();
            }

            const onRightHalf = Math.cos(ang) >= 0;
            const staggerY = st.viewScope === 'all' && bIdx < 4 ? (bIdx % 2 === 0 ? -12 : 13) : 0;
            placeCleanTag(
              px,
              py + staggerY,
              onRightHalf ? pDotR + 9 : -(pDotR + 9),
              isHovered ? `${b.name.toUpperCase()} (${bState.instantSpeedKmS.toFixed(1)} km/s)` : b.name.replace(' (Kuiper)', '').toUpperCase(),
              isSel ? '#FFFFFF' : isHovered ? '#00E5FF' : '#CBD5E1',
              onRightHalf,
              isSel ? b.colorHex : isHovered ? '#00E5FF' : undefined
            );
          });

          // 8. 2026 NASA/ESA Spacecraft Fleet Beacons (decluttered per zoom scope)
          if (st.showProbes) {
            SOLAR_SYSTEM_PROBES.forEach((probe, pIdx) => {
              if (st.viewScope === 'inner' && probe.zone === 'interstellar') return;
              if (st.viewScope === 'all' && probe.zone === 'inner' && probe.id !== 'parker') return;

              const pR =
                probe.zone === 'interstellar'
                  ? maxOrbitR + 20
                  : mapAuToPx(probe.distanceAu, st.viewScope, maxOrbitR);
              const pAng = ((probe.angleDeg * Math.PI) / 180) + (probe.id === 'parker' ? t * 1.4 : 0);
              const sx = cx + Math.cos(pAng) * pR;
              const sy = cy + Math.sin(pAng) * pR * 0.86;
              drawAdditiveGlowDot(ctx, sx, sy, 8, '0, 255, 102', 0.9);
              ctx.fillStyle = '#00FF66';
              ctx.fillRect(sx - 2, sy - 2, 4, 4);
              const showLabel =
                st.viewScope === 'inner' || probe.id === 'voyager-1' || probe.id === 'voyager-2';
              if (showLabel) {
                const onRight = Math.cos(pAng) >= 0;
                const dy = (pIdx % 2 === 0 ? -1 : 1) * 12;
                placeCleanTag(
                  sx,
                  sy + dy,
                  onRight ? 8 : -8,
                  `${probe.name.split(' ')[0]} (${probe.distanceAu} AU)`,
                  '#00FF66',
                  onRight,
                  'rgba(0, 255, 102, 0.4)'
                );
              }
            });
          }
        }

        // Bottom Live Kepler Telemetry Bar inside Canvas
        const stripTop = h - 46;
        const activeState = calculateSolarSystemBodyState(st.selectedId, days);
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(14, stripTop, w - 28, 32);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(14, stripTop, w - 28, 32);
        ctx.fillStyle = '#00E5FF';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `${activeState.body.name.toUpperCase()} · r=${activeState.distanceAu.toFixed(3)} AU (${Math.round(activeState.distanceMillionKm).toLocaleString()}M km) · v=${activeState.instantSpeedKmS.toFixed(2)} km/s · T=${activeState.body.orbitalPeriodYears}y · e=${activeState.body.eccentricity.toFixed(3)}`,
          22,
          stripTop + 20
        );

        // Top Left Badge (inset cleanly inside corner fiducial bracket)
        drawCanvasTag(
          ctx,
          18,
          22,
          `NASA JPL ORRERY // DAY +${Math.round(days)} · CLICK PLANET TO INSPECT`,
          '#FFE600',
          'left',
          'rgba(255, 230, 0, 0.4)'
        );
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, []);

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let best: ScreenHitNode | null = null;
    let bestDist = Infinity;
    for (const node of hitNodesRef.current) {
      const d = Math.hypot(x - node.x, y - node.y);
      if (d <= node.r && d < bestDist) {
        best = node;
        bestDist = d;
      }
    }
    hoveredIdRef.current = best ? best.id : null;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let best: ScreenHitNode | null = null;
    let bestDist = Infinity;
    for (const node of hitNodesRef.current) {
      const d = Math.hypot(x - node.x, y - node.y);
      if (d <= node.r && d < bestDist) {
        best = node;
        bestDist = d;
      }
    }
    if (best) {
      setSelectedId(best.id);
    }
  };

  return (
    <div className="space-y-5">
      <Eli5Card
        betContextId="solar-system"
        title="ELI5: The Solar System — Cosmic Racetrack, Goldilocks Zone & 2026 Deep-Space Fleet"
        analogy="Think of gravity as a glowing whirlpool around the Sun: planets close to the center (Mercury at 47.4 km/s) have to whip fastest around the drain so they don’t fall in, while distant ice worlds (Neptune at 5.4 km/s) take 164 Earth years for just one lap! Earth sits right inside the green Goldilocks Zone where oceans stay liquid."
        keyPoints={[
          'Kepler’s 2nd Law sweeps equal wedge areas in equal times — watch Mercury accelerate at Perihelion and slow down at Aphelion!',
          'Comets always point their glowing ion tails AWAY from the Sun (pushed by solar wind), even while flying outward!',
          'Live 2026 NASA/ESA Status: Voyager 1 crossed 1 Full Light-Day away (173.45 AU) on Nov 18, 2026; Nancy Grace Roman launched Aug 2026 & released Dec 2026 First Light!',
        ]}
        whatToTry="Click any planet directly inside the canvas, toggle View Mode (All / Inner / Planet Moons Zoom), speed up Time Warp to 180 d/s, and inspect Hohmann transfer Δv!"
        citationLabel="NASA JPL Planetary Fact Sheet (Metric), NASA Eyes on the Solar System & 2026 Mission Ephemerides"
      />

      {/* Top Planet Selector & View Mode Control Strip */}
      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-semibold text-white flex items-center gap-1.5">
              <Orbit className="w-4 h-4 text-cern-cyan" />
              <span>Solar System Orrery &amp; NASA Planetary Fact Sheets (Sun → Kuiper Belt + 2026 Probes)</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
            {[
              { id: 'all' as const, label: 'Full Solar System (→ 40 AU)' },
              { id: 'inner' as const, label: 'Inner Rocky & Belt (→ 3 AU)' },
              { id: 'moons' as const, label: `${bodyState.body.name} & Moons Zoom` },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setViewScope(v.id)}
                className={`px-2.5 py-1.5 border border-black cursor-pointer ${
                  viewScope === v.id
                    ? 'bg-cern-cyan text-black font-bold'
                    : 'bg-canvas-sub text-text-secondary hover:text-white'
                }`}
              >
                {v.label}
              </button>
            ))}
            <FidelityBadge type="ANALYTIC" />
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-1.5 font-mono text-[11px]">
          {SOLAR_SYSTEM_BODIES.map((b) => {
            const active = b.id === selectedId;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedId(b.id)}
                className={`p-2 border-2 border-black text-left cursor-pointer transition-colors ${
                  active
                    ? 'bg-cern-cyan text-black font-bold shadow-[2px_2px_0px_#000]'
                    : 'bg-canvas-sub text-text-secondary hover:text-white hover:bg-canvas-raised'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate">{b.name.replace(' (Kuiper)', '')}</span>
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-black"
                    style={{ backgroundColor: b.colorHex }}
                  />
                </div>
                <span className="text-[9px] opacity-85 block mt-0.5 tabular-nums whitespace-nowrap">
                  {b.semiMajorAu} AU · {b.meanOrbitalSpeedKmS} km/s
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Orrery + NASA Planetary Fact Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Fact Sheet, Moons, Time-Warp & Curve (5 cols) */}
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          {/* Selected Body Narrative + Quick Fact Strip */}
          <div className="p-3 bg-canvas-sub border border-black space-y-2">
            <div className="flex items-center justify-between gap-2 font-mono text-xs">
              <span className="text-white font-bold text-sm">{bodyState.body.name}</span>
              <span className="px-2 py-0.5 bg-black border border-cern-cyan/40 text-cern-cyan text-[10px]">
                {bodyState.body.classification}
              </span>
            </div>
            <p className="text-xs text-text-secondary font-sans leading-relaxed">
              {bodyState.body.eli5Summary}
            </p>
            <p className="text-[11px] font-mono text-emerald-400">
              {bodyState.body.nasaFact}
            </p>
          </div>

          {/* Time-Warp Controls + Layer Toggles */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono text-text-muted">
              <span>Simulation Time Warp ({reverseDir ? 'REVERSE' : 'FORWARD'} · Day +{daysDisplay})</span>
              <button
                type="button"
                onClick={() => {
                  simDaysRef.current = 0;
                  setDaysDisplay(0);
                }}
                className="text-cern-cyan hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset Epoch
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1 text-[10px] font-mono">
              {[1, 15, 30, 90, 180].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setTimeRateDaysPerSec(rate)}
                  className={`py-1.5 border border-black cursor-pointer ${
                    timeRateDaysPerSec === rate ? 'bg-[#FFE600] text-black font-bold' : 'bg-canvas-sub text-white'
                  }`}
                >
                  {rate}d/s
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[10px] font-mono pt-1">
              <button
                type="button"
                onClick={() => setShowBelts((v) => !v)}
                className={`py-1.5 px-1 border border-black cursor-pointer ${
                  showBelts ? 'bg-emerald-400 text-black font-bold' : 'bg-canvas-sub text-text-muted'
                }`}
              >
                Belts: {showBelts ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => setShowProbes((v) => !v)}
                className={`py-1.5 px-1 border border-black cursor-pointer ${
                  showProbes ? 'bg-emerald-400 text-black font-bold' : 'bg-canvas-sub text-text-muted'
                }`}
              >
                2026 Probes
              </button>
              <button
                type="button"
                onClick={() => setShowKeplerWedge((v) => !v)}
                className={`py-1.5 px-1 border border-black cursor-pointer ${
                  showKeplerWedge ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-text-muted'
                }`}
              >
                Kepler Area
              </button>
              <button
                type="button"
                onClick={() => setShowHohmann((v) => !v)}
                className={`py-1.5 px-1 border border-black cursor-pointer ${
                  showHohmann ? 'bg-amber-300 text-black font-bold' : 'bg-canvas-sub text-text-muted'
                }`}
              >
                Hohmann Δv
              </button>
            </div>
          </div>

          {/* NASA Planetary Fact Sheet Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono tabular-nums">
            <div className="p-2 bg-canvas-sub border border-black">
              <span className="text-text-muted block text-[9.5px]">Surface Gravity</span>
              <span className="text-white font-semibold">{bodyState.body.gravityMS2} m/s²</span>
            </div>
            <div className="p-2 bg-canvas-sub border border-black">
              <span className="text-text-muted block text-[9.5px]">Escape Velocity</span>
              <span className="text-cern-cyan font-semibold">{bodyState.body.escapeSpeedKmS} km/s</span>
            </div>
            <div className="p-2 bg-canvas-sub border border-black">
              <span className="text-text-muted block text-[9.5px]">Mean Temp</span>
              <span className="text-amber-300 font-semibold">{bodyState.body.meanTempC} °C</span>
            </div>
            <div className="p-2 bg-canvas-sub border border-black">
              <span className="text-text-muted block text-[9.5px]">Radius / Mass</span>
              <span className="text-white font-semibold">{Math.round(bodyState.body.radiusKm).toLocaleString()} km</span>
            </div>
            <div className="p-2 bg-canvas-sub border border-black">
              <span className="text-text-muted block text-[9.5px]">Length of Day</span>
              <span className="text-white font-semibold">{Math.abs(bodyState.body.dayHours).toFixed(1)} h {bodyState.body.dayHours < 0 ? '(Retro)' : ''}</span>
            </div>
            <div className="p-2 bg-canvas-sub border border-black">
              <span className="text-text-muted block text-[9.5px]">Confirmed Moons</span>
              <span className="text-emerald-400 font-semibold">{bodyState.body.moonsCount}</span>
            </div>
          </div>

          {/* Vis-Viva Speed vs AU Calibrated Chart */}
          <TelemetryChart
            title="Kepler Orbital Velocity v = √(μ/r) Across Solar System"
            legend={`${bodyState.instantSpeedKmS.toFixed(1)} km/s`}
            points={keplerChartPoints}
            xRange={[0.38, 40]}
            yRange={[0, 52]}
            logX
            xTicks={[
              { value: 0.4, label: '0.4' },
              { value: 1, label: '1 AU' },
              { value: 5.2, label: '5.2' },
              { value: 19.2, label: '19' },
              { value: 40, label: '40' },
            ]}
            yTicks={[
              { value: 0, label: '0' },
              { value: 15, label: '15' },
              { value: 30, label: '30' },
              { value: 50, label: '50' },
            ]}
            xUnit="Distance (log AU)"
            yUnit="km/s"
            markers={[
              { x: 1, y: 29.78, label: 'Earth', color: '#38BDF8' },
              { x: 5.2, y: 13.07, label: 'Jup', color: '#F59E0B' },
            ]}
            cursor={{
              x: bodyState.distanceAu,
              y: bodyState.instantSpeedKmS,
              label: `${bodyState.body.name.replace(' (Kuiper)', '')} ${bodyState.instantSpeedKmS.toFixed(1)}`,
            }}
            heightClass="h-40"
          />

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula
              tex="v^2 = GM_\odot\!\left(\frac{2}{r} - \frac{1}{a}\right), \qquad T^2 = \frac{4\pi^2}{GM_\odot}a^3"
              displayMode
            />
          </div>

          {/* Planetary Surface Gravity Comparison Bar Chart (eliminates dead vertical gap) */}
          <div className="p-3 bg-canvas-sub border border-black space-y-2">
            <div className="flex items-center justify-between font-mono text-[10px] text-text-muted">
              <span>PLANETARY SURFACE GRAVITY SCALE (m/s²)</span>
              <span className="text-cern-cyan font-bold tabular-nums">
                {bodyState.body.name}: {bodyState.body.gravityMS2} m/s² ({(bodyState.body.gravityMS2 / 9.81).toFixed(2)} g₀)
              </span>
            </div>
            <div className="space-y-1.5 font-mono text-[10px]">
              {SOLAR_SYSTEM_BODIES.map((pl) => {
                const active = pl.id === selectedId;
                const wPct = Math.max(6, Math.min(100, (pl.gravityMS2 / 24.79) * 100));
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => setSelectedId(pl.id)}
                    className="w-full flex items-center gap-2 text-left cursor-pointer group"
                  >
                    <span className={`w-16 truncate ${active ? 'text-white font-bold' : 'text-text-muted group-hover:text-white'}`}>
                      {pl.name.replace(' (Kuiper)', '')}
                    </span>
                    <div className="flex-1 h-2 bg-black border border-black overflow-hidden">
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${wPct}%`,
                          backgroundColor: active ? '#00E5FF' : pl.colorHex,
                          opacity: active ? 1 : 0.72,
                        }}
                      />
                    </div>
                    <span className={`w-14 text-right tabular-nums ${active ? 'text-cern-cyan font-bold' : 'text-text-secondary'}`}>
                      {pl.gravityMS2}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 60FPS Orrery Canvas + Major Moons + 2026 NASA/ESA Fleet (7 cols) */}
        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-black text-xs font-mono">
            <span className="text-white font-semibold flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-cern-cyan" />
              <span>Heliocentric Orrery &amp; Kepler Solver — {bodyState.body.name}</span>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setReverseDir((r) => !r)}
                className={`px-2 py-1 border border-black cursor-pointer ${
                  reverseDir ? 'bg-amber-300 text-black font-bold' : 'bg-canvas-sub text-white'
                }`}
              >
                {reverseDir ? '⏪ Rewind' : '⏩ Forward'}
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-white border border-black cursor-pointer inline-flex items-center gap-1"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
            </div>
          </div>

          <div className="border-2 border-black bg-[#02050B] overflow-hidden">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              onMouseMove={handleCanvasMove}
              onMouseLeave={() => {
                hoveredIdRef.current = null;
              }}
              className="w-full h-[420px] block cursor-crosshair"
              title="Hover or click any planet node on the canvas to inspect its NASA Fact Sheet & Moons!"
            />
          </div>

          {/* 4 Live Dynamic Orbital Telemetry Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
            <div className="p-2.5 bg-canvas-sub border border-black">
              <span className="text-text-muted block text-[10px]">Instant Radius r(t)</span>
              <span className="text-cern-cyan font-semibold">{bodyState.distanceAu.toFixed(3)} AU</span>
            </div>
            <div className="p-2.5 bg-canvas-sub border border-black">
              <span className="text-text-muted block text-[10px]">Vis-Viva Speed v(t)</span>
              <span className="text-white font-semibold">{bodyState.instantSpeedKmS.toFixed(2)} km/s</span>
            </div>
            <div className="p-2.5 bg-canvas-sub border border-black">
              <span className="text-text-muted block text-[10px]">Sunlight 1-Way Delay</span>
              <span className="text-amber-300 font-semibold">{bodyState.sunLightMinutes.toFixed(1)} min</span>
            </div>
            <div className="p-2.5 bg-canvas-sub border border-black">
              <span className="text-text-muted block text-[10px]">Hohmann from Earth</span>
              <span className="text-emerald-400 font-semibold">
                {selectedId === 'earth'
                  ? 'Home (0 km/s)'
                  : `${bodyState.hohmannDeltaVFromEarthKmS.toFixed(1)} km/s (${Math.round(bodyState.hohmannTransferDays)}d)`}
              </span>
            </div>
          </div>

          {/* Major Moons Shelf (Galilean / Saturn / Mars / Pluto) */}
          {bodyState.body.majorMoons.length > 0 && (
            <div className="p-3 bg-canvas-sub border border-black space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-white font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>{bodyState.body.name} Major Moons System (NASA Satellite Fact Sheet)</span>
                </span>
                <button
                  type="button"
                  onClick={() => setViewScope('moons')}
                  className="text-cern-cyan hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <Eye className="w-3 h-3" /> Zoom into Moons
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
                {bodyState.body.majorMoons.map((m) => (
                  <div key={m.name} className="p-2 bg-[#040812] border border-black space-y-0.5">
                    <div className="flex items-center justify-between text-white font-bold">
                      <span>{m.name}</span>
                      <span className="text-cern-cyan">{m.periodDays}d orbit · {m.tempC}°C</span>
                    </div>
                    <p className="text-[10px] text-text-secondary font-sans">{m.fact}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active 2026 NASA / ESA Deep-Space Fleet Matrix */}
          <div className="p-3 bg-canvas-sub border border-black space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-white font-semibold flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-emerald-400" />
                <span>Active 2026 NASA / ESA Deep-Space Fleet Ephemeris</span>
              </span>
              <Link href="/simulations?module=rocket-aero&sub=slingshot" className="text-amber-300 hover:underline">
                Try Gravity Assist Lab →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10px] font-mono">
              {SOLAR_SYSTEM_PROBES.map((pr) => (
                <div key={pr.id} className="p-2 bg-[#040812] border border-black space-y-0.5">
                  <div className="flex items-center justify-between text-emerald-400 font-bold">
                    <span className="truncate">{pr.name}</span>
                    <span className="text-white shrink-0 ml-1">{pr.distanceAu} AU · {pr.lightTimeLabel}</span>
                  </div>
                  <p className="text-text-secondary font-sans">{pr.milestone2026}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black text-[11px] font-mono text-text-muted">
            <Link href="/learn?tab=glossary&term=solar-system-kepler" className="text-cern-cyan hover:underline flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> Open Kepler &amp; Solar System Glossary
            </Link>
            <span>Newton-Raphson Kepler Solver + NASA JPL Metrics in @cern-x/sim-core</span>
          </div>
        </div>
      </div>
    </div>
  );
};
