'use client';

import React, { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import {
  Shield,
  Zap,
  Radiation,
  ZoomIn,
  Orbit,
  Activity,
  Clock,
  Scissors,
  Magnet,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

const QuantumScaleZoomSimulator = dynamic(() => import('./QuantumScaleZoomSimulator').then((m) => m.QuantumScaleZoomSimulator));
const MirrorDimensionLab = dynamic(() => import('./MirrorDimensionLab').then((m) => m.MirrorDimensionLab));
const SpiderVertexLab = dynamic(() => import('./SpiderVertexLab').then((m) => m.SpiderVertexLab));
const TvaTimelineSimulator = dynamic(() => import('./TvaTimelineSimulator').then((m) => m.TvaTimelineSimulator));
const TvaIntakeDeskSimulator = dynamic(() => import('./TvaIntakeDeskSimulator').then((m) => m.TvaIntakeDeskSimulator));
const MonopoleArenaSimulator = dynamic(() => import('./MonopoleArenaSimulator').then((m) => m.MonopoleArenaSimulator));
const BifrostHeavyIonSimulator = dynamic(() => import('./BifrostHeavyIonSimulator').then((m) => m.BifrostHeavyIonSimulator));

type McuTab =
  | 'vibranium'
  | 'thor-lightning'
  | 'hulk-gamma'
  | 'quantum-zoom'
  | 'mirror-dimensions'
  | 'displaced-vertex'
  | 'tva-timeline'
  | 'tva-intake'
  | 'monopole-arena'
  | 'bifrost-rays';

const MCU_TABS: { id: McuTab; hero: string; label: string; icon: LucideIcon }[] = [
  { id: 'vibranium', hero: 'Capt. America', label: 'Vibranium Shield Kinetic Lab', icon: Shield },
  { id: 'thor-lightning', hero: 'Thor', label: 'Lightning Plasma & Air Breakdown', icon: Zap },
  { id: 'hulk-gamma', hero: 'Hulk', label: 'Gamma Ray & Pair Production', icon: Radiation },
  { id: 'quantum-zoom', hero: 'Ant-Man', label: 'Quantum Realm Scale Zoom', icon: ZoomIn },
  { id: 'mirror-dimensions', hero: 'Dr. Strange', label: 'Mirror Extra Dimensions', icon: Orbit },
  { id: 'displaced-vertex', hero: 'Spider-Verse', label: 'Displaced Vertex LLP', icon: Activity },
  { id: 'tva-timeline', hero: 'Loki / TVA', label: 'Sacred Timeline Vacuum', icon: Clock },
  { id: 'tva-intake', hero: 'TVA Trigger', label: '40 MHz Variant Intake', icon: Scissors },
  { id: 'monopole-arena', hero: 'Magneto', label: 'MoEDAL Monopole Arena', icon: Magnet },
  { id: 'bifrost-rays', hero: 'Bifrost', label: 'Heavy-Ion QGP Shower', icon: Sparkles },
];

export const AvengersMcuHub: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [tab, setTab] = useState<McuTab>('vibranium');

  // 1. Cap's Vibranium Shield Physics
  const [impactMassKg, setImpactMassKg] = useState<number>(35); // e.g., Mjolnir/car/shell
  const [impactSpeedMs, setImpactSpeedMs] = useState<number>(95);
  const [absorptionPct, setAbsorptionPct] = useState<number>(92);

  // 2. Thor Lightning Plasma Physics
  const [arcVoltageMv, setArcVoltageMv] = useState<number>(120); // 120 MV
  const [arcCurrentKa, setArcCurrentKa] = useState<number>(45); // 45 kA
  const [gapMeters, setGapMeters] = useState<number>(35);

  // 3. Hulk Gamma Pair-Production Physics
  const [photonEnergyMev, setPhotonEnergyMev] = useState<number>(2.5);
  const [shieldCmLead, setShieldCmLead] = useState<number>(4);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Derived Physics: Vibranium
  const kineticEnergyJ = 0.5 * impactMassKg * impactSpeedMs * impactSpeedMs;
  const absorbedEnergyJ = kineticEnergyJ * (absorptionPct / 100);
  const recoilEnergyJ = kineticEnergyJ - absorbedEnergyJ;
  // Shield temp rise if absorbed energy turns to heat (C_v ~ 450 J/kgK, 5.4 kg shield)
  const shieldTempRiseK = absorbedEnergyJ / (5.4 * 450);

  // Derived Physics: Thor Lightning (Breakdown of air ~ 3 MV/m)
  const electricFieldMvM = arcVoltageMv / Math.max(1, gapMeters);
  const airIonized = electricFieldMvM >= 3.0;
  const arcPowerGw = (arcVoltageMv * 1e6 * (arcCurrentKa * 1e3)) / 1e9;

  // Derived Physics: Hulk Gamma (Pair production threshold = 2 * m_e * c^2 = 1.022 MeV)
  const pairThresholdMev = 1.022;
  const canCreateMatter = photonEnergyMev >= pairThresholdMev;
  // Lead half-value layer at ~2 MeV is roughly 1.2 cm
  const transmittedPct = Math.pow(0.5, shieldCmLead / 1.2) * 100;

  // HiDPI Canvas for the 3 native Avengers Labs
  useEffect(() => {
    if (tab !== 'vibranium' && tab !== 'thor-lightning' && tab !== 'hulk-gamma') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1;
    const w = 600;
    const h = 260;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    let raf = 0;
    let t = 0;

    const draw = () => {
      t += reduceMotion ? 0 : 0.035;
      ctx.fillStyle = '#050912';
      ctx.fillRect(0, 0, w, h);

      // Grid
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.045)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }

      const cx = w * 0.52;
      const cy = h * 0.54;

      if (tab === 'vibranium') {
        // Concentric Red-White-Blue Shield Ring Representation
        const rings = [
          { r: 78, col: '#EF4444' },
          { r: 62, col: '#E2E8F0' },
          { r: 46, col: '#EF4444' },
          { r: 30, col: '#1D4ED8' },
        ];
        for (const rg of rings) {
          ctx.beginPath();
          ctx.arc(cx, cy, rg.r, 0, Math.PI * 2);
          ctx.strokeStyle = rg.col;
          ctx.lineWidth = 10;
          ctx.stroke();
        }

        // Incoming projectile wave
        const cycle = (t * 0.9) % 1;
        const px = 40 + cycle * (cx - 115);
        ctx.fillStyle = '#FFE600';
        ctx.beginPath();
        ctx.arc(px, cy, 8, 0, Math.PI * 2);
        ctx.fill();

        // Acoustic / Thermal Shockwave Rings on Shield Surface
        const waveR = ((t * 55) % 95) * (absorptionPct / 100);
        ctx.strokeStyle = `rgba(0, 229, 255, ${Math.max(0, 1 - waveR / 95)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx - 72, cy, 8 + waveR, -1.1, 1.1);
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 11px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`ABSORBED: ${(absorbedEnergyJ / 1000).toFixed(1)} kJ  |  RECOIL: ${(recoilEnergyJ / 1000).toFixed(1)} kJ`, 18, h - 18);
      } else if (tab === 'thor-lightning') {
        // Mjolnir Hammer Node on Left -> Target Node on Right
        const sx = 120;
        const ex = w - 110;
        ctx.fillStyle = '#1E293B';
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 2;
        ctx.fillRect(sx - 24, cy - 18, 48, 36);
        ctx.strokeRect(sx - 24, cy - 18, 48, 36);

        ctx.beginPath();
        ctx.arc(ex, cy, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (airIonized) {
          // Jagged Plasma Arc Bolt
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(sx + 24, cy);
          const steps = 16;
          for (let i = 1; i < steps; i++) {
            const x = sx + 24 + ((ex - 20 - (sx + 24)) * i) / steps;
            const y = cy + Math.sin(t * 25 + i * 2.1) * (10 + (arcCurrentKa / 100) * 26);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(ex - 20, cy);
          ctx.stroke();

          ctx.fillStyle = '#00E5FF';
          ctx.font = '600 12px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`AIR BREAKDOWN ACHIEVED · ${arcPowerGw.toFixed(1)} GW PLASMA ARC`, w / 2, 46);
        } else {
          ctx.fillStyle = '#FFB020';
          ctx.font = '600 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(
            `INSULATED AIR (${electricFieldMvM.toFixed(2)} MV/m < 3.0 MV/m Breakdown)`,
            w / 2,
            46
          );
        }
      } else if (tab === 'hulk-gamma') {
        // Gamma Photon Wave arriving -> Lead Shield -> Electron + Positron Pair Creation
        const sx = 40;
        const shieldX = w * 0.42;
        // Lead Shield Wall
        const wallW = Math.max(8, shieldCmLead * 6);
        ctx.fillStyle = '#334155';
        ctx.fillRect(shieldX, 45, wallW, h - 90);
        ctx.strokeStyle = '#94A3B8';
        ctx.strokeRect(shieldX, 45, wallW, h - 90);

        // Incoming Gamma Sine Wave
        ctx.strokeStyle = '#00FF66';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = sx; x <= shieldX; x += 4) {
          const y = cy + Math.sin((x - t * 90) * (0.08 + photonEnergyMev * 0.02)) * 12;
          if (x === sx) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Outgoing Pair Production (e- & e+) if E >= 1.022 MeV
        if (canCreateMatter) {
          const ox = shieldX + wallW + 10;
          ctx.strokeStyle = '#00E5FF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ox + 60, cy - 35, 36, Math.PI * 0.6, Math.PI * 1.4);
          ctx.stroke();

          ctx.strokeStyle = '#FF0055';
          ctx.beginPath();
          ctx.arc(ox + 60, cy + 35, 36, Math.PI * 0.6, Math.PI * 1.4);
          ctx.stroke();

          ctx.fillStyle = '#00FF66';
          ctx.font = '600 11px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('γ → e⁻ + e⁺ MATTER CREATED (E ≥ 1.022 MeV)', ox + 10, 48);
        } else {
          ctx.fillStyle = '#FFB020';
          ctx.font = '600 11px monospace';
          ctx.textAlign = 'left';
          ctx.fillText('Compton Scatter Only (Below 1.022 MeV Pair Threshold)', shieldX + wallW + 14, cy);
        }
      }

      ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#00E5FF';
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`AVENGERS × CERN PHYSICS // ${tab.toUpperCase()}`, 18, 24);

      if (!reduceMotion) raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [
    tab,
    impactMassKg,
    impactSpeedMs,
    absorptionPct,
    absorbedEnergyJ,
    recoilEnergyJ,
    arcVoltageMv,
    arcCurrentKa,
    gapMeters,
    electricFieldMvM,
    airIonized,
    arcPowerGw,
    photonEnergyMev,
    shieldCmLead,
    canCreateMatter,
    reduceMotion,
  ]);

  const showNativeHeroLab = tab === 'vibranium' || tab === 'thor-lightning' || tab === 'hulk-gamma';

  return (
    <div className="space-y-5">
      <Eli5Card
        title="Avengers & MCU Tech Tested Against Real CERN Physics"
        analogy="Stark Industries is separate in its own hub—and here every OTHER Avengers & MCU superpower (Captain America's Vibranium Shield, Thor's Lightning, Hulk's Gamma Rays, Ant-Man's Quantum Realm, Doctor Strange, Spider-Verse, TVA & Magneto) is translated into real particle physics!"
        keyPoints={[
          'Energy conservation still applies to Vibranium: absorbing kinetic hits creates heat or sound unless deflected!',
          'Thor lightning requires 3 Million Volts per meter to break air, while Hulk gamma rays literally turn pure light into matter (e⁻ + e⁺) above 1.022 MeV!'
        ]}
        whatToTry="Pick any Avenger tech button below—try pushing Hulk's Gamma Photon Energy past 1.022 MeV to watch pure light create matter!"
        citationLabel="Real Electromagnetism, QED Pair Production & Kinematics vs MCU"
      />

      {/* Clean Avengers & MCU Tech Selector */}
      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono font-semibold text-white">
            Select Avengers / MCU Physics Lab (Non-Stark Tech Hub)
          </span>
          <FidelityBadge type="TOY" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-xs font-mono">
          {MCU_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`p-2.5 border-2 border-black text-left cursor-pointer transition-colors duration-150 flex flex-col gap-1 ${
                  active
                    ? 'bg-cern-cyan text-black font-semibold'
                    : 'bg-canvas-sub text-text-secondary hover:text-white hover:bg-canvas-raised'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10px] opacity-85">
                  <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  <span>{t.hero}</span>
                </div>
                <span className="text-[11px] leading-tight">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Render Native 3 New Avengers Labs OR Embedded Existing MCU Labs */}
      {showNativeHeroLab ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
            {tab === 'vibranium' && (
              <>
                <ThresholdSlider
                  label="Incoming Strike Mass"
                  value={impactMassKg}
                  min={1}
                  max={200}
                  step={1}
                  unit="kg"
                  onChange={setImpactMassKg}
                  zones={[
                    { upTo: 20, label: 'Light Hit', tone: 'discovery', meaning: 'Bullet or debris impact.' },
                    { upTo: 200, label: 'Heavy Strike', tone: 'nominal', meaning: `Strikes shield with ${(kineticEnergyJ / 1000).toFixed(1)} kJ kinetic energy.` },
                  ]}
                />
                <ThresholdSlider
                  label="Impact Velocity (v)"
                  value={impactSpeedMs}
                  min={10}
                  max={350}
                  step={5}
                  unit="m/s"
                  onChange={setImpactSpeedMs}
                  zones={[
                    { upTo: 100, label: 'Subsonic', tone: 'nominal', meaning: 'Shield blocks impact cleanly without throwing Cap backward.' },
                    { upTo: 350, label: 'Supersonic', tone: 'caution', meaning: 'Huge ½mv² impact! Any unabsorbed fraction knocks the wearer back.' },
                  ]}
                />
                <ThresholdSlider
                  label="Vibranium Damping (%)"
                  value={absorptionPct}
                  min={0}
                  max={100}
                  step={2}
                  unit="%"
                  onChange={setAbsorptionPct}
                  thresholdValue={90}
                  thresholdLabel="90% Vibranium"
                  zones={[
                    { upTo: 50, label: 'Steel Shield', tone: 'critical', meaning: 'Normal steel transfers momentum—recoil sends Cap flying backward!' },
                    { upTo: 100, label: 'Vibranium', tone: 'nominal', meaning: `Absorbs ${absorptionPct}% into lattice vibrations (warms shield by +${shieldTempRiseK.toFixed(1)} K).` },
                  ]}
                />
                <MathFormula tex="E_k = \tfrac{1}{2} m v^2, \qquad \Delta T = \frac{E_{\text{absorbed}}}{m_{\text{shield}} c_v}" displayMode />
              </>
            )}

            {tab === 'thor-lightning' && (
              <>
                <ThresholdSlider
                  label="Arc Voltage (V)"
                  value={arcVoltageMv}
                  min={20}
                  max={300}
                  step={5}
                  unit="MV"
                  onChange={setArcVoltageMv}
                  thresholdValue={105}
                  thresholdLabel="Air Breakdown"
                  zones={[
                    { upTo: gapMeters * 3 - 1, label: 'Below Breakdown', tone: 'caution', meaning: 'Electric field is under 3 MV/m—dry air refuses to conduct electricity!' },
                    { upTo: 300, label: 'Plasma Arc', tone: 'nominal', meaning: `Exceeds 3 MV/m dielectric breakdown—rips electrons off nitrogen & oxygen into a ${arcPowerGw.toFixed(1)} GW bolt!` },
                  ]}
                />
                <ThresholdSlider
                  label="Strike Current (I)"
                  value={arcCurrentKa}
                  min={10}
                  max={200}
                  step={5}
                  unit="kA"
                  onChange={setArcCurrentKa}
                  zones={[
                    { upTo: 50, label: 'Real Lightning', tone: 'nominal', meaning: 'Typical real Earth cloud-to-ground lightning strike (~30–50 kA).' },
                    { upTo: 200, label: 'Super-Bolt', tone: 'discovery', meaning: 'Extreme discharge heats air plasma to >30,000 K (5× hotter than the Sun’s surface!).' },
                  ]}
                />
                <ThresholdSlider
                  label="Strike Distance (d)"
                  value={gapMeters}
                  min={5}
                  max={100}
                  step={1}
                  unit="m"
                  onChange={setGapMeters}
                  zones={[
                    { upTo: 40, label: 'Close Arc', tone: 'nominal', meaning: `Field E = V/d = ${electricFieldMvM.toFixed(2)} MV/m.` },
                    { upTo: 100, label: 'Long Range', tone: 'caution', meaning: 'Farther targets need proportionally higher Megavolts to jump the air gap!' },
                  ]}
                />
                <MathFormula tex="E_{\text{air}} = \frac{V}{d} \ge 3.0\;\text{MV/m}, \qquad P = V \cdot I" displayMode />
              </>
            )}

            {tab === 'hulk-gamma' && (
              <>
                <ThresholdSlider
                  label="Gamma Photon Energy (Eγ)"
                  value={photonEnergyMev}
                  min={0.2}
                  max={5.0}
                  step={0.1}
                  unit="MeV"
                  onChange={setPhotonEnergyMev}
                  thresholdValue={1.022}
                  thresholdLabel="1.022 MeV Matter!"
                  zones={[
                    { upTo: 1.02, label: 'Scatter Only', tone: 'caution', meaning: 'Below 1.022 MeV, gamma photons bounce off electrons (Compton scattering).' },
                    { upTo: 5.0, label: 'Pair Production', tone: 'nominal', meaning: 'Einstein E=mc² in action! Light energy turns directly into an electron + antimatter positron!' },
                  ]}
                />
                <ThresholdSlider
                  label="Lead Shielding (cm)"
                  value={shieldCmLead}
                  min={0}
                  max={12}
                  step={0.5}
                  unit="cm"
                  onChange={setShieldCmLead}
                  thresholdValue={5}
                  thresholdLabel="5 cm Safe Wall"
                  zones={[
                    { upTo: 3, label: 'High Dose', tone: 'critical', meaning: `${transmittedPct.toFixed(1)}% passes through—dangerous ionizing dose!` },
                    { upTo: 12, label: 'Shielded', tone: 'nominal', meaning: `Lead attenuation cuts intensity to ${transmittedPct.toFixed(1)}%!` },
                  ]}
                />
                <MathFormula tex="\gamma + Z \to e^- + e^+ \quad (E_\gamma \ge 2 m_e c^2 = 1.022\;\text{MeV})" displayMode />
              </>
            )}
          </div>

          <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
            <div className="border-2 border-black bg-[#050912] overflow-hidden">
              <canvas ref={canvasRef} className="w-full h-[260px] block" />
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
              {tab === 'vibranium' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Impact Kinetic Energy</span>
                    <span className="text-cern-cyan font-semibold">{(kineticEnergyJ / 1000).toFixed(1)} kJ</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Recoil Felt by Arm</span>
                    <span className="text-white font-semibold">{(recoilEnergyJ / 1000).toFixed(1)} kJ</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Shield Heating</span>
                    <span className="text-amber-300 font-semibold">+{shieldTempRiseK.toFixed(1)} K</span>
                  </div>
                </>
              )}
              {tab === 'thor-lightning' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Electric Field (V/d)</span>
                    <span className="text-cern-cyan font-semibold">{electricFieldMvM.toFixed(2)} MV/m</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Arc Peak Power</span>
                    <span className="text-white font-semibold">{arcPowerGw.toFixed(1)} GW</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Air Ionization</span>
                    <span className={airIonized ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'}>
                      {airIonized ? 'PLASMA ON' : 'BLOCKED'}
                    </span>
                  </div>
                </>
              )}
              {tab === 'hulk-gamma' && (
                <>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Photon Energy</span>
                    <span className="text-cern-cyan font-semibold">{photonEnergyMev.toFixed(2)} MeV</span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Pair Creation</span>
                    <span className={canCreateMatter ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'}>
                      {canCreateMatter ? 'e⁻ + e⁺ YES' : 'NO (<1.022)'}
                    </span>
                  </div>
                  <div className="p-2.5 bg-canvas-sub border border-black">
                    <span className="text-text-muted block text-[10px]">Passes Shield</span>
                    <span className="text-white font-semibold">{transmittedPct.toFixed(1)}%</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div>
          {tab === 'quantum-zoom' && <QuantumScaleZoomSimulator />}
          {tab === 'mirror-dimensions' && <MirrorDimensionLab />}
          {tab === 'displaced-vertex' && <SpiderVertexLab />}
          {tab === 'tva-timeline' && <TvaTimelineSimulator />}
          {tab === 'tva-intake' && <TvaIntakeDeskSimulator />}
          {tab === 'monopole-arena' && <MonopoleArenaSimulator />}
          {tab === 'bifrost-rays' && <BifrostHeavyIonSimulator />}
        </div>
      )}
    </div>
  );
};
