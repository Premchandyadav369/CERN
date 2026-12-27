'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Compass } from 'lucide-react';

const TOUR_STEPS = [
  {
    step: 1,
    title: 'Pure Physics Monorepo + Automated Verification',
    summary: 'Every calculation runs in @cern-x/sim-core with zero UI mocking, guarded by 77+ Vitest unit tests and strict TypeScript across 3 workspaces.',
    href: '/methodology',
    cta: 'Inspect Verification & Methodology',
  },
  {
    step: 2,
    title: '3D Detector Twins & Custom Architecture Designer',
    summary: 'Interactive Three.js ATLAS & CMS twins linked directly to CERN Open Data slices plus a real X₀ / λ_I layered detector builder.',
    href: '/detectors',
    cta: 'Open 3D Detectors & Builder',
  },
  {
    step: 3,
    title: 'Open Data Cut-Flow Optimizer & Live TriggerMind ML',
    summary: 'Tune real pT, |η|, and isolation cuts to maximize Asimov Z₀ significance against BDT benchmarks and export runnable .py / .ipynb scripts.',
    href: '/open-data',
    cta: 'Launch Open Data Cut-Flow Lab',
  },
  {
    step: 4,
    title: 'Frontiers, Spin-Offs & Unsolved Science Hub',
    summary: '42 simulation modules including CERN Partners (BL4S, SESAME, LUXE, DUNE, WLCG), 12 Unsolved Science Mysteries (/frontiers), and Medical/Cryo-Quantum tech.',
    href: '/frontiers',
    cta: 'Explore 12 Unsolved Frontiers',
  },
];

export function RecruiterGuidedTour() {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const current = TOUR_STEPS[activeIdx];

  return (
    <section className="p-5 bg-canvas-sub border-3 border-black shadow-[6px_6px_0px_#00E5FF] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-3">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-cern-cyan" />
          <h2 className="text-base font-display font-black text-white uppercase">
            3-Minute Guided Recruiter &amp; Technical Reviewer Tour
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          {TOUR_STEPS.map((st, idx) => (
            <button
              key={st.step}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`px-2.5 py-1 font-mono text-xs font-black border-2 border-black cursor-pointer ${
                activeIdx === idx ? 'bg-cern-cyan text-black' : 'bg-canvas-surface text-text-secondary hover:text-white'
              }`}
            >
              0{st.step}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-canvas-surface border-2 border-black p-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>HIGHLIGHT 0{current.step} OF 04</span>
          </div>
          <h3 className="text-lg font-display font-bold text-white">{current.title}</h3>
          <p className="text-xs font-sans text-text-secondary leading-relaxed">{current.summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href={current.href}
            className="px-4 py-2 bg-[#FFE600] hover:bg-amber-300 text-black font-mono text-xs font-black border-2 border-black shadow-[3px_3px_0px_#000] flex items-center gap-1.5"
          >
            <span>{current.cta}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setActiveIdx((prev) => (prev + 1) % TOUR_STEPS.length)}
            className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white font-mono text-xs font-bold border-2 border-black cursor-pointer"
          >
            Next Stop →
          </button>
        </div>
      </div>
    </section>
  );
}
