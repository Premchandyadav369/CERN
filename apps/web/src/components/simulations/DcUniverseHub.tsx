'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  calculateAquamanTrench,
  calculateBatmanCape,
  calculateCyborgBoomTube,
  calculateDrManhattan,
  calculateFlashSpeedForce,
  calculateGreenLantern,
  calculateKryptoniteDecay,
  calculateSupermanSolar,
  calculateWonderWomanLasso,
  type DcTechId,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import { observeOffscreenVisibility, setupHiDpiCanvas } from '@/lib/cernVisuals';
import { renderDcUniverseFrame } from './dcUniverseRenderer2D';
import { UniverseEmblem, type EmblemId } from '@/components/ui/UniverseEmblems';
import {
  CloudLightning,
  Pause,
  Play,
} from 'lucide-react';

const DC_TABS: { id: DcTechId; hero: string; label: string; accent: string; emblem: EmblemId; analogy: string; tex: string }[] = [
  { id: 'flash-imp', hero: 'The Flash', label: 'Speed Force & Infinite Mass Punch', accent: '#FFE600', emblem: 'speed-bolt', analogy: 'Approaching light speed makes relativistic mass energy (γmc²) skyrocket while your own wristwatch slows down (time dilation)!', tex: 'E = \\gamma mc^2, \\qquad \\tau = \\frac{t}{\\gamma}, \\qquad p = \\gamma m v' },
  { id: 'superman-solar', hero: 'Superman', label: 'Solar Spectrum & Heat Vision', accent: '#60A5FA', emblem: 'solar-diamond', analogy: 'Hotter stars peak at shorter, higher-energy wavelengths (Wien’s Law): blue giants pack far more energy per photon than red Krypton!', tex: '\\lambda_{\\max} = \\frac{b}{T}, \\qquad E_\\gamma = \\frac{hc}{\\lambda}' },
  { id: 'batman-cape', hero: 'Batman', label: 'Memory-Cloth Cape & Grapple', accent: '#FBBF24', emblem: 'stealth-wing', analogy: 'Locking memory cloth stiff turns Batman’s cape into an airfoil wing; higher L/D glides farther and cuts sink speed safely.', tex: 'L/D = \\frac{C_L}{C_D}, \\qquad T = mg + \\frac{mv^2}{r}' },
  { id: 'green-lantern', hero: 'Green Lantern', label: 'Hard-Light 300 MW/N Force', accent: '#22C55E', emblem: 'lantern-band', analogy: 'Light carries momentum — so pushing back with just 1 Newton of solid light beam takes ~300 megawatts of laser power!', tex: 'F = \\frac{P}{c} \\implies P = 300\\text{ MW per N}' },
  { id: 'cyborg-boom', hero: 'Cyborg', label: 'Mother Box Boom Tube & EMP', accent: '#C084FC', emblem: 'boom-vortex', analogy: 'Boom tubes model traversable wormhole throats while thick conductive armor acts as a Faraday shield blocking EMP surges.', tex: 'S_E\\,[\\text{dB}] \\propto \\frac{d}{\\delta}, \\qquad E \\propto r_{\\text{throat}}^2' },
  { id: 'aquaman-trench', hero: 'Aquaman', label: 'Mariana Trench Pressure & Sonar', accent: '#06B6D4', emblem: 'ocean-trident', analogy: 'Every 10 meters underwater adds ~1 atmosphere! At 11,000 m deep, seawater crushes hulls at over 1,100 bar.', tex: 'P = P_0 + \\rho g h, \\qquad c_s \\approx 1480 + 0.017h' },
  { id: 'wonder-woman', hero: 'Wonder Woman', label: 'Lasso Wave & Bracelet Deflect', accent: '#FACC15', emblem: 'lasso-knot', analogy: 'Pulling a taut lasso tight raises transverse wave speed (√T/μ), while spreading impact over more ms cuts peak shock force.', tex: 'v = \\sqrt{\\frac{T}{\\mu}}, \\qquad J = F\\Delta t' },
  { id: 'dr-manhattan', hero: 'Dr. Manhattan', label: 'Blue Cherenkov Glow & Ionization', accent: '#38BDF8', emblem: 'hydrogen-mark', analogy: 'Nothing beats light in vacuum — but inside air or water (n > 1), fast charged particles emit eerie electric-blue Cherenkov light!', tex: '\\cos\\theta_C = \\frac{1}{n\\beta}, \\qquad \\beta > \\frac{1}{n}' },
  { id: 'kryptonite-decay', hero: 'Kryptonite', label: 'Radioactive Decay & Pb Shield', accent: '#4ADE80', emblem: 'crystal-shard', analogy: 'Radiation weakens fast with distance (inverse-square 1/r²) and lead shielding slices intensity in half every 1.4 cm!', tex: 'D(r,x) \\propto \\frac{2^{-x/x_{1/2}}}{r^2}' },
];

