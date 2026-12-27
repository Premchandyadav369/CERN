'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  calculateCharmRadTest,
  calculateCryoQuantumStack,
  calculateFlashRadiotherapy,
  calculateGravitationalWaveDet,
  calculateTofPetMri,
  type GwObservatoryId,
} from '@cern-x/sim-core';
import { useGlobalStore } from '@/lib/store';
import { observeOffscreenVisibility, setupHiDpiCanvas } from '@/lib/cernVisuals';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { LabExportBar } from '@/components/ui/LabExportBar';
import { renderAppliedFrontierFrame, type AppliedFrontierSubTab } from './appliedFrontierRenderer2D';
import { Activity, Cpu, HeartPulse, Orbit, ShieldAlert } from 'lucide-react';

const SUBTABS: { id: AppliedFrontierSubTab; label: string; icon: React.ReactNode; desc: string }[] = [
  { id: 'flash-therapy', label: 'FLASH Radiotherapy', icon: <HeartPulse className="w-3.5 h-3.5" />, desc: 'Deliver curative tumor doses at >40 Gy/s in milliseconds—sparing healthy tissue via CERN CLIC linac tech!' },
  { id: 'tof-pet', label: 'ToF-PET / MRI', icon: <Activity className="w-3.5 h-3.5" />, desc: 'Turn picosecond CERN SiPM detector timing into millimeter tumor localization with 10x sensitivity.' },
  { id: 'charm-rad', label: 'CHARM Space Rad', icon: <ShieldAlert className="w-3.5 h-3.5" />, desc: 'Test satellite CPUs in LHC-derived mixed radiation fields using aluminum shielding & Triple Modular Redundancy.' },
  { id: 'cryo-quantum', label: 'Cryo-Quantum Stack', icon: <Cpu className="w-3.5 h-3.5" />, desc: 'Balance 15 mK dilution fridge cooling load against Surface Code logical qubit error suppression.' },
  { id: 'gw-interferometer', label: 'LIGO / LISA / ET', icon: <Orbit className="w-3.5 h-3.5" />, desc: 'Detect black-hole merger spacetime ripples (h ~ 10^-21) across ground & space gravitational-wave bands.' },
];

