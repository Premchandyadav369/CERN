'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  calculateFlameAndBeerLambert,
  calculateLeChatelierEquilibrium,
  calculateOrganicMoleculeProperties,
  calculatePhaseDiagramAndColligative,
  type EquilibriumSystemId,
  type FlameMetalId,
  type OrganicFamilyId,
  type PhaseSubstanceId,
  type SubstituentGroupId,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawAxisChartFrame,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawGlassVessel,
  drawShadedSphere,
  drawVisibleSpectrumBar,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import { Flame, FlaskConical, Scale, Snowflake, Sparkles } from 'lucide-react';

export type AdvancedChemSubTab =
  | 'le-chatelier'
  | 'colligative-phase'
  | 'spectroscopy-flame'
  | 'organic-functional';

const FLAME_METALS_LIST: { id: FlameMetalId; label: string; col: string }[] = [
  { id: 'na', label: 'Na⁺ 589nm', col: '#FACC15' },
  { id: 'li', label: 'Li⁺ 671nm', col: '#EF4444' },
  { id: 'k', label: 'K⁺ 404nm', col: '#C084FC' },
  { id: 'cu', label: 'Cu²⁺ 515nm', col: '#10B981' },
  { id: 'ba', label: 'Ba²⁺ 553nm', col: '#84CC16' },
  { id: 'sr', label: 'Sr²⁺ 650nm', col: '#F43F5E' },
  { id: 'cs', label: 'Cs⁺ 455nm', col: '#6366F1' },
];

const SUB_ORDER: SubstituentGroupId[] = ['none', 'oh', 'cooh', 'nh2', 'cl'];

