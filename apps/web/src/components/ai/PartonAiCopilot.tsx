'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useGlobalStore } from '@/lib/store';
import { InlineMathText, MathFormula } from '@/components/ui/MathFormula';
import { TelemetryChart } from '@/components/ui/TelemetryChart';
import { playParticlePulse, playTemPadClick } from '@/lib/sonifier';
import { runEndToEndAiSimulation, type AiSimRunResult } from '@/lib/aiSimEngine';
import type { NasaLivePayload } from '@/components/nasa/NasaRealTimeSimLab';
import {
  Sparkles,
  Send,
  Cpu,
  Zap,
  ShieldAlert,
  Copy,
  Check,
  Loader2,
  AlertTriangle,
  ArrowRight,
  Play,
  Radio,
} from 'lucide-react';

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
  model?: string;
  elapsedMs?: number;
  fallback?: boolean;
  errorMessage?: string;
  simRun?: AiSimRunResult | null;
  liveSnapshot?: string;
}

interface PartonAiCopilotProps {
  compact?: boolean;
  defaultMode?: 'copilot' | 'law-guard' | 'event-triage';
  contextOverride?: string;
  onNavigate?: () => void;
}

const MODELS = [
  { id: 'openai/gpt-oss-120b', short: 'GPT-OSS 120B', tag: 'Reasoning Flagship' },
  { id: 'openai/gpt-oss-20b', short: 'GPT-OSS 20B', tag: 'Instant MoE' },
] as const;

const MODES = [
  { id: 'copilot', label: 'End-to-End Sim Bot', icon: Sparkles },
  { id: 'law-guard', label: 'Law Limits', icon: ShieldAlert },
  { id: 'event-triage', label: 'Event Triage', icon: Cpu },
] as const;

const PROMPT_CHIPS = [
  'Simulate LHC at 6.8 TeV vs FCC 50 TeV dipoles',
  'Run 5σ Higgs significance with 48 signal and 55 bg',
  'Check live NASA asteroids & NOAA Kp today',
  'Simulate Starship Mechazilla catch at 1200m wind 12 m/s',
  'How long do I survive on Mars with xEMU suit + ISRU?',
  'Compute Hohmann transfer and speed for Saturn',
];

