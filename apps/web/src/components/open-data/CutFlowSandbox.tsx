'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { calculateCutFlowSignificance } from '@cern-x/sim-core';
import { Sliders, Sparkles, ArrowRight } from 'lucide-react';

export function CutFlowSandbox() {
  const [ptCutGev, setPtCutGev] = useState<number>(20);
  const [maxAbsEta, setMaxAbsEta] = useState<number>(2.4);
  const [isoMaxRel, setIsoMaxRel] = useState<number>(0.15);
  const [massHalfWindowGev, setMassHalfWindowGev] = useState<number>(4.0);

  const res = useMemo(
    () => calculateCutFlowSignificance({ ptCutGev, maxAbsEta, isoMaxRel, massHalfWindowGev }),
    [ptCutGev, maxAbsEta, isoMaxRel, massHalfWindowGev]
  );

  const optimizeCuts = () => {
    setPtCutGev(22);
    setMaxAbsEta(2.4);
    setIsoMaxRel(0.11);
    setMassHalfWindowGev(2.5);
  };

  return (
    <section className="p-5 bg-canvas-sub border-3 border-black shadow-[6px_6px_0px_#000] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-3">
        <div>
          <span className="px-2 py-0.5 bg-[#FFE600] text-black font-mono text-[10px] font-black border-2 border-black uppercase">
            INTERACTIVE S / √B CUT-FLOW OPTIMIZER
          </span>
          <h2 className="text-lg font-display font-black text-white mt-1 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cern-cyan" /> Higgs Signal Significance vs BDT Benchmark
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={optimizeCuts}
            className="px-3 py-1.5 bg-cern-cyan hover:bg-cyan-300 text-black font-mono text-xs font-black border-2 border-black shadow-[2px_2px_0px_#000] cursor-pointer flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Auto-Tune 5σ Cuts</span>
          </button>
          <Link
            href="/ai-lab"
            className="px-3 py-1.5 bg-canvas-surface hover:bg-canvas-raised text-white font-mono text-xs font-bold border-2 border-black flex items-center gap-1"
          >
            <span>Open TriggerMind AI</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
          <label className="p-3 bg-canvas-surface border-2 border-black space-y-1">
            <div className="flex justify-between"><span>Lepton p_T ≥</span><strong className="text-cern-cyan">{ptCutGev} GeV</strong></div>
            <input type="range" min={5} max={45} step={1} value={ptCutGev} onChange={(e) => setPtCutGev(Number(e.target.value))} className="w-full cursor-pointer accent-cern-cyan" />
          </label>
          <label className="p-3 bg-canvas-surface border-2 border-black space-y-1">
            <div className="flex justify-between"><span>Max |η| ≤</span><strong className="text-[#FFE600]">{maxAbsEta.toFixed(1)}</strong></div>
            <input type="range" min={1.0} max={2.8} step={0.1} value={maxAbsEta} onChange={(e) => setMaxAbsEta(Number(e.target.value))} className="w-full cursor-pointer accent-[#FFE600]" />
          </label>
          <label className="p-3 bg-canvas-surface border-2 border-black space-y-1">
            <div className="flex justify-between"><span>Rel Iso ≤</span><strong className="text-emerald-400">{isoMaxRel.toFixed(2)}</strong></div>
            <input type="range" min={0.05} max={0.5} step={0.01} value={isoMaxRel} onChange={(e) => setIsoMaxRel(Number(e.target.value))} className="w-full cursor-pointer accent-emerald-400" />
          </label>
          <label className="p-3 bg-canvas-surface border-2 border-black space-y-1">
            <div className="flex justify-between"><span>±Δm Window</span><strong className="text-purple-300">±{massHalfWindowGev.toFixed(1)} GeV</strong></div>
            <input type="range" min={1.5} max={15} step={0.5} value={massHalfWindowGev} onChange={(e) => setMassHalfWindowGev(Number(e.target.value))} className="w-full cursor-pointer accent-purple-400" />
          </label>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
          <div className="p-3 bg-canvas-surface border-2 border-black shadow-[3px_3px_0px_#000]">
            <div className="text-[10px] text-text-muted uppercase">Signal / Bkg</div>
            <div className="text-base font-black text-white mt-0.5">{res.signalEvents.toFixed(1)} / {res.bkgEvents.toFixed(1)}</div>
            <div className="text-[10px] text-emerald-400">Eff {res.signalEffPct.toFixed(0)}% · Purity {res.purityPct.toFixed(0)}%</div>
          </div>
          <div className="p-3 bg-canvas-surface border-2 border-black shadow-[3px_3px_0px_#000]">
            <div className="text-[10px] text-text-muted uppercase">Cut Asimov Z₀</div>
            <div className={`text-xl font-black mt-0.5 ${res.asimovZ0 >= 5 ? 'text-emerald-400' : res.asimovZ0 >= 3 ? 'text-[#FFE600]' : 'text-rose-400'}`}>
              {res.asimovZ0.toFixed(2)}σ
            </div>
            <div className="text-[10px] text-text-muted">{res.asimovZ0 >= 5 ? '5σ DISCOVERY!' : 'Below 5σ Threshold'}</div>
          </div>
          <div className="p-3 bg-canvas-surface border-2 border-black shadow-[3px_3px_0px_#000]">
            <div className="text-[10px] text-text-muted uppercase">Classical S/√B</div>
            <div className="text-xl font-black text-cern-cyan mt-0.5">{res.sOverSqrtB.toFixed(2)}</div>
            <div className="text-[10px] text-text-muted">Gaussian Approx</div>
          </div>
          <div className="p-3 bg-canvas-surface border-2 border-black shadow-[3px_3px_0px_#00E5FF]">
            <div className="text-[10px] text-cern-cyan uppercase font-bold">BDT ML Benchmark</div>
            <div className="text-xl font-black text-[#FFE600] mt-0.5">{res.bdtAsimovZ0.toFixed(2)}σ</div>
            <div className="text-[10px] text-text-secondary">+{((res.bdtAsimovZ0 / Math.max(0.01, res.asimovZ0) - 1) * 100).toFixed(0)}% Gain</div>
          </div>
        </div>
      </div>
    </section>
  );
}
