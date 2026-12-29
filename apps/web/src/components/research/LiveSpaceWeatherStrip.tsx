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
  const kpColor =
    data.latestKp >= 5 ? 'text-red-400' : data.latestKp >= 4 ? 'text-amber-300' : 'text-emerald-400';

  return (
    <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
      <div className="flex items-center gap-3">
        <span className="w-8 h-8 bg-[#081224] border border-cern-cyan/40 flex items-center justify-center text-cern-cyan">
          <Radio className="w-4 h-4" />
        </span>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-white font-semibold">Earth Space Weather (Planetary Kp Index)</span>
            <span className="px-1.5 py-0.5 text-[10px] border border-black bg-canvas-sub text-text-muted">
              {data.live ? 'LIVE' : 'FALLBACK'}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-[11px]">
            <span className={`font-bold tabular-nums ${kpColor}`}>Kp = {data.latestKp.toFixed(2)}</span>
            <span className="text-text-muted">·</span>
            <span className="text-text-secondary">{data.status}</span>
          </div>
        </div>
      </div>

      {/* Mini Sparkline Bars */}
      <div className="flex items-end gap-1 h-8">
        {data.series.slice(-8).map((pt, i) => {
          const pct = Math.max(18, Math.min(100, (pt.kp / 9) * 100));
          const bg = pt.kp >= 5 ? 'bg-red-500' : pt.kp >= 4 ? 'bg-amber-300' : 'bg-cern-cyan';
          return (
            <div
              key={`${pt.time}-${i}`}
              title={`Kp ${pt.kp.toFixed(1)} (${pt.time})`}
              className={`w-2.5 ${bg} border border-black`}
              style={{ height: `${pct}%` }}
            />
          );
        })}
      </div>

      <Link
        href="/simulations?module=universe-laws&sub=space-weather"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-canvas-sub hover:bg-cern-cyan hover:text-black text-cern-cyan border border-black font-semibold transition-colors"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Simulate CME</span>
        <ArrowRight className="w-3 h-3" />
      </Link>
    </div>
  );
};
