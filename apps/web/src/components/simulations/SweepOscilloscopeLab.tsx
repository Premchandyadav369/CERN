'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { useGlobalStore } from '@/lib/store';
import {
  drawAdditiveGlowDot,
  drawAxisChartFrame,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  observeOffscreenVisibility,
  setupHiDpiCanvas,
} from '@/lib/cernVisuals';
import { Activity, ArrowRight, Download, Pause, Play, Sliders } from 'lucide-react';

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
  const [crtAnimating, setCrtAnimating] = useState<boolean>(true);
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);

  const crtCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef<boolean>(true);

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

  const ch2Color =
    channelBMode === 'derivative'
      ? '#FFE600'
      : channelBMode === 'regression'
      ? '#C084FC'
      : '#00FF66';

  // Live 60 FPS Dual-Trace Phosphor CRT Oscilloscope Renderer
  useEffect(() => {
    const canvas = crtCanvasRef.current;
    if (!canvas) return;
    const detach = observeOffscreenVisibility(canvas, (vis) => {
      visibleRef.current = vis;
    });

    let raf = 0;
    let phase = 0;
    let last = performance.now();

    const drawCrt = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (crtAnimating && !reduceMotion) {
        phase += dt;
      }

      if (visibleRef.current) {
        const vp = setupHiDpiCanvas(canvas, 680, 260);
        if (vp) {
          const { ctx, width, height } = vp;
          drawCernGridBackdrop(ctx, width, height, {
            showCrosshair: false,
            showScanlines: true,
            gridStep: 32,
            accentColor: 'rgba(0, 229, 255, 0.06)',
          });

          const padL = 52;
          const padR = 24;
          const padT = 26;
          const padB = 34;
          const pw = Math.max(100, width - padL - padR);
          const ph = Math.max(80, height - padT - padB);

          const xRangeSpan = Math.max(1e-6, xMaxActual - xMinActual);
          const y1Span = Math.max(1e-6, y1Hi - y1Lo);
          const y2Span = Math.max(1e-6, y2Hi - y2Lo);

          const mapPx = (xVal: number) => padL + ((xVal - xMinActual) / xRangeSpan) * pw;
          const mapPy1 = (yVal: number) => padT + ph - ((yVal - y1Lo) / y1Span) * ph;
          const mapPy2 = (yVal: number) => padT + ph - ((yVal - y2Lo) / y2Span) * ph;

          drawAxisChartFrame(
            ctx,
            padL,
            padT,
            pw,
            ph,
            [
              { frac: 0, label: xMinActual.toFixed(1) },
              { frac: 0.5, label: ((xMinActual + xMaxActual) * 0.5).toFixed(1) },
              { frac: 1, label: `${xMaxActual.toFixed(1)} ${sweep.xUnit}` },
            ],
            [
              { frac: 0, label: y1Lo.toFixed(1) },
              { frac: 0.5, label: ((y1Lo + y1Hi) * 0.5).toFixed(1) },
              { frac: 1, label: `${y1Hi.toFixed(1)} ${sweep.y1Unit}` },
            ],
            sweep.xLabel,
            sweep.y1Label
          );

          // Threshold Trigger Reference Lines & Animated Crossing Beacons
          for (const th of sweep.thresholds) {
            if (th.y !== undefined && th.y >= y1Lo && th.y <= y1Hi) {
              const ty = mapPy1(th.y);
              ctx.save();
              ctx.strokeStyle = th.color;
              ctx.globalAlpha = 0.55;
              ctx.lineWidth = 1.2;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.moveTo(padL, ty);
              ctx.lineTo(padL + pw, ty);
              ctx.stroke();
              ctx.setLineDash([]);
              drawCanvasTag(ctx, padL + pw - 8, ty - 10, th.label, th.color, 'right');

              // Locate crossing intersection cleanly
              for (let k = 1; k < ch1Points.length; k++) {
                const a = ch1Points[k - 1];
                const b = ch1Points[k];
                if ((a.y <= th.y && b.y >= th.y) || (a.y >= th.y && b.y <= th.y)) {
                  const frac = (th.y - a.y) / (b.y - a.y || 1);
                  const ix = mapPx(a.x + (b.x - a.x) * frac);
                  const pulseR = 6 + Math.sin(phase * 5) * 2.5;
                  ctx.strokeStyle = th.color;
                  ctx.globalAlpha = 0.9;
                  ctx.beginPath();
                  ctx.arc(ix, ty, pulseR, 0, Math.PI * 2);
                  ctx.stroke();
                  drawAdditiveGlowDot(ctx, ix, ty, 12, '255, 230, 0', 0.85);
                  break;
                }
              }
              ctx.restore();
            } else if (th.x !== undefined && th.x >= xMinActual && th.x <= xMaxActual) {
              const tx = mapPx(th.x);
              ctx.save();
              ctx.strokeStyle = th.color;
              ctx.globalAlpha = 0.6;
              ctx.lineWidth = 1.2;
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.moveTo(tx, padT);
              ctx.lineTo(tx, padT + ph);
              ctx.stroke();
              ctx.setLineDash([]);
              drawCanvasTag(ctx, tx, padT + 14, th.label, th.color, 'center');
              ctx.restore();
            }
          }

          // Map Phosphor Curves
          const pxPts1 = ch1Points.map((p) => ({ x: mapPx(p.x), y: mapPy1(p.y) }));
          const pxPts2 = ch2Points.map((p) => ({ x: mapPx(p.x), y: mapPy2(p.y) }));

          // Subtle Secondary Channel B Curve (Dashed/Phosphor)
          drawPhosphorCurve(ctx, pxPts2, ch2Color, 1.4, 0.72);
          // Primary Channel A Curve
          drawPhosphorCurve(ctx, pxPts1, '#00E5FF', 2.2, 0.95);

          // Animated Scanning Electron Writehead along Ch A & Ch B
          if (crtAnimating && pxPts1.length > 2) {
            const scanNorm = (phase * 0.34) % 1;
            const scanIdx = Math.min(pxPts1.length - 1, Math.floor(scanNorm * (pxPts1.length - 1)));
            const head1 = pxPts1[scanIdx];
            const head2 = pxPts2[scanIdx];

            // Faint sweeping electron scan bar
            ctx.save();
            const scanGrad = ctx.createLinearGradient(head1.x - 32, 0, head1.x, 0);
            scanGrad.addColorStop(0, 'rgba(0, 229, 255, 0)');
            scanGrad.addColorStop(1, 'rgba(0, 229, 255, 0.14)');
            ctx.fillStyle = scanGrad;
            ctx.fillRect(Math.max(padL, head1.x - 32), padT, Math.min(32, head1.x - padL), ph);
            ctx.restore();

            drawAdditiveGlowDot(ctx, head1.x, head1.y, 16, '0, 229, 255', 1.0);
            if (head2) drawAdditiveGlowDot(ctx, head2.x, head2.y, 12, '0, 255, 102', 0.85);
          }

          // Interactive User Cursor Reticle Crosshair
          const cxRet = mapPx(cursorPt.x);
          const cyRet = mapPy1(cursorPt.y1);
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 230, 0, 0.6)';
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(cxRet, padT);
          ctx.lineTo(cxRet, padT + ph);
          ctx.moveTo(padL, cyRet);
          ctx.lineTo(padL + pw, cyRet);
          ctx.stroke();
          ctx.setLineDash([]);
          drawAdditiveGlowDot(ctx, cxRet, cyRet, 13, '255, 230, 0', 0.9);
          ctx.restore();

          drawCanvasTag(
            ctx,
            padL + 8,
            12,
            `CRT CH-A: ${sweep.y1Label} (${cursorPt.y1.toFixed(2)} ${sweep.y1Unit})`,
            '#00E5FF',
            'left'
          );
          drawCanvasTag(
            ctx,
            padL + pw - 4,
            12,
            `CH-B: ${
              channelBMode === 'derivative' ? 'dY1/dX' : channelBMode === 'regression' ? 'OLS' : sweep.y2Label
            }`,
            ch2Color,
            'right'
          );
        }
      }

      raf = requestAnimationFrame(drawCrt);
    };

    raf = requestAnimationFrame(drawCrt);
    return () => {
      detach();
      cancelAnimationFrame(raf);
    };
  }, [
    crtAnimating,
    reduceMotion,
    ch1Points,
    ch2Points,
    ch2Color,
    channelBMode,
    cursorPt,
    sweep,
    xMinActual,
    xMaxActual,
    y1Lo,
    y1Hi,
    y2Lo,
    y2Hi,
  ]);

  const handleCrtPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const padL = 52;
    const padR = 24;
    const relX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 680;
    const frac = Math.max(0, Math.min(1, (relX - padL) / Math.max(1, 680 - padL - padR)));
    setCursorFrac(Number(frac.toFixed(2)));
  };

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
        analogy="Watch the live electron beam sweep across the oscilloscope glass—glowing target beacons light up right where magnets cross 8.33 T quench limits or collisions reach 5σ discovery! Hover directly on the CRT screen or drag sliders to inspect any exact slope and fit."
        keyPoints={[
          'Pick any of the 6 analytical physics models below and hover/click directly across the animated CRT Oscilloscope to move the reticle cursor.',
          'Toggle Channel B between Secondary Metric (Y₂), Local Sensitivity Derivative (dy/dx), and OLS Linear Regression Fit (R²).',
        ]}
        whatToTry="Switch to '5σ Higgs Z(L)' and drag Selection Cut Efficiency from 40% to 100% to watch the crossing beacon jump cleanly!"
      />

      {/* Model Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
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

        <button
          type="button"
          onClick={() => setCrtAnimating((a) => !a)}
          aria-pressed={crtAnimating}
          className={`px-3 py-1.5 border-2 border-black font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            crtAnimating ? 'bg-[#00FF66] text-black' : 'bg-canvas-surface text-white'
          }`}
        >
          {crtAnimating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{crtAnimating ? 'Live CRT Scan' : 'CRT Frozen'}</span>
        </button>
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

        {/* Right: Animated Dual-Trace Phosphor CRT Canvas + Detail Charts */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-2">
              <h3 className="text-base font-display font-black text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-cern-cyan" />
                <span>{sweep.title}</span>
              </h3>
              <LabExportBar
                title={`Oscilloscope Sweep · ${sweep.title}`}
                shareQuery={{ model: modelId, xMax, param: paramVal }}
              />
            </div>

            {/* Animated HiDPI CRT Dual-Trace Canvas */}
            <div className="bg-canvas border-2 border-black overflow-hidden">
              <canvas
                ref={crtCanvasRef}
                onPointerDown={handleCrtPointer}
                onPointerMove={(e) => {
                  if (e.buttons === 1) handleCrtPointer(e);
                }}
                className="w-full h-[230px] sm:h-[260px] block cursor-crosshair touch-none"
                aria-label="Live Dual-Trace Phosphor CRT Oscilloscope"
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

            {/* Channel B Dedicated SVG Plot for Pinpoint Regression / Derivative Inspection */}
            <TelemetryChart
              title={
                channelBMode === 'derivative'
                  ? `CHANNEL B DETAIL · Local Sensitivity d(${sweep.y1Label})/d(${sweep.xLabel})`
                  : channelBMode === 'regression'
                  ? `CHANNEL B DETAIL · OLS Linear Regression Fit (R² = ${sweep.regression.rSquared.toFixed(4)})`
                  : `CHANNEL B DETAIL · ${sweep.y2Label} (${sweep.y2Unit})`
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
              color={ch2Color}
              heightClass="h-32"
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
