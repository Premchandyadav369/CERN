'use client';

import React, { useEffect, useRef, useState } from 'react';
import { observeOffscreenVisibility, setupHiDpiCanvas } from '@/lib/cernVisuals';
import { useGlobalStore } from '@/lib/store';
import { RotateCcw, MapPin } from 'lucide-react';

interface Station {
  id: string;
  label: string;
  energy: string;
  circumference: string;
  role: string;
  color: string;
  rx: number; // normalized [0..1]
  ry: number;
}

const STATIONS: Station[] = [
  {
    id: 'linac4',
    label: 'LINAC4',
    energy: '160 MeV',
    circumference: '86 m',
    role: 'Accelerates H⁻ ions from a plasma source and strips electrons during injection into the Booster.',
    color: '#38BDF8',
    rx: 0.25,
    ry: 0.72,
  },
  {
    id: 'psb',
    label: 'PS Booster',
    energy: '2.0 GeV',
    circumference: '157 m',
    role: 'Four stacked synchrotron rings that pack dense proton bunches before the Proton Synchrotron.',
    color: '#22D3EE',
    rx: 0.34,
    ry: 0.65,
  },
  {
    id: 'ps',
    label: 'PS',
    energy: '26 GeV',
    circumference: '628 m',
    role: 'CERN’s historic 1959 workhorse synchrotron—shapes the 25 ns LHC bunch spacing.',
    color: '#34D399',
    rx: 0.42,
    ry: 0.61,
  },
  {
    id: 'sps',
    label: 'SPS',
    energy: '450 GeV',
    circumference: '6.9 km',
    role: 'Super Proton Synchrotron (site of 1983 W/Z discovery) pre-accelerates beams for LHC injection.',
    color: '#FBBF24',
    rx: 0.46,
    ry: 0.50,
  },
  {
    id: 'atlas',
    label: 'ATLAS (Pt.1)',
    energy: '13.6 TeV c.m.',
    circumference: '26.66 km LHC',
    role: 'General-purpose detector co-discovering the 125 GeV Higgs boson across Meyrin.',
    color: '#F43F5E',
    rx: 0.49,
    ry: 0.35,
  },
  {
    id: 'alice',
    label: 'ALICE (Pt.2)',
    energy: '5.36 TeV/n Pb-Pb',
    circumference: 'St-Genis-Pouilly',
    role: 'Heavy-ion specialist recreating quark-gluon plasma droplets.',
    color: '#A855F7',
    rx: 0.33,
    ry: 0.25,
  },
  {
    id: 'cms',
    label: 'CMS (Pt.5)',
    energy: '13.6 TeV c.m.',
    circumference: 'Cessy, France',
    role: 'Compact Muon Solenoid (3.8 T coil) independently confirming Higgs & electroweak physics.',
    color: '#FB923C',
    rx: 0.49,
    ry: 0.14,
  },
  {
    id: 'lhcb',
    label: 'LHCb (Pt.8)',
    energy: '13.6 TeV c.m.',
    circumference: 'Ferney-Voltaire',
    role: 'Forward b-quark spectrometer probing matter–antimatter asymmetry (CP violation).',
    color: '#10B981',
    rx: 0.65,
    ry: 0.25,
  },
];

