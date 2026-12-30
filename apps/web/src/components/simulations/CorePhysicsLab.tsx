'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  calculateBeamlineBuilder,
  calculateOpticsBench,
  calculateSemiconductorLab,
  calculateThermoEngine,
  type BeamElementType,
  type BeamlineElement,
  type CorePhysicsSubTab,
  type SemiconductorId,
  type ThermoCycleType,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import { observeOffscreenVisibility, setupHiDpiCanvas } from '@/lib/cernVisuals';
import { renderCorePhysicsFrame } from './corePhysicsRenderer2D';
import { Cpu, Flame, Magnet, Pause, Play, Plus, RotateCcw, Sparkles, type LucideIcon } from 'lucide-react';

const TABS: { id: CorePhysicsSubTab; label: string; icon: LucideIcon; analogy: string; tex: string }[] = [
  { id: 'beamline-builder', label: 'Beamline Builder (FODO)', icon: Magnet, analogy: 'Just like stacking converging and diverging optical lenses focuses a flashlight beam, alternating QF and QD quadrupole magnets keeps trillions of protons tightly inside a narrow LHC pipe!', tex: 'M_{\\text{cell}} = \\prod_i M_i, \\qquad |\\mathrm{Tr}(M_{\\text{cell}})| < 2' },
  { id: 'optics-bench', label: 'Optics & Laser Bench', icon: Sparkles, analogy: 'Light bends when it enters glass (Snell), drops brightness through crossed sunglasses (Malus cos²θ), and splits into ultra-sensitive interference ripples inside a Michelson interferometer!', tex: 'n_1\\sin\\theta_1 = n_2\\sin\\theta_2, \\qquad I = I_0\\cos^2\\theta' },
  { id: 'thermo-engines', label: 'Heat Engines (PV Cycles)', icon: Flame, analogy: 'No engine on Earth can beat Carnot’s temperature ceiling! Higher compression ratios squeeze more usable work out of every cycle.', tex: '\\eta_C = 1 - \\frac{T_C}{T_H}, \\qquad W = \\oint P\\,dV' },
  { id: 'semiconductor-lab', label: 'Semiconductors & LEDs', icon: Cpu, analogy: 'Electrons jumping across a crystal’s energy gap emit a photon whose exact color depends on the gap size — small gaps glow red/IR, wide GaN gaps glow bright blue/UV!', tex: '\\lambda = \\frac{hc}{E_g}, \\qquad T_{\\text{WKB}} \\approx e^{-2\\kappa t_{\\text{ox}}}' },
];

const DEFAULT_LATTICE: BeamlineElement[] = [
  { id: 'el1', type: 'QF', lengthM: 2, strength: 18 },
  { id: 'el2', type: 'DRIFT', lengthM: 8, strength: 0 },
  { id: 'el3', type: 'DIPOLE', lengthM: 5, strength: 20 },
  { id: 'el4', type: 'QD', lengthM: 2, strength: 18 },
  { id: 'el5', type: 'DRIFT', lengthM: 8, strength: 0 },
];

