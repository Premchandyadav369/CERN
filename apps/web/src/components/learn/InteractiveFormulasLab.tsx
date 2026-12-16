'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  PROTON_MASS_GEV,
  LHC_BENDING_RADIUS_M,
  ROCKET_ENGINES,
  ORBIT_TARGETS,
  calculateFromTotalEnergy,
  calculateRequiredDipoleField,
  calculateInstantaneousLuminosity,
  calculateGravitationalLensing,
  calculateBlackHolePhysics,
  calculateRocketMissionPayload,
  calculateAeroAndJet,
  calculateGravityAssistPhysics,
  calculateTidalDisruptionPhysics,
  calculateExoplanetTransitPhysics,
  calculateSpaceWeatherPhysics,
  calculatePropulsiveLandingPhysics,
  calculateDoubleSlitInterference,
  calculateNuclearReactorFusion,
  calculatePorkchopMission,
  asimovSignificance,
} from '@cern-x/sim-core';
import {
  drawAdditiveGlowDot,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import { useGlobalStore } from '@/lib/store';
import { MathFormula } from '@/components/ui/MathFormula';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { ArrowRight, Lightbulb, Play } from 'lucide-react';

type FormulaCategory = 'All' | 'Relativity & Magnets' | 'Colliders & Stats' | 'Quantum & Neutrinos' | 'Rockets & Space';

type SimKind =
  | 'relativity'
  | 'rigidity'
  | 'luminosity'
  | 'invariant-mass'
  | 'discovery'
  | 'neutrinos'
  | 'gr-lensing'
  | 'bh-dilation'
  | 'rocket'
  | 'mach'
  | 'oberth-slingshot'
  | 'tidal-spaghettification'
  | 'exoplanet-transit'
  | 'space-weather-cme'
  | 'kepler-vis-viva'
  | 'propulsive-landing'
  | 'double-slit'
  | 'iter-fusion'
  | 'mars-porkchop';

interface SimCanvasProps {
  kind: SimKind;
  paramA: number;
  paramB?: number;
  reduceMotion: boolean;
}

const FormulaSimCanvas: React.FC<SimCanvasProps> = ({ kind, paramA, paramB = 0, reduceMotion }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      visible = v;
    });

    let raf = 0;
    const render = () => {
      if (!reduceMotion && visible) {
        phaseRef.current += 0.032;
      }
      const vp = setupHiDpiCanvas(canvas, 460, 152);
      if (vp && visible) {
        const { ctx, width: w, height: h } = vp;
        const t = phaseRef.current;
        drawCernGridBackdrop(ctx, w, h, { gridStep: 22, showScanlines: true, showCrosshair: false });

        if (kind === 'relativity') {
          // Top lane: Photon @ c; Bottom lane: Proton @ beta*c with Lorentz contraction
          const beta = paramA; // ~0.99..0.9999999
          const gamma = Math.max(1, paramB);
          const photonX = 24 + ((t * 140) % (w - 48));
          const protonX = 24 + (((t * 140 * beta) % (w - 48)));
          const squeezeW = Math.max(3, 24 / Math.min(8, Math.log10(gamma) + 1));

          ctx.strokeStyle = 'rgba(255, 230, 0, 0.35)';
          ctx.beginPath();
          ctx.moveTo(24, h * 0.32);
          ctx.lineTo(w - 24, h * 0.32);
          ctx.stroke();
          drawAdditiveGlowDot(ctx, photonX, h * 0.32, 10, '255, 230, 0', 0.95);

          ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
          ctx.beginPath();
          ctx.moveTo(24, h * 0.68);
          ctx.lineTo(w - 24, h * 0.68);
          ctx.stroke();
          ctx.fillStyle = '#00E5FF';
          ctx.fillRect(protonX - squeezeW / 2, h * 0.68 - 9, squeezeW, 18);
          drawAdditiveGlowDot(ctx, protonX, h * 0.68, 12, '0, 229, 255', 0.7);

          ctx.fillStyle = '#94A3B8';
          ctx.font = '600 9.5px monospace';
          ctx.fillText('PHOTON (100% c)', 14, h * 0.2);
          ctx.fillText(`PROTON (${(beta * 100).toFixed(4)}% c · γ=${gamma.toFixed(0)}× pancake)`, 14, h * 0.56);
        } else if (kind === 'rigidity') {
          // Charged beam entering dipole field zone and bending proportional to B = paramA
          const fieldT = Math.max(0.2, paramA);
          const bendStrength = Math.min(1.0, fieldT / 11);
          const cy = h * 0.68;
          ctx.fillStyle = 'rgba(0, 229, 255, 0.1)';
          ctx.fillRect(w * 0.25, 16, w * 0.52, h - 32);
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
          ctx.strokeRect(w * 0.25, 16, w * 0.52, h - 32);

          const pts = Array.from({ length: 28 }, (_, i) => {
            const u = i / 27;
            const x = 24 + u * (w - 48);
            const inMag = Math.max(0, u - 0.22);
            const drop = Math.pow(inMag, 1.8) * (40 + bendStrength * 110);
            return { x, y: Math.min(h - 14, cy - 28 + drop * -0.55 + Math.pow(inMag, 2) * bendStrength * 36) };
          });
          // Clean upward magnetic arc inside B-field
          const arcPts = Array.from({ length: 28 }, (_, i) => {
            const u = i / 27;
            const x = 24 + u * (w - 48);
            const inMag = Math.max(0, u - 0.22);
            const y = h * 0.72 - Math.pow(inMag, 1.85) * (24 + bendStrength * 85);
            return { x, y: Math.max(16, y) };
          });
          void pts;
          drawPhosphorCurve(ctx, arcPts, fieldT > 8.33 ? '#EF4444' : '#00E5FF', 2.2, 0.92);
          const idx = Math.floor(((t * 0.55) % 1) * arcPts.length);
          const nd = arcPts[Math.min(arcPts.length - 1, idx)];
          drawAdditiveGlowDot(ctx, nd.x, nd.y, 11, fieldT > 8.33 ? '239, 68, 68' : '0, 255, 102', 0.95);
          ctx.fillStyle = fieldT > 8.33 ? '#EF4444' : '#00E5FF';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`DIPOLE B = ${fieldT.toFixed(2)} T (${fieldT > 8.33 ? 'Nb3Sn > 8.33 T' : 'NbTi 1.9K Safe'})`, 14, 22);
        } else if (kind === 'luminosity') {
          // Squeeze at betaStar = paramA cm
          const squeeze = Math.max(5, Math.min(60, paramA));
          const waistPx = 4 + (squeeze / 60) * 26;
          const cx = w * 0.5;
          const cy = h * 0.5;
          for (const dir of [-1, 1] as const) {
            const pts = Array.from({ length: 26 }, (_, i) => {
              const x = 20 + (i / 25) * (w - 40);
              const dist = Math.abs(x - cx) / (w * 0.45);
              return { x, y: cy + dir * (waistPx * 0.5 + Math.pow(dist, 1.5) * 34) };
            });
            drawPhosphorCurve(ctx, pts, dir === -1 ? '#00E5FF' : '#FF0055', 1.8, 0.85);
          }
          const sparkIntensity = Math.min(1, 18 / squeeze);
          drawAdditiveGlowDot(ctx, cx, cy, 14 + sparkIntensity * 18 + Math.sin(t * 10) * 3, '255, 230, 0', 0.55 + sparkIntensity * 0.4);
          ctx.fillStyle = '#00FF66';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`IP SQUEEZE β* = ${squeeze} cm -> COLLISION RATE ×${(30 / squeeze).toFixed(1)}`, 14, 22);
        } else if (kind === 'invariant-mass') {
          // H -> gamma gamma opening angle theta = paramA deg
          const angRad = ((paramA / 2) * Math.PI) / 180;
          const vx = w * 0.36;
          const cy = h * 0.52;
          const beam = Array.from({ length: 10 }, (_, i) => ({ x: 18 + (i / 9) * (vx - 18), y: cy }));
          drawPhosphorCurve(ctx, beam, '#94A3B8', 2.0, 0.7);
          const len = 125;
          for (const sign of [-1, 1] as const) {
            const ray = [
              { x: vx, y: cy },
              { x: vx + Math.cos(angRad) * len, y: cy + sign * Math.sin(angRad) * len * 0.65 },
            ];
            drawPhosphorCurve(ctx, ray, '#FFE600', 2.2, 0.95);
            const prog = (t * 0.7) % 1;
            drawAdditiveGlowDot(
              ctx,
              ray[0].x + (ray[1].x - ray[0].x) * prog,
              ray[0].y + (ray[1].y - ray[0].y) * prog,
              9,
              '255, 230, 0',
              0.95
            );
          }
          drawAdditiveGlowDot(ctx, vx, cy, 12, '0, 229, 255', 0.9);
          ctx.fillStyle = '#FFE600';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`γ-γ OPENING θ = ${paramA}° · M = ${paramB.toFixed(1)} GeV`, 14, 22);
        } else if (kind === 'discovery') {
          // Live Gaussian signal bump over smooth background
          const sig = paramA;
          const zVal = paramB;
          const baseY = h - 22;
          const bumpPts = Array.from({ length: 48 }, (_, i) => {
            const u = i / 47;
            const x = 22 + u * (w - 44);
            const bg = Math.exp(-u * 1.4) * 32;
            const peak = Math.exp(-Math.pow((u - 0.56) / 0.08, 2)) * (sig / 120) * 82 * (0.96 + Math.sin(t * 4) * 0.04);
            return { x, y: baseY - bg - peak };
          });
          drawPhosphorCurve(ctx, bumpPts, zVal >= 5 ? '#00FF66' : '#00E5FF', 2.3, 0.95);
          ctx.fillStyle = zVal >= 5 ? '#00FF66' : '#FFE600';
          ctx.font = 'bold 9.5px monospace';
          ctx.fillText(`Z₀ = ${zVal.toFixed(2)}σ · ${zVal >= 5 ? '5σ DISCOVERY CONFIRMED!' : 'BELOW 5σ BAR'}`, 14, 22);
        } else if (kind === 'neutrinos') {
          // Traveling quantum wavepacket morphing between muon cyan and tau magenta over L = paramA km
          const Lkm = paramA;
          const oscProbPct = paramB;
          const wavePts = Array.from({ length: 56 }, (_, i) => {
            const u = i / 55;
            const x = 20 + u * (w - 40);
            const distKm = u * Lkm;
            const env = Math.sin((1.267 * 2.51e-3 * distKm) / 2.0);
            const y = h * 0.54 + Math.sin(u * 26 - t * 6) * (20 + Math.abs(env) * 18);
            return { x, y };
          });
          const tauDom = oscProbPct > 50;
          drawPhosphorCurve(ctx, wavePts, tauDom ? '#FF0055' : '#00E5FF', 2.2, 0.92);
          const px = 20 + ((t * 0.4) % 1) * (w - 40);
          drawAdditiveGlowDot(ctx, px, h * 0.54, 12, tauDom ? '255, 0, 85' : '0, 229, 255', 0.95);
          ctx.fillStyle = tauDom ? '#FF5588' : '#00E5FF';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`L = ${Lkm} km -> ν_τ = ${oscProbPct.toFixed(1)}% (${tauDom ? 'TAU DOMINANT' : 'MUON SURVIVAL'})`, 14, 22);
        } else if (kind === 'gr-lensing') {
          // Starlight beam curving past central mass; captures if impactRs <= 2.598
          const bRs = paramA;
          const cx = w * 0.52;
          const cy = h * 0.54;
          const rsPx = 15;
          const captures = bRs <= 2.598;
          drawAdditiveGlowDot(ctx, cx, cy, rsPx * 1.9, '251, 191, 36', 0.45);
          ctx.fillStyle = '#000';
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, cy, rsPx, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          const offset = bRs * 9.5;
          const rayPts = Array.from({ length: 34 }, (_, i) => {
            const u = i / 33;
            const x = 20 + u * (w - 40);
            const bend = captures ? 36 / Math.max(10, Math.abs(x - cx) + 12) : (26 / Math.max(2.2, bRs)) * Math.exp(-Math.pow((x - cx) / 70, 2));
            return { x, y: Math.min(cy + 2, cy - offset + bend * (captures && x > cx ? 1.4 : 1.0)) };
          });
          drawPhosphorCurve(ctx, rayPts, captures ? '#FF0055' : '#FFE600', 2.2, 0.95);
          const pIdx = Math.floor(((t * 0.5) % 1) * rayPts.length);
          const nd = rayPts[Math.min(rayPts.length - 1, pIdx)];
          drawAdditiveGlowDot(ctx, nd.x, nd.y, 10, captures ? '255, 0, 85' : '255, 230, 0', 0.95);
          ctx.fillStyle = captures ? '#EF4444' : '#FFE600';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`b = ${bRs.toFixed(1)} r_s · ${captures ? 'CAPTURED (< 2.6 r_s)' : '2× NEWTON GR BEND'}`, 14, 22);
        } else if (kind === 'bh-dilation') {
          // Orbiting spacecraft around horizon + live clock ticks
          const obsRs = paramA;
          const dilation = paramB;
          const cx = w * 0.34;
          const cy = h * 0.54;
          drawAdditiveGlowDot(ctx, cx, cy, 30, '251, 191, 36', 0.45);
          ctx.fillStyle = '#000';
          ctx.strokeStyle = '#FFE600';
          ctx.beginPath();
          ctx.arc(cx, cy, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          const orbR = Math.min(72, 22 + obsRs * 5.2);
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
          ctx.beginPath();
          ctx.arc(cx, cy, orbR, 0, Math.PI * 2);
          ctx.stroke();
          const pAng = t * 1.1 * Math.max(0.15, dilation);
          drawAdditiveGlowDot(ctx, cx + Math.cos(pAng) * orbR, cy + Math.sin(pAng) * orbR * 0.72, 9, '0, 255, 102', 0.95);

          // Horizon clock vs Earth clock on right
          const drawDial = (dx: number, dy: number, rate: number, col: string, lbl: string) => {
            ctx.strokeStyle = col;
            ctx.beginPath();
            ctx.arc(dx, dy, 16, 0, Math.PI * 2);
            ctx.stroke();
            const ang = t * 2.5 * rate - Math.PI / 2;
            ctx.beginPath();
            ctx.moveTo(dx, dy);
            ctx.lineTo(dx + Math.cos(ang) * 12, dy + Math.sin(ang) * 12);
            ctx.stroke();
            ctx.fillStyle = col;
            ctx.font = '600 9px monospace';
            ctx.fillText(lbl, dx - 18, dy + 28);
          };
          drawDial(w * 0.67, cy - 6, dilation, '#00E5FF', `${(dilation * 100).toFixed(0)}% RATE`);
          drawDial(w * 0.86, cy - 6, 1.0, '#FFE600', 'EARTH 100%');
        } else if (kind === 'rocket') {
          // Animated De Laval nozzle firing Mach shock diamonds proportional to Isp = paramA, dv = paramB
          const isp = paramA;
          const dvKmS = paramB;
          const cy = h * 0.54;
          const exitX = 110;
          ctx.fillStyle = '#334155';
          ctx.strokeStyle = '#38BDF8';
          ctx.beginPath();
          ctx.moveTo(42, cy - 16);
          ctx.lineTo(74, cy - 8);
          ctx.lineTo(exitX, cy - 22);
          ctx.lineTo(exitX, cy + 22);
          ctx.lineTo(74, cy + 8);
          ctx.lineTo(42, cy + 16);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          const plumeLen = Math.min(w - exitX - 24, 90 + (isp / 460) * 145);
          const col = isp >= 400 ? '0, 229, 255' : '251, 191, 36';
          for (let d = 1; d <= 5; d++) {
            const u = d / 5.5;
            const pulseX = exitX + ((u * plumeLen + t * 80) % plumeLen);
            drawAdditiveGlowDot(ctx, pulseX, cy, 14 * (1 - u * 0.45), col, 0.85);
          }
          ctx.fillStyle = dvKmS >= 9.3 ? '#00FF66' : '#FBBF24';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`Isp = ${Math.round(isp)} s -> Δv = ${dvKmS.toFixed(2)} km/s (${dvKmS >= 9.3 ? 'LEO ORBIT GO' : 'SUBORBITAL'})`, 14, 22);
        } else if (kind === 'mach') {
          // Supersonic nose + dynamic Mach shock cone sin(mu) = 1/M
          const machVal = paramA;
          const noseX = w * 0.34;
          const cy = h * 0.56;
          for (let s = -2; s <= 2; s++) {
            const sy = cy + s * 16;
            const px = 20 + ((t * (70 + machVal * 40) + Math.abs(s) * 40) % (w - 40));
            drawAdditiveGlowDot(ctx, px, sy, 5, '56, 189, 248', 0.65);
          }
          if (machVal > 1.0) {
            const mu = Math.asin(1 / machVal);
            const span = 180;
            const dy = Math.tan(mu) * span;
            drawPhosphorCurve(
              ctx,
              [
                { x: noseX + span, y: cy - dy },
                { x: noseX, y: cy },
                { x: noseX + span, y: cy + dy },
              ],
              '#FFE600',
              2.2,
              0.95
            );
          }
          ctx.fillStyle = '#E2E8F0';
          ctx.beginPath();
          ctx.moveTo(noseX, cy);
          ctx.lineTo(noseX + 44, cy - 8);
          ctx.lineTo(noseX + 44, cy + 8);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = machVal > 1 ? '#FFE600' : '#00E5FF';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(
            machVal > 1
              ? `SUPERSONIC MACH ${machVal.toFixed(2)} · SHOCK CONE μ = ${((Math.asin(1 / machVal) * 180) / Math.PI).toFixed(1)}°`
              : `SUBSONIC MACH ${machVal.toFixed(2)} · NO SONIC BOOM`,
            14,
            22
          );
        } else if (kind === 'oberth-slingshot') {
          const cx = w * 0.5;
          const cy = h * 0.55;
          const burn = paramA;
          const turnDeg = paramB;
          drawAdditiveGlowDot(ctx, cx, cy, 24, '245, 158, 11', 0.8);
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(cx, cy, 13, 0, Math.PI * 2);
          ctx.fill();
          const pts: { x: number; y: number }[] = [];
          const tRad = (turnDeg * Math.PI) / 180;
          for (let i = 0; i <= 28; i++) {
            const u = (i / 28) * 2 - 1;
            const ang = u * Math.max(0.5, tRad * 0.65);
            const r = 34 * (1 + 1.5 * u * u);
            pts.push({ x: cx + Math.cos(ang - Math.PI * 0.5) * r, y: cy + Math.sin(ang - Math.PI * 0.5) * r });
          }
          drawPhosphorCurve(ctx, pts, '#00E5FF', 2);
          const pIdx = Math.floor(((t * 0.45) % 1) * (pts.length - 1));
          const pos = pts[pIdx];
          if (burn > 0.1 && Math.abs(pIdx - 14) < 4) drawAdditiveGlowDot(ctx, pos.x, pos.y, 16, '56, 189, 248', 0.9);
          drawAdditiveGlowDot(ctx, pos.x, pos.y, 7, '0, 255, 102', 0.95);
          ctx.fillStyle = '#00FF66';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`SLINGSHOT TURN=${turnDeg.toFixed(1)}° · OBERTH BURN=+${burn.toFixed(1)} km/s`, 14, 22);
        } else if (kind === 'tidal-spaghettification') {
          const bhX = 68;
          const cy = h * 0.56;
          drawAdditiveGlowDot(ctx, bhX, cy, 28, '168, 85, 247', 0.75);
          ctx.fillStyle = '#000';
          ctx.strokeStyle = '#FF0055';
          ctx.beginPath();
          ctx.arc(bhX, cy, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          const distFrac = Math.min(1, Math.max(0.1, paramA / 3500));
          const objX = bhX + 36 + distFrac * (w - 135);
          const stretch = Math.min(4.2, Math.max(1.0, 1 + paramB * 0.4));
          ctx.save();
          ctx.translate(objX, cy);
          ctx.scale(stretch, 1 / Math.sqrt(stretch));
          drawAdditiveGlowDot(ctx, 0, 0, 14, '248, 113, 113', 0.95);
          ctx.restore();
          ctx.fillStyle = stretch > 2.4 ? '#EF4444' : '#00E5FF';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`TIDAL GRADIENT Δa ~ 2GMΔr/r³ · STRETCH ${stretch.toFixed(1)}×`, 14, 22);
        } else if (kind === 'exoplanet-transit') {
          const cx = w * 0.25;
          const cy = h * 0.55;
          drawAdditiveGlowDot(ctx, cx, cy, 34, '251, 191, 36', 0.9);
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(cx, cy, 18, 0, Math.PI * 2);
          ctx.fill();
          const pR = Math.max(3, Math.min(9, paramA * 0.8));
          const orbX = cx + Math.cos(t * 1.4) * 58;
          if (Math.sin(t * 1.4) > 0) {
            ctx.fillStyle = '#38BDF8';
            ctx.beginPath();
            ctx.arc(orbX, cy, pR, 0, Math.PI * 2);
            ctx.fill();
          }
          const lcPts = Array.from({ length: 26 }, (_, i) => {
            const u = i / 25;
            const d = Math.abs(u - 0.5) < 0.22 ? Math.min(34, paramB * 20) : 0;
            return { x: w * 0.52 + u * (w * 0.42), y: 54 + d };
          });
          drawPhosphorCurve(ctx, lcPts, '#00E5FF', 2);
          ctx.fillStyle = '#00FF66';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`TRANSIT DEPTH ΔF = (Rp/R*)² = ${(paramB * 10000).toFixed(0)} ppm`, 14, 22);
        } else if (kind === 'space-weather-cme') {
          const sunX = 44;
          const earthX = w - 68;
          const cy = h * 0.56;
          drawAdditiveGlowDot(ctx, sunX, cy, 24, '251, 146, 60', 0.9);
          const mp = 26 + paramB * 7.5;
          for (let i = 0; i < 12; i++) {
            const f = (t * (0.4 + paramA / 3000) + i * 0.19) % 1;
            drawAdditiveGlowDot(ctx, sunX + 18 + f * (earthX - mp - sunX), cy + Math.sin(i * 2) * 18, 5, '251, 191, 36', 0.8);
          }
          ctx.strokeStyle = paramB < 6.6 ? '#EF4444' : '#00E5FF';
          ctx.beginPath();
          ctx.arc(earthX + mp * 0.35, cy, mp * 1.15, Math.PI * 0.65, Math.PI * 1.35);
          ctx.stroke();
          drawAdditiveGlowDot(ctx, earthX, cy - 12, 10, '0, 255, 102', 0.85);
          ctx.fillStyle = '#0284C7';
          ctx.beginPath();
          ctx.arc(earthX, cy, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = paramB < 6.6 ? '#EF4444' : '#00FF66';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`CME ${Math.round(paramA)} km/s -> MAGNETOPAUSE ${paramB.toFixed(1)} R_E`, 14, 22);
        } else if (kind === 'kepler-vis-viva') {
          const cx = w * 0.5;
          const cy = h * 0.56;
          const semiAu = Math.max(0.38, paramA);
          const vKmS = paramB;
          const rx = 44 + (Math.log10(semiAu / 0.35) / Math.log10(40 / 0.35)) * 135;
          const ry = rx * 0.42;
          drawAdditiveGlowDot(ctx, cx, cy, 18, '251, 191, 36', 0.95);
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(cx, cy, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.5)';
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          const ang = t * (3.2 / Math.pow(semiAu, 0.75));
          const px = cx + Math.cos(ang) * rx;
          const py = cy + Math.sin(ang) * ry;
          drawAdditiveGlowDot(ctx, px, py, 9, '0, 229, 255', 0.95);
          ctx.fillStyle = '#00FF66';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`ORBIT a=${semiAu.toFixed(2)} AU -> VIS-VIVA v=${vKmS.toFixed(1)} km/s · T=${Math.pow(semiAu, 1.5).toFixed(2)} yr`, 14, 22);
        } else if (kind === 'propulsive-landing') {
          const cx = w * 0.5;
          const groundY = h - 22;
          const cycle = (t * 0.35) % 1;
          const yShip = 38 + (1 - Math.pow(1 - cycle, 2)) * (groundY - 64);
          // Chopsticks tower arms
          const tx = cx + 44;
          ctx.fillStyle = '#334155';
          ctx.fillRect(tx, groundY - 96, 12, 96);
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = 2.5;
          const armSpread = cycle > 0.72 && paramB < 4.5 ? 6 : 16;
          ctx.beginPath();
          ctx.moveTo(tx, groundY - 56);
          ctx.lineTo(cx - 12, groundY - 56 - armSpread);
          ctx.moveTo(tx, groundY - 52);
          ctx.lineTo(cx - 12, groundY - 52 + armSpread);
          ctx.stroke();
          // Descending Starship / Booster stack
          ctx.fillStyle = '#E2E8F0';
          ctx.fillRect(cx - 6, yShip - 18, 12, 34);
          if (cycle > 0.38) {
            drawAdditiveGlowDot(ctx, cx, yShip + 22, 14, '168, 85, 247', 0.9);
          }
          ctx.fillStyle = paramB <= 4.5 ? '#00FF66' : '#EF4444';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(
            `h_ignite=${Math.round(paramA)} m -> TOUCHDOWN v=${paramB.toFixed(1)} m/s`,
            14,
            22
          );
        } else if (kind === 'double-slit') {
          const vis = Math.max(0, Math.min(1, paramB));
          const pts = Array.from({ length: 64 }, (_, i) => {
            const x = 18 + (i / 63) * (w - 36);
            const theta = ((i / 63) - 0.5) * Math.PI * 5;
            const env = Math.exp(-Math.pow((i / 63 - 0.5) * 2.2, 2));
            const intensity = env * (0.5 + 0.5 * vis * Math.cos(theta * 2 + Math.sin(t * 2) * 0.2));
            return { x, y: h - 22 - intensity * (h - 52) };
          });
          drawPhosphorCurve(ctx, pts, vis > 0.5 ? '#00FF66' : '#F59E0B', 2.2, 0.95);
          ctx.fillStyle = vis > 0.5 ? '#00FF66' : '#F59E0B';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`FRINGE VISIBILITY V = ${(vis * 100).toFixed(0)}% (WHICH-WAY ${paramA}%)`, 14, 22);
        } else if (kind === 'iter-fusion') {
          const q = paramB;
          const cy = h * 0.56;
          drawAdditiveGlowDot(ctx, w * 0.5, cy, 18 + Math.min(26, q * 1.4), q >= 10 ? '0, 255, 102' : '251, 191, 36', 0.85);
          const pts = Array.from({ length: 36 }, (_, i) => {
            const u = (i / 35) * Math.PI * 2;
            const rr = 30 + Math.sin(u * 4 + t * 3) * 4;
            return { x: w * 0.5 + Math.cos(u) * rr * 2.2, y: cy + Math.sin(u) * rr * 0.7 };
          });
          drawPhosphorCurve(ctx, pts, q >= 10 ? '#00FF66' : '#00E5FF', 2.0, 0.9);
          ctx.fillStyle = q >= 10 ? '#00FF66' : '#FBBF24';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`TOKAMAK T=${paramA} keV · GAIN Q = ${q.toFixed(1)} (${q >= 10 ? 'IGNITED' : 'HEATING'})`, 14, 22);
        } else if (kind === 'mars-porkchop') {
          const cx = w * 0.35;
          const cy = h * 0.55;
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
          ctx.beginPath();
          ctx.arc(cx, cy, 24, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, 48, 0, Math.PI * 2);
          ctx.stroke();
          const ang = (paramA / 120) * 1.1;
          drawAdditiveGlowDot(ctx, cx + 24, cy, 7, '0, 229, 255', 0.95);
          drawAdditiveGlowDot(ctx, cx + Math.cos(ang + 2.2) * 48, cy + Math.sin(ang + 2.2) * 48, 8, '239, 68, 68', 0.95);
          ctx.fillStyle = paramB <= 12 ? '#00FF66' : '#F87171';
          ctx.font = '600 9.5px monospace';
          ctx.fillText(`MARS OFFSET ${paramA}d · DEPARTURE C3 = ${paramB.toFixed(1)} km²/s²`, 14, 22);
        }
      }
      if (!reduceMotion) raf = requestAnimationFrame(render);
    };
    render();
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [kind, paramA, paramB, reduceMotion]);

  return (
    <div className="border-2 border-black bg-[#03060D] overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-[152px] block" aria-label={`Live animation for ${kind}`} />
    </div>
  );
};

