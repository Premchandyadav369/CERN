'use client';

import React, { useState, useEffect, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { SiteOrchestratorStrip } from '@/components/navigation/SiteOrchestratorStrip';
import { MasteryTracksBanner } from '@/components/learn/MasteryTracksBanner';
import { BookOpen, Atom, Calendar, FileText, Calculator, Layers, Sparkles } from 'lucide-react';

const TabLoader = () => (
  <div className="w-full h-64 bg-canvas-sub border-2 border-black shadow-[4px_4px_0px_#000] flex items-center justify-center font-mono text-xs text-cern-cyan">
    LOADING MODULE...
  </div>
);

const TimelineView = dynamic(() => import('@/components/timeline/TimelineView').then((m) => m.TimelineView), { loading: TabLoader });
const ScienceLiteratureBridge = dynamic(() => import('@/components/knowledge/ScienceLiteratureBridge').then((m) => m.ScienceLiteratureBridge), { loading: TabLoader });
const StandardModelLab = dynamic(() => import('@/components/simulations/StandardModelLab').then((m) => m.StandardModelLab), { loading: TabLoader });
const InteractiveFormulasLab = dynamic(() => import('@/components/learn/InteractiveFormulasLab').then((m) => m.InteractiveFormulasLab), { loading: TabLoader });
const GlossaryExplorer = dynamic(() => import('@/components/learn/GlossaryExplorer').then((m) => m.GlossaryExplorer), { loading: TabLoader });
const PeriodicTableLab = dynamic(() => import('@/components/simulations/PeriodicTableLab').then((m) => m.PeriodicTableLab), { loading: TabLoader });
const CreateNewElementLab = dynamic(() => import('@/components/simulations/CreateNewElementLab').then((m) => m.CreateNewElementLab), { loading: TabLoader });

type LearnTab = 'formulas' | 'periodic' | 'create' | 'glossary' | 'particles' | 'timeline' | 'literature';
const VALID_TABS: LearnTab[] = ['formulas', 'periodic', 'create', 'glossary', 'particles', 'timeline', 'literature'];

export default function LearnPage() {
  const [activeTab, setActiveTab] = useState<LearnTab>('formulas');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = new URLSearchParams(window.location.search);
    const tabParam = p.get('tab') as LearnTab | null;
    if (tabParam && VALID_TABS.includes(tabParam)) {
      setActiveTab(tabParam);
    } else if (p.get('term')) {
      setActiveTab('glossary');
    } else if (p.get('particle')) {
      setActiveTab('particles');
    } else if (p.get('formula')) {
      setActiveTab('formulas');
    }
  }, []);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="p-6 bg-canvas-sub border-2 border-black shadow-[4px_4px_0px_0px_#000000]">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="text-xs font-mono bg-cern-cyan text-black px-2.5 py-0.5 border border-black font-semibold">
            Beginner-Friendly Learning Hub
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-semibold tracking-tight text-text-primary">
          Formulas, Periodic Table &amp; Glossary
        </h1>
        <p className="text-sm text-text-secondary mt-2 max-w-3xl leading-relaxed font-sans">
          Plain-English ELI5 analogies, interactive formula sliders, element synthesis, and an end-to-end
          glossary where double-clicking any card or paper badge opens full details and primary research.
        </p>
      </div>

      <Eli5Card
        betContextId="learn"
        title="ELI5: One Exact CERN Knowledge Base Translated Into 101, College & PhD Depth"
        analogy="Think of this Learn Hub like adjusting zoom on a map of physics: read any concept in friendly everyday language (101) with zero scary jargon, inspect all 118 elements & synthesize Z=119–120 nuclei, then tap Research equations or Timeline milestones up through 2026–2030 anytime!"
        keyPoints={[
          'Use the 101 / BSc / PhD switcher in the top navigation bar to adapt terminology cards instantaneously.',
          'Every term and milestone links straight to interactive simulators and primary CERN / PDG / arXiv citations.',
        ]}
        whatToTry="Try interactive E=mc² and Rigidity sliders in Key Formulas, synthesize a heavy nucleus in Create New Element, or browse the 1954–2030 Timeline!"
        citationLabel="PDG 2024, CERN Document Server & IUPAC/Nubase2020"
      />

      {/* Structured Mastery Tracks & Completion Certificate */}
      <MasteryTracksBanner />

      {/* Mode Navigation Tabs */}
      <div className="flex items-center justify-between border-b-2 border-black pb-4 flex-wrap gap-3">
        <div className="flex items-center flex-wrap gap-2 text-xs font-mono">
          <button
            onClick={() => setActiveTab('formulas')}
            className={`flex items-center gap-2 px-4 py-2 border-2 border-black font-semibold transition-colors duration-150 cursor-pointer ${
              activeTab === 'formulas'
                ? 'bg-cern-cyan text-black shadow-[3px_3px_0px_#000]'
                : 'bg-canvas-surface text-text-secondary hover:text-text-primary shadow-[2px_2px_0px_#000]'
            }`}
          >
            <Calculator className="w-4 h-4" strokeWidth={1.5} />
            <span>Key Formulas &amp; Live Sims</span>
          </button>

          <button
            onClick={() => setActiveTab('periodic')}
            className={`flex items-center gap-2 px-4 py-2 border-2 border-black font-semibold transition-colors duration-150 cursor-pointer ${
              activeTab === 'periodic'
                ? 'bg-cern-cyan text-black shadow-[3px_3px_0px_#000]'
                : 'bg-canvas-surface text-text-secondary hover:text-text-primary shadow-[2px_2px_0px_#000]'
            }`}
          >
            <Layers className="w-4 h-4" strokeWidth={1.5} />
            <span>Periodic Table &amp; Synthesis</span>
          </button>

          <button
            onClick={() => setActiveTab('create')}
            className={`flex items-center gap-2 px-4 py-2 border-2 border-black font-semibold transition-colors duration-150 cursor-pointer ${
              activeTab === 'create'
                ? 'bg-cern-cyan text-black shadow-[3px_3px_0px_#000]'
                : 'bg-canvas-surface text-text-secondary hover:text-text-primary shadow-[2px_2px_0px_#000]'
            }`}
          >
            <Sparkles className="w-4 h-4" strokeWidth={1.5} />
            <span>Create New Element</span>
          </button>

          <button
            onClick={() => setActiveTab('glossary')}
            className={`flex items-center gap-2 px-4 py-2 border-2 border-black font-semibold transition-colors duration-150 cursor-pointer ${
              activeTab === 'glossary'
                ? 'bg-cern-cyan text-black shadow-[3px_3px_0px_#000]'
                : 'bg-canvas-surface text-text-secondary hover:text-text-primary shadow-[2px_2px_0px_#000]'
            }`}
          >
            <BookOpen className="w-4 h-4" strokeWidth={1.5} />
            <span>Scientific Glossary</span>
          </button>

          <button
            onClick={() => setActiveTab('particles')}
            className={`flex items-center gap-2 px-4 py-2 border-2 border-black uppercase font-bold transition-transform active:translate-x-0.5 active:translate-y-0.5 ${
              activeTab === 'particles'
                ? 'bg-cern-blue text-white shadow-[3px_3px_0px_#000]'
                : 'bg-canvas-surface text-text-secondary hover:text-text-primary shadow-[2px_2px_0px_#000]'
            }`}
          >
            <Atom className="w-4 h-4 text-[#FFE600]" />
            <span>Standard Model Particles</span>
          </button>

          <button
            onClick={() => setActiveTab('timeline')}
            className={`flex items-center gap-2 px-4 py-2 border-2 border-black uppercase font-bold transition-transform active:translate-x-0.5 active:translate-y-0.5 ${
              activeTab === 'timeline'
                ? 'bg-cern-blue text-white shadow-[3px_3px_0px_#000]'
                : 'bg-canvas-surface text-text-secondary hover:text-text-primary shadow-[2px_2px_0px_#000]'
            }`}
          >
            <Calendar className="w-4 h-4 text-[#FF0055]" />
            <span>1954 → 2026+ Timeline</span>
          </button>

          <button
            onClick={() => setActiveTab('literature')}
            className={`flex items-center gap-2 px-4 py-2 border-2 border-black uppercase font-bold transition-transform active:translate-x-0.5 active:translate-y-0.5 ${
              activeTab === 'literature'
                ? 'bg-cern-blue text-white shadow-[3px_3px_0px_#000]'
                : 'bg-canvas-surface text-text-secondary hover:text-text-primary shadow-[2px_2px_0px_#000]'
            }`}
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Research &amp; arXiv Bridge</span>
          </button>
        </div>
      </div>

      {/* Tab 0: Interactive Key Formulas & Mini-Sims */}
      {activeTab === 'formulas' && <InteractiveFormulasLab />}

      {/* Tab 0.5: CERN Periodic Table & Element Synthesis */}
      {activeTab === 'periodic' && <PeriodicTableLab />}

      {/* Tab 0.75: Create New Element Lab */}
      {activeTab === 'create' && <CreateNewElementLab />}

      {/* Tab 1: End-to-End Interactive Glossary */}
      {activeTab === 'glossary' && (
        <Suspense fallback={<div className="p-6 font-mono text-xs text-text-muted">Loading glossary...</div>}>
          <GlossaryExplorer />
        </Suspense>
      )}

      {/* Tab 2: 3D Standard Model & Particles Explorer */}
      {activeTab === 'particles' && <StandardModelLab />}

      {/* Tab 3: Historical Timeline */}
      {activeTab === 'timeline' && <TimelineView />}

      {/* Tab 4: Science Literature Bridge */}
      {activeTab === 'literature' && <ScienceLiteratureBridge />}

      {/* End-to-End Platform Orchestrator */}
      <SiteOrchestratorStrip />
    </div>
  );
}
