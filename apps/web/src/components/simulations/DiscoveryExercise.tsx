'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { SeededRNG, asimovSignificance, simpleSignificance } from '@cern-x/sim-core';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { Value } from '@/components/provenance/Value';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { useGlobalStore } from '@/lib/store';
import { Sliders, Sparkles, AlertCircle, Eye, RefreshCw, CheckCircle2, Download, Play, Pause } from 'lucide-react';

export const DiscoveryExercise: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const completeMission = useGlobalStore((s) => s.completeMission);
  const [minPt1Gev, setMinPt1Gev] = useState<number>(35);
  const [minPt2Gev, setMinPt2Gev] = useState<number>(25);
  const [seed, setSeed] = useState<number>(42);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [lumiFrac, setLumiFrac] = useState<number>(1.0);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

  useEffect(() => {
    if (!isStreaming || reduceMotion) return;
    const timer = setInterval(() => {
      setLumiFrac((prev) => {
        const next = prev + 0.015;
        if (next >= 1.0) {
          setIsStreaming(false);
          return 1.0;
        }
        return next;
      });
    }, 45);
    return () => clearInterval(timer);
  }, [isStreaming, reduceMotion]);

  // Generate synthetic mass histogram deterministically based on cuts, luminosity fraction, and seed
  const { bins, signalCount, backgroundCount, significance } = useMemo(() => {
    const rng = new SeededRNG(seed);
    const binCounts: number[] = new Array(50).fill(0); // 100 to 150 GeV in 1 GeV bins

    // Exponential background: N ~ exp(-m / 30)
    const rawBackground = 4000;
    // Tighter cuts reduce background faster than signal:
    const cutEfficiencyBg = Math.exp(-(minPt1Gev - 25) * 0.06 - (minPt2Gev - 20) * 0.05);
    const numBgEvents = Math.round(rawBackground * cutEfficiencyBg * lumiFrac);

    for (let i = 0; i < numBgEvents; i++) {
      // Sample exponential background in [100, 150]
      const u = rng.nextFloat();
      const m = 100 - 30 * Math.log(1 - u * (1 - Math.exp(-50 / 30)));
      const binIdx = Math.floor(m - 100);
      if (binIdx >= 0 && binIdx < 50) {
        binCounts[binIdx]++;
      }
    }

    // Injected Resonance: Gaussian peak at 125.0 GeV with sigma = 1.8 GeV
    const rawSignal = 180;
    const cutEfficiencySig = Math.max(0.2, 1.0 - (minPt1Gev - 25) * 0.02 - (minPt2Gev - 20) * 0.02);
    const numSigEvents = Math.round(rawSignal * cutEfficiencySig * lumiFrac);

    for (let i = 0; i < numSigEvents; i++) {
      const m = rng.gaussian(125.0, 1.8);
      const binIdx = Math.floor(m - 100);
      if (binIdx >= 0 && binIdx < 50) {
        binCounts[binIdx]++;
      }
    }

    // Measure in signal window: [122, 128] GeV (bins 22 to 28)
    const windowSum = binCounts.slice(22, 29).reduce((a, b) => a + b, 0);
    // Background estimation from sidebands [110, 120] and [130, 140]
    const leftSideband = binCounts.slice(10, 20).reduce((a, b) => a + b, 0);
    const rightSideband = binCounts.slice(30, 40).reduce((a, b) => a + b, 0);
    const estimatedBgInWindow = ((leftSideband + rightSideband) / 20) * 7;
    const estimatedSig = Math.max(0, windowSum - estimatedBgInWindow);
    const z = asimovSignificance(estimatedSig, estimatedBgInWindow);

    return {
      bins: binCounts,
      signalCount: Math.round(estimatedSig),
      backgroundCount: Math.round(estimatedBgInWindow),
      significance: z,
    };
  }, [minPt1Gev, minPt2Gev, seed, lumiFrac]);

  const maxBin = Math.max(...bins, 1);
  const [hoverBinIdx, setHoverBinIdx] = useState<number | null>(null);

  useEffect(() => {
    if (significance >= 5.0) {
      completeMission('mission-higgs-5sigma');
    }
  }, [significance, completeMission]);

  // Export CSV
  const exportCsv = () => {
    let csv = 'mass_bin_gev,event_count\n';
    bins.forEach((cnt, idx) => {
      csv += `${100 + idx},${cnt}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `discovery_histogram_seed${seed}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export JSON
  const exportJson = () => {
    const payload = {
      exercise: '5-Sigma Resonance Discovery',
      seed,
      cuts: { minPt1Gev, minPt2Gev },
      results: {
        signalFitted: signalCount,
        backgroundEstimated: backgroundCount,
        asimovSignificanceZ: significance,
      },
      bins: bins.map((c, idx) => ({ massGev: 100 + idx, count: c })),
      fidelity: 'MONTE_CARLO_TOY',
      disclaimer: 'Educational exercise, not real LHC data.',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `discovery_exercise_seed${seed}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full space-y-4">
      <Eli5Card
        title="Spotting the Golden Pebble on a Sand Mountain"
        analogy="Spotting a tiny real bump on top of a mountain of sand, with a 1-in-3.5-million certainty standard before shouting 'Discovery!'."
        keyPoints={[
          "Trillions of everyday particle interactions produce a smooth mountain of background noise. A new particle appears as a tiny bump atop this background.",
          "Because statistical flukes occur randomly, physicists require 5-sigma certainty (99.99994% confidence) to ensure the bump isn't a statistical phantom."
        ]}
        whatToTry="Adjust Leading and Sub-leading Photon p_T cuts to suppress background noise until the significance meter turns GREEN and exceeds 5.0σ!"
        arxivId="1807.05050"
        doi="10.1016/j.physletb.2018.07.050"
        citationLabel="ATLAS Collaboration: Higgs Diphoton & 4-Lepton Discovery (Phys. Lett. B 2018)"
      />
      <div className="w-full flex flex-col xl:flex-row gap-6 p-4 lg:p-6 bg-canvas-sub border-3 border-black shadow-[6px_6px_0px_0px_#000000]">
      {/* Banner: Simulated Exercise */}
      <div className="w-full xl:w-80 flex flex-col justify-between bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] p-4 space-y-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b-2 border-black bg-canvas-sub -mx-4 -mt-4 p-3 mb-2">
            <h3 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-1.5 tracking-wider">
              <Sliders className="w-4 h-4 text-cern-cyan" /> Selection Cuts
            </h3>
            <FidelityBadge type="MONTE CARLO" />
          </div>

          {/* Cut Sliders with Live Thresholds */}
          <ThresholdSlider
            label="Leading Photon pT1"
            value={minPt1Gev}
            min={25}
            max={50}
            step={1}
            unit="GeV/c"
            onChange={setMinPt1Gev}
            thresholdValue={35}
            thresholdLabel="35 GeV Run 2/3"
            minLabel="25 (Noisy)"
            maxLabel="50 (Strict)"
            zones={[
              {
                upTo: 30,
                label: 'High Noise',
                tone: 'caution',
                meaning: 'Soft background jets sneak in as fake photons, burying the Higgs bump.',
              },
              {
                upTo: 42,
                label: 'Optimal Cut',
                tone: 'nominal',
                meaning: 'Rejects background noise rapidly while keeping most real 125 GeV Higgs photons.',
              },
              {
                upTo: 50,
                label: 'Over-Trimmed',
                tone: 'critical',
                meaning: 'Starts cutting away real Higgs signal events—reducing discovery significance.',
              },
            ]}
          />

          <ThresholdSlider
            label="Sub-leading Photon pT2"
            value={minPt2Gev}
            min={20}
            max={40}
            step={1}
            unit="GeV/c"
            onChange={setMinPt2Gev}
            thresholdValue={25}
            thresholdLabel="25 GeV Nominal"
            minLabel="20"
            maxLabel="40"
            zones={[
              {
                upTo: 22,
                label: 'Loose',
                tone: 'caution',
                meaning: 'More background photons slip through the second-photon gate.',
              },
              {
                upTo: 32,
                label: 'Balanced',
                tone: 'nominal',
                meaning: 'Cleanly pairs with the leading photon to isolate the 125 GeV diphoton peak.',
              },
              {
                upTo: 40,
                label: 'Tight',
                tone: 'discovery',
                meaning: 'Ultra-clean pairs, though softer asymmetric Higgs decays are filtered out.',
              },
            ]}
          />

          <ThresholdSlider
            label="Collected Dataset"
            value={Math.round(lumiFrac * 100)}
            min={10}
            max={100}
            step={5}
            unit="%"
            onChange={(pct) => {
              setIsStreaming(false);
              setLumiFrac(pct / 100);
            }}
            thresholdValue={75}
            thresholdLabel="5σ Threshold"
            minLabel="10%"
            maxLabel="100%"
            zones={[
              {
                upTo: 35,
                label: 'Early Data',
                tone: 'discovery',
                meaning: 'Too few collisions collected yet—random fluctuations look almost as big as a real particle.',
              },
              {
                upTo: 70,
                label: '3σ Evidence',
                tone: 'caution',
                meaning: 'A clear bump is emerging around 125 GeV, but still below the 5σ discovery standard.',
              },
              {
                upTo: 100,
                label: 'Full Run',
                tone: 'nominal',
                meaning: 'Enough statistics for the 125 GeV Higgs peak to stand cleanly above background noise!',
              },
            ]}
          />

          {/* Seed Changer */}
          <div>
            <button
              onClick={() => {
                setSeed((prev) => prev + 1);
                setRevealed(false);
              }}
              className="w-full py-2.5 px-3 border-2 border-black bg-canvas-sub hover:bg-canvas-raised active:translate-x-[1px] active:translate-y-[1px] shadow-[3px_3px_0px_#000] active:shadow-none text-xs font-mono font-bold text-text-primary flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cern-accent" /> Generate New Seeded Run
            </button>
            <span className="text-[10px] text-text-muted block mt-1.5 font-mono text-center">
              Seed: #{seed} (Deterministic PRNG)
            </span>
          </div>

          {/* Statistical Readouts */}
          <div className="p-3 bg-canvas-sub border-2 border-black shadow-[3px_3px_0px_#000] space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-text-muted">Fitted Signal (s):</span>
              <span className="text-cern-cyan font-bold">{signalCount} events</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Estimated Bg (b):</span>
              <span className="text-text-secondary">{backgroundCount} events</span>
            </div>
            <div className="flex justify-between pt-1 border-t-2 border-black">
              <span className="text-text-muted font-bold">Asimov Significance Z:</span>
              <span
                className={`font-bold px-1.5 py-0.5 border-2 border-black ${
                  significance >= 5.0
                    ? 'bg-emerald-400 text-black shadow-[1px_1px_0px_#000]'
                    : significance >= 3.0
                    ? 'bg-amber-400 text-black shadow-[1px_1px_0px_#000]'
                    : 'bg-black text-white'
                }`}
              >
                {significance.toFixed(2)} σ
              </span>
            </div>
          </div>
        </div>

        {/* Action: Stream Collisions, Reveal Truth & Export */}
        <div className="pt-3 border-t-2 border-black space-y-2">
          <button
            onClick={() => {
              if (isStreaming) {
                setIsStreaming(false);
              } else {
                setLumiFrac(0.06);
                setIsStreaming(true);
              }
            }}
            className="w-full py-2.5 px-3 bg-[#FFE600] hover:bg-amber-300 active:translate-x-[1px] active:translate-y-[1px] border-2 border-black shadow-[3px_3px_0px_#000] text-black font-mono font-black text-xs uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isStreaming ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>
              {isStreaming
                ? `Streaming Data... ${(lumiFrac * 25).toFixed(1)} / 25 fb⁻¹`
                : 'Stream Collisions Live (0 → 25 fb⁻¹)'}
            </span>
          </button>

          <button
            onClick={() => setRevealed(!revealed)}
            className="w-full py-2.5 px-3 bg-cern-blue hover:bg-cern-accent active:translate-x-[1px] active:translate-y-[1px] border-2 border-black shadow-[3px_3px_0px_#00E5FF] active:shadow-none text-white font-mono font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            {revealed ? 'Hide Benchmark Truth' : 'Reveal Truth & Look-Elsewhere'}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={exportJson}
              className="py-1.5 px-2 bg-canvas-sub hover:bg-canvas-raised active:translate-x-[1px] active:translate-y-[1px] border-2 border-black shadow-[2px_2px_0px_#000] active:shadow-none text-xs font-mono font-bold text-text-primary flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <Download className="w-3 h-3 text-cern-cyan" />
              <span>JSON</span>
            </button>
            <button
              onClick={exportCsv}
              className="py-1.5 px-2 bg-canvas-sub hover:bg-canvas-raised active:translate-x-[1px] active:translate-y-[1px] border-2 border-black shadow-[2px_2px_0px_#000] active:shadow-none text-xs font-mono font-bold text-text-primary flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <Download className="w-3 h-3 text-cern-amber" />
              <span>CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* CENTER: Invariant Mass Spectrum Histogram */}
      <div className="flex-1 flex flex-col justify-between bg-canvas border-2 border-black shadow-[4px_4px_0px_#000] p-4 relative min-h-[460px] space-y-4">
        {/* Prominent Mandatory Ribbon */}
        <div className="p-3 bg-amber-400 text-black border-2 border-black shadow-[3px_3px_0px_#000] flex items-center justify-between text-xs font-mono font-bold">
          <span className="flex items-center gap-2 tracking-wider">
            <AlertCircle className="w-4 h-4 text-black" />
            EDUCATIONAL EXERCISE ONLY — NOT A REAL NEW DISCOVERY
          </span>
          <span className="bg-black text-amber-300 px-2 py-0.5 border border-black text-[10px]">
            Mode: Resonance Reconstruction
          </span>
        </div>

        {/* Publication-Grade Interactive SVG Invariant Mass Spectrum */}
        <div className="flex-1 flex flex-col justify-end space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-text-muted px-1">
            <span>Events / 1 GeV Bin (Peak = {maxBin})</span>
            {hoverBinIdx !== null ? (
              <span className="text-cern-cyan font-semibold tabular-nums">
                Bin {100 + hoverBinIdx} GeV: {bins[hoverBinIdx]} events
              </span>
            ) : (
              <span>Hover any bar to inspect bin count</span>
            )}
          </div>

          <svg
            viewBox="0 0 600 240"
            className="w-full h-64 bg-[#050812] border-2 border-black"
            role="img"
            aria-label="Diphoton invariant mass spectrum from 100 to 150 GeV"
          >
            {/* Horizontal Gridlines & Y Ticks */}
            {[0.25, 0.5, 0.75, 1].map((frac) => {
              const y = 205 - frac * 175;
              return (
                <g key={frac}>
                  <line x1="42" y1={y} x2="585" y2={y} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
                  <text x="36" y={y + 3} textAnchor="end" fill="#64748B" fontSize="9" fontFamily="monospace">
                    {Math.round(maxBin * frac)}
                  </text>
                </g>
              );
            })}

            {/* 125 GeV Signal Search Band */}
            <rect x={42 + 22 * 10.8} y="24" width={7 * 10.8} height="181" fill="rgba(0, 229, 255, 0.08)" />
            <line
              x1={42 + 25 * 10.8}
              y1="20"
              x2={42 + 25 * 10.8}
              y2="205"
              stroke="#00E5FF"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
            <text x={42 + 25 * 10.8} y="15" textAnchor="middle" fill="#00E5FF" fontSize="9" fontFamily="monospace">
              125 GeV H⁰ Window
            </text>

            {/* 50 Histogram Bars (100 - 149 GeV) */}
            {bins.map((count, idx) => {
              const massGev = 100 + idx;
              const isHiggsWindow = massGev >= 122 && massGev <= 128;
              const barH = Math.max(2, (count / maxBin) * 175);
              const x = 44 + idx * 10.8;
              const y = 205 - barH;
              const isHovered = hoverBinIdx === idx;
              return (
                <rect
                  key={idx}
                  x={x}
                  y={y}
                  width="8.8"
                  height={barH}
                  fill={isHovered ? '#FFE600' : isHiggsWindow ? '#00E5FF' : '#334155'}
                  stroke="#050812"
                  strokeWidth="0.8"
                  className="cursor-pointer transition-colors duration-100"
                  onMouseEnter={() => setHoverBinIdx(idx)}
                  onMouseLeave={() => setHoverBinIdx(null)}
                />
              );
            })}

            {/* Smooth Exponential Background Curve Overlay */}
            <path
              d={bins
                .map((_, idx) => {
                  const leftBg = bins[10] || maxBin * 0.65;
                  const est = leftBg * Math.exp(-(idx - 10) / 30);
                  const x = 44 + idx * 10.8 + 4.4;
                  const y = Math.max(25, Math.min(205, 205 - (est / maxBin) * 175));
                  return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(' ')}
              fill="none"
              stroke="#FF0055"
              strokeWidth="2"
              strokeDasharray="5 3"
            />

            {/* Composite Signal + Background Gaussian Fit Curve Overlay */}
            <path
              d={bins
                .map((_, idx) => {
                  const leftBg = bins[10] || maxBin * 0.65;
                  const bgEst = leftBg * Math.exp(-(idx - 10) / 30);
                  const sigAmp = Math.max(0, signalCount / 4.4);
                  const sigEst = sigAmp * Math.exp(-Math.pow((100 + idx - 125.0) / 1.8, 2) * 0.5);
                  const totalEst = bgEst + sigEst;
                  const x = 44 + idx * 10.8 + 4.4;
                  const y = Math.max(22, Math.min(205, 205 - (totalEst / maxBin) * 175));
                  return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(' ')}
              fill="none"
              stroke="#00FF66"
              strokeWidth="2.4"
            />

            {/* X-Axis */}
            <line x1="42" y1="205" x2="585" y2="205" stroke="#475569" strokeWidth="1.5" />
            {[100, 110, 120, 125, 130, 140, 150].map((gev) => {
              const x = 44 + (gev - 100) * 10.8;
              return (
                <text
                  key={gev}
                  x={x}
                  y="224"
                  textAnchor="middle"
                  fill={gev === 125 ? '#00E5FF' : '#94A3B8'}
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight={gev === 125 ? '700' : '400'}
                >
                  {gev} GeV
                </text>
              );
            })}
          </svg>
        </div>

        {/* Revealed Truth Explanation Drawer */}
        {revealed && (
          <div className="p-4 bg-canvas-sub border-2 border-black shadow-[4px_4px_0px_#00FF66] space-y-2 text-xs leading-relaxed animate-in fade-in duration-150">
            <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" /> Truth Revealed: Injected Standard Model Higgs
            </div>
            <p className="text-text-secondary">
              A synthetic resonance was injected at exactly <strong>125.0 GeV</strong> with a width
              of 1.8 GeV corresponding to typical ATLAS liquid argon electromagnetic calorimeter resolution.
            </p>
            <p className="text-text-muted text-[11px]">
              <strong>The Look-Elsewhere Effect:</strong> If you scan a wide mass range searching for an
              excess, random background fluctuations will inevitably produce localized peaks. A local
              significance of 3σ across many search windows translates to a much lower global significance!
            </p>
          </div>
        )}

        <div className="pt-2 border-t-2 border-black flex items-center justify-between text-[11px] font-mono text-text-muted">
          <span>Observable: M_γγ = √(2·p_T1·p_T2·(cosh(Δη) - cos(Δφ)))</span>
          <Value manifestId="higgs-boson-mass-pdg" value={125.25} unit="GeV" digits={2} />
        </div>
      </div>

      {/* RIGHT: Methodology Drawer */}
      <div className="w-full xl:w-80 flex flex-col justify-between bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] p-4 space-y-4">
        <div className="space-y-3 text-xs leading-relaxed">
          <div className="pb-2 border-b-2 border-black bg-canvas-sub -mx-4 -mt-4 p-3 mb-2">
            <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              5-Sigma Discovery Standard
            </h3>
          </div>

          <p className="text-text-secondary">
            In particle physics, a discovery requires a statistical significance of <strong>5 standard
            deviations (5σ)</strong>, representing a probability of less than 1 in 3.5 million that the
            observed peak is a random background fluctuation.
          </p>

          <p className="text-text-secondary">
            A <strong>3-sigma (3σ)</strong> result is only termed &quot;evidence for a process&quot;.
          </p>

          <div className="p-3 bg-canvas-sub border-2 border-black shadow-[2px_2px_0px_#000] font-mono text-[11px] space-y-1">
            <div className="text-text-muted font-bold">Asimov Formula:</div>
            <div className="text-amber-300 font-bold">Z = √[2((s+b)ln(1+s/b) - s)]</div>
          </div>
        </div>

        <div className="pt-3 border-t-2 border-black text-[11px] font-mono text-text-muted">
          <span>Formula: Cowan et al. (EPJC 71 (2011) 1554)</span>
        </div>
      </div>
    </div>
    </div>
  );
};
