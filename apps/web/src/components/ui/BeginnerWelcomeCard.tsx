'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useGlobalStore } from '@/lib/store';
import { Compass, Play, ShieldAlert, X, ArrowRight, BookOpen } from 'lucide-react';

interface BeginnerWelcomeCardProps {
  compact?: boolean;
  onSelectSimModule?: (moduleId: string) => void;
}

const STORAGE_KEY = 'parton-welcome-dismissed-v1';

export const BeginnerWelcomeCard: React.FC<BeginnerWelcomeCardProps> = ({
  compact = false,
  onSelectSimModule,
}) => {
  const userLevel = useGlobalStore((s) => s.userLevel);
  const setUserLevel = useGlobalStore((s) => s.setUserLevel);
  const [dismissed, setDismissed] = useState<boolean>(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      setDismissed(saved === 'true');
    } catch {
      setDismissed(false);
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  };

  if (dismissed || userLevel !== 'BEGINNER') {
    return null;
  }

  return (
    <section
      aria-label="Beginner orientation guide"
      className="bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-amber-300 text-black font-mono font-semibold text-[11px] border border-black">
            <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>New to particle physics? Start here</span>
          </div>
          <h2 className="text-base sm:text-lg font-display font-semibold text-white">
            What is CERN &amp; PARTON in plain English?
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary font-sans leading-relaxed max-w-3xl">
            Imagine a giant 27 km underground railway loop on the French–Swiss border—like a Vande Bharat or
            Eurostar track shrunk down for atoms. Scientists use freezing magnets to speed up tiny pieces of
            atoms (protons) to 99.999999% the speed of light, smash them together, and take 3D photos of what
            flies out—no prior physics background needed!
          </p>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="p-1.5 bg-canvas-raised hover:bg-black text-text-muted hover:text-white border border-black cursor-pointer transition-colors duration-150 shrink-0"
          aria-label="Dismiss beginner guide"
          title="Hide this guide"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link
            href="/simulations?module=lhc"
            className="p-3 bg-canvas-sub hover:bg-canvas-raised border-2 border-black flex items-center justify-between gap-2 group transition-colors duration-150"
          >
            <div className="space-y-0.5">
              <div className="text-xs font-mono font-semibold text-cern-cyan flex items-center gap-1.5">
                <Play className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>1. Speed up a proton</span>
              </div>
              <p className="text-[11px] text-text-secondary font-sans">
                Slide the magnet power and watch protons race the 27 km ring.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-cern-cyan shrink-0" strokeWidth={1.5} />
          </Link>

          <Link
            href="/simulations?module=collision-director"
            className="p-3 bg-canvas-sub hover:bg-canvas-raised border-2 border-black flex items-center justify-between gap-2 group transition-colors duration-150"
          >
            <div className="space-y-0.5">
              <div className="text-xs font-mono font-semibold text-white flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-cern-cyan" strokeWidth={1.5} />
                <span>2. Smash particles in 3D</span>
              </div>
              <p className="text-[11px] text-text-secondary font-sans">
                Fire two beams head-on and see Higgs &amp; Z bosons appear.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-cern-cyan shrink-0" strokeWidth={1.5} />
          </Link>

          <Link
            href="/challenges"
            className="p-3 bg-canvas-sub hover:bg-canvas-raised border-2 border-black flex items-center justify-between gap-2 group transition-colors duration-150"
          >
            <div className="space-y-0.5">
              <div className="text-xs font-mono font-semibold text-amber-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>3. Try breaking physics laws</span>
              </div>
              <p className="text-[11px] text-text-secondary font-sans">
                Test what happens if you try going faster than light or breaking magnets.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-amber-300 shrink-0" strokeWidth={1.5} />
          </Link>
        </div>
      )}

      {compact && onSelectSimModule && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onSelectSimModule('lhc')}
            className="px-3 py-1.5 bg-cern-cyan text-black font-mono font-semibold text-xs border border-black cursor-pointer"
          >
            Try 1: Speed up a proton
          </button>
          <button
            type="button"
            onClick={() => onSelectSimModule('cloud-chamber')}
            className="px-3 py-1.5 bg-canvas-raised text-white font-mono font-medium text-xs border border-black cursor-pointer"
          >
            Try 2: Watch particle tracks
          </button>
          <button
            type="button"
            onClick={() => setUserLevel('UNDERGRAD')}
            className="px-3 py-1.5 text-text-muted hover:text-white font-mono text-xs cursor-pointer"
          >
            Already know physics? Switch to BSc
          </button>
        </div>
      )}
    </section>
  );
};
