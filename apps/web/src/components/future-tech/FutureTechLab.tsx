'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AntimatterSpeciesId,
  calculateAntimatterYield,
  calculateDysonSwarm,
  calculateInterstellarMission,
  calculateKugelblitzCore,
  calculateMassDriver,
  calculateMatrioshkaBrain,
  calculateRotatingHabitat,
  calculateSpaceElevatorTether,
  HABITAT_PRESETS,
  HabitatPresetId,
  InterstellarDriveId,
  StarTargetId,
  STRUCTURAL_MATERIALS,
  StructuralMaterialId,
} from '@cern-x/sim-core';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawAxisChartFrame,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawLuminousStarfield,
  drawPhosphorCurve,
  drawShadedSphere,
  drawVectorArrow,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { FutureHabitat3DCanvas, MegaViewMode } from './FutureHabitat3DCanvas';
import {
  Orbit,
  Rocket,
  Sun,
  ArrowUpFromLine,
  Zap,
  ShieldAlert,
  CheckCircle2,
  Pause,
  Play,
  ArrowRight,
  Flame,
  Cpu,
  Disc,
} from 'lucide-react';

type LabTab =
  | 'habitats'
  | 'elevator'
  | 'mass-driver'
  | 'dyson'
  | 'interstellar'
  | 'antimatter'
  | 'matrioshka'
  | 'kugelblitz';

const TABS: { id: LabTab; label: string; icon: React.ReactNode }[] = [
  { id: 'habitats', label: 'Rotating Habitats (3D)', icon: <Orbit className="w-3.5 h-3.5" /> },
  { id: 'elevator', label: 'Space Elevator Tether', icon: <ArrowUpFromLine className="w-3.5 h-3.5" /> },
  { id: 'mass-driver', label: 'EM Mass Driver', icon: <Zap className="w-3.5 h-3.5" /> },
  { id: 'dyson', label: 'Dyson Swarm & Statites', icon: <Sun className="w-3.5 h-3.5" /> },
  { id: 'interstellar', label: 'Interstellar Drives', icon: <Rocket className="w-3.5 h-3.5" /> },
  { id: 'antimatter', label: 'Antimatter Energy & Trap', icon: <Flame className="w-3.5 h-3.5" /> },
  { id: 'matrioshka', label: 'Matrioshka Brain', icon: <Cpu className="w-3.5 h-3.5" /> },
  { id: 'kugelblitz', label: 'Kugelblitz BH Core', icon: <Disc className="w-3.5 h-3.5" /> },
];

const MATERIAL_LIST: StructuralMaterialId[] = ['steel', 'titanium', 'kevlar', 'cnt', 'graphene'];

const FORMULAS_LEDGER = [
  {
    title: 'Artificial Centrifugal Gravity & Coriolis',
    tex: 'g_{\\text{rim}} = \\frac{\\omega^2 R}{g_0}, \\qquad a_c = 2\\,\\omega\\,v_{\\text{walk}}, \\qquad \\frac{\\Delta g}{g} = \\frac{h}{R}',
    note: 'Large radii keep RPM below 2 rpm to eliminate inner-ear nausea while producing full 1 g.',
  },
  {
    title: 'Rotating Hull Hoop Stress (with Shielding)',
    tex: '\\sigma_{\\text{hoop}} = \\rho_{\\text{hull}}\\,v_{\\text{rim}}^2 + \\frac{(\\Sigma_{\\text{shield}}\\,g_{\\text{rim}} + P_{\\text{atm}})\\,R}{t_{\\text{hull}}}',
    note: 'Combines self-weight centrifugal tension with 4.5 t/m² cosmic-ray regolith shielding and 1 bar air load.',
  },
  {
    title: 'Rigid-Body Rotational Stability Ratio',
    tex: '\\frac{I_z}{I_x} = \\frac{1}{\\tfrac{1}{2} + \\tfrac{L^2}{12 R^2}} > 1',
    note: 'Kalpana One satisfies I_z > I_x so it spins stably without active nutation damping thrusters.',
  },
  {
    title: 'Space Elevator Exponential Taper Equation',
    tex: '\\frac{A_{\\text{GEO}}}{A_0} = \\exp\\!\\left(\\frac{\\rho}{\\sigma_{\\text{allow}}}\\int_{R_E}^{R_{\\text{GEO}}}\\left(\\frac{GM_E}{r^2} - \\omega_E^2 r\\right)dr\\right)',
    note: 'Explains why steel explodes past 10⁴⁰ taper ratio while carbon nanotubes achieve ~4–10× taper.',
  },
  {
    title: 'Electromagnetic Mass Driver Kinematics',
    tex: 'L = \\frac{v_{\\text{exit}}^2}{2a}, \\qquad P_{\\text{peak}} = \\frac{m\\,a\\,v_{\\text{exit}}}{\\eta}',
    note: 'Human-rated 3 g orbital tracks span ~1,088 km; 50 g lunar bulk cargo drivers need only ~6 km.',
  },
  {
    title: 'Dyson Swarm Kardashev & Statite Hover',
    tex: 'K = \\frac{\\log_{10} P - 6}{10}, \\qquad \\beta = \\frac{L_\\odot}{2\\pi G M_\\odot c\\,\\sigma_{\\text{areal}}}',
    note: 'When lightness β ≥ 1, solar radiation pressure cancels gravity and mirrors hover stationary!',
  },
  {
    title: 'Special-Relativistic Rocket Equation',
    tex: '\\frac{v}{c} = \\tanh\\!\\left(\\frac{I_{\\text{sp}}\\,g_0}{c}\\ln\\frac{m_0}{m_f}\\right), \\qquad \\tau = \\frac{t}{\\gamma}',
    note: 'Caps exhaust-driven speeds strictly below c while quantifying crew proper-time savings.',
  },
  {
    title: 'Antimatter–Matter Annihilation Yield',
    tex: 'E = 2\\,m_{\\bar{p}}\\,c^2, \\qquad R_{\\text{blast}} \\propto Y_{\\text{kt}}^{1/3}',
    note: '1 g antimatter + 1 g matter = 1.80×10¹⁴ J (~43 kt TNT). At CERN AD/ELENA rates (~ng/yr), 1 g takes tens of millions of years!',
  },
  {
    title: 'Matrioshka Brain & Landauer Limit',
    tex: '\\eta_{\\text{Carnot}} = 1 - \\frac{T_c}{T_h}, \\qquad E_{\\text{bit}} \\ge k_B T \\ln 2',
    note: 'Cascading stellar waste heat down toward the 2.725 K CMB maximizes theoretical computation per Joule.',
  },
  {
    title: 'Kugelblitz Hawking Radiation Power',
    tex: 'T_H = \\frac{\\hbar c^3}{8\\pi G M k_B}, \\qquad P_H = \\frac{\\hbar c^6}{15360\\pi G^2 M^2}',
    note: 'Smaller black holes shine dramatically hotter and evaporate much faster (lifetime ∝ M³).',
  },
];

