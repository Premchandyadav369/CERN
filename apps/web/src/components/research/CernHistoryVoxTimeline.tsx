'use client';

import React, { useState } from 'react';
import { Highlighter, History } from 'lucide-react';

interface VoxMilestone {
  year: string;
  title: string;
  tag: string;
  highlight: string;
  detail: string;
  whatIf: string;
  tilt: string;
}

const MILESTONES: VoxMilestone[] = [
  {
    year: '1954',
    title: '12 European Nations Found CERN',
    tag: 'ORIGIN',
    highlight: 'Science for peace',
    detail: 'Signed in Paris to unite post-war Europe around pure fundamental physics, strictly excluding military research.',
    whatIf: 'Without shared European funding, no single country could afford a 27 km collider alone.',
    tilt: '-rotate-1',
  },
  {
    year: '1973',
    title: 'Gargamelle Finds Neutral Currents',
    tag: 'WEAK FORCE',
    highlight: 'First proof of electroweak theory',
    detail: 'A giant bubble chamber spotted muon-neutrinos bouncing off electrons without changing charge—revealing the Z⁰ mechanism.',
    whatIf: 'Without Z⁰ neutral currents, electroweak unification would have failed experimentally.',
    tilt: 'rotate-1',
  },
  {
    year: '1983',
    title: 'W± & Z⁰ Bosons Discovered (UA1/UA2)',
    tag: 'NOBEL 1984',
    highlight: 'SPS proton–antiproton collider',
    detail: 'Carlo Rubbia & Simon van der Meer converted SPS into a p–p̄ collider and caught the massive force carriers live.',
    whatIf: 'Proved stochastic beam cooling works—the exact tech behind CERN’s antimatter traps today.',
    tilt: '-rotate-1',
  },
  {
    year: '1989',
    title: 'Tim Berners-Lee Invents the Web',
    tag: 'GLOBAL GIFT',
    highlight: 'Released royalty-free (1993)',
    detail: 'Built inside CERN Building 31 so thousands of physicists across continents could share documents seamlessly.',
    whatIf: 'Without the open Web, modern browsers, open data portals, and this very platform wouldn’t exist!',
    tilt: 'rotate-1',
  },
  {
    year: '2012',
    title: 'Higgs Boson Discovered (5σ)',
    tag: 'NOBEL 2013',
    highlight: '125.1 GeV mass peak',
    detail: 'Both ATLAS & CMS independently observed a brand-new scalar boson in H→γγ and H→ZZ*→4ℓ channels.',
    whatIf: 'Without the Higgs mechanism, W/Z bosons and electrons would have zero rest mass!',
    tilt: '-rotate-1',
  },
  {
    year: '2026+',
    title: 'Run 3 Finale → LS3 → HL-LHC & FCC',
    tag: 'TODAY',
    highlight: '5× luminosity & 91 km FCC study',
    detail: 'Long Shutdown 3 installs 11–12 T Nb₃Sn magnets and crab cavities for Run 4, while the 2026 Strategy evaluates FCC-ee.',
    whatIf: 'At 3,000 fb⁻¹, physicists can measure Higgs self-coupling and probe dark-matter candidates 10× deeper.',
    tilt: 'rotate-1',
  },
];

export const CernHistoryVoxTimeline: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState<number>(4); // 2012 Higgs default
  const active = MILESTONES[activeIdx];

  return (
    <section
      className="relative p-6 rounded-xl border-2 border-stone-900 overflow-hidden shadow-[6px_6px_0px_#000]"
      style={{
        backgroundColor: '#F6F1E6',
        backgroundImage:
          'radial-gradient(rgba(28, 25, 23, 0.08) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      }}
    >
      {/* Decorative Red Yarn SVG connecting archival cards */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-70 hidden md:block"
        viewBox="0 0 1000 320"
        preserveAspectRatio="none"
      >
        <path
          d="M 90 120 Q 220 70 330 140 T 580 120 T 890 135"
          fill="none"
          stroke="#DC2626"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      </svg>

      <div className="relative z-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-stone-900 text-[#FDE047] font-mono font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" /> VOX EDITORIAL ARCHIVE
            </span>
            <h2 className="text-xl font-display font-black text-stone-900">
              72 Years of CERN History — Pinned Collage Timeline
            </h2>
          </div>
          <span className="text-xs font-mono font-bold text-stone-600 flex items-center gap-1">
            <Highlighter className="w-3.5 h-3.5 text-amber-600" /> Click any pinned note
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {MILESTONES.map((m, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={m.year}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`relative p-3 text-left bg-white border-2 border-stone-900 shadow-[3px_3px_0px_#1c1917] cursor-pointer transition-transform duration-150 ease-out hover:-translate-y-1 ${
                  isActive ? 'ring-2 ring-red-600 -translate-y-1' : m.tilt
                }`}
              >
                {/* Red Push-Pin */}
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-red-600 border-2 border-stone-900 shadow-sm" />
                <div className="text-[10px] font-mono font-black text-red-700 mt-1">{m.year} · {m.tag}</div>
                <div className="text-xs font-display font-extrabold text-stone-900 leading-snug mt-1">
                  {m.title}
                </div>
                <span className="inline-block mt-2 px-1.5 py-0.5 bg-[#FEF08A] text-stone-900 text-[10px] font-mono font-bold">
                  {m.highlight}
                </span>
              </button>
            );
          })}
        </div>

        {/* Highlighted Archival Detail Strip */}
        <div className="p-4 bg-white border-2 border-stone-900 shadow-[4px_4px_0px_#1c1917] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs font-black text-red-700">
              <span>{active.year}</span>
              <span>—</span>
              <span className="px-1.5 py-0.5 bg-[#FEF08A] text-stone-900">{active.title}</span>
            </div>
            <p className="text-xs sm:text-sm font-sans text-stone-800 leading-relaxed max-w-2xl">
              {active.detail}
            </p>
          </div>
          <div className="p-3 bg-amber-50 border-l-4 border-red-600 text-xs font-sans text-stone-900 max-w-sm shrink-0">
            <strong className="font-mono uppercase text-[10px] text-red-700 block mb-0.5">What if?</strong>
            {active.whatIf}
          </div>
        </div>
      </div>
    </section>
  );
};
