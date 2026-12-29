'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  calculateCaptainMarvelPhoton,
  calculateCyclopsOptic,
  calculateDocOckFusion,
  calculateHelicarrierLift,
  calculateQuicksilverMach,
  calculateScarletWitchHex,
  calculateSilverSurfer,
  calculateSlingRingPortal,
  calculateSpiderWebSwing,
  calculateWolverineAdamantium,
  type McuPack2Id,
} from '@cern-x/sim-core';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { MathFormula } from '@/components/ui/MathFormula';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { useGlobalStore } from '@/lib/store';
import { observeOffscreenVisibility, setupHiDpiCanvas } from '@/lib/cernVisuals';
import { renderMcuPack2Frame } from './mcuPack2Renderer2D';
import { Pause, Play, Sparkles } from 'lucide-react';

const META: Record<McuPack2Id, { title: string; hero: string; accent: string; analogy: string; tex: string }> = {
  'spider-web': { title: 'Spider-Man Web Shooters & Pendulum Swing', hero: 'Spider-Man', accent: '#FF1744', analogy: 'A swinging web line carries both body weight and extra centripetal force (mv²/L). Real dragline spider silk fails around 1.5 GPa!', tex: 'T = mg\\cos\\theta + \\frac{mv^2}{L}, \\qquad \\sigma = \\frac{T}{A} \\le 1.5\\text{ GPa}' },
  'sling-ring': { title: 'Dr. Strange Sling Ring & Entropy Rewind', hero: 'Doctor Strange', accent: '#FFB300', analogy: 'A portal bends light like a tiny gravitational lens; rewinding a shattered apple fights Boltzmann entropy across astronomical Poincaré recurrence times.', tex: '\\Delta\\theta = \\frac{4GM}{c^2 b}, \\qquad S = k_B \\ln \\Omega' },
  'silver-surfer': { title: 'Silver Surfer Cosmic Sail & Doppler Shift', hero: 'Silver Surfer', accent: '#7DD3FC', analogy: 'Pure sunlight pushes reflective surfaces with radiation pressure (2I/c), while approaching light speed blueshifts starlight straight into X-rays!', tex: 'P = \\frac{2I}{c}, \\qquad \\gamma = \\frac{1}{\\sqrt{1-\\beta^2}}, \\qquad \\sqrt{\\frac{1+\\beta}{1-\\beta}}' },
  'cyclops-optic': { title: 'Cyclops Ruby-Quartz Visor & Single-Slit Beam', hero: 'Cyclops', accent: '#EF4444', analogy: 'Narrowing a laser visor increases diffraction spread (λ/d) while widening it concentrates megawatts onto a pinpoint!', tex: '\\theta \\approx \\frac{\\lambda}{d}, \\qquad F_{\\text{recoil}} = \\frac{P}{c}' },
  'wolverine-adamantium': { title: 'Wolverine Adamantium Claws & Fracture Mechanics', hero: 'Wolverine', accent: '#FACC15', analogy: 'Sharp microscopic tips multiply stress massively — only ultra-high fracture toughness (K_Ic) prevents brittle cracks.', tex: 'K_I = \\sigma\\sqrt{\\pi a}, \\qquad K_I < K_{Ic}' },
  'scarlet-witch': { title: 'Scarlet Witch Chaos Hex & Higgs Potential', hero: 'Scarlet Witch', accent: '#EC4899', analogy: 'Like spontaneous symmetry breaking in particle physics, tipping a Mexican-hat potential slides the vacuum into a whole new state!', tex: 'V(\\phi) = -\\mu^2\\phi^2 + \\lambda\\phi^4' },
  'quicksilver-mach': { title: 'Quicksilver Mach-10 Sprint & Aero Heating', hero: 'Quicksilver', accent: '#38BDF8', analogy: 'Sprinting past Mach 1 slams air molecules so hard they create boom cones and nose-cone furnace temperatures (T₀ = T[1 + 0.2M²]).', tex: 'T_0 = T(1 + 0.2M^2), \\qquad KE = \\tfrac{1}{2}mv^2' },
  'captain-marvel': { title: 'Captain Marvel Binary Photon Overdrive', hero: 'Captain Marvel', accent: '#FBBF24', analogy: 'Absorbed electromagnetic energy drives blistering blackbody radiance (σT⁴) and intense Cherenkov-blue plasma thrust!', tex: 'j^* = \\sigma T^4, \\qquad F = \\dot{m}v_e' },
  helicarrier: { title: 'S.H.I.E.L.D. Helicarrier 4-Rotor Hover Physics', hero: 'S.H.I.E.L.D.', accent: '#00E5FF', analogy: 'Momentum theory shows hovering a 100,000-tonne ship needs gigawatts — more than dozens of power plants combined!', tex: 'P = \\frac{T^{3/2}}{\\sqrt{2\\rho A}}, \\qquad DL = \\frac{T}{A}' },
  'doc-ock-fusion': { title: 'Doc Ock Tritium Sun & PID Robotic Pinch', hero: 'Doctor Octopus', accent: '#F97316', analogy: 'Holding a miniature fusion star requires intense magnetic pinch fields and split-second PID feedback control before plasma escapes!', tex: 'P_{\\text{mag}} = \\frac{B^2}{2\\mu_0}, \\qquad Q = \\frac{P_{\\text{fus}}}{P_{\\text{in}}}' },
};

