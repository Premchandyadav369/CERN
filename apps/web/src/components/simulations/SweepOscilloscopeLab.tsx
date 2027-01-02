'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  SWEEP_MODELS,
  executeParameterSweep,
  type SweepModelId,
} from '@cern-x/sim-core';
import { TelemetryChart } from '@/components/ui/TelemetryChart';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { LabExportBar } from '@/components/ui/LabExportBar';
import { Activity, ArrowRight, Download, Sliders } from 'lucide-react';

type SecondaryMode = 'secondary' | 'derivative' | 'regression';

export const SweepOscilloscopeLab: React.FC = () => {
  const [modelId, setModelId] = useState<SweepModelId>('lhc-rigidity');
  const meta = SWEEP_MODELS.find((m) => m.id === modelId) || SWEEP_MODELS[0];

  const [xMin, setXMin] = useState<number>(meta.defaultXMin);
  const [xMax, setXMax] = useState<number>(meta.defaultXMax);
  const [paramVal, setParamVal] = useState<number>(meta.paramDefault);
  const [samples, setSamples] = useState<number>(64);
  const [channelBMode, setChannelBMode] = useState<SecondaryMode>('secondary');
  const [cursorFrac, setCursorFrac] = useState<number>(0.55);

  const selectModel = (nextId: SweepModelId) => {
    const nextMeta = SWEEP_MODELS.find((m) => m.id === nextId) || SWEEP_MODELS[0];
    setModelId(nextId);
    setXMin(nextMeta.defaultXMin);
    setXMax(nextMeta.defaultXMax);
    setParamVal(nextMeta.paramDefault);
  };

  const sweep = useMemo(
    () => executeParameterSweep(modelId, xMin, xMax, paramVal, samples),
    [modelId, xMin, xMax, paramVal, samples]
  );

  const ch1Points = useMemo(() => sweep.points.map((p) => ({ x: p.x, y: p.y1 })), [sweep]);
  const ch2Points = useMemo(() => {
    if (channelBMode === 'derivative') return sweep.points.map((p) => ({ x: p.x, y: p.dy1dx }));
    if (channelBMode === 'regression') {
      return sweep.points.map((p) => ({
        x: p.x,
        y: sweep.regression.slope * p.x + sweep.regression.intercept,
      }));
    }
    return sweep.points.map((p) => ({ x: p.x, y: p.y2 }));
  }, [sweep, channelBMode]);

  const cursorIdx = Math.min(
    sweep.points.length - 1,
    Math.max(0, Math.round(cursorFrac * (sweep.points.length - 1)))
  );
  const cursorPt = sweep.points[cursorIdx] || sweep.points[0];

  const xMinActual = sweep.points[0]?.x ?? xMin;
  const xMaxActual = sweep.points[sweep.points.length - 1]?.x ?? xMax;

  const y1Lo = Math.min(0, sweep.minY1);
  const y1Hi = Math.max(y1Lo + 1e-3, sweep.maxY1 * 1.12);

  const ch2Vals = ch2Points.map((p) => p.y);
  const y2Lo = Math.min(0, Math.min(...ch2Vals));
  const y2Hi = Math.max(y2Lo + 1e-6, Math.max(...ch2Vals) * 1.12);

  const exportSweepCsv = () => {
    const header = `x_${sweep.xLabel.replace(/\s+/g, '_')},y1_${sweep.y1Label.replace(/\s+/g, '_')},y2_${sweep.y2Label.replace(/\s+/g, '_')},dy1_dx\n`;
    const body = sweep.points
      .map((p) => `${p.x.toFixed(5)},${p.y1.toFixed(6)},${p.y2.toFixed(6)},${p.dy1dx.toExponential(4)}`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `parton-sweep-${modelId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Eli5Card
        betContextId="sweep-oscilloscope"
        title="ELI5: Automated Parameter-Sweep Oscilloscope — How Scientists Spot Thresholds Across Ranges"
        analogy="Instead of guessing one slider setting at a time, real CERN physicists sweep an entire variable across hundreds of steps at once—plotting exact curves, slopes (derivatives), and R² fits to see where a magnet quenches or a 5σ discovery pops above noise!"
        keyPoints={[
          'Pick any of the 6 core physics models below (LHC Dipole, 5σ Higgs, Black Hole Time Dilation, Rocket Δv, ITER Fusion, Arrhenius).',
          'Drag the Cursors, Window Bounds, and Secondary Channel (Y₂ vs Derivative dy/dx vs OLS Linear Fit) live.',
        ]}
        whatToTry="Switch to '5σ Higgs Z(L)' and drag Selection Cut Efficiency from 40% to 100% to watch when the curve crosses 5.0σ Discovery!"
      />

      {/* Model Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {SWEEP_MODELS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => selectModel(m.id)}
            className={`px-3 py-1.5 border-2 border-black font-mono text-xs font-bold cursor-pointer transition-colors ${
              modelId === m.id
                ? 'bg-cern-cyan text-black shadow-[3px_3px_0px_#000]'
                : 'bg-canvas-surface text-text-secondary hover:text-white'
            }`}
          >
            {m.shortLabel}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Controls & Regression Ledger */}
        <div className="lg:col-span-4 bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] p-4 space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between border-b-2 border-black pb-2">
            <span className="font-black text-white uppercase flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-cern-cyan" />
              Sweep Generator
            </span>
            <FidelityBadge type="ANALYTIC" />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-text-secondary">{meta.paramLabel}</span>
              <span className="text-[#FFE600] font-bold">
                {paramVal} {meta.paramUnit}
              </span>
            </div>
            <input
              type="range"
              min={meta.paramMin}
              max={meta.paramMax}
              step={meta.paramStep}
              value={paramVal}
              aria-label={meta.paramLabel}
              onChange={(e) => setParamVal(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-text-secondary">Upper {sweep.xLabel} Bound</span>
              <span className="text-cern-cyan font-bold">
                {xMax} {sweep.xUnit}
              </span>
            </div>
            <input
              type="range"
              min={Number((meta.xMin + (meta.xMax - meta.xMin) * 0.15).toFixed(2))}
              max={meta.xMax}
              step={Number(((meta.xMax - meta.xMin) / 40).toFixed(2))}
              value={xMax}
              aria-label="Upper sweep bound"
              onChange={(e) => setXMax(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-text-secondary">Reticle Probe Cursor</span>
              <span className="text-emerald-400 font-bold tabular-nums">
                {cursorPt.x.toFixed(2)} {sweep.xUnit}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={cursorFrac}
              aria-label="Oscilloscope cursor position"
              onChange={(e) => setCursorFrac(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-text-secondary">Sweep Resolution N</span>
              <span className="text-white font-bold">{samples} pts</span>
            </div>
            <input
              type="range"
              min={24}
              max={140}
              step={4}
              value={samples}
              aria-label="Sweep sample count"
              onChange={(e) => setSamples(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="p-2.5 bg-canvas-sub border border-black space-y-1.5">
            <span className="text-[10px] text-text-muted uppercase block">Channel B Mode</span>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  ['secondary', 'Metric Y₂'],
                  ['derivative', 'Slope dy/dx'],
                  ['regression', 'OLS Fit'],
                ] as [SecondaryMode, string][]
              ).map(([m, lbl]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setChannelBMode(m)}
                  className={`py-1 border border-black text-[10px] font-bold cursor-pointer ${
                    channelBMode === m ? 'bg-emerald-400 text-black' : 'bg-canvas-surface text-text-muted hover:text-white'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-canvas-sub border border-black space-y-1 text-[11px] tabular-nums">
            <div className="flex justify-between">
              <span className="text-text-muted">OLS R² Linearity:</span>
              <span className="text-emerald-400 font-bold">{sweep.regression.rSquared.toFixed(4)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Mean Slope dY₁/dX:</span>
              <span className="text-white font-bold">{sweep.regression.slope.toExponential(3)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Range [min, max]:</span>
              <span className="text-cern-cyan font-bold">
                [{sweep.minY1.toFixed(2)}, {sweep.maxY1.toFixed(2)}]
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportSweepCsv}
              className="flex-1 px-3 py-2 bg-[#FFE600] hover:bg-amber-300 text-black border-2 border-black font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export {samples} Rows CSV</span>
            </button>
            <Link
              href={meta.href}
              className="px-3 py-2 bg-cern-blue hover:bg-cern-accent text-white border-2 border-black font-bold flex items-center gap-1"
            >
              <span>Full Lab</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right: Dual-Channel Live Oscilloscope Plots + Cursor Readout */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-2">
              <div>
                <h3 className="text-base font-display font-black text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cern-cyan" />
                  <span>{sweep.title}</span>
                </h3>
              </div>
              <LabExportBar
                title={`Oscilloscope Sweep · ${sweep.title}`}
                shareQuery={{ model: modelId, xMax, param: paramVal }}
              />
            </div>

            {/* Live Reticle KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs tabular-nums">
              <div className="p-2.5 bg-canvas-sub border border-black">
                <span className="text-[10px] text-text-muted block">Cursor {sweep.xLabel}</span>
                <span className="text-white font-black">
                  {cursorPt.x.toFixed(2)} {sweep.xUnit}
                </span>
              </div>
              <div className="p-2.5 bg-canvas-sub border border-black">
                <span className="text-[10px] text-text-muted block">Ch A · {sweep.y1Label}</span>
                <span className="text-cern-cyan font-black">
                  {cursorPt.y1.toFixed(3)} {sweep.y1Unit}
                </span>
              </div>
              <div className="p-2.5 bg-canvas-sub border border-black">
                <span className="text-[10px] text-text-muted block">Ch B · {sweep.y2Label}</span>
                <span className="text-emerald-400 font-black">
                  {cursorPt.y2.toFixed(3)} {sweep.y2Unit}
                </span>
              </div>
              <div className="p-2.5 bg-canvas-sub border border-black">
                <span className="text-[10px] text-text-muted block">Local Slope dY₁/dX</span>
                <span className="text-[#FFE600] font-black">{cursorPt.dy1dx.toExponential(2)}</span>
              </div>
            </div>

            {/* Channel A Oscilloscope */}
            <TelemetryChart
              title={`CHANNEL A · ${sweep.y1Label} vs ${sweep.xLabel}`}
              legend={`@ ${cursorPt.x.toFixed(1)} ${sweep.xUnit} → ${cursorPt.y1.toFixed(2)} ${sweep.y1Unit}`}
              points={ch1Points}
              xRange={[xMinActual, xMaxActual]}
              yRange={[y1Lo, y1Hi]}
              xTicks={[
                { value: xMinActual, label: `${xMinActual.toFixed(1)}` },
                { value: (xMinActual + xMaxActual) / 2, label: `${((xMinActual + xMaxActual) / 2).toFixed(1)} ${sweep.xUnit}` },
                { value: xMaxActual, label: `${xMaxActual.toFixed(1)}` },
              ]}
              yTicks={[
                { value: y1Lo, label: y1Lo.toFixed(1) },
                { value: (y1Lo + y1Hi) / 2, label: ((y1Lo + y1Hi) / 2).toFixed(1) },
                { value: y1Hi, label: y1Hi.toFixed(1) },
              ]}
              cursor={{ x: cursorPt.x, y: cursorPt.y1, label: `${cursorPt.y1.toFixed(2)} ${sweep.y1Unit}` }}
              threshold={sweep.thresholds[0]}
              color="#00E5FF"
              heightClass="h-44"
            />

            {/* Channel B Oscilloscope */}
            <TelemetryChart
              title={
                channelBMode === 'derivative'
                  ? `CHANNEL B · Local Sensitivity d(${sweep.y1Label})/d(${sweep.xLabel})`
                  : channelBMode === 'regression'
                  ? `CHANNEL B · OLS Linear Regression Fit (R² = ${sweep.regression.rSquared.toFixed(4)})`
                  : `CHANNEL B · ${sweep.y2Label} (${sweep.y2Unit})`
              }
              points={ch2Points}
              xRange={[xMinActual, xMaxActual]}
              yRange={[y2Lo, y2Hi]}
              xTicks={[
                { value: xMinActual, label: `${xMinActual.toFixed(1)}` },
                { value: xMaxActual, label: `${xMaxActual.toFixed(1)} ${sweep.xUnit}` },
              ]}
              yTicks={[
                { value: y2Lo, label: y2Lo.toExponential(1) },
                { value: y2Hi, label: y2Hi.toExponential(1) },
              ]}
              color={channelBMode === 'derivative' ? '#FFE600' : channelBMode === 'regression' ? '#C084FC' : '#00FF66'}
              heightClass="h-36"
            />

            <div className="p-3 bg-canvas-sub border border-black flex flex-wrap items-center justify-between gap-2">
              <MathFormula tex={sweep.formulaTex} displayMode={false} />
              <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                {sweep.thresholds.map((t) => (
                  <span key={t.label} className="px-2 py-0.5 border border-black bg-canvas font-bold" style={{ color: t.color }}>
                    {t.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