export function AppliedFrontierLab() {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [tab, setTab] = useState<AppliedFrontierSubTab>('flash-therapy');

  useEffect(() => {
    const sub = new URLSearchParams(window.location.search).get('sub') as AppliedFrontierSubTab | null;
    if (sub && SUBTABS.some((t) => t.id === sub)) setTab(sub);
  }, []);

  const [doseGy, setDoseGy] = useState(20);
  const [doseRateGyS, setDoseRateGyS] = useState(65);
  const [coincidencePs, setCoincidencePs] = useState(110);
  const [ringDiameterCm, setRingDiameterCm] = useState(80);
  const [fluxLog10, setFluxLog10] = useState(7.0);
  const [alShieldMm, setAlShieldMm] = useState(8);
  const [tmrEnabled, setTmrEnabled] = useState(true);
  const [physicalQubits, setPhysicalQubits] = useState(400);
  const [gateErrorPct, setGateErrorPct] = useState(0.25);
  const [codeDistD, setCodeDistD] = useState(7);
  const [gwObs, setGwObs] = useState<GwObservatoryId>('ligo');
  const [m1Solar, setM1Solar] = useState(36);
  const [m2Solar, setM2Solar] = useState(29);
  const [gwDistMpc, setGwDistMpc] = useState(410);

  const flashRes = useMemo(() => calculateFlashRadiotherapy({ doseGy, doseRateGyS, tissueDepthMm: 60 }), [doseGy, doseRateGyS]);
  const petRes = useMemo(() => calculateTofPetMri(coincidencePs, ringDiameterCm), [coincidencePs, ringDiameterCm]);
  const charmRes = useMemo(() => calculateCharmRadTest(fluxLog10, alShieldMm, tmrEnabled), [fluxLog10, alShieldMm, tmrEnabled]);
  const cryoRes = useMemo(() => calculateCryoQuantumStack({ physicalQubits, gateErrorPct, surfaceCodeDistD: codeDistD, coolingPowerMxcUw: 1000 }), [physicalQubits, gateErrorPct, codeDistD]);
  const gwRes = useMemo(() => calculateGravitationalWaveDet({ observatory: gwObs, m1Solar, m2Solar, distanceMpc: gwDistMpc }), [gwObs, m1Solar, m2Solar, gwDistMpc]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);
  const liveRef = useRef({ tab, doseGy, doseRateGyS, flashRes, coincidencePs, ringDiameterCm, petRes, fluxLog10, alShieldMm, tmrEnabled, charmRes, physicalQubits, gateErrorPct, codeDistD, cryoRes, gwObs, m1Solar, m2Solar, gwDistMpc, gwRes, reduceMotion });
  liveRef.current = { tab, doseGy, doseRateGyS, flashRes, coincidencePs, ringDiameterCm, petRes, fluxLog10, alShieldMm, tmrEnabled, charmRes, physicalQubits, gateErrorPct, codeDistD, cryoRes, gwObs, m1Solar, m2Solar, gwDistMpc, gwRes, reduceMotion };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let vis = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => { vis = v; });
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const s = liveRef.current;
      if (!s.reduceMotion && vis) tRef.current += dt;
      if (vis) {
        const vp = setupHiDpiCanvas(canvas, 760, 410);
        if (vp) renderAppliedFrontierFrame(vp.ctx, vp.width, vp.height, { ...s, t: tRef.current });
      }
      if (!s.reduceMotion) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); stopVis(); };
  }, [reduceMotion]);

  const activeMeta = SUBTABS.find((t) => t.id === tab) ?? SUBTABS[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {SUBTABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold border-2 border-black flex items-center gap-1.5 cursor-pointer ${tab === t.id ? 'bg-emerald-400 text-black shadow-[3px_3px_0px_#000]' : 'bg-canvas-surface text-text-secondary hover:text-white'}`}>
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
        <LabExportBar title={`Applied Spin-Off (${tab})`} shareQuery={{ module: 'applied-frontier', sub: tab }} />
      </div>

      <Eli5Card title={`CERN Spin-Offs, Cryo-Quantum & GW: ${activeMeta.label}`} analogy={activeMeta.desc} keyPoints={['Bridges fundamental particle detectors directly into cancer therapy, space avionics, 15 mK qubits, and gravitational astronomy.']} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-4 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-bold text-[#FFE600] uppercase">LIVE PARAMETERS</span>
            <FidelityBadge type="ANALYTIC" />
          </div>

          {tab === 'flash-therapy' && (
            <>
              <label className="block space-y-1"><div className="flex justify-between"><span>Target Dose (Gy)</span><strong>{doseGy} Gy</strong></div><input type="range" min={5} max={35} step={1} value={doseGy} onChange={(e) => setDoseGy(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" /></label>
              <label className="block space-y-1"><div className="flex justify-between"><span>Dose Rate (Gy/s)</span><strong className="text-emerald-400">{doseRateGyS} Gy/s</strong></div><input type="range" min={1} max={120} step={2} value={doseRateGyS} onChange={(e) => setDoseRateGyS(Number(e.target.value))} className="w-full cursor-pointer accent-emerald-400" /></label>
            </>
          )}
          {tab === 'tof-pet' && (
            <>
              <label className="block space-y-1"><div className="flex justify-between"><span>Timing Resolution (ps)</span><strong className="text-emerald-400">{coincidencePs} ps</strong></div><input type="range" min={30} max={500} step={10} value={coincidencePs} onChange={(e) => setCoincidencePs(Number(e.target.value))} className="w-full cursor-pointer accent-emerald-400" /></label>
              <label className="block space-y-1"><div className="flex justify-between"><span>Scanner Ring Ø</span><strong>{ringDiameterCm} cm</strong></div><input type="range" min={50} max={100} step={2} value={ringDiameterCm} onChange={(e) => setRingDiameterCm(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" /></label>
            </>
          )}
          {tab === 'charm-rad' && (
            <>
              <label className="block space-y-1"><div className="flex justify-between"><span>Mixed Flux (log₁₀)</span><strong>10^{fluxLog10.toFixed(1)}</strong></div><input type="range" min={4} max={9} step={0.2} value={fluxLog10} onChange={(e) => setFluxLog10(Number(e.target.value))} className="w-full cursor-pointer accent-rose-400" /></label>
              <label className="block space-y-1"><div className="flex justify-between"><span>Al Shielding</span><strong>{alShieldMm} mm</strong></div><input type="range" min={0} max={25} step={1} value={alShieldMm} onChange={(e) => setAlShieldMm(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" /></label>
              <button type="button" onClick={() => setTmrEnabled((v) => !v)} className={`w-full py-2 border-2 border-black font-bold cursor-pointer ${tmrEnabled ? 'bg-emerald-400 text-black' : 'bg-white/5 text-white'}`}>{tmrEnabled ? 'Triple Modular Redundancy: ON' : 'TMR Radiation Voting: OFF'}</button>
            </>
          )}
          {tab === 'cryo-quantum' && (
            <>
              <label className="block space-y-1"><div className="flex justify-between"><span>Physical Qubits</span><strong>{physicalQubits}</strong></div><input type="range" min={50} max={2000} step={50} value={physicalQubits} onChange={(e) => setPhysicalQubits(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" /></label>
              <label className="block space-y-1"><div className="flex justify-between"><span>Physical Gate Error p</span><strong className="text-emerald-400">{gateErrorPct.toFixed(2)}%</strong></div><input type="range" min={0.05} max={1.5} step={0.05} value={gateErrorPct} onChange={(e) => setGateErrorPct(Number(e.target.value))} className="w-full cursor-pointer accent-emerald-400" /></label>
              <label className="block space-y-1"><div className="flex justify-between"><span>Surface Code Distance d</span><strong>d = {codeDistD}</strong></div><input type="range" min={3} max={13} step={2} value={codeDistD} onChange={(e) => setCodeDistD(Number(e.target.value))} className="w-full cursor-pointer accent-[#FFE600]" /></label>
            </>
          )}
          {tab === 'gw-interferometer' && (
            <>
              <div className="grid grid-cols-3 gap-1">
                {(['ligo', 'et', 'lisa'] as const).map((obs) => (
                  <button key={obs} type="button" onClick={() => { setGwObs(obs); if (obs === 'lisa') { setM1Solar(5e5); setM2Solar(3e5); } else { setM1Solar(36); setM2Solar(29); } }} className={`py-1.5 border border-white/15 font-bold uppercase cursor-pointer ${gwObs === obs ? 'bg-purple-500 text-white' : 'bg-white/5 text-text-secondary'}`}>{obs}</button>
                ))}
              </div>
              <label className="block space-y-1"><div className="flex justify-between"><span>Primary Mass m₁</span><strong>{m1Solar >= 1000 ? `${(m1Solar / 1e5).toFixed(1)}e5` : m1Solar} M☉</strong></div><input type="range" min={gwObs === 'lisa' ? 1e4 : 5} max={gwObs === 'lisa' ? 2e6 : 80} step={gwObs === 'lisa' ? 1e4 : 1} value={m1Solar} onChange={(e) => setM1Solar(Number(e.target.value))} className="w-full cursor-pointer accent-purple-400" /></label>
              <label className="block space-y-1"><div className="flex justify-between"><span>Distance D_L</span><strong>{gwDistMpc} Mpc</strong></div><input type="range" min={50} max={4000} step={50} value={gwDistMpc} onChange={(e) => setGwDistMpc(Number(e.target.value))} className="w-full cursor-pointer accent-cyan-400" /></label>
            </>
          )}
        </div>

        <div className="xl:col-span-8 p-3 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000]">
          <canvas ref={canvasRef} className="w-full h-[410px] rounded border border-white/10 bg-[#040814] block" />
        </div>
      </div>
    </div>
  );
}