export const ChemistryAdvancedPanels: React.FC<{
  subTab: AdvancedChemSubTab;
  isPlaying: boolean;
}> = ({ subTab, isPlaying }) => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);

  // 6. Le Chatelier State
  const [eqSys, setEqSys] = useState<EquilibriumSystemId>('no2-dimer');
  const [eqTempK, setEqTempK] = useState<number>(320);
  const [eqPressAtm, setEqPressAtm] = useState<number>(15);
  const [reactLoad, setReactLoad] = useState<number>(1.0);
  const [prodLoad, setProdLoad] = useState<number>(1.0);

  const eqRes = useMemo(
    () =>
      calculateLeChatelierEquilibrium({
        system: eqSys,
        temperatureK: eqTempK,
        pressureAtm: eqPressAtm,
        reactantInjectionRatio: reactLoad,
        productInjectionRatio: prodLoad,
      }),
    [eqSys, eqTempK, eqPressAtm, reactLoad, prodLoad]
  );

  // 7. Phase Diagram & Colligative State
  const [phaseSub, setPhaseSub] = useState<PhaseSubstanceId>('h2o');
  const [phaseTempK, setPhaseTempK] = useState<number>(310);
  const [phasePressBar, setPhasePressBar] = useState<number>(1.0);
  const [soluteM, setSoluteM] = useState<number>(0.0);
  const [vantHoff, setVantHoff] = useState<number>(2);
  const phaseDragRef = useRef<boolean>(false);

  const phaseRes = useMemo(
    () =>
      calculatePhaseDiagramAndColligative({
        substance: phaseSub,
        temperatureK: phaseTempK,
        pressureBar: phasePressBar,
        soluteMolalityM: soluteM,
        vantHoffI: vantHoff,
      }),
    [phaseSub, phaseTempK, phasePressBar, soluteM, vantHoff]
  );

  // 8. Flame Test & Beer-Lambert State
  const [metal, setMetal] = useState<FlameMetalId>('cu');
  const [cuvConc, setCuvConc] = useState<number>(0.65);
  const [cuvPath, setCuvPath] = useState<number>(1.5);
  const [cuvEps, setCuvEps] = useState<number>(1.2);
  const [probeNm, setProbeNm] = useState<number>(535);

  const specRes = useMemo(
    () =>
      calculateFlameAndBeerLambert({
        metal,
        concentrationM: cuvConc,
        pathLengthCm: cuvPath,
        molarAbsorptivity: cuvEps,
        probeWavelengthNm: probeNm,
      }),
    [metal, cuvConc, cuvPath, cuvEps, probeNm]
  );

  // 9. Organic Functional Builder State
  const [orgFamily, setOrgFamily] = useState<OrganicFamilyId>('carboxylic-acid');
  const [chainC, setChainC] = useState<number>(2);
  const [subGroup, setSubGroup] = useState<SubstituentGroupId>('none');

  const orgRes = useMemo(
    () =>
      calculateOrganicMoleculeProperties({
        family: orgFamily,
        chainCarbons: chainC,
        ringSubstituent: subGroup,
      }),
    [orgFamily, chainC, subGroup]
  );

  // Refs for RAF loop
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const eqRef = useRef(eqRes);
  eqRef.current = eqRes;
  const phaseRef = useRef(phaseRes);
  phaseRef.current = phaseRes;
  const phaseInputsRef = useRef({ phaseTempK, phasePressBar, phaseSub, soluteM, vantHoff });
  phaseInputsRef.current = { phaseTempK, phasePressBar, phaseSub, soluteM, vantHoff };
  const specRef = useRef(specRes);
  specRef.current = specRes;
  const cuvConcRef = useRef(cuvConc);
  cuvConcRef.current = cuvConc;
  const orgRef = useRef({ orgRes, orgFamily, chainC, subGroup });
  orgRef.current = { orgRes, orgFamily, chainC, subGroup };

  const applyPhasePointer = useCallback((clientX: number, clientY: number, rect: DOMRect) => {
    const plotX = 46;
    const plotW = Math.max(120, Math.floor(rect.width * 0.54));
    const plotY = 44;
    const plotH = Math.max(120, rect.height - 102);
    const u = Math.max(0, Math.min(1, (clientX - rect.left - plotX) / plotW));
    const v = Math.max(0, Math.min(1, (clientY - rect.top - plotY) / plotH));
    // Temp 120K..720K across X, log10(P_bar) -3..+2.5 across Y
    const nextT = Math.round(120 + u * 600);
    const logP = 2.5 - v * 5.5;
    const nextP = Number(Math.max(0.001, Math.min(316, Math.pow(10, logP))).toFixed(3));
    setPhaseTempK(nextT);
    setPhasePressBar(nextP);
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      if (subTab === 'le-chatelier') {
        if (x < rect.width * 0.45) {
          setReactLoad((r) => Math.min(3.0, Number((r + 0.35).toFixed(2))));
        } else {
          setProdLoad((p) => Math.min(3.0, Number((p + 0.35).toFixed(2))));
        }
      } else if (subTab === 'colligative-phase') {
        phaseDragRef.current = true;
        applyPhasePointer(e.clientX, e.clientY, rect);
      } else if (subTab === 'spectroscopy-flame') {
        if (x < rect.width * 0.48) {
          const curIdx = FLAME_METALS_LIST.findIndex((m) => m.id === metal);
          setMetal(FLAME_METALS_LIST[(curIdx + 1) % FLAME_METALS_LIST.length].id);
        } else {
          const u = Math.max(0, Math.min(1, (x - rect.width * 0.52) / Math.max(60, rect.width * 0.44)));
          setProbeNm(Math.round(400 + u * 300));
        }
      } else if (subTab === 'organic-functional') {
        const cur = SUB_ORDER.indexOf(subGroup);
        setSubGroup(SUB_ORDER[(cur + 1) % SUB_ORDER.length]);
      }
    },
    [subTab, applyPhasePointer, metal, subGroup]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (subTab === 'colligative-phase' && phaseDragRef.current) {
        applyPhasePointer(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
      }
    },
    [subTab, applyPhasePointer]
  );

  const handlePointerUp = useCallback(() => {
    phaseDragRef.current = false;
  }, []);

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

      if (subTab === 'le-chatelier') {
        const eq = eqRef.current;
        const vesselW = width * 0.44;
        const vx = 18;
        const vy = 48;
        const vh = height - 86;

        // Tinted Equilibrium Reaction Bulb with Specular Glass Frame
        ctx.fillStyle = eq.colorHex;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.roundRect(vx, vy, vesselW, vh, 12);
        ctx.fill();
        ctx.globalAlpha = 1;
        drawGlassVessel(ctx, vx, vy, vesselW, vh, { ticks: 5, borderColor: '#00E5FF', radius: 12 });

        // Colliding Reactants (blue shaded) vs Products (emerald shaded) matching yield%
        const totalDots = 36;
        const prodCount = Math.round((eq.equilibriumYieldPct / 100) * totalDots);
        for (let i = 0; i < totalDots; i++) {
          const px = vx + 16 + Math.abs(Math.sin(t * 1.4 * (0.7 + (i % 5) * 0.1) + i * 2.1)) * (vesselW - 32);
          const py = vy + 16 + Math.abs(Math.cos(t * 1.3 * (0.7 + (i % 4) * 0.12) + i * 1.7)) * (vh - 32);
          const isProd = i < prodCount;
          drawAdditiveGlowDot(ctx, px, py, isProd ? 8 : 6, isProd ? '0, 255, 102' : '56, 189, 248', 0.45);
          drawShadedSphere(ctx, px, py, isProd ? 5.2 : 4.2, isProd ? '#00FF66' : '#38BDF8');
        }

        // Right pane: Q vs K Equilibrium Balance Needle + Yield Bars
        const rx = vesselW + 38;
        const rw = width - rx - 20;
        ctx.fillStyle = '#080E1A';
        ctx.fillRect(rx, vy, rw, vh);
        ctx.strokeStyle = 'rgba(0,229,255,0.4)';
        ctx.strokeRect(rx, vy, rw, vh);

        // Horizontal Q/K scale gauge at top
        const gx = rx + 20;
        const gw = rw - 40;
        const gy = vy + 28;
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(gx, gy, gw, 10);
        const qNorm = Math.max(0.04, Math.min(0.96, 0.5 + Math.log10(Math.max(0.01, eq.reactionQuotientQ / Math.max(1e-6, eq.keq))) * 0.25));
        ctx.fillStyle = '#00FF66';
        ctx.fillRect(gx + gw * 0.48, gy - 3, gw * 0.04, 16);
        ctx.fillStyle = '#FFE600';
        ctx.fillRect(gx + gw * qNorm - 3, gy - 5, 6, 20);
        ctx.fillStyle = '#CBD5E1';
        ctx.font = 'bold 9.5px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('← SHIFT LEFT      K_eq      SHIFT RIGHT →', gx + gw * 0.5, gy - 10);

        const rFrac = 1 - eq.equilibriumYieldPct / 100;
        const pFrac = eq.equilibriumYieldPct / 100;
        const barW = rw * 0.34;
        const maxBarH = vh - 118;

        // Reactants bar with subtle gradient
        const rg = ctx.createLinearGradient(0, vy + vh - 38 - rFrac * maxBarH, 0, vy + vh - 38);
        rg.addColorStop(0, '#38BDF8');
        rg.addColorStop(1, '#0369A1');
        ctx.fillStyle = rg;
        ctx.fillRect(rx + 26, vy + vh - 38 - rFrac * maxBarH, barW, rFrac * maxBarH);

        // Products bar with subtle gradient
        const pg = ctx.createLinearGradient(0, vy + vh - 38 - pFrac * maxBarH, 0, vy + vh - 38);
        pg.addColorStop(0, '#00FF66');
        pg.addColorStop(1, '#047857');
        ctx.fillStyle = pg;
        ctx.fillRect(rx + rw - 26 - barW, vy + vh - 38 - pFrac * maxBarH, barW, pFrac * maxBarH);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`Reactants ${(rFrac * 100).toFixed(0)}%`, rx + 26 + barW / 2, vy + vh - 18);
        ctx.fillText(`Products ${(pFrac * 100).toFixed(0)}%`, rx + rw - 26 - barW / 2, vy + vh - 18);

        drawCanvasTag(ctx, vx, 24, 'CLICK LEFT REACTANT / RIGHT PRODUCT TO SHOCK', '#00E5FF', 'left');
        drawCanvasTag(ctx, rx + rw / 2, 24, eq.shiftDirection, '#FFE600', 'center');
      } else if (subTab === 'colligative-phase') {
        const ph = phaseRef.current;
        const { phaseTempK: curT, phasePressBar: curP, soluteM: curM, vantHoff: curI } = phaseInputsRef.current;
        const plotX = 46;
        const plotW = Math.floor(width * 0.54);
        const plotY = 44;
        const plotH = height - 102;

        drawAxisChartFrame(
          ctx,
          plotX,
          plotY,
          plotW,
          plotH,
          [
            { frac: 0, label: '120' },
            { frac: 0.25, label: '270' },
            { frac: 0.5, label: '420' },
            { frac: 0.75, label: '570' },
            { frac: 1, label: '720' },
          ],
          [
            { frac: 0, label: '10⁻³' },
            { frac: 0.545, label: '1b' },
            { frac: 1, label: '300' },
          ],
          'Temperature T (K)',
          'log P (bar)'
        );

        const toPx = (tVal: number) => plotX + Math.max(0, Math.min(1, (tVal - 120) / 600)) * plotW;
        const toPy = (pVal: number) => {
          const lp = Math.log10(Math.max(0.001, pVal));
          return plotY + Math.max(0, Math.min(1, (2.5 - lp) / 5.5)) * plotH;
        };

        // Earth 1 bar horizontal dashed reference line
        const y1Bar = toPy(1.0);
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.beginPath();
        ctx.moveTo(plotX, y1Bar);
        ctx.lineTo(plotX + plotW, y1Bar);
        ctx.stroke();
        ctx.setLineDash([]);
        drawCanvasTag(ctx, plotX + plotW - 6, y1Bar - 10, '1 bar (Earth)', '#CBD5E1', 'right');

        // Shift triple/freezing/vaporization lines visually by colligative solute effect (visualized clearly on plot)
        const dTfShift = curI * 1.86 * curM * 3.0; // amplified gently for visual clarity on 120–720 K scale
        const dTbShift = curI * 0.512 * curM * 6.0;
        const tx = toPx(ph.tripleTempK - dTfShift);
        const ty = toPy(ph.triplePressBar);
        const cxPt = toPx(ph.critTempK + dTbShift);
        const cyPt = toPy(ph.critPressBar);

        // Supercritical fluid region
        const scGrad = ctx.createLinearGradient(cxPt, plotY, plotX + plotW, cyPt);
        scGrad.addColorStop(0, 'rgba(192, 132, 252, 0.28)');
        scGrad.addColorStop(1, 'rgba(192, 132, 252, 0.12)');
        ctx.fillStyle = scGrad;
        ctx.fillRect(cxPt, plotY, plotX + plotW - cxPt, cyPt - plotY);

        // Fusion line (Solid <-> Liquid)
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(ph.fusionNegSlope ? tx - 16 : tx + 22, plotY);
        ctx.stroke();

        // Vaporization curve (Triple -> Critical)
        ctx.strokeStyle = '#00FF66';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo((tx + cxPt) * 0.5, ty * 0.45 + cyPt * 0.55, cxPt, cyPt);
        ctx.stroke();

        // Sublimation curve
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(plotX + 6, plotY + plotH - 6);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Triple Point, Critical Point, and Active Crosshair
        drawAdditiveGlowDot(ctx, tx, ty, 7.5, '255, 230, 0', 0.92);
        drawCanvasTag(ctx, tx, ty + 14, 'TP', '#FFE600', 'center');
        drawAdditiveGlowDot(ctx, cxPt, cyPt, 8.5, '192, 132, 252', 0.95);
        drawCanvasTag(ctx, cxPt, cyPt + 14, 'CP', '#E9D5FF', 'center');

        const curX = toPx(curT);
        const curY = toPy(curP);
        ctx.strokeStyle = 'rgba(255,0,85,0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(curX, plotY);
        ctx.lineTo(curX, plotY + plotH);
        ctx.moveTo(plotX, curY);
        ctx.lineTo(plotX + plotW, curY);
        ctx.stroke();
        drawAdditiveGlowDot(ctx, curX, curY, 11, '255, 0, 85', 1.0);

        drawCanvasTag(ctx, plotX + 44, plotY + 26, 'SOLID', '#38BDF8', 'center');
        drawCanvasTag(ctx, Math.max(plotX + 86, (tx + cxPt) * 0.45), plotY + 46, 'LIQUID', '#00FF66', 'center');
        drawCanvasTag(ctx, (tx + cxPt) * 0.65, plotY + plotH - 22, 'GAS / VAPOR', '#F59E0B', 'center');
        drawCanvasTag(ctx, Math.min(plotX + plotW - 38, cxPt + 32), plotY + 18, 'SUPERCRIT', '#E9D5FF', 'center');

        // Right Pane: Animated Matter State Molecular Glass Chamber
        const boxX = plotX + plotW + 18;
        const boxW = width - boxX - 18;
        ctx.fillStyle = '#070B14';
        ctx.fillRect(boxX, plotY, boxW, plotH);
        drawGlassVessel(ctx, boxX, plotY, boxW, plotH, { ticks: 4, borderColor: '#00E5FF', radius: 6 });

        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 4; c++) {
            const idx = r * 4 + c;
            let mx = boxX + 28 + c * ((boxW - 56) / 3);
            let my = plotY + 45 + r * ((plotH - 90) / 4);
            if (ph.phase === 'SOLID (CRYSTAL)') {
              mx += Math.sin(t * 9 + idx) * 2.2;
              my += Math.cos(t * 8 + idx) * 2.2;
              // Crystal bond lattice lines
              if (c < 3) {
                ctx.strokeStyle = 'rgba(56,189,248,0.28)';
                ctx.beginPath();
                ctx.moveTo(mx, my);
                ctx.lineTo(boxX + 28 + (c + 1) * ((boxW - 56) / 3), my);
                ctx.stroke();
              }
            } else if (ph.phase === 'LIQUID') {
              mx = boxX + 20 + Math.abs(Math.sin(t * 1.1 + idx * 1.3)) * (boxW - 40);
              my = plotY + plotH * 0.4 + Math.abs(Math.cos(t * 1.2 + idx * 1.7)) * (plotH * 0.52);
            } else {
              mx = boxX + 16 + Math.abs(Math.sin(t * 2.6 + idx * 1.9)) * (boxW - 32);
              my = plotY + 16 + Math.abs(Math.cos(t * 2.4 + idx * 2.1)) * (plotH - 32);
            }
            const mHex =
              ph.phase === 'SUPERCRITICAL FLUID'
                ? '#C084FC'
                : ph.phase === 'SOLID (CRYSTAL)'
                  ? '#38BDF8'
                  : ph.phase === 'LIQUID'
                    ? '#00FF66'
                    : '#F59E0B';
            drawShadedSphere(ctx, mx, my, ph.phase === 'SUPERCRITICAL FLUID' ? 6.5 : 5.5, mHex);
          }
        }

        drawCanvasTag(ctx, plotX, 22, 'CLICK / DRAG PHASE MAP TO PROBE STATES', '#00E5FF', 'left');
        drawCanvasTag(ctx, boxX + boxW / 2, height - 18, ph.phase, '#FFE600', 'center');
      } else if (subTab === 'spectroscopy-flame') {
        const sp = specRef.current;
        const leftW = Math.floor(width * 0.47);

        // Left: Realistic Multi-Zone Bunsen Burner + True Visible Spectrum Bar
        const bx = leftW * 0.5;
        const baseY = 230;
        const metalGrad = ctx.createLinearGradient(bx - 12, 0, bx + 12, 0);
        metalGrad.addColorStop(0, '#334155');
        metalGrad.addColorStop(0.5, '#CBD5E1');
        metalGrad.addColorStop(1, '#1E293B');
        ctx.fillStyle = metalGrad;
        ctx.fillRect(bx - 12, baseY, 24, 52);
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.roundRect(bx - 32, baseY + 52, 64, 14, 3);
        ctx.fill();

        // Outer glowing element-colored flame plume
        const sway = Math.sin(t * 6.5) * 5.5;
        const sway2 = Math.cos(t * 4.8) * 3.5;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = sp.flameColorHex;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.moveTo(bx - 18, baseY);
        ctx.quadraticCurveTo(bx - 28 + sway, baseY - 76, bx + sway * 1.4, baseY - 152);
        ctx.quadraticCurveTo(bx + 28 + sway, baseY - 76, bx + 18, baseY);
        ctx.closePath();
        ctx.fill();

        // Inner incandescent hot blue core
        ctx.fillStyle = '#38BDF8';
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(bx - 9, baseY);
        ctx.quadraticCurveTo(bx - 10 + sway2, baseY - 36, bx + sway2, baseY - 62);
        ctx.quadraticCurveTo(bx + 10 + sway2, baseY - 36, bx + 9, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        // Rising glowing atomic ember sparks
        for (let e = 0; e < 6; e++) {
          const frac = (t * 0.9 + e * 0.17) % 1;
          const ex = bx + Math.sin(t * 4 + e * 2.1) * (10 + frac * 18);
          const ey = baseY - 40 - frac * 140;
          drawAdditiveGlowDot(ctx, ex, ey, 3.2 * (1 - frac * 0.5), '255, 255, 255', (1 - frac) * 0.7);
        }

        // True Continuous Rainbow Spectrum Backdrop + Sharp Emission Lines
        const specX = 20;
        const specW = leftW - 36;
        const specY = 308;
        ctx.fillStyle = '#030508';
        ctx.fillRect(specX, specY, specW, 38);
        drawVisibleSpectrumBar(ctx, specX, specY, specW, 38, 0.24);
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(specX, specY, specW, 38);
        sp.lines.forEach((line) => {
          const lx = specX + Math.max(0, Math.min(1, (line.wavelengthNm - 390) / 330)) * specW;
          ctx.save();
          ctx.shadowColor = line.colorHex;
          ctx.shadowBlur = 10;
          ctx.strokeStyle = line.colorHex;
          ctx.lineWidth = 2.6 * line.relIntensity + 1.2;
          ctx.beginPath();
          ctx.moveTo(lx, specY + 2);
          ctx.lineTo(lx, specY + 36);
          ctx.stroke();
          ctx.restore();
        });
        ctx.fillStyle = '#94A3B8';
        ctx.font = '9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('390 nm', specX, specY + 50);
        ctx.textAlign = 'center';
        ctx.fillText('550 nm', specX + specW * 0.5, specY + 50);
        ctx.textAlign = 'right';
        ctx.fillText('720 nm', specX + specW, specY + 50);

        // Right: Optical Bench Laser + Specular Glass Cuvette + Photodiode + Calibration Curve Thumbnail
        const rx = leftW + 18;
        const rw = width - rx - 18;
        const cuvx = rx + rw * 0.44 - 30;
        const cuvy = 102;
        const beamY = 152;

        // Emitter housing
        ctx.fillStyle = '#334155';
        ctx.fillRect(rx + 4, beamY - 12, 24, 24);
        // Incident laser beam (100% intensity)
        ctx.save();
        ctx.strokeStyle = sp.probeColorHex;
        ctx.shadowColor = sp.probeColorHex;
        ctx.shadowBlur = 12;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(rx + 28, beamY);
        ctx.lineTo(cuvx, beamY);
        ctx.stroke();
        ctx.restore();

        // Solution Cuvette with Specular Glass
        ctx.fillStyle = `rgba(192, 132, 252, ${sp.cuvetteOpacity})`;
        ctx.fillRect(cuvx, cuvy, 62, 102);
        drawGlassVessel(ctx, cuvx, cuvy, 62, 102, { ticks: 3, borderColor: '#E2E8F0', radius: 2 });

        // Attenuated transmitted laser beam
        ctx.save();
        ctx.strokeStyle = sp.probeColorHex;
        ctx.shadowColor = sp.probeColorHex;
        ctx.shadowBlur = 8;
        ctx.lineWidth = Math.max(1.0, 5 * (sp.transmittancePct / 100));
        ctx.globalAlpha = Math.max(0.22, sp.transmittancePct / 100);
        ctx.beginPath();
        ctx.moveTo(cuvx + 62, beamY);
        ctx.lineTo(rx + rw - 32, beamY);
        ctx.stroke();
        ctx.restore();

        // Detector photodiode box
        ctx.fillStyle = '#0F172A';
        ctx.strokeStyle = '#00FF66';
        ctx.lineWidth = 1.6;
        ctx.fillRect(rx + rw - 32, beamY - 14, 22, 28);
        ctx.strokeRect(rx + rw - 32, beamY - 14, 22, 28);

        // Beer-Lambert Calibration Thumbnail (A vs c)
        const tx0 = rx + 26;
        const ty0 = 242;
        const tw = rw - 42;
        const th = 78;
        ctx.fillStyle = 'rgba(5,10,20,0.85)';
        ctx.fillRect(tx0, ty0, tw, th);
        ctx.strokeStyle = 'rgba(0,229,255,0.35)';
        ctx.strokeRect(tx0, ty0, tw, th);
        // Dynamic Beer-Lambert Calibration Line: slope = ε·b so dot stays physically on A = εbc!
        const effectiveSlope = cuvConcRef.current > 0.001 ? sp.absorbance / cuvConcRef.current : 1.0;
        const maxC = 2.0;
        const maxA = 3.0;
        const endC = effectiveSlope * maxC > maxA ? maxA / effectiveSlope : maxC;
        const endA = Math.min(maxA, effectiveSlope * endC);
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx0, ty0 + th);
        ctx.lineTo(tx0 + (endC / maxC) * tw, ty0 + th - (endA / maxA) * (th - 8));
        ctx.stroke();
        const cxDot = tx0 + Math.min(1, cuvConcRef.current / maxC) * tw;
        const cyDot = ty0 + th - Math.min(1, sp.absorbance / maxA) * (th - 8);
        drawAdditiveGlowDot(ctx, cxDot, cyDot, 7, '255, 230, 0', 0.95);
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '9px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('Beer-Lambert A = εbc Linearity', tx0 + 6, ty0 + 12);

        drawCanvasTag(ctx, 18, 22, 'CLICK BURNER (SWAP METAL) · CLICK RIGHT (TUNE λ)', '#00E5FF', 'left');
        drawCanvasTag(
          ctx,
          rx + rw * 0.5,
          342,
          `A = ${sp.absorbance.toFixed(2)} · T = ${sp.transmittancePct.toFixed(1)}% · ${sp.linearRegimeValid ? 'LINEAR OK' : 'SATURATED!'}`,
          sp.linearRegimeValid ? '#FFE600' : '#FF0055',
          'center'
        );
      } else {
        // 9. Organic Skeletal Structure & Functional Groups (3D-Lit Nodes & Conjugated Halo!)
        const { orgRes: org, orgFamily: fam, chainC: cCount, subGroup: sub } = orgRef.current;
        const cx = width * 0.5;
        const cy = height * 0.5;

        if (fam === 'aromatic') {
          const rHex = 80;
          // Conjugated 6π electron cloud glow ring
          const cloudG = ctx.createRadialGradient(cx, cy, rHex * 0.28, cx, cy, rHex * 0.98);
          cloudG.addColorStop(0, 'rgba(255, 230, 0, 0.05)');
          cloudG.addColorStop(0.55, 'rgba(255, 230, 0, 0.20)');
          cloudG.addColorStop(1, 'rgba(0, 229, 255, 0)');
          ctx.fillStyle = cloudG;
          ctx.beginPath();
          ctx.arc(cx, cy, rHex * 0.98, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#00E5FF';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          for (let i = 0; i <= 6; i++) {
            const ang = (i * Math.PI) / 3 - Math.PI / 2;
            const px = cx + Math.cos(ang) * rHex;
            const py = cy + Math.sin(ang) * rHex;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          ctx.setLineDash([7, 5]);
          ctx.strokeStyle = '#FFE600';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(cx, cy, rHex * 0.62, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI) / 3 - Math.PI / 2;
            const vx = cx + Math.cos(ang) * rHex;
            const vy = cy + Math.sin(ang) * rHex;
            drawShadedSphere(ctx, vx, vy, 9, '#00E5FF');
            if (i !== 1 || sub === 'none') {
              const hx = cx + Math.cos(ang) * (rHex + 28);
              const hy = cy + Math.sin(ang) * (rHex + 28);
              ctx.strokeStyle = 'rgba(148,163,184,0.45)';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(vx, vy);
              ctx.lineTo(hx, hy);
              ctx.stroke();
              ctx.fillStyle = '#94A3B8';
              ctx.font = 'bold 10px monospace';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('H', hx, hy);
            }
          }

          if (sub !== 'none') {
            const ang = -Math.PI / 6;
            const vx = cx + Math.cos(ang) * rHex;
            const vy = cy + Math.sin(ang) * rHex;
            const sx = cx + Math.cos(ang) * (rHex + 66);
            const sy = cy + Math.sin(ang) * (rHex + 66);
            ctx.strokeStyle = '#00FF66';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(vx, vy);
            ctx.lineTo(sx, sy);
            ctx.stroke();
            drawAdditiveGlowDot(ctx, sx, sy, 18, '0, 255, 102', 0.45);
            drawShadedSphere(ctx, sx, sy, 13, '#00FF66');
            const lbl = sub === 'oh' ? '–OH' : sub === 'cooh' ? '–COOH' : sub === 'nh2' ? '–NH₂' : '–Cl';
            drawCanvasTag(ctx, sx + 18, sy, lbl, '#00FF66', 'left');
          }
        } else {
          // Zig-zag carbon skeleton chain
          const nNodes = fam === 'alkene' || fam === 'ester' ? Math.max(2, cCount) : cCount;
          const stepX = Math.min(62, (width - 220) / Math.max(1, nNodes));
          const startX = cx - ((nNodes - 1) * stepX) / 2 - 20;
          const pts: { x: number; y: number }[] = [];
          for (let i = 0; i < nNodes; i++) {
            pts.push({
              x: startX + i * stepX,
              y: cy + (i % 2 === 0 ? -24 : 24),
            });
          }

          ctx.strokeStyle = '#00E5FF';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          pts.forEach((p, i) => {
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          ctx.stroke();

          if (fam === 'alkene' && pts.length >= 2) {
            ctx.strokeStyle = '#FFE600';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y + 7);
            ctx.lineTo(pts[1].x, pts[1].y + 7);
            ctx.stroke();
          }

          pts.forEach((p, idx) => {
            drawAdditiveGlowDot(ctx, p.x, p.y, 12, '0, 229, 255', 0.35);
            drawShadedSphere(ctx, p.x, p.y, 9.5, '#00E5FF');
            drawCanvasTag(ctx, p.x, p.y + (idx % 2 === 0 ? -20 : 20), `C${idx + 1}`, '#94A3B8', 'center');
          });

          const last = pts[pts.length - 1];
          const fgText =
            fam === 'alcohol'
              ? '–OH'
              : fam === 'aldehyde'
                ? '=O (H)'
                : fam === 'carboxylic-acid'
                  ? '–COOH'
                  : fam === 'ester'
                    ? '–COO–C₂H₅'
                    : sub !== 'none'
                      ? `–${sub.toUpperCase()}`
                      : '';
          if (fgText) {
            ctx.strokeStyle = '#FF0055';
            ctx.lineWidth = 3.0;
            ctx.beginPath();
            ctx.moveTo(last.x, last.y);
            ctx.lineTo(last.x + 56, last.y - 16);
            ctx.stroke();
            if (fam === 'aldehyde' || fam === 'carboxylic-acid' || fam === 'ester') {
              ctx.strokeStyle = '#FFE600';
              ctx.lineWidth = 2.0;
              ctx.beginPath();
              ctx.moveTo(last.x, last.y + 6);
              ctx.lineTo(last.x + 56, last.y - 10);
              ctx.stroke();
            }
            drawAdditiveGlowDot(ctx, last.x + 56, last.y - 16, 18, '255, 0, 85', 0.45);
            drawShadedSphere(ctx, last.x + 56, last.y - 16, 13, '#FF0055');
            drawCanvasTag(ctx, last.x + 74, last.y - 16, fgText, '#FF99C8', 'left');
          }
        }

        drawCanvasTag(ctx, 18, 22, 'CLICK ANYWHERE ON MOLECULE TO SWAP SUBSTITUENT GROUP', '#00E5FF', 'left');
        drawCanvasTag(
          ctx,
          width * 0.5,
          height - 20,
          `${org.formulaString} · ${org.molarMassGmol.toFixed(2)} g/mol · BP ${org.estimatedBoilingC.toFixed(0)}°C`,
          '#FFE600',
          'center'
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

  return (
    <div className="space-y-6">
      {subTab === 'le-chatelier' && (
        <Eli5Card
          betContextId="chemistry-lab"
          title="ELI5: Le Chatelier’s Principle — How Molecules Push Back Against Stress"
          analogy="An equilibrium vessel hates being pushed around! Pump in extra reactant molecules or squeeze the gas pressure tighter, and the reaction shifts toward whichever side relieves that crowding; heat an endothermic flask up, and it eats the extra heat by flipping color!"
          whatToTry="Click the Left or Right side of the glass equilibrium vessel to inject spikes, or flip Temperature & Pressure!"
        />
      )}
      {subTab === 'colligative-phase' && (
        <Eli5Card
          betContextId="chemistry-lab"
          title="ELI5: Why Dry Ice Vanishes Without Melting & Why Road Salt Melts Winter Ice"
          analogy="Whether matter sits solid, liquid, gas, or weird Supercritical Fluid depends on the tug-of-war between heat jiggling molecules apart and pressure squishing them together. Stirring salt ions into water gets in the way of freezing crystals so ice melts colder—and boils hotter!"
          whatToTry="Click & drag directly across the Phase Map into the purple SUPERCRITICAL zone above 647K / 221 bar!"
        />
      )}
      {subTab === 'spectroscopy-flame' && (
        <Eli5Card
          betContextId="chemistry-lab"
          title="ELI5: Fireworks Flame Colors & Measuring Dye Darkness With Lasers"
          analogy="Each element’s electrons only hop between fixed quantum stair steps—so burning Copper flashes emerald-green photons while Sodium glows streetlamp yellow! Next door, shooting a laser through colored water shows Beer-Lambert’s Law: doubling molecules or cuvette width absorbs exponentially more beam light."
          whatToTry="Click the Bunsen Burner on the left to test metals, or click the right side to tune laser wavelength!"
        />
      )}
      {subTab === 'organic-functional' && (
        <Eli5Card
          betContextId="chemistry-lab"
          title="ELI5: Organic Carbon Backbones & How One Tiny Atom Group Changes Everything"
          analogy="Carbon chains form the skeleton of fuels, sugars, bananas, and medicines. Snapping just one –OH or –COOH functional badge onto a carbon skeleton turns flammable ethane gas into drinkable liquid alcohol or sour kitchen vinegar!"
          whatToTry="Click the molecule canvas to swap –OH / –COOH / –NH₂ / –Cl groups and watch boiling point jump!"
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-4">
          {subTab === 'le-chatelier' && (
            <>
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2">
                <span className="text-xs font-mono font-bold text-cern-cyan flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5" /> REVERSIBLE EQUILIBRIUM SYSTEM
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {(
                    [
                      ['no2-dimer', 'N₂O₄ (Colorless) ⇌ 2 NO₂ (Brown)'],
                      ['haber-nh3', 'N₂ + 3H₂ ⇌ 2NH₃ (Haber Ammonia)'],
                      ['cobalt-thermo', '[Co(H₂O)₆]²⁺ Pink ⇌ [CoCl₄]²⁻ Blue'],
                    ] as [EquilibriumSystemId, string][]
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setEqSys(id)}
                      className={`px-3 py-2 text-left font-mono text-xs border-2 border-black cursor-pointer ${
                        eqSys === id ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-text-secondary'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
                <ThresholdSlider
                  label="Reaction Temperature"
                  unit="K"
                  value={eqTempK}
                  min={250}
                  max={850}
                  step={10}
                  onChange={setEqTempK}
                  thresholdValue={450}
                  thresholdLabel="Van 't Hoff T"
                  zones={[
                    { upTo: 350, label: 'Cool Side', tone: 'nominal', meaning: `Keq = ${eqRes.keq.toExponential(2)}` },
                    { upTo: 850, label: 'High Heat', tone: 'caution', meaning: `${eqRes.deltaHKjMol > 0 ? 'Endothermic favors → products' : 'Exothermic pushes ← reactants'}` },
                  ]}
                />
                <ThresholdSlider
                  label="Total Confining Pressure"
                  unit="atm"
                  value={eqPressAtm}
                  min={1}
                  max={250}
                  step={5}
                  onChange={setEqPressAtm}
                  thresholdValue={50}
                  thresholdLabel="Compression"
                  zones={[{ upTo: 250, label: 'Pressure P', tone: 'discovery', meaning: `Δn_gas = ${eqRes.deltaNGas}` }]}
                />
                <ThresholdSlider
                  label="Reactant Stress Spike"
                  unit="×"
                  value={reactLoad}
                  min={0.4}
                  max={3.0}
                  step={0.1}
                  onChange={setReactLoad}
                  thresholdValue={1.0}
                  thresholdLabel="Balanced"
                  zones={[{ upTo: 3.0, label: 'Reactant Load', tone: 'nominal', meaning: 'Drives forward Q < K.' }]}
                />
                <ThresholdSlider
                  label="Product Stress Spike"
                  unit="×"
                  value={prodLoad}
                  min={0.4}
                  max={3.0}
                  step={0.1}
                  onChange={setProdLoad}
                  thresholdValue={1.0}
                  thresholdLabel="Balanced"
                  zones={[{ upTo: 3.0, label: 'Product Load', tone: 'caution', meaning: 'Drives reverse Q > K.' }]}
                />
              </div>
            </>
          )}

          {subTab === 'colligative-phase' && (
            <>
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2">
                <span className="text-xs font-mono font-bold text-sky-400 flex items-center gap-1.5">
                  <Snowflake className="w-3.5 h-3.5" /> SUBSTANCE PHASE DIAGRAM
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['h2o', 'Water H₂O'],
                      ['co2', 'Dry Ice CO₂'],
                      ['ch4', 'Methane CH₄'],
                    ] as [PhaseSubstanceId, string][]
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPhaseSub(id)}
                      className={`px-2 py-2 font-mono text-xs border-2 border-black cursor-pointer ${
                        phaseSub === id ? 'bg-sky-400 text-black font-bold' : 'bg-canvas-sub text-text-secondary'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
                <ThresholdSlider
                  label="Probe Temperature"
                  unit="K"
                  value={phaseTempK}
                  min={120}
                  max={720}
                  step={5}
                  onChange={setPhaseTempK}
                  thresholdValue={Math.round(phaseRes.critTempK)}
                  thresholdLabel="Tc Critical"
                  zones={[
                    { upTo: 273, label: 'Cold', tone: 'nominal', meaning: `${(phaseTempK - 273.15).toFixed(1)} °C` },
                    { upTo: 720, label: 'Hot / Supercrit', tone: 'critical', meaning: `${(phaseTempK - 273.15).toFixed(1)} °C` },
                  ]}
                />
                <ThresholdSlider
                  label="External Pressure"
                  unit="bar"
                  value={phasePressBar}
                  min={0.01}
                  max={300}
                  step={0.5}
                  onChange={setPhasePressBar}
                  thresholdValue={Math.round(phaseRes.critPressBar)}
                  thresholdLabel="Pc Critical"
                  zones={[{ upTo: 300, label: 'Compression', tone: 'discovery', meaning: `${phasePressBar.toFixed(1)} bar` }]}
                />
                <ThresholdSlider
                  label="Dissolved Salt Molality (Colligative)"
                  unit="mol/kg"
                  value={soluteM}
                  min={0}
                  max={6}
                  step={0.5}
                  onChange={setSoluteM}
                  thresholdValue={2}
                  thresholdLabel="Brine Salt"
                  zones={[
                    { upTo: 6, label: 'Freezing Drop', tone: 'caution', meaning: `ΔTf = -${phaseRes.deltaTfC.toFixed(1)} °C · ΔTb = +${phaseRes.deltaTbC.toFixed(1)} °C` },
                  ]}
                />
                <ThresholdSlider
                  label="Van 't Hoff Ion Factor i"
                  unit="ions"
                  value={vantHoff}
                  min={1}
                  max={3}
                  step={1}
                  onChange={setVantHoff}
                  thresholdValue={2}
                  thresholdLabel="NaCl = 2"
                  zones={[{ upTo: 3, label: '1 Sugar / 2 NaCl / 3 CaCl₂', tone: 'nominal', meaning: `i = ${vantHoff}` }]}
                />
              </div>
            </>
          )}

          {subTab === 'spectroscopy-flame' && (
            <>
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2">
                <span className="text-xs font-mono font-bold text-[#FFE600] flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" /> SELECT CATION FOR FLAME EMISSION TEST
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {FLAME_METALS_LIST.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMetal(m.id)}
                      className={`px-2 py-2 font-mono text-[11px] font-bold border-2 border-black cursor-pointer ${
                        metal === m.id ? 'bg-[#FFE600] text-black' : 'bg-canvas-sub text-text-secondary'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
                <ThresholdSlider
                  label="Laser Probe Wavelength"
                  unit="nm"
                  value={probeNm}
                  min={400}
                  max={700}
                  step={5}
                  onChange={setProbeNm}
                  thresholdValue={535}
                  thresholdLabel="Peak λ_max"
                  zones={[{ upTo: 700, label: 'Visible Spectrum', tone: 'discovery', meaning: `Color: ${specRes.probeColorHex}` }]}
                />
                <ThresholdSlider
                  label="Cuvette Solution Concentration (c)"
                  unit="M"
                  value={cuvConc}
                  min={0.05}
                  max={2.0}
                  step={0.05}
                  onChange={setCuvConc}
                  thresholdValue={1.0}
                  thresholdLabel="1.0 M"
                  zones={[{ upTo: 2.0, label: 'Absorbing Dye', tone: 'nominal', meaning: `Absorbance A = ${specRes.absorbance.toFixed(2)}` }]}
                />
                <ThresholdSlider
                  label="Cuvette Path Width (b)"
                  unit="cm"
                  value={cuvPath}
                  min={0.5}
                  max={5.0}
                  step={0.5}
                  onChange={setCuvPath}
                  thresholdValue={1.0}
                  thresholdLabel="Standard 1 cm"
                  zones={[{ upTo: 5.0, label: 'Path b', tone: 'nominal', meaning: 'Longer cell absorbs more photons.' }]}
                />
                <ThresholdSlider
                  label="Molar Absorptivity (ε)"
                  unit="L/mol·cm"
                  value={cuvEps}
                  min={0.2}
                  max={3.0}
                  step={0.2}
                  onChange={setCuvEps}
                  thresholdValue={1.5}
                  thresholdLabel="Chromophore"
                  zones={[{ upTo: 3.0, label: 'ε Strength', tone: 'caution', meaning: `Transmitted ${specRes.transmittancePct.toFixed(1)}%` }]}
                />
              </div>
            </>
          )}

          {subTab === 'organic-functional' && (
            <>
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2">
                <span className="text-xs font-mono font-bold text-[#00FF66] flex items-center gap-1.5">
                  <FlaskConical className="w-3.5 h-3.5" /> ORGANIC FUNCTIONAL FAMILY
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['alkane', 'Alkane (C–C)'],
                      ['alkene', 'Alkene (C=C)'],
                      ['alcohol', 'Alcohol (–OH)'],
                      ['aldehyde', 'Aldehyde (–CHO)'],
                      ['carboxylic-acid', 'Acid (–COOH)'],
                      ['ester', 'Fruity Ester (–COO–)'],
                      ['aromatic', 'Benzene 6π Ring'],
                    ] as [OrganicFamilyId, string][]
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setOrgFamily(id)}
                      className={`px-2.5 py-2 text-left font-mono text-[11px] border-2 border-black cursor-pointer ${
                        orgFamily === id ? 'bg-[#00FF66] text-black font-bold' : 'bg-canvas-sub text-text-secondary'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
                <ThresholdSlider
                  label="Carbon Backbone Chain Length"
                  unit="carbons"
                  value={chainC}
                  min={1}
                  max={8}
                  step={1}
                  onChange={setChainC}
                  thresholdValue={4}
                  thresholdLabel="Butane Cutoff"
                  zones={[
                    { upTo: 4, label: 'Light / Soluble', tone: 'nominal', meaning: orgRes.waterSolubility },
                    { upTo: 8, label: 'Heavy / Oily', tone: 'caution', meaning: `Mass ${orgRes.molarMassGmol.toFixed(1)} g/mol` },
                  ]}
                />
                <div className="space-y-1.5">
                  <span className="text-[11px] font-mono text-text-muted block">EXTRA SUBSTITUENT BADGE</span>
                  <div className="grid grid-cols-5 gap-1">
                    {SUB_ORDER.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSubGroup(s)}
                        className={`px-1.5 py-1.5 font-mono text-[10px] font-bold border border-black cursor-pointer ${
                          subGroup === s ? 'bg-cern-cyan text-black' : 'bg-canvas-sub text-text-secondary'
                        }`}
                      >
                        {s === 'none' ? 'Base' : s.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Canvas & Telemetry */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 bg-canvas-surface border-2 border-black shadow-[6px_6px_0px_#000] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="font-bold text-cern-cyan flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                {subTab === 'le-chatelier'
                  ? eqRes.systemLabel.toUpperCase()
                  : subTab === 'colligative-phase'
                    ? `${phaseRes.substanceName.toUpperCase()} · ${phaseRes.phase}`
                    : subTab === 'spectroscopy-flame'
                      ? `${specRes.metalLabel.toUpperCase()} · BEER-LAMBERT OPTICS`
                      : orgRes.iupacName.toUpperCase()}
              </span>
              <span className="text-text-muted">HiDPI 60 FPS Canvas</span>
            </div>

            <div className="relative w-full h-[380px] bg-[#05080F] border-2 border-black overflow-hidden">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="w-full h-full block cursor-crosshair touch-none"
                aria-label="Interactive advanced chemistry viewport"
              />
            </div>

            {/* Readout Tiles */}
            {subTab === 'le-chatelier' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-cern-cyan">EQUILIBRIUM K</div>
                  <div className="text-base font-bold text-white mt-0.5">{eqRes.keq.toExponential(2)}</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#00FF66]">YIELD %</div>
                  <div className="text-lg font-bold text-white">{eqRes.equilibriumYieldPct.toFixed(1)}%</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#FFE600]">SHIFT DIRECTION</div>
                  <div className="text-xs font-bold text-white mt-1">{eqRes.shiftDirection}</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-cern-magenta">ENTHALPY ΔH</div>
                  <div className="text-sm font-bold text-white mt-0.5">{eqRes.deltaHKjMol} kJ/mol</div>
                </div>
              </div>
            )}

            {subTab === 'colligative-phase' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-sky-400">CURRENT PHASE</div>
                  <div className="text-xs font-bold text-white mt-1">{phaseRes.phase}</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#00FF66]">FREEZE / MELT</div>
                  <div className="text-base font-bold text-white">{phaseRes.freezingPointC.toFixed(1)} °C</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#FFE600]">1 BAR BOIL / SUB</div>
                  <div className="text-base font-bold text-white">{phaseRes.boilingPointC.toFixed(1)} °C</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-purple-300">CRITICAL PT</div>
                  <div className="text-xs font-bold text-white mt-1">
                    {phaseRes.critTempK.toFixed(0)}K / {phaseRes.critPressBar.toFixed(0)}b
                  </div>
                </div>
              </div>
            )}

            {subTab === 'spectroscopy-flame' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#FFE600]">PEAK EMISSION</div>
                  <div className="text-base font-bold text-white">{specRes.dominantWavelengthNm.toFixed(1)} nm</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-cern-cyan">PHOTON ENERGY</div>
                  <div className="text-base font-bold text-white">{specRes.dominantPhotonEv.toFixed(2)} eV</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-purple-300">ABSORBANCE A</div>
                  <div className="text-base font-bold text-white">{specRes.absorbance.toFixed(2)}</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#00FF66]">TRANSMITTANCE</div>
                  <div className="text-base font-bold text-white">{specRes.transmittancePct.toFixed(1)}%</div>
                </div>
              </div>
            )}

            {subTab === 'organic-functional' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-cern-cyan">FORMULA</div>
                  <div className="text-base font-bold text-white">{orgRes.formulaString}</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#00FF66]">MOLAR MASS</div>
                  <div className="text-base font-bold text-white">{orgRes.molarMassGmol.toFixed(2)} g/mol</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#FFE600]">EST. BOILING PT</div>
                  <div className="text-base font-bold text-white">{orgRes.estimatedBoilingC.toFixed(0)} °C</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-sky-400">H-BOND / WATER</div>
                  <div className="text-[11px] font-bold text-white mt-0.5">{orgRes.waterSolubility}</div>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2">
            {subTab === 'le-chatelier' && <MathFormula tex={eqRes.reactionTex + ',\\quad \\ln\\frac{K_2}{K_1} = -\\frac{\\Delta H^\\circ}{R}\\left(\\frac{1}{T_2}-\\frac{1}{T_1}\\right)'} />}
            {subTab === 'colligative-phase' && <MathFormula tex="\Delta T_f = -i K_f m,\qquad \Delta T_b = +i K_b m,\qquad \ln\frac{P_2}{P_1} = -\frac{\Delta H_{\text{vap}}}{R}\left(\frac{1}{T_2}-\frac{1}{T_1}\right)" />}
            {subTab === 'spectroscopy-flame' && <MathFormula tex="E_{\text{photon}} = \frac{hc}{\lambda},\qquad A = \varepsilon\, b\, c = -\log_{10}\left(\frac{I}{I_0}\right)" />}
            {subTab === 'organic-functional' && (
              <div className="text-xs font-mono text-text-secondary">
                <strong className="text-[#00FF66]">{orgRes.functionalTag}:</strong> {orgRes.aromaOrRole} (H-donors:{' '}
                {orgRes.hBondDonors}, acceptors: {orgRes.hBondAcceptors}).
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
