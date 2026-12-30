'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Radio, Sparkles, ArrowRight } from 'lucide-react';

interface SpaceWeatherPayload {
  source: string;
  live: boolean;
  latestKp: number;
  status: string;
  updatedAt: string;
  series: { time: string; kp: number }[];
}

export const LiveSpaceWeatherStrip: React.FC = () => {
  const [data, setData] = useState<SpaceWeatherPayload | null>(null);

  useEffect(() => {
    fetch('/api/space-weather')
      .then((r) => r.json())
      .then((d: SpaceWeatherPayload) => setData(d))
      .catch(() => {});
  }, []);

  if (!data) return null;

  const series = data.series.slice(-16);
  const peakKp = series.reduce((m, s) => Math.max(m, s.kp), 0);
  const kpColor =
    data.latestKp >= 5 ? 'text-red-400' : data.latestKp >= 4 ? 'text-amber-300' : 'text-emerald-400';

  const W = 520;
  const H = 84;
  const padL = 26;
  const padR = 10;
  const padT = 8;
  const padB = 18;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const mapY = (kp: number) => padT + plotH - (Math.max(0, Math.min(9, kp)) / 9) * plotH;

  const barStep = series.length > 0 ? plotW / series.length : plotW;
  const polyPts = series
    .map((pt, idx) => {
      const cx = padL + (idx + 0.5) * barStep;
      const cy = mapY(pt.kp);
      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] grid grid-cols-1 lg:grid-cols-12 gap-4 items-center font-mono text-xs">
      {/* Left Header + Status */}
      <div className="lg:col-span-4 flex items-center gap-3">
        <span className="w-10 h-10 bg-[#081224] border-2 border-cern-cyan/50 flex items-center justify-center text-cern-cyan shrink-0">
          <Radio className="w-5 h-5" />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-white font-bold">NOAA SWPC Planetary Kp Monitor</span>
            <span
              className={`px-1.5 py-0.5 text-[10px] border border-black font-bold ${
                data.live ? 'bg-emerald-950 text-emerald-300' : 'bg-canvas-sub text-amber-300'
              }`}
            >
              {data.live ? '● LIVE NOAA' : 'FALLBACK'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] tabular-nums">
            <span className={`font-bold ${kpColor}`}>Now Kp {data.latestKp.toFixed(2)}</span>
            <span className="text-text-muted">·</span>
            <span className="text-amber-300">Peak {peakKp.toFixed(1)}</span>
            <span className="text-text-muted">·</span>
            <span className="text-text-secondary truncate">{data.status}</span>
          </div>
        </div>
      </div>

      {/* Center Calibrated NOAA Kp Timeline Chart */}
      <div className="lg:col-span-6 bg-[#030712] border-2 border-black p-1.5">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-20 block" role="img" aria-label="NOAA SWPC Kp geomagnetic index timeline">
          {/* Y-axis scale ticks & G-storm threshold dashed lines */}
          {[
            { kp: 0, label: '0', lineColor: 'rgba(148,163,184,0.2)', dash: false },
            { kp: 3, label: '3', lineColor: 'rgba(148,163,184,0.12)', dash: false },
            { kp: 5, label: '5 G1', lineColor: 'rgba(251,191,36,0.45)', dash: true },
            { kp: 7, label: '7 G3', lineColor: 'rgba(239,68,68,0.45)', dash: true },
            { kp: 9, label: '9', lineColor: 'rgba(148,163,184,0.15)', dash: false },
          ].map((lvl) => {
            const y = mapY(lvl.kp);
            return (
              <g key={lvl.kp}>
                <line
                  x1={padL}
                  y1={y}
                  x2={padL + plotW}
                  y2={y}
                  stroke={lvl.lineColor}
                  strokeWidth="0.8"
                  strokeDasharray={lvl.dash ? '3 3' : undefined}
                />
                <text x={padL - 4} y={y + 3} textAnchor="end" fill="#94A3B8" fontSize="7.5">
                  {lvl.label}
                </text>
              </g>
            );
          })}

          {/* 3-Hour Cadence Bars */}
          {series.map((pt, idx) => {
            const x = padL + idx * barStep + barStep * 0.16;
            const bw = Math.max(4, barStep * 0.68);
            const y = mapY(pt.kp);
            const bh = Math.max(2, padT + plotH - y);
            const fill = pt.kp >= 5 ? '#EF4444' : pt.kp >= 4 ? '#FBBF24' : '#00E5FF';
            return (
              <rect key={`${pt.time}-${idx}`} x={x} y={y} width={bw} height={bh} fill={fill} fillOpacity="0.65" stroke="#000" strokeWidth="0.6">
                <title>{`Kp ${pt.kp.toFixed(2)} @ ${pt.time}`}</title>
              </rect>
            );
          })}

          {/* Smooth Connecting Trend Line + Nodes */}
          {series.length > 1 && (
            <polyline fill="none" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.2" points={polyPts} />
          )}
          {series.map((pt, idx) => (
            <circle
              key={`dot-${idx}`}
              cx={padL + (idx + 0.5) * barStep}
              cy={mapY(pt.kp)}
              r="2"
              fill={pt.kp >= 5 ? '#FCA5A5' : '#FFE600'}
            />
          ))}

          {/* X-axis Cadence Time Markers */}
          {series.length > 0 && (
            <>
              <text x={padL} y={H - 4} textAnchor="start" fill="#64748B" fontSize="7.5">
                {series[0].time.slice(5, 16)} UT
              </text>
              <text x={padL + plotW * 0.5} y={H - 4} textAnchor="middle" fill="#64748B" fontSize="7.5">
                3-Hr NOAA SWPC Kp Cadence ({series.length} bins)
              </text>
              <text x={padL + plotW} y={H - 4} textAnchor="end" fill="#00FF66" fontSize="7.5">
                {series[series.length - 1].time.slice(5, 16)} UT
              </text>
            </>
          )}
        </svg>
      </div>

      {/* Right CTA */}
      <div className="lg:col-span-2 flex lg:justify-end">
        <Link
          href="/simulations?module=universe-laws&sub=space-weather"
          className="w-full lg:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-canvas-sub hover:bg-cern-cyan hover:text-black text-cern-cyan border-2 border-black font-bold transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Simulate CME</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
};
