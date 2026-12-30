'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Download, GraduationCap, Rocket } from 'lucide-react';
import { useGlobalStore } from '@/lib/store';

const TRACKS_KEY = 'parton_mastery_steps_v1';

const TRACKS = [
  {
    id: 'bl4s',
    name: 'Track 1 · BL4S & High School Explorer',
    badge: '101 FOUNDATION',
    href: '/simulations?module=cern-partners&sub=bl4s',
    steps: [
      { label: 'Formulas & E=mc² Playground', href: '/learn?tab=formulas' },
      { label: 'BL4S T9 Beamline Rigidity', href: '/simulations?module=cern-partners&sub=bl4s' },
      { label: 'Cloud Chamber Tracks', href: '/simulations?module=cloud-chamber' },
    ],
  },
  {
    id: 'summer',
    name: 'Track 2 · CERN Summer Student',
    badge: 'BSc / MSc',
    href: '/open-data',
    steps: [
      { label: 'Cut-Flow S/√B Optimizer', href: '/open-data' },
      { label: 'ATLAS & CMS 3D Detector Twin', href: '/detectors' },
      { label: 'LHC Shift Fault-Recovery', href: '/simulations?module=lhc-fill' },
    ],
  },
  {
    id: 'nasa-aero',
    name: 'Track 3 · NASA Spaceflight & Propulsion',
    badge: 'AEROSPACE',
    href: '/nasa',
    steps: [
      { label: '9-Feed Live NASA Defense & CME Lab', href: '/nasa' },
      { label: 'Solar System Orrery & Hohmann', href: '/simulations?module=solar-system' },
      { label: 'Starship Catch & xEMU Survival', href: '/simulations?module=rocket-aero&sub=landing' },
    ],
  },
  {
    id: 'fellow',
    name: 'Track 4 · Accelerator & BSM Frontier',
    badge: 'PhD / FRONTIER',
    href: '/frontiers',
    steps: [
      { label: '12 Unsolved Science Mysteries', href: '/frontiers' },
      { label: 'Applied FLASH / Cryo-Quantum', href: '/simulations?module=applied-frontier' },
      { label: '12-Challenge Physics Arena', href: '/challenges' },
    ],
  },
];

export function MasteryTracksBanner() {
  const completedChallenges = useGlobalStore((s) => s.completedChallenges);
  const [learnerName, setLearnerName] = useState<string>('Future CERN & NASA Engineer');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(TRACKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, boolean>;
        if (parsed && typeof parsed === 'object') setCheckedSteps(parsed);
      }
    } catch {}
  }, []);

  const toggleStep = (key: string) => {
    setCheckedSteps((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(TRACKS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const totalChecked = useMemo(
    () => Object.values(checkedSteps).filter(Boolean).length + completedChallenges.length,
    [checkedSteps, completedChallenges.length]
  );

  const downloadCertificateSvg = () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="520" viewBox="0 0 900 520">
  <rect width="900" height="520" fill="#050814" />
  <rect x="20" y="20" width="860" height="480" fill="none" stroke="#00E5FF" stroke-width="4" />
  <rect x="34" y="34" width="832" height="452" fill="none" stroke="#FFE600" stroke-width="1.5" stroke-dasharray="8 6" />
  <text x="450" y="95" text-anchor="middle" fill="#00E5FF" font-family="monospace" font-size="18" font-weight="bold">PARTON INTERACTIVE PHYSICS &amp; CERN DIGITAL TWIN</text>
  <text x="450" y="150" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="38" font-weight="bold">CERTIFICATE OF SCIENTIFIC MASTERY</text>
  <text x="450" y="220" text-anchor="middle" fill="#94A3B8" font-family="sans-serif" font-size="18">Awarded to</text>
  <text x="450" y="272" text-anchor="middle" fill="#FFE600" font-family="sans-serif" font-size="34" font-weight="bold">${learnerName.replace(/[<>&"]/g, '')}</text>
  <text x="450" y="338" text-anchor="middle" fill="#E2E8F0" font-family="monospace" font-size="15">Milestones &amp; Challenges Completed: ${totalChecked} · Verified Analytical Kernel Runs</text>
  <text x="450" y="425" text-anchor="middle" fill="#34D399" font-family="monospace" font-size="14">Issued ${new Date().toISOString().slice(0, 10)} · @cern-x/sim-core</text>
</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `parton-mastery-certificate-${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="p-5 bg-canvas-sub border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-black pb-3">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-[#FFE600]" />
          <div>
            <h2 className="text-base font-display font-black text-white">Structured CERN &amp; Science Learning Tracks</h2>
            <p className="text-[11px] font-mono text-text-muted">Check off milestones as you master each track and export your completion certificate</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={learnerName}
            onChange={(e) => setLearnerName(e.target.value)}
            aria-label="Certificate Recipient Name"
            className="px-2.5 py-1.5 bg-canvas-surface border-2 border-black text-xs font-mono text-white w-48"
          />
          <button
            type="button"
            onClick={downloadCertificateSvg}
            className="px-3 py-1.5 bg-emerald-400 hover:bg-emerald-300 text-black font-mono text-xs font-black border-2 border-black shadow-[2px_2px_0px_#000] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Certificate ({totalChecked} pts)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
        {TRACKS.map((tr) => (
          <div key={tr.id} className="p-3.5 bg-canvas-surface border-2 border-black space-y-2.5">
            <div className="flex items-center justify-between gap-1">
              <span className="px-1.5 py-0.5 bg-[#FFE600] text-black text-[10px] font-black">{tr.badge}</span>
              {tr.id === 'nasa-aero' ? <Rocket className="w-4 h-4 text-amber-300" /> : <Award className="w-4 h-4 text-cern-cyan" />}
            </div>
            <div className="font-display font-bold text-sm text-white">{tr.name}</div>
            <div className="space-y-1.5">
              {tr.steps.map((st) => {
                const key = `${tr.id}:${st.label}`;
                const done = Boolean(checkedSteps[key]);
                return (
                  <div key={key} className="flex items-center justify-between gap-2 text-[11px] bg-canvas-sub px-2 py-1.5 border border-white/10">
                    <button
                      type="button"
                      aria-pressed={done}
                      onClick={() => toggleStep(key)}
                      className="flex items-center gap-1.5 text-left cursor-pointer"
                    >
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${done ? 'text-emerald-400' : 'text-text-muted'}`} />
                      <span className={done ? 'line-through text-emerald-300' : 'text-text-secondary'}>{st.label}</span>
                    </button>
                    <Link href={st.href} className="text-cern-cyan hover:underline shrink-0">Go →</Link>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