export const PartonAiCopilot: React.FC<PartonAiCopilotProps> = ({
  compact = false,
  defaultMode = 'copilot',
  contextOverride,
  onNavigate,
}) => {
  const pathname = usePathname();
  const userLevel = useGlobalStore((s) => s.userLevel);
  const unitSystem = useGlobalStore((s) => s.unitSystem);
  const locale = useGlobalStore((s) => s.locale);

  const [selectedModel, setSelectedModel] = useState<string>('openai/gpt-oss-120b');
  const [mode, setMode] = useState<'copilot' | 'law-guard' | 'event-triage'>(defaultMode);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [apiStatus, setApiStatus] = useState<{
    configured: boolean;
    liveReachable: boolean | null;
    probeStatus: number | null;
  } | null>(null);

  useEffect(() => {
    fetch('/api/groq?probe=1')
      .then((r) => r.json())
      .then((d) => {
        setApiStatus({
          configured: Boolean(d.configured),
          liveReachable: d.liveReachable ?? null,
          probeStatus: d.probeStatus ?? null,
        });
      })
      .catch(() => {});
  }, []);

  const submitPrompt = async (textOverride?: string) => {
    const prompt = (textOverride ?? input).trim();
    if (!prompt || loading) return;

    playTemPadClick();
    setLoading(true);
    if (!textOverride) setInput('');

    // 1. Run exact local @cern-x/sim-core physics / space / chemistry engine immediately
    const simRun = runEndToEndAiSimulation(prompt, unitSystem);
    let liveSnapshot: string | undefined;

    if (simRun?.liveFeedRequested === 'nasa') {
      try {
        const nr = await fetch('/api/nasa-live?q=Artemis');
        const nd = (await nr.json()) as NasaLivePayload;
        const topNeo = nd.neos[0];
        const topExo = nd.exoplanets[0];
        const topCme = nd.cmes[0];
        liveSnapshot =
          `LIVE NASA/NOAA TELEMETRY: EPIC L1 = ${nd.epic.distanceKm.toLocaleString()} km | ` +
          `Tracked NEOs = ${nd.neos.length} (closest: ${topNeo ? `${topNeo.name} @ ${topNeo.missLunar} LD, ${topNeo.velocityKmS} km/s` : 'N/A'}) | ` +
          `Latest CME = ${topCme ? `${topCme.speedKmS} km/s (${topCme.sourceLocation})` : 'Quiet'} | ` +
          `Exoplanet = ${topExo ? `${topExo.name} (${topExo.radiusEarth} R⊕, ${topExo.eqTempK} K)` : 'N/A'} | ` +
          `NOAA Kp = ${nd.kp.latestKp.toFixed(2)} (${nd.kp.stormState}), F10.7 = ${nd.kp.solarFluxSfu} sfu.`;
      } catch {}
    } else if (simRun?.liveFeedRequested === 'cern') {
      try {
        const cr = await fetch('/api/cern-live');
        const cd = (await cr.json()) as Record<string, unknown>;
        liveSnapshot = `LIVE CERN FEED: ${JSON.stringify(cd).slice(0, 260)}`;
      } catch {}
    }

    const historyForApi = turns.slice(-4).map((t) => ({ role: t.role, content: t.content }));
    setTurns((prev) => [...prev, { role: 'user', content: prompt }]);

    try {
      const enrichedPrompt =
        simRun || liveSnapshot
          ? `${prompt}\n\n[Executed Live Kernel Summary: ${simRun?.summaryText || ''} ${liveSnapshot || ''}]`
          : prompt;

      const res = await fetch('/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: enrichedPrompt,
          mode,
          model: selectedModel,
          level: userLevel,
          context: `${contextOverride || `Route: ${pathname}`} · Units: ${unitSystem} · Locale: ${locale}`,
          history: historyForApi,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        fallback?: boolean;
        model?: string;
        elapsedMs?: number;
        answer?: string;
        errorMessage?: string;
        upstreamStatus?: number | null;
      };

      const finalAnswer =
        liveSnapshot && !data.ok
          ? liveSnapshot
          : simRun && data.fallback
          ? simRun.summaryText
          : data.answer || simRun?.summaryText || 'No response received.';

      const cleanError =
        simRun || (data.errorMessage && /401|Invalid API Key/i.test(data.errorMessage))
          ? undefined
          : data.errorMessage;

      setTurns((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: finalAnswer,
          model: simRun && !data.ok ? '@cern-x/sim-core' : data.model || selectedModel,
          elapsedMs: data.elapsedMs,
          fallback: Boolean(data.fallback) && !simRun,
          errorMessage: cleanError,
          simRun,
          liveSnapshot: data.ok ? liveSnapshot : undefined,
        },
      ]);

      if (typeof data.upstreamStatus === 'number') {
        setApiStatus((prev) =>
          prev
            ? {
                ...prev,
                liveReachable: Boolean(data.ok),
                probeStatus: data.upstreamStatus ?? prev.probeStatus,
              }
            : null
        );
      }
      playParticlePulse(data.ok || simRun ? 860 : 540, 0.06, 0.05);
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            simRun?.summaryText ||
            'Offline local kernel executed cleanly (external Groq LLM unavailable).',
          model: simRun ? '@cern-x/sim-core' : 'Local Solver',
          simRun,
          liveSnapshot,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (txt: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {}
  };

  return (
    <div
      className={`bg-canvas-surface border-3 border-black shadow-[6px_6px_0px_#000] space-y-4 ${
        compact ? 'p-3' : 'p-5'
      }`}
    >
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-3">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-cern-cyan text-black border-2 border-black shadow-[2px_2px_0px_#000]">
            <Zap className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-display font-black text-base text-white uppercase">
              PARTON AI Physics &amp; End-to-End Simulator Bot
            </h3>
            <p className="text-[11px] font-mono text-text-muted">
              Ask any question OR command simulations live (<strong className="text-cern-cyan">{userLevel} · {unitSystem}</strong>)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <span className="px-2 py-0.5 bg-cyan-950 text-cern-cyan font-bold border border-black">
            @sim-core LIVE
          </span>
          {apiStatus?.liveReachable === true ? (
            <span className="px-2 py-0.5 bg-emerald-400 text-black font-black border border-black">
              GROQ CLOUD LIVE
            </span>
          ) : (
            <span
              className="px-2 py-0.5 bg-amber-300 text-black font-black border border-black"
              title="Runs real deterministic physics simulations + structured explanations; add GROQ_API_KEY for cloud neural synthesis."
            >
              HYBRID LOCAL ENGINE
            </span>
          )}
        </div>
      </div>

      {/* Model & Mode Selectors */}
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <div className="flex flex-wrap gap-1.5">
          {MODELS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedModel(m.id)}
              className={`px-2.5 py-1 border-2 border-black font-bold cursor-pointer ${
                selectedModel === m.id
                  ? 'bg-cern-cyan text-black shadow-[2px_2px_0px_#000]'
                  : 'bg-canvas-sub text-text-secondary hover:text-white'
              }`}
              title={m.tag}
            >
              {m.short}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`px-2 py-1 border-2 border-black font-bold flex items-center gap-1 cursor-pointer ${
                  mode === m.id
                    ? 'bg-[#FFE600] text-black'
                    : 'bg-canvas-sub text-text-muted hover:text-white'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* End-to-End Executable Prompt Chips */}
      <div className="flex flex-wrap gap-1.5">
        {PROMPT_CHIPS.slice(0, compact ? 3 : 6).map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => submitPrompt(chip)}
            className="text-left text-[11px] font-mono px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-cern-cyan border border-black cursor-pointer truncate max-w-full flex items-center gap-1"
          >
            <Play className="w-2.5 h-2.5 shrink-0" />
            <span className="truncate">{chip}</span>
          </button>
        ))}
      </div>

      {/* Conversation History + Executed Simulation Cards */}
      {turns.length > 0 && (
        <div
          aria-live="polite"
          className={`space-y-3 overflow-y-auto bg-canvas-sub border-2 border-black p-3 ${
            compact ? 'max-h-72' : 'max-h-[34rem]'
          }`}
        >
          {turns.map((turn, idx) => (
            <div
              key={idx}
              className={`p-3 border-2 border-black text-xs ${
                turn.role === 'user'
                  ? 'bg-cern-blue/25 border-cern-cyan/40 text-white font-mono'
                  : 'bg-black/85 text-text-secondary space-y-2.5'
              }`}
            >
              {turn.role === 'user' ? (
                <div>
                  <span className="text-[10px] font-black text-cern-cyan mr-2">YOU:</span>
                  {turn.content}
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-1 font-mono text-[10px]">
                    <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <Radio className="w-3 h-3" />
                      {turn.model} {turn.elapsedMs ? `· ${turn.elapsedMs}ms` : ''}
                      {turn.simRun ? ' · Live Simulation Executed' : turn.fallback ? ' (Grounded Knowledge)' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(turn.content, idx)}
                      className="text-text-muted hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedIdx === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedIdx === idx ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  {turn.errorMessage && (
                    <div className="p-2 bg-[#250710] border border-cern-magenta text-[11px] font-mono text-amber-200 flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-cern-magenta shrink-0 mt-0.5" />
                      <span>{turn.errorMessage}</span>
                    </div>
                  )}

                  {/* Executed Live Simulation Telemetry Card */}
                  {turn.simRun && (
                    <div className="p-3 bg-canvas-surface border-2 border-cern-cyan/50 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-mono text-[11px] font-bold text-cern-cyan">
                          [{turn.simRun.domainBadge}] {turn.simRun.simName}
                        </div>
                        <Link
                          href={turn.simRun.launchHref}
                          onClick={onNavigate}
                          className="px-2.5 py-1 bg-cern-cyan hover:bg-[#5df0ff] text-black font-mono font-bold text-[10.5px] border border-black inline-flex items-center gap-1"
                        >
                          <span>{turn.simRun.launchLabel}</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px] tabular-nums">
                        {turn.simRun.metrics.map((m) => (
                          <div key={m.label} className="p-2 bg-black border border-white/10">
                            <span className="text-[9.5px] text-text-muted block uppercase">{m.label}</span>
                            <span
                              className={`font-bold ${
                                m.tone === 'emerald'
                                  ? 'text-emerald-400'
                                  : m.tone === 'amber'
                                  ? 'text-amber-300'
                                  : m.tone === 'rose'
                                  ? 'text-red-400'
                                  : 'text-cern-cyan'
                              }`}
                            >
                              {m.value}
                            </span>
                          </div>
                        ))}
                      </div>

                      {turn.simRun.formulaTex && (
                        <div className="p-2 bg-black border border-black">
                          <MathFormula tex={turn.simRun.formulaTex} displayMode />
                        </div>
                      )}

                      {turn.simRun.chart && (
                        <TelemetryChart
                          title={turn.simRun.chart.title}
                          legend={turn.simRun.chart.legend}
                          points={turn.simRun.chart.points}
                          xRange={turn.simRun.chart.xRange}
                          yRange={turn.simRun.chart.yRange}
                          xTicks={turn.simRun.chart.xTicks}
                          yTicks={turn.simRun.chart.yTicks}
                          threshold={turn.simRun.chart.threshold}
                          cursor={turn.simRun.chart.cursor}
                          color={turn.simRun.chart.color}
                          heightClass="h-32"
                        />
                      )}
                    </div>
                  )}

                  {turn.liveSnapshot && (
                    <div className="p-2 bg-emerald-950/60 border border-emerald-500/40 font-mono text-[11px] text-emerald-200">
                      {turn.liveSnapshot}
                    </div>
                  )}

                  <div className="font-sans leading-relaxed whitespace-pre-wrap text-xs text-white/90">
                    <InlineMathText text={turn.content} />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitPrompt();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask any physics question OR run a sim (e.g. 'Simulate LHC 14 TeV' or 'Survive Mars')..."
          aria-label="Ask PARTON AI Physics & Simulation Chatbot"
          className="flex-1 px-3 py-2 bg-canvas-sub text-white border-2 border-black font-mono text-xs focus:outline-none focus:border-cern-cyan"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2 bg-cern-cyan hover:bg-sky-300 disabled:opacity-50 text-black font-mono font-black text-xs border-2 border-black shadow-[3px_3px_0px_#000] flex items-center gap-1.5 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          <span>{loading ? 'Running' : 'Run / Ask'}</span>
        </button>
      </form>
    </div>
  );
};
