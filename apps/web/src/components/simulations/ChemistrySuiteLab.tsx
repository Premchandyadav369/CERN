'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ACID_ANALYTES,
  calculateAcidBaseTitration,
  calculateGalvanicCell,
  calculateGasLawPiston,
  calculateMolecularStructure,
  calculateReactionKinetics,
  HALF_CELLS,
  MOLECULE_PRESETS,
  type AcidAnalyteId,
  type GasSpeciesId,
  type HalfCellId,
  type IndicatorId,
  type KineticsPresetId,
  type MoleculePresetId,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawAxisChartFrame,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawGlassVessel,
  drawPhosphorCurve,
  drawShadedSphere,
  drawVectorArrow,
  drawVisibleSpectrumBar,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import {
  ChemistryAdvancedPanels,
  type AdvancedChemSubTab,
} from '@/components/simulations/ChemistryAdvancedPanels';
import {
  Atom,
  BatteryCharging,
  Droplets,
  Flame,
  FlaskConical,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Scale,
  Snowflake,
  Sparkles,
  Sun,
  type LucideIcon,
} from 'lucide-react';

export type ChemistrySubTab =
  | 'acids-bases'
  | 'kinetics-arrhenius'
  | 'vsepr-bonding'
  | 'gas-laws'
  | 'electrochemistry-redox'
  | AdvancedChemSubTab;

const CHEM_TABS: { id: ChemistrySubTab; label: string; icon: LucideIcon }[] = [
  { id: 'acids-bases', label: '1. Acid-Base pH & Titration Beaker', icon: FlaskConical },
  { id: 'kinetics-arrhenius', label: '2. Collision Kinetics & Catalysts', icon: Flame },
  { id: 'vsepr-bonding', label: '3. 3D VSEPR Shapes & Bond Polarity', icon: Atom },
  { id: 'gas-laws', label: '4. Real vs. Ideal Gas Piston', icon: Gauge },
  { id: 'electrochemistry-redox', label: '5. Galvanic Battery & Nernst Cell', icon: BatteryCharging },
  { id: 'le-chatelier', label: '6. Le Chatelier Equilibrium', icon: Scale },
  { id: 'colligative-phase', label: '7. Phase Diagrams & Salt Shift', icon: Snowflake },
  { id: 'spectroscopy-flame', label: '8. Flame Test & Beer-Lambert', icon: Sun },
  { id: 'organic-functional', label: '9. Organic Groups & Chains', icon: Sparkles },
];

const isAdvancedTab = (tab: ChemistrySubTab): tab is AdvancedChemSubTab =>
  tab === 'le-chatelier' ||
  tab === 'colligative-phase' ||
  tab === 'spectroscopy-flame' ||
  tab === 'organic-functional';

const ACID_LIST = Object.values(ACID_ANALYTES);
const INDICATORS: { id: IndicatorId; label: string }[] = [
  { id: 'phenolphthalein', label: 'Phenolphthalein (Pink Base)' },
  { id: 'bromothymol', label: 'Bromothymol Blue (Y→G→B)' },
  { id: 'methyl-orange', label: 'Methyl Orange (Red Acid)' },
  { id: 'universal', label: 'Universal Rainbow Dye' },
];
const HALF_CELL_ORDER: HalfCellId[] = ['li', 'mg', 'zn', 'fe', 'h2', 'cu', 'ag', 'au'];

