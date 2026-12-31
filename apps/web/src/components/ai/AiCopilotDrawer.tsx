'use client';

import React, { useRef } from 'react';
import { useGlobalStore } from '@/lib/store';
import { useFocusTrap } from '@/lib/a11y';
import { PartonAiCopilot } from '@/components/ai/PartonAiCopilot';
import { Bot, X } from 'lucide-react';

export const AiCopilotDrawer: React.FC = () => {
  const isOpen = useGlobalStore((s) => s.aiDrawerOpen);
  const setIsOpen = useGlobalStore((s) => s.setAiDrawerOpen);
  const toggleAiDrawer = useGlobalStore((s) => s.toggleAiDrawer);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useFocusTrap(isOpen, dialogRef, () => setIsOpen(false));

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => toggleAiDrawer()}
        aria-label="Open PARTON AI Physics & Site Copilot Bot (Shift+A)"
        title="PARTON AI Copilot Bot · Ask or run any simulation end-to-end (Shift+A)"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-3.5 py-2.5 bg-canvas-surface hover:bg-canvas-raised text-cern-cyan border-2 border-cern-cyan shadow-[4px_4px_0px_#000] font-mono text-xs font-black cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0"
      >
        <span className="relative flex items-center justify-center">
          <Bot className="w-5 h-5 text-cern-cyan" strokeWidth={2.2} />
          <span
            className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 border border-black"
            aria-hidden="true"
          />
        </span>
        <span className="hidden sm:inline text-white">AI Bot</span>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={() => setIsOpen(false)}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="PARTON AI Physics and Simulation Chatbot"
        className="w-full max-w-2xl h-full bg-canvas border-l-3 border-black shadow-[-8px_0px_0px_#000] p-4 sm:p-5 overflow-y-auto flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-black pb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-cern-cyan text-black border-2 border-black">
              <Bot className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display font-black text-base text-white uppercase">
                PARTON AI Physics &amp; Sim Engine (Shift+A)
              </h2>
              <p className="font-mono text-[10.5px] text-text-muted">
                Executes live @cern-x/sim-core calculations, reads live NASA/CERN feeds &amp; deep-links into simulators.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close AI Physics Chatbot"
            className="p-1.5 bg-canvas-surface hover:bg-cern-cyan hover:text-black text-white border-2 border-black cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <PartonAiCopilot onNavigate={() => setIsOpen(false)} />
      </div>
    </div>
  );
};
