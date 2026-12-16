'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useGlobalStore } from '@/lib/store';
import { playTemPadClick } from '@/lib/sonifier';
import { PartonAiCopilot } from '@/components/ai/PartonAiCopilot';
import { Clock, X, ArrowRight, Sparkles } from 'lucide-react';

function MissMinutesInner() {
  const [aiOpen, setAiOpen] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const mod = searchParams.get('module');

  const tvaMode = useGlobalStore((s) => s.tvaMode);
  const toggleTvaMode = useGlobalStore((s) => s.toggleTvaMode);
  const hydrateTvaMode = useGlobalStore((s) => s.hydrateTvaMode);
  const open = useGlobalStore((s) => s.companionOpen);
  const setOpen = useGlobalStore((s) => s.setCompanionOpen);

  useEffect(() => {
    hydrateTvaMode();
  }, [hydrateTvaMode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  const tip = (() => {
    if (pathname.startsWith('/simulations')) {
      if (mod === 'rocket-aero') {
        return {
          badge: 'ROCKETS & PROPELLANT ORCHESTRATOR',
          text: 'Switch between Rocket Launch & Payload Staging, Static-Fire O/F Propellant Mixtures, Jets (Turbofan → Scramjet), and Mach Wind Tunnel Shocks!',
          nextHref: '/learn?tab=formulas&formula=rocket',
          nextLabel: 'Rocket Formulas & Sim',
        };
      }
      if (mod === 'universe-laws') {
        return {
          badge: 'DEEP SPACE & RELATIVITY ORCHESTRATOR',
          text: 'Explore Doppler Black Holes, Andromeda Wormholes, Kerr Spin Frame-Dragging, Lagrange L1–L5 Orbits, and LIGO ripples backed by live GR solvers!',
          nextHref: '/learn?tab=glossary&term=kerr-frame-dragging',
          nextLabel: 'Open Relativity Glossary',
        };
      }
      if (mod === 'chemistry-lab') {
        return {
          badge: 'CHEMISTRY & MOLECULES ORCHESTRATOR',
          text: 'Drop NaOH into acid beakers, lower Ea barriers with catalysts, spin 3D VSEPR orbitals, squeeze Van der Waals pistons, or swap Galvanic battery metals!',
          nextHref: '/simulations?module=planetary-survival&sub=isru-chemistry',
          nextLabel: 'Open Off-World ISRU Chemistry',
        };
      }
      if (mod === 'planetary-survival') {
        return {
          badge: 'SURVIVAL & ISRU ORCHESTRATOR',
          text: 'Compare bare-skin vs xEMU suit hours across 10 worlds (Armstrong boiling at 6.25 kPa, Venus 92 bar, Titan cryo), then produce H₂O, O₂, H₂ & CH₄ in the ISRU factory!',
          nextHref: '/simulations?module=planetary-survival&sub=isru-chemistry',
          nextLabel: 'Open ISRU Chemistry Tab',
        };
      }
      if (mod === 'physics-playground') {
        return {
          badge: 'INTERACTIVE PLAYGROUND ORCHESTRATOR',
          text: 'Click & drag directly on every canvas: launch N-Body slingshot probes, paint +q/-q electric charges, drop wave ripples, or lock Cyclotron & Betatron resonance!',
          nextHref: '/simulations?module=mission-exam',
          nextLabel: 'Take 150s Certification Exam',
        };
      }
      if (mod === 'cern-frontiers' || mod === 'event-player') {
        return {
          badge: 'CERN FRONTIERS & RUN 3 ORCHESTRATOR',
          text: 'Inspect FASER/SHiP neutrinos, NA62 picosecond kaon vetoes, 362 MJ dump spirals, Muon g-2 magic gamma=29.3, or stream Run 3/HL-LHC events live!',
          nextHref: '/simulations?module=quantum-nuclear&sub=fission-fusion',
          nextLabel: 'Quantum & ITER Fusion Lab',
        };
      }
      if (mod === 'quantum-nuclear') {
        return {
          badge: 'QUANTUM & FUSION ORCHESTRATOR',
          text: 'Test V^2+D^2 quantum eraser complementarity, click Bloch gates (H/X/Z/T), or push ITER plasma temperature past Q >= 10 ignition!',
          nextHref: '/simulations?module=space-missions&sub=porkchop',
          nextLabel: 'Space Missions & JWST',
        };
      }
      if (mod === 'space-missions' || mod === 'waves-earth') {
        return {
          badge: 'MISSIONS, CHAOS & CFD ORCHESTRATOR',
          text: 'Hunt green Mars Porkchop windows, cool JWST mirrors across 5 Kapton layers, flip Lorenz butterflies, or scan Earth seismic S-wave core shadows!',
          nextHref: '/challenges',
          nextLabel: '12 Missions & Timed Exam',
        };
      }
      if (mod === 'tva-timeline') {
        return {
          badge: 'TEMPORAL LOOM GUIDE',
          text: 'Pull the Top Quark slider right to watch λ(μ) dip toward the Red Line—then hit Detonate Time-Charge or switch to the 3D Temporal Loom!',
          nextHref: '/simulations?module=tva-intake',
          nextLabel: 'Try TVA Intake Desk',
        };
      }
      if (mod === 'tva-intake') {
        return {
          badge: 'MINUTEMAN DISPATCH',
          text: 'LHC sprays 40 million events a second! Stamp KEEP on crisp 125 GeV Higgs or Z⁰ pairs, and PRUNE noisy QCD jets before buffer overflow!',
          nextHref: '/simulations?module=arc-magnet',
          nextLabel: 'Try Arc Magnet HUD',
        };
      }
      if (mod === 'arc-magnet') {
        return {
          badge: 'O.B. CRYO CHECK',
          text: 'Switching from NbTi to Nb₃Sn doubles superconducting field tolerance past 12 Tesla—keep Helium below 2.17 K superfluid or magnets quench!',
          nextHref: '/simulations?module=quantum-zoom',
          nextLabel: 'Dive into Quantum Zoom',
        };
      }
      return {
        badge: 'SIMULATION ORCHESTRATOR',
        text: 'Step seamlessly from Collider Beams -> Detectors -> AI Triggers -> Rocket Static Fire -> Starship Re-Landing -> Solar System -> Deep Space, or press Next Lab below each simulator!',
        nextHref: '/learn?tab=formulas',
        nextLabel: 'Open 16 Animated Formulas',
      };
    }
    if (pathname.startsWith('/accelerators')) {
      return {
        badge: 'ACCELERATOR ORCHESTRATOR',
        text: 'Trace protons from H⁻ bottle -> Linac4 -> PSB -> PS -> SPS -> LHC, inspect inside-proton Bjorken-x gluons, then jump to the live 3D LHC & Cryo twins!',
        nextHref: '/engineering',
        nextLabel: 'Next: 1.9K Cryo & RF Twin',
      };
    }
    if (pathname.startsWith('/engineering')) {
      return {
        badge: 'CRYO & RF ORCHESTRATOR',
        text: 'Inspect 1.9 K superfluid vortices, UHV pipe lifetimes, and RF phase capture—then run the HL-LHC Crab Cavity & 2030 programme status!',
        nextHref: '/simulations?module=crab',
        nextLabel: 'Next: HL-LHC Crab Cavities',
      };
    }
    if (pathname.startsWith('/open-data') || pathname.startsWith('/detectors')) {
      return {
        badge: 'EVENT RECONSTRUCTION ORCHESTRATOR',
        text: 'Filter real 13 TeV ATLAS & CMS events in Open Data, inspect 3D subdetector layers, and test your signal excess in the 5-Sigma Discovery Lab!',
        nextHref: '/simulations?module=discovery',
        nextLabel: 'Next: 5σ Discovery Lab',
      };
    }
    if (pathname.startsWith('/ai-lab')) {
      return {
        badge: 'AI & WLCG ORCHESTRATOR',
        text: 'After TriggerMind scores 40 MHz events in microseconds, follow survivor events onto the global Tier-0/1/2 WLCG Computing Grid!',
        nextHref: '/computing',
        nextLabel: 'Next: WLCG Computing Grid',
      };
    }
    if (pathname.startsWith('/learn')) {
      return {
        badge: 'LEARNING & FORMULA ORCHESTRATOR',
        text: 'Play with 16 animated Formula Sims, browse 47 end-to-end Glossary dossiers (click any card or paper badge!), create Z=119 nuclei, or jump to 2026+ CERN Research!',
        nextHref: '/research',
        nextLabel: 'Next: 2026+ CERN Research',
      };
    }
    if (pathname.startsWith('/research')) {
      return {
        badge: '2026+ PROGRAMME ORCHESTRATOR',
        text: 'Verify every equation & PDG tolerance behind Run 3 Finale (~550 fb⁻¹), HL-LHC Nb₃Sn, and FCC-ee live inside our 10/10 Benchmark Dossier!',
        nextHref: '/portfolio',
        nextLabel: 'Next: 10/10 Tech Dossier',
      };
    }
    return {
      badge: 'PARTON PLATFORM ORCHESTRATOR',
      text: 'Navigate end-to-end across CERN Colliders, Solar System Orrery, Starship Re-Landing, 16 Animated Formulas, 47 Glossary Terms, Rockets, Re-entry & 2026 Research—or press ? for shortcuts.',
      nextHref: '/simulations?module=lhc',
      nextLabel: 'Start Collider Sim',
    };
  })();

  // Anchored on-demand top-right disclosure (never occludes bottom-right sliders or cards when closed)
  if (!open) return null;

  return (
      <aside
      role="dialog"
      aria-label="O.B. and TVA Interactive Guide"
      className="fixed top-16 right-4 z-50 w-80 sm:w-[28rem] max-h-[85vh] overflow-y-auto bg-[#1A1006] border-3 border-black shadow-[6px_6px_0px_#000] p-4 space-y-3 font-mono cern-tva-scanlines"
    >
      <div className="flex items-center justify-between border-b border-[#4A2E10] pb-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#FFB000] border-2 border-black flex items-center justify-center">
            <Clock className="w-4 h-4 text-black" />
          </div>
          <div>
            <div className="text-[10px] font-black text-[#FFB000] uppercase tracking-wider">
              {tip.badge}
            </div>
            <div className="text-xs font-bold text-[#FFE082]">
              Miss Minutes // O.B. Helper
            </div>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close TVA guide assistant"
          onClick={() => setOpen(false)}
          className="p-1 bg-[#23160A] border border-black text-[#FFE082] hover:bg-black cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <p className="text-xs text-[#FFF4DC] leading-relaxed">{tip.text}</p>

      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
        <Link
          href="/learn?tab=formulas"
          onClick={() => setOpen(false)}
          className="px-2 py-1 bg-[#23160A] hover:bg-black border border-[#4A2E10] text-cern-cyan truncate"
        >
          16 Animated Formulas →
        </Link>
        <Link
          href="/learn?tab=glossary"
          onClick={() => setOpen(false)}
          className="px-2 py-1 bg-[#23160A] hover:bg-black border border-[#4A2E10] text-emerald-400 truncate"
        >
          Full 47-Term Glossary →
        </Link>
        <Link
          href="/simulations?module=rocket-aero&sub=landing"
          onClick={() => setOpen(false)}
          className="px-2 py-1 bg-[#23160A] hover:bg-black border border-[#4A2E10] text-amber-300 truncate"
        >
          Starship Re-Landing →
        </Link>
        <Link
          href="/simulations?module=universe-laws&sub=wormhole"
          onClick={() => setOpen(false)}
          className="px-2 py-1 bg-[#23160A] hover:bg-black border border-[#4A2E10] text-purple-300 truncate"
        >
          Wormholes &amp; Kerr BH →
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => {
            playTemPadClick();
            toggleTvaMode();
          }}
          className={`px-2.5 py-1.5 border-2 border-black text-[11px] font-black cursor-pointer ${
            tvaMode
              ? 'bg-emerald-400 text-black'
              : 'bg-[#FFB000] text-black hover:bg-[#FFC947]'
          }`}
        >
          {tvaMode ? 'TVA THEME: ON' : 'ENABLE TVA THEME'}
        </button>

        <Link
          href={tip.nextHref}
          onClick={() => {
            playTemPadClick();
            setOpen(false);
          }}
          className="px-2.5 py-1.5 bg-[#23160A] hover:bg-[#33200E] border-2 border-[#FFB000] text-[11px] font-bold text-[#FFE082] flex items-center gap-1"
        >
          <span>{tip.nextLabel}</span>
          <ArrowRight className="w-3 h-3" />
        </Link>

        <button
          type="button"
          onClick={() => {
            playTemPadClick();
            setAiOpen((v) => !v);
          }}
          className="px-2.5 py-1.5 bg-cern-cyan hover:bg-sky-300 text-black border-2 border-black text-[11px] font-black flex items-center gap-1 cursor-pointer"
        >
          <Sparkles className="w-3 h-3" />
          <span>{aiOpen ? 'Hide Groq AI' : 'Ask Groq AI'}</span>
        </button>
      </div>

      {aiOpen && (
        <div className="pt-2 border-t border-[#4A2E10]">
          <PartonAiCopilot compact contextOverride={`Route: ${pathname}${mod ? ` · Module: ${mod}` : ''}`} />
        </div>
      )}
    </aside>
  );
}

export const MissMinutesCompanion: React.FC = () => (
  <Suspense fallback={null}>
    <MissMinutesInner />
  </Suspense>
);