export const DcUniverseHub: React.FC = () => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [tab, setTabState] = useState<DcTechId>('flash-imp');
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sub = new URLSearchParams(window.location.search).get('sub') as DcTechId | null;
    if (sub && DC_TABS.some((t) => t.id === sub)) setTabState(sub);
  }, []);

  const setTab = (id: DcTechId) => {
    setTabState(id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('module', 'dc-universe');
      url.searchParams.set('sub', id);
      window.history.replaceState(null, '', url.toString());
    }
  };

  const [flashBeta, setFlashBeta] = useState(96.5);
  const [starTempK, setStarTempK] = useState(5778);
  const [sunExposure, setSunExposure] = useState(1.0);
  const [batH, setBatH] = useState(90);
  const [batV, setBatV] = useState(24);
  const [batRigid, setBatRigid] = useState(72);
  const [glForce, setGlForce] = useState(18);
  const [glWill, setGlWill] = useState(86);
  const [boomR, setBoomR] = useState(2.5);
  const [cybShield, setCybShield] = useState(10);
  const [cybBat, setCybBat] = useState(80);
  const [aquaDepth, setAquaDepth] = useState(6500);
  const [aquaSpeed, setAquaSpeed] = useState(22);
  const [wwTension, setWwTension] = useState(2200);
  const [wwImp, setWwImp] = useState(450);
  const [wwMs, setWwMs] = useState(16);
  const [dmBeta, setDmBeta] = useState(88);
  const [dmN, setDmN] = useState(1.33);
  const [dmEv, setDmEv] = useState(120);
  const [krHl, setKrHl] = useState(0.5);
  const [krDist, setKrDist] = useState(1.8);
  const [krPb, setKrPb] = useState(3);

  const flash = useMemo(() => calculateFlashSpeedForce(flashBeta), [flashBeta]);
  const superman = useMemo(() => calculateSupermanSolar(starTempK, sunExposure), [starTempK, sunExposure]);
  const batman = useMemo(() => calculateBatmanCape(batH, batV, batRigid), [batH, batV, batRigid]);
  const lantern = useMemo(() => calculateGreenLantern(glForce, glWill), [glForce, glWill]);
  const cyborg = useMemo(() => calculateCyborgBoomTube(boomR, cybShield, cybBat), [boomR, cybShield, cybBat]);
  const aquaman = useMemo(() => calculateAquamanTrench(aquaDepth, aquaSpeed), [aquaDepth, aquaSpeed]);
  const wonder = useMemo(() => calculateWonderWomanLasso(wwTension, wwImp, wwMs), [wwTension, wwImp, wwMs]);
  const manhattan = useMemo(() => calculateDrManhattan(dmBeta, dmN, dmEv), [dmBeta, dmN, dmEv]);
  const kryptonite = useMemo(() => calculateKryptoniteDecay(krHl, krDist, krPb), [krHl, krDist, krPb]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let visible = true;
    const stopVis = observeOffscreenVisibility(canvas, (v) => { visible = v; });
    let raf = 0;
    let lastTs = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;
      if (isPlaying && !reduceMotion) raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (isPlaying && !reduceMotion) tRef.current += 1.4 * dt;
      const vp = setupHiDpiCanvas(canvas, 680, 340);
      if (!vp) return;
      renderDcUniverseFrame({
        ctx: vp.ctx, w: vp.width, h: vp.height, t: tRef.current, tab,
        flash, flashBetaPct: flashBeta, superman, starTempK, batman, batRigidPct: batRigid,
        lantern, lanternForceN: glForce, cyborg, aquaman, aquaDepthM: aquaDepth,
        wonder, manhattan, kryptonite, kryptPbCm: krPb,
      });
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); stopVis(); };
  }, [tab, isPlaying, reduceMotion, flash, flashBeta, superman, starTempK, batman, batRigid, lantern, glForce, cyborg, aquaman, aquaDepth, wonder, manhattan, kryptonite, krPb]);

  const activeMeta = DC_TABS.find((x) => x.id === tab) ?? DC_TABS[0];

  return (
    <div className="space-y-5">
      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <CloudLightning className="w-4 h-4 text-amber-300" />
            <span className="text-xs font-mono font-semibold text-white">DC Universe Real-Physics Hub</span>
            <span className="px-2 py-0.5 bg-canvas-sub border border-black text-[10px] font-mono text-sky-400">9 Themed CAD Simulators</span>
          </div>
          <FidelityBadge type="TOY" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-xs font-mono">
          {DC_TABS.map((t) => {
            const active = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`p-2.5 border-2 border-black text-left cursor-pointer transition-colors flex flex-col gap-1 ${
                  active ? 'text-black font-semibold shadow-[2px_2px_0px_#000]' : 'bg-canvas-sub text-text-secondary hover:text-white hover:bg-canvas-raised'
                }`}
                style={active ? { backgroundColor: t.accent } : undefined}
              >
                <span className="inline-flex items-center gap-1.5 text-[10px] opacity-95">
                  <UniverseEmblem id={t.emblem} className="w-4 h-4 shrink-0" />
                  <span>{t.hero}</span>
                </span>
                <span className="text-[11px] leading-tight">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <Eli5Card betContextId="dc-universe" title={`ELI5: ${activeMeta.hero} — ${activeMeta.label}`} analogy={activeMeta.analogy} citationLabel={`${activeMeta.hero} · Real-Physics Analogue (@cern-x/sim-core/dcUniverse)`} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase" style={{ color: activeMeta.accent }}>{activeMeta.hero}</span>
            <FidelityBadge type="ANALYTIC" />
          </div>

          {tab === 'flash-imp' && (
            <ThresholdSlider label="Running Speed (% of Light c)" value={flashBeta} min={1} max={99.99} step={0.5} unit="% c" onChange={setFlashBeta} thresholdValue={99} thresholdLabel="IMP" zones={[{ upTo: 99.99, label: flash.regime, tone: flash.beta >= 0.99 ? 'critical' : 'discovery', meaning: `γ = ${flash.gamma.toFixed(2)} · Time slows to ${(flash.timeDilationFrac * 100).toFixed(1)}%.` }]} />
          )}
          {tab === 'superman-solar' && (<>
            <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
              <button type="button" onClick={() => setStarTempK(3400)} className="py-1.5 border border-black bg-canvas-sub hover:bg-red-500 hover:text-black font-bold cursor-pointer">Red Sun</button>
              <button type="button" onClick={() => setStarTempK(5778)} className="py-1.5 border border-black bg-canvas-sub hover:bg-amber-300 hover:text-black font-bold cursor-pointer">Yellow Sun</button>
              <button type="button" onClick={() => setStarTempK(14000)} className="py-1.5 border border-black bg-canvas-sub hover:bg-sky-400 hover:text-black font-bold cursor-pointer">Blue Giant</button>
            </div>
            <ThresholdSlider label="Star Surface Temperature" value={starTempK} min={2500} max={18000} step={200} unit="K" onChange={setStarTempK} zones={[{ upTo: 18000, label: superman.starTypeLabel, tone: 'discovery', meaning: `Peak λ = ${Math.round(superman.peakWavelengthNm)} nm.` }]} />
            <ThresholdSlider label="Solar Exposure Multiplier" value={sunExposure} min={0.2} max={2.0} step={0.1} unit="×" onChange={setSunExposure} zones={[{ upTo: 2, label: `${superman.powerMultiplier.toFixed(2)}× Earth`, tone: 'nominal', meaning: `Heat vision ≈ ${Math.round(superman.heatVisionTempK)} K.` }]} />
          </>)}
          {tab === 'batman-cape' && (<>
            <ThresholdSlider label="Drop Building Height" value={batH} min={10} max={200} step={5} unit="m" onChange={setBatH} zones={[{ upTo: 200, label: `Range ${Math.round(batman.glideRangeM)} m`, tone: 'nominal', meaning: `Glide L/D = ${batman.glideRatioLD.toFixed(2)}.` }]} />
            <ThresholdSlider label="Forward Airspeed" value={batV} min={8} max={50} step={1} unit="m/s" onChange={setBatV} zones={[{ upTo: 50, label: batman.regime, tone: batman.safeLanding ? 'nominal' : 'critical', meaning: `Sink rate = ${batman.sinkRateMs.toFixed(1)} m/s.` }]} />
            <ThresholdSlider label="Memory-Cloth Rigidity" value={batRigid} min={10} max={100} step={2} unit="%" onChange={setBatRigid} zones={[{ upTo: 100, label: 'Wing Lock', tone: 'discovery', meaning: 'Stiffer cape improves glide.' }]} />
          </>)}
          {tab === 'green-lantern' && (<>
            <ThresholdSlider label="Construct Force" value={glForce} min={1} max={100} step={1} unit="N" onChange={setGlForce} zones={[{ upTo: 100, label: `${(lantern.requiredLaserMw / 1000).toFixed(2)} GW`, tone: 'discovery', meaning: '300 MW of light per 1 Newton!' }]} />
            <ThresholdSlider label="Willpower / Ring Charge" value={glWill} min={10} max={100} step={2} unit="%" onChange={setGlWill} zones={[{ upTo: 100, label: lantern.regime, tone: lantern.ringChargeHrs < 1 ? 'critical' : 'nominal', meaning: `Reserve ≈ ${lantern.ringChargeHrs.toFixed(1)} h.` }]} />
          </>)}
          {tab === 'cyborg-boom' && (<>
            <ThresholdSlider label="Boom Tube Radius" value={boomR} min={0.5} max={6} step={0.1} unit="m" onChange={setBoomR} thresholdValue={1.5} thresholdLabel="Open" zones={[{ upTo: 6, label: `${cyborg.boomEnergyGj.toFixed(1)} GJ`, tone: 'discovery', meaning: cyborg.regime }]} />
            <ThresholdSlider label="Faraday Armor Thickness" value={cybShield} min={1} max={20} step={1} unit="mm" onChange={setCybShield} zones={[{ upTo: 20, label: `${cyborg.empShieldDb.toFixed(0)} dB EMP`, tone: 'nominal', meaning: 'Blocks electromagnetic pulse.' }]} />
            <ThresholdSlider label="Mother Box Power %" value={cybBat} min={10} max={100} step={5} unit="%" onChange={setCybBat} zones={[{ upTo: 100, label: `${Math.round(cyborg.servoTorqueNm)} N·m`, tone: 'nominal', meaning: 'Drives bionic actuator torque.' }]} />
          </>)}
          {tab === 'aquaman-trench' && (<>
            <ThresholdSlider label="Ocean Depth" value={aquaDepth} min={0} max={11000} step={250} unit="m" onChange={setAquaDepth} thresholdValue={6000} thresholdLabel="Hadal" zones={[{ upTo: 11000, label: aquaman.regime, tone: aquaDepth >= 6000 ? 'critical' : 'discovery', meaning: `${Math.round(aquaman.pressureBar)} bar pressure.` }]} />
            <ThresholdSlider label="Swim Velocity" value={aquaSpeed} min={2} max={42} step={2} unit="m/s" onChange={setAquaSpeed} zones={[{ upTo: 42, label: `Drag ${Math.round(aquaman.dragForceN)} N`, tone: 'nominal', meaning: `Sound = ${Math.round(aquaman.soundSpeedMs)} m/s.` }]} />
          </>)}
          {tab === 'wonder-woman' && (<>
            <ThresholdSlider label="Lasso Tension" value={wwTension} min={100} max={5000} step={100} unit="N" onChange={setWwTension} zones={[{ upTo: 5000, label: `${Math.round(wonder.waveSpeedMs)} m/s`, tone: 'discovery', meaning: wonder.regime }]} />
            <ThresholdSlider label="Incoming Impulse" value={wwImp} min={20} max={1800} step={20} unit="N·s" onChange={setWwImp} zones={[{ upTo: 1800, label: `${wonder.impulsePeakKn.toFixed(1)} kN`, tone: 'caution', meaning: 'Divided by contact duration.' }]} />
            <ThresholdSlider label="Bracelet Contact Time" value={wwMs} min={2} max={90} step={2} unit="ms" onChange={setWwMs} zones={[{ upTo: 90, label: `${wonder.dissipationPct.toFixed(0)}% damp`, tone: 'nominal', meaning: 'Longer time lowers peak G.' }]} />
          </>)}
          {tab === 'dr-manhattan' && (<>
            <ThresholdSlider label="Particle Speed (% of c)" value={dmBeta} min={20} max={99.5} step={0.5} unit="% c" onChange={setDmBeta} zones={[{ upTo: 99.5, label: manhattan.regime, tone: manhattan.emittingBlueGlow ? 'discovery' : 'nominal', meaning: `Cherenkov θ = ${manhattan.cherenkovAngleDeg.toFixed(1)}°.` }]} />
            <ThresholdSlider label="Medium Refractive Index (n)" value={dmN} min={1.001} max={2.0} step={0.01} unit="n" onChange={setDmN} zones={[{ upTo: 2, label: `β_th = ${manhattan.cherenkovThresholdBeta.toFixed(3)}`, tone: 'nominal', meaning: 'Water ≈ 1.33 · Glass ≈ 1.5.' }]} />
            <ThresholdSlider label="Atomic Dissociation Energy" value={dmEv} min={5} max={800} step={10} unit="eV" onChange={setDmEv} zones={[{ upTo: 800, label: dmEv >= 13.6 ? 'IONIZED' : 'BOUND', tone: 'caution', meaning: 'Hydrogen ionizes at 13.6 eV.' }]} />
          </>)}
          {tab === 'kryptonite-decay' && (<>
            <ThresholdSlider label="Elapsed Half-Lives" value={krHl} min={0} max={6} step={0.1} unit="t₁/₂" onChange={setKrHl} zones={[{ upTo: 6, label: `${kryptonite.remainingPct.toFixed(1)}% left`, tone: 'nominal', meaning: 'Exponential decay law.' }]} />
            <ThresholdSlider label="Distance from Source" value={krDist} min={0.3} max={12} step={0.2} unit="m" onChange={setKrDist} zones={[{ upTo: 12, label: '1/r² Law', tone: 'discovery', meaning: `Dose = ${kryptonite.doseMsvHr.toFixed(1)} mSv/h.` }]} />
            <ThresholdSlider label="Lead Shield Thickness" value={krPb} min={0} max={12} step={0.5} unit="cm" onChange={setKrPb} thresholdValue={4} thresholdLabel="Shielded" zones={[{ upTo: 12, label: kryptonite.regime, tone: kryptonite.doseMsvHr >= 50 ? 'critical' : 'nominal', meaning: `${kryptonite.shieldAttenPct.toFixed(0)}% attenuated.` }]} />
          </>)}

          <div className="p-3 bg-canvas-sub border border-black"><MathFormula tex={activeMeta.tex} displayMode /></div>
        </div>

        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
          <div className="flex items-center justify-between border-b border-black pb-2 text-xs font-mono">
            <span className="text-white font-semibold flex items-center gap-1.5">
              <UniverseEmblem id={activeMeta.emblem} className="w-4 h-4" />
              <span>{activeMeta.hero}: {activeMeta.label}</span>
            </span>
            <button type="button" onClick={() => setIsPlaying((p) => !p)} className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-white border border-black cursor-pointer inline-flex items-center gap-1">
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          </div>
          <div className="border-2 border-black bg-[#03060D] overflow-hidden"><canvas ref={canvasRef} className="w-full h-auto block" /></div>
        </div>
      </div>
    </div>
  );
};
