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
  const [showCertPreview, setShowCertPreview] = useState(false);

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

  const downloadCertificatePng = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 1800;
    canvas.height = 1040;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, 1800, 1040);

    ctx.strokeStyle = 'rgba(0, 229, 255, 0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 1800; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1040);
      ctx.stroke();
    }
    for (let y = 0; y <= 1040; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1800, y);
      ctx.stroke();
    }

    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 8;
    ctx.strokeRect(40, 40, 1720, 960);

    ctx.setLineDash([14, 10]);
    ctx.strokeStyle = '#FFE600';
    ctx.lineWidth = 3;
    ctx.strokeRect(66, 66, 1668, 908);
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#00E5FF';
    ctx.font = 'bold 30px monospace';
    ctx.fillText('PARTON · INTERACTIVE PHYSICS & CERN / NASA DIGITAL TWIN', 900, 175);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 70px sans-serif';
    ctx.fillText('CERTIFICATE OF SCIENTIFIC MASTERY', 900, 285);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '32px sans-serif';
    ctx.fillText('Awarded for Verified Interactive Simulation Mastery to', 900, 385);

    ctx.fillStyle = '#FFE600';
    ctx.font = 'bold 68px sans-serif';
    ctx.fillText((learnerName || 'Future CERN & NASA Engineer').slice(0, 42), 900, 485);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(
      `Milestones & Challenges Verified: ${totalChecked}  ·  Track Pathways: 4  ·  Kernel: @cern-x/sim-core`,
      900,
      590
    );

    TRACKS.forEach((tr, idx) => {
      const boxW = 370;
      const startX = 115 + idx * 405;
      const doneInTrack = tr.steps.filter((s) => checkedSteps[`${tr.id}:${s.label}`]).length;
      ctx.fillStyle = '#0D1628';
      ctx.fillRect(startX, 650, boxW, 130);
      ctx.strokeStyle = doneInTrack === tr.steps.length ? '#34D399' : '#1E293B';
      ctx.lineWidth = 3;
      ctx.strokeRect(startX, 650, boxW, 130);

      ctx.fillStyle = '#FFE600';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(tr.badge, startX + boxW / 2, 690);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(tr.name.slice(0, 28), startX + boxW / 2, 725);
      ctx.fillStyle = doneInTrack === tr.steps.length ? '#34D399' : '#94A3B8';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(`${doneInTrack}/${tr.steps.length} Complete`, startX + boxW / 2, 760);
    });

    const dateStr = new Date().toISOString().slice(0, 10);
    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(`ISSUED ${dateStr}  ·  VERIFIED DETERMINISTIC PHYSICS SUITE`, 900, 890);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `parton-mastery-certificate-${dateStr}.png`;
    a.click();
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
            onClick={() => setShowCertPreview((v) => !v)}
            className="px-3 py-1.5 bg-canvas-surface hover:bg-canvas-raised text-cern-cyan font-mono text-xs font-bold border-2 border-black shadow-[2px_2px_0px_#000] cursor-pointer"
          >
            {showCertPreview ? 'Hide Preview' : 'Preview'}
          </button>
          <button
            type="button"
            onClick={downloadCertificatePng}
            className="px-3 py-1.5 bg-[#FFE600] hover:bg-yellow-300 text-black font-mono text-xs font-black border-2 border-black shadow-[2px_2px_0px_#000] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG Certificate</span>
          </button>
          <button
            type="button"
            onClick={downloadCertificateSvg}
            className="px-3 py-1.5 bg-emerald-400 hover:bg-emerald-300 text-black font-mono text-xs font-black border-2 border-black shadow-[2px_2px_0px_#000] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>SVG ({totalChecked} pts)</span>
          </button>
        </div>
      </div>

      {showCertPreview && (
        <div className="p-5 bg-[#050814] border-2 border-cern-cyan shadow-[4px_4px_0px_#000] text-center space-y-2">
          <div className="text-[11px] font-mono font-bold text-cern-cyan tracking-widest">
            PARTON · INTERACTIVE PHYSICS &amp; CERN / NASA DIGITAL TWIN
          </div>
          <div className="text-xl md:text-2xl font-display font-black text-white">
            CERTIFICATE OF SCIENTIFIC MASTERY
          </div>
          <div className="text-xs font-sans text-text-muted">Awarded to</div>
          <div className="text-2xl font-display font-black text-[#FFE600]">
            {learnerName || 'Future CERN & NASA Engineer'}
          </div>
          <div className="text-xs font-mono text-emerald-400">
            {totalChecked} Milestones &amp; Challenges Verified · Ready for HiDPI PNG or Vector SVG Export
          </div>
        </div>
      )}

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
                const downloadCertificatePng = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 1800;
    canvas.height = 1040;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, 1800, 1040);

    ctx.strokeStyle = 'rgba(0, 229, 255, 0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 1800; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1040);
      ctx.stroke();
    }
    for (let y = 0; y <= 1040; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1800, y);
      ctx.stroke();
    }

    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 8;
    ctx.strokeRect(40, 40, 1720, 960);

    ctx.setLineDash([14, 10]);
    ctx.strokeStyle = '#FFE600';
    ctx.lineWidth = 3;
    ctx.strokeRect(66, 66, 1668, 908);
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#00E5FF';
    ctx.font = 'bold 30px monospace';
    ctx.fillText('PARTON · INTERACTIVE PHYSICS & CERN / NASA DIGITAL TWIN', 900, 175);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 70px sans-serif';
    ctx.fillText('CERTIFICATE OF SCIENTIFIC MASTERY', 900, 285);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '32px sans-serif';
    ctx.fillText('Awarded for Verified Interactive Simulation Mastery to', 900, 385);

    ctx.fillStyle = '#FFE600';
    ctx.font = 'bold 68px sans-serif';
    ctx.fillText((learnerName || 'Future CERN & NASA Engineer').slice(0, 42), 900, 485);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(
      `Milestones & Challenges Verified: ${totalChecked}  ·  Track Pathways: 4  ·  Kernel: @cern-x/sim-core`,
      900,
      590
    );

    TRACKS.forEach((tr, idx) => {
      const boxW = 370;
      const startX = 115 + idx * 405;
      const doneInTrack = tr.steps.filter((s) => checkedSteps[`${tr.id}:${s.label}`]).length;
      ctx.fillStyle = '#0D1628';
      ctx.fillRect(startX, 650, boxW, 130);
      ctx.strokeStyle = doneInTrack === tr.steps.length ? '#34D399' : '#1E293B';
      ctx.lineWidth = 3;
      ctx.strokeRect(startX, 650, boxW, 130);

      ctx.fillStyle = '#FFE600';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(tr.badge, startX + boxW / 2, 690);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(tr.name.slice(0, 28), startX + boxW / 2, 725);
      ctx.fillStyle = doneInTrack === tr.steps.length ? '#34D399' : '#94A3B8';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(`${doneInTrack}/${tr.steps.length} Complete`, startX + boxW / 2, 760);
    });

    const dateStr = new Date().toISOString().slice(0, 10);
    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(`ISSUED ${dateStr}  ·  VERIFIED DETERMINISTIC PHYSICS SUITE`, 900, 890);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `parton-mastery-certificate-${dateStr}.png`;
    a.click();
  };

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