export const CorePhysicsLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [subTab, setSubTabState] = useState<CorePhysicsSubTab>('beamline-builder');
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const s = sp.get('sub') as CorePhysicsSubTab | null;
    if (s && TABS.some((t) => t.id === s)) setSubTabState(s);
    const num = (k: string, lo: number, hi: number, fallback: number) => {
      const v = sp.get(k);
      if (v === null) return fallback;
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fallback;
    };
    setQuadFocalM((p) => num('qf', 6, 40, p));
    setIncidentDeg((p) => num('inc', 0, 80, p));
    setIndexN2((p) => num('n2', 1.0, 2.4, p));
    setTHotK((p) => num('th', 500, 2200, p));
    setCompRatio((p) => num('cr', 2, 18, p));
    setRevBias((p) => num('vr', 0, 20, p));
  }, []);

  const setSubTab = (id: CorePhysicsSubTab) => {
    setSubTabState(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('module', 'core-physics');
      url.searchParams.set('sub', id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  const [elements, setElements] = useState<BeamlineElement[]>(DEFAULT_LATTICE);
  const [quadFocalM, setQuadFocalM] = useState(18);
  const [incidentDeg, setIncidentDeg] = useState(42);
  const [indexN2, setIndexN2] = useState(1.52);
  const [focalCm, setFocalCm] = useState(16);
  const [objDistCm, setObjDistCm] = useState(28);
  const [polAngle, setPolAngle] = useState(35);
  const [armDeltaNm, setArmDeltaNm] = useState(316);
  const [cycle, setCycle] = useState<ThermoCycleType>('otto');
  const [tHotK, setTHotK] = useState(1100);
  const [tColdK, setTColdK] = useState(300);
  const [compRatio, setCompRatio] = useState(9);
  const [semiMat, setSemiMat] = useState<SemiconductorId>('GaN');
  const [revBias, setRevBias] = useState(3.5);
  const [oxideNm, setOxideNm] = useState(2.6);

  const tunedElements = useMemo(
    () => elements.map((e) => (e.type === 'QF' || e.type === 'QD' ? { ...e, strength: quadFocalM } : e)),
    [elements, quadFocalM]
  );
  const beam = useMemo(() => calculateBeamlineBuilder(tunedElements), [tunedElements]);
  const optics = useMemo(() => calculateOpticsBench(incidentDeg, indexN2, focalCm, objDistCm, polAngle, armDeltaNm), [incidentDeg, indexN2, focalCm, objDistCm, polAngle, armDeltaNm]);
  const thermo = useMemo(() => calculateThermoEngine(cycle, tHotK, tColdK, compRatio), [cycle, tHotK, tColdK, compRatio]);
  const semicon = useMemo(() => calculateSemiconductorLab(semiMat, revBias, oxideNm), [semiMat, revBias, oxideNm]);

  const addElement = (type: BeamElementType) => {
    setElements((prev) => [...prev.slice(0, 9), { id: `el-${Date.now()}`, type, lengthM: type === 'DRIFT' ? 6 : type === 'DIPOLE' ? 4 : 2, strength: quadFocalM }]);
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => { visible = v; });
    let raf = 0; let lastTs = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000)); lastTs = now;
      if (isPlaying && !reduceMotion) raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (isPlaying && !reduceMotion) tRef.current += 1.4 * dt;
      const vp = setupHiDpiCanvas(canvas, 680, 340); if (!vp) return;
      renderCorePhysicsFrame({ ctx: vp.ctx, w: vp.width, h: vp.height, t: tRef.current, tab: subTab, beam, optics, incidentDeg, focalCm, objectDistCm: objDistCm, thermo, semicon, oxideNm });
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); stopVis(); };
  }, [subTab, isPlaying, reduceMotion, beam, optics, incidentDeg, focalCm, objDistCm, thermo, semicon, oxideNm]);

  const meta = TABS.find((x) => x.id === subTab) ?? TABS[0];

  return (
    <div className="space-y-5">
      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = t.id === subTab;
            return (
              <button key={t.id} type="button" onClick={() => setSubTab(t.id)} className={`px-3 py-2 border-2 border-black inline-flex items-center gap-1.5 cursor-pointer ${active ? 'bg-cern-cyan text-black font-semibold' : 'bg-canvas-sub text-text-secondary hover:text-white'}`}>
                <Icon className="w-3.5 h-3.5" /><span>{t.label}</span>
              </button>
            );
          })}
        </div>
        <FidelityBadge type="ANALYTIC" />
      </div>

      <Eli5Card betContextId="core-physics" title={`ELI5: ${meta.label}`} analogy={meta.analogy} citationLabel="@cern-x/sim-core/corePhysics" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          {subTab === 'beamline-builder' && (<>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-text-muted">
                <span>Elements ({elements.length}/10)</span>
                <button type="button" onClick={() => setElements(DEFAULT_LATTICE)} className="text-amber-300 underline inline-flex items-center gap-1 cursor-pointer"><RotateCcw className="w-3 h-3" /> Reset FODO</button>
              </div>
              <div className="grid grid-cols-5 gap-1 text-[10px] font-mono">
                {(['QF', 'QD', 'DIPOLE', 'DRIFT', 'COLL'] as BeamElementType[]).map((el) => (
                  <button key={el} type="button" onClick={() => addElement(el)} className="py-1.5 border border-black bg-canvas-sub hover:bg-cern-cyan hover:text-black font-bold inline-flex items-center justify-center gap-0.5 cursor-pointer"><Plus className="w-3 h-3" />{el}</button>
                ))}
              </div>
            </div>
            <ThresholdSlider label="Quadrupole Focal Length (f)" value={quadFocalM} min={6} max={60} step={1} unit="m" onChange={setQuadFocalM} zones={[{ upTo: 60, label: beam.stable ? 'STABLE LATTICE' : 'UNSTABLE!', tone: beam.stable ? 'nominal' : 'critical', meaning: `Tr(M) = ${beam.trace.toFixed(2)} · β_max = ${beam.betaMaxM.toFixed(1)} m.` }]} />
          </>)}

          {subTab === 'optics-bench' && (<>
            <ThresholdSlider label="Incident Ray Angle θ₁" value={incidentDeg} min={0} max={80} step={1} unit="°" onChange={setIncidentDeg} zones={[{ upTo: 80, label: `θ₂=${optics.refractedDeg.toFixed(1)}°`, tone: 'discovery', meaning: 'Snell refraction angle.' }]} />
            <ThresholdSlider label="Glass Refractive Index (n₂)" value={indexN2} min={1.05} max={2.2} step={0.01} unit="n" onChange={setIndexN2} zones={[{ upTo: 2.2, label: 'Material', tone: 'nominal', meaning: 'Crown glass ≈ 1.52 · Diamond ≈ 2.42.' }]} />
            <ThresholdSlider label="Malus Polarizer Angle θ" value={polAngle} min={0} max={180} step={5} unit="°" onChange={setPolAngle} zones={[{ upTo: 180, label: `${optics.malusTransmissionPct.toFixed(0)}% Trans.`, tone: 'nominal', meaning: 'I = I₀ cos²(θ).' }]} />
            <ThresholdSlider label="Michelson Arm ΔL" value={armDeltaNm} min={0} max={1200} step={20} unit="nm" onChange={setArmDeltaNm} zones={[{ upTo: 1200, label: `${optics.michelsonFringeShift.toFixed(2)} fringes`, tone: 'discovery', meaning: '632.8 nm He-Ne laser.' }]} />
          </>)}

          {subTab === 'thermo-engines' && (<>
            <div className="grid grid-cols-4 gap-1 text-[10px] font-mono">
              {(['carnot', 'otto', 'diesel', 'stirling'] as ThermoCycleType[]).map((c) => (
                <button key={c} type="button" onClick={() => setCycle(c)} className={`py-2 border border-black uppercase font-bold cursor-pointer ${cycle === c ? 'bg-amber-300 text-black' : 'bg-canvas-sub text-white'}`}>{c}</button>
              ))}
            </div>
            <ThresholdSlider label="Hot Reservoir Temp (T_H)" value={tHotK} min={500} max={2200} step={50} unit="K" onChange={setTHotK} zones={[{ upTo: 2200, label: `Carnot ${thermo.carnotLimitPct.toFixed(1)}%`, tone: 'discovery', meaning: 'Sets theoretical efficiency ceiling.' }]} />
            <ThresholdSlider label="Cold Reservoir Temp (T_C)" value={tColdK} min={220} max={450} step={10} unit="K" onChange={setTColdK} zones={[{ upTo: 450, label: 'Sink Temp', tone: 'nominal', meaning: 'Lower T_C boosts η.' }]} />
            <ThresholdSlider label="Compression Ratio (r)" value={compRatio} min={3} max={18} step={0.5} unit=":1" onChange={setCompRatio} zones={[{ upTo: 18, label: `${thermo.actualEfficiencyPct.toFixed(1)}% Actual`, tone: 'nominal', meaning: `${thermo.workRatioPct.toFixed(0)}% of Carnot.` }]} />
          </>)}

          {subTab === 'semiconductor-lab' && (<>
            <div className="grid grid-cols-5 gap-1 text-[10px] font-mono">
              {(['Ge', 'Si', 'GaAs', 'SiC', 'GaN'] as SemiconductorId[]).map((m) => (
                <button key={m} type="button" onClick={() => setSemiMat(m)} className={`py-2 border border-black font-bold cursor-pointer ${semiMat === m ? 'bg-cern-cyan text-black' : 'bg-canvas-sub text-white'}`}>{m}</button>
              ))}
            </div>
            <ThresholdSlider label="Reverse Bias Voltage (V_R)" value={revBias} min={0} max={18} step={0.5} unit="V" onChange={setRevBias} zones={[{ upTo: 18, label: `W_dep ${Math.round(semicon.depletionWidthNm)} nm`, tone: 'discovery', meaning: 'Wider depletion zone blocks carriers.' }]} />
            <ThresholdSlider label="Gate Oxide Thickness (t_ox)" value={oxideNm} min={0.8} max={9} step={0.2} unit="nm" onChange={setOxideNm} zones={[{ upTo: 9, label: `10^${semicon.tunnelLeakageLog10.toFixed(1)} A`, tone: oxideNm < 2 ? 'critical' : 'nominal', meaning: 'Sub-2nm oxides suffer quantum tunneling leakage!' }]} />
          </>)}

          <div className="p-3 bg-canvas-sub border border-black"><MathFormula tex={meta.tex} displayMode /></div>
        </div>

        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
          <div className="flex items-center justify-between border-b border-black pb-2 text-xs font-mono">
            <span className="text-white font-semibold">{meta.label} — Grade-1 CAD Bench</span>
            <button type="button" onClick={() => setIsPlaying((p) => !p)} className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-white border border-black cursor-pointer inline-flex items-center gap-1">
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}<span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          </div>
          <div className="border-2 border-black bg-[#03060D] overflow-hidden"><canvas ref={canvasRef} className="w-full h-auto block" /></div>
        </div>
      </div>
    </div>
  );
};
