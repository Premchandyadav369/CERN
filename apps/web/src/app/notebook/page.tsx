'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Download,
  ExternalLink,
  Printer,
  Trash2,
  Plus,
  Braces,
  FileText,
} from 'lucide-react';
import type { NotebookEntry } from '@/components/ui/LabExportBar';

const NOTEBOOK_KEY = 'parton-lab-notebook';

function readEntries(): NotebookEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(NOTEBOOK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeEntries(entries: NotebookEntry[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(entries));
  } catch {}
}

function buildMarkdownReport(entries: NotebookEntry[]): string {
  const lines: string[] = [
    '# PARTON Interactive Lab Notebook',
    `Exported: ${new Date().toISOString()}`,
    `Total Snapshots: ${entries.length}`,
    '',
  ];
  entries.forEach((e, idx) => {
    lines.push(`## ${idx + 1}. ${e.title}`);
    lines.push(`- **Saved At:** ${e.savedAt}`);
    lines.push(`- **Link:** ${e.url}`);
    const paramPairs = Object.entries(e.parameters ?? {});
    if (paramPairs.length > 0) {
      lines.push(`- **Parameters:** ${paramPairs.map(([k, v]) => `\`${k}=${v}\``).join(', ')}`);
    }
    lines.push('');
    lines.push(e.notes.trim() ? e.notes.trim() : '_No observation notes recorded yet._');
    lines.push('');
    lines.push('---');
    lines.push('');
  });
  return lines.join('\n');
}

export default function NotebookPage() {
  const [entries, setEntries] = useState<NotebookEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setEntries(readEntries());
    setHydrated(true);
  }, []);

  const updateNote = (id: string, notes: string) => {
    const next = entries.map((e) => (e.id === id ? { ...e, notes } : e));
    setEntries(next);
    writeEntries(next);
  };

  const deleteEntry = (id: string) => {
    const next = entries.filter((e) => e.id !== id);
    setEntries(next);
    writeEntries(next);
  };

  const clearAll = () => {
    setEntries([]);
    writeEntries([]);
  };

  const addSampleEntry = () => {
    const sample: NotebookEntry = {
      id: `snap-${Date.now()}`,
      title: 'Core Physics Bench — FODO Lattice Baseline',
      url: '/simulations?module=core-physics&sub=beamline-builder',
      parameters: { module: 'core-physics', sub: 'beamline-builder', f_m: 18, emittance_nm_rad: 3.5 },
      notes: 'Baseline symmetric FODO lattice yields stable Trace(M) < 2 and clean Courant-Snyder beta wave envelope.',
      savedAt: new Date().toISOString(),
    };
    const next = [sample, ...entries];
    setEntries(next);
    writeEntries(next);
  };

  const downloadBlob = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 lg:px-8 py-8 space-y-6">
      <header className="p-6 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="px-2.5 py-1 bg-cern-cyan text-black border-2 border-black font-bold">
              LOCAL LAB ARCHIVE
            </span>
            <span className="px-2.5 py-1 bg-canvas-sub text-emerald-400 border border-black tabular-nums">
              {entries.length} snapshot{entries.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs print:hidden">
            <button
              type="button"
              onClick={() =>
                downloadBlob(
                  buildMarkdownReport(entries),
                  `parton-notebook-${new Date().toISOString().slice(0, 10)}.md`,
                  'text/markdown'
                )
              }
              disabled={entries.length === 0}
              className="px-3 py-1.5 bg-canvas-raised hover:bg-black disabled:opacity-40 text-white border-2 border-black shadow-[2px_2px_0px_#000] flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-cern-cyan" />
              <span>Export .md</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadBlob(
                  JSON.stringify({ platform: 'PARTON', exportedAt: new Date().toISOString(), entries }, null, 2),
                  `parton-notebook-${new Date().toISOString().slice(0, 10)}.json`,
                  'application/json'
                )
              }
              disabled={entries.length === 0}
              className="px-3 py-1.5 bg-canvas-raised hover:bg-black disabled:opacity-40 text-white border-2 border-black shadow-[2px_2px_0px_#000] flex items-center gap-1.5 cursor-pointer"
            >
              <Braces className="w-3.5 h-3.5 text-purple-300" />
              <span>Export .json</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              disabled={entries.length === 0}
              className="px-3 py-1.5 bg-cern-cyan hover:bg-[#5df0ff] disabled:opacity-40 text-black font-semibold border-2 border-black shadow-[2px_2px_0px_#000] flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            {entries.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="px-3 py-1.5 bg-canvas-sub hover:bg-red-950 text-red-400 border-2 border-black flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="font-display font-bold text-3xl text-white flex items-center gap-2.5">
            <BookOpen className="w-7 h-7 text-cern-cyan" />
            Interactive Lab Notebook
          </h1>
          <p className="text-sm text-text-secondary max-w-3xl font-sans leading-relaxed">
            Every simulator toolbar includes a <strong className="text-white">Save to Notebook</strong> button.
            Snapshots stay privately in your browser&apos;s <code className="font-mono text-cern-cyan">localStorage</code>—annotate observations, compare parameters, and export reproducible Markdown, JSON, or printable PDF lab reports.
          </p>
        </div>
      </header>

      {!hydrated ? (
        <div className="p-10 bg-canvas-sub border-2 border-black text-center font-mono text-xs text-text-muted">
          Loading saved lab snapshots...
        </div>
      ) : entries.length === 0 ? (
        <div className="p-10 bg-canvas-sub border-2 border-dashed border-white/20 text-center space-y-4">
          <p className="font-mono text-sm text-white">No snapshots saved yet.</p>
          <p className="text-xs text-text-secondary max-w-lg mx-auto">
            Open any simulation hub and click <strong className="text-amber-300">Save</strong> in the top export bar to log its parameters here, or seed a sample FODO lattice observation below.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link
              href="/simulations?module=core-physics"
              className="px-4 py-2 bg-cern-cyan hover:bg-[#5df0ff] text-black font-mono font-semibold text-xs border-2 border-black shadow-[3px_3px_0px_#000] inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Core Physics Bench</span>
            </Link>
            <button
              type="button"
              onClick={addSampleEntry}
              className="px-4 py-2 bg-canvas-surface hover:bg-canvas-raised text-white font-mono font-semibold text-xs border-2 border-black shadow-[3px_3px_0px_#000] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Insert Sample Entry</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry, idx) => (
            <article
              key={entry.id}
              className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="px-2 py-0.5 bg-canvas-raised border border-white/10 text-cern-cyan tabular-nums">
                      #{entries.length - idx}
                    </span>
                    <span className="text-text-muted tabular-nums">
                      {new Date(entry.savedAt).toLocaleString()}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-lg text-white">{entry.title}</h2>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs print:hidden">
                  <Link
                    href={entry.url}
                    className="px-2.5 py-1 bg-canvas-raised hover:bg-black text-cern-cyan border border-black flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Open Lab</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteEntry(entry.id)}
                    className="p-1.5 bg-canvas-sub hover:bg-red-950 text-red-400 border border-black cursor-pointer"
                    title="Delete snapshot"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {Object.keys(entry.parameters ?? {}).length > 0 && (
                <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                  {Object.entries(entry.parameters).map(([k, v]) => (
                    <span
                      key={k}
                      className="px-2 py-0.5 bg-canvas-sub border border-white/10 text-text-secondary tabular-nums"
                    >
                      <span className="text-text-muted">{k}:</span>{' '}
                      <span className="text-white">{String(v)}</span>
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-1">
                <label
                  htmlFor={`note-${entry.id}`}
                  className="block font-mono text-[10px] uppercase tracking-wider text-text-muted"
                >
                  Observation Notes (auto-saved locally)
                </label>
                <textarea
                  id={`note-${entry.id}`}
                  value={entry.notes}
                  onChange={(e) => updateNote(entry.id, e.target.value)}
                  rows={3}
                  placeholder="Record hypothesis, unexpected peak, instability boundary, or error comparison..."
                  className="w-full p-3 bg-canvas-sub border-2 border-black text-xs font-sans text-white placeholder:text-text-muted focus:border-cern-cyan focus:outline-none print:border print:bg-white print:text-black"
                />
              </div>
            </article>
          ))}
        </div>
      )}

      <footer className="p-4 bg-canvas-sub border-2 border-black flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-text-muted print:hidden">
        <span>Storage: client-side browser localStorage (key: {NOTEBOOK_KEY})</span>
        <Link href="/compare" className="text-cern-cyan hover:underline flex items-center gap-1">
          <Download className="w-3 h-3 rotate-90" />
          <span>Compare Scenarios Side-by-Side →</span>
        </Link>
      </footer>
    </div>
  );
}