export const InteractiveFormulasLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [category, setCategory] = useState<FormulaCategory>('All');
  const [focusFormula, setFocusFormula] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const f = new URLSearchParams(window.location.search).get('formula');
    if (f) setFocusFormula(f);
  }, []);

  // 1. Relativistic Speed & Mass
  const [relEnergyGev, setRelEnergyGev] = useState<number>(6800);
  const relState = calculateFromTotalEnergy(relEnergyGev, PROTON_MASS_GEV);

  // 2. Magnetic Rigidity
  const [magEnergyGev, setMagEnergyGev] = useState<number>(6800);
  const magRel = calculateFromTotalEnergy(magEnergyGev, PROTON_MASS_GEV);
  const dipoleB = calculateRequiredDipoleField(magRel.momentumGevC, LHC_BENDING_RADIUS_M, 1);

  // 3. Luminosity
  const [betaStarCm, setBetaStarCm] = useState<number>(30);
  const lumiVal = calculateInstantaneousLuminosity({
    n1: 1.15e11,
    n2: 1.15e11,
    numberOfBunches: 2748,
    revolutionFrequencyHz: 11245,
    gamma: 7249,
    normalizedEmittanceM: 2.2e-6,
    betaStarM: betaStarCm / 100,
  });

  // 4. Invariant Mass
  const [photonAngleDeg, setPhotonAngleDeg] = useState<number>(180);
  const photonE = 62.625;
  const invariantMassGev = Math.sqrt(Math.max(0, 2 * photonE * photonE * (1 - Math.cos((photonAngleDeg * Math.PI) / 180))));

  // 5. Asimov 5-Sigma Discovery
  const [signalEvents, setSignalEvents] = useState<number>(58);
  const z0 = asimovSignificance(signalEvents, 100);

  // 6. Neutrino Oscillation Probability
  const [baselineKm, setBaselineKm] = useState<number>(732);
  const oscProb = 0.99 * Math.pow(Math.sin((1.267 * 2.51e-3 * baselineKm) / 2.0), 2) * 100;

  // 7. GR Lensing
  const [lensImpactRs, setLensImpactRs] = useState<number>(3.4);
  const lensing = calculateGravitationalLensing(lensImpactRs);

  // 8. Black Hole Horizon Time Dilation
  const [obsRadiusRs, setObsRadiusRs] = useState<number>(1.8);
  const bh = calculateBlackHolePhysics(10, obsRadiusRs);

  // 9. Tsiolkovsky Rocket Equation
  const [rocketEngineId, setRocketEngineId] = useState<string>('merlin-1d');
  const [rocketPropTons, setRocketPropTons] = useState<number>(505);
  const selEng = ROCKET_ENGINES.find((e) => e.id === rocketEngineId) ?? ROCKET_ENGINES[0];
  const leoTarget = ORBIT_TARGETS[0];
  const rocketMission = calculateRocketMissionPayload(selEng, 9, rocketPropTons, 16.5, leoTarget);

  // 10. Mach Shock Cone
  const [machNum, setMachNum] = useState<number>(2.0);
  const aeroMach = calculateAeroAndJet(machNum, 12, 6, 42, 'afterburner');

  // 11. Gravity Assist & Oberth Slingshot
  const [oberthBurnKmS, setOberthBurnKmS] = useState<number>(1.0);
  const slingshot = calculateGravityAssistPhysics('jupiter', 180000, 8.2, oberthBurnKmS);

  // 12. Tidal Spaghettification
  const [tidalDistKm, setTidalDistKm] = useState<number>(1200);
  const tidalRes = calculateTidalDisruptionPhysics(10, tidalDistKm, 'astronaut');

  // 13. Exoplanet Transit Photometry
  const [exoRadiusRe, setExoRadiusRe] = useState<number>(2.2);
  const exoRes = calculateExoplanetTransitPhysics(1.0, exoRadiusRe, 365);

  // 14. Space Weather Magnetopause
  const [cmeSpeedKmS, setCmeSpeedKmS] = useState<number>(1500);
  const cmeRes = calculateSpaceWeatherPhysics(cmeSpeedKmS, 28, -22);

  // 15. Kepler's 3rd Law & Vis-Viva Speed
  const [keplerSemiAu, setKeplerSemiAu] = useState<number>(1.0);
  const keplerSpeedKmS = 29.7847 / Math.sqrt(Math.max(0.35, keplerSemiAu));

  // 16. Propulsive Landing & Mechazilla Catch
  const [landAltM, setLandAltM] = useState<number>(1200);
  const [slitWhichWayPct, setSlitWhichWayPct] = useState<number>(0);
  const [fusionTempKev, setFusionTempKev] = useState<number>(16);
  const [porkOffsetD, setPorkOffsetD] = useState<number>(10);
  const landRes = calculatePropulsiveLandingPhysics('starship-sh', landAltM, 145, 78, 8, 28);
  const slitSim = calculateDoubleSlitInterference(530, 110, 20, slitWhichWayPct / 100, false);
  const fusionSim = calculateNuclearReactorFusion('fusion', 50, fusionTempKev, 2.5, 2.8);
  const porkSim = calculatePorkchopMission('mars', porkOffsetD, 259);

  const showCard = (cat: Exclude<FormulaCategory, 'All'>, id: string) => {
    if (focusFormula && id === focusFormula) return true;
    return category === 'All' || category === cat;
  };

  const CATEGORIES: FormulaCategory[] = [
    'All',
    'Relativity & Magnets',
    'Colliders & Stats',
    'Quantum & Neutrinos',
    'Rockets & Space',
  ];

  return (
    <div className="space-y-5">
      {/* Intro Banner */}
      <div className="p-4 bg-amber-300 text-black border-2 border-black shadow-[4px_4px_0px_#000] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-black text-amber-300 font-mono text-[11px] font-semibold">
            <Lightbulb className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Interactive Formula Lab — 19 Live Animated Physics Simulations + ELI5</span>
          </div>
          <FidelityBadge type="ANALYTIC" />
        </div>
        <p className="text-xs sm:text-sm font-sans font-medium leading-relaxed">
          Every equation below includes a real-time 60 FPS HiDPI animation powered directly by{' '}
          <code className="font-bold">@cern-x/sim-core</code>, plain-English ELI5 intuition, threshold sliders, and
          direct deep links into the full simulator.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs p-3 bg-canvas-surface border-2 border-black shadow-[3px_3px_0px_#000]">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              setFocusFormula(null);
              setCategory(c);
            }}
            className={`px-3 py-1.5 border border-black cursor-pointer transition-colors ${
              category === c && !focusFormula
                ? 'bg-cern-cyan text-black font-bold'
                : 'bg-canvas-sub text-text-secondary hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
        {focusFormula && (
          <button
            type="button"
            onClick={() => setFocusFormula(null)}
            className="ml-auto px-2.5 py-1 bg-amber-300 text-black font-bold border border-black cursor-pointer"
          >
            Show All 19 Formulas
          </button>
        )}
      </div>

      {/* 10 Animated Interactive Formula Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. Einstein's Speed Limit */}
        {showCard('Relativity & Magnets', 'relativity') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">1. Einstein&apos;s Speed Limit &amp; γ</h3>
                <span className="text-[11px] font-mono text-cern-cyan">Relativity</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="E = \gamma m c^2 \qquad \gamma = \frac{1}{\sqrt{1 - (v/c)^2}}" displayMode />
              </div>
              <FormulaSimCanvas kind="relativity" paramA={relState.beta} paramB={relState.gamma} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Near light speed, pushing harder stops speeding protons up and makes them act thousands of times heavier (<code className="text-white">γ</code>) and pancake-flat!
              </div>
              <ThresholdSlider
                label="Proton Energy (E)"
                value={relEnergyGev}
                min={10}
                max={8000}
                step={50}
                unit="GeV"
                onChange={setRelEnergyGev}
                thresholdValue={6800}
                thresholdLabel="LHC 6.8 TeV"
                zones={[
                  { upTo: 6800, label: 'LHC Cruise', tone: 'nominal', meaning: `Speed = ${(relState.beta * 100).toFixed(6)}% c · Mass factor γ = ${relState.gamma.toFixed(0)}×.` },
                  { upTo: 8000, label: 'HL-LHC / Above', tone: 'caution', meaning: 'Exceeds Run 3 6.8 TeV operational ceiling.' },
                ]}
              />
            </div>
            <Link href="/simulations?module=race" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Relativistic Race Simulator</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 2. Magnetic Rigidity */}
        {showCard('Relativity & Magnets', 'rigidity') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">2. Bending Protons With Frozen Magnets</h3>
                <span className="text-[11px] font-mono text-cern-cyan">Electromagnetism</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="B = \frac{p\;[\text{GeV}/c]}{0.2998\,|q|\,\rho}" displayMode />
              </div>
              <FormulaSimCanvas kind="rigidity" paramA={dipoleB} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Fast protons resist turning corners like a speeding freight train—requiring frozen 8.33 T superconducting magnets!
              </div>
              <ThresholdSlider
                label="Beam Energy (p)"
                value={magEnergyGev}
                min={450}
                max={9500}
                step={50}
                unit="GeV"
                onChange={setMagEnergyGev}
                thresholdValue={7000}
                thresholdLabel="Nb-Ti 8.33 T Limit"
                zones={[
                  { upTo: 7000, label: 'Nominal Nb-Ti', tone: 'nominal', meaning: `Requires ${dipoleB.toFixed(2)} T magnet strength safely inside 8.33 T design.` },
                  { upTo: 9500, label: 'Needs Nb₃Sn!', tone: 'critical', meaning: 'Exceeds standard Nb-Ti quench ceiling—requires HL-LHC Nb₃Sn cables!' },
                ]}
              />
            </div>
            <Link href="/simulations?module=lhc" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch LHC Dipole Magnet Simulator</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 3. Luminosity */}
        {showCard('Colliders & Stats', 'luminosity') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">3. Collider Brightness (Luminosity)</h3>
                <span className="text-[11px] font-mono text-cern-cyan">Beam Squeeze</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="\mathcal{L} = \frac{N_1 N_2\,n_b\,f_{\text{rev}}\,\gamma}{4\pi\,\varepsilon_n\,\beta^*}" displayMode />
              </div>
              <FormulaSimCanvas kind="luminosity" paramA={betaStarCm} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Squeezing both beams into a thinner pinhole (<code className="text-white">β*</code>) packs protons tightly so collisions explode!
              </div>
              <ThresholdSlider
                label="Beam Focus Squeeze (β*)"
                value={betaStarCm}
                min={10}
                max={60}
                step={2}
                unit="cm"
                onChange={setBetaStarCm}
                thresholdValue={15}
                thresholdLabel="HL-LHC 15 cm"
                zones={[
                  { upTo: 20, label: 'HL-LHC Ultra', tone: 'discovery', meaning: `Luminosity hits ${(lumiVal / 1e34).toFixed(2)}×10³⁴ cm⁻²s⁻¹!` },
                  { upTo: 60, label: 'Standard Focus', tone: 'nominal', meaning: `Luminosity = ${(lumiVal / 1e34).toFixed(2)}×10³⁴ cm⁻²s⁻¹.` },
                ]}
              />
            </div>
            <Link href="/simulations?module=crab" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch HL-LHC Crab Cavity Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 4. Invariant Mass */}
        {showCard('Colliders & Stats', 'invariant-mass') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">4. Weighing Invisible Bosons (H → γγ)</h3>
                <span className="text-[11px] font-mono text-cern-cyan">Kinematics</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="M = \sqrt{2\,E_1 E_2 (1 - \cos\theta)}" displayMode />
              </div>
              <FormulaSimCanvas kind="invariant-mass" paramA={photonAngleDeg} paramB={invariantMassGev} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> A Higgs vanishes instantly—measure the angle and energy of its two flying photons to weigh it backwards!
              </div>
              <ThresholdSlider
                label="Photon Opening Angle (θ)"
                value={photonAngleDeg}
                min={20}
                max={180}
                step={5}
                unit="°"
                onChange={setPhotonAngleDeg}
                thresholdValue={180}
                thresholdLabel="125.25 GeV Higgs"
                zones={[
                  { upTo: 180, label: 'Reconstructed M', tone: 'nominal', meaning: `Back-to-back photons recover 125.25 GeV (current M = ${invariantMassGev.toFixed(1)} GeV).` },
                ]}
              />
            </div>
            <Link href="/open-data" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Inspect Real CMS Dimuon Spectrum</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 5. Asimov 5-Sigma Discovery */}
        {showCard('Colliders & Stats', 'discovery') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">5. The 5-Sigma Discovery Bar</h3>
                <span className="text-[11px] font-mono text-cern-cyan">Statistics</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="Z_0 = \sqrt{2\left((s+b)\ln\!\left(1 + \frac{s}{b}\right) - s\right)}" displayMode />
              </div>
              <FormulaSimCanvas kind="discovery" paramA={signalEvents} paramB={z0} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> 5σ means less than 1-in-3.5-million odds of a random noise fluke—CERN’s ironclad discovery rule!
              </div>
              <ThresholdSlider
                label="Signal Excess (s over b=100)"
                value={signalEvents}
                min={10}
                max={120}
                step={2}
                unit="events"
                onChange={setSignalEvents}
                thresholdValue={55}
                thresholdLabel="5σ Discovery"
                zones={[
                  { upTo: 54, label: 'Collecting', tone: 'caution', meaning: `Z₀ = ${z0.toFixed(2)}σ — keep collecting before claiming discovery.` },
                  { upTo: 120, label: '5σ Discovery!', tone: 'nominal', meaning: `Z₀ = ${z0.toFixed(2)}σ — Nobel-level confirmation achieved!` },
                ]}
              />
            </div>
            <Link href="/simulations?module=discovery" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Open 5-Sigma Discovery Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 6. Neutrino Oscillation */}
        {showCard('Quantum & Neutrinos', 'neutrinos') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">6. Shape-Shifting PMNS Neutrinos</h3>
                <span className="text-[11px] font-mono text-cern-cyan">Quantum Waves</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="P(\nu_\mu \to \nu_\tau) = \sin^2(2\theta_{23})\sin^2\!\left(\frac{1.267\,\Delta m^2\,L}{E}\right)" displayMode />
              </div>
              <FormulaSimCanvas kind="neutrinos" paramA={baselineKm} paramB={oscProb} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Neutrino flavor waves interfere as they fly straight through Earth, morphing from Muon to Tau flavor and back!
              </div>
              <ThresholdSlider
                label="Baseline Distance (L)"
                value={baselineKm}
                min={10}
                max={1300}
                step={10}
                unit="km"
                onChange={setBaselineKm}
                thresholdValue={732}
                thresholdLabel="732 km CNGS"
                zones={[
                  { upTo: 1300, label: 'Wave Interference', tone: 'nominal', meaning: `At ${baselineKm} km, ${oscProb.toFixed(1)}% morphed to Tau-neutrino (ν_τ)!` },
                ]}
              />
            </div>
            <Link href="/simulations?module=neutrinos" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Open PMNS Neutrino Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 7. General Relativistic Light Lensing */}
        {showCard('Rockets & Space', 'gr-lensing') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">7. Why Zero-Mass Light Bends (GR)</h3>
                <span className="text-[11px] font-mono text-purple-400">General Relativity</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="\alpha_{\text{GR}} = \frac{4GM}{c^2 b} = 2\,\alpha_{\text{Newton}}, \quad b_{\text{crit}} = \frac{3\sqrt{3}}{2}r_s" displayMode />
              </div>
              <FormulaSimCanvas kind="gr-lensing" paramA={lensImpactRs} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Gravity curves the spacetime trampoline—steering massless starlight twice as sharply as Newton predicted, or trapping it inside 2.60 r_s!
              </div>
              <ThresholdSlider
                label="Photon Aim Distance (b)"
                value={lensImpactRs}
                min={1.8}
                max={8.0}
                step={0.1}
                unit="r_s"
                onChange={setLensImpactRs}
                thresholdValue={2.6}
                thresholdLabel="2.598 r_s Shadow"
                zones={[
                  { upTo: 2.59, label: 'Captured!', tone: 'critical', meaning: 'Light spirals into the black hole—forming its dark EHT shadow!' },
                  { upTo: 8.0, label: 'Bent Arc', tone: 'nominal', meaning: `Einstein deflection = ${lensing.deflectionDeg.toFixed(1)}° (2× Newton!).` },
                ]}
              />
            </div>
            <Link href="/simulations?module=universe-laws&sub=lensing" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Full Spacetime Lensing Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 8. Black Hole Event Horizon Time Dilation */}
        {showCard('Rockets & Space', 'bh-dilation') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">8. Black Hole Horizon Clock Slowdown</h3>
                <span className="text-[11px] font-mono text-purple-400">Schwarzschild</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="r_s = \frac{2GM}{c^2}, \qquad d\tau = dt\sqrt{1 - \frac{r_s}{r}}" displayMode />
              </div>
              <FormulaSimCanvas kind="bh-dilation" paramA={obsRadiusRs} paramB={bh.timeDilationFactor} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> The closer your spaceship hovers to a black hole edge (<code className="text-white">r_s</code>), the slower your wristwatch ticks compared to friends back on Earth!
              </div>
              <ThresholdSlider
                label="Hover Distance (r)"
                value={obsRadiusRs}
                min={1.04}
                max={8.0}
                step={0.05}
                unit="r_s"
                onChange={setObsRadiusRs}
                thresholdValue={1.5}
                thresholdLabel="1.5 r_s Photon Sphere"
                zones={[
                  { upTo: 1.5, label: 'Deep Time Drag', tone: 'critical', meaning: `Local clock runs at ${(bh.timeDilationFactor * 100).toFixed(1)}% Earth speed!` },
                  { upTo: 8.0, label: 'Safe Orbit', tone: 'nominal', meaning: `Local clock ticks at ${(bh.timeDilationFactor * 100).toFixed(1)}% Earth speed.` },
                ]}
              />
            </div>
            <Link href="/simulations?module=universe-laws&sub=black-hole" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Full Doppler Black Hole Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 9. Tsiolkovsky Rocket Equation */}
        {showCard('Rockets & Space', 'rocket') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">9. Tsiolkovsky Rocket Δv &amp; Nozzle</h3>
                <span className="text-[11px] font-mono text-amber-300">Propulsion</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="\Delta v = I_{\text{sp}}\,g_0\ln\!\left(\frac{m_0}{m_f}\right), \qquad I_{\text{sp}} = \frac{c^* C_F}{g_0}" displayMode />
              </div>
              <FormulaSimCanvas kind="rocket" paramA={selEng.ispVacSec} paramB={rocketMission.twoStageDeltaVKmS} reduceMotion={reduceMotion} />
              <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                {['merlin-1d', 'raptor-3', 'rs-25', 'ce-20', 'vulcain-2'].map((eid) => {
                  const eng = ROCKET_ENGINES.find((e) => e.id === eid)!;
                  return (
                    <button
                      key={eid}
                      type="button"
                      onClick={() => setRocketEngineId(eid)}
                      className={`px-2 py-1 border border-black cursor-pointer ${
                        rocketEngineId === eid ? 'bg-amber-300 text-black font-bold' : 'bg-canvas-sub text-text-secondary hover:text-white'
                      }`}
                    >
                      {eng.agency} {eng.name}
                    </button>
                  );
                })}
              </div>
              <ThresholdSlider
                label="Propellant Stack Mass"
                value={rocketPropTons}
                min={120}
                max={950}
                step={25}
                unit="t"
                onChange={setRocketPropTons}
                thresholdValue={420}
                thresholdLabel="9.3 km/s LEO"
                zones={[
                  { upTo: 950, label: '2-Stage Δv', tone: rocketMission.twoStageDeltaVKmS >= 9.3 ? 'nominal' : 'caution', meaning: `2-stage Δv = ${rocketMission.twoStageDeltaVKmS.toFixed(2)} km/s (${rocketMission.payloadDelivered ? 'Reaches LEO!' : 'Need more Δv'}).` },
                ]}
              />
            </div>
            <Link href="/simulations?module=rocket-aero&sub=test-stand" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Static-Fire &amp; Rocket Hub</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 10. Supersonic Mach Shock Cone */}
        {showCard('Rockets & Space', 'mach') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">10. Supersonic Mach Cone &amp; Stagnation Heat</h3>
                <span className="text-[11px] font-mono text-amber-300">Aerodynamics</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="\sin\mu = \frac{1}{M}, \qquad T_0 = T_a\!\left(1 + \frac{\gamma - 1}{2}M^2\right)" displayMode />
              </div>
              <FormulaSimCanvas kind="mach" paramA={machNum} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Flying faster than sound (Mach 1.0) piles air pressure waves into a sharp yellow V-shaped sonic boom cone that tightens as Mach climbs!
              </div>
              <ThresholdSlider
                label="Flight Speed (Mach)"
                value={machNum}
                min={0.4}
                max={6.0}
                step={0.1}
                unit="M"
                onChange={setMachNum}
                thresholdValue={1.0}
                thresholdLabel="Mach 1.0 Sound"
                zones={[
                  { upTo: 0.99, label: 'Subsonic', tone: 'nominal', meaning: 'Gentle pressure waves stay ahead of nose.' },
                  { upTo: 6.0, label: 'Supersonic', tone: 'discovery', meaning: `Shock cone half-angle μ = ${aeroMach.machConeDeg?.toFixed(1) ?? '--'}° · T_stag = ${Math.round(aeroMach.stagnationTempK)} K.` },
                ]}
              />
            </div>
            <Link href="/simulations?module=rocket-aero&sub=aero" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Supersonic Wind Tunnel</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 11. Gravity Assist & Oberth Effect */}
        {showCard('Rockets & Space', 'oberth-slingshot') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">11. Planetary Slingshot &amp; Oberth Burn</h3>
                <span className="text-[11px] font-mono text-amber-300">Astrodynamics</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="\sin\!\left(\frac{\delta}{2}\right) = \frac{1}{1 + r_p v_\infty^2/\mu}, \qquad \Delta KE \approx m v_p\,\Delta v" displayMode />
              </div>
              <FormulaSimCanvas kind="oberth-slingshot" paramA={oberthBurnKmS} paramB={slingshot.turningAngleDeg} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Firing your thruster right at high-speed closest flyby around Jupiter multiplies free orbital kinetic energy!
              </div>
              <ThresholdSlider
                label="Periapsis Oberth Burn (Δv)"
                value={oberthBurnKmS}
                min={0.0}
                max={3.5}
                step={0.1}
                unit="km/s"
                onChange={setOberthBurnKmS}
                zones={[
                  { upTo: 3.5, label: 'Slingshot Gain', tone: 'nominal', meaning: `Total solar Δv = +${slingshot.heliocentricGainKmS.toFixed(2)} km/s (${slingshot.oberthMultiplier.toFixed(2)}× leverage)!` },
                ]}
              />
            </div>
            <Link href="/simulations?module=rocket-aero&sub=slingshot" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Interplanetary Slingshot Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 12. Tidal Spaghettification Gradient */}
        {showCard('Rockets & Space', 'tidal-spaghettification') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">12. Tidal Spaghettification Gradient (1/r³)</h3>
                <span className="text-[11px] font-mono text-purple-400">Tidal GR</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="\Delta a_{\text{tidal}} = \frac{2GM\,\Delta r}{r^3}, \qquad r_R \approx 2.44\!\left(\frac{3M}{4\pi\rho}\right)^{1/3}" displayMode />
              </div>
              <FormulaSimCanvas kind="tidal-spaghettification" paramA={tidalDistKm} paramB={Math.log10(Math.max(1, tidalRes.tidalGradientG))} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Gravity drops fast with distance—so close to a 10-Sun black hole, your feet feel fiercely stronger pull than your head!
              </div>
              <ThresholdSlider
                label="Black Hole Distance"
                value={tidalDistKm}
                min={200}
                max={3500}
                step={50}
                unit="km"
                onChange={setTidalDistKm}
                zones={[
                  { upTo: 3500, label: tidalRes.regime, tone: tidalRes.disruptionActive ? 'critical' : 'nominal', meaning: `Tidal pull = ${tidalRes.tidalGradientG.toFixed(1)} g across astronaut.` },
                ]}
              />
            </div>
            <Link href="/simulations?module=universe-laws&sub=spaghettification" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Full Spaghettification Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 13. Exoplanet Transit Photometry */}
        {showCard('Rockets & Space', 'exoplanet-transit') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">13. Exoplanet Transit Light-Curve Dip</h3>
                <span className="text-[11px] font-mono text-emerald-400">Exoplanets</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="\Delta F = \left(\frac{R_p}{R_*}\right)^2, \qquad a_{\text{AU}}^3 = M_*\left(\frac{P}{\text{yr}}\right)^2" displayMode />
              </div>
              <FormulaSimCanvas kind="exoplanet-transit" paramA={exoRadiusRe} paramB={exoRes.transitDepthPct} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> A planet crossing in front of its star blocks a tiny area ratio of starlight, betraying its exact size!
              </div>
              <ThresholdSlider
                label="Exoplanet Radius"
                value={exoRadiusRe}
                min={0.5}
                max={12.0}
                step={0.2}
                unit="R⊕"
                onChange={setExoRadiusRe}
                zones={[
                  { upTo: 12.0, label: 'Light Dip', tone: 'nominal', meaning: `Starlight dims by ${exoRes.transitDepthPpm.toFixed(0)} ppm (${exoRes.transitDepthPct.toFixed(3)}%).` },
                ]}
              />
            </div>
            <Link href="/simulations?module=universe-laws&sub=exoplanets" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Full Exoplanet &amp; HZ Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 14. Solar CME Magnetopause Balance */}
        {showCard('Rockets & Space', 'space-weather-cme') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">14. Solar CME Magnetopause Standoff</h3>
                <span className="text-[11px] font-mono text-cern-cyan">Space Weather</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="r_{\text{mp}} = R_E\!\left(\frac{(2B_0)^2}{2\mu_0\,\rho v^2}\right)^{1/6}" displayMode />
              </div>
              <FormulaSimCanvas kind="space-weather-cme" paramA={cmeSpeedKmS} paramB={cmeRes.magnetopauseEarthRadii} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Fast solar plasma pushes Earth’s magnetic umbrella inward—lighting up Auroras when it squeezes below GEO!
              </div>
              <ThresholdSlider
                label="CME Solar Wind Speed"
                value={cmeSpeedKmS}
                min={350}
                max={2800}
                step={50}
                unit="km/s"
                onChange={setCmeSpeedKmS}
                thresholdValue={1800}
                thresholdLabel="6.6 R_E GEO Risk"
                zones={[
                  { upTo: 2800, label: cmeRes.stormScale, tone: cmeRes.geoSatExposed ? 'critical' : 'nominal', meaning: `Magnetopause = ${cmeRes.magnetopauseEarthRadii.toFixed(1)} R_E (Aurora ±${Math.round(cmeRes.auroraLatitudeDeg)}°).` },
                ]}
              />
            </div>
            <Link href="/simulations?module=universe-laws&sub=space-weather" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Full Solar CME &amp; Aurora Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 15. Kepler 3rd Law & Vis-Viva Solar System Orbit */}
        {showCard('Rockets & Space', 'kepler-vis-viva') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">15. Kepler 3rd Law &amp; Vis-Viva Speed</h3>
                <span className="text-[11px] font-mono text-amber-300">Solar System</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="v^2 = GM_\odot\!\left(\frac{2}{r} - \frac{1}{a}\right), \qquad T^2 = a^3\text{ [yr}^2\text{, AU}^3\text{]}" displayMode />
              </div>
              <FormulaSimCanvas kind="kepler-vis-viva" paramA={keplerSemiAu} paramB={keplerSpeedKmS} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Closer to the Sun means stronger pull, forcing Mercury (0.39 AU) to whip around at 47.4 km/s while Neptune takes 164 years!
              </div>
              <ThresholdSlider
                label="Planet Semi-Major Axis (a)"
                value={keplerSemiAu}
                min={0.39}
                max={39.48}
                step={0.1}
                unit="AU"
                onChange={setKeplerSemiAu}
                thresholdValue={1.0}
                thresholdLabel="1.0 AU Earth"
                zones={[
                  { upTo: 1.7, label: 'Inner Habitable Band', tone: 'nominal', meaning: `v = ${keplerSpeedKmS.toFixed(1)} km/s · Orbit Period = ${Math.pow(keplerSemiAu, 1.5).toFixed(2)} yr.` },
                  { upTo: 40, label: 'Outer Gas/Ice Giants', tone: 'discovery', meaning: `Slow orbital speed v = ${keplerSpeedKmS.toFixed(1)} km/s.` },
                ]}
              />
            </div>
            <Link href="/simulations?module=solar-system" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Full NASA Solar System Orrery</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 16. Reusable Booster Suicide Burn & Mechazilla Catch */}
        {showCard('Rockets & Space', 'propulsive-landing') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">16. Suicide-Burn &amp; Starship Catch Kinematics</h3>
                <span className="text-[11px] font-mono text-amber-300">Reusable Recovery</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="h_{\text{burn}} = \frac{v_{\text{entry}}^2}{2\,a_{\text{net}}}, \qquad a_{\text{net}} = \frac{F\cos\theta + D_{\text{aero}}}{m} - g_0" displayMode />
              </div>
              <FormulaSimCanvas kind="propulsive-landing" paramA={landAltM} paramB={landRes.touchdownSpeedMs} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Firing landing engines too low fails to stop the booster before hitting the tower/droneship—timing the Suicide Burn stops a skyscraper at 0 m/s!
              </div>
              <ThresholdSlider
                label="Landing Burn Ignition Height"
                value={landAltM}
                min={350}
                max={2500}
                step={50}
                unit="m"
                onChange={setLandAltM}
                thresholdValue={Math.round(landRes.requiredIgnitionAltM)}
                thresholdLabel="Min Suicide Burn"
                zones={[
                  { upTo: Math.max(350, Math.round(landRes.requiredIgnitionAltM) - 1), label: 'Hard Impact!', tone: 'critical', meaning: `Hits deck at ${landRes.touchdownSpeedMs.toFixed(1)} m/s—too low!` },
                  { upTo: 2500, label: 'Mechazilla Catch OK', tone: 'nominal', meaning: `Stops smoothly at ${landRes.touchdownSpeedMs.toFixed(1)} m/s (${landRes.remainingFuelTons.toFixed(1)}t margin).` },
                ]}
              />
            </div>
            <Link href="/simulations?module=rocket-aero&sub=landing" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Starship &amp; Booster Landing Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 17. Quantum Double-Slit & Complementarity */}
        {showCard('Quantum & Neutrinos', 'double-slit') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">17. Double-Slit Complementarity (V² + D²)</h3>
                <span className="text-[11px] font-mono text-emerald-400">Quantum Optics</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="V^2 + D^2 \le 1, \qquad I(\theta) \propto \cos^2\!\left(\frac{\pi d \sin\theta}{\lambda}\right)" displayMode />
              </div>
              <FormulaSimCanvas kind="double-slit" paramA={slitWhichWayPct} paramB={slitSim.fringeVisibility} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Whenever a sensor learns which slit the electron took (D → 1), zebra interference bands disappear smoothly (V → 0)!
              </div>
              <ThresholdSlider
                label="Which-Way Sensor Coupling"
                value={slitWhichWayPct}
                min={0}
                max={100}
                step={5}
                unit="%"
                onChange={setSlitWhichWayPct}
                thresholdValue={50}
                thresholdLabel="Duality Crossover"
                zones={[
                  { upTo: 50, label: 'Coherent Fringes (Wave)', tone: 'nominal', meaning: `Visibility V = ${(slitSim.fringeVisibility * 100).toFixed(0)}% · crisp wave interference.` },
                  { upTo: 100, label: 'Particle Collapse', tone: 'caution', meaning: `Path knowledge D = ${(slitSim.whichWayDistinguishability * 100).toFixed(0)}% erases bands.` },
                ]}
              />
            </div>
            <Link href="/simulations?module=quantum-nuclear&sub=double-slit" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Double-Slit &amp; Quantum Eraser Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 18. ITER D-T Fusion Triple Product */}
        {showCard('Quantum & Neutrinos', 'iter-fusion') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">18. ITER Lawson Triple Product &amp; Q Gain</h3>
                <span className="text-[11px] font-mono text-[#00FF66]">Fusion Plasma</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="n\,T_i\,\tau_E \ge 3\times 10^{21}\text{ keV}\cdot\text{s}\cdot\text{m}^{-3}, \quad Q = \frac{P_{\text{fus}}}{P_{\text{aux}}}" displayMode />
              </div>
              <FormulaSimCanvas kind="iter-fusion" paramA={fusionTempKev} paramB={fusionSim.fusionGainQ} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Just like rubbing dry sticks hot enough to catch fire, pushing plasma temperature near 15–20 keV ignites Q ≥ 10 self-heating fusion!
              </div>
              <ThresholdSlider
                label="Ion Core Temperature (T_i)"
                value={fusionTempKev}
                min={5}
                max={30}
                step={1}
                unit="keV"
                onChange={setFusionTempKev}
                thresholdValue={14}
                thresholdLabel="Q=10 Burning Plasma"
                zones={[
                  { upTo: 13, label: 'Sub-Ignition Heating', tone: 'caution', meaning: `Gain Q = ${fusionSim.fusionGainQ.toFixed(1)} · external heaters dominate.` },
                  { upTo: 30, label: 'Burning Plasma Q ≥ 10', tone: 'nominal', meaning: `Gain Q = ${fusionSim.fusionGainQ.toFixed(1)} · ${fusionSim.ignitionAchieved ? 'IGNITED' : 'near ignition'}.` },
                ]}
              />
            </div>
            <Link href="/simulations?module=quantum-nuclear&sub=fission-fusion" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Fission &amp; ITER Fusion Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* 19. Mars Synodic Porkchop C3 */}
        {showCard('Rockets & Space', 'mars-porkchop') && (
          <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-display font-semibold text-white">19. Mars Porkchop Departure C₃ Energy</h3>
                <span className="text-[11px] font-mono text-[#FFE600]">Astrodynamics</span>
              </div>
              <div className="p-2.5 bg-canvas-sub border-2 border-black">
                <MathFormula tex="C_3 = v_\infty^2, \qquad \Delta v_{\text{inj}} = \sqrt{v_{\text{esc}}^2 + C_3} - v_{\text{LEO}}" displayMode />
              </div>
              <FormulaSimCanvas kind="mars-porkchop" paramA={porkOffsetD} paramB={porkSim.departureC3Km2S2} reduceMotion={reduceMotion} />
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans">
                <strong className="text-amber-300 font-mono">ELI5:</strong> Catching Mars only works cheaply during a brief green alignment valley every 26 months — miss it and C₃ energy rockets upward!
              </div>
              <ThresholdSlider
                label="Launch Offset From Optimal Window"
                value={porkOffsetD}
                min={-120}
                max={120}
                step={5}
                unit="days"
                onChange={setPorkOffsetD}
                thresholdValue={0}
                thresholdLabel="Peak Synodic Window"
                zones={[
                  { upTo: 25, label: 'Optimal C₃ Valley', tone: 'nominal', meaning: `C₃ = ${porkSim.departureC3Km2S2.toFixed(1)} km²/s² (${porkSim.windowStatus}).` },
                  { upTo: 120, label: 'High-Energy Off-Phase', tone: 'critical', meaning: `C₃ = ${porkSim.departureC3Km2S2.toFixed(1)} km²/s² penalty.` },
                ]}
              />
            </div>
            <Link href="/simulations?module=space-missions&sub=porkchop" className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black">
              <Play className="w-3.5 h-3.5" /> <span>Launch Mars Porkchop &amp; JWST Shield Lab</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
