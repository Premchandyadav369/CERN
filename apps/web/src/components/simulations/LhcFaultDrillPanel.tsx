'use client';

import React, { useEffect, useState } from 'react';
import {
  evaluateLhcFaultDrill,
  type LhcFaultScenario,
  type OperatorAction,
} from '@cern-x/sim-core';
import { AlertTriangle, RotateCcw, ShieldCheck } from 'lucide-react';

export function LhcFaultDrillPanel({ onEmergencyDump }: { onEmergencyDump: () => void }) {
  const [scenario, setScenario] = useState<LhcFaultScenario>('quench-s34');
  const [action, setAction] = useState<OperatorAction>('none');
  const [drillRunning, setDrillRunning] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  useEffect(() => {
    if (!drillRunning) return;
    const id = setInterval(() => {
      setElapsedSec((s) => Number((s + 0.5).toFixed(1)));
    }, 500);
    return () => clearInterval(id);
  }, [drillRunning]);

  const res = evaluateLhcFaultDrill(scenario, action, elapsedSec);

  const startDrill = (sc: LhcFaultScenario) => {
    setScenario(sc);
    setAction('none');
    setElapsedSec(1.0);
    setDrillRunning(true);
  };

  const applyAction = (act: OperatorAction) => {
    setAction(act);
    setDrillRunning(false);
    if (act === 'energy-extraction-dump') onEmergencyDump();
  };

  return (
    <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3 font-mono text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-2">
        <div className="flex items-center gap-2 font-black text-[#FFE600] uppercase">
          <AlertTriangle className="w-4 h-4 text-rose-400" /> Operator Fault-Recovery Drill
        </div>
        <span className="text-[11px] text-white">Clock: {elapsedSec.toFixed(1)}s</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'quench-s34', label: '1. Quench Sector 3-4' },
            { id: 'rf-klystron-trip', label: '2. RF Klystron Trip' },
            { id: 'kicker-mismatch', label: '3. Kicker Mismatch' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => startDrill(item.id)}
            className={`px-2.5 py-1 border-2 border-black font-bold cursor-pointer ${
              scenario === item.id ? 'bg-rose-500 text-white' : 'bg-canvas-sub text-text-secondary hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="p-2 bg-canvas-sub border border-white/10">
          <div className="text-[10px] text-text-muted">HOT-SPOT TEMP</div>
          <strong className={res.hotSpotTempK > 100 ? 'text-rose-400' : 'text-cern-cyan'}>{res.hotSpotTempK.toFixed(1)} K</strong>
        </div>
        <div className="p-2 bg-canvas-sub border border-white/10">
          <div className="text-[10px] text-text-muted">MAGNET RISK</div>
          <strong className={res.magnetDamageRiskPct > 30 ? 'text-rose-400' : 'text-emerald-400'}>{res.magnetDamageRiskPct}%</strong>
        </div>
        <div className="p-2 bg-canvas-sub border border-white/10">
          <div className="text-[10px] text-text-muted">VERDICT</div>
          <strong className="text-[#FFE600] text-[10px]">{res.verdict}</strong>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => applyAction('energy-extraction-dump')} className="px-3 py-1.5 bg-rose-500 hover:bg-rose-400 text-white font-black border-2 border-black cursor-pointer">
          Execute Safe Beam Dump
        </button>
        <button type="button" onClick={() => applyAction('cryo-bypass-and-rfdamp')} className="px-3 py-1.5 bg-cern-cyan hover:bg-cyan-300 text-black font-black border-2 border-black cursor-pointer">
          RF Damp &amp; Cryo Recovery
        </button>
        <button type="button" onClick={() => applyAction('kicker-resync-inhibit')} className="px-3 py-1.5 bg-[#FFE600] hover:bg-amber-300 text-black font-black border-2 border-black cursor-pointer flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> Resync Injection Inhibit
        </button>
        <button type="button" onClick={() => startDrill(scenario)} className="px-2 py-1.5 bg-white/10 text-white border border-white/20 cursor-pointer flex items-center gap-1">
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>
    </div>
  );
}
