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
  drawCanvasTag,
  drawCernGridBackdrop,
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
        const rightX = Math.floor(width * 0.43);
        const plotW = width - rightX - 24;

        // Left pane: Erlenmeyer Flask + live color-changing indicator & H+/OH- ions
        const flaskX = leftW * 0.5 + 8;
        const flaskBottom = height - 48;
        const liquidHeight = 85 + Math.min(85, baseAddedRef.current * 1.45);

        // Burette drip tip at top
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2;
        ctx.strokeRect(flaskX - 7, 36, 14, 52);
        const dropY = 92 + ((t * 95) % 88);
        if (baseAddedRef.current > 0) {
          drawAdditiveGlowDot(ctx, flaskX, dropY, 4.5, '0, 229, 255', 0.9);
        }

        // Flask outline
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(flaskX - 18, 128);
        ctx.lineTo(flaskX - 74, flaskBottom);
        ctx.lineTo(flaskX + 74, flaskBottom);
        ctx.lineTo(flaskX + 18, 128);
        ctx.stroke();

        // Colored solution inside flask
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(flaskX - 18, 128);
        ctx.lineTo(flaskX - 72, flaskBottom - 2);
        ctx.lineTo(flaskX + 72, flaskBottom - 2);
        ctx.lineTo(flaskX + 18, 128);
        ctx.closePath();
        ctx.clip();

        ctx.fillStyle = tit.indicatorColorHex;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(flaskX - 80, flaskBottom - liquidHeight, 160, liquidHeight + 4);
        ctx.globalAlpha = 1;

        // Swirling H+ (red-pink) and OH- (cyan) ions
        const hRatio = Math.max(0.08, Math.min(0.95, 1 - tit.ph / 14));
        for (let i = 0; i < 16; i++) {
          const ang = t * 1.7 + i * 1.1;
          const ix = flaskX + Math.sin(ang + i) * 38;
          const iy = flaskBottom - 18 - ((i * 11 + Math.cos(t + i) * 14) % Math.max(20, liquidHeight - 24));
          const isAcidIon = i / 16 < hRatio;
          drawAdditiveGlowDot(ctx, ix, iy, 4, isAcidIon ? '255, 60, 100' : '0, 229, 255', 0.85);
        }
        ctx.restore();

        drawCanvasTag(ctx, 16, 22, 'CLICK FLASK TO DROP +1 mL NaOH', '#00E5FF', 'left');
        drawCanvasTag(
          ctx,
          flaskX,
          height - 20,
          `pH ${tit.ph.toFixed(2)} · ${tit.indicatorColorLabel.toUpperCase()}`,
          '#FFE600',
          'center'
        );

        // Right pane: Live Titration Curve Canvas (click anywhere to jump mL!)
        const plotTop = 44;
        const plotH = height - 86;
        const curve = tit.curve;
        const maxMl = curve[curve.length - 1]?.vBaseMl ?? 50;

        ctx.strokeStyle = 'rgba(148,163,184,0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(rightX, plotTop, plotW, plotH);

        // Draw pH 7 neutral line
        const y7 = plotTop + plotH * (1 - 7 / 14);
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
        ctx.beginPath();
        ctx.moveTo(rightX, y7);
        ctx.lineTo(rightX + plotW, y7);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw titration sigmoid curve
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        curve.forEach((pt, idx) => {
          const px = rightX + (pt.vBaseMl / maxMl) * plotW;
          const py = plotTop + plotH * (1 - pt.ph / 14);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        // Equivalence marker
        const eqX = rightX + (Math.min(maxMl, tit.equivalenceMl) / maxMl) * plotW;
        const eqY = plotTop + plotH * (1 - tit.equivalencePh / 14);
        drawAdditiveGlowDot(ctx, eqX, eqY, 7, '255, 230, 0', 0.9);

        // Current Cursor Point
        const curX = rightX + (Math.min(maxMl, baseAddedRef.current) / maxMl) * plotW;
        const curY = plotTop + plotH * (1 - tit.ph / 14);
        drawAdditiveGlowDot(ctx, curX, curY, 10, '255, 0, 85', 0.95);

        drawCanvasTag(
          ctx,
          rightX,
          22,
          'CLICK ANYWHERE ON CURVE TO SET NaOH VOLUME',
          '#FFE600',
          'left'
        );
        drawCanvasTag(
          ctx,
          rightX + plotW,
          height - 20,
          `Eq Pt: ${tit.equivalenceMl.toFixed(1)} mL @ pH ${tit.equivalencePh.toFixed(2)}`,
          '#00FF66',
          'right'
        );
      } else if (subTab === 'kinetics-arrhenius') {
        const kin = kineticsRef.current;
        const leftW = Math.floor(width * 0.44);
        const rightX = Math.floor(width * 0.47);
        const plotW = width - rightX - 20;

        // Left: Live particle collision reaction chamber
        const boxX = 16;
        const boxY = 42;
        const boxW = leftW - 22;
        const boxH = height - 76;
        ctx.fillStyle = '#060A13';
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(boxX, boxY, boxW, boxH);

        const speed = 1.0 + (tempKRef.current - 250) / 140;
        const nMol = Math.round(14 + concRef.current * 8 + particleBurstRef.current);
        if (particleBurstRef.current > 0 && Math.floor(t * 20) % 10 === 0) {
          particleBurstRef.current = Math.max(0, particleBurstRef.current - 1);
        }

        const successFrac = Math.min(0.95, 0.08 + Math.log10(Math.max(1, kin.rateConstantNorm * 12)) * 0.22);
        for (let i = 0; i < nMol; i++) {
          const px =
            boxX + 14 + Math.abs(Math.sin(t * speed * (0.6 + (i % 5) * 0.14) + i * 2.1)) * (boxW - 28);
          const py =
            boxY + 14 + Math.abs(Math.cos(t * speed * (0.55 + (i % 4) * 0.16) + i * 1.7)) * (boxH - 28);
          const reacted = (i / nMol) < successFrac;
          drawAdditiveGlowDot(
            ctx,
            px,
            py,
            reacted ? 6.5 : 5,
            reacted ? '0, 255, 102' : '255, 180, 0',
            0.9
          );
        }

        drawCanvasTag(ctx, boxX, 22, 'CLICK CHAMBER TO INJECT REACTANTS', '#00E5FF', 'left');
        drawCanvasTag(
          ctx,
          boxX + boxW / 2,
          height - 18,
          `${kin.regimeLabel} · ${kin.catalyticSpeedupFactor > 1e4 ? `${kin.catalyticSpeedupFactor.toExponential(1)}×` : `${kin.catalyticSpeedupFactor.toFixed(1)}×`} CATALYST BOOST`,
          '#00FF66',
          'center'
        );

        // Right: Energy Profile (Uncatalyzed Dashed vs Catalyzed Emerald Curve)
        const plotTop = 44;
        const plotH = height - 86;
        ctx.strokeStyle = 'rgba(148,163,184,0.35)';
        ctx.strokeRect(rightX, plotTop, plotW, plotH);

        const maxKj = 210;
        // Uncatalyzed hill
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        kin.energyCurve.forEach((pt, idx) => {
          const cx = rightX + pt.rxnCoord * plotW;
          const cy = plotTop + plotH * (1 - Math.min(1, pt.uncatalyzedKj / maxKj));
          if (idx === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        });
        ctx.stroke();
        ctx.setLineDash([]);

        // Catalyzed lowered pathway
        ctx.strokeStyle = '#00FF66';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        kin.energyCurve.forEach((pt, idx) => {
          const cx = rightX + pt.rxnCoord * plotW;
          const cy = plotTop + plotH * (1 - Math.min(1, pt.catalyzedKj / maxKj));
          if (idx === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        });
        ctx.stroke();

        drawCanvasTag(ctx, rightX, 22, 'POTENTIAL ENERGY HILL (UNCATALYZED vs CATALYZED)', '#FFE600', 'left');
        drawCanvasTag(
          ctx,
          rightX + plotW,
          height - 18,
          `Effective Ea = ${kin.effectiveEaKjMol.toFixed(1)} kJ/mol`,
          '#FFE600',
          'right'
        );
      } else if (subTab === 'vsepr-bonding') {
        const mol = moleculeRef.current;
        if (!rotRef.current.dragging && isPlaying && !reduceMotion) {
          rotRef.current.yaw += 0.012;
        }
        const yaw = rotRef.current.yaw;
        const pitch = rotRef.current.pitch;
        const cx = width * 0.5;
        const cy = height * 0.52;
        const scale = 115;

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

        // Draw bonds / lone-pair lobes first
        projected.forEach((p) => {
          if (p.node.kind === 'outer') {
            ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
            ctx.lineWidth = 4.5 * p.scale;
            ctx.beginPath();
            ctx.moveTo(centerProj.sx, centerProj.sy);
            ctx.lineTo(p.sx, p.sy);
            ctx.stroke();
          } else if (p.node.kind === 'lone-pair') {
            ctx.fillStyle = 'rgba(192, 132, 252, 0.22)';
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.75)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, 22 * p.scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        });

        // Sort nodes back-to-front by z-depth for clean 3D occlusion
        const sorted = [...projected].sort((a, b) => a.depth - b.depth);
        sorted.forEach((p) => {
          if (p.node.kind === 'lone-pair') {
            drawAdditiveGlowDot(ctx, p.sx - 5, p.sy, 4, '192, 132, 252', 0.9);
            drawAdditiveGlowDot(ctx, p.sx + 5, p.sy, 4, '192, 132, 252', 0.9);
            drawCanvasTag(ctx, p.sx, p.sy - 14, 'LP e⁻', '#E9D5FF', 'center');
          } else {
            const rad = (p.node.kind === 'center' ? 24 : 17) * p.scale;
            const rgb = p.node.kind === 'center' ? '0, 229, 255' : mol.deltaChi >= 1.7 ? '255, 230, 0' : '0, 255, 102';
            drawAdditiveGlowDot(ctx, p.sx, p.sy, rad * 1.45, rgb, 0.75);
            ctx.fillStyle = p.node.color;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#020617';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.node.label, p.sx, p.sy);
          }
        });

        drawCanvasTag(ctx, 18, 22, 'DRAG ANYWHERE TO ROTATE 3D VSEPR MOLECULE', '#00E5FF', 'left');
        drawCanvasTag(
          ctx,
          width / 2,
          height - 18,
          `${mol.molecularShape.toUpperCase()} · ${mol.hybridization} · BOND ANGLE ${mol.idealBondAngleDeg}° · ${mol.isPolarMolecule ? `POLAR (${mol.netDipoleDebye.toFixed(2)} D)` : 'NONPOLAR'}`,
          '#FFE600',
          'center'
        );
      } else if (subTab === 'gas-laws') {
        const gRes = gasRef.current;
        const { gasVolumeL: volL, gasTempK: tK, gasMoles: nMol } = gasInputsRef.current;
        const leftW = Math.floor(width * 0.56);
        const cylX = 36;
        const cylW = leftW - 60;
        const cylTop = 44;
        const cylBottom = height - 42;
        const cylMaxH = cylBottom - cylTop;

        const volFrac = Math.max(0.08, Math.min(1, volL / 12));
        const pistonY = cylBottom - volFrac * cylMaxH;

        // Cylinder wall & trapped volume
        ctx.fillStyle = '#060A14';
        ctx.fillRect(cylX, cylTop, cylW, cylMaxH);
        ctx.fillStyle = gRes.nearCondensationRisk ? 'rgba(56, 189, 248, 0.14)' : 'rgba(0, 229, 255, 0.08)';
        ctx.fillRect(cylX, pistonY, cylW, cylBottom - pistonY);
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 2;
        ctx.strokeRect(cylX, cylTop, cylW, cylMaxH);

        // Animated gas molecules bouncing inside (cylX, pistonY -> cylBottom)
        const nDots = Math.min(48, Math.max(8, Math.round(nMol * 16)));
        const velFactor = gRes.vRmsMetersSec / 350;
        const boxH = Math.max(24, cylBottom - pistonY - 12);
        for (let i = 0; i < nDots; i++) {
          const mx =
            cylX + 8 + Math.abs(Math.sin(t * velFactor * (0.7 + (i % 6) * 0.12) + i * 1.9)) * (cylW - 16);
          const my =
            pistonY + 6 + Math.abs(Math.cos(t * velFactor * (0.65 + (i % 5) * 0.15) + i * 2.3)) * boxH;
          const mRgb = tK > 550 ? '255, 70, 70' : tK < 220 ? '56, 189, 248' : '0, 255, 102';
          drawAdditiveGlowDot(ctx, mx, my, 4.2, mRgb, 0.9);
        }

        // Movable Draggable Piston Head
        ctx.fillStyle = '#FFE600';
        ctx.fillRect(cylX - 2, pistonY - 10, cylW + 4, 12);
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(cylX + cylW * 0.45, 10, cylW * 0.1, pistonY - 18);

        drawCanvasTag(ctx, cylX, 22, 'DRAG YELLOW PISTON UP/DOWN TO COMPRESS GAS', '#FFE600', 'left');

        // Right pane: Ideal vs Real Van der Waals Pressure Meter
        const panelX = leftW + 8;
        const panelW = width - panelX - 18;
        const maxBarAtm = Math.max(gRes.idealPressureAtm, gRes.realPressureAtm, 30);

        ctx.fillStyle = '#09101E';
        ctx.fillRect(panelX, 44, panelW, height - 86);
        ctx.strokeStyle = 'rgba(0,229,255,0.4)';
        ctx.strokeRect(panelX, 44, panelW, height - 86);

        const drawMeter = (yPos: number, label: string, val: number, col: string) => {
          ctx.fillStyle = '#CBD5E1';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`${label}: ${val.toFixed(2)} atm`, panelX + 14, yPos);
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(panelX + 14, yPos + 8, panelW - 28, 18);
          ctx.fillStyle = col;
          ctx.fillRect(panelX + 14, yPos + 8, Math.min(1, val / maxBarAtm) * (panelW - 28), 18);
        };

        drawMeter(82, 'Ideal Pressure (PV=nRT)', gRes.idealPressureAtm, '#38BDF8');
        drawMeter(152, 'Real Pressure (Van der Waals)', gRes.realPressureAtm, '#00FF66');

        ctx.fillStyle = '#FFE600';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`Compressibility Z = ${gRes.compressibilityZ.toFixed(3)}`, panelX + 14, 232);
        ctx.fillStyle = '#00E5FF';
        ctx.fillText(`v_rms = ${Math.round(gRes.vRmsMetersSec)} m/s`, panelX + 14, 258);
      } else {
        // 5. Galvanic Cell & Nernst Battery Canvas
        const cRes = cellRef.current;
        const { leftCell: lId, rightCell: rId } = cellSelRef.current;
        const lSpec = HALF_CELLS[lId];
        const rSpec = HALF_CELLS[rId];

        const bx1 = width * 0.23;
        const bx2 = width * 0.77;
        const beakerW = 132;
        const beakerH = 152;
        const beakerY = 174;

        const drawBeaker = (cx: number, spec: typeof lSpec, isAnode: boolean) => {
          ctx.fillStyle = spec.solutionColor;
          ctx.globalAlpha = 0.25;
          ctx.fillRect(cx - beakerW / 2, beakerY + 26, beakerW, beakerH - 26);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 2;
          ctx.strokeRect(cx - beakerW / 2, beakerY, beakerW, beakerH);

          // Metal electrode bar (anode subtly thinner, cathode plated thicker!)
          const barW = isAnode ? 20 : 28;
          ctx.fillStyle = spec.metalColor;
          ctx.fillRect(cx - barW / 2, beakerY - 32, barW, 134);
          ctx.strokeStyle = '#020617';
          ctx.strokeRect(cx - barW / 2, beakerY - 32, barW, 134);

          drawCanvasTag(
            ctx,
            cx,
            beakerY + beakerH + 18,
            `${spec.symbol} (${isAnode ? 'ANODE OX' : 'CATHODE RED'})`,
            isAnode ? '#FF9900' : '#00FF66',
            'center'
          );
          drawCanvasTag(ctx, cx, beakerY - 46, `E° = ${spec.e0Volts >= 0 ? '+' : ''}${spec.e0Volts.toFixed(2)}V`, '#E2E8F0', 'center');
        };

        const leftIsAnode = cRes.anode.id === lSpec.id;
        drawBeaker(bx1, lSpec, leftIsAnode);
        drawBeaker(bx2, rSpec, !leftIsAnode);

        // Salt Bridge U-Tube
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
        ctx.lineWidth = 16;
        ctx.beginPath();
        ctx.moveTo(bx1 + 36, beakerY + 60);
        ctx.lineTo(bx1 + 36, beakerY - 12);
        ctx.lineTo(bx2 - 36, beakerY - 12);
        ctx.lineTo(bx2 - 36, beakerY + 60);
        ctx.stroke();

        // Top wire + Live Voltage Bulb/LED
        ctx.strokeStyle = '#FFE600';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx1, beakerY - 32);
        ctx.lineTo(bx1, 68);
        ctx.lineTo(bx2, 68);
        ctx.lineTo(bx2, beakerY - 32);
        ctx.stroke();

        const bulbGlow = Math.min(1, cRes.nernstCellVolts / 3.2);
        drawAdditiveGlowDot(ctx, width * 0.5, 68, 28 * (0.4 + bulbGlow), '255, 230, 0', bulbGlow);
        drawCanvasTag(
          ctx,
          width * 0.5,
          68,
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
            drawAdditiveGlowDot(ctx, ex, 68, 5, '0, 229, 255', 0.95);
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
          title="ELI5: What pH Really Measures & Why Buffers Resist Acid Shocks"
          analogy="Acids toss spare H⁺ protons into water; bases throw OH⁻ sponges that soak them up! A strong acid gives away every proton immediately, while a weak acid (like vinegar or ocean carbonic acid) holds half back in reserve—creating a buffer shield until every single drop hits the exact Equivalence Point and switches the indicator color."
          whatToTry="Click directly inside the flask (+1 mL drop) or click anywhere on the right titration curve!"
        />
      )}
      {subTab === 'kinetics-arrhenius' && (
        <Eli5Card
          title="ELI5: Why Heat & Catalysts Speed Up Chemical Reactions"
          analogy="Molecules only react if they crash hard enough to climb over an energy hill (Activation Energy Ea). Heating makes molecules race faster like bumper cars, while adding a catalyst carves a tunnel through the middle of the hill so millions more collisions succeed!"
          whatToTry="Click inside the particle box to inject reactants, then slide Catalyst Barrier Drop toward 70%!"
        />
      )}
      {subTab === 'vsepr-bonding' && (
        <Eli5Card
          title="ELI5: Why Water (H₂O) Bends at 104.5° While CO₂ Stays Arrow-Straight"
          analogy="Negative electron pairs hate sitting near neighbors and push as far apart in 3D space as possible! Water has two invisible lone-pair electron balloons squishing the hydrogen arms down into a V-shape (making H₂O magnetic/polar enough to dissolve salts), while CO₂ pulls equally both ways."
          whatToTry="Drag directly across the 3D molecule to spin it, or switch Custom Axial/Lone Pairs!"
        />
      )}
      {subTab === 'gas-laws' && (
        <Eli5Card
          title="ELI5: Ideal Gas vs. Real Sticky Molecules in a Squeeze Piston"
          analogy="Schoolbook PV=nRT pretends molecules are zero-size marbles that never attract each other. Real CO₂ or steam molecules briefly hug each other (lowering pressure Z<1), until you crush the piston so tight that their physical size leaves nowhere to move (spiking pressure Z>1)!"
          whatToTry="Drag the yellow piston up/down inside the canvas cylinder and sweep Temperature K!"
        />
      )}
      {subTab === 'electrochemistry-redox' && (
        <Eli5Card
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
              <span className="text-text-muted">HiDPI 60 FPS Interactive Viewport</span>
            </div>

            <div className="relative w-full h-[380px] bg-[#05080F] border-2 border-black overflow-hidden">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="w-full h-full block cursor-crosshair touch-none"
                aria-label="Interactive chemistry simulation canvas"
              />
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
