'use client';

import React, { useMemo } from 'react';

export interface ChartPoint {
  x: number;
  y: number;
}

export interface ChartMarker {
  x: number;
  y: number;
  label: string;
  color?: string;
}

export interface ChartAxisTick {
  value: number;
  label: string;
}

export interface TelemetryChartProps {
  title: string;
  legend?: string;
  points: ReadonlyArray<ChartPoint>;
  xRange: [number, number];
  yRange: [number, number];
  xTicks: ReadonlyArray<ChartAxisTick>;
  yTicks: ReadonlyArray<ChartAxisTick>;
  xUnit?: string;
  yUnit?: string;
  logX?: boolean;
  cursor?: ChartPoint & { label?: string };
  markers?: ReadonlyArray<ChartMarker>;
  threshold?: {
    x?: number;
    y?: number;
    label: string;
    color?: string;
  };
  color?: string;
  heightClass?: string;
}

export const TelemetryChart: React.FC<TelemetryChartProps> = ({
  title,
  legend,
  points,
  xRange,
  yRange,
  xTicks,
  yTicks,
  xUnit,
  yUnit,
  logX = false,
  cursor,
  markers,
  threshold,
  color = '#00E5FF',
  heightClass = 'h-36',
}) => {
  const W = 360;
  const H = 148;
  const padL = 40;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const mapX = (val: number) => {
    const [minX, maxX] = xRange;
    if (logX) {
      const lo = Math.log10(Math.max(1e-4, minX));
      const hi = Math.log10(Math.max(1e-3, maxX));
      const frac = Math.max(0, Math.min(1, (Math.log10(Math.max(1e-4, val)) - lo) / Math.max(1e-6, hi - lo)));
      return padL + frac * plotW;
    }
    const frac = Math.max(0, Math.min(1, (val - minX) / Math.max(1e-6, maxX - minX)));
    return padL + frac * plotW;
  };

  const mapY = (val: number) => {
    const [minY, maxY] = yRange;
    const frac = Math.max(0, Math.min(1, (val - minY) / Math.max(1e-6, maxY - minY)));
    return padT + plotH - frac * plotH;
  };

  const { linePath, areaPath, gradId } = useMemo(() => {
    const cleanId = `tc-grad-${title.replace(/[^a-zA-Z0-9]/g, '').slice(0, 14) || 'plot'}`;
    if (!points.length) return { linePath: '', areaPath: '', gradId: cleanId };
    const mapped = points.map((p) => ({ px: mapX(p.x), py: mapY(p.y) }));
    const lp = mapped.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.px.toFixed(1)} ${p.py.toFixed(1)}`).join(' ');
    const baseY = padT + plotH;
    const ap = `${lp} L ${mapped[mapped.length - 1].px.toFixed(1)} ${baseY.toFixed(1)} L ${mapped[0].px.toFixed(1)} ${baseY.toFixed(1)} Z`;
    return { linePath: lp, areaPath: ap, gradId: cleanId };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, xRange, yRange, logX, title]);

  const cX = cursor ? mapX(cursor.x) : null;
  const cY = cursor ? mapY(cursor.y) : null;

  return (
    <div className="p-2.5 bg-canvas-sub border border-black space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
        <span className="text-text-secondary font-semibold truncate">{title}</span>
        {legend && <span className="text-cern-cyan font-bold shrink-0 tabular-nums">{legend}</span>}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={`w-full ${heightClass} bg-[#030712] border border-black block`}
        role="img"
        aria-label={title}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.34" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal Y Grid & Ticks */}
        {yTicks.map((tk) => {
          const py = mapY(tk.value);
          return (
            <g key={`y-${tk.label}`}>
              <line x1={padL} y1={py} x2={padL + plotW} y2={py} stroke="rgba(148,163,184,0.14)" strokeWidth="0.8" />
              <text x={padL - 5} y={py + 3} textAnchor="end" fill="#94A3B8" fontSize="8" fontFamily="monospace">
                {tk.label}
              </text>
            </g>
          );
        })}

        {/* Vertical X Grid & Ticks */}
        {xTicks.map((tk) => {
          const px = mapX(tk.value);
          return (
            <g key={`x-${tk.label}`}>
              <line x1={px} y1={padT} x2={px} y2={padT + plotH} stroke="rgba(148,163,184,0.12)" strokeWidth="0.8" />
              <text x={px} y={padT + plotH + 11} textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="monospace">
                {tk.label}
              </text>
            </g>
          );
        })}

        {/* Axes Box */}
        <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" stroke="rgba(0,229,255,0.35)" strokeWidth="1" />

        {/* Axis Unit Captions */}
        {yUnit && (
          <text x={padL - 5} y={padT - 4} textAnchor="end" fill="#64748B" fontSize="7.5" fontFamily="monospace">
            {yUnit}
          </text>
        )}
        {xUnit && (
          <text x={padL + plotW} y={H - 4} textAnchor="end" fill="#64748B" fontSize="7.5" fontFamily="monospace">
            {xUnit}
          </text>
        )}

        {/* Shaded Gradient Under Curve + Crisp Curve */}
        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        {linePath && <path d={linePath} fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />}

        {/* Optional Threshold Line */}
        {threshold && threshold.y !== undefined && (() => {
          const ty = mapY(threshold.y);
          const placeBelow = ty < padT + 20;
          return (
            <>
              <line
                x1={padL}
                y1={ty}
                x2={padL + plotW}
                y2={ty}
                stroke={threshold.color ?? '#00FF66'}
                strokeWidth="1.1"
                strokeDasharray="3 3"
              />
              <text
                x={padL + plotW - 6}
                y={placeBelow ? ty + 11 : ty - 5}
                textAnchor="end"
                fill={threshold.color ?? '#00FF66'}
                fontSize="8"
                fontFamily="monospace"
                stroke="#030712"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {threshold.label}
              </text>
            </>
          );
        })()}
        {threshold && threshold.x !== undefined && (
          <>
            <line
              x1={mapX(threshold.x)}
              y1={padT}
              x2={mapX(threshold.x)}
              y2={padT + plotH}
              stroke={threshold.color ?? '#FF0055'}
              strokeWidth="1.1"
              strokeDasharray="3 3"
            />
            <text
              x={mapX(threshold.x) > W * 0.62 ? mapX(threshold.x) - 5 : mapX(threshold.x) + 5}
              y={padT + 11}
              textAnchor={mapX(threshold.x) > W * 0.62 ? 'end' : 'start'}
              fill={threshold.color ?? '#FF0055'}
              fontSize="8"
              fontFamily="monospace"
            >
              {threshold.label}
            </text>
          </>
        )}

        {/* Optional Reference Markers */}
        {markers?.map((mk) => {
          const mx = mapX(mk.x);
          const my = mapY(mk.y);
          return (
            <g key={mk.label}>
              <circle cx={mx} cy={my} r="2.7" fill={mk.color ?? '#CBD5E1'} stroke="#000" strokeWidth="0.8" />
              <text x={mx} y={Math.max(padT + 9, my - 5)} textAnchor="middle" fill={mk.color ?? '#94A3B8'} fontSize="7" fontFamily="monospace">
                {mk.label}
              </text>
            </g>
          );
        })}

        {/* Active Live Crosshair & Cursor */}
        {cX !== null && cY !== null && (
          <g>
            <line x1={cX} y1={padT} x2={cX} y2={padT + plotH} stroke="rgba(255,230,0,0.35)" strokeWidth="0.9" strokeDasharray="2 2" />
            <circle cx={cX} cy={cY} r="5.5" fill="rgba(255,230,0,0.25)" />
            <circle cx={cX} cy={cY} r="3.6" fill="#FFE600" stroke="#000" strokeWidth="1.2" />
            {cursor?.label && (
              <text
                x={cX > W * 0.65 ? cX - 8 : Math.max(padL + 10, cX + 8)}
                y={cY < padT + 22 ? cY + 13 : cY - 6}
                textAnchor={cX > W * 0.65 ? 'end' : 'start'}
                fill="#FFE600"
                fontSize="8"
                fontWeight="bold"
                fontFamily="monospace"
                stroke="#030712"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {cursor.label}
              </text>
            )}
          </g>
        )}
      </svg>
    </div>
  );
};