export const LhcMapRouteCanvas: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedId, setSelectedId] = useState<string>('atlas');
  const [replaySeed, setReplaySeed] = useState<number>(0);
  const selRef = useRef<string>(selectedId);
  selRef.current = selectedId;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => {
      visible = v;
    });
    let raf = 0;
    const startMs = performance.now();

    const render = (now: number) => {
      if (visible) {
        const vp = setupHiDpiCanvas(canvas, 820, 390);
        if (vp) {
          const { ctx, width: w, height: h } = vp;
          const elapsed = (now - startMs) / 1000;
          const drawP = reduceMotion ? 1 : Math.min(1, elapsed / 2.2); // self-drawing route over 2.2 s

          // Subtle topographic map base (inspired by /map-route aesthetic)
          const bg = ctx.createLinearGradient(0, 0, w, h);
          bg.addColorStop(0, '#0B1324');
          bg.addColorStop(1, '#0F1B30');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);

          // Topographic elevation contour lines (Jura ridge upper-left)
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
          ctx.lineWidth = 1.2;
          for (let i = 0; i < 6; i++) {
            ctx.beginPath();
            ctx.ellipse(w * 0.08, h * 0.12, w * (0.14 + i * 0.07), h * (0.28 + i * 0.12), 0.35, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
          ctx.font = '700 10px ui-monospace, monospace';
          ctx.fillText('JURA MOUNTAINS', 24, 34);

          // Lake Geneva (Lac Léman) on right side
          ctx.fillStyle = 'rgba(14, 116, 144, 0.32)';
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(w * 0.8, 0);
          ctx.quadraticCurveTo(w * 0.72, h * 0.42, w * 0.79, h * 0.74);
          ctx.quadraticCurveTo(w * 0.85, h * 0.88, w, h * 0.82);
          ctx.lineTo(w, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
          ctx.fillText('LAC LÉMAN', w * 0.82, h * 0.44);

          // Geneva Airport Runway
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(w * 0.62, h * 0.68);
          ctx.lineTo(w * 0.74, h * 0.55);
          ctx.stroke();
          ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
          ctx.font = '600 9px ui-monospace, monospace';
          ctx.fillText('GVA AIRPORT', w * 0.61, h * 0.73);

          // French / Swiss Border dashed line
          ctx.save();
          ctx.setLineDash([6, 6]);
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(w * 0.14, h * 0.86);
          ctx.quadraticCurveTo(w * 0.48, h * 0.38, w * 0.79, h * 0.18);
          ctx.stroke();
          ctx.restore();
          ctx.fillStyle = 'rgba(251, 191, 36, 0.7)';
          ctx.fillText('FRANCE', w * 0.16, h * 0.22);
          ctx.fillText('SWITZERLAND', w * 0.56, h * 0.84);

          // LHC 26.66 km Self-Drawing Glowing Main Ring
          const lhcCx = w * 0.49;
          const lhcCy = h * 0.25;
          const lhcRx = w * 0.16;
          const lhcRy = h * 0.115;
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.18)';
          ctx.lineWidth = 12;
          ctx.beginPath();
          ctx.ellipse(lhcCx, lhcCy, lhcRx, lhcRy, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.ellipse(lhcCx, lhcCy, lhcRx, lhcRy, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * drawP);
          ctx.stroke();

          // SPS Ring + Injector Self-Drawing Route (LINAC4 -> PSB -> PS -> SPS -> LHC)
          const spsCx = w * 0.46;
          const spsCy = h * 0.48;
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(spsCx, spsCy, w * 0.055, h * 0.06, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, drawP * 1.4));
          ctx.stroke();

          const chain = STATIONS.slice(0, 5);
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          chain.forEach((st, idx) => {
            const x = st.rx * w;
            const y = st.ry * h;
            if (idx === 0) ctx.moveTo(x, y);
            else if (idx / (chain.length - 1) <= drawP) ctx.lineTo(x, y);
          });
          ctx.stroke();

          // Animated dual proton packets racing around LHC
          if (drawP > 0.85) {
            for (const dir of [1, -1]) {
              const a = dir * elapsed * 1.1;
              const bx = lhcCx + Math.cos(a) * lhcRx;
              const by = lhcCy + Math.sin(a) * lhcRy;
              ctx.fillStyle = dir === 1 ? '#FDE047' : '#FB7185';
              ctx.beginPath();
              ctx.arc(bx, by, 5, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Station Pin Nodes
          STATIONS.forEach((st) => {
            const sx = st.rx * w;
            const sy = st.ry * h;
            const active = selRef.current === st.id;
            if (active) {
              ctx.strokeStyle = st.color;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(sx, sy, 13 + Math.sin(elapsed * 4) * 2.5, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.fillStyle = st.color;
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sx, sy, active ? 7.5 : 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = active ? '#FFFFFF' : '#CBD5E1';
            ctx.font = active ? '700 10.5px ui-monospace, monospace' : '600 9.5px ui-monospace, monospace';
            const alignRight = st.id === 'alice';
            ctx.textAlign = alignRight ? 'right' : 'left';
            ctx.fillText(st.label, sx + (alignRight ? -10 : 10), sy + 3.5);
          });
          ctx.textAlign = 'left';

          // Map Scale & Header Tag
          ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
          ctx.fillRect(14, h - 42, 290, 28);
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
          ctx.strokeRect(14, h - 42, 290, 28);
          ctx.fillStyle = '#00E5FF';
          ctx.font = '700 10px ui-monospace, monospace';
          ctx.fillText('CHAIN: LINAC4 → PSB → PS → SPS → LHC', 24, h - 24);

          // Subterranean -100 m Depth Cross-Section Telemetry Inset (Bottom-Right)
          const dx = w - 236, dy = h - 78, dw = 222, dh = 64;
          ctx.fillStyle = 'rgba(5, 8, 15, 0.9)';
          ctx.fillRect(dx, dy, dw, dh);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
          ctx.strokeRect(dx, dy, dw, dh);
          ctx.fillStyle = '#94A3B8';
          ctx.font = '700 9px ui-monospace, monospace';
          ctx.fillText('STRATA PROFILE · DEPTH -100 m', dx + 8, dy + 14);
          // Surface line + Molasse bedrock + LHC tunnel tube
          ctx.strokeStyle = '#34D399';
          ctx.beginPath();
          ctx.moveTo(dx + 8, dy + 26);
          ctx.lineTo(dx + dw - 8, dy + 24);
          ctx.stroke();
          ctx.strokeStyle = '#00E5FF';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(dx + 14, dy + 50);
          ctx.lineTo(dx + dw - 14, dy + 47);
          ctx.stroke();
          ctx.lineWidth = 1.5;
          ctx.fillStyle = '#FFE600';
          [dx + 46, dx + 112, dx + 174].forEach((sx) => {
            ctx.beginPath();
            ctx.moveTo(sx, dy + 25);
            ctx.lineTo(sx, dy + 48);
            ctx.stroke();
            ctx.fillRect(sx - 3, dy + 45, 6, 6);
          });
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      stopVis();
    };
  }, [replaySeed, reduceMotion]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    let bestId: string | null = null;
    let bestDist = 0.08;
    for (const st of STATIONS) {
      const d = Math.hypot(rx - st.rx, ry - st.ry);
      if (d < bestDist) {
        bestDist = d;
        bestId = st.id;
      }
    }
    if (bestId) setSelectedId(bestId);
  };

  const active = STATIONS.find((s) => s.id === selectedId) ?? STATIONS[4];

  return (
    <div className="p-5 bg-canvas-surface border border-white/10 rounded-xl shadow-[0_12px_36px_rgba(0,0,0,0.4)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-cyan-400" />
            <h3 className="text-base font-display font-bold text-white">
              LHC Underground Route Map (Geneva · French–Swiss Border)
            </h3>
          </div>
          <p className="text-xs font-mono text-text-muted mt-0.5">
            Self-drawing /map-route explainer · 100 m underground across 26.66 km
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReplaySeed((s) => s + 1)}
          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-mono font-bold text-white flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Replay Route</span>
        </button>
      </div>

      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        title="Click any station marker on the map to inspect its energy and tunnel depth"
        className="w-full h-[360px] rounded-lg border border-white/10 block cursor-pointer"
      />

      <div className="flex flex-wrap gap-1.5">
        {STATIONS.map((st) => (
          <button
            key={st.id}
            type="button"
            aria-pressed={selectedId === st.id}
            aria-label={`Inspect ${st.label} (${st.energy})`}
            onClick={() => setSelectedId(st.id)}
            className={`px-2.5 py-1.5 rounded-md text-[11px] font-mono font-bold border cursor-pointer transition-colors ${
              selectedId === st.id
                ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                : 'bg-white/5 text-text-secondary border-white/10 hover:text-white'
            }`}
          >
            {st.label}
          </button>
        ))}
      </div>

      <div className="p-3.5 rounded-lg bg-slate-950/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="space-y-0.5">
          <div className="font-display font-bold text-white">
            {active.label} — <span className="text-cyan-300 font-mono">{active.energy}</span>
          </div>
          <p className="text-text-secondary font-sans">{active.role}</p>
        </div>
        <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 font-mono text-[11px] text-[#FDE047] shrink-0">
          {active.circumference}
        </span>
      </div>
    </div>
  );
};
