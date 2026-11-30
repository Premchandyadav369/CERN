'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import { Atom, Play, RotateCcw, Sparkles, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface FusionPreset {
  id: string;
  label: string;
  projZ: number;
  projN: number;
  projSym: string;
  targZ: number;
  targN: number;
  targSym: string;
  beamMev: number;
  eli5Note: string;
}

const PRESETS: FusionPreset[] = [
  {
    id: 'og118',
    label: 'Z=118 Oganesson (Real)',
    projZ: 20,
    projN: 28,
    projSym: '⁴⁸Ca',
    targZ: 98,
    targN: 151,
    targSym: '²⁴⁹Cf',
    beamMev: 245,
    eli5Note: 'Scientists fused Calcium-48 bullets into a Californium target to make the heaviest real element known: Oganesson (Z=118)!',
  },
  {
    id: 'uue119',
    label: 'Z=119 Ununennium (Frontier)',
    projZ: 22,
    projN: 28,
    projSym: '⁵⁰Ti',
    targZ: 97,
    targN: 152,
    targSym: '²⁴⁹Bk',
    beamMev: 268,
    eli5Note: 'Element 119 has NEVER been confirmed yet! Scientists are firing Titanium-50 at Berkelium right now to try to unlock Row 8 of the periodic table.',
  },
  {
    id: 'ubn120',
    label: 'Z=120 Island of Stability',
    projZ: 24,
    projN: 30,
    projSym: '⁵⁴Cr',
    targZ: 96,
    targN: 152,
    targSym: '²⁴⁸Cm',
    beamMev: 286,
    eli5Note: 'Near 120 protons and 184 neutrons, physicists predict a "Magic Island of Stability" where superheavy atoms might survive much longer!',
  },
  {
    id: 'fl114',
    label: 'Z=114 Flerovium (Real)',
    projZ: 20,
    projN: 28,
    projSym: '⁴⁸Ca',
    targZ: 94,
    targN: 150,
    targSym: '²⁴⁴Pu',
    beamMev: 238,
    eli5Note: 'Fusing Calcium-48 with Plutonium creates Flerovium (Z=114), a superheavy element that sits near the magic stability island.',
  },
];