export const ChemistrySuiteLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [subTab, setSubTabState] = useState<ChemistrySubTab>('acids-bases');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sub = new URLSearchParams(window.location.search).get('sub') as ChemistrySubTab | null;
    if (sub && CHEM_TABS.some((t) => t.id === sub)) {
      setSubTabState(sub);
    }
  }, []);

  const setSubTab = (id: ChemistrySubTab) => {
    setSubTabState(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('module', 'chemistry-lab');
      url.searchParams.set('sub', id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  // --- 1. Acid-Base state ---
  const [analyte, setAnalyte] = useState<AcidAnalyteId>('acetic');
  const [indicator, setIndicator] = useState<IndicatorId>('phenolphthalein');
  const [acidVolMl, setAcidVolMl] = useState<number>(25);
  const [acidMol, setAcidMol] = useState<number>(0.15);
  const [baseAddedMl, setBaseAddedMl] = useState<number>(12.5);
  const [chemStyle, setChemStyle] = useState<'dark' | 'blueprint' | 'vox'>('dark');
  const baseMol = 0.15;

  const titration = useMemo(
    () =>
      calculateAcidBaseTitration({
        analyte,
        indicator,
        acidVolumeMl: acidVolMl,
        acidMolarity: acidMol,
        baseMolarity: baseMol,
        baseAddedMl,
      }),
    [analyte, indicator, acidVolMl, acidMol, baseAddedMl]
  );

  // --- 2. Kinetics & Catalysis state ---
  const [kineticsPreset, setKineticsPreset] = useState<KineticsPresetId>('peroxide-o2');
  const [tempK, setTempK] = useState<number>(420);
  const [baseEa, setBaseEa] = useState<number>(75);
  const [catPct, setCatPct] = useState<number>(38);
  const [reactConc, setReactConc] = useState<number>(1.2);
  const particleBurstRef = useRef<number>(0);

  const kinetics = useMemo(
    () =>
      calculateReactionKinetics({
        preset: kineticsPreset,
        temperatureK: tempK,
        activationEnergyKjMol: baseEa,
        catalystReductionPct: catPct,
        reactantMolarity: reactConc,
      }),
    [kineticsPreset, tempK, baseEa, catPct, reactConc]
  );

  // --- 3. VSEPR 3D Molecule & Polarity state ---
  const [molPreset, setMolPreset] = useState<MoleculePresetId>('h2o');
  const [customBonds, setCustomBonds] = useState<number>(4);
  const [customLones, setCustomLones] = useState<number>(0);
  const [chiCenter, setChiCenter] = useState<number>(2.55);
  const [chiOuter, setChiOuter] = useState<number>(3.44);
  const rotRef = useRef<{ yaw: number; pitch: number; dragging: boolean; lastX: number; lastY: number }>({
    yaw: 0.45,
    pitch: 0.28,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const molecule = useMemo(
    () =>
      calculateMolecularStructure({
        preset: molPreset,
        bondingDomains: customBonds,
        lonePairs: customLones,
        centerElectronegativity: chiCenter,
        outerElectronegativity: chiOuter,
      }),
    [molPreset, customBonds, customLones, chiCenter, chiOuter]
  );

  // --- 4. Real vs Ideal Gas Piston state ---
  const [gasSpecies, setGasSpecies] = useState<GasSpeciesId>('co2');
  const [gasVolumeL, setGasVolumeL] = useState<number>(2.4);
  const [gasTempK, setGasTempK] = useState<number>(300);
  const [gasMoles, setGasMoles] = useState<number>(1.2);
  const pistonDragRef = useRef<boolean>(false);

  const gasResult = useMemo(
    () =>
      calculateGasLawPiston({
        gas: gasSpecies,
        volumeLiters: gasVolumeL,
        temperatureK: gasTempK,
        molesN: gasMoles,
      }),
    [gasSpecies, gasVolumeL, gasTempK, gasMoles]
  );

  // --- 5. Galvanic Battery & Nernst state ---
  const [leftCell, setLeftCell] = useState<HalfCellId>('zn');
  const [rightCell, setRightCell] = useState<HalfCellId>('cu');
  const [leftMolar, setLeftMolar] = useState<number>(1.0);
  const [rightMolar, setRightMolar] = useState<number>(1.0);
  const [cellTempK, setCellTempK] = useState<number>(298);
  const [loadOhms, setLoadOhms] = useState<number>(10);

  const cellResult = useMemo(
    () =>
      calculateGalvanicCell({
        leftCell,
        rightCell,
        leftIonMolarity: leftMolar,
        rightIonMolarity: rightMolar,
        temperatureK: cellTempK,
        loadOhms,
      }),
    [leftCell, rightCell, leftMolar, rightMolar, cellTempK, loadOhms]
  );

  // Refs for RAF rendering loop
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const titrationRef = useRef(titration);
  titrationRef.current = titration;
  const kineticsRef = useRef(kinetics);
  kineticsRef.current = kinetics;
  const moleculeRef = useRef(molecule);
  moleculeRef.current = molecule;
  const gasRef = useRef(gasResult);
  gasRef.current = gasResult;
  const gasInputsRef = useRef({ gasVolumeL, gasTempK, gasMoles });
  gasInputsRef.current = { gasVolumeL, gasTempK, gasMoles };
  const cellRef = useRef(cellResult);
  cellRef.current = cellResult;
  const cellSelRef = useRef({ leftCell, rightCell });
  cellSelRef.current = { leftCell, rightCell };
  const concRef = useRef(reactConc);
  concRef.current = reactConc;
  const baseEaRef = useRef(baseEa);
  baseEaRef.current = baseEa;
  const tempKRef = useRef(tempK);
  tempKRef.current = tempK;
  const baseAddedRef = useRef(baseAddedMl);
  baseAddedRef.current = baseAddedMl;

  // Pointer interaction dispatcher for all 5 sub-tabs!
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = e.currentTarget;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const w = Math.max(300, rect.width);

      if (subTab === 'acids-bases') {
        const rightX = w * 0.43;
        if (x >= rightX && x <= w - 16) {
          const maxPlotMl = titrationRef.current.curve[titrationRef.current.curve.length - 1]?.vBaseMl ?? 50;
          const u = Math.max(0, Math.min(1, (x - rightX) / Math.max(20, w - 24 - rightX)));
          setBaseAddedMl(Number((u * maxPlotMl).toFixed(1)));
        } else {
          // Clicking flask adds a 1 mL drop of NaOH!
          setBaseAddedMl((v) => Math.min(60, Number((v + 1.0).toFixed(1))));
        }
      } else if (subTab === 'kinetics-arrhenius') {
        particleBurstRef.current = Math.min(18, particleBurstRef.current + 6);
      } else if (subTab === 'vsepr-bonding') {
        rotRef.current.dragging = true;
        rotRef.current.lastX = x;
        rotRef.current.lastY = y;
      } else if (subTab === 'gas-laws') {
        pistonDragRef.current = true;
        const normY = Math.max(0.05, Math.min(0.92, (y - 46) / 290));
        // Higher piston (smaller y) = larger Volume!
        const nextVol = 0.4 + (1 - normY) * 11.6;
        setGasVolumeL(Number(nextVol.toFixed(2)));
      } else if (subTab === 'electrochemistry-redox') {
        if (x < w * 0.48) {
          const idx = (HALF_CELL_ORDER.indexOf(leftCell) + 1) % HALF_CELL_ORDER.length;
          setLeftCell(HALF_CELL_ORDER[idx]);
        } else {
          const idx = (HALF_CELL_ORDER.indexOf(rightCell) + 1) % HALF_CELL_ORDER.length;
          setRightCell(HALF_CELL_ORDER[idx]);
        }
      }
    },
    [subTab, leftCell, rightCell]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (subTab === 'vsepr-bonding' && rotRef.current.dragging) {
        const dx = x - rotRef.current.lastX;
        const dy = y - rotRef.current.lastY;
        rotRef.current.yaw += dx * 0.012;
        rotRef.current.pitch = Math.max(-1.4, Math.min(1.4, rotRef.current.pitch + dy * 0.012));
        rotRef.current.lastX = x;
        rotRef.current.lastY = y;
      } else if (subTab === 'gas-laws' && pistonDragRef.current) {
        const normY = Math.max(0.05, Math.min(0.92, (y - 46) / 290));
        const nextVol = 0.4 + (1 - normY) * 11.6;
        setGasVolumeL(Number(nextVol.toFixed(2)));
      }
    },
    [subTab]
  );

  const handlePointerUp = useCallback(() => {
    rotRef.current.dragging = false;
    pistonDragRef.current = false;
  }, []);

  useEffect(() => {
    if (isAdvancedTab(subTab)) return;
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
      if (isPlaying && !reduceMotion) t += 0.03;

      const targetW = Math.max(320, Math.floor(container.clientWidth));
      const targetH = 380;
      const setup = setupHiDpiCanvas(canvas, targetW, targetH);
      if (!setup) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      const { ctx, width, height } = setup;

      drawCernGridBackdrop(ctx, width, height, { gridStep: 28, showCrosshair: true });

      if (subTab === 'acids-bases') {
        const tit = titrationRef.current;
        const leftW = Math.floor(width * 0.41);
        const rightX = Math.floor(width * 0.46);
        const plotW = width - rightX - 24;

        // Left pane: Glass Burette + Specular Erlenmeyer Flask + Magnetic Stirrer + pH Rainbow Strip
        const flaskX = leftW * 0.5 + 8;
        const flaskBottom = height - 68;
        const liquidHeight = 76 + Math.min(82, baseAddedRef.current * 1.4);

        // Lab stand rod behind burette
        ctx.fillStyle = '#334155';
        ctx.fillRect(flaskX - 58, 34, 6, flaskBottom - 30);
        ctx.fillRect(flaskX - 78, flaskBottom + 2, 156, 8);
        ctx.fillRect(flaskX - 52, 54, 42, 4);

        // Burette glass tube with tick marks & valve
        drawGlassVessel(ctx, flaskX - 8, 36, 16, 62, { ticks: 5, radius: 2, lip: true });
        ctx.fillStyle = '#00E5FF';
        ctx.globalAlpha = 0.42;
        ctx.fillRect(flaskX - 6, 44, 12, 52);
        ctx.globalAlpha = 1;
        // Stopcock valve
        ctx.fillStyle = '#FFE600';
        ctx.fillRect(flaskX - 13, 88, 26, 5);
        // Falling titrant drip droplet with subtle elongation
        const dropFrac = (t * 1.35) % 1;
        const dropY = 98 + dropFrac * (flaskBottom - liquidHeight - 98);
        if (baseAddedRef.current > 0 && dropY < flaskBottom - liquidHeight + 4) {
          drawAdditiveGlowDot(ctx, flaskX, dropY, 5.5, '0, 229, 255', 0.92);
          ctx.fillStyle = '#7DD3FC';
          ctx.beginPath();
          ctx.ellipse(flaskX, dropY, 2.5, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Colored solution inside Erlenmeyer Flask with wavy meniscus
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(flaskX - 18, 128);
        ctx.lineTo(flaskX - 74, flaskBottom - 2);
        ctx.lineTo(flaskX + 74, flaskBottom - 2);
        ctx.lineTo(flaskX + 18, 128);
        ctx.closePath();
        ctx.clip();

        const topLiquidY = flaskBottom - liquidHeight;
        const liqGrad = ctx.createLinearGradient(flaskX, topLiquidY, flaskX, flaskBottom);
        liqGrad.addColorStop(0, tit.indicatorColorHex);
        liqGrad.addColorStop(1, '#0F172A');
        ctx.fillStyle = liqGrad;
        ctx.globalAlpha = 0.82;
        ctx.beginPath();
        ctx.moveTo(flaskX - 82, topLiquidY);
        for (let sx = -80; sx <= 80; sx += 8) {
          const wave = Math.sin(t * 5.2 + sx * 0.1) * (baseAddedRef.current > 0 ? 2.6 : 1.0);
          ctx.lineTo(flaskX + sx, topLiquidY + wave);
        }
        ctx.lineTo(flaskX + 82, flaskBottom + 6);
        ctx.lineTo(flaskX - 82, flaskBottom + 6);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;

        // Meniscus specular highlight
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(flaskX - 76, topLiquidY);
        ctx.lineTo(flaskX + 76, topLiquidY);
        ctx.stroke();

        // Swirling H+ (crimson) and OH- (cyan) ions
        const hRatio = Math.max(0.08, Math.min(0.95, 1 - tit.ph / 14));
        for (let i = 0; i < 18; i++) {
          const ang = t * 2.1 + i * 1.1;
          const swirlR = 14 + (i % 4) * 11;
          const ix = flaskX + Math.sin(ang + i) * swirlR;
          const iy = flaskBottom - 18 - ((i * 11 + Math.cos(t * 1.4 + i) * 10) % Math.max(18, liquidHeight - 28));
          const isAcidIon = i / 18 < hRatio;
          drawAdditiveGlowDot(ctx, ix, iy, 4.5, isAcidIon ? '255, 50, 95' : '0, 229, 255', 0.88);
        }

        // Spinning PTFE magnetic stir bar at flask floor
        const barSpan = 16 * Math.abs(Math.cos(t * 8));
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(flaskX - barSpan - 4, flaskBottom - 9, barSpan * 2 + 8, 5, 3);
        ctx.fill();
        ctx.restore();

        // Crisp Erlenmeyer glass outline, lip & volumetric ticks
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.82)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(flaskX - 22, 128);
        ctx.lineTo(flaskX - 18, 128);
        ctx.lineTo(flaskX - 76, flaskBottom);
        ctx.lineTo(flaskX + 76, flaskBottom);
        ctx.lineTo(flaskX + 18, 128);
        ctx.lineTo(flaskX + 22, 128);
        ctx.stroke();
        // Diagonal specular reflection on glass
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(flaskX - 14, 146);
        ctx.lineTo(flaskX - 58, flaskBottom - 18);
        ctx.stroke();

        // Continuous pH 0–14 Spectrum Indicator Strip beneath flask
        const stripW = 152;
        const stripX = flaskX - stripW * 0.5;
        const stripY = flaskBottom + 18;
        const phGrad = ctx.createLinearGradient(stripX, stripY, stripX + stripW, stripY);
        phGrad.addColorStop(0.0, '#EF4444');
        phGrad.addColorStop(0.28, '#F97316');
        phGrad.addColorStop(0.45, '#FACC15');
        phGrad.addColorStop(0.50, '#10B981');
        phGrad.addColorStop(0.72, '#06B6D4');
        phGrad.addColorStop(1.0, '#8B5CF6');
        ctx.fillStyle = phGrad;
        ctx.fillRect(stripX, stripY, stripW, 7);
        const phCursorX = stripX + (tit.ph / 14) * stripW;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(phCursorX - 1.5, stripY - 3, 3, 13);

        drawCanvasTag(ctx, 16, 22, 'CLICK FLASK (+1 mL NaOH)', '#00E5FF', 'left');
        drawCanvasTag(
          ctx,
          flaskX,
          height - 16,
          `pH ${tit.ph.toFixed(2)} · ${tit.indicatorColorLabel.toUpperCase()}`,
          '#FFE600',
          'center'
        );

        // Right pane: Calibrated Titration Curve + Derivative dpH/dV Equivalence Glow
        const plotTop = 44;
        const plotH = height - 102;
        const curve = tit.curve;
        const maxMl = curve[curve.length - 1]?.vBaseMl ?? 50;

        drawAxisChartFrame(
          ctx,
          rightX,
          plotTop,
          plotW,
          plotH,
          [
            { frac: 0, label: '0' },
            { frac: 0.25, label: `${Math.round(maxMl * 0.25)}` },
            { frac: 0.5, label: `${Math.round(maxMl * 0.5)}` },
            { frac: 0.75, label: `${Math.round(maxMl * 0.75)}` },
            { frac: 1, label: `${Math.round(maxMl)}` },
          ],
          [
            { frac: 0, label: '0' },
            { frac: 0.5, label: '7' },
            { frac: 1, label: '14' },
          ],
          'Volume of 0.15M NaOH Added (mL)',
          'pH'
        );

        // Subtle equivalence dpH/dV peak highlight band
        const eqX = rightX + (Math.min(maxMl, tit.equivalenceMl) / maxMl) * plotW;
        const eqBand = ctx.createLinearGradient(eqX - 14, 0, eqX + 14, 0);
        eqBand.addColorStop(0, 'rgba(255, 230, 0, 0)');
        eqBand.addColorStop(0.5, 'rgba(255, 230, 0, 0.18)');
        eqBand.addColorStop(1, 'rgba(255, 230, 0, 0)');
        ctx.fillStyle = eqBand;
        ctx.fillRect(eqX - 14, plotTop, 28, plotH);

        // Draw pH 7 neutral dashed line
        const y7 = plotTop + plotH * (1 - 7 / 14);
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.65)';
        ctx.beginPath();
        ctx.moveTo(rightX, y7);
        ctx.lineTo(rightX + plotW, y7);
        ctx.stroke();
        ctx.setLineDash([]);

        // Phosphor titration sigmoid curve
        const curvePts = curve.map((pt) => ({
          x: rightX + (pt.vBaseMl / maxMl) * plotW,
          y: plotTop + plotH * (1 - pt.ph / 14),
        }));
        drawPhosphorCurve(ctx, curvePts, '#00E5FF', 2.2, 0.95);

        // Equivalence marker
        const eqY = plotTop + plotH * (1 - tit.equivalencePh / 14);
        drawAdditiveGlowDot(ctx, eqX, eqY, 8, '255, 230, 0', 0.92);

        // Current Cursor Point with vertical drop-line
        const curX = rightX + (Math.min(maxMl, baseAddedRef.current) / maxMl) * plotW;
        const curY = plotTop + plotH * (1 - tit.ph / 14);
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = 'rgba(255, 0, 85, 0.55)';
        ctx.beginPath();
        ctx.moveTo(curX, plotTop + plotH);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        ctx.setLineDash([]);
        drawAdditiveGlowDot(ctx, curX, curY, 11, '255, 0, 85', 1.0);

        drawCanvasTag(ctx, rightX, 22, 'CLICK CURVE TO JUMP NaOH VOLUME', '#FFE600', 'left');
        drawCanvasTag(
          ctx,
          rightX + plotW,
          plotTop + 14,
          `Eq Pt: ${tit.equivalenceMl.toFixed(1)} mL @ pH ${tit.equivalencePh.toFixed(2)}`,
          '#00FF66',
          'right'
        );
      } else if (subTab === 'kinetics-arrhenius') {
        const kin = kineticsRef.current;
        const leftW = Math.floor(width * 0.43);
        const rightX = Math.floor(width * 0.49);
        const plotW = width - rightX - 20;

        // Left: Specular Collision Reactor Vessel with Catalyst Bed Strip
        const boxX = 16;
        const boxY = 44;
        const boxW = leftW - 22;
        const boxH = height - 88;
        ctx.fillStyle = '#060A13';
        ctx.fillRect(boxX, boxY, boxW, boxH);
        // Active glowing catalyst bed along chamber floor when catPct > 5
        const catFrac = 1 - kin.effectiveEaKjMol / Math.max(1, baseEaRef.current);
        if (catFrac > 0.05) {
          const bedG = ctx.createLinearGradient(boxX, boxY + boxH - 18, boxX, boxY + boxH);
          bedG.addColorStop(0, 'rgba(0, 255, 102, 0)');
          bedG.addColorStop(1, `rgba(0, 255, 102, ${0.25 + catFrac * 0.4})`);
          ctx.fillStyle = bedG;
          ctx.fillRect(boxX + 2, boxY + boxH - 22, boxW - 4, 20);
          ctx.fillStyle = '#00FF66';
          for (let cx = boxX + 12; cx < boxX + boxW - 10; cx += 18) {
            ctx.beginPath();
            ctx.arc(cx, boxY + boxH - 4, 4, Math.PI, 0);
            ctx.fill();
          }
        }
        drawGlassVessel(ctx, boxX, boxY, boxW, boxH, { ticks: 4, borderColor: 'rgba(0,229,255,0.65)', radius: 6 });

        const speed = 1.0 + (tempKRef.current - 250) / 140;
        const nMol = Math.round(14 + concRef.current * 8 + particleBurstRef.current);
        if (particleBurstRef.current > 0 && Math.floor(t * 20) % 10 === 0) {
          particleBurstRef.current = Math.max(0, particleBurstRef.current - 1);
        }

        const successFrac = Math.min(0.95, 0.08 + Math.log10(Math.max(1, kin.rateConstantNorm * 12)) * 0.22);
        for (let i = 0; i < nMol; i++) {
          const tNow = t * speed * (0.6 + (i % 5) * 0.14) + i * 2.1;
          const tPrev = tNow - 0.12;
          const px = boxX + 14 + Math.abs(Math.sin(tNow)) * (boxW - 28);
          const py = boxY + 14 + Math.abs(Math.cos(t * speed * (0.55 + (i % 4) * 0.16) + i * 1.7)) * (boxH - 36);
          const ppx = boxX + 14 + Math.abs(Math.sin(tPrev)) * (boxW - 28);
          const ppy = boxY + 14 + Math.abs(Math.cos((t - 0.04) * speed * (0.55 + (i % 4) * 0.16) + i * 1.7)) * (boxH - 36);
          const reacted = i / nMol < successFrac;
          ctx.strokeStyle = reacted ? 'rgba(0, 255, 102, 0.35)' : 'rgba(255, 180, 0, 0.32)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ppx, ppy);
          ctx.lineTo(px, py);
          ctx.stroke();
          drawShadedSphere(ctx, px, py, reacted ? 5.6 : 4.5, reacted ? '#00FF66' : '#F59E0B');
        }

        drawCanvasTag(ctx, boxX, 22, 'CLICK CHAMBER TO INJECT REACTANTS', '#00E5FF', 'left');
        drawCanvasTag(
          ctx,
          boxX + boxW / 2,
          height - 16,
          `${kin.regimeLabel} · ${kin.catalyticSpeedupFactor > 1e4 ? `${kin.catalyticSpeedupFactor.toExponential(1)}×` : `${kin.catalyticSpeedupFactor.toFixed(1)}×`} BOOST`,
          '#00FF66',
          'center'
        );

        // Right: Calibrated Activation Energy Profile with Transition State Bead & ΔEa Arrow
        const plotTop = 44;
        const plotH = height - 102;
        const maxKj = 210;
        drawAxisChartFrame(
          ctx,
          rightX,
          plotTop,
          plotW,
          plotH,
          [
            { frac: 0, label: 'Reactants' },
            { frac: 0.45, label: 'TS ‡' },
            { frac: 1, label: 'Products' },
          ],
          [
            { frac: 0, label: '0' },
            { frac: 0.5, label: '105' },
            { frac: 1, label: '210' },
          ],
          'Reaction Coordinate',
          'kJ/mol'
        );

        const uncatPts = kin.energyCurve.map((pt) => ({
          x: rightX + pt.rxnCoord * plotW,
          y: plotTop + plotH * (1 - Math.min(1, pt.uncatalyzedKj / maxKj)),
        }));
        const catPts = kin.energyCurve.map((pt) => ({
          x: rightX + pt.rxnCoord * plotW,
          y: plotTop + plotH * (1 - Math.min(1, pt.catalyzedKj / maxKj)),
        }));

        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        uncatPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        ctx.setLineDash([]);

        drawPhosphorCurve(ctx, catPts, '#00FF66', 2.4, 0.95);

        // Rolling glowing activation bead traversing the catalyzed hill
        const beadIdx = Math.floor(((t * 0.42) % 1) * (catPts.length - 1));
        const bead = catPts[beadIdx];
        drawAdditiveGlowDot(ctx, bead.x, bead.y, 11, '0, 255, 102', 0.95);

        // Peak ΔEa savings arrow
        const peakU = uncatPts.reduce((a, b) => (a.y < b.y ? a : b));
        const peakC = catPts.reduce((a, b) => (a.y < b.y ? a : b));
        if (peakC.y - peakU.y > 14) {
          drawVectorArrow(ctx, peakU.x, peakU.y + 4, peakU.x, peakC.y - 4, '#FFE600', 1.6, 5);
          drawCanvasTag(ctx, peakU.x + 8, (peakU.y + peakC.y) * 0.5, '−ΔEa', '#FFE600', 'left');
        }

        drawCanvasTag(ctx, rightX, 22, 'ENERGY HILL (DASHED = UNCAT · GREEN = CATALYZED)', '#FFE600', 'left');
        drawCanvasTag(ctx, rightX + plotW, plotTop + 14, `Eff Ea = ${kin.effectiveEaKjMol.toFixed(1)} kJ/mol`, '#FFE600', 'right');
      } else if (subTab === 'vsepr-bonding') {
        const mol = moleculeRef.current;
        if (!rotRef.current.dragging && isPlaying && !reduceMotion) {
          rotRef.current.yaw += 0.012;
        }
        const yaw = rotRef.current.yaw;
        const pitch = rotRef.current.pitch;
        const cx = width * 0.5;
        const cy = height * 0.48;
        const scale = 114;

        // Floating ambient floor shadow ellipse for 3D grounding
        const shGrad = ctx.createRadialGradient(cx, height - 48, 8, cx, height - 48, 92);
        shGrad.addColorStop(0, 'rgba(0, 229, 255, 0.22)');
        shGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = shGrad;
        ctx.beginPath();
        ctx.ellipse(cx, height - 48, 92, 16, 0, 0, Math.PI * 2);
        ctx.fill();

        const project = (x: number, y: number, z: number) => {
          const x1 = x * Math.cos(yaw) - z * Math.sin(yaw);
          const z1 = x * Math.sin(yaw) + z * Math.cos(yaw);
          const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch);
          const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
          const persp = 3.2 / (3.2 - z2 * 0.6);
          return {
            sx: cx + x1 * scale * persp,
            sy: cy - y2 * scale * persp,
            depth: z2,
            scale: persp,
          };
        };

        const projected = mol.nodes3D.map((n) => ({
          node: n,
          ...project(n.x, n.y, n.z),
        }));
        const centerProj = projected.find((p) => p.node.kind === 'center')!;
        const isDoubleBondMol = mol.formulaLabel.startsWith('CO₂');
        const isIonicPair = mol.formulaLabel.startsWith('NaCl');

        // Draw 3D depth-cued cylindrical bonds & lone-pair clouds
        projected.forEach((p) => {
          if (p.node.kind === 'outer') {
            if (isIonicPair) {
              ctx.setLineDash([6, 6]);
              ctx.strokeStyle = 'rgba(255, 230, 0, 0.72)';
              ctx.lineWidth = 3 * p.scale;
              ctx.beginPath();
              ctx.moveTo(centerProj.sx, centerProj.sy);
              ctx.lineTo(p.sx, p.sy);
              ctx.stroke();
              ctx.setLineDash([]);
            } else if (isDoubleBondMol) {
              const dx = p.sx - centerProj.sx;
              const dy = p.sy - centerProj.sy;
              const len = Math.max(1, Math.hypot(dx, dy));
              const nx = (-dy / len) * 4.5 * p.scale;
              const ny = (dx / len) * 4.5 * p.scale;
              ctx.strokeStyle = '#E2E8F0';
              ctx.lineWidth = 3.2 * p.scale;
              for (const sgn of [-1, 1]) {
                ctx.beginPath();
                ctx.moveTo(centerProj.sx + nx * sgn, centerProj.sy + ny * sgn);
                ctx.lineTo(p.sx + nx * sgn, p.sy + ny * sgn);
                ctx.stroke();
              }
            } else {
              const bGrad = ctx.createLinearGradient(centerProj.sx, centerProj.sy, p.sx, p.sy);
              bGrad.addColorStop(0, '#00E5FF');
              bGrad.addColorStop(0.5, '#E2E8F0');
              bGrad.addColorStop(1, '#00FF66');
              ctx.strokeStyle = bGrad;
              ctx.lineWidth = 5.5 * p.scale;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(centerProj.sx, centerProj.sy);
              ctx.lineTo(p.sx, p.sy);
              ctx.stroke();
            }
          } else if (p.node.kind === 'lone-pair') {
            const lpGrad = ctx.createRadialGradient(p.sx, p.sy, 4, p.sx, p.sy, 26 * p.scale);
            lpGrad.addColorStop(0, 'rgba(192, 132, 252, 0.36)');
            lpGrad.addColorStop(1, 'rgba(192, 132, 252, 0.04)');
            ctx.fillStyle = lpGrad;
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.78)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, 24 * p.scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        });

        // Sort nodes back-to-front for crisp 3D occlusion & specular shading
        const sorted = [...projected].sort((a, b) => a.depth - b.depth);
        sorted.forEach((p) => {
          if (p.node.kind === 'lone-pair') {
            const spin = t * 2.2;
            drawAdditiveGlowDot(ctx, p.sx + Math.cos(spin) * 6, p.sy + Math.sin(spin) * 4, 4.5, '216, 180, 254', 0.95);
            drawAdditiveGlowDot(ctx, p.sx - Math.cos(spin) * 6, p.sy - Math.sin(spin) * 4, 4.5, '216, 180, 254', 0.95);
            drawCanvasTag(ctx, p.sx, p.sy - 16, 'LP e⁻', '#E9D5FF', 'center');
          } else {
            const rad = (p.node.kind === 'center' ? 25 : 18) * p.scale;
            const rgb = p.node.kind === 'center' ? '0, 229, 255' : mol.deltaChi >= 1.7 ? '255, 230, 0' : '0, 255, 102';
            drawAdditiveGlowDot(ctx, p.sx, p.sy, rad * 1.4, rgb, 0.48);
            drawShadedSphere(
              ctx,
              p.sx,
              p.sy,
              rad,
              p.node.color,
              '#FFFFFF',
              p.node.kind === 'center' ? '#38BDF8' : '#00FF66'
            );
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.node.label, p.sx, p.sy + 0.5);
          }
        });

        // Net Dipole Polarity Indicator Arrow (δ+ → δ−)
        if (mol.isPolarMolecule) {
          drawVectorArrow(ctx, cx - 58, 52, cx + 58, 52, '#FFE600', 2.4, 7);
          drawCanvasTag(ctx, cx - 68, 52, 'δ+', '#00FF66', 'right');
          drawCanvasTag(ctx, cx + 68, 52, 'δ−', '#FF0055', 'left');
          drawCanvasTag(ctx, cx, 36, `NET DIPOLE ${mol.netDipoleDebye.toFixed(2)} D`, '#FFE600', 'center');
        }

        drawCanvasTag(ctx, 18, 22, 'DRAG ANYWHERE TO ROTATE 3D VSEPR', '#00E5FF', 'left');
        drawCanvasTag(
          ctx,
          width / 2,
          height - 16,
          `${mol.molecularShape.toUpperCase()} · ${mol.hybridization} · ${mol.idealBondAngleDeg}° · ${mol.isPolarMolecule ? `POLAR` : 'NONPOLAR'}`,
          '#FFE600',
          'center'
        );
      } else if (subTab === 'gas-laws') {
        const gRes = gasRef.current;
        const { gasVolumeL: volL, gasTempK: tK, gasMoles: nMol } = gasInputsRef.current;
        const leftW = Math.floor(width * 0.53);
        const cylX = 36;
        const cylW = leftW - 56;
        const cylTop = 44;
        const cylBottom = height - 42;
        const cylMaxH = cylBottom - cylTop;

        const volFrac = Math.max(0.08, Math.min(1, volL / 12));
        const pistonY = cylBottom - volFrac * cylMaxH;

        // Trapped gas shading (cooler blue condensation vs hot crimson tint)
        ctx.fillStyle = '#060A14';
        ctx.fillRect(cylX, cylTop, cylW, cylMaxH);
        const gasTint = tK > 550 ? 'rgba(255, 70, 70, 0.14)' : gRes.nearCondensationRisk ? 'rgba(56, 189, 248, 0.22)' : 'rgba(0, 229, 255, 0.08)';
        ctx.fillStyle = gasTint;
        ctx.fillRect(cylX, pistonY, cylW, cylBottom - pistonY);
        drawGlassVessel(ctx, cylX, cylTop, cylW, cylMaxH, { ticks: 6, borderColor: '#00E5FF', radius: 4 });

        // Condensation droplets clinging to walls when near critical liquefaction
        if (gRes.nearCondensationRisk) {
          for (let d = 0; d < 12; d++) {
            const dy = pistonY + 14 + (d * 23) % Math.max(20, cylBottom - pistonY - 18);
            const dx = d % 2 === 0 ? cylX + 6 : cylX + cylW - 6;
            ctx.fillStyle = 'rgba(125, 211, 252, 0.65)';
            ctx.beginPath();
            ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Velocity-colored gas particles with crisp motion trails
        const nDots = Math.min(48, Math.max(8, Math.round(nMol * 16)));
        const velFactor = gRes.vRmsMetersSec / 350;
        const boxH = Math.max(24, cylBottom - pistonY - 12);
        const pCol = tK > 550 ? '#FF4444' : tK < 220 ? '#38BDF8' : '#00FF66';
        for (let i = 0; i < nDots; i++) {
          const sx = t * velFactor * (0.7 + (i % 6) * 0.12) + i * 1.9;
          const sy = t * velFactor * (0.65 + (i % 5) * 0.15) + i * 2.3;
          const mx = cylX + 8 + Math.abs(Math.sin(sx)) * (cylW - 16);
          const my = pistonY + 6 + Math.abs(Math.cos(sy)) * boxH;
          const pmx = cylX + 8 + Math.abs(Math.sin(sx - 0.14)) * (cylW - 16);
          const pmy = pistonY + 6 + Math.abs(Math.cos(sy - 0.14)) * boxH;
          ctx.strokeStyle = pCol;
          ctx.globalAlpha = 0.28;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(pmx, pmy);
          ctx.lineTo(mx, my);
          ctx.stroke();
          ctx.globalAlpha = 1;
          drawShadedSphere(ctx, mx, my, 3.8, pCol);
        }

        // Machined Yellow/Metallic Piston Head with Seal Rings & Rod
        const pistonGrad = ctx.createLinearGradient(cylX, pistonY - 12, cylX, pistonY + 2);
        pistonGrad.addColorStop(0, '#FDE047');
        pistonGrad.addColorStop(0.5, '#CA8A04');
        pistonGrad.addColorStop(1, '#713F12');
        ctx.fillStyle = pistonGrad;
        ctx.fillRect(cylX - 2, pistonY - 12, cylW + 4, 14);
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cylX - 2, pistonY - 12, cylW + 4, 14);
        // Connecting steel rod
        const rodGrad = ctx.createLinearGradient(cylX + cylW * 0.45, 0, cylX + cylW * 0.55, 0);
        rodGrad.addColorStop(0, '#64748B');
        rodGrad.addColorStop(0.5, '#E2E8F0');
        rodGrad.addColorStop(1, '#475569');
        ctx.fillStyle = rodGrad;
        ctx.fillRect(cylX + cylW * 0.45, 10, cylW * 0.1, pistonY - 22);

        drawCanvasTag(ctx, cylX, 22, 'DRAG PISTON HEAD UP/DOWN', '#FFE600', 'left');

        // Right pane: Analog Dual-Needle Bourdon Pressure Gauge + Ideal vs Real Bars
        const panelX = leftW + 10;
        const panelW = width - panelX - 18;
        const maxBarAtm = Math.max(gRes.idealPressureAtm, gRes.realPressureAtm, 30);

        ctx.fillStyle = '#09101E';
        ctx.fillRect(panelX, 44, panelW, height - 86);
        ctx.strokeStyle = 'rgba(0,229,255,0.4)';
        ctx.strokeRect(panelX, 44, panelW, height - 86);

        // Dial Gauge in upper right half
        const gx = panelX + panelW * 0.5;
        const gy = 132;
        const gr = Math.min(62, panelW * 0.34);
        ctx.strokeStyle = 'rgba(148,163,184,0.4)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(gx, gy, gr, Math.PI * 0.78, Math.PI * 2.22);
        ctx.stroke();

        const pToAngle = (val: number) => Math.PI * 0.78 + Math.min(1, val / maxBarAtm) * Math.PI * 1.44;
        for (const [val, col] of [
          [gRes.idealPressureAtm, '#38BDF8'],
          [gRes.realPressureAtm, '#00FF66'],
        ] as [number, string][]) {
          const ang = pToAngle(val);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx + Math.cos(ang) * (gr - 6), gy + Math.sin(ang) * (gr - 6));
          ctx.stroke();
        }
        drawShadedSphere(ctx, gx, gy, 6, '#FFE600');
        ctx.fillStyle = '#94A3B8';
        ctx.font = 'bold 9.5px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PRESSURE DIAL (atm)', gx, gy + gr * 0.65);

        const drawMeter = (yPos: number, label: string, val: number, col: string) => {
          ctx.fillStyle = '#CBD5E1';
          ctx.font = 'bold 10.5px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`${label}: ${val.toFixed(2)} atm`, panelX + 12, yPos);
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(panelX + 12, yPos + 6, panelW - 24, 12);
          ctx.fillStyle = col;
          ctx.fillRect(panelX + 12, yPos + 6, Math.min(1, val / maxBarAtm) * (panelW - 24), 12);
        };
        drawMeter(214, 'Ideal (PV=nRT)', gRes.idealPressureAtm, '#38BDF8');
        drawMeter(248, 'Real (VdW)', gRes.realPressureAtm, '#00FF66');

        ctx.fillStyle = '#FFE600';
        ctx.font = 'bold 11.5px monospace';
        ctx.fillText(`Z = ${gRes.compressibilityZ.toFixed(3)} · v_rms = ${Math.round(gRes.vRmsMetersSec)} m/s`, panelX + 12, 294);
        if (gRes.nearCondensationRisk) {
          drawCanvasTag(ctx, gx, 316, 'NEAR CONDENSATION!', '#38BDF8', 'center');
        }
      } else {
        // 5. Galvanic Cell & Nernst Battery Canvas (FIX E° overlap + Bulb + Salt Bridge ions!)
        const cRes = cellRef.current;
        const { leftCell: lId, rightCell: rId } = cellSelRef.current;
        const lSpec = HALF_CELLS[lId];
        const rSpec = HALF_CELLS[rId];

        const bx1 = width * 0.24;
        const bx2 = width * 0.76;
        const beakerW = 136;
        const beakerH = 148;
        const beakerY = 186;

        const drawBeaker = (cx: number, spec: typeof lSpec, isAnode: boolean) => {
          const solY = beakerY + 26;
          ctx.fillStyle = spec.solutionColor;
          ctx.globalAlpha = 0.28;
          ctx.fillRect(cx - beakerW / 2 + 2, solY, beakerW - 4, beakerH - 28);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(cx - beakerW / 2 + 2, solY);
          ctx.lineTo(cx + beakerW / 2 - 2, solY);
          ctx.stroke();

          // Active oxidation dissolution / reduction plating bubbles in electrolyte
          for (let i = 0; i < 6; i++) {
            const pPhase = (t * 0.7 + i * 0.19) % 1;
            const driftX = isAnode ? pPhase * 28 : (1 - pPhase) * 28;
            const ionX = cx + (cx < width * 0.5 ? driftX : -driftX) + Math.sin(i * 3) * 8;
            const ionY = solY + 24 + i * 16;
            drawAdditiveGlowDot(ctx, ionX, ionY, 4, isAnode ? '255, 160, 0' : '0, 255, 102', 0.85);
          }

          drawGlassVessel(ctx, cx - beakerW / 2, beakerY, beakerW, beakerH, { ticks: 5, radius: 4, lip: true });

          // Brushed metallic electrode bar (anode subtly eaten thinner, cathode thicker!)
          const barW = isAnode ? 18 : 28;
          const barGrad = ctx.createLinearGradient(cx - barW / 2, 0, cx + barW / 2, 0);
          barGrad.addColorStop(0, '#475569');
          barGrad.addColorStop(0.45, spec.metalColor);
          barGrad.addColorStop(1, '#1E293B');
          ctx.fillStyle = barGrad;
          ctx.fillRect(cx - barW / 2, beakerY - 34, barW, 134);
          ctx.strokeStyle = '#020617';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(cx - barW / 2, beakerY - 34, barW, 134);

          // Alligator clip on top of electrode
          ctx.fillStyle = isAnode ? '#FF9900' : '#00FF66';
          ctx.fillRect(cx - 8, beakerY - 40, 16, 8);

          drawCanvasTag(
            ctx,
            cx,
            beakerY + beakerH + 18,
            `${spec.symbol} (${isAnode ? 'ANODE OX' : 'CATHODE RED'})`,
            isAnode ? '#FF9900' : '#00FF66',
            'center'
          );
          // CLEAN non-overlapping E° badge offset OUTWARD from wire/electrode!
          const tagX = cx < width * 0.5 ? cx - 64 : cx + 64;
          drawCanvasTag(ctx, tagX, beakerY - 32, `E°=${spec.e0Volts >= 0 ? '+' : ''}${spec.e0Volts.toFixed(2)}V`, '#E2E8F0', 'center');
        };

        const leftIsAnode = cRes.anode.id === lSpec.id;
        drawBeaker(bx1, lSpec, leftIsAnode);
        drawBeaker(bx2, rSpec, !leftIsAnode);

        // Glass Salt Bridge U-Tube with moving K⁺ / Cl⁻ charge-balance ions
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.42)';
        ctx.lineWidth = 18;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(bx1 + 36, beakerY + 64);
        ctx.lineTo(bx1 + 36, beakerY - 12);
        ctx.lineTo(bx2 - 36, beakerY - 12);
        ctx.lineTo(bx2 - 36, beakerY + 64);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
        ctx.lineWidth = 12;
        ctx.stroke();
        // K+ and Cl- drifting ions inside salt bridge horizontal span
        for (let k = 0; k < 5; k++) {
          const sx = bx1 + 48 + ((t * 28 + k * 42) % Math.max(40, bx2 - bx1 - 96));
          drawAdditiveGlowDot(ctx, sx, beakerY - 12, 3.5, k % 2 === 0 ? '255, 230, 0' : '56, 189, 248', 0.85);
        }
        drawCanvasTag(ctx, width * 0.5, beakerY - 12, 'SALT BRIDGE (K⁺ / Cl⁻)', '#94A3B8', 'center');

        // Top copper/gold wire with incandescent glass light bulb icon in center
        const wireY = 74;
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx1, beakerY - 40);
        ctx.lineTo(bx1, wireY);
        ctx.lineTo(width * 0.5 - 18, wireY);
        ctx.moveTo(width * 0.5 + 18, wireY);
        ctx.lineTo(bx2, wireY);
        ctx.lineTo(bx2, beakerY - 40);
        ctx.stroke();

        // Bulb glass dome & filament glow scaled by voltage
        const bulbGlow = Math.min(1, cRes.nernstCellVolts / 3.0);
        drawAdditiveGlowDot(ctx, width * 0.5, wireY - 8, 36 * (0.35 + bulbGlow * 0.8), '255, 230, 0', bulbGlow);
        ctx.fillStyle = `rgba(255, 244, 150, ${0.15 + bulbGlow * 0.65})`;
        ctx.strokeStyle = '#FFE600';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(width * 0.5, wireY - 8, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Coil filament
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(width * 0.5 - 7, wireY + 2);
        ctx.lineTo(width * 0.5 - 4, wireY - 10);
        ctx.lineTo(width * 0.5, wireY - 6);
        ctx.lineTo(width * 0.5 + 4, wireY - 10);
        ctx.lineTo(width * 0.5 + 7, wireY + 2);
        ctx.stroke();

        // Clean voltage pill below bulb (never blocks filament!)
        drawCanvasTag(
          ctx,
          width * 0.5,
          wireY + 22,
          `${cRes.nernstCellVolts.toFixed(2)} V · ${(cRes.currentAmps * 1000).toFixed(0)} mA`,
          '#FFE600',
          'center'
        );

        // Moving electrons along wire from Anode -> Cathode
        if (cRes.electronFlowDirection !== 'EQUILIBRIUM') {
          const dir = cRes.electronFlowDirection === 'LEFT_TO_RIGHT' ? 1 : -1;
          const speedE = 0.35 + Math.min(1.5, cRes.nernstCellVolts * 0.4);
          for (let i = 0; i < 8; i++) {
            const raw = ((t * speedE * dir + i / 8) % 1 + 1) % 1;
            const ex = bx1 + (bx2 - bx1) * raw;
            if (Math.abs(ex - width * 0.5) > 20) {
              drawAdditiveGlowDot(ctx, ex, wireY, 5, '0, 229, 255', 0.95);
            }
          }
        }

        drawCanvasTag(ctx, 18, 22, 'CLICK LEFT OR RIGHT BEAKER TO SWAP METALS', '#00E5FF', 'left');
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
      {/* Header & Sub-Lab Selector */}
      <div className="p-4 sm:p-5 bg-canvas-surface border-2 border-black shadow-[6px_6px_0px_#000] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <FidelityBadge type="ANALYTIC" />
              <span className="px-2 py-0.5 text-[11px] font-mono font-bold bg-[#00FF66]/15 text-[#00FF66] border border-[#00FF66]">
                ACIDS · KINETICS · 3D VSEPR · GASES · BATTERIES · EQUILIBRIUM · PHASES · FLAME · ORGANIC
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight">
              Interactive Chemistry &amp; Molecular Dynamics Lab (9-in-1)
            </h2>
            <p className="text-xs font-mono text-text-secondary max-w-3xl">
              Drop acid/base titrants, smash catalyst activation barriers, rotate 3D VSEPR electron orbitals, compress real gas pistons, build Galvanic batteries, shock Le Chatelier flasks, probe Supercritical Phase Diagrams, burn Flame Test metals, and synthesize organic chains.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="px-3 py-2 bg-canvas-sub hover:bg-canvas-raised text-white font-mono text-xs border-2 border-black shadow-[3px_3px_0px_#000] flex items-center gap-1.5 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 text-cern-cyan" /> : <Play className="w-3.5 h-3.5 text-[#00FF66]" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {CHEM_TABS.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`px-3 py-2 font-mono text-xs font-bold border-2 border-black cursor-pointer transition-all flex items-center gap-1.5 ${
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

      {/* ELI5 Banner per sub-tab */}
      {subTab === 'acids-bases' && (
        <Eli5Card
          betContextId="chemistry-lab"
          title="ELI5: What pH Really Measures & Why Buffers Resist Acid Shocks"
          analogy="Acids toss spare H⁺ protons into water; bases throw OH⁻ sponges that soak them up! A strong acid gives away every proton immediately, while a weak acid (like vinegar or ocean carbonic acid) holds half back in reserve—creating a buffer shield until every single drop hits the exact Equivalence Point and switches the indicator color."
          whatToTry="Click directly inside the flask (+1 mL drop) or click anywhere on the right titration curve!"
        />
      )}
      {subTab === 'kinetics-arrhenius' && (
        <Eli5Card
          betContextId="chemistry-lab"
          title="ELI5: Why Heat & Catalysts Speed Up Chemical Reactions"
          analogy="Molecules only react if they crash hard enough to climb over an energy hill (Activation Energy Ea). Heating makes molecules race faster like bumper cars, while adding a catalyst carves a tunnel through the middle of the hill so millions more collisions succeed!"
          whatToTry="Click inside the particle box to inject reactants, then slide Catalyst Barrier Drop toward 70%!"
        />
      )}
      {subTab === 'vsepr-bonding' && (
        <Eli5Card
          betContextId="chemistry-lab"
          title="ELI5: Why Water (H₂O) Bends at 104.5° While CO₂ Stays Arrow-Straight"
          analogy="Negative electron pairs hate sitting near neighbors and push as far apart in 3D space as possible! Water has two invisible lone-pair electron balloons squishing the hydrogen arms down into a V-shape (making H₂O magnetic/polar enough to dissolve salts), while CO₂ pulls equally both ways."
          whatToTry="Drag directly across the 3D molecule to spin it, or switch Custom Axial/Lone Pairs!"
        />
      )}
      {subTab === 'gas-laws' && (
        <Eli5Card
          betContextId="chemistry-lab"
          title="ELI5: Ideal Gas vs. Real Sticky Molecules in a Squeeze Piston"
          analogy="Schoolbook PV=nRT pretends molecules are zero-size marbles that never attract each other. Real CO₂ or steam molecules briefly hug each other (lowering pressure Z<1), until you crush the piston so tight that their physical size leaves nowhere to move (spiking pressure Z>1)!"
          whatToTry="Drag the yellow piston up/down inside the canvas cylinder and sweep Temperature K!"
        />
      )}
      {subTab === 'electrochemistry-redox' && (
        <Eli5Card
          betContextId="chemistry-lab"
          title="ELI5: How Any Two Metals Turn Chemical Hunger Into Electric Volts"
          analogy="Some metals (Lithium, Zinc) gladly spit away electrons while others (Copper, Silver, Gold) greedily grab them! Wiring two dipped metal strips together plus a salt bridge lets electrons race through your LED bulb from anode to cathode."
          whatToTry="Click the Left or Right beaker right inside the canvas to swap metals and watch electron flow reverse!"
        />
      )}

      {/* Main Split Grid or Advanced 6-9 Modules */}
      {isAdvancedTab(subTab) ? (
        <ChemistryAdvancedPanels subTab={subTab} isPlaying={isPlaying} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-5 space-y-4">
          {subTab === 'acids-bases' && (
            <>
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2.5">
                <span className="text-xs font-mono font-bold text-cern-cyan">SELECT ACID ANALYTE (TITRATED BY 0.15M NaOH)</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {ACID_LIST.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setAnalyte(a.id)}
                      className={`px-2.5 py-2 text-left font-mono text-[11px] border-2 border-black cursor-pointer ${
                        analyte === a.id ? 'bg-[#FFE600] text-black font-bold' : 'bg-canvas-sub text-text-secondary hover:text-white'
                      }`}
                    >
                      <div className="font-bold">{a.formula}</div>
                      <div className="text-[10px] opacity-80">{a.isStrong ? 'Strong Acid' : `pKa ${a.pKa}`}</div>
                    </button>
                  ))}
                </div>
                <div className="pt-2">
                  <span className="text-[11px] font-mono text-text-muted block mb-1.5">INDICATOR DYE</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {INDICATORS.map((ind) => (
                      <button
                        key={ind.id}
                        type="button"
                        onClick={() => setIndicator(ind.id)}
                        className={`px-2 py-1.5 font-mono text-[10px] border border-black cursor-pointer ${
                          indicator === ind.id ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-sub text-text-secondary'
                        }`}
                      >
                        {ind.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
                <ThresholdSlider
                  label="NaOH Titrant Added"
                  unit="mL"
                  value={baseAddedMl}
                  min={0}
                  max={60}
                  step={0.5}
                  onChange={setBaseAddedMl}
                  thresholdValue={Number(titration.equivalenceMl.toFixed(1))}
                  thresholdLabel="Equivalence"
                  zones={[
                    { upTo: titration.equivalenceMl * 0.85, label: 'Acid/Buffer', tone: 'nominal', meaning: `pH ${titration.ph.toFixed(2)}` },
                    { upTo: titration.equivalenceMl * 1.15, label: 'Endpoint Jump', tone: 'discovery', meaning: `Equivalence near ${titration.equivalenceMl.toFixed(1)} mL` },
                    { upTo: 60, label: 'Excess OH⁻', tone: 'caution', meaning: `Alkaline pH ${titration.ph.toFixed(2)}` },
                  ]}
                />
                <ThresholdSlider
                  label="Acid Volume"
                  unit="mL"
                  value={acidVolMl}
                  min={10}
                  max={45}
                  step={5}
                  onChange={setAcidVolMl}
                  thresholdValue={25}
                  thresholdLabel="25 mL Flask"
                  zones={[
                    { upTo: 25, label: 'Small Sample', tone: 'nominal', meaning: `${acidVolMl} mL analyte` },
                    { upTo: 45, label: 'Large Sample', tone: 'caution', meaning: 'Needs more NaOH base to neutralize.' },
                  ]}
                />
                <ThresholdSlider
                  label="Acid Molarity"
                  unit="M"
                  value={acidMol}
                  min={0.05}
                  max={0.35}
                  step={0.05}
                  onChange={setAcidMol}
                  thresholdValue={0.15}
                  thresholdLabel="0.15 M"
                  zones={[
                    { upTo: 0.15, label: 'Dilute', tone: 'nominal', meaning: `${acidMol.toFixed(2)} mol/L` },
                    { upTo: 0.35, label: 'Concentrated', tone: 'critical', meaning: `Shifts equivalence to ${titration.equivalenceMl.toFixed(1)} mL.` },
                  ]}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setBaseAddedMl(Number(titration.equivalenceMl.toFixed(1)))}
                    className="px-3 py-1.5 bg-[#00FF66] text-black font-mono text-xs font-bold border-2 border-black cursor-pointer"
                  >
                    Snap Equivalence ({titration.equivalenceMl.toFixed(1)} mL)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBaseAddedMl(0)}
                    className="px-3 py-1.5 bg-canvas-sub text-white font-mono text-xs border-2 border-black cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset 0 mL
                  </button>
                </div>
              </div>
            </>
          )}

          {subTab === 'kinetics-arrhenius' && (
            <>
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2">
                <span className="text-xs font-mono font-bold text-[#00FF66]">REACTION SYSTEM</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['peroxide-o2', 'Peroxide (MnO₂)'],
                      ['haber-nh3', 'Haber Ammonia'],
                      ['combustion-h2o', 'H₂ + O₂ Flame'],
                      ['ester-eq', 'Esterification'],
                    ] as [KineticsPresetId, string][]
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setKineticsPreset(id)}
                      className={`px-2.5 py-2 font-mono text-xs border-2 border-black cursor-pointer ${
                        kineticsPreset === id ? 'bg-[#00FF66] text-black font-bold' : 'bg-canvas-sub text-text-secondary'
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
                  value={tempK}
                  min={250}
                  max={1100}
                  step={10}
                  onChange={setTempK}
                  thresholdValue={450}
                  thresholdLabel="Thermal Threshold"
                  zones={[
                    { upTo: 340, label: 'Cold / Sluggish', tone: 'caution', meaning: 'Few molecules clear Ea.' },
                    { upTo: 700, label: 'Active Catalysis', tone: 'nominal', meaning: `Rate norm ${kinetics.rateConstantNorm.toFixed(1)}×` },
                    { upTo: 1100, label: 'High-T Surge', tone: 'critical', meaning: 'Exponential Arrhenius acceleration!' },
                  ]}
                />
                <ThresholdSlider
                  label="Catalyst Ea Barrier Drop"
                  unit="%"
                  value={catPct}
                  min={0}
                  max={75}
                  step={1}
                  onChange={setCatPct}
                  thresholdValue={35}
                  thresholdLabel="Catalytic Path"
                  zones={[
                    { upTo: 10, label: 'Uncatalyzed', tone: 'caution', meaning: 'Full activation barrier.' },
                    { upTo: 50, label: 'Metal Catalyst', tone: 'nominal', meaning: `Effective Ea = ${kinetics.effectiveEaKjMol.toFixed(1)} kJ/mol` },
                    { upTo: 75, label: 'Enzyme Speed', tone: 'discovery', meaning: 'Massive exponential speedup!' },
                  ]}
                />
                <ThresholdSlider
                  label="Uncatalyzed Activation Energy Ea"
                  unit="kJ/mol"
                  value={baseEa}
                  min={20}
                  max={150}
                  step={5}
                  onChange={setBaseEa}
                  thresholdValue={75}
                  thresholdLabel="75 kJ/mol"
                  zones={[
                    { upTo: 55, label: 'Low Barrier', tone: 'nominal', meaning: 'Reacts readily near room T.' },
                    { upTo: 150, label: 'High Barrier', tone: 'critical', meaning: 'Needs heat or catalyst!' },
                  ]}
                />
                <ThresholdSlider
                  label="Reactant Concentration"
                  unit="M"
                  value={reactConc}
                  min={0.2}
                  max={3.0}
                  step={0.1}
                  onChange={setReactConc}
                  thresholdValue={1.2}
                  thresholdLabel="1.2 M"
                  zones={[
                    { upTo: 1.2, label: 'Standard M', tone: 'nominal', meaning: 'Collision frequency ∝ [A]².' },
                    { upTo: 3.0, label: 'Dense Crowd', tone: 'discovery', meaning: 'Frequent molecular impacts.' },
                  ]}
                />
              </div>
            </>
          )}

          {subTab === 'vsepr-bonding' && (
            <>
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2.5">
                <span className="text-xs font-mono font-bold text-cern-cyan">MOLECULE PRESETS &amp; CUSTOM BUILDER</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {(Object.keys(MOLECULE_PRESETS) as Exclude<MoleculePresetId, 'custom'>[]).map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setMolPreset(pid)}
                      className={`px-2 py-2 font-mono text-xs font-bold border-2 border-black cursor-pointer ${
                        molPreset === pid ? 'bg-cern-cyan text-black' : 'bg-canvas-sub text-text-secondary hover:text-white'
                      }`}
                    >
                      {MOLECULE_PRESETS[pid].formula}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setMolPreset('custom')}
                    className={`px-2 py-2 font-mono text-xs font-bold border-2 border-black cursor-pointer ${
                      molPreset === 'custom' ? 'bg-[#FFE600] text-black' : 'bg-canvas-sub text-text-secondary'
                    }`}
                  >
                    Custom
                  </button>
                </div>
              </div>

              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
                <ThresholdSlider
                  label="Bonding Pairs (AXₙ)"
                  unit="bonds"
                  value={molPreset === 'custom' ? customBonds : (MOLECULE_PRESETS[molPreset]?.bonds ?? 2)}
                  min={1}
                  max={6}
                  step={1}
                  onChange={(v) => {
                    if (molPreset !== 'custom') {
                      const p = MOLECULE_PRESETS[molPreset];
                      setCustomLones(p?.lones ?? 0);
                      setChiOuter(p?.chiO ?? 3.44);
                    }
                    setMolPreset('custom');
                    setCustomBonds(v);
                  }}
                  thresholdValue={4}
                  thresholdLabel="Tetrahedral"
                  zones={[
                    { upTo: 3, label: 'Linear / Planar', tone: 'nominal', meaning: 'sp / sp² electron domains.' },
                    { upTo: 6, label: '3D / Octahedral', tone: 'discovery', meaning: 'sp³ / sp³d² packing.' },
                  ]}
                />
                <ThresholdSlider
                  label="Lone Electron Pairs (Eₘ)"
                  unit="pairs"
                  value={molPreset === 'custom' ? customLones : (MOLECULE_PRESETS[molPreset]?.lones ?? 0)}
                  min={0}
                  max={3}
                  step={1}
                  onChange={(v) => {
                    if (molPreset !== 'custom') {
                      const p = MOLECULE_PRESETS[molPreset];
                      setCustomBonds(p?.bonds ?? 2);
                      setChiOuter(p?.chiO ?? 3.44);
                    }
                    setMolPreset('custom');
                    setCustomLones(v);
                  }}
                  thresholdValue={1}
                  thresholdLabel="Lone Repulsion"
                  zones={[
                    { upTo: 0, label: 'Symmetric', tone: 'nominal', meaning: 'Bonds cancel evenly in space.' },
                    { upTo: 3, label: 'Bent / Pyramidal', tone: 'caution', meaning: 'Lone clouds squeeze bond angles!' },
                  ]}
                />
                <ThresholdSlider
                  label="Outer Atom Electronegativity (χ)"
                  unit="Pauling"
                  value={molPreset === 'custom' ? chiOuter : (MOLECULE_PRESETS[molPreset]?.chiO ?? 3.44)}
                  min={0.8}
                  max={3.98}
                  step={0.1}
                  onChange={(v) => {
                    if (molPreset !== 'custom') {
                      const p = MOLECULE_PRESETS[molPreset];
                      setCustomBonds(p?.bonds ?? 2);
                      setCustomLones(p?.lones ?? 0);
                    }
                    setMolPreset('custom');
                    setChiOuter(v);
                  }}
                  thresholdValue={2.5}
                  thresholdLabel="Carbon 2.55"
                  zones={[
                    { upTo: 2.2, label: 'Electropositive', tone: 'nominal', meaning: `Δχ = ${molecule.deltaChi.toFixed(2)}` },
                    { upTo: 3.98, label: 'Electron Puller', tone: 'discovery', meaning: `${molecule.bondTypeLabel} (${molecule.ionicCharacterPct.toFixed(0)}% ionic)` },
                  ]}
                />
              </div>
            </>
          )}

          {subTab === 'gas-laws' && (
            <>
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2">
                <span className="text-xs font-mono font-bold text-[#FFE600]">SELECT GAS SPECIES</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['he', 'Helium (Ideal)'],
                      ['n2', 'Nitrogen N₂'],
                      ['co2', 'CO₂ (Sticky)'],
                      ['h2o', 'Steam H₂O'],
                      ['nh3', 'Ammonia NH₃'],
                    ] as [GasSpeciesId, string][]
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setGasSpecies(id)}
                      className={`px-2 py-2 font-mono text-[11px] border-2 border-black cursor-pointer ${
                        gasSpecies === id ? 'bg-[#FFE600] text-black font-bold' : 'bg-canvas-sub text-text-secondary'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
                <ThresholdSlider
                  label="Piston Cylinder Volume"
                  unit="L"
                  value={gasVolumeL}
                  min={0.4}
                  max={12.0}
                  step={0.1}
                  onChange={setGasVolumeL}
                  thresholdValue={2.0}
                  thresholdLabel="Dense Squeeze"
                  zones={[
                    { upTo: 1.5, label: 'Real Gas Regime', tone: 'critical', meaning: `Z = ${gasResult.compressibilityZ.toFixed(3)}` },
                    { upTo: 12.0, label: 'Dilute Gas', tone: 'nominal', meaning: 'Behaves close to Ideal Gas Law.' },
                  ]}
                />
                <ThresholdSlider
                  label="Gas Temperature"
                  unit="K"
                  value={gasTempK}
                  min={150}
                  max={900}
                  step={10}
                  onChange={setGasTempK}
                  thresholdValue={300}
                  thresholdLabel="27 °C"
                  zones={[
                    { upTo: 240, label: 'Cold Condensation', tone: 'caution', meaning: 'Attractions dominate (Z < 1).' },
                    { upTo: 900, label: 'High Speed KE', tone: 'nominal', meaning: `v_rms = ${Math.round(gasResult.vRmsMetersSec)} m/s` },
                  ]}
                />
                <ThresholdSlider
                  label="Gas Amount (Moles n)"
                  unit="mol"
                  value={gasMoles}
                  min={0.2}
                  max={3.0}
                  step={0.1}
                  onChange={setGasMoles}
                  thresholdValue={1.0}
                  thresholdLabel="1.0 mol"
                  zones={[
                    { upTo: 1.5, label: 'Moderate', tone: 'nominal', meaning: `${(gasMoles * 6.022e23).toExponential(2)} molecules` },
                    { upTo: 3.0, label: 'High Density', tone: 'caution', meaning: 'Increases collision rate & nb crowding.' },
                  ]}
                />
              </div>
            </>
          )}

          {subTab === 'electrochemistry-redox' && (
            <>
              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#FF9900] block mb-1">LEFT BEAKER HALF-CELL</span>
                  <div className="grid grid-cols-4 gap-1">
                    {HALF_CELL_ORDER.map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setLeftCell(id)}
                        className={`px-2 py-1.5 font-mono text-[11px] font-bold border border-black cursor-pointer ${
                          leftCell === id ? 'bg-[#FF9900] text-black' : 'bg-canvas-sub text-text-secondary'
                        }`}
                      >
                        {HALF_CELLS[id].symbol}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#00FF66] block mb-1">RIGHT BEAKER HALF-CELL</span>
                  <div className="grid grid-cols-4 gap-1">
                    {HALF_CELL_ORDER.map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setRightCell(id)}
                        className={`px-2 py-1.5 font-mono text-[11px] font-bold border border-black cursor-pointer ${
                          rightCell === id ? 'bg-[#00FF66] text-black' : 'bg-canvas-sub text-text-secondary'
                        }`}
                      >
                        {HALF_CELLS[id].symbol}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
                <ThresholdSlider
                  label="Left Ion Concentration"
                  unit="M"
                  value={leftMolar}
                  min={0.01}
                  max={2.5}
                  step={0.05}
                  onChange={setLeftMolar}
                  thresholdValue={1.0}
                  thresholdLabel="1.0 M SHE"
                  zones={[{ upTo: 2.5, label: 'Molarity', tone: 'nominal', meaning: 'Shifts Nernst voltage!' }]}
                />
                <ThresholdSlider
                  label="Right Ion Concentration"
                  unit="M"
                  value={rightMolar}
                  min={0.01}
                  max={2.5}
                  step={0.05}
                  onChange={setRightMolar}
                  thresholdValue={1.0}
                  thresholdLabel="1.0 M SHE"
                  zones={[{ upTo: 2.5, label: 'Molarity', tone: 'nominal', meaning: 'Higher oxidant boosts cell V.' }]}
                />
                <ThresholdSlider
                  label="External Circuit Load"
                  unit="Ω"
                  value={loadOhms}
                  min={2}
                  max={100}
                  step={2}
                  onChange={setLoadOhms}
                  thresholdValue={10}
                  thresholdLabel="LED Load"
                  zones={[
                    { upTo: 20, label: 'High Current', tone: 'discovery', meaning: `${(cellResult.currentAmps * 1000).toFixed(0)} mA` },
                    { upTo: 100, label: 'Light Load', tone: 'nominal', meaning: `${cellResult.powerWatts.toFixed(2)} W output` },
                  ]}
                />
                <ThresholdSlider
                  label="Electrolyte Temperature"
                  unit="K"
                  value={cellTempK}
                  min={250}
                  max={380}
                  step={5}
                  onChange={setCellTempK}
                  thresholdValue={298}
                  thresholdLabel="298 K"
                  zones={[{ upTo: 380, label: 'Nernst Thermal', tone: 'nominal', meaning: 'Scales (RT/nF) ln Q term.' }]}
                />
              </div>
            </>
          )}
        </div>

        {/* Right Canvas & Live Readouts */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 bg-canvas-surface border-2 border-black shadow-[6px_6px_0px_#000] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="font-bold text-cern-cyan">
                {CHEM_TABS.find((t) => t.id === subTab)?.label.toUpperCase()}
              </span>
              <div className="flex items-center gap-1 rounded-lg overflow-hidden border border-white/15 bg-slate-950">
                {([
                  ['dark', 'Lab'],
                  ['blueprint', 'Blueprint'],
                  ['vox', 'Vox'],
                ] as const).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setChemStyle(id)}
                    className={`px-2 py-0.5 text-[10px] font-bold cursor-pointer transition-colors ${
                      chemStyle === id ? 'bg-cyan-400 text-slate-950' : 'text-text-secondary hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="relative w-full h-[380px] bg-[#05080F] rounded-lg border border-white/15 overflow-hidden shadow-[0_8px_28px_rgba(0,0,0,0.45)]"
              style={{
                filter:
                  chemStyle === 'blueprint'
                    ? 'saturate(1.2) contrast(1.12) hue-rotate(-10deg)'
                    : chemStyle === 'vox'
                    ? 'sepia(0.32) contrast(1.08) saturate(0.9)'
                    : 'none',
              }}
            >
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="w-full h-full block cursor-crosshair touch-none"
                aria-label="Interactive chemistry simulation canvas"
              />
              {chemStyle === 'blueprint' && (
                <div
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                />
              )}
            </div>

            {/* One-Click "What If?" Chemistry Experiments */}
            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono">
              <span className="text-amber-300 font-bold uppercase mr-1">What If?:</span>
              <button
                type="button"
                onClick={() => {
                  setSubTab('acids-bases');
                  setAnalyte('acetic');
                  setBaseAddedMl(Number(acidVolMl.toFixed(1)));
                }}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-text-secondary hover:text-white cursor-pointer transition-colors"
              >
                Equivalence Flash?
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubTab('kinetics-arrhenius');
                  setTempK(880);
                  setCatPct(70);
                }}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-text-secondary hover:text-white cursor-pointer transition-colors"
              >
                880 K + 70% Catalyst?
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubTab('gas-laws');
                  setGasVolumeL(0.6);
                  setGasTempK(280);
                }}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-text-secondary hover:text-white cursor-pointer transition-colors"
              >
                Crush Gas to 0.6 L?
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubTab('electrochemistry-redox');
                  setLeftCell('li');
                  setRightCell('au');
                }}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-text-secondary hover:text-white cursor-pointer transition-colors"
              >
                Max Li / Au Battery?
              </button>
            </div>

            {/* Per-sub-tab Dynamic Metric Cards */}
            {subTab === 'acids-bases' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-cern-cyan">ACTIVE pH</div>
                  <div className="text-xl font-display font-bold text-white">{titration.ph.toFixed(2)}</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#00FF66]">pOH / [H⁺]</div>
                  <div className="text-xs font-bold text-white mt-1">{titration.poh.toFixed(2)}</div>
                  <div className="text-[10px] text-text-muted">{titration.hPlusMolarity.toExponential(1)} M</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#FFE600]">EQUIVALENCE</div>
                  <div className="text-sm font-bold text-white mt-1">{titration.equivalenceMl.toFixed(1)} mL</div>
                  <div className="text-[10px] text-text-muted">at pH {titration.equivalencePh.toFixed(2)}</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-cern-magenta">REGIME</div>
                  <div className="text-xs font-bold text-white mt-1">{titration.regime}</div>
                </div>
              </div>
            )}

            {subTab === 'kinetics-arrhenius' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#00FF66]">EFFECTIVE Ea</div>
                  <div className="text-lg font-display font-bold text-white">{kinetics.effectiveEaKjMol.toFixed(1)} kJ</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-cern-cyan">CATALYST BOOST</div>
                  <div className="text-sm font-bold text-white mt-1">
                    {kinetics.catalyticSpeedupFactor > 1e4
                      ? `${kinetics.catalyticSpeedupFactor.toExponential(1)}×`
                      : `${kinetics.catalyticSpeedupFactor.toFixed(1)}×`}
                  </div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#FFE600]">REACTION RATE</div>
                  <div className="text-xs font-bold text-white mt-1">{kinetics.reactionRateMolLs.toExponential(2)} M/s</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-text-muted">STATUS</div>
                  <div className="text-xs font-bold text-white mt-1">{kinetics.regimeLabel}</div>
                </div>
              </div>
            )}

            {subTab === 'vsepr-bonding' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-cern-cyan">SHAPE</div>
                  <div className="text-xs font-bold text-white mt-1">{molecule.molecularShape}</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#00FF66]">HYBRID / ANGLE</div>
                  <div className="text-sm font-bold text-white mt-1">
                    {molecule.hybridization} · {molecule.idealBondAngleDeg}°
                  </div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#FFE600]">BOND TYPE</div>
                  <div className="text-xs font-bold text-white mt-1">{molecule.bondTypeLabel}</div>
                  <div className="text-[10px] text-text-muted">{molecule.ionicCharacterPct.toFixed(0)}% ionic</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-cern-magenta">POLARITY</div>
                  <div className="text-xs font-bold text-white mt-1">
                    {molecule.isPolarMolecule ? `${molecule.netDipoleDebye.toFixed(2)} D Polar` : 'Nonpolar (0 D)'}
                  </div>
                </div>
              </div>
            )}

            {subTab === 'gas-laws' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-sky-400">IDEAL P</div>
                  <div className="text-lg font-display font-bold text-white">{gasResult.idealPressureAtm.toFixed(2)} atm</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#00FF66]">REAL P (VdW)</div>
                  <div className="text-lg font-display font-bold text-white">{gasResult.realPressureAtm.toFixed(2)} atm</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#FFE600]">COMPRESSIBILITY Z</div>
                  <div className="text-lg font-display font-bold text-white">{gasResult.compressibilityZ.toFixed(3)}</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-cern-cyan">RMS SPEED</div>
                  <div className="text-sm font-bold text-white mt-1">{Math.round(gasResult.vRmsMetersSec)} m/s</div>
                </div>
              </div>
            )}

            {subTab === 'electrochemistry-redox' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#FFE600]">NERNST E_cell</div>
                  <div className="text-xl font-display font-bold text-white">{cellResult.nernstCellVolts.toFixed(2)} V</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-cern-cyan">STANDARD E°</div>
                  <div className="text-sm font-bold text-white mt-1">{cellResult.e0CellVolts.toFixed(2)} V</div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-[#00FF66]">CURRENT / POWER</div>
                  <div className="text-xs font-bold text-white mt-1">
                    {(cellResult.currentAmps * 1000).toFixed(0)} mA · {cellResult.powerWatts.toFixed(2)} W
                  </div>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <div className="text-[10px] text-cern-magenta">ΔG GIBBS</div>
                  <div className="text-xs font-bold text-white mt-1">{cellResult.deltaGKjPerMol.toFixed(1)} kJ/mol</div>
                </div>
              </div>
            )}
          </div>

          {/* Formula & Deep Link Card */}
          <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
            <div className="p-3 bg-canvas-sub border border-black flex flex-wrap items-center justify-between gap-3">
              {subTab === 'acids-bases' && (
                <MathFormula tex="\text{pH} = -\log_{10}[\text{H}^+],\qquad \text{pH} = \text{p}K_a + \log_{10}\left(\frac{[\text{A}^-]}{[\text{HA}]}\right)" />
              )}
              {subTab === 'kinetics-arrhenius' && (
                <MathFormula tex={kinetics.reactionTex + ',\\quad k = A\\,e^{-E_{a,\\text{eff}} / (RT)}'} />
              )}
              {subTab === 'vsepr-bonding' && (
                <MathFormula tex="\text{Ionic \%} = \left(1 - e^{-0.25(\Delta\chi)^2}\right)\times 100\%,\qquad \vec{\mu}_{\text{net}} = \sum_i q_i \vec{r}_i" />
              )}
              {subTab === 'gas-laws' && (
                <MathFormula tex="\left(P + \frac{a n^2}{V^2}\right)(V - n b) = n R T, \qquad v_{\text{rms}} = \sqrt{\frac{3RT}{M}}" />
              )}
              {subTab === 'electrochemistry-redox' && (
                <MathFormula tex="E_{\text{cell}} = E^\circ_{\text{cell}} - \frac{RT}{nF}\ln Q, \qquad \Delta G = -n F E_{\text{cell}}" />
              )}
              <div className="flex items-center gap-3 text-xs font-mono">
                <Link href="/simulations?module=periodic-table" className="text-cern-cyan hover:underline flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Periodic Table (118)
                </Link>
                <Link href="/simulations?module=planetary-survival&sub=isru-chemistry" className="text-[#00FF66] hover:underline flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5" /> Space ISRU Chemistry
                </Link>
              </div>
            </div>
          </div>
        </div>
        </div>
      )}
    </div>
  );
};
