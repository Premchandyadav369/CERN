'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Value } from '@/components/provenance/Value';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawCanvasTag,
  drawCernGridBackdrop,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import { Sliders, Cpu, Activity, AlertTriangle, ShieldCheck, Gauge, Download } from 'lucide-react';

export const TriggerLab: React.FC = () => {
  // Threshold sliders
  const [muonPtCutGev, setMuonPtCutGev] = useState<number>(24); // Nominal single muon cut 24-26 GeV
  const [electronPtCutGev, setElectronPtCutGev] = useState<number>(28);
  const [jetPtCutGev, setJetPtCutGev] = useState<number>(100);
  const [metCutGev, setMetCutGev] = useState<number>(120);

  // Compute rates based on empirical power-law QCD background cross sections
  // Rate ~ (pT)^-k
  const baseL1RateKhz = Math.max(
    10,
    Math.min(
      150,
      100 * Math.pow(24 / muonPtCutGev, 2.2) * 0.4 +
        100 * Math.pow(28 / electronPtCutGev, 2.5) * 0.35 +
        100 * Math.pow(100 / jetPtCutGev, 3.0) * 0.25
    )
  );

  // HLT rate in Hz
  const baseHltRateHz = Math.round(baseL1RateKhz * 10 * Math.pow(120 / metCutGev, 1.5));

  // Efficiencies
  const higgsSignalEfficiency = Math.max(
    20,
    Math.min(95, 92 - (muonPtCutGev - 20) * 1.8 - (electronPtCutGev - 20) * 1.2)
  );

  const backgroundRejection = Math.min(
    99.9,
    99.0 + (muonPtCutGev - 20) * 0.05 + (electronPtCutGev - 20) * 0.04
  );

  // Budgets
  const l1BudgetMaxKhz = 100;
  const hltBudgetMaxHz = 2000;
  const isL1OverBudget = baseL1RateKhz > l1BudgetMaxKhz;
  const isHltOverBudget = baseHltRateHz > hltBudgetMaxHz;

  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const triggerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ratesRef = useRef({
    l1Ratio: baseL1RateKhz / 150,
    hltRatio: Math.min(1, baseHltRateHz / 3000),
    l1Over: isL1OverBudget,
    hltOver: isHltOverBudget,
  });

  useEffect(() => {
    ratesRef.current = {
      l1Ratio: Math.min(1, Math.max(0.08, baseL1RateKhz / 140)),
      hltRatio: Math.min(1, Math.max(0.04, baseHltRateHz / 2500)),
      l1Over: isL1OverBudget,
      hltOver: isHltOverBudget,
    };
  }, [baseL1RateKhz, baseHltRateHz, isL1OverBudget, isHltOverBudget]);

  useEffect(() => {
    const canvas = triggerCanvasRef.current;
    if (!canvas) return;

    let rafId = 0;
    let isVisible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      isVisible = v;
    });

    interface EventDot {
      u: number; // normalized horizontal progress [0..1]
      yNorm: number;
      vu: number;
      vy: number;
      stage: 0 | 1 | 2; // 0: incoming, 1: survived L1, 2: survived HLT
      dropped: boolean;
      tierKey: number;
    }

    const dots: EventDot[] = Array.from({ length: 64 }, (_, i) => ({
      u: i / 64,
      yNorm: 0.22 + (((i * 19) % 100) / 100) * 0.58,
      vu: 0.0042 + (i % 4) * 0.0008,
      vy: 0,
      stage: 0,
      dropped: false,
      tierKey: (i * 0.6180339) % 1,
    }));

    const renderFrame = (nowMs: number) => {
      if (isVisible) {
        const view = setupHiDpiCanvas(canvas, 620, 148);
        if (view) {
          const { ctx, width: w, height: h } = view;
          const { l1Ratio, hltRatio, l1Over, hltOver } = ratesRef.current;

          drawCernGridBackdrop(ctx, w, h, {
            accentColor: 'rgba(0, 229, 255, 0.05)',
            bgInner: '#0A1322',
            bgOuter: '#03060D',
            gridStep: 32,
          });

          // Draw Pipeline Center Axis
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, h / 2);
          ctx.lineTo(w, h / 2);
          ctx.stroke();

          const gate1U = 0.31;
          const gate2U = 0.63;
          const gate1X = w * gate1U;
          const gate2X = w * gate2U;
          const tapeX = w * 0.91;

          // Draw L1 Gate
          const pulse = 0.7 + 0.3 * Math.sin(nowMs * 0.008);
          ctx.fillStyle = l1Over ? `rgba(239, 68, 68, ${pulse * 0.35})` : 'rgba(0, 229, 255, 0.14)';
          ctx.fillRect(gate1X - 11, 22, 22, h - 34);
          ctx.strokeStyle = l1Over ? '#ef4444' : '#00E5FF';
          ctx.lineWidth = 1.8;
          ctx.strokeRect(gate1X - 11, 22, 22, h - 34);
          drawCanvasTag(ctx, gate1X, 13, 'L1 FPGA (100 kHz)', l1Over ? '#fca5a5' : '#00E5FF', 'center');

          // Draw HLT Gate
          ctx.fillStyle = hltOver ? `rgba(239, 68, 68, ${pulse * 0.35})` : 'rgba(255, 176, 32, 0.14)';
          ctx.fillRect(gate2X - 11, 22, 22, h - 34);
          ctx.strokeStyle = hltOver ? '#ef4444' : '#FFB020';
          ctx.strokeRect(gate2X - 11, 22, 22, h - 34);
          drawCanvasTag(ctx, gate2X, 13, 'HLT FARM (2 kHz)', hltOver ? '#fca5a5' : '#FFB020', 'center');

          // Draw Storage Vault
          ctx.fillStyle = 'rgba(0, 255, 102, 0.16)';
          ctx.fillRect(tapeX - 14, 24, 28, h - 38);
          ctx.strokeStyle = '#00FF66';
          ctx.strokeRect(tapeX - 14, 24, 28, h - 38);
          drawCanvasTag(ctx, tapeX, 13, 'TAPE', '#00FF66', 'center');

          // Update & draw streaming collision events with crisp motion trails
          for (const d of dots) {
            if (!reduceMotion) {
              d.u += d.vu;
              d.yNorm += d.vy;
            }

            if (d.stage === 0 && d.u >= gate1U) {
              if (d.tierKey > l1Ratio * 0.65) {
                d.dropped = true;
                d.vy = d.yNorm > 0.5 ? 0.015 : -0.015;
                d.vu *= 0.4;
              } else {
                d.stage = 1;
              }
            } else if (d.stage === 1 && !d.dropped && d.u >= gate2U) {
              if ((d.tierKey * 1.7) % 1 > hltRatio * 0.65) {
                d.dropped = true;
                d.vy = d.yNorm > 0.5 ? 0.014 : -0.014;
                d.vu *= 0.4;
              } else {
                d.stage = 2;
              }
            }

            if (d.u > 1.02 || d.yNorm < 0 || d.yNorm > 1) {
              d.u = 0.01;
              d.yNorm = 0.22 + ((d.tierKey * 0.77) % 0.58);
              d.vu = 0.0042 + (d.tierKey % 0.8) * 0.002;
              d.vy = 0;
              d.stage = 0;
              d.dropped = false;
            }

            const dx = d.u * w;
            const dy = d.yNorm * h;
            const color = d.dropped
              ? 'rgba(100, 116, 139, 0.35)'
              : d.stage === 2
              ? '#00FF66'
              : d.stage === 1
              ? '#FFB020'
              : '#00E5FF';

            if (!d.dropped) {
              if (d.stage === 2) {
                drawAdditiveGlowDot(ctx, dx, dy, 8, '0, 255, 102', 0.85);
              }
              ctx.strokeStyle = color;
              ctx.globalAlpha = 0.45;
              ctx.lineWidth = d.stage === 2 ? 2.5 : 1.5;
              ctx.beginPath();
              ctx.moveTo(dx - d.vu * w * 4, dy);
              ctx.lineTo(dx, dy);
              ctx.stroke();
              ctx.globalAlpha = 1;
            }

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(dx, dy, d.stage === 2 ? 3.5 : d.dropped ? 2 : 2.7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (!reduceMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    if (reduceMotion) renderFrame(0);
    else rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      stopVis();
    };
  }, [reduceMotion]);

  // Export JSON
  const exportJson = () => {
    const payload = {
      scenario: 'L1 & HLT Trigger / DAQ Filter Configuration',
      timestamp: new Date().toISOString(),
      cuts: {
        muonPtCutGev,
        electronPtCutGev,
        jetPtCutGev,
        metCutGev,
      },
      results: {
        l1RateKhz: baseL1RateKhz,
        isL1OverBudget,
        hltRateHz: baseHltRateHz,
        isHltOverBudget,
        higgsSignalEfficiencyPct: higgsSignalEfficiency,
        backgroundRejectionPct: backgroundRejection,
        dailyDataVolumeTb: (baseHltRateHz * 1.5 * 86400) / 1e6,
      },
      fidelity: 'TOY',
      reference: 'ATLAS Trigger TDR (CERN-LHCC-2013-018)',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trigger_menu_scenario_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export CSV
  const exportCsv = () => {
    const csv = `parameter,value,unit\nmuon_pt_cut,${muonPtCutGev},GeV\nelectron_pt_cut,${electronPtCutGev},GeV\njet_pt_cut,${jetPtCutGev},GeV\nmet_cut,${metCutGev},GeV\nl1_rate,${baseL1RateKhz.toFixed(1)},kHz\nhlt_rate,${baseHltRateHz},Hz\nhiggs_efficiency,${higgsSignalEfficiency.toFixed(1)},%\nbackground_rejection,${backgroundRejection.toFixed(2)},%\ndaily_volume,${(((baseHltRateHz * 1.5 * 86400) / 1e6)).toFixed(1)},TB/day\n`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trigger_menu_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full space-y-4">
      <Eli5Card
        title="The World's Most Ruthless High-Speed Camera"
        analogy="A camera shooting 40 million frames every single second, instantly throwing away 99.99% of blurry photos and only saving the rarest masterpieces."
        keyPoints={[
          "Proton bunches collide 40 million times a second (every 25 nanoseconds), creating a catastrophic flood of raw data.",
          "Custom FPGA electronics (Level 1) make decisions within 3.2 microseconds, tossing mundane noise and only forwarding genuine candidates to the computer cluster."
        ]}
        whatToTry="Dial the Single Muon p_T threshold down from 24 GeV to 10 GeV and watch the Level-1 trigger rate explode into dangerous deadtime saturation!"
        arxivId="1609.02366"
        doi="10.1088/1748-0221/12/01/P01020"
        citationLabel="CMS Collaboration: The CMS Trigger System (JINST 2017)"
      />
      <div className="w-full flex flex-col xl:flex-row gap-6 p-4 lg:p-6 bg-canvas-sub border-3 border-black shadow-[6px_6px_0px_0px_#000000]">
      {/* LEFT: Trigger Threshold Controls */}
      <div className="w-full xl:w-80 flex flex-col justify-between bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] p-4 space-y-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b-2 border-black bg-canvas-sub -mx-4 -mt-4 p-3 mb-2">
            <h3 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-1.5 tracking-wider">
              <Sliders className="w-4 h-4 text-cern-cyan" /> Trigger Menu Cuts
            </h3>
            <FidelityBadge type="TOY" />
          </div>

          {/* Single Muon pT Cut */}
          <ThresholdSlider
            label="Single Muon pT Cut"
            value={muonPtCutGev}
            min={10}
            max={50}
            step={1}
            unit="GeV/c"
            onChange={setMuonPtCutGev}
            thresholdValue={24}
            thresholdLabel="24 GeV Nominal"
            minLabel="10 (Flood)"
            maxLabel="50 (Strict)"
            zones={[
              {
                upTo: 18,
                label: 'Flood Risk',
                tone: 'critical',
                meaning: 'Too many low-energy background muons pass! L1 electronics saturate and drop real events.',
              },
              {
                upTo: 30,
                label: 'Run 3 Sweet Spot',
                tone: 'nominal',
                meaning: 'Catches clean Z/Higgs muons while rejecting ~99% of low-energy noise.',
              },
              {
                upTo: 50,
                label: 'Too Strict',
                tone: 'caution',
                meaning: 'Bandwidth is super safe, but you start throwing away real Higgs-to-muon decays!',
              },
            ]}
          />

          {/* Single Electron pT Cut */}
          <ThresholdSlider
            label="Single Electron pT Cut"
            value={electronPtCutGev}
            min={15}
            max={60}
            step={1}
            unit="GeV/c"
            onChange={setElectronPtCutGev}
            thresholdValue={28}
            thresholdLabel="28 GeV Nominal"
            minLabel="15"
            maxLabel="60"
            zones={[
              {
                upTo: 21,
                label: 'High Rate',
                tone: 'critical',
                meaning: 'Electromagnetic calorimeter noise floods the trigger buffer.',
              },
              {
                upTo: 34,
                label: 'Nominal',
                tone: 'nominal',
                meaning: 'Balanced Run 3 threshold preserving W/Z/Higgs electron pairs.',
              },
              {
                upTo: 60,
                label: 'Tight Cut',
                tone: 'caution',
                meaning: 'Very clean stream, but softer signal electrons are discarded.',
              },
            ]}
          />

          {/* Jet pT Cut */}
          <ThresholdSlider
            label="High-pT Jet Cut"
            value={jetPtCutGev}
            min={50}
            max={250}
            step={5}
            unit="GeV/c"
            onChange={setJetPtCutGev}
            thresholdValue={100}
            thresholdLabel="100 GeV Cap"
            minLabel="50"
            maxLabel="250"
            zones={[
              {
                upTo: 80,
                label: 'QCD Flood',
                tone: 'critical',
                meaning: 'Ordinary quark/gluon sprays happen constantly—lowering this overwhelms the trigger.',
              },
              {
                upTo: 150,
                label: 'Nominal',
                tone: 'nominal',
                meaning: 'Filters out routine sprays while keeping energetic top-quark & dijet events.',
              },
              {
                upTo: 250,
                label: 'Exotic Only',
                tone: 'discovery',
                meaning: 'Only ultra-heavy collisions survive—ideal for hunting new heavy particles.',
              },
            ]}
          />

          {/* MET Cut */}
          <ThresholdSlider
            label="Missing ET (MET)"
            value={metCutGev}
            min={60}
            max={200}
            step={5}
            unit="GeV"
            onChange={setMetCutGev}
            thresholdValue={120}
            thresholdLabel="120 GeV HLT"
            minLabel="60"
            maxLabel="200"
            zones={[
              {
                upTo: 90,
                label: 'Noisy Recoil',
                tone: 'caution',
                meaning: 'Detector resolution jitter mimics missing energy, inflating HLT disk usage.',
              },
              {
                upTo: 150,
                label: 'Dark Matter Window',
                tone: 'nominal',
                meaning: 'Strong invisible-recoil filter—catches neutrinos & dark matter candidates cleanly.',
              },
              {
                upTo: 200,
                label: 'Extreme MET',
                tone: 'discovery',
                meaning: 'Saves only massive momentum imbalances from rare invisible particles.',
              },
            ]}
          />
        </div>

        {/* Warning Box & Export */}
        <div className="space-y-3 pt-3 border-t-2 border-black">
          {(isL1OverBudget || isHltOverBudget) && (
            <div className="p-3 bg-red-500 text-black border-2 border-black shadow-[3px_3px_0px_#000] text-xs font-mono font-bold flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0 text-black mt-0.5" />
              <span>
                <strong className="text-black uppercase block mb-0.5 font-black">Trigger Deadtime Warning</strong>
                Selected cuts exceed readout bandwidth budget! Increase thresholds to avoid buffer loss.
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={exportJson}
              className="py-1.5 px-2 bg-canvas-sub hover:bg-black border-2 border-black shadow-[2px_2px_0px_#000] text-xs font-mono font-bold text-white flex items-center justify-center gap-1.5 transition-all active:translate-x-[1px] active:translate-y-[1px]"
            >
              <Download className="w-3.5 h-3.5 text-cern-cyan" />
              <span>JSON</span>
            </button>
            <button
              onClick={exportCsv}
              className="py-1.5 px-2 bg-canvas-sub hover:bg-black border-2 border-black shadow-[2px_2px_0px_#000] text-xs font-mono font-bold text-white flex items-center justify-center gap-1.5 transition-all active:translate-x-[1px] active:translate-y-[1px]"
            >
              <Download className="w-3.5 h-3.5 text-cern-cyan" />
              <span>CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* CENTER: Multi-Stage Trigger Pipeline Graphic & ROC Curve */}
      <div className="flex-1 flex flex-col justify-between bg-canvas border-2 border-black shadow-[4px_4px_0px_#000] p-4 relative min-h-[460px] space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-black bg-canvas-sub -mx-4 -mt-4 p-3.5 mb-2">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-cern-cyan" />
            <h3 className="font-mono text-xs uppercase tracking-wider text-white font-bold">
              TRIGGER &amp; DAQ BANDWIDTH FILTER PIPELINE
            </h3>
          </div>
          <span className="text-xs font-mono text-text-muted font-bold">
            CROSSING: <strong className="text-cern-cyan">40 MHz</strong>
          </span>
        </div>

        {/* 60 FPS Live Event Stream Funnel Visualizer */}
        <div className="bg-black border-2 border-black shadow-[3px_3px_0px_#000] p-2 space-y-1">
          <div className="flex justify-between text-[10px] font-mono text-text-muted px-1">
            <span>40 MHz Raw Beam Crossings →</span>
            <span className="text-emerald-400 font-bold">Saved Signals ({baseHltRateHz} Hz)</span>
          </div>
          <canvas
            ref={triggerCanvasRef}
            className="w-full h-32 block bg-[#050811]"
          />
        </div>

        {/* Pipeline Stage Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Stage 1: Level-1 Hardware Trigger */}
          <div
            className={`p-3.5 border-2 border-black shadow-[3px_3px_0px_#000] transition-colors ${
              isL1OverBudget
                ? 'bg-red-500/20 text-white'
                : 'bg-canvas-surface'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold text-white uppercase">LEVEL-1 (L1)</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 bg-black text-cern-cyan border-2 border-black shadow-[1px_1px_0px_#00E5FF]">FPGA/ASIC</span>
            </div>
            <div className="space-y-1.5 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-text-muted font-bold">Rate:</span>
                <span className={`font-bold ${isL1OverBudget ? 'text-red-400' : 'text-emerald-400'}`}>
                  {baseL1RateKhz.toFixed(1)} kHz
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted font-bold">Budget:</span>
                <span className="text-white font-bold">{l1BudgetMaxKhz} kHz</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted font-bold">Latency:</span>
                <span className="text-cern-cyan font-bold">2.5 µs</span>
              </div>
            </div>
          </div>

          {/* Stage 2: High-Level Trigger (HLT) */}
          <div
            className={`p-3.5 border-2 border-black shadow-[3px_3px_0px_#000] transition-colors ${
              isHltOverBudget
                ? 'bg-red-500/20 text-white'
                : 'bg-canvas-surface'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold text-white uppercase">HIGH-LEVEL (HLT)</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 bg-black text-amber-400 border-2 border-black shadow-[1px_1px_0px_#FFE600]">CPU/GPU</span>
            </div>
            <div className="space-y-1.5 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-text-muted font-bold">Rate:</span>
                <span className={`font-bold ${isHltOverBudget ? 'text-red-400' : 'text-emerald-400'}`}>
                  {baseHltRateHz} Hz
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted font-bold">Budget:</span>
                <span className="text-white font-bold">{hltBudgetMaxHz} Hz</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted font-bold">Latency:</span>
                <span className="text-amber-400 font-bold">~350 ms</span>
              </div>
            </div>
          </div>

          {/* Stage 3: Tier-0 Storage Ingest */}
          <div className="p-3.5 bg-canvas-surface border-2 border-black shadow-[3px_3px_0px_#000]">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold text-white uppercase">TIER-0 STORAGE</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 bg-black text-emerald-400 border-2 border-black shadow-[1px_1px_0px_#00FF66]">TAPE/DISK</span>
            </div>
            <div className="space-y-1.5 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-text-muted font-bold">Bandwidth:</span>
                <span className="text-cern-cyan font-bold">
                  {((baseHltRateHz * 1.5) / 1000).toFixed(2)} GB/s
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted font-bold">Event Size:</span>
                <span className="text-white font-bold">~1.5 MB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted font-bold">Daily Vol:</span>
                <span className="text-emerald-400 font-bold">
                  {((baseHltRateHz * 1.5 * 86400) / 1e6).toFixed(1)} TB/day
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Efficiency vs Background Rejection Trade-Off */}
        <div className="p-4 bg-canvas-surface border-2 border-black shadow-[3px_3px_0px_#000] space-y-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-mono uppercase text-white font-bold">
              Signal Efficiency vs. Background Rejection Trade-Off
            </span>
            <span className="text-xs font-mono text-emerald-400 font-bold">
              Rejection: {backgroundRejection.toFixed(2)}%
            </span>
          </div>
          <div className="w-full bg-black h-5 border-2 border-black overflow-hidden flex">
            <div
              className="bg-emerald-400 transition-all duration-200 border-r-2 border-black"
              style={{ width: `${higgsSignalEfficiency}%` }}
              title={`Signal Efficiency: ${higgsSignalEfficiency.toFixed(1)}%`}
            />
          </div>
          <div className="flex justify-between text-xs font-mono text-text-muted font-bold pt-1">
            <span>Higgs Signal Efficiency: {higgsSignalEfficiency.toFixed(1)}%</span>
            <span>QCD Background Retained: {(100 - backgroundRejection).toFixed(2)}%</span>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t-2 border-black text-xs font-mono text-text-muted font-bold">
          <span>Readout Protocol: ATLAS Trigger TDR (CERN-LHCC-2013-018)</span>
        </div>
      </div>

      {/* RIGHT: Physics Context & Explanation */}
      <div className="w-full xl:w-80 flex flex-col justify-between bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] p-4 space-y-4">
        <div className="space-y-3">
          <div className="pb-2 border-b-2 border-black bg-canvas-sub -mx-4 -mt-4 p-3 mb-2">
            <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              The Trigger Challenge
            </h3>
          </div>

          <p className="text-xs text-text-secondary leading-relaxed font-sans">
            With bunch crossings occurring every 25 nanoseconds (40 million times a second), the LHC
            produces up to 1 petabyte of raw digitized sensor data per second.
          </p>

          <p className="text-xs text-text-secondary leading-relaxed font-sans">
            It is physically impossible to record all raw collisions to storage. The multi-level
            trigger pipeline rejects 99.997% of soft minimum bias collisions within microseconds,
            saving only the 1,000–2,000 most scientifically promising events each second.
          </p>

          <div className="p-3 bg-amber-400 text-black border-2 border-black shadow-[3px_3px_0px_#000] text-xs leading-relaxed font-sans">
            <strong className="text-black block font-mono font-bold uppercase mb-1">Honesty Note</strong>
            Open Data collision files released by CERN only contain events that ALREADY passed the trigger. Unbiased Level-1 trigger rates cannot be derived from open data.
          </div>
        </div>

        <div className="pt-3 border-t-2 border-black text-xs font-mono text-text-muted font-bold">
          <span>Simulation Fidelity: Educational Toy Model</span>
        </div>
      </div>
    </div>
    </div>
  );
};
