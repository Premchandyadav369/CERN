'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  drawVectorArrow,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  Zap,
  Atom,
  Flame,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Cpu,
  Play,
  Pause,
  Crosshair,
  ArrowUp,
} from 'lucide-react';

type StarkMode = 'reactor' | 'accelerator' | 'repulsor' | 'nanotech' | 'human-lift';
type CoreFuel = 'palladium' | 'new-element' | 'dt-tokamak';

export const StarkArcReactorLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [mode, setMode] = useState<StarkMode>('reactor');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Mode 1: Arc Reactor Core
  const [fuel, setFuel] = useState<CoreFuel>('new-element');
  const [confinementT, setConfinementT] = useState<number>(13.2);
  const [powerDrawGw, setPowerDrawGw] = useState<number>(3.0);

  // Mode 2: Basement Particle Accelerator (Iron Man 2)
  const [beamEnergyGev, setBeamEnergyGev] = useState<number>(1.4);
  const [vacuumQuality, setVacuumQuality] = useState<number>(95); // % toward UHV

  // Mode 3: Repulsor & Unibeam Propulsion
  const [ionExhaustKms, setIonExhaustKms] = useState<number>(120); // km/s plasma exhaust
  const [massFlowGSec, setMassFlowGSec] = useState<number>(22); // g/s

  // Mode 4: Suit Thermal / Nanotech Shield
  const [incomingImpactMj, setIncomingImpactMj] = useState<number>(45);
  const [radiatorTempK, setRadiatorTempK] = useState<number>(950);

  // Mode 5: Human Lift & Hover Energy by Mass (kg)
  const [humanMassKg, setHumanMassKg] = useState<number>(70);
  const [liftHeightM, setLiftHeightM] = useState<number>(30);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);
  const pulseRef = useRef<number>(1);

  const triggerStarkPulse = () => {
    pulseRef.current = 1.0;
  };

  // Human Lift Calculations
  const gravityG = 9.80665;
  const humanWeightN = humanMassKg * gravityG;
  const potentialEnergyJ = humanWeightN * liftHeightM; // E = m * g * h
  const potentialEnergyKj = potentialEnergyJ / 1000;
  const foodKcal = potentialEnergyKj / 4.184;
  const airDroneHoverKw = Math.sqrt(Math.pow(humanWeightN, 3) / (2 * 1.225 * 1.2)) / 1000; // Rotor disc area ~1.2 m^2
  const starkPlasmaHoverMw = (0.5 * humanWeightN * (ionExhaustKms * 1000)) / 1e6;

  // Physics Calculations
  const maxMagneticPressureAtm = (confinementT * confinementT) / (2 * 4e-7 * Math.PI * 101325);
  const plasmaContained = confinementT >= 8.0;
  const palladiumToxicityPct = fuel === 'palladium' ? Math.min(100, Math.round(powerDrawGw * 22)) : 0;
  const overheated = powerDrawGw > 4.2 || !plasmaContained;

  // Repulsor Thrust: F = m_dot * v_e
  const thrustNewtons = (massFlowGSec / 1000) * (ionExhaustKms * 1000);
  const suitWeightN = 180 * 9.81; // ~180 kg Mark VII suit = 1,765 N
  const canHover = thrustNewtons >= suitWeightN;
  const repulsorPowerMw = (0.5 * (massFlowGSec / 1000) * Math.pow(ionExhaustKms * 1000, 2)) / 1e6;

  // Stefan-Boltzmann Thermal Radiated Power (2.1 m^2 suit surface area)
  const sigmaSB = 5.67e-8;
  const radiatedKw = (0.85 * sigmaSB * 2.1 * Math.pow(radiatorTempK, 4)) / 1000;

  // First-Grade HiDPI 60 FPS Stark CAD Canvas using shared @/lib/cernVisuals
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let isVisible = true;
    const cleanupVis = observeOffscreenVisibility(canvas, (v) => {
      isVisible = v;
    });

    let raf = 0;

    const draw = () => {
      if (isPlaying && !reduceMotion) {
        raf = requestAnimationFrame(draw);
      }
      if (!isVisible) return;
      if (isPlaying && !reduceMotion) {
        phaseRef.current += 0.032;
        pulseRef.current = Math.max(0.15, pulseRef.current * 0.972);
      }

      const vp = setupHiDpiCanvas(canvas, 620, 320);
      if (!vp) return;
      const { ctx, width: w, height: h } = vp;
      const t = phaseRef.current;
      const pulse = pulseRef.current;

      drawCernGridBackdrop(ctx, w, h, {
        accentColor:
          overheated || palladiumToxicityPct > 60
            ? 'rgba(239, 68, 68, 0.09)'
            : 'rgba(0, 229, 255, 0.08)',
        bgInner: overheated || palladiumToxicityPct > 60 ? '#24080C' : '#08172B',
        bgOuter: '#03060D',
        gridStep: 26,
        showScanlines: true,
        showCrosshair: false,
      });

      const cx = w * 0.5;
      const cy = h * 0.46;

      if (mode === 'reactor') {
        const coreTuple =
          overheated || palladiumToxicityPct > 60
            ? '239, 68, 68'
            : fuel === 'new-element'
            ? '0, 229, 255'
            : fuel === 'palladium'
            ? '56, 189, 248'
            : '0, 255, 102';
        const coreHex =
          overheated || palladiumToxicityPct > 60
            ? '#EF4444'
            : fuel === 'new-element'
            ? '#00E5FF'
            : fuel === 'palladium'
            ? '#38BDF8'
            : '#00FF66';

        // Volumetric Core Halo + Outer Steel Yoke Housing
        drawAdditiveGlowDot(ctx, cx, cy, 128, coreTuple, 0.42 + (powerDrawGw / 5) * 0.32);

        const casingGrad = ctx.createRadialGradient(cx, cy, 56, cx, cy, 106);
        casingGrad.addColorStop(0, '#09111F');
        casingGrad.addColorStop(0.7, '#1E293B');
        casingGrad.addColorStop(1, '#0F172A');
        ctx.strokeStyle = coreHex;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, 102, 0, Math.PI * 2);
        ctx.stroke();

        // Phosphor Helical Magnetic Containment Loops
        const torusPts: { x: number; y: number }[] = [];
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          const ripple = Math.sin(a * 10 - t * 3) * (plasmaContained ? 2.5 : 8);
          torusPts.push({
            x: cx + Math.cos(a) * (62 + ripple),
            y: cy + Math.sin(a) * (62 + ripple),
          });
        }
        drawPhosphorCurve(ctx, torusPts, coreHex, 2.0, 0.85);

        // 10 Machined Superconducting Winding Coils with Copper Busbars
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2 + t * 0.22;
          const kx = cx + Math.cos(ang) * 84;
          const ky = cy + Math.sin(ang) * 84;
          drawAdditiveGlowDot(ctx, kx, ky, 14, coreTuple, 0.55);
          ctx.save();
          ctx.translate(kx, ky);
          ctx.rotate(ang);
          const coilGrad = ctx.createLinearGradient(-10, -14, 10, 14);
          coilGrad.addColorStop(0, '#D97706');
          coilGrad.addColorStop(0.5, '#F59E0B');
          coilGrad.addColorStop(1, '#78350F');
          ctx.fillStyle = coilGrad;
          ctx.strokeStyle = '#E2E8F0';
          ctx.lineWidth = 1.4;
          ctx.fillRect(-9, -13, 18, 26);
          ctx.strokeRect(-9, -13, 18, 26);
          ctx.restore();
        }

        // Radial Magnetic Pressure Vectors pushing plasma inward
        for (let v = 0; v < 4; v++) {
          const a = (v * Math.PI) / 2 + Math.PI / 4;
          drawVectorArrow(
            ctx,
            cx + Math.cos(a) * 114,
            cy + Math.sin(a) * 114,
            cx + Math.cos(a) * 90,
            cy + Math.sin(a) * 90,
            '#FFE600',
            1.5,
            5
          );
        }

        // Mark VI Phosphor Triangular Core vs Circular Core
        if (fuel === 'new-element') {
          const rot = Math.sin(t * 0.5) * 0.04;
          const tri = [
            { x: cx + Math.cos(rot - Math.PI / 2) * 44, y: cy + Math.sin(rot - Math.PI / 2) * 44 },
            { x: cx + Math.cos(rot + Math.PI / 6) * 44, y: cy + Math.sin(rot + Math.PI / 6) * 44 },
            { x: cx + Math.cos(rot + (5 * Math.PI) / 6) * 44, y: cy + Math.sin(rot + (5 * Math.PI) / 6) * 44 },
            { x: cx + Math.cos(rot - Math.PI / 2) * 44, y: cy + Math.sin(rot - Math.PI / 2) * 44 },
          ];
          drawPhosphorCurve(ctx, tri, '#FFFFFF', 2.4, 0.95);
        } else {
          const ringPts = Array.from({ length: 37 }, (_, i) => {
            const a = (i / 36) * Math.PI * 2;
            return { x: cx + Math.cos(a) * 38, y: cy + Math.sin(a) * 38 };
          });
          drawPhosphorCurve(ctx, ringPts, coreHex, 2.2, 0.9);
        }

        // Volumetric Orbiting Plasma Ions
        const ionSpeed = 1.4 + (confinementT / 16) * 2.6;
        for (let p = 0; p < 16; p++) {
          const a = (p / 16) * Math.PI * 2 + t * ionSpeed;
          const jitter = plasmaContained ? 0 : Math.sin(t * 9 + p) * 14;
          drawAdditiveGlowDot(
            ctx,
            cx + Math.cos(a) * (62 + jitter),
            cy + Math.sin(a) * (62 + jitter),
            8 + pulse * 4,
            coreTuple,
            0.9
          );
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${powerDrawGw.toFixed(1)} GW`, cx, cy + 5);
      } else if (mode === 'accelerator') {
        const pipeY = cy;
        const targetX = w - 115;

        // 1. Machined Stainless UHV Pipe + Copper RF Focusing Collars
        const pipeGrad = ctx.createLinearGradient(0, pipeY - 12, 0, pipeY + 12);
        pipeGrad.addColorStop(0, '#475569');
        pipeGrad.addColorStop(0.5, '#1E293B');
        pipeGrad.addColorStop(1, '#0F172A');
        ctx.fillStyle = pipeGrad;
        ctx.fillRect(28, pipeY - 11, targetX - 42, 22);
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(28, pipeY - 11, targetX - 42, 22);

        // Steering Quadrupole Magnet Collars along pipe
        for (let mx = 80; mx < targetX - 60; mx += 72) {
          ctx.fillStyle = '#D97706';
          ctx.fillRect(mx - 6, pipeY - 18, 12, 36);
          ctx.strokeStyle = '#F8FAFC';
          ctx.strokeRect(mx - 6, pipeY - 18, 12, 36);
        }

        // 2. Volumetric Phosphor Relativistic Beam + Air Scatter Physics
        const speed = 130 + beamEnergyGev * 45;
        const scatterAmp = ((100 - vacuumQuality) / 100) * 26;
        const beamPts: { x: number; y: number }[] = [];
        for (let x = 32; x <= targetX - 18; x += 6) {
          const scatter = Math.sin(x * 0.14 - t * 8) * scatterAmp;
          beamPts.push({ x, y: pipeY + scatter });
        }
        drawPhosphorCurve(ctx, beamPts, vacuumQuality > 80 ? '#00E5FF' : '#FFB020', 2.2, 0.9);

        for (let i = 0; i < 8; i++) {
          const bx = 32 + ((t * speed + i * 48) % (targetX - 52));
          const sy = pipeY + Math.sin(bx * 0.14 - t * 8) * scatterAmp;
          drawAdditiveGlowDot(ctx, bx, sy, 11 + pulse * 4, vacuumQuality > 80 ? '0, 229, 255' : '255, 176, 32', 0.95);
        }

        // 3. New-Element Triangular Vibranium Prism Target + Shockwave
        const triPts = [
          { x: targetX, y: pipeY - 36 },
          { x: targetX + 36, y: pipeY + 30 },
          { x: targetX - 36, y: pipeY + 30 },
          { x: targetX, y: pipeY - 36 },
        ];
        drawAdditiveGlowDot(ctx, targetX, pipeY, 32 + pulse * 18, vacuumQuality > 80 ? '255, 230, 0' : '239, 68, 68', 0.75);
        drawPhosphorCurve(ctx, triPts, '#FFE600', 2.4, 0.95);

        ctx.fillStyle = vacuumQuality > 80 ? '#00FF66' : '#FFB020';
        ctx.font = '600 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          vacuumQuality > 80 ? 'UHV RESONANCE LOCKED · SYNTHESIZING' : 'AIR SCATTER · PUMP TO UHV!',
          targetX - 10,
          pipeY + 52
        );
      } else if (mode === 'repulsor') {
        const gx = 128;
        const gy = cy;

        // Articulated Titanium-Gold Gauntlet Emitter Nozzle
        const nozzleGrad = ctx.createRadialGradient(gx - 6, gy - 6, 4, gx, gy, 36);
        nozzleGrad.addColorStop(0, '#E2E8F0');
        nozzleGrad.addColorStop(0.55, '#475569');
        nozzleGrad.addColorStop(1, '#0F172A');
        ctx.fillStyle = nozzleGrad;
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(gx, gy, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawAdditiveGlowDot(ctx, gx, gy, 24 + pulse * 10, '0, 229, 255', 0.95);

        // Supersonic Ion Exhaust Plume with Mach Shock Diamonds
        const plumeLen = Math.min(395, 95 + (thrustNewtons / 3000) * 270);
        const topEdge = Array.from({ length: 18 }, (_, i) => {
          const u = i / 17;
          return { x: gx + 28 + u * plumeLen, y: gy - 12 - u * 22 + Math.sin(u * 16 - t * 14) * 3 };
        });
        const botEdge = Array.from({ length: 18 }, (_, i) => {
          const u = i / 17;
          return { x: gx + 28 + u * plumeLen, y: gy + 12 + u * 22 - Math.sin(u * 16 - t * 14) * 3 };
        });
        drawPhosphorCurve(ctx, topEdge, '#00E5FF', 1.8, 0.85);
        drawPhosphorCurve(ctx, botEdge, '#00E5FF', 1.8, 0.85);

        // Mach shock diamond hotspots along jet axis
        for (let d = 1; d <= 5; d++) {
          const dx = gx + 38 + (d / 5.5) * plumeLen;
          drawAdditiveGlowDot(ctx, dx, gy, Math.max(8, 22 - d * 3), '0, 229, 255', 0.85);
        }

        // Reaction Force Thrust Vector vs Weight Force
        drawVectorArrow(ctx, gx - 42, gy, gx - 98, gy, '#00FF66', 2.4, 7);
        ctx.fillStyle = '#00FF66';
        ctx.font = '600 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('THRUST F', gx - 70, gy - 12);

        ctx.fillStyle = canHover ? '#00FF66' : '#FFB020';
        ctx.font = '600 11px monospace';
        ctx.fillText(
          `${Math.round(thrustNewtons).toLocaleString()} N · ${canHover ? 'HOVER READY' : 'BELOW 1,765 N SUIT WEIGHT'}`,
          w * 0.58,
          gy - 54
        );
      } else if (mode === 'human-lift') {
        const padY = h - 46;
        const liftFrac = Math.min(1, liftHeightM / 500);
        const bob = reduceMotion || !isPlaying ? 0 : Math.sin(t * 2.4) * 4;
        const figY = padY - 40 - liftFrac * 145 + bob;

        // Elevation Gantry Scale on Left (0m -> 500m)
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(46, 36);
        ctx.lineTo(46, padY);
        ctx.stroke();
        for (let m = 0; m <= 500; m += 100) {
          const my = padY - (m / 500) * 185;
          ctx.beginPath();
          ctx.moveTo(40, my);
          ctx.lineTo(52, my);
          ctx.stroke();
          ctx.fillStyle = '#94A3B8';
          ctx.font = '9px monospace';
          ctx.textAlign = 'right';
          ctx.fillText(`${m}m`, 37, my + 3);
        }

        // Metallic Launchpad
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(cx - 82, padY, 164, 12);
        ctx.strokeStyle = '#00E5FF';
        ctx.strokeRect(cx - 82, padY, 164, 12);

        // Dual Boot Volumetric Plasma Plumes
        const leftJet = Array.from({ length: 12 }, (_, i) => ({
          x: cx - 8 + Math.sin(t * 14 + i) * 1.5,
          y: figY + 20 + (i / 11) * Math.max(20, padY - (figY + 20)),
        }));
        const rightJet = Array.from({ length: 12 }, (_, i) => ({
          x: cx + 8 + Math.sin(t * 14 + i + 2) * 1.5,
          y: figY + 20 + (i / 11) * Math.max(20, padY - (figY + 20)),
        }));
        drawPhosphorCurve(ctx, leftJet, '#00E5FF', 2.2, 0.9);
        drawPhosphorCurve(ctx, rightJet, '#00E5FF', 2.2, 0.9);
        drawAdditiveGlowDot(ctx, cx, padY, 26 + (humanMassKg / 300) * 18, '0, 229, 255', 0.75);

        // Articulated Flight-Rig Suit Silhouette
        ctx.fillStyle = '#0D172B';
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, figY - 18, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(cx - 11, figY - 8, 22, 26);
        ctx.strokeRect(cx - 11, figY - 8, 22, 26);
        drawAdditiveGlowDot(ctx, cx, figY + 2, 10, '0, 229, 255', 1.0);

        // Upward F_lift vs Downward mg Vector Arrows
        const vecLen = 20 + (humanMassKg / 300) * 32;
        drawVectorArrow(ctx, cx - 44, figY + 6, cx - 44, figY + 6 - vecLen, '#00FF66', 2.0, 6);
        drawVectorArrow(ctx, cx - 26, figY + 6, cx - 26, figY + 6 + vecLen, '#EF4444', 2.0, 6);
        ctx.fillStyle = '#00FF66';
        ctx.font = '600 9px monospace';
        ctx.textAlign = 'right';
        ctx.fillText('F_lift', cx - 50, figY - 4);
        ctx.fillStyle = '#EF4444';
        ctx.fillText('mg', cx - 32, figY + 22);

        // Altitude Ruler Line & Readout
        ctx.strokeStyle = 'rgba(255, 230, 0, 0.55)';
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(cx + 42, figY);
        ctx.lineTo(cx + 42, padY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#FFE600';
        ctx.font = '600 10px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`h = ${liftHeightM} m`, cx + 50, (figY + padY) / 2);
        ctx.fillText(`m = ${humanMassKg} kg (${Math.round(humanWeightN)} N)`, cx + 50, figY + 2);
      } else {
        // Nanotech Armor Shield + Stefan-Boltzmann T⁴ Thermal Corona
        const heatRatio = Math.min(1, radiatorTempK / 1800);
        const rgbTuple = heatRatio > 0.65 ? '255, 110, 40' : heatRatio > 0.35 ? '251, 191, 36' : '0, 229, 255';
        const hexCol = heatRatio > 0.65 ? '#FB923C' : heatRatio > 0.35 ? '#FBBF24' : '#00E5FF';

        drawAdditiveGlowDot(ctx, cx, cy, 85 + heatRatio * 45 + pulse * 14, rgbTuple, 0.65 + heatRatio * 0.3);

        // Spinning Segmented Nanotech Concentric Lattice Rings
        for (let ring = 0; ring < 3; ring++) {
          const r = 42 + ring * 26;
          const pts: { x: number; y: number }[] = [];
          const base = t * (ring % 2 === 0 ? 0.55 : -0.55);
          for (let i = 0; i <= 28; i++) {
            const a = base + (i / 28) * Math.PI * 1.45;
            pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
          }
          drawPhosphorCurve(ctx, pts, hexCol, 2.0, 0.85);
        }

        // Outward Thermal Radiation Vectors T^4 + Incoming Kinetic Impact Shockwave Arrows (scaled by incomingImpactMj)
        for (let aIdx = 0; aIdx < 6; aIdx++) {
          const a = (aIdx / 6) * Math.PI * 2 + t * 0.3;
          const len = 18 + heatRatio * 34;
          drawVectorArrow(
            ctx,
            cx + Math.cos(a) * 54,
            cy + Math.sin(a) * 54,
            cx + Math.cos(a) * (54 + len),
            cy + Math.sin(a) * (54 + len),
            hexCol,
            1.6,
            5
          );
        }
        const impactNorm = Math.max(0.1, Math.min(1.0, incomingImpactMj / 120));
        const blastX = cx - 165 + ((t * (1.2 + impactNorm * 1.4)) % 1) * 72;
        drawVectorArrow(ctx, blastX - 28 * impactNorm - 18, cy, blastX, cy, '#FF0055', 2.2 + impactNorm * 2.2, 8);
        drawAdditiveGlowDot(ctx, cx - 94, cy, 10 + impactNorm * 26, '255, 0, 85', 0.35 + impactNorm * 0.55);
        ctx.fillStyle = '#FF6B8B';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`INCOMING ${incomingImpactMj} MJ`, 18, cy - 16);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${radiatedKw.toFixed(1)} kW T⁴ Radiated`, cx, cy + 4);
      }

      // Top Left Watermark
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`STARK INDUSTRIES × CERN CAD // MODULE: ${mode.toUpperCase()}`, 18, 22);
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      cleanupVis();
    };
  }, [
    mode,
    isPlaying,
    fuel,
    confinementT,
    powerDrawGw,
    beamEnergyGev,
    vacuumQuality,
    ionExhaustKms,
    massFlowGSec,
    incomingImpactMj,
    radiatorTempK,
    overheated,
    palladiumToxicityPct,
    plasmaContained,
    thrustNewtons,
    canHover,
    radiatedKw,
    humanMassKg,
    liftHeightM,
    humanWeightN,
    reduceMotion,
  ]);

  return (
    <div className="space-y-5">
      <Eli5Card
        title="How Tony Stark's Arc Reactor & Stark Tech Work (Real Physics Edition)"
        analogy="Think of Tony Stark's chest Arc Reactor as a shrunk-down nuclear fusion power plant trapped inside a donut-shaped magnetic bottle! Just like CERN's 8.33 Tesla magnets keep protons flying in a 27 km circle, 10 superconducting coils trap ultra-hot plasma inside a ring the size of a hockey puck."
        keyPoints={[
          'Arc Reactor = A magnetic tokamak ring (like ITER & CERN) converting fusion energy into 3 Gigawatts of electricity—enough to power an entire city!',
          'In Iron Man 2, Tony literally builds a CERN-style particle accelerator in his basement to smash atoms and synthesize a brand-new stable element!'
        ]}
        whatToTry="Switch between all 5 Stark Tech tabs below: Arc Reactor Core, Basement Accelerator, Repulsor Thrusters, Nanotech Shield, and Lift Human (Energy / kg)!"
        citationLabel="Magnetic Confinement, Relativistic Propulsion & Stefan-Boltzmann Thermal Physics"
      />

      {/* 4-Mode Stark Tech Switcher */}
      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          {[
            { id: 'reactor' as const, label: '1. Arc Reactor Core', icon: Zap },
            { id: 'accelerator' as const, label: '2. Basement Accelerator', icon: Atom },
            { id: 'repulsor' as const, label: '3. Repulsor Thrusters', icon: Flame },
            { id: 'nanotech' as const, label: '4. Nanotech & Heat Shield', icon: Cpu },
            { id: 'human-lift' as const, label: '5. Lift Human (Energy / kg)', icon: ArrowUp },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`px-3 py-2 border-2 border-black inline-flex items-center gap-1.5 cursor-pointer transition-colors duration-150 ${
                  active
                    ? 'bg-cern-cyan text-black font-semibold'
                    : 'bg-canvas-sub text-text-secondary hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        <FidelityBadge type="TOY" />
      </div>

      {/* Main 2-Column Interactive Stark Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Threshold Controls */}
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          {mode === 'reactor' && (
            <>
              <div className="space-y-2">
                <span className="text-xs font-mono font-semibold text-white block">
                  Reactor Core Fuel
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs font-mono">
                  {[
                    { id: 'palladium' as const, label: 'Palladium (Mk II)' },
                    { id: 'new-element' as const, label: 'New Element (Mk VI)' },
                    { id: 'dt-tokamak' as const, label: 'D-T Tokamak (Real)' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFuel(f.id)}
                      className={`py-2 px-2 border border-black cursor-pointer ${
                        fuel === f.id ? 'bg-cern-cyan text-black font-semibold' : 'bg-canvas-sub text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <ThresholdSlider
                label="Magnetic Confinement (B)"
                value={confinementT}
                min={2}
                max={18}
                step={0.2}
                unit="T"
                onChange={setConfinementT}
                thresholdValue={8.33}
                thresholdLabel="LHC 8.33 T"
                minLabel="2 T (Leak)"
                maxLabel="18 T (Stark)"
                zones={[
                  { upTo: 7.9, label: 'Plasma Leak', tone: 'critical', meaning: 'Too weak! Superhot plasma hits the reactor walls and melts the chest housing.' },
                  { upTo: 12.0, label: 'LHC/ITER Range', tone: 'nominal', meaning: 'Confines plasma cleanly inside the superconducting coil torus.' },
                  { upTo: 18.0, label: 'High-Field Core', tone: 'discovery', meaning: 'Extreme Nb₃Sn magnetic pressure—unlocks compact 3+ GW output!' },
                ]}
              />

              <ThresholdSlider
                label="Suit Power Draw"
                value={powerDrawGw}
                min={0.2}
                max={5.0}
                step={0.1}
                unit="GW"
                onChange={setPowerDrawGw}
                thresholdValue={3.0}
                thresholdLabel="3.0 GW Mark VI"
                minLabel="0.2 GW"
                maxLabel="5.0 GW"
                zones={[
                  { upTo: 1.5, label: 'Standby / Flight', tone: 'nominal', meaning: 'Smoothly powers suit telemetry, Jarvis HUD, and hover thrusters.' },
                  { upTo: 3.5, label: 'Combat & Unibeam', tone: 'caution', meaning: 'Full 3 Gigawatts/sec—equal to 3 large nuclear reactors in your chest!' },
                  { upTo: 5.0, label: 'Thermal Overload', tone: 'critical', meaning: 'Exceeds cooling loop! Waste heat would cook the suit without giant radiators.' },
                ]}
              />
            </>
          )}

          {mode === 'accelerator' && (
            <>
              <ThresholdSlider
                label="Basement Beam Energy"
                value={beamEnergyGev}
                min={0.2}
                max={5.0}
                step={0.1}
                unit="GeV"
                onChange={setBeamEnergyGev}
                thresholdValue={1.4}
                thresholdLabel="1.4 GeV ISOLDE"
                zones={[
                  { upTo: 1.0, label: 'Low Energy', tone: 'discovery', meaning: 'Protons bounce off the target’s electric field instead of synthesizing new nuclei.' },
                  { upTo: 3.5, label: 'Synthesis Window', tone: 'nominal', meaning: 'Matches CERN ISOLDE energies—shatters/fuses targets into brand-new elements!' },
                  { upTo: 5.0, label: 'Over-Energy', tone: 'caution', meaning: 'Needs massive concrete shielding against deadly radiation!' },
                ]}
              />

              <ThresholdSlider
                label="Pipe Vacuum Purity"
                value={vacuumQuality}
                min={10}
                max={100}
                step={2}
                unit="%"
                onChange={setVacuumQuality}
                thresholdValue={85}
                thresholdLabel="UHV Required"
                zones={[
                  { upTo: 79, label: 'Too Much Air', tone: 'critical', meaning: 'Movie goof fix: without vacuum pumps, the beam hits air molecules & fizzles out in centimeters!' },
                  { upTo: 100, label: 'CERN UHV', tone: 'nominal', meaning: 'Clean empty space inside the pipe—beam hits the triangular target cleanly!' },
                ]}
              />

              <Link
                href="/simulations?module=create-element"
                className="w-full py-2 px-3 bg-canvas-sub hover:bg-black text-cern-cyan border-2 border-black font-mono text-xs font-medium flex items-center justify-center gap-1.5"
              >
                <span>Open Full Create New Element Lab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}

          {mode === 'repulsor' && (
            <>
              <ThresholdSlider
                label="Plasma Exhaust Speed (vₑ)"
                value={ionExhaustKms}
                min={20}
                max={300}
                step={5}
                unit="km/s"
                onChange={setIonExhaustKms}
                thresholdValue={100}
                thresholdLabel="Hover Threshold"
                zones={[
                  { upTo: 80, label: 'Low Thrust', tone: 'caution', meaning: 'Not enough push yet to lift a 180 kg metal Iron Man suit off the ground.' },
                  { upTo: 220, label: 'Flight Capable', tone: 'nominal', meaning: 'Creates >1,765 Newtons of force—enough to hover and cruise like real ion engines on steroids!' },
                  { upTo: 300, label: 'Mach Burst', tone: 'discovery', meaning: 'Supersonic plasma jet requiring Megawatts of continuous Arc Reactor power.' },
                ]}
              />

              <ThresholdSlider
                label="Ion Mass Flow (ṁ)"
                value={massFlowGSec}
                min={5}
                max={60}
                step={1}
                unit="g/s"
                onChange={setMassFlowGSec}
                zones={[
                  { upTo: 20, label: 'Light Pulse', tone: 'discovery', meaning: 'Conserves onboard propellant while providing precision attitude steering.' },
                  { upTo: 60, label: 'Heavy Boost', tone: 'nominal', meaning: 'High-thrust burst for rapid takeoff & Unibeam recoil.' },
                ]}
              />
            </>
          )}

          {mode === 'nanotech' && (
            <>
              <ThresholdSlider
                label="Incoming Impact Energy"
                value={incomingImpactMj}
                min={5}
                max={120}
                step={5}
                unit="MJ"
                onChange={setIncomingImpactMj}
                thresholdValue={60}
                thresholdLabel="Armor Limit"
                zones={[
                  { upTo: 55, label: 'Absorbed', tone: 'nominal', meaning: 'Nanotech lattice spreads shockwaves evenly across the suit without bruising.' },
                  { upTo: 120, label: 'Heat Spike', tone: 'critical', meaning: 'Energy cannot be destroyed! Absorbing massive hits turns into deadly heat inside the suit.' },
                ]}
              />

              <ThresholdSlider
                label="Suit Radiator Temp (T)"
                value={radiatorTempK}
                min={350}
                max={1800}
                step={50}
                unit="K"
                onChange={setRadiatorTempK}
                thresholdValue={1100}
                thresholdLabel="Glow Threshold"
                zones={[
                  { upTo: 650, label: 'Safe Thermal', tone: 'nominal', meaning: 'Cool enough to wear comfortably—radiates ~5–15 kW like a glowing oven.' },
                  { upTo: 1200, label: 'Red Hot Armor', tone: 'caution', meaning: 'Armor glows bright orange—dumping heat via T⁴ Stefan-Boltzmann radiation!' },
                  { upTo: 1800, label: 'Meltdown Risk', tone: 'critical', meaning: 'Titanium-Gold alloy approaches melting point!' },
                ]}
              />
            </>
          )}

          {mode === 'human-lift' && (
            <>
              <ThresholdSlider
                label="Human + Gear Weight (m)"
                value={humanMassKg}
                min={20}
                max={300}
                step={5}
                unit="kg"
                onChange={setHumanMassKg}
                thresholdValue={180}
                thresholdLabel="180 kg Mk VII Suit"
                minLabel="20 kg Child"
                maxLabel="300 kg Heavy"
                zones={[
                  { upTo: 65, label: 'Light Payload', tone: 'discovery', meaning: `Needs ${Math.round(humanWeightN)} N upward push to float—~${airDroneHoverKw.toFixed(1)} kW with air rotors.` },
                  { upTo: 185, label: 'Human + Suit', tone: 'nominal', meaning: `Needs ${Math.round(humanWeightN).toLocaleString()} N to hover! Stark plasma exhaust uses ${starkPlasmaHoverMw.toFixed(1)} MW continuous.` },
                  { upTo: 300, label: 'Heavy Armor', tone: 'caution', meaning: `Hovering 300 kg via air rotors demands ~${airDroneHoverKw.toFixed(1)} kW (car-engine scale)!` },
                ]}
              />

              <ThresholdSlider
                label="Target Lift Height (h)"
                value={liftHeightM}
                min={1}
                max={500}
                step={5}
                unit="m"
                onChange={setLiftHeightM}
                thresholdValue={100}
                thresholdLabel="100 m Tower"
                minLabel="1 m Jump"
                maxLabel="500 m Skyscraper"
                zones={[
                  { upTo: 40, label: 'Building Climb', tone: 'nominal', meaning: `Pure lift energy = ${potentialEnergyKj.toFixed(1)} kJ (only ${foodKcal.toFixed(1)} food calories!).` },
                  { upTo: 500, label: 'Skyscraper Flight', tone: 'caution', meaning: `Pure climb work = ${potentialEnergyKj.toFixed(0)} kJ (${(potentialEnergyKj / 3600).toFixed(3)} kWh)—hovering in mid-air burns way more!` },
                ]}
              />

              {/* Live Power vs Weight (kg) SVG Graph */}
              <div className="p-2.5 bg-canvas-sub border border-black space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-text-muted">
                  <span>Hover Power vs Mass (20–300 kg)</span>
                  <span className="text-cern-cyan">Air Rotor (kW)</span>
                </div>
                <svg viewBox="0 0 280 96" className="w-full h-24 bg-[#040812] border border-black">
                  <path
                    d={Array.from({ length: 29 }, (_, idx) => {
                      const m = 20 + idx * 10;
                      const wN = m * 9.80665;
                      const kw = Math.sqrt(Math.pow(wN, 3) / (2 * 1.225 * 1.2)) / 1000;
                      const x = 14 + ((m - 20) / 280) * 252;
                      const y = 84 - Math.min(72, (kw / 100) * 72);
                      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                    }).join(' ')}
                    fill="none"
                    stroke="#00E5FF"
                    strokeWidth="2.2"
                  />
                  <circle
                    cx={14 + ((humanMassKg - 20) / 280) * 252}
                    cy={84 - Math.min(72, (airDroneHoverKw / 100) * 72)}
                    r="4.5"
                    fill="#FFE600"
                    stroke="#000"
                  />
                </svg>
              </div>
            </>
          )}

          <div className="p-3 bg-canvas-sub border border-black">
            <MathFormula
              tex={
                mode === 'reactor'
                  ? 'u_B = \\frac{B^2}{2\\mu_0}, \\qquad P_{\\text{elec}} = \\eta \\, \\dot{E}_{\\text{fusion}}'
                  : mode === 'accelerator'
                  ? 'E = \\gamma m c^2, \\qquad B\\rho = \\frac{p}{q}'
                  : mode === 'repulsor'
                  ? 'F = \\dot{m}\\,v_e, \\qquad P_{\\text{jet}} = \\tfrac{1}{2}\\dot{m}\\,v_e^2'
                  : mode === 'human-lift'
                  ? 'E_{\\text{lift}} = m g h, \\qquad P_{\\text{rotor}} = \\sqrt{\\frac{(mg)^3}{2\\rho A}}'
                  : 'P_{\\text{rad}} = \\varepsilon \\sigma A T^4'
              }
              displayMode
            />
          </div>
        </div>

        {/* Right: Live Holographic Viewport + Movie vs Physics Verifier */}
        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-black text-xs font-mono">
              <span className="text-white font-semibold">
                {mode === 'reactor' && 'Arc Reactor Toroidal Magnetic Confinement Chamber'}
                {mode === 'accelerator' && 'Basement Heavy-Ion Synthesis Beamline (UHV)'}
                {mode === 'repulsor' && 'Ionized Plasma Thruster & Mach Shock Chamber'}
                {mode === 'nanotech' && 'Nanotech Lattice & Stefan-Boltzmann Radiator'}
                {mode === 'human-lift' && 'Calibrated Vertical Propulsion & Energy-by-kg Rig'}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={triggerStarkPulse}
                  className="px-2.5 py-1 bg-cern-cyan hover:bg-sky-300 text-black font-semibold border border-black cursor-pointer inline-flex items-center gap-1"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Pulse System</span>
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

            <div className="border-2 border-black bg-[#03060D] overflow-hidden">
              <canvas ref={canvasRef} className="w-full h-[320px] block" />
            </div>

            {/* Live Status & Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
              <div className="p-2.5 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">
                  {mode === 'human-lift' ? 'Elevator Work (mgh)' : 'Magnetic Pressure'}
                </span>
                <span className="text-cern-cyan font-semibold">
                  {mode === 'human-lift' ? `${potentialEnergyKj.toFixed(1)} kJ` : `${Math.round(maxMagneticPressureAtm)} atm`}
                </span>
              </div>
              <div className="p-2.5 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">
                  {mode === 'human-lift' ? 'Hover Force Needed' : 'Repulsor Thrust'}
                </span>
                <span className="text-white font-semibold">
                  {mode === 'human-lift' ? `${Math.round(humanWeightN).toLocaleString()} N` : `${Math.round(thrustNewtons).toLocaleString()} N`}
                </span>
              </div>
              <div className="p-2.5 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">
                  {mode === 'human-lift' ? 'Air Jetpack Power' : 'Jet Power Needed'}
                </span>
                <span className="text-amber-300 font-semibold">
                  {mode === 'human-lift' ? `${airDroneHoverKw.toFixed(1)} kW` : `${repulsorPowerMw.toFixed(1)} MW`}
                </span>
              </div>
              <div className="p-2.5 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">
                  {mode === 'human-lift' ? 'Stark Plasma Hover' : 'Palladium Toxicity'}
                </span>
                <span className={`font-semibold ${mode === 'human-lift' ? 'text-cern-cyan' : palladiumToxicityPct > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {mode === 'human-lift' ? `${starkPlasmaHoverMw.toFixed(1)} MW` : `${palladiumToxicityPct}%`}
                </span>
              </div>
            </div>

            {/* Movie vs Real CERN Physics Verdict */}
            <div
              className={`p-3 border-2 border-black text-xs font-sans flex items-start gap-2 ${
                overheated || palladiumToxicityPct > 40 || (mode === 'accelerator' && vacuumQuality < 80)
                  ? 'bg-red-950/85 text-red-100'
                  : 'bg-emerald-950/85 text-emerald-100'
              }`}
            >
              {overheated || palladiumToxicityPct > 40 || (mode === 'accelerator' && vacuumQuality < 80) ? (
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <div>
                <strong className="font-mono block mb-0.5">
                  {mode === 'reactor' && fuel === 'palladium'
                    ? 'Warning: Palladium Core Poisoning Active!'
                    : mode === 'reactor' && overheated
                    ? 'Warning: Waste Heat Overload (>4.2 GW)!'
                    : mode === 'accelerator' && vacuumQuality < 80
                    ? 'Real Physics Check: Air Molecules Scatter the Beam!'
                    : 'Stark Tech Physics Check: Stable & Contained'}
                </strong>
                {mode === 'reactor' && (
                  <span>
                    A real 3 GW chest reactor produces enough waste heat to vaporize a room unless efficiency is near
                    100%—which is why Stark switched from Palladium to his synthesized New Element core and high-field
                    superconducting coils!
                  </span>
                )}
                {mode === 'accelerator' && (
                  <span>
                    Just like CERN’s Linac4 &amp; ISOLDE, hitting heavy targets really DOES synthesize new elements—but
                    only inside ultra-high vacuum pipes with strong steering magnets!
                  </span>
                )}
                {mode === 'repulsor' && (
                  <span>
                    Firing plasma at {ionExhaustKms} km/s gives {Math.round(thrustNewtons).toLocaleString()} N of lift
                    (requiring {repulsorPowerMw.toFixed(1)} MW)—well within a 3 GW Arc Reactor’s budget!
                  </span>
                )}
                {mode === 'nanotech' && (
                  <span>
                    Energy is always conserved: absorbing a {incomingImpactMj} MJ missile blast has to be radiated away as{' '}
                    {radiatedKw.toFixed(1)} kW of heat via Stefan-Boltzmann T⁴ cooling.
                  </span>
                )}
                {mode === 'human-lift' && (
                  <span>
                    Lifting {humanMassKg} kg up {liftHeightM} m takes only {potentialEnergyKj.toFixed(1)} kJ (just{' '}
                    {foodKcal.toFixed(1)} food Calories—half a samosa or croissant!). Hovering in empty air uses{' '}
                    {airDroneHoverKw.toFixed(1)} kW with air rotors, or {starkPlasmaHoverMw.toFixed(1)} MW with high-speed Stark plasma jets!
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black text-[11px] font-mono text-text-muted">
            <span>Compare with real CERN 16 T magnets &amp; 1.9 K cryogenics</span>
            <Link href="/simulations?module=arc-magnet" className="text-cern-cyan hover:underline flex items-center gap-1">
              <Play className="w-3 h-3" /> Open CERN Cryo Dipole HUD
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