export const CreateNewElementLab: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);

  const [projZ, setProjZ] = useState<number>(20);
  const [projN, setProjN] = useState<number>(28);
  const [targZ, setTargZ] = useState<number>(98);
  const [targN, setTargN] = useState<number>(151);
  const [beamMev, setBeamMev] = useState<number>(245);

  const [customName, setCustomName] = useState<string>('Partonium');
  const [customSymbol, setCustomSymbol] = useState<string>('Pn');
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [lastOutcome, setLastOutcome] = useState<'idle' | 'bounced' | 'fused' | 'shattered'>('idle');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Derived nuclear physics
  const newZ = projZ + targZ;
  const compoundN = projN + targN;
  const evaporatedNeutrons = beamMev < 220 ? 0 : Math.min(5, Math.max(1, Math.round((beamMev - 210) / 18)));
  const finalN = compoundN - evaporatedNeutrons;
  const finalA = newZ + finalN;

  // Approximate Bass Coulomb barrier (MeV in lab frame)
  const a1 = projZ + projN;
  const a2 = targZ + targN;
  const rSum = 1.16 * (Math.cbrt(a1) + Math.cbrt(a2) + 2.0);
  const coulombBarrierMev = Math.round(((1.44 * projZ * targZ) / rSum) * ((a1 + a2) / a2));
  const fissionLimitMev = coulombBarrierMev + 55;

  // Stability & Island of Stability (N=184, Z=114..120)
  const distFromMagicN = Math.abs(finalN - 184);
  const distFromMagicZ = Math.abs(newZ - 114);
  const magicBonus = Math.max(0, 1 - (distFromMagicN / 24 + distFromMagicZ / 18) * 0.5);
  const estHalfLifeMs =
    newZ <= 103
      ? 12000
      : Math.max(0.05, Number((0.4 * Math.pow(10, magicBonus * 3.2 - Math.max(0, newZ - 118) * 0.8)).toFixed(2)));

  const applyPreset = (p: FusionPreset) => {
    setProjZ(p.projZ);
    setProjN(p.projN);
    setTargZ(p.targZ);
    setTargN(p.targN);
    setBeamMev(p.beamMev);
    setLastOutcome('idle');
  };

  const handleFireBeam = () => {
    setAttemptCount((c) => c + 1);
    if (beamMev < coulombBarrierMev - 8) {
      setLastOutcome('bounced');
    } else if (beamMev > fissionLimitMev) {
      setLastOutcome('shattered');
    } else {
      setLastOutcome('fused');
    }
  };

  // HiDPI 60 FPS Fusion & Alpha-Decay Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1;
    const w = 580;
    const h = 190;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    let raf = 0;
    let phase = 0;

    const draw = () => {
      phase += reduceMotion ? 0 : 0.035;
      ctx.fillStyle = '#060a12';
      ctx.fillRect(0, 0, w, h);

      // Subtle grid
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }

      const cy = h * 0.52;
      const cx = w * 0.56;

      // Draw Coulomb Barrier Ring around target
      ctx.strokeStyle =
        lastOutcome === 'bounced'
          ? '#FFB020'
          : lastOutcome === 'shattered'
          ? '#EF4444'
          : 'rgba(0, 229, 255, 0.35)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Target / Compound Nucleus
      const radius = lastOutcome === 'fused' ? 30 + Math.sin(phase * 3) * 1.5 : 26;
      ctx.fillStyle =
        lastOutcome === 'fused'
          ? 'rgba(0, 255, 102, 0.22)'
          : lastOutcome === 'shattered'
          ? 'rgba(239, 68, 68, 0.25)'
          : 'rgba(76, 125, 255, 0.22)';
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle =
        lastOutcome === 'fused' ? '#00FF66' : lastOutcome === 'shattered' ? '#EF4444' : '#4C7DFF';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label nucleus
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        lastOutcome === 'fused' ? `${customSymbol || 'Nw'} (Z=${newZ})` : `Target Z=${targZ}`,
        cx,
        cy + 4
      );

      // Incoming Projectile Animation
      const travel = (phase * 70) % (cx - 40);
      const px = lastOutcome === 'bounced' && travel > cx - 105 ? cx - 105 - (travel - (cx - 105)) : 32 + travel;
      ctx.fillStyle = '#00E5FF';
      ctx.beginPath();
      ctx.arc(px, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#060A12';
      ctx.font = '700 9px monospace';
      ctx.fillText(`Z=${projZ}`, px, cy + 3);

      // Evaporated neutrons or shatter fragments
      if (lastOutcome === 'fused') {
        for (let i = 0; i < evaporatedNeutrons; i++) {
          const ang = -0.6 + i * 0.35;
          const dist = 34 + ((phase * 45 + i * 17) % 95);
          ctx.fillStyle = '#FFE600';
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#00FF66';
        ctx.font = '600 11px monospace';
        ctx.fillText(`FUSED! +${evaporatedNeutrons} neutrons boiled off`, cx, 22);
      } else if (lastOutcome === 'bounced') {
        ctx.fillStyle = '#FFB020';
        ctx.font = '600 11px monospace';
        ctx.fillText('BOUNCED OFF! Too slow to cross Coulomb force field', cx, 22);
      } else if (lastOutcome === 'shattered') {
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + phase * 0.4;
          const dist = 30 + ((phase * 55) % 80);
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#FCA5A5';
        ctx.font = '600 11px monospace';
        ctx.fillText('INSTANT FISSION! Hit too hard — new nucleus split apart', cx, 22);
      } else {
        ctx.fillStyle = '#A3B8D8';
        ctx.font = '11px monospace';
        ctx.fillText('Press "Fire Beam & Synthesize" to collide nuclei', cx, 22);
      }

      if (!reduceMotion) {
        raf = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [projZ, targZ, lastOutcome, evaporatedNeutrons, newZ, customSymbol, reduceMotion, attemptCount]);

  return (
    <div className="space-y-5">
      <Eli5Card
        title="How Scientists Invent Brand-New Elements"
        analogy="Creating a brand-new element is like trying to glue two tiny magnets together when both are facing North-to-North! They push each other away hard. You have to throw one magnet at JUST the right speed: too slow and it bounces off; too fast and both shatter!"
        keyPoints={[
          'To make Element 119 or 120, scientists fire a lighter beam (like Calcium or Titanium) at a super-heavy target (like Berkelium or Californium).',
          'If they merge, the hot new nucleus boils off a few neutrons to cool down—leaving behind a brand-new element on Row 8 of the periodic table!'
        ]}
        whatToTry="Pick a preset like 'Z=119 Ununennium', adjust the Beam Energy into the green Fusion Window, name your element, and click Fire Beam!"
        citationLabel="Superheavy Element Fusion & Island of Stability (Z=114–120)"
      />

      {/* Preset Experiments */}
      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono font-semibold text-white">
            1. Pick a Real or Frontier Element Recipe (or build your own below)
          </span>
          <FidelityBadge type="TOY" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className="p-2.5 bg-canvas-sub hover:bg-canvas-raised border-2 border-black text-left cursor-pointer transition-colors duration-150 space-y-1"
            >
              <div className="text-xs font-mono font-semibold text-cern-cyan">{p.label}</div>
              <div className="text-[11px] font-mono text-text-muted">
                {p.projSym} + {p.targSym} @ {p.beamMev} MeV
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Column Synthesizer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Ingredients + Threshold Sliders */}
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <h3 className="text-xs font-mono font-semibold text-white border-b-2 border-black pb-2">
            2. Choose Your Atom Ingredients &amp; Speed
          </h3>

          <ThresholdSlider
            label="Bullet Protons (Z₁)"
            value={projZ}
            min={6}
            max={30}
            step={1}
            onChange={(v) => {
              setProjZ(v);
              setLastOutcome('idle');
            }}
            zones={[
              { upTo: 18, label: 'Light Bullet', tone: 'discovery', meaning: 'Easy to push through the force field, but adds fewer protons.' },
              { upTo: 24, label: 'Magic Bullet', tone: 'nominal', meaning: 'Sweet spot (like Calcium-20 or Titanium-22) used to make superheavy elements!' },
              { upTo: 30, label: 'Heavy Bullet', tone: 'caution', meaning: 'Strong electrical pushback makes fusion much harder.' },
            ]}
          />

          <ThresholdSlider
            label="Target Protons (Z₂)"
            value={targZ}
            min={70}
            max={98}
            step={1}
            onChange={(v) => {
              setTargZ(v);
              setLastOutcome('idle');
            }}
            zones={[
              { upTo: 83, label: 'Cold Target', tone: 'nominal', meaning: 'Lead/Bismuth targets make elements Z=104–113 cleanly.' },
              { upTo: 98, label: 'Actinide Target', tone: 'caution', meaning: `Radioactive heavy target (Z=${targZ}) lets you reach Z=${newZ} (Row 7–8)!` },
            ]}
          />

          <ThresholdSlider
            label="Collision Speed / Energy"
            value={beamMev}
            min={140}
            max={360}
            step={2}
            unit="MeV"
            onChange={(v) => {
              setBeamMev(v);
              setLastOutcome('idle');
            }}
            thresholdValue={coulombBarrierMev}
            thresholdLabel={`Barrier ~${coulombBarrierMev} MeV`}
            minLabel="140 (Bounce)"
            maxLabel="360 (Shatter)"
            zones={[
              {
                upTo: coulombBarrierMev - 9,
                label: 'Too Slow',
                tone: 'caution',
                meaning: `Below ${coulombBarrierMev} MeV: electric repulsion pushes the two nuclei apart before they touch!`,
              },
              {
                upTo: fissionLimitMev,
                label: 'Fusion Window',
                tone: 'nominal',
                meaning: `Just right! Crosses the ${coulombBarrierMev} MeV barrier, fuses, and boils off ${evaporatedNeutrons} neutrons to cool down.`,
              },
              {
                upTo: 360,
                label: 'Too Violent',
                tone: 'critical',
                meaning: 'Over-energized! The newly formed giant atom is too hot and splits in half instantly.',
              },
            ]}
          />
        </div>

        {/* Right: Live Fusion Canvas + Custom Element Card */}
        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-2">
              <span className="text-xs font-mono font-semibold text-white flex items-center gap-1.5">
                <Atom className="w-4 h-4 text-cern-cyan" strokeWidth={1.5} />
                <span>3. Live Nucleus Fusion Chamber</span>
              </span>
              <button
                type="button"
                onClick={handleFireBeam}
                className="px-4 py-1.5 bg-cern-cyan hover:bg-[#5df0ff] text-black font-mono font-semibold text-xs border-2 border-black shadow-[2px_2px_0px_#000] flex items-center gap-1.5 cursor-pointer transition-colors duration-150"
              >
                <Play className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Fire Beam &amp; Synthesize</span>
              </button>
            </div>

            <div className="border-2 border-black bg-[#060a12] overflow-hidden">
              <canvas ref={canvasRef} className="w-full h-[190px] block" />
            </div>

            {/* Outcome Banner */}
            {lastOutcome !== 'idle' && (
              <div
                className={`p-3 border-2 border-black text-xs font-sans flex items-start gap-2 ${
                  lastOutcome === 'fused'
                    ? 'bg-emerald-950/90 text-emerald-100'
                    : lastOutcome === 'bounced'
                    ? 'bg-amber-950/90 text-amber-100'
                    : 'bg-red-950/90 text-red-100'
                }`}
              >
                {lastOutcome === 'fused' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                )}
                <div>
                  <strong className="font-mono block mb-0.5">
                    {lastOutcome === 'fused'
                      ? `Success! Synthesized ${customName || 'New Element'} (Z = ${newZ}, Mass A = ${finalA})`
                      : lastOutcome === 'bounced'
                      ? 'Coulomb Bounce — Increase Collision Energy'
                      : 'Compound Fission — Lower Collision Energy'}
                  </strong>
                  {lastOutcome === 'fused'
                    ? `Your new atom survived for ~${estHalfLifeMs} ms before releasing alpha particles (helium cores) down the periodic table!`
                    : lastOutcome === 'bounced'
                    ? `Both nuclei have positive charge (+${projZ} and +${targZ}), so they pushed apart. Slide Energy above ${coulombBarrierMev} MeV!`
                    : `The collision was too violent (>${fissionLimitMev} MeV), shaking the giant nucleus apart in less than a trillionth of a second.`}
                </div>
              </div>
            )}

            {/* Name & Preview Custom Element Card */}
            <div className="p-4 bg-canvas-sub border-2 border-black grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-4 flex justify-center">
                <div className="w-28 h-28 bg-canvas border-2 border-cern-cyan shadow-[3px_3px_0px_#000] p-2 flex flex-col justify-between font-mono">
                  <div className="flex justify-between text-[11px] text-cern-cyan tabular-nums">
                    <span>{newZ}</span>
                    <span>{finalA}</span>
                  </div>
                  <div className="text-3xl font-semibold text-white text-center">
                    {(customSymbol || 'Nw').slice(0, 3)}
                  </div>
                  <div className="text-[10px] text-text-secondary text-center truncate">
                    {customName || 'New Element'}
                  </div>
                </div>
              </div>

              <div className="sm:col-span-8 space-y-2.5">
                <div className="text-xs font-mono font-semibold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.5} />
                  <span>4. Name Your Newly Discovered Element</span>
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Element name"
                    maxLength={18}
                    className="col-span-2 px-2.5 py-1.5 bg-canvas border border-black text-white"
                    aria-label="Custom element name"
                  />
                  <input
                    type="text"
                    value={customSymbol}
                    onChange={(e) => setCustomSymbol(e.target.value)}
                    placeholder="Sym"
                    maxLength={3}
                    className="col-span-1 px-2.5 py-1.5 bg-canvas border border-black text-cern-cyan text-center font-semibold"
                    aria-label="Custom element symbol"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px] font-mono tabular-nums">
                  <div className="p-1.5 bg-canvas border border-black">
                    <span className="text-text-muted block text-[10px]">Protons (Z)</span>
                    <span className="text-white font-semibold">{newZ}</span>
                  </div>
                  <div className="p-1.5 bg-canvas border border-black">
                    <span className="text-text-muted block text-[10px]">Neutrons (N)</span>
                    <span className="text-white font-semibold">{finalN}</span>
                  </div>
                  <div className="p-1.5 bg-canvas border border-black">
                    <span className="text-text-muted block text-[10px]">Est. Half-Life</span>
                    <span className="text-emerald-400 font-semibold">{estHalfLifeMs} ms</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-text-muted pt-2 border-t border-black">
            <span>
              Reaction: Z₁({projZ}) + Z₂({targZ}) → Z({newZ}) + {evaporatedNeutrons}n
            </span>
            <button
              type="button"
              onClick={() => applyPreset(PRESETS[0])}
              className="flex items-center gap-1 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