export function FutureTechLab() {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [activeTab, setActiveTab] = useState<LabTab>('habitats');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Habitat State
  const [presetId, setPresetId] = useState<HabitatPresetId>('oneill');
  const [radiusM, setRadiusM] = useState<number>(HABITAT_PRESETS.oneill.radiusM);
  const [lengthM, setLengthM] = useState<number>(HABITAT_PRESETS.oneill.lengthM);
  const [rpm, setRpm] = useState<number>(HABITAT_PRESETS.oneill.rpm);
  const [materialId, setMaterialId] = useState<StructuralMaterialId>('steel');
  const [hullThicknessM, setHullThicknessM] = useState<number>(HABITAT_PRESETS.oneill.hullThicknessM);
  const [shieldAreal, setShieldAreal] = useState<number>(HABITAT_PRESETS.oneill.shieldArealKgM2);
  const [wallHeightKm, setWallHeightKm] = useState<number>(200);

  // Space Elevator State
  const [elevMat, setElevMat] = useState<StructuralMaterialId>('cnt');
  const [elevSF, setElevSF] = useState<number>(1.5);
  const [elevPayloadT, setElevPayloadT] = useState<number>(20);
  const [elevSpeedMs, setElevSpeedMs] = useState<number>(100);

  // Mass Driver State
  const [mdExitKmS, setMdExitKmS] = useState<number>(8.0);
  const [mdAccelG, setMdAccelG] = useState<number>(3.0);
  const [mdPayloadKg, setMdPayloadKg] = useState<number>(1000);
  const [mdRateHr, setMdRateHr] = useState<number>(6);
  const [mdEffPct, setMdEffPct] = useState<number>(75);

  // Dyson Swarm State
  const [dysonCovPct, setDysonCovPct] = useState<number>(2.5);
  const [dysonOrbitAu, setDysonOrbitAu] = useState<number>(0.72);
  const [dysonArealGM2, setDysonArealGM2] = useState<number>(1.4);
  const [dysonEffPct, setDysonEffPct] = useState<number>(40);

  // Interstellar State
  const [driveId, setDriveId] = useState<InterstellarDriveId>('fusion-daedalus');
  const [targetId, setTargetId] = useState<StarTargetId>('alpha-centauri');
  const [massRatio, setMassRatio] = useState<number>(25);
  const [laserPowerGw, setLaserPowerGw] = useState<number>(100);
  const [starPayloadT, setStarPayloadT] = useState<number>(12);

  // Antimatter Yield & Trap State
  const [amLogGrams, setAmLogGrams] = useState<number>(0); // 10^0 = 1 g
  const [amSpecies, setAmSpecies] = useState<AntimatterSpeciesId>('proton-antiproton');
  const [amPulseSeq, setAmPulseSeq] = useState<number>(0);

  // Matrioshka Brain State
  const [matShells, setMatShells] = useState<number>(4);
  const [matInnerK, setMatInnerK] = useState<number>(2200);
  const [matOuterK, setMatOuterK] = useState<number>(10);
  const [matStarLum, setMatStarLum] = useState<number>(1.0);

  // Kugelblitz Black Hole Core State
  const [kbMassLog10, setKbMassLog10] = useState<number>(9.5);

  const selectHabitatPreset = (id: Exclude<HabitatPresetId, 'custom'>) => {
    const p = HABITAT_PRESETS[id];
    setPresetId(id);
    setRadiusM(p.radiusM);
    setLengthM(p.lengthM);
    setRpm(p.rpm);
    setMaterialId(p.materialId);
    setHullThicknessM(p.hullThicknessM);
    setShieldAreal(p.shieldArealKgM2);
    setWallHeightKm(p.wallHeightKm || 200);
  };

  // Live @cern-x/sim-core calculations
  const habRes = useMemo(
    () =>
      calculateRotatingHabitat({
        radiusM,
        lengthM,
        rpm,
        materialId,
        hullThicknessM,
        shieldArealKgM2: shieldAreal,
        landFraction: presetId !== 'custom' ? HABITAT_PRESETS[presetId].landFraction : 0.65,
        openAir: presetId === 'bishop-ring',
        wallHeightKm,
      }),
    [radiusM, lengthM, rpm, materialId, hullThicknessM, shieldAreal, presetId, wallHeightKm]
  );

  const elevRes = useMemo(
    () =>
      calculateSpaceElevatorTether({
        materialId: elevMat,
        safetyFactor: elevSF,
        payloadTons: elevPayloadT,
        climberSpeedMs: elevSpeedMs,
      }),
    [elevMat, elevSF, elevPayloadT, elevSpeedMs]
  );

  const mdRes = useMemo(
    () =>
      calculateMassDriver({
        exitVelocityKmS: mdExitKmS,
        accelG: mdAccelG,
        payloadKg: mdPayloadKg,
        launchRatePerHr: mdRateHr,
        efficiencyPct: mdEffPct,
      }),
    [mdExitKmS, mdAccelG, mdPayloadKg, mdRateHr, mdEffPct]
  );

  const dysonRes = useMemo(
    () =>
      calculateDysonSwarm({
        coveragePct: dysonCovPct,
        orbitAu: dysonOrbitAu,
        mirrorArealGM2: dysonArealGM2,
        wasteHeatEffPct: dysonEffPct,
      }),
    [dysonCovPct, dysonOrbitAu, dysonArealGM2, dysonEffPct]
  );

  const starRes = useMemo(
    () =>
      calculateInterstellarMission({
        driveId,
        targetId,
        massRatio,
        laserPowerGw,
        payloadTons: starPayloadT,
      }),
    [driveId, targetId, massRatio, laserPowerGw, starPayloadT]
  );

  const amRes = useMemo(
    () =>
      calculateAntimatterYield({
        antimatterGrams: Math.pow(10, amLogGrams),
        species: amSpecies,
      }),
    [amLogGrams, amSpecies]
  );

  const matRes = useMemo(
    () =>
      calculateMatrioshkaBrain({
        shellCount: matShells,
        innerTempK: matInnerK,
        outerTempK: matOuterK,
        starLuminositySolar: matStarLum,
      }),
    [matShells, matInnerK, matOuterK, matStarLum]
  );

  const kbRes = useMemo(() => calculateKugelblitzCore(kbMassLog10), [kbMassLog10]);

  const mega3DMode: MegaViewMode =
    activeTab === 'dyson'
      ? 'dyson'
      : activeTab === 'elevator'
      ? 'elevator'
      : activeTab === 'mass-driver'
      ? 'mass-driver'
      : activeTab === 'interstellar'
      ? 'interstellar'
      : activeTab === 'antimatter'
      ? 'antimatter-lab'
      : activeTab === 'matrioshka'
      ? 'matrioshka'
      : activeTab === 'kugelblitz'
      ? 'kugelblitz'
      : presetId === 'stanford-torus'
      ? 'stanford-torus'
      : presetId === 'kalpana'
      ? 'kalpana'
      : presetId === 'bishop-ring'
      ? 'bishop-ring'
      : 'oneill';

  // Live 2D HiDPI Physics Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<number>(0);
  const liveRef = useRef({
    activeTab,
    isPlaying,
    reduceMotion,
    habRes,
    rpm,
    radiusM,
    elevRes,
    elevMat,
    mdRes,
    mdAccelG,
    mdExitKmS,
    dysonRes,
    dysonCovPct,
    dysonOrbitAu,
    starRes,
    driveId,
    amRes,
    amSpecies,
    matRes,
    kbRes,
  });
  liveRef.current = {
    activeTab,
    isPlaying,
    reduceMotion,
    habRes,
    rpm,
    radiusM,
    elevRes,
    elevMat,
    mdRes,
    mdAccelG,
    mdExitKmS,
    dysonRes,
    dysonCovPct,
    dysonOrbitAu,
    starRes,
    driveId,
    amRes,
    amSpecies,
    matRes,
    kbRes,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      visible = v;
    });
    let raf = 0;

    const render = () => {
      const s = liveRef.current;
      if (s.isPlaying && !s.reduceMotion && visible) {
        phaseRef.current += 0.018;
      }
      const t = phaseRef.current;
      const vp = setupHiDpiCanvas(canvas, 680, 320);
      if (vp && visible) {
        const { ctx, width: w, height: h } = vp;
        drawCernGridBackdrop(ctx, w, h, {
          accentColor: 'rgba(0, 229, 255, 0.05)',
          bgInner: '#091426',
          bgOuter: '#03060D',
          gridStep: 30,
        });

        const cy = (h - 38) * 0.52;

        if (s.activeTab === 'habitats') {
          drawLuminousStarfield(ctx, 0, 0, w, h - 42, t, 38, 707);
          // Left: Cross-section rotating ring + Coriolis dropped ball
          const cx = w * 0.3;
          const rPx = Math.max(54, Math.min(102, 54 + Math.log10(Math.max(100, s.radiusM)) * 10));
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * Math.max(0.2, Math.min(2.0, s.rpm * 0.45)));
          ctx.strokeStyle = s.habRes.structurallySafe ? '#00E5FF' : '#EF4444';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, rPx, 0, Math.PI * 2);
          ctx.stroke();
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI * 2) / 6;
            ctx.strokeStyle = k % 2 === 0 ? '#10B981' : '#38BDF8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, rPx - 5, a, a + Math.PI / 4);
            ctx.stroke();
          }
          ctx.restore();

          // Curved Coriolis drop trajectory
          const dropPhase = (t * 0.55) % 1;
          const deflect = Math.min(54, s.habRes.coriolisAccelAtWalkMs2 * 24);
          const pts = Array.from({ length: 18 }, (_, i) => {
            const u = i / 17;
            return { x: cx + u * u * deflect, y: cy - rPx * 0.6 + u * rPx * 1.48 };
          });
          drawPhosphorCurve(ctx, pts, '#FFE600', 2.0);
          const bPt = pts[Math.min(17, Math.floor(dropPhase * 17))];
          drawAdditiveGlowDot(ctx, bPt.x, bPt.y, 9, '255, 230, 0', 0.95);
          drawCanvasTag(ctx, cx, 22, 'CROSS-SECTION & CORIOLIS DROP', '#00E5FF', 'center');

          // Right: Hoop Stress vs Allowable Limit Bar Chart
          const bx = w * 0.56;
          const bw = w * 0.38;
          const stressRatio = Math.min(1.6, s.habRes.totalHoopStressMpa / Math.max(1, s.habRes.allowableStressMpa));
          drawCanvasTag(ctx, bx + bw * 0.5, 42, 'HOOP STRESS vs MATERIAL LIMIT', '#FFE600', 'center');
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(bx, 74, bw, 32);
          ctx.fillStyle = s.habRes.structurallySafe ? '#10B981' : '#EF4444';
          ctx.fillRect(bx, 74, Math.min(bw, bw * (stressRatio / 1.5)), 32);
          const limX = bx + bw * (1.0 / 1.5);
          ctx.strokeStyle = '#FFE600';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(limX, 66);
          ctx.lineTo(limX, 114);
          ctx.stroke();
          drawCanvasTag(ctx, limX, 128, 'ALLOWABLE LIMIT', '#FFE600', 'center');

          drawCanvasTag(
            ctx,
            bx,
            162,
            `σ_hoop = ${s.habRes.totalHoopStressMpa.toFixed(0)} MPa  |  SF = ${s.habRes.safetyFactor.toFixed(2)}×`,
            s.habRes.structurallySafe ? '#00FF66' : '#EF4444',
            'left'
          );
          drawCanvasTag(
            ctx,
            bx,
            192,
            `I_z / I_x = ${s.habRes.spinStabilityRatio.toFixed(2)} (${s.habRes.passivelySpinStable ? 'SPIN STABLE' : 'NEEDS DAMPING'})`,
            s.habRes.passivelySpinStable ? '#00E5FF' : '#FBBF24',
            'left'
          );
          drawCanvasTag(
            ctx,
            bx,
            222,
            `Usable Land: ${s.habRes.usableAreaKm2 >= 1000 ? `${(s.habRes.usableAreaKm2 / 1000).toFixed(1)}k` : s.habRes.usableAreaKm2.toFixed(1)} km²`,
            '#CBD5E1',
            'left'
          );
        } else if (s.activeTab === 'elevator') {
          const px = 54, py = 44, pw = w - 88, ph = h - 108;
          drawAxisChartFrame(
            ctx,
            px,
            py,
            pw,
            ph,
            [
              { frac: 0, label: '0 km' },
              { frac: 0.5, label: '18k' },
              { frac: 1, label: '36k GEO' },
            ],
            [
              { frac: 0, label: '1×' },
              { frac: 0.5, label: s.elevRes.taperRatio > 50 ? 'log' : `${Math.round(Math.max(2, s.elevRes.taperRatio * 0.5))}×` },
              { frac: 1, label: s.elevRes.taperRatio > 1e6 ? `10^${s.elevRes.log10TaperRatio.toFixed(0)}` : `${s.elevRes.taperRatio.toFixed(1)}×` },
            ],
            'Altitude (km)',
            'Area Ratio'
          );
          const pts = s.elevRes.profilePoints.map((pt) => {
            const u = pt.altKm / 35793;
            const norm =
              s.elevRes.taperRatio > 50
                ? Math.log10(Math.max(1, pt.areaRatio)) / Math.max(1, s.elevRes.log10TaperRatio)
                : (pt.areaRatio - 1) / Math.max(0.1, s.elevRes.taperRatio - 1);
            return { x: px + u * pw, y: py + ph - Math.min(1, Math.max(0, norm)) * ph };
          });
          drawPhosphorCurve(ctx, pts, s.elevRes.feasible ? '#00E5FF' : '#EF4444', 2.6);
          const climbU = (t * 0.25) % 1;
          const cPt = pts[Math.min(pts.length - 1, Math.floor(climbU * (pts.length - 1)))];
          drawAdditiveGlowDot(ctx, cPt.x, cPt.y, 10, '255, 230, 0', 0.95);
          drawCanvasTag(
            ctx,
            px + pw * 0.5,
            24,
            `TAPER PROFILE: ${STRUCTURAL_MATERIALS[s.elevMat].name.toUpperCase()} · ${s.elevRes.feasible ? 'FEASIBLE' : 'IMPOSSIBLE TAPER!'}`,
            s.elevRes.feasible ? '#00FF66' : '#EF4444',
            'center'
          );
        } else if (s.activeTab === 'mass-driver') {
          drawLuminousStarfield(ctx, 0, 0, w, h - 42, t, 32, 808);
          const x0 = 42, x1 = w - 46;
          const railW = x1 - x0;
          // Superconducting accelerator tunnel & energized coils
          ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
          ctx.fillRect(x0, cy - 26, railW, 52);
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2;
          ctx.strokeRect(x0, cy - 26, railW, 52);
          const prog = (t * Math.max(0.25, Math.min(1.6, s.mdAccelG * 0.14))) % 1;
          const sledX = x0 + Math.pow(prog, 2) * railW; // Constant acceleration x = ½ a t²!
          for (let c = 0; c < 14; c++) {
            const cxCoil = x0 + ((c + 0.5) / 14) * railW;
            const hot = Math.abs(cxCoil - sledX) < 55;
            ctx.strokeStyle = hot ? '#FFE600' : 'rgba(56, 189, 248, 0.35)';
            ctx.lineWidth = hot ? 4 : 2;
            ctx.beginPath();
            ctx.moveTo(cxCoil, cy - 32);
            ctx.lineTo(cxCoil, cy + 32);
            ctx.stroke();
          }
          drawAdditiveGlowDot(ctx, sledX, cy, 16, '0, 229, 255', 0.95);
          drawVectorArrow(ctx, sledX, cy, Math.min(w - 16, sledX + 26 + s.mdExitKmS * 3), cy, '#00FF66', 2.4, 7);
          drawCanvasTag(
            ctx,
            w * 0.5,
            32,
            `L = ${s.mdRes.trackLengthKm >= 100 ? s.mdRes.trackLengthKm.toFixed(0) : s.mdRes.trackLengthKm.toFixed(2)} km · EXIT = ${s.mdExitKmS.toFixed(1)} km/s (Mach ${s.mdRes.exitMachSeaLevel.toFixed(1)})`,
            '#FFE600',
            'center'
          );
          drawCanvasTag(ctx, w * 0.5, cy + 56, `PEAK RAIL POWER: ${s.mdRes.peakPowerMw.toFixed(0)} MW · ${s.mdRes.crewSafety}`, s.mdAccelG <= 3 ? '#00FF66' : s.mdAccelG <= 20 ? '#FBBF24' : '#FF0055', 'center');
        } else if (s.activeTab === 'dyson') {
          drawLuminousStarfield(ctx, 0, 0, w, h - 42, t, 54, 909);
          const sx = w * 0.34;
          drawAdditiveGlowDot(ctx, sx, cy, 48, '251, 191, 36', 0.92);
          drawShadedSphere(ctx, sx, cy, 24, '#F59E0B', '#FEF9C3', '#FACC15', 'rgba(0,0,0,0)');
          const orbR = Math.max(46, Math.min(108, 42 + s.dysonOrbitAu * 56));
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
          ctx.beginPath();
          ctx.ellipse(sx, cy, orbR, orbR * 0.65, 0.25, 0, Math.PI * 2);
          ctx.stroke();
          const nPanels = Math.max(4, Math.min(36, Math.round(4 + s.dysonCovPct * 0.32)));
          for (let i = 0; i < nPanels; i++) {
            const ang = t * 0.7 + (i * Math.PI * 2) / nPanels;
            const px = sx + Math.cos(ang) * orbR;
            const py = cy + Math.sin(ang) * orbR * 0.65;
            drawAdditiveGlowDot(ctx, px, py, 5.5, '0, 229, 255', 0.9);
          }
          // Kardashev Scale Meter on Right
          const kx = w * 0.66, kw = w * 0.28;
          drawCanvasTag(ctx, kx + kw * 0.5, 48, `KARDASHEV INDEX = ${s.dysonRes.kardashevIndex.toFixed(2)}`, '#FFE600', 'center');
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(kx, 76, kw, 26);
          const kFrac = Math.max(0, Math.min(1, s.dysonRes.kardashevIndex / 2.2));
          ctx.fillStyle = '#00E5FF';
          ctx.fillRect(kx, 76, kw * kFrac, 26);
          [0, 1, 2].forEach((kv) => {
            const tx = kx + (kv / 2.2) * kw;
            ctx.strokeStyle = '#94A3B8';
            ctx.beginPath(); ctx.moveTo(tx, 70); ctx.lineTo(tx, 110); ctx.stroke();
            ctx.fillStyle = '#CBD5E1';
            ctx.font = '10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`Type ${kv}`, tx, 124);
          });
          drawCanvasTag(
            ctx,
            kx + kw * 0.5,
            168,
            `STATITE β = ${s.dysonRes.statiteBeta.toFixed(2)} (${s.dysonRes.canHoverAsStatite ? 'HOVERS!' : 'ORBITS'})`,
            s.dysonRes.canHoverAsStatite ? '#00FF66' : '#FBBF24',
            'center'
          );
          drawCanvasTag(
            ctx,
            kx + kw * 0.5,
            200,
            `Mass ≈ ${(s.dysonRes.mercuryMassFraction * 100).toFixed(2)}% of Mercury`,
            '#CBD5E1',
            'center'
          );
        } else if (s.activeTab === 'interstellar') {
          // Interstellar Relativistic Travel & Twin Paradox Clock Comparison
          drawLuminousStarfield(ctx, 0, 0, w, h - 42, t, 64, 1111);
          const xStart = 58, xEnd = w - 62;
          drawShadedSphere(ctx, xStart, cy, 14, '#0284C7', '#E0F2FE', '#38BDF8');
          drawShadedSphere(ctx, xEnd, cy, 16, '#F59E0B', '#FEF9C3', '#FACC15');
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
          ctx.beginPath();
          ctx.moveTo(xStart, cy);
          ctx.lineTo(xEnd, cy);
          ctx.stroke();
          ctx.setLineDash([]);
          const speedVis = Math.max(0.18, Math.min(1.5, s.starRes.cruiseBetaC * 1.8));
          const uShip = (t * speedVis) % 1;
          const sx = xStart + uShip * (xEnd - xStart);
          drawAdditiveGlowDot(ctx, sx, cy, 14, s.driveId === 'antimatter-pion' ? '255, 0, 85' : '0, 229, 255', 0.95);
          drawPhosphorCurve(ctx, [{ x: Math.max(xStart, sx - 42), y: cy }, { x: sx, y: cy }], s.driveId === 'antimatter-pion' ? '#FF0055' : '#00E5FF', 2.8);

          drawCanvasTag(ctx, xStart, cy + 32, 'EARTH', '#38BDF8', 'center');
          drawCanvasTag(ctx, xEnd, cy + 34, s.starRes.targetName.toUpperCase(), '#FBBF24', 'center');
          drawCanvasTag(
            ctx,
            w * 0.5,
            34,
            `v = ${(s.starRes.cruiseBetaC * 100).toFixed(2)}% c  ·  γ = ${s.starRes.lorentzGamma.toFixed(3)}`,
            '#FFE600',
            'center'
          );
          drawCanvasTag(
            ctx,
            w * 0.32,
            h - 68,
            `EARTH CLOCK: ${s.starRes.earthTimeYears >= 1 ? `${s.starRes.earthTimeYears.toFixed(1)} yr` : `${(s.starRes.earthTimeYears * 365.25).toFixed(1)} d`}`,
            '#38BDF8',
            'center'
          );
          drawCanvasTag(
            ctx,
            w * 0.68,
            h - 68,
            `CREW CLOCK: ${s.starRes.shipProperTimeYears >= 1 ? `${s.starRes.shipProperTimeYears.toFixed(1)} yr` : `${(s.starRes.shipProperTimeYears * 365.25).toFixed(1)} d`}`,
            '#00FF66',
            'center'
          );
        } else if (s.activeTab === 'antimatter') {
          // Logarithmic Energy-Scale Comparison (Educational Yield vs Benchmarks)
          drawCanvasTag(ctx, w * 0.5, 24, 'LOG₁₀ ENERGY RELEASE COMPARISON (JOULES)', '#FFE600', 'center');
          const refs = [
            { label: 'Lightning', logJ: 9.0, col: '#38BDF8' },
            { label: 'Hiroshima (15 kt)', logJ: 13.8, col: '#FBBF24' },
            { label: 'Chelyabinsk (500 kt)', logJ: 15.3, col: '#F97316' },
            { label: 'Tsar Bomba (50 Mt)', logJ: 17.3, col: '#EF4444' },
            { label: 'YOUR ANTIMATTER', logJ: Math.log10(Math.max(1, s.amRes.energyJoules)), col: '#00FF66' },
          ];
          const minL = 4, maxL = 20;
          const bx0 = 152, bwMax = w - 210;
          refs.forEach((r, idx) => {
            const yy = 52 + idx * 42;
            const frac = Math.max(0.03, Math.min(1, (r.logJ - minL) / (maxL - minL)));
            ctx.fillStyle = '#E2E8F0';
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'right';
            ctx.fillText(r.label, bx0 - 12, yy + 14);
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(bx0, yy, bwMax, 20);
            ctx.fillStyle = r.col;
            ctx.fillRect(bx0, yy, bwMax * frac, 20);
            ctx.fillStyle = '#FFFFFF';
            ctx.textAlign = 'left';
            ctx.fillText(`10^${r.logJ.toFixed(1)} J`, bx0 + bwMax * frac + 6, yy + 14);
          });
        } else if (s.activeTab === 'matrioshka') {
          drawCanvasTag(ctx, w * 0.5, 24, 'CONCENTRIC CARNOT SHELL TEMPERATURE & LANDAUER COMPUTE', '#00E5FF', 'center');
          const n = s.matRes.shells.length;
          const barW = (w - 110) / n;
          s.matRes.shells.forEach((sh, i) => {
            const x = 58 + i * barW;
            const frac = Math.max(0.12, Math.min(1, (sh.log10OpsPerSec - 36) / 18));
            const bh = frac * 170;
            const col = i === 0 ? '#38BDF8' : i === 1 ? '#FEF08A' : i === 2 ? '#FBBF24' : i === 3 ? '#F97316' : i === 4 ? '#EF4444' : '#A855F7';
            ctx.fillStyle = col;
            ctx.fillRect(x + 8, h - 72 - bh, barW - 18, bh);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`S${sh.index}: ${Math.round(sh.coldTempK)}K`, x + barW * 0.5, h - 54);
            ctx.fillStyle = '#00FF66';
            ctx.fillText(`10^${sh.log10OpsPerSec.toFixed(1)}`, x + barW * 0.5, h - 78 - bh);
          });
        } else {
          // Kugelblitz Hawking Radiation Luminosity Curve (M^-2)
          const px = 58, py = 44, pw = w - 92, ph = h - 108;
          drawAxisChartFrame(
            ctx,
            px,
            py,
            pw,
            ph,
            [
              { frac: 0, label: '10⁴' },
              { frac: 0.5, label: '10¹¹ kg' },
              { frac: 1, label: '10¹⁸' },
            ],
            [
              { frac: 0, label: '10⁰ W' },
              { frac: 0.5, label: '10¹⁴ W' },
              { frac: 1, label: '10²⁸ W' },
            ],
            'Black Hole Mass (log₁₀ kg)',
            'Hawking Power'
          );
          const pts = Array.from({ length: 42 }, (_, i) => {
            const lm = 4 + (i / 41) * 14;
            const lPow = Math.log10(Math.max(1, calculateKugelblitzCore(lm).luminosityW));
            return { x: px + (i / 41) * pw, y: py + ph - Math.min(1, Math.max(0, lPow / 28)) * ph };
          });
          drawPhosphorCurve(ctx, pts, '#FF0055', 2.4);
          const curLM = Math.log10(Math.max(1, s.kbRes.massKg));
          const curLP = Math.log10(Math.max(1, s.kbRes.luminosityW));
          drawAdditiveGlowDot(ctx, px + ((curLM - 4) / 14) * pw, py + ph - Math.min(1, Math.max(0, curLP / 28)) * ph, 11, '255, 230, 0', 0.95);
          drawCanvasTag(ctx, px + pw * 0.5, 24, `KUGELBLITZ HAWKING CURVE · ${s.kbRes.regime}`, '#FFE600', 'center');
        }

        // Bottom Telemetry Bar
        const stripTop = h - 38;
        ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
        ctx.fillRect(10, stripTop, w - 20, 28);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.strokeRect(10, stripTop, w - 20, 28);
        ctx.fillStyle = '#00E5FF';
        ctx.font = '600 9.5px monospace';
        ctx.textAlign = 'left';
        const bot =
          s.activeTab === 'habitats'
            ? `g_rim = ${s.habRes.centripetalG.toFixed(2)} g · v_rim = ${s.habRes.rimSpeedMs.toFixed(0)} m/s · ${s.habRes.vestibularComfort} · POP ≈ ${s.habRes.estimatedPopulation.toLocaleString('en-US')}`
            : s.activeTab === 'elevator'
            ? `ΔΦ = ${s.elevRes.specificEnergyMjKg.toFixed(2)} MJ/kg · TRANSIT = ${s.elevRes.transitHoursToGeo.toFixed(1)} hr · YURI = ${s.elevRes.specificStrengthMYuri.toFixed(1)} MYuri`
            : s.activeTab === 'mass-driver'
            ? `KINETIC E = ${s.mdRes.kineticEnergyGj.toFixed(2)} GJ · TRANSIT = ${s.mdRes.transitTimeS.toFixed(1)} s · AVG POWER = ${s.mdRes.avgPowerMw.toFixed(1)} MW`
            : s.activeTab === 'dyson'
            ? `POWER = ${(s.dysonRes.collectedPowerW / 1e24).toFixed(2)} YW · T_eq = ${Math.round(s.dysonRes.equilibriumTempK)} K`
            : s.activeTab === 'antimatter'
            ? `E = ${s.amRes.energyJoules.toExponential(2)} J · ${s.amRes.yieldKtTnt >= 1000 ? `${s.amRes.yieldMtTnt.toFixed(2)} Mt` : `${s.amRes.yieldKtTnt.toFixed(3)} kt`} TNT · CERN MAKE TIME ≈ ${s.amRes.cernYearsToProduce.toExponential(1)} yr`
            : s.activeTab === 'matrioshka'
            ? `TOTAL CARNOT η = ${(s.matRes.totalCarnotEff * 100).toFixed(2)}% · K = ${s.matRes.kardashevIndex.toFixed(2)} · PEAK = 10^${s.matRes.totalLog10OpsPerSec.toFixed(1)} OPS/s`
            : s.activeTab === 'kugelblitz'
            ? `r_s = ${s.kbRes.schwarzschildRadiusM.toExponential(2)} m · T_H = ${s.kbRes.hawkingTempK.toExponential(2)} K · P_H = ${s.kbRes.luminosityW.toExponential(2)} W`
            : `DRIVE: ${s.starRes.driveName} · TIME SAVED = ${s.starRes.timeDilationSavedPct.toFixed(2)}% · KE = ${s.starRes.kineticEnergyPj.toFixed(1)} PJ`;
        ctx.fillText(bot, 18, stripTop + 17);
      }

      if (!s.reduceMotion) raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [reduceMotion]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <section className="p-6 bg-canvas-sub border-3 border-black shadow-[6px_6px_0px_#000]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 bg-[#FFE600] text-black font-mono font-black text-xs border-2 border-black shadow-[2px_2px_0px_#000] uppercase">
              MEGASTRUCTURES &amp; FUTURE TECHNOLOGIES
            </span>
            <FidelityBadge type="ANALYTIC" />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-3 py-1.5 bg-canvas-surface hover:bg-cern-blue text-white font-mono font-bold text-xs border-2 border-black shadow-[2px_2px_0px_#000] cursor-pointer flex items-center gap-1.5"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <Link
              href="/simulations?module=planetary-survival"
              className="px-3 py-1.5 bg-cern-cyan text-black font-mono font-bold text-xs border-2 border-black shadow-[2px_2px_0px_#000] flex items-center gap-1"
            >
              <span>Survival &amp; ISRU</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
        <h1 className="text-3xl lg:text-4xl font-display font-black text-white tracking-tight">
          Future Space Habitats, Megastructures &amp; Relativistic Engineering
        </h1>
        <p className="text-sm text-text-secondary mt-2 max-w-3xl leading-relaxed font-sans">
          Interactive 3D WebGL &amp; HiDPI 2D engineering workbench powered by our own pure TypeScript kernel{' '}
          <code className="text-cern-cyan">@cern-x/sim-core/futureHabitats</code>. Design O&apos;Neill Cylinders,
          Stanford Tori, Kalpana One, Bishop Rings, Space Elevators, Electromagnetic Mass Drivers, Dyson Swarms,
          and relativistic interstellar drives with real stress, stability, and energy limits.
        </p>
      </section>

      <Eli5Card
        title="ELI5: How Do We Build Cities in Space Without Crushing Ourselves?"
        analogy="Spin a bucket of water in a circle and the water sticks to the bottom—that's artificial gravity! Make the bucket giant (like an 8 km O'Neill Cylinder!) so it spins lazily under 0.5 times per minute, keeping your inner ear happy while mirrors bounce real sunlight onto floating parks and rivers!"
        keyPoints={[
          'Hoop Stress: Spinning faster rips metal apart unless you pick strong alloys (Steel/Titanium) or Carbon Nanotubes.',
          'Kalpana Stability: Short, wide cylinders (I_z > I_x) stay balanced naturally; long skinny ones want to tumble.',
          'Space Elevators & Dyson Swarms: Only future high-specific-strength materials (CNT/Graphene) survive GEO tether tension.',
        ]}
      />

      {/* Tab Selector */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 border-2 border-black font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                active
                  ? 'bg-cern-cyan text-black shadow-[4px_4px_0px_#000] -translate-y-0.5'
                  : 'bg-canvas-surface text-text-secondary hover:text-white shadow-[2px_2px_0px_#000]'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Control Panel */}
        <div className="xl:col-span-4 p-5 bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] space-y-4 font-mono text-xs">
          {activeTab === 'habitats' && (
            <>
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-[#FFE600] uppercase">Habitat Archetype</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['oneill', 'stanford-torus', 'kalpana', 'bishop-ring'] as const).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => selectHabitatPreset(id)}
                      className={`p-2 border-2 border-black text-left font-bold cursor-pointer ${
                        presetId === id ? 'bg-cern-cyan text-black' : 'bg-canvas-sub text-text-secondary hover:text-white'
                      }`}
                    >
                      {HABITAT_PRESETS[id].name.split(' (')[0]}
                    </button>
                  ))}
                </div>
                {presetId !== 'custom' && (
                  <p className="text-[11px] font-sans text-text-secondary pt-1">{HABITAT_PRESETS[presetId].summary}</p>
                )}
              </div>

              <div className="space-y-3 pt-2 border-t border-black">
                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Radius (R)</span>
                    <span className="text-cern-cyan font-bold">
                      {radiusM >= 10000 ? `${(radiusM / 1000).toFixed(0)} km` : `${radiusM.toFixed(0)} m`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={presetId === 'bishop-ring' ? 1200000 : 10000}
                    step={presetId === 'bishop-ring' ? 10000 : 50}
                    value={radiusM}
                    onChange={(e) => setRadiusM(Number(e.target.value))}
                    className="w-full cursor-pointer accent-cern-cyan"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Length / Width (L)</span>
                    <span className="text-cern-cyan font-bold">
                      {lengthM >= 10000 ? `${(lengthM / 1000).toFixed(0)} km` : `${lengthM.toFixed(0)} m`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={presetId === 'bishop-ring' ? 800000 : 40000}
                    step={presetId === 'bishop-ring' ? 5000 : 100}
                    value={lengthM}
                    onChange={(e) => setLengthM(Number(e.target.value))}
                    className="w-full cursor-pointer accent-cern-cyan"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Spin Rate (ω)</span>
                    <span className="text-[#FFE600] font-bold">{rpm.toFixed(3)} RPM</span>
                  </div>
                  <input
                    type="range"
                    min={presetId === 'bishop-ring' ? 0.01 : 0.1}
                    max={presetId === 'bishop-ring' ? 0.08 : 5.0}
                    step={presetId === 'bishop-ring' ? 0.001 : 0.05}
                    value={rpm}
                    onChange={(e) => setRpm(Number(e.target.value))}
                    className="w-full cursor-pointer accent-[#FFE600]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Hull Thickness (t)</span>
                    <span className="text-white font-bold">{hullThicknessM.toFixed(2)} m</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={presetId === 'bishop-ring' ? 300 : 2.5}
                    step={presetId === 'bishop-ring' ? 5 : 0.05}
                    value={hullThicknessM}
                    onChange={(e) => setHullThicknessM(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Radiation Shield (Σ)</span>
                    <span className="text-white font-bold">{shieldAreal.toFixed(0)} kg/m²</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={12000}
                    step={250}
                    value={shieldAreal}
                    onChange={(e) => setShieldAreal(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </label>

                {presetId === 'bishop-ring' && (
                  <label className="block space-y-1">
                    <div className="flex justify-between">
                      <span className="text-text-muted">Atmosphere Wall Height</span>
                      <span className="text-emerald-400 font-bold">{wallHeightKm} km</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={300}
                      step={5}
                      value={wallHeightKm}
                      onChange={(e) => setWallHeightKm(Number(e.target.value))}
                      className="w-full cursor-pointer accent-emerald-400"
                    />
                  </label>
                )}

                <div className="space-y-1">
                  <span className="text-text-muted block">Hull Material</span>
                  <select
                    value={materialId}
                    onChange={(e) => setMaterialId(e.target.value as StructuralMaterialId)}
                    className="w-full p-2 bg-black text-white border-2 border-zinc-700"
                  >
                    {MATERIAL_LIST.map((m) => (
                      <option key={m} value={m}>
                        {STRUCTURAL_MATERIALS[m].name} ({STRUCTURAL_MATERIALS[m].tensileStrengthMpa} MPa)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black text-[11px]">
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <span className="text-text-muted block">Rim Gravity</span>
                  <span className="text-cern-cyan font-black text-base">{habRes.centripetalG.toFixed(2)} g</span>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <span className="text-text-muted block">Safety Factor</span>
                  <span className={`font-black text-base ${habRes.structurallySafe ? 'text-emerald-400' : 'text-red-400'}`}>
                    {habRes.safetyFactor.toFixed(2)}×
                  </span>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <span className="text-text-muted block">Usable Land</span>
                  <span className="text-white font-bold">
                    {habRes.usableAreaKm2 >= 1000
                      ? `${(habRes.usableAreaKm2 / 1000).toFixed(1)}k km²`
                      : `${habRes.usableAreaKm2.toFixed(1)} km²`}
                  </span>
                </div>
                <div className="p-2.5 bg-canvas-sub border border-black">
                  <span className="text-text-muted block">Est. Population</span>
                  <span className="text-[#FFE600] font-bold">{habRes.estimatedPopulation.toLocaleString('en-US')}</span>
                </div>
              </div>
            </>
          )}

          {activeTab === 'elevator' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FFE600]">Geo-Tether Engineering</h3>
              <label className="block space-y-1">
                <span className="text-text-muted">Ribbon Material</span>
                <select
                  value={elevMat}
                  onChange={(e) => setElevMat(e.target.value as StructuralMaterialId)}
                  className="w-full p-2 bg-black text-white border-2 border-zinc-700"
                >
                  {MATERIAL_LIST.map((m) => (
                    <option key={m} value={m}>
                      {STRUCTURAL_MATERIALS[m].name} — {STRUCTURAL_MATERIALS[m].readinessLabel}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-text-muted">Safety Factor</span>
                  <span className="text-cern-cyan font-bold">{elevSF.toFixed(2)}×</span>
                </div>
                <input type="range" min={1.0} max={2.5} step={0.1} value={elevSF} onChange={(e) => setElevSF(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-text-muted">Climber Payload</span>
                  <span className="text-white font-bold">{elevPayloadT} t</span>
                </div>
                <input type="range" min={1} max={100} step={1} value={elevPayloadT} onChange={(e) => setElevPayloadT(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-text-muted">Climber Speed</span>
                  <span className="text-[#FFE600] font-bold">{elevSpeedMs} m/s</span>
                </div>
                <input type="range" min={40} max={400} step={10} value={elevSpeedMs} onChange={(e) => setElevSpeedMs(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <div className="p-3 bg-canvas-sub border-2 border-black space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold">
                  {elevRes.feasible ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-red-400" />
                  )}
                  <span className={elevRes.feasible ? 'text-emerald-400' : 'text-red-400'}>
                    {elevRes.feasible ? 'FEASIBLE TETHER' : 'PHYSICALLY IMPOSSIBLE'}
                  </span>
                </div>
                <div>Taper Ratio (A_GEO/A_0): <strong className="text-white">{elevRes.taperRatio > 1e5 ? `10^${elevRes.log10TaperRatio.toFixed(1)}` : `${elevRes.taperRatio.toFixed(2)}×`}</strong></div>
                <div>Transit to GEO: <strong className="text-cern-cyan">{elevRes.transitHoursToGeo.toFixed(1)} hours</strong></div>
                <div>Req. Min Tensile: <strong className="text-[#FFE600]">{elevRes.requiredMinTensileGpa.toFixed(1)} GPa</strong></div>
              </div>
            </>
          )}

          {activeTab === 'mass-driver' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FFE600]">Electromagnetic Mass Driver</h3>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Exit Velocity</span><span className="text-cern-cyan font-bold">{mdExitKmS.toFixed(1)} km/s</span></div>
                <input type="range" min={1.0} max={12.0} step={0.2} value={mdExitKmS} onChange={(e) => setMdExitKmS(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Acceleration (a)</span><span className="text-[#FFE600] font-bold">{mdAccelG.toFixed(1)} g</span></div>
                <input type="range" min={1.0} max={60.0} step={0.5} value={mdAccelG} onChange={(e) => setMdAccelG(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Payload Mass</span><span className="text-white font-bold">{mdPayloadKg} kg</span></div>
                <input type="range" min={50} max={10000} step={50} value={mdPayloadKg} onChange={(e) => setMdPayloadKg(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Launches / Hour</span><span className="text-white font-bold">{mdRateHr}</span></div>
                <input type="range" min={1} max={120} step={1} value={mdRateHr} onChange={(e) => setMdRateHr(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Coil Efficiency (η)</span><span className="text-emerald-400 font-bold">{mdEffPct}%</span></div>
                <input type="range" min={30} max={95} step={1} value={mdEffPct} onChange={(e) => setMdEffPct(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <div className="p-3 bg-canvas-sub border-2 border-black space-y-1">
                <div>Track Length: <strong className="text-cern-cyan">{mdRes.trackLengthKm.toFixed(1)} km</strong></div>
                <div>Peak Power: <strong className="text-[#FFE600]">{mdRes.peakPowerMw.toFixed(0)} MW</strong></div>
                <div>Rating: <strong className="text-emerald-400">{mdRes.crewSafety}</strong></div>
              </div>
            </>
          )}

          {activeTab === 'dyson' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FFE600]">Dyson Swarm &amp; Statites</h3>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Solar Coverage</span><span className="text-cern-cyan font-bold">{dysonCovPct.toFixed(2)}%</span></div>
                <input type="range" min={0.05} max={100} step={0.25} value={dysonCovPct} onChange={(e) => setDysonCovPct(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Orbit Radius</span><span className="text-[#FFE600] font-bold">{dysonOrbitAu.toFixed(2)} AU</span></div>
                <input type="range" min={0.25} max={1.5} step={0.02} value={dysonOrbitAu} onChange={(e) => setDysonOrbitAu(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Mirror Areal Density</span><span className="text-white font-bold">{dysonArealGM2.toFixed(1)} g/m²</span></div>
                <input type="range" min={0.5} max={20} step={0.2} value={dysonArealGM2} onChange={(e) => setDysonArealGM2(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Conversion Efficiency</span><span className="text-emerald-400 font-bold">{dysonEffPct}%</span></div>
                <input type="range" min={10} max={85} step={1} value={dysonEffPct} onChange={(e) => setDysonEffPct(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <div className="p-3 bg-canvas-sub border-2 border-black space-y-1">
                <div>Kardashev Scale: <strong className="text-[#FFE600]">{dysonRes.kardashevIndex.toFixed(2)}</strong></div>
                <div>Collected Power: <strong className="text-cern-cyan">{(dysonRes.collectedPowerW / 1e24).toFixed(2)} YW</strong></div>
                <div>Statite Hover: <strong className={dysonRes.canHoverAsStatite ? 'text-emerald-400' : 'text-amber-400'}>{dysonRes.canHoverAsStatite ? 'YES (β ≥ 1)' : 'NO (ORBITING)'}</strong></div>
              </div>
            </>
          )}

          {activeTab === 'interstellar' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FFE600]">Relativistic Propulsion</h3>
              <label className="block space-y-1">
                <span className="text-text-muted">Propulsion System</span>
                <select value={driveId} onChange={(e) => setDriveId(e.target.value as InterstellarDriveId)} className="w-full p-2 bg-black text-white border-2 border-zinc-700">
                  <option value="ion-nep">Nuclear-Electric Ion (12,000 s Isp)</option>
                  <option value="fusion-daedalus">D-³He Fusion Pulse Daedalus (10⁶ s)</option>
                  <option value="antimatter-pion">Beam-Core Antimatter p̄–p (10⁷ s)</option>
                  <option value="laser-sail">Laser Light Sail (Breakthrough)</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-text-muted">Destination</span>
                <select value={targetId} onChange={(e) => setTargetId(e.target.value as StarTargetId)} className="w-full p-2 bg-black text-white border-2 border-zinc-700">
                  <option value="mars">Mars Opposition (0.52 AU)</option>
                  <option value="alpha-centauri">Alpha Centauri (4.37 ly)</option>
                  <option value="barnards-star">Barnard&apos;s Star (5.96 ly)</option>
                  <option value="trappist-1">TRAPPIST-1 (39.6 ly)</option>
                </select>
              </label>
              {driveId === 'laser-sail' ? (
                <label className="block space-y-1">
                  <div className="flex justify-between"><span className="text-text-muted">Laser Array Power</span><span className="text-cern-cyan font-bold">{laserPowerGw} GW</span></div>
                  <input type="range" min={10} max={500} step={10} value={laserPowerGw} onChange={(e) => setLaserPowerGw(Number(e.target.value))} className="w-full cursor-pointer" />
                </label>
              ) : (
                <label className="block space-y-1">
                  <div className="flex justify-between"><span className="text-text-muted">Mass Ratio (m₀/m_f)</span><span className="text-[#FFE600] font-bold">{massRatio}×</span></div>
                  <input type="range" min={2} max={200} step={1} value={massRatio} onChange={(e) => setMassRatio(Number(e.target.value))} className="w-full cursor-pointer" />
                </label>
              )}
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Payload Mass</span><span className="text-white font-bold">{starPayloadT} t</span></div>
                <input type="range" min={0.01} max={100} step={0.5} value={starPayloadT} onChange={(e) => setStarPayloadT(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <div className="p-3 bg-canvas-sub border-2 border-black space-y-1">
                <div>Cruise Speed: <strong className="text-cern-cyan">{(starRes.cruiseBetaC * 100).toFixed(2)}% c</strong></div>
                <div>Earth Time: <strong className="text-white">{starRes.earthTimeYears >= 1 ? `${starRes.earthTimeYears.toFixed(1)} yr` : `${(starRes.earthTimeYears * 365.25).toFixed(1)} d`}</strong></div>
                <div>Crew Time (τ = t/γ): <strong className="text-emerald-400">{starRes.shipProperTimeYears >= 1 ? `${starRes.shipProperTimeYears.toFixed(1)} yr` : `${(starRes.shipProperTimeYears * 365.25).toFixed(1)} d`}</strong></div>
              </div>
            </>
          )}

          {activeTab === 'antimatter' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FF0055]">Antimatter Energy &amp; Trap Reality</h3>
              <p className="text-[11px] font-sans text-text-secondary">
                Educational mass-energy equivalence calculator (<code className="text-cern-cyan">E = 2mc²</code>). Explains why real CERN AD/ELENA yields make antimatter weapons physically impractical today.
              </p>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-text-muted">Antimatter Mass</span>
                  <span className="text-[#FFE600] font-bold">
                    {amLogGrams >= 0 ? `${Math.pow(10, amLogGrams).toFixed(amLogGrams < 1 ? 2 : 0)} g` : `${(Math.pow(10, amLogGrams) * 1e6).toExponential(1)} µg`}
                  </span>
                </div>
                <input type="range" min={-9} max={3} step={0.25} value={amLogGrams} onChange={(e) => setAmLogGrams(Number(e.target.value))} className="w-full cursor-pointer accent-[#FF0055]" />
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {([
                  ['proton-antiproton', 'p + p̄ (Pion+γ)'],
                  ['electron-positron', 'e⁻ + e⁺ (511 keV γ)'],
                ] as const).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAmSpecies(id)}
                    className={`p-2 border-2 border-black font-bold cursor-pointer ${amSpecies === id ? 'bg-[#FF0055] text-white' : 'bg-canvas-sub text-text-secondary hover:text-white'}`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAmPulseSeq((n) => n + 1)}
                className="w-full py-2.5 bg-[#FFE600] hover:bg-amber-300 text-black font-mono font-black uppercase border-2 border-black shadow-[3px_3px_0px_#000] cursor-pointer"
              >
                Trigger Controlled Annihilation Flash
              </button>
              <div className="p-3 bg-canvas-sub border-2 border-black space-y-1">
                <div>Yield: <strong className="text-[#FFE600]">{amRes.yieldMtTnt >= 1 ? `${amRes.yieldMtTnt.toFixed(2)} Mt TNT` : `${amRes.yieldKtTnt.toExponential(2)} kt TNT`}</strong></div>
                <div>Prompt γ / Pion Split: <strong className="text-cern-cyan">{Math.round(amRes.promptGammaFraction * 100)}% γ / {Math.round(amRes.pionNeutrinoFraction * 100)}% π±</strong></div>
                <div>CERN Make Time: <strong className="text-red-400">{amRes.cernYearsToProduce >= 1e6 ? `${(amRes.cernYearsToProduce / 1e6).toFixed(1)}M yrs` : `${amRes.cernYearsToProduce.toExponential(1)} yrs`}</strong></div>
                <div>Blast Scale (5 psi est.): <strong className="text-white">{amRes.sedovBlastRadiusKm.toFixed(2)} km</strong></div>
              </div>
            </>
          )}

          {activeTab === 'matrioshka' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FFE600]">Matrioshka Brain (Landauer Limit)</h3>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Nested Shells</span><span className="text-cern-cyan font-bold">{matShells}</span></div>
                <input type="range" min={1} max={6} step={1} value={matShells} onChange={(e) => setMatShells(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Inner Shell Temp</span><span className="text-[#FFE600] font-bold">{matInnerK} K</span></div>
                <input type="range" min={600} max={3600} step={50} value={matInnerK} onChange={(e) => setMatInnerK(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Outer Radiator Temp</span><span className="text-purple-400 font-bold">{matOuterK} K</span></div>
                <input type="range" min={3} max={120} step={1} value={matOuterK} onChange={(e) => setMatOuterK(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">Host Star Luminosity</span><span className="text-white font-bold">{matStarLum.toFixed(1)} L☉</span></div>
                <input type="range" min={0.2} max={10} step={0.2} value={matStarLum} onChange={(e) => setMatStarLum(Number(e.target.value))} className="w-full cursor-pointer" />
              </label>
              <div className="p-3 bg-canvas-sub border-2 border-black space-y-1">
                <div>Carnot Cascade η: <strong className="text-emerald-400">{(matRes.totalCarnotEff * 100).toFixed(2)}%</strong></div>
                <div>Max Ops/Sec: <strong className="text-cern-cyan">10^{matRes.totalLog10OpsPerSec.toFixed(1)}</strong></div>
                <div>Kardashev Scale: <strong className="text-[#FFE600]">{matRes.kardashevIndex.toFixed(2)}</strong></div>
              </div>
            </>
          )}

          {activeTab === 'kugelblitz' && (
            <>
              <h3 className="text-sm font-display font-black text-[#FFE600]">Kugelblitz Micro Black Hole Core</h3>
              <label className="block space-y-1">
                <div className="flex justify-between"><span className="text-text-muted">BH Mass (log₁₀ kg)</span><span className="text-cern-cyan font-bold">10^{kbMassLog10.toFixed(1)} kg</span></div>
                <input type="range" min={5} max={14} step={0.1} value={kbMassLog10} onChange={(e) => setKbMassLog10(Number(e.target.value))} className="w-full cursor-pointer accent-[#FF0055]" />
              </label>
              <div className="p-3 bg-canvas-sub border-2 border-black space-y-1">
                <div>Regime: <strong className="text-[#FFE600]">{kbRes.regime}</strong></div>
                <div>Event Horizon r_s: <strong className="text-white">{kbRes.schwarzschildRadiusM.toExponential(2)} m</strong></div>
                <div>Hawking Temp T_H: <strong className="text-cern-cyan">{kbRes.hawkingTempK.toExponential(2)} K</strong></div>
                <div>Power Output P_H: <strong className="text-emerald-400">{kbRes.luminosityW.toExponential(2)} W</strong></div>
                <div>Evaporation Time: <strong className="text-amber-300">{kbRes.evaporationYears.toExponential(2)} yr</strong></div>
              </div>
            </>
          )}
        </div>

        {/* Right 3D WebGL + 2D HiDPI Physics Canvas */}
        <div className="xl:col-span-8 space-y-4">
          <div className="p-4 bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#FFE600] font-black uppercase">
                3D Megastructure Digital Twin — {mega3DMode.replace('-', ' ').toUpperCase()}
              </span>
              <span className="text-text-muted">Zero-teardown live Three.js viewport</span>
            </div>
            <FutureHabitat3DCanvas
              mode={mega3DMode}
              rpm={rpm}
              lengthRatio={lengthM / Math.max(1, radiusM)}
              structurallySafe={habRes.structurallySafe}
              passivelySpinStable={habRes.passivelySpinStable}
              openAirRetained={habRes.openAirRetained}
              dysonCoveragePct={dysonCovPct}
              dysonOrbitAu={dysonOrbitAu}
              elevatorFeasible={elevRes.feasible}
              accelG={mdAccelG}
              cruiseBetaC={starRes.cruiseBetaC}
              antimatterPulseSeq={amPulseSeq}
              antimatterYieldKt={amRes.yieldKtTnt}
              matrioshkaShells={matShells}
              kugelblitzTempLog10={Math.log10(Math.max(1, kbRes.hawkingTempK))}
            />
          </div>

          <div className="p-4 bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-cern-cyan font-black uppercase">Live Physics Telemetry &amp; Cross-Section Canvas</span>
              <span className="text-text-muted">Powered by @cern-x/sim-core/futureHabitats</span>
            </div>
            <canvas ref={canvasRef} className="w-full h-[320px] border-2 border-black bg-[#03060D] block" />
          </div>
        </div>
      </div>

      {/* Our Own Formula Ledger (KaTeX) */}
      <section className="space-y-4">
        <div className="border-b-2 border-black pb-2 flex items-center justify-between">
          <h2 className="text-xl font-display font-black uppercase text-white">
            Core Equations &amp; Formulas (KaTeX Ledger)
          </h2>
          <span className="text-xs font-mono text-emerald-400">Unit-tested in packages/sim-core</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FORMULAS_LEDGER.map((f) => (
            <div key={f.title} className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2">
              <h3 className="text-xs font-mono font-black uppercase text-cern-cyan">{f.title}</h3>
              <div className="p-3 bg-black border border-zinc-800 overflow-x-auto">
                <MathFormula tex={f.tex} displayMode />
              </div>
              <p className="text-xs font-sans text-text-secondary leading-relaxed">{f.note}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
