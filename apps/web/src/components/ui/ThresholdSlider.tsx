'use client';

import React from 'react';

export interface ThresholdZone {
  /** Upper bound (inclusive) for this zone in slider units */
  upTo: number;
  label: string;
  tone: 'nominal' | 'caution' | 'critical' | 'discovery';
  meaning: string;
}

export interface ThresholdSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  formatValue?: (val: number) => string;
  onChange: (val: number) => void;
  /** Optional named threshold marker on the bar (e.g. 6960 for 8.33T limit) */
  thresholdValue?: number;
  thresholdLabel?: string;
  zones: ThresholdZone[];
  minLabel?: string;
  maxLabel?: string;
}

const TONE_STYLES: Record<
  ThresholdZone['tone'],
  { badge: string; bar: string; text: string }
> = {
  nominal: {
    badge: 'bg-emerald-950 text-emerald-300 border-emerald-500/60',
    bar: 'bg-emerald-400',
    text: 'text-emerald-300',
  },
  caution: {
    badge: 'bg-amber-950 text-amber-300 border-amber-500/60',
    bar: 'bg-amber-400',
    text: 'text-amber-300',
  },
  critical: {
    badge: 'bg-red-950 text-red-300 border-red-500/60',
    bar: 'bg-red-500',
    text: 'text-red-300',
  },
  discovery: {
    badge: 'bg-cyan-950 text-cern-cyan border-cern-cyan/60',
    bar: 'bg-cern-cyan',
    text: 'text-cern-cyan',
  },
};

export const ThresholdSlider: React.FC<ThresholdSliderProps> = ({
  label,
  value,
  min,
  max,
  step,
  unit = '',
  formatValue,
  onChange,
  thresholdValue,
  thresholdLabel,
  zones,
  minLabel,
  maxLabel,
}) => {
  const activeZone =
    zones.find((z) => value <= z.upTo) || zones[zones.length - 1];
  const style = TONE_STYLES[activeZone.tone];

  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const thresholdPct =
    thresholdValue !== undefined
      ? Math.max(0, Math.min(100, ((thresholdValue - min) / (max - min)) * 100))
      : null;

  const displayVal = formatValue ? formatValue(value) : `${value}${unit ? ` ${unit}` : ''}`;

  return (
    <div className="p-3 bg-canvas-sub border-2 border-black shadow-[3px_3px_0px_#000] space-y-2">
      {/* Header Row: Label + Live Value + Status Badge */}
      <div className="flex items-center justify-between gap-2 text-xs font-mono">
        <span className="text-text-secondary font-medium">{label}</span>
        <div className="flex items-center gap-1.5">
          <span className="text-white font-semibold tabular-nums">{displayVal}</span>
          <span className={`px-1.5 py-0.5 text-[10px] font-semibold border ${style.badge}`}>
            {activeZone.label}
          </span>
        </div>
      </div>

      {/* Slider Input + Accessible Step Buttons */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Number(Math.max(min, value - step).toFixed(6)))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="px-2 py-0.5 bg-canvas-surface hover:bg-canvas-raised disabled:opacity-40 text-white border border-black font-mono text-xs font-bold cursor-pointer shrink-0"
        >
          −
        </button>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full cursor-pointer"
          aria-label={label}
          aria-valuetext={`${displayVal}, ${activeZone.label}`}
        />
        <button
          type="button"
          onClick={() => onChange(Number(Math.min(max, value + step).toFixed(6)))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="px-2 py-0.5 bg-canvas-surface hover:bg-canvas-raised disabled:opacity-40 text-white border border-black font-mono text-xs font-bold cursor-pointer shrink-0"
        >
          +
        </button>
      </div>

      {/* Visual Threshold Meter with Optional Limit Marker */}
      <div className="relative h-2 bg-black border border-black overflow-visible">
        <div
          className={`h-full transition-[width,background-color] duration-150 ${style.bar}`}
          style={{ width: `${pct}%` }}
        />
        {thresholdPct !== null && (
          <div
            className="absolute -top-1 -bottom-1 w-0.5 bg-white z-10"
            style={{ left: `${thresholdPct}%` }}
            title={thresholdLabel || `Threshold: ${thresholdValue}`}
          />
        )}
      </div>

      {/* Min / Threshold / Max Scale Labels */}
      {(minLabel || thresholdLabel || maxLabel) && (
        <div className="flex items-center justify-between text-[10px] text-text-muted font-mono tabular-nums">
          <span>{minLabel ?? min}</span>
          {thresholdLabel && (
            <span className="text-white/80 font-medium">{thresholdLabel}</span>
          )}
          <span>{maxLabel ?? max}</span>
        </div>
      )}

      {/* Dynamic Plain-English Meaning Callout */}
      <p className={`text-[11px] font-sans leading-snug ${style.text}`}>
        {activeZone.meaning}
      </p>
    </div>
  );
};