export const McuPack2Lab: React.FC<{ techId: McuPack2Id }> = ({ techId }) => {
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [isPlaying, setIsPlaying] = useState(true);

  const [webMm, setWebMm] = useState(2.2);
  const [swingLenM, setSwingLenM] = useState(28);
  const [dropM, setDropM] = useState(14);
  const [slingR, setSlingR] = useState(2.2);
  const [slingSpin, setSlingSpin] = useState(11);
  const [slingRewind, setSlingRewind] = useState(30);
  const [surferBeta, setSurferBeta] = useState(72);
  const [surferFlux, setSurferFlux] = useState(2e6);
  const [cycPower, setCycPower] = useState(28);
  const [cycSlit, setCycSlit] = useState(6);
  const [cycOpen, setCycOpen] = useState(48);
  const [wolvKn, setWolvKn] = useState(140);
  const [wolvTip, setWolvTip] = useState(45);
  const [wolvAlloy, setWolvAlloy] = useState(88);
  const [hexPhi, setHexPhi] = useState(0.9);
  const [hexMu, setHexMu] = useState(1.4);
  const [hexLam, setHexLam] = useState(0.8);
  const [qsMach, setQsMach] = useState(6.2);
  const [marvMw, setMarvMw] = useState(180);
  const [marvPct, setMarvPct] = useState(75);
  const [heliKt, setHeliKt] = useState(65);
  const [heliDia, setHeliDia] = useState(18);
  const [ockMw, setOckMw] = useState(95);
  const [ockB, setOckB] = useState(10.5);
  const [ockPid, setOckPid] = useState(1.2);

  const spider = useMemo(() => calculateSpiderWebSwing(webMm, swingLenM, dropM), [webMm, swingLenM, dropM]);
  const sling = useMemo(() => calculateSlingRingPortal(slingR, slingSpin, slingRewind), [slingR, slingSpin, slingRewind]);
  const surfer = useMemo(() => calculateSilverSurfer(surferBeta, surferFlux), [surferBeta, surferFlux]);
  const cyclops = useMemo(() => calculateCyclopsOptic(cycPower, cycSlit, cycOpen), [cycPower, cycSlit, cycOpen]);
  const wolverine = useMemo(() => calculateWolverineAdamantium(wolvKn, wolvTip, wolvAlloy), [wolvKn, wolvTip, wolvAlloy]);
  const scarlet = useMemo(() => calculateScarletWitchHex(hexPhi, hexMu, hexLam), [hexPhi, hexMu, hexLam]);
  const quicksilver = useMemo(() => calculateQuicksilverMach(qsMach), [qsMach]);
  const marvel = useMemo(() => calculateCaptainMarvelPhoton(marvMw, marvPct), [marvMw, marvPct]);
  const heli = useMemo(() => calculateHelicarrierLift(heliKt, heliDia), [heliKt, heliDia]);
  const docOck = useMemo(() => calculateDocOckFusion(ockMw, ockB, ockPid), [ockMw, ockB, ockPid]);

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
      renderMcuPack2Frame({
        ctx: vp.ctx, w: vp.width, h: vp.height, t: tRef.current, tab: techId,
        spider, spiderDropM: dropM, spiderLenM: swingLenM,
        sling, slingRadiusM: slingR,
        surfer, surferBetaPct: surferBeta,
        cyclops, cyclopsOpenPct: cycOpen,
        wolverine, wolverineImpactKn: wolvKn,
        scarlet, scarletPhi: hexPhi, scarletMu: hexMu, scarletLam: hexLam,
        quicksilver, qsMach,
        marvel, marvelMw: marvMw,
        heli, heliKt,
        docOck, docOckMw: ockMw,
      });
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); stopVis(); };
  }, [techId, isPlaying, reduceMotion, spider, dropM, swingLenM, sling, slingR, surfer, surferBeta, cyclops, cycOpen, wolverine, wolvKn, scarlet, hexPhi, hexMu, hexLam, quicksilver, qsMach, marvel, marvMw, heli, heliKt, docOck, ockMw]);

  const meta = META[techId];

  return (
    <div className="space-y-4">
      <Eli5Card title={`ELI5: ${meta.title}`} analogy={meta.analogy} citationLabel={`${meta.hero} · @cern-x/sim-core/mcuPack2`} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase" style={{ color: meta.accent }}>{meta.hero}</span>
            <FidelityBadge type="ANALYTIC" />
          </div>

          {techId === 'spider-web' && (<>
            <ThresholdSlider label="Web Line Diameter" value={webMm} min={0.5} max={6} step={0.1} unit="mm" onChange={setWebMm} zones={[{ upTo: 6, label: spider.regime, tone: spider.breaksSilk ? 'critical' : 'nominal', meaning: `Stress = ${spider.stressGpa.toFixed(2)} GPa.` }]} />
            <ThresholdSlider label="Swing Rope Length" value={swingLenM} min={10} max={55} step={1} unit="m" onChange={setSwingLenM} zones={[{ upTo: 55, label: `Range ${spider.releaseRangeM.toFixed(1)} m`, tone: 'discovery', meaning: 'Longer radius eases centripetal load.' }]} />
            <ThresholdSlider label="Drop Height" value={dropM} min={2} max={40} step={1} unit="m" onChange={setDropM} zones={[{ upTo: 40, label: `${spider.swingSpeedMs.toFixed(1)} m/s`, tone: 'nominal', meaning: `Peak tension = ${spider.tensionKn.toFixed(2)} kN.` }]} />
          </>)}
          {techId === 'sling-ring' && (<>
            <ThresholdSlider label="Portal Throat Radius" value={slingR} min={0.6} max={8} step={0.2} unit="m" onChange={setSlingR} zones={[{ upTo: 8, label: `${sling.portalEnergyTj.toFixed(1)} TJ`, tone: 'discovery', meaning: `Lensing = ${sling.lensingAngleDeg.toFixed(0)}°.` }]} />
            <ThresholdSlider label="Spark Spin Velocity" value={slingSpin} min={2} max={20} step={1} unit="rad/s" onChange={setSlingSpin} thresholdValue={6} thresholdLabel="Lock Portal" zones={[{ upTo: 20, label: sling.regime, tone: sling.stable ? 'nominal' : 'caution', meaning: 'Spin maintains aperture stability.' }]} />
            <ThresholdSlider label="Time-Stone Entropy Rewind" value={slingRewind} min={0} max={100} step={5} unit="%" onChange={setSlingRewind} zones={[{ upTo: 100, label: `10^${Math.round(sling.recurrenceLog10Yr)} yr`, tone: 'discovery', meaning: 'Poincaré recurrence scale.' }]} />
          </>)}
          {techId === 'silver-surfer' && (<>
            <ThresholdSlider label="Speed (% of Light c)" value={surferBeta} min={10} max={99.5} step={0.5} unit="% c" onChange={setSurferBeta} zones={[{ upTo: 99.5, label: `γ = ${surfer.gamma.toFixed(2)}`, tone: 'discovery', meaning: `Blueshift = ${surfer.dopplerBlueshift.toFixed(2)}×.` }]} />
            <ThresholdSlider label="Solar Photon Flux" value={surferFlux} min={1000} max={2e7} step={500000} unit="W/m²" onChange={setSurferFlux} zones={[{ upTo: 2e7, label: `${surfer.sailForceKn.toFixed(3)} kN`, tone: 'nominal', meaning: 'Reflective radiation pressure 2I/c.' }]} />
          </>)}
          {techId === 'cyclops-optic' && (<>
            <ThresholdSlider label="Beam Power" value={cycPower} min={2} max={80} step={2} unit="MW" onChange={setCycPower} zones={[{ upTo: 80, label: cyclops.regime, tone: 'discovery', meaning: `Recoil = ${cyclops.photonRecoilN.toFixed(3)} N.` }]} />
            <ThresholdSlider label="Visor Slit Width" value={cycSlit} min={1} max={20} step={0.5} unit="mm" onChange={setCycSlit} zones={[{ upTo: 20, label: `${cyclops.divergenceMrad.toFixed(2)} mrad`, tone: 'nominal', meaning: 'Wider slit lowers diffraction spread.' }]} />
            <ThresholdSlider label="Visor Open %" value={cycOpen} min={5} max={100} step={5} unit="%" onChange={setCycOpen} zones={[{ upTo: 100, label: `${cyclops.spotDiameterCm.toFixed(1)} cm spot`, tone: 'caution', meaning: `Delivered = ${cyclops.beamPowerMw.toFixed(1)} MW.` }]} />
          </>)}
          {techId === 'wolverine-adamantium' && (<>
            <ThresholdSlider label="Impact Load" value={wolvKn} min={10} max={400} step={10} unit="kN" onChange={setWolvKn} zones={[{ upTo: 400, label: wolverine.regime, tone: wolverine.cracks ? 'critical' : 'nominal', meaning: `K_I = ${wolverine.stressIntensityK.toFixed(0)}.` }]} />
            <ThresholdSlider label="Claw Tip Radius" value={wolvTip} min={5} max={400} step={5} unit="μm" onChange={setWolvTip} zones={[{ upTo: 400, label: 'Stress Focus', tone: 'caution', meaning: 'Sharper tips concentrate crack stress.' }]} />
            <ThresholdSlider label="Alloy Purity %" value={wolvAlloy} min={10} max={100} step={2} unit="%" onChange={setWolvAlloy} zones={[{ upTo: 100, label: `Skel ${wolverine.skeletonMassKg.toFixed(0)} kg`, tone: 'nominal', meaning: `Sprint cost +${wolverine.sprintPenaltyPct.toFixed(0)}%.` }]} />
          </>)}
          {techId === 'scarlet-witch' && (<>
            <ThresholdSlider label="Vacuum Field φ" value={hexPhi} min={-2} max={2} step={0.1} unit="φ" onChange={setHexPhi} zones={[{ upTo: 2, label: scarlet.regime, tone: 'discovery', meaning: `Tunnel prob = ${scarlet.tunnelProbPct.toFixed(0)}%.` }]} />
            <ThresholdSlider label="Symmetry Depth μ²" value={hexMu} min={0.2} max={2.5} step={0.1} unit="μ²" onChange={setHexMu} zones={[{ upTo: 2.5, label: 'Well Depth', tone: 'nominal', meaning: 'Deepens broken-symmetry minima.' }]} />
            <ThresholdSlider label="Quartic Coupling λ" value={hexLam} min={0.2} max={2} step={0.1} unit="λ" onChange={setHexLam} zones={[{ upTo: 2, label: `V=${scarlet.potentialV.toFixed(2)}`, tone: 'caution', meaning: 'Controls outer wall steepness.' }]} />
          </>)}
          {techId === 'quicksilver-mach' && (
            <ThresholdSlider label="Sprint Speed (Mach)" value={qsMach} min={0.5} max={12} step={0.1} unit="M" onChange={setQsMach} thresholdValue={5} thresholdLabel="Hypersonic" zones={[{ upTo: 12, label: quicksilver.regime, tone: qsMach >= 5 ? 'critical' : 'nominal', meaning: `Stagnation T₀ = ${Math.round(quicksilver.stagnationTempK)} K.` }]} />
          )}
          {techId === 'captain-marvel' && (<>
            <ThresholdSlider label="Absorbed Energy" value={marvMw} min={10} max={500} step={10} unit="MW" onChange={setMarvMw} zones={[{ upTo: 500, label: marvel.regime, tone: 'discovery', meaning: `Binary T = ${Math.round(marvel.binaryTempK)} K.` }]} />
            <ThresholdSlider label="Core Charge %" value={marvPct} min={10} max={100} step={5} unit="%" onChange={setMarvPct} thresholdValue={60} thresholdLabel="Cherenkov" zones={[{ upTo: 100, label: marvel.cherenkovGlow ? 'GLOW ACTIVE' : 'CHARGING', tone: 'nominal', meaning: `Thrust = ${marvel.jetThrustKn.toFixed(2)} kN.` }]} />
          </>)}
          {techId === 'helicarrier' && (<>
            <ThresholdSlider label="Carrier Mass" value={heliKt} min={10} max={200} step={5} unit="kt" onChange={setHeliKt} zones={[{ upTo: 200, label: heli.regime, tone: heli.feasibleConventional ? 'nominal' : 'critical', meaning: `Hover power = ${heli.requiredHoverPowerGw.toFixed(2)} GW.` }]} />
            <ThresholdSlider label="Rotor Diameter" value={heliDia} min={6} max={32} step={1} unit="m" onChange={setHeliDia} zones={[{ upTo: 32, label: `${heli.diskLoadingKpa.toFixed(1)} kPa`, tone: 'discovery', meaning: `Fuel burn = ${Math.round(heli.jetFuelTonnesPerHr).toLocaleString()} t/hr.` }]} />
          </>)}
          {techId === 'doc-ock-fusion' && (<>
            <ThresholdSlider label="Tritium Core Power" value={ockMw} min={10} max={240} step={5} unit="MW" onChange={setOckMw} zones={[{ upTo: 240, label: `Q=${docOck.fusionGainQ.toFixed(2)}`, tone: 'discovery', meaning: `Temp = ${Math.round(docOck.plasmaTempMk)} MK.` }]} />
            <ThresholdSlider label="Magnetic Pinch Field" value={ockB} min={2} max={18} step={0.5} unit="T" onChange={setOckB} thresholdValue={5.5} thresholdLabel="Pinch Lock" zones={[{ upTo: 18, label: docOck.regime, tone: docOck.contained ? 'nominal' : 'critical', meaning: 'Holds ionized plasma off walls.' }]} />
            <ThresholdSlider label="Arm PID Damping" value={ockPid} min={0.2} max={2} step={0.1} unit="ζ" onChange={setOckPid} zones={[{ upTo: 2, label: `Margin ${docOck.pidMarginPct.toFixed(0)}%`, tone: 'nominal', meaning: 'Higher damping cuts oscillation.' }]} />
          </>)}

          <div className="p-3 bg-canvas-sub border border-black"><MathFormula tex={meta.tex} displayMode /></div>
        </div>
        <div className="lg:col-span-7 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
          <div className="flex items-center justify-between border-b border-black pb-2 text-xs font-mono">
            <span className="text-white font-semibold flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" style={{ color: meta.accent }} /><span>{meta.title}</span></span>
            <button type="button" onClick={() => setIsPlaying((p) => !p)} className="px-2.5 py-1 bg-canvas-sub hover:bg-canvas-raised text-white border border-black cursor-pointer inline-flex items-center gap-1">
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-300" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}<span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          </div>
          <div className="border-2 border-black bg-[#03060D] overflow-hidden"><canvas ref={canvasRef} className="w-full h-auto block" /></div>
        </div>
      </div>
    </div>
  );
};
