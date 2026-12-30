'use client';

import React, { useMemo, useState } from 'react';
import {
  calculateCustomDetectorDesign,
  type EcalOption,
  type HcalOption,
  type TrackerOption,
} from '@cern-x/sim-core';
import { Layers, ShieldCheck } from 'lucide-react';

export function LayeredDetectorDesigner() {
  const [tracker, setTracker] = useState<TrackerOption>('all-silicon-hl');
  const [ecal, setEcal] = useState<EcalOption>('pbwo4-crystal');
  const [hcal, setHcal] = useState<HcalOption>('brass-scint');
  const [solenoidFieldT, setSolenoidFieldT] = useState<number>(3.8);
  const [muonLayers, setMuonLayers] = useState<number>(4);

  const res = useMemo(
    () => calculateCustomDetectorDesign({ tracker, ecal, hcal, solenoidFieldT, muonLayers }),
    [tracker, ecal, hcal, solenoidFieldT, muonLayers]
  );

  return (
    <section className="p-5 bg-canvas-sub border-3 border-black shadow-[6px_6px_0px_#000] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-3">
        <div>
          <span className="px-2 py-0.5 bg-cern-cyan text-black font-mono text-[10px] font-black border-2 border-black uppercase">
            INTERACTIVE DETECTOR ARCHITECT (X₀ &amp; λ_I BUDGET)
          </span>
          <h2 className="text-lg font-display font-black text-white mt-1 flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#FFE600]" /> Build Your Custom Collider Detector Stack
          </h2>
        </div>
        <span className="px-2.5 py-1 bg-emerald-400 text-black font-mono text-[10px] font-black border-2 border-black flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> {res.verdict}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start font-mono text-xs">
        <div className="lg:col-span-5 space-y-3 bg-canvas-surface border-2 border-black p-4">
          <label className="block space-y-1">
            <span className="text-text-muted uppercase text-[10px] font-bold">1. Inner Tracker</span>
            <select aria-label="Inner Tracker Configuration" value={tracker} onChange={(e) => setTracker(e.target.value as TrackerOption)} className="w-full p-2 bg-canvas-sub border-2 border-black text-white font-bold">
              <option value="all-silicon-hl">All-Silicon HL-LHC Pixel/Strip (0.95% base res)</option>
              <option value="silicon-pixel-lite">Compact Silicon Pixel (Low X₀)</option>
              <option value="gaseous-tpc">Gaseous TPC (Ultra-Low 0.08 X₀)</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-text-muted uppercase text-[10px] font-bold">2. Electromagnetic Calorimeter (ECAL)</span>
            <select aria-label="Electromagnetic Calorimeter Material" value={ecal} onChange={(e) => setEcal(e.target.value as EcalOption)} className="w-full p-2 bg-canvas-sub border-2 border-black text-white font-bold">
              <option value="pbwo4-crystal">PbWO₄ Lead Tungstate Crystals (25.8 X₀)</option>
              <option value="lar-accordion">Liquid Argon Accordion (22.0 X₀)</option>
              <option value="si-w-sampling">High-Granularity Si-W (24.0 X₀)</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-text-muted uppercase text-[10px] font-bold">3. Hadronic Calorimeter (HCAL)</span>
            <select aria-label="Hadronic Calorimeter Absorber" value={hcal} onChange={(e) => setHcal(e.target.value as HcalOption)} className="w-full p-2 bg-canvas-sub border-2 border-black text-white font-bold">
              <option value="brass-scint">Brass-Scintillator (7.4 λ_I)</option>
              <option value="steel-tile">Steel-Tile Atlas Style (6.8 λ_I)</option>
              <option value="uranium-comp">Compensating Depleted-U (9.5 λ_I)</option>
            </select>
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between"><span>Solenoid Field B</span><strong className="text-cern-cyan">{solenoidFieldT.toFixed(1)} T</strong></div>
            <input type="range" min={0.5} max={6.0} step={0.1} value={solenoidFieldT} onChange={(e) => setSolenoidFieldT(Number(e.target.value))} className="w-full cursor-pointer accent-cern-cyan" />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between"><span>Muon Spectrometer Stations</span><strong className="text-[#FFE600]">{muonLayers} layers</strong></div>
            <input type="range" min={1} max={6} step={1} value={muonLayers} onChange={(e) => setMuonLayers(Number(e.target.value))} className="w-full cursor-pointer accent-[#FFE600]" />
          </label>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {/* Layer Stopping Bars */}
          <div className="p-4 bg-canvas-surface border-2 border-black space-y-2.5">
            <div className="text-[11px] font-bold text-white uppercase">Real-Time Particle Stopping &amp; Resolution</div>
            {[
              { label: 'e⁻ / γ Containment (EM Shower)', pct: res.emContainmentPct, bar: 'bg-emerald-400' },
              { label: 'π± / Hadron Jet Containment', pct: res.hadronContainmentPct, bar: 'bg-cern-cyan' },
              { label: 'Muon Spectrometer Tagging Eff', pct: res.muonIdEfficiencyPct, bar: 'bg-rose-400' },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-text-secondary">{row.label}</span>
                  <strong className="text-white">{row.pct.toFixed(1)}%</strong>
                </div>
                <div className="w-full h-3 bg-black border border-white/15">
                  <div className={`h-full ${row.bar} transition-all`} style={{ width: `${Math.min(100, row.pct)}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-canvas-surface border-2 border-black">
              <div className="text-[10px] text-text-muted">TOTAL X₀ / λ_I</div>
              <div className="text-sm font-black text-white mt-0.5">{res.totalX0.toFixed(1)} X₀ · {res.totalLambdaI.toFixed(1)} λ_I</div>
            </div>
            <div className="p-3 bg-canvas-surface border-2 border-black">
              <div className="text-[10px] text-text-muted">σ(p_T)/p_T @ 100 GeV</div>
              <div className="text-sm font-black text-cern-cyan mt-0.5">{res.momentumResPctAt100Gev}%</div>
            </div>
            <div className="p-3 bg-canvas-surface border-2 border-black">
              <div className="text-[10px] text-text-muted">DETECTOR MASS</div>
              <div className="text-sm font-black text-[#FFE600] mt-0.5">{res.estimatedMassTonnes.toLocaleString()} t</div>
            </div>
            <div className="p-3 bg-canvas-surface border-2 border-black">
              <div className="text-[10px] text-text-muted">EST. COST</div>
              <div className="text-sm font-black text-emerald-400 mt-0.5">{res.estimatedCostMChf} M CHF</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
