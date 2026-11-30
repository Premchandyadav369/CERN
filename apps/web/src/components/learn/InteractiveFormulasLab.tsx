'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  calculateFromTotalEnergy,
  PROTON_MASS_GEV,
  LHC_BENDING_RADIUS_M,
  calculateRequiredDipoleField,
  calculateInstantaneousLuminosity,
} from '@cern-x/sim-core';
import { MathFormula } from '@/components/ui/MathFormula';
import { ThresholdSlider } from '@/components/ui/ThresholdSlider';
import { ArrowRight, Lightbulb } from 'lucide-react';

export const InteractiveFormulasLab: React.FC = () => {
  // 1. Relativistic Speed & Mass (E = gamma * m * c^2)
  const [relEnergyGev, setRelEnergyGev] = useState<number>(6800);
  const relState = calculateFromTotalEnergy(relEnergyGev, PROTON_MASS_GEV);

  // 2. Magnetic Rigidity (B = p / (0.2998 * q * rho))
  const [magEnergyGev, setMagEnergyGev] = useState<number>(6800);
  const magRel = calculateFromTotalEnergy(magEnergyGev, PROTON_MASS_GEV);
  const dipoleB = calculateRequiredDipoleField(magRel.momentumGevC, LHC_BENDING_RADIUS_M, 1);

  // 3. Luminosity (L ~ 1 / beta*)
  const [betaStarCm, setBetaStarCm] = useState<number>(30);
  const lumiVal = calculateInstantaneousLuminosity({
    n1: 1.15e11,
    n2: 1.15e11,
    numberOfBunches: 2748,
    revolutionFrequencyHz: 11245,
    gamma: 7249,
    normalizedEmittanceM: 2.2e-6,
    betaStarM: betaStarCm / 100,
  });

  // 4. Invariant Mass M = sqrt(2 * E1 * E2 * (1 - cos(theta))) for massless photons
  const [photonAngleDeg, setPhotonAngleDeg] = useState<number>(180);
  const photonE = 62.625; // GeV each -> 125.25 GeV at 180 deg
  const angleRad = (photonAngleDeg * Math.PI) / 180;
  const invariantMassGev = Math.sqrt(Math.max(0, 2 * photonE * photonE * (1 - Math.cos(angleRad))));

  // 5. Asimov 5-Sigma Discovery Z0
  const [signalEvents, setSignalEvents] = useState<number>(58);
  const bgEvents = 100;
  const z0 = Math.sqrt(
    Math.max(0, 2 * ((signalEvents + bgEvents) * Math.log(1 + signalEvents / bgEvents) - signalEvents))
  );

  // 6. Neutrino Oscillation Probability
  const [baselineKm, setBaselineKm] = useState<number>(732);
  const deltaM2 = 2.51e-3; // eV^2
  const nuEnergyGev = 2.0; // GeV
  const sin2Theta = 0.99;
  const oscPhase = (1.267 * deltaM2 * baselineKm) / nuEnergyGev;
  const oscProb = sin2Theta * Math.pow(Math.sin(oscPhase), 2) * 100;

  return (
    <div className="space-y-5">
      {/* Intro Banner */}
      <div className="p-4 bg-amber-300 text-black border-2 border-black shadow-[4px_4px_0px_#000] space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-black text-amber-300 font-mono text-[11px] font-semibold">
          <Lightbulb className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Interactive Formula Playground (ELI5 + Live Math)</span>
        </div>
        <p className="text-xs sm:text-sm font-sans font-medium leading-relaxed">
          You don&apos;t need to memorize equations to understand particle physics. Drag any slider below to see what
          each famous equation actually does in real life—with live threshold warnings and plain-English meanings.
        </p>
      </div>

      {/* 6 Interactive Formula Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. Einstein's Speed Limit & Mass-Energy */}
        <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-display font-semibold text-white">
                1. Why Nothing Beats Light Speed
              </h3>
              <span className="text-[11px] font-mono text-cern-cyan">Relativity</span>
            </div>

            <div className="p-3 bg-canvas-sub border-2 border-black">
              <MathFormula tex="E = \gamma m c^2 \qquad \gamma = \frac{1}{\sqrt{1 - (v/c)^2}}" displayMode />
            </div>

            <div className="p-3 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans leading-relaxed">
              <strong className="text-amber-300 font-mono">ELI5:</strong> Imagine pushing a shopping cart that gets
              heavier the faster it rolls. Once a proton hits 99.99% of light speed, extra energy stops making it
              faster—instead it makes the proton act thousands of times heavier (<code className="text-white">γ</code>)!
            </div>

            <ThresholdSlider
              label="Proton Energy (E)"
              value={relEnergyGev}
              min={10}
              max={8000}
              step={50}
              unit="GeV"
              onChange={setRelEnergyGev}
              thresholdValue={6800}
              thresholdLabel="LHC 6.8 TeV"
              minLabel="10 GeV"
              maxLabel="8,000 GeV"
              zones={[
                {
                  upTo: 450,
                  label: 'Injector',
                  tone: 'discovery',
                  meaning: `Speed = ${(relState.beta * 100).toFixed(4)}% of light. Still noticeably below the cosmic speed limit.`,
                },
                {
                  upTo: 6800,
                  label: 'LHC Cruise',
                  tone: 'nominal',
                  meaning: `Speed is ${(relState.beta * 100).toFixed(7)}% of light, and relativistic mass γ jumps to ${relState.gamma.toFixed(0)}×!`,
                },
                {
                  upTo: 8000,
                  label: 'Ultra-Relativistic',
                  tone: 'caution',
                  meaning: `Speed barely budges (${(relState.beta * 100).toFixed(7)}% c), while γ hits ${relState.gamma.toFixed(0)}×!`,
                },
              ]}
            />

            {/* Mini Live Readout */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
              <div className="p-2 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">Speed (% of light c)</span>
                <span className="text-cern-cyan font-semibold">{(relState.beta * 100).toFixed(7)}%</span>
              </div>
              <div className="p-2 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">Relativistic Factor (γ)</span>
                <span className="text-white font-semibold">{relState.gamma.toFixed(1)}× heavier</span>
              </div>
            </div>
          </div>

          <Link
            href="/simulations?module=race"
            className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black"
          >
            <span>Open Relativistic Speed Race Simulator</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        {/* 2. Magnetic Rigidity & Steering */}
        <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-display font-semibold text-white">
                2. How Magnets Bend a Beam
              </h3>
              <span className="text-[11px] font-mono text-cern-cyan">Electromagnetism</span>
            </div>

            <div className="p-3 bg-canvas-sub border-2 border-black">
              <MathFormula tex="B = \frac{p}{0.2998 \, q \, \rho}" displayMode />
            </div>

            <div className="p-3 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans leading-relaxed">
              <strong className="text-amber-300 font-mono">ELI5:</strong> Think of swinging a heavy ball on a rope. A
              faster, heavier proton pulls harder outward, so the LHC needs stronger superconducting magnets (
              <code className="text-white">B</code> in Tesla) to keep it inside the 27 km tunnel!
            </div>

            <ThresholdSlider
              label="Beam Energy (E)"
              value={magEnergyGev}
              min={450}
              max={8500}
              step={50}
              unit="GeV"
              onChange={setMagEnergyGev}
              thresholdValue={7000}
              thresholdLabel="8.33 T Limit"
              minLabel="450 GeV"
              maxLabel="8,500 GeV"
              zones={[
                {
                  upTo: 6950,
                  label: 'Safe Magnet',
                  tone: 'nominal',
                  meaning: `Requires ${dipoleB.toFixed(2)} Tesla — safely below the 8.33 T superconducting limit.`,
                },
                {
                  upTo: 7200,
                  label: 'Design Ceiling',
                  tone: 'caution',
                  meaning: `Requires ${dipoleB.toFixed(2)} Tesla — right at the Nb-Ti magnet engineering limit!`,
                },
                {
                  upTo: 8500,
                  label: 'Magnet Quench',
                  tone: 'critical',
                  meaning: `Needs ${dipoleB.toFixed(2)} Tesla (> 8.33 T)! Magnets overheat and lose superconductivity.`,
                },
              ]}
            />

            <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
              <div className="p-2 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">Required Magnet Field</span>
                <span className={`font-semibold ${dipoleB > 8.33 ? 'text-red-400' : 'text-cern-cyan'}`}>
                  {dipoleB.toFixed(2)} T
                </span>
              </div>
              <div className="p-2 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">Fridge Comparison</span>
                <span className="text-white font-semibold">{Math.round(dipoleB / 0.005).toLocaleString()}× stronger</span>
              </div>
            </div>
          </div>

          <Link
            href="/simulations?module=lhc"
            className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black"
          >
            <span>Open LHC Dynamics Simulator</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        {/* 3. Collider Luminosity (Squeezing the Beam) */}
        <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-display font-semibold text-white">
                3. Squeezing Beams for More Hits
              </h3>
              <span className="text-[11px] font-mono text-cern-cyan">Luminosity</span>
            </div>

            <div className="p-3 bg-canvas-sub border-2 border-black">
              <MathFormula tex="\mathcal{L} = \frac{N_1 N_2 \, n_b \, f_{\text{rev}} \, \gamma}{4\pi \, \varepsilon_n \, \beta^*}" displayMode />
            </div>

            <div className="p-3 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans leading-relaxed">
              <strong className="text-amber-300 font-mono">ELI5:</strong> Trying to hit two marbles together in the dark
              is hard—unless you shrink the room! Making the focal squeeze (<code className="text-white">β*</code>)
              smaller packs protons tighter so way more collisions happen every second.
            </div>

            <ThresholdSlider
              label="Focal Squeeze (β*)"
              value={betaStarCm}
              min={15}
              max={150}
              step={5}
              unit="cm"
              onChange={setBetaStarCm}
              thresholdValue={30}
              thresholdLabel="30 cm Run 3"
              minLabel="15 cm Tight"
              maxLabel="150 cm Wide"
              zones={[
                {
                  upTo: 24,
                  label: 'HL-LHC Extreme',
                  tone: 'caution',
                  meaning: 'Ultra-tight squeeze! Needs crab cavities to keep angled bunches overlapping.',
                },
                {
                  upTo: 45,
                  label: 'Nominal Focus',
                  tone: 'nominal',
                  meaning: 'Sweet spot for Run 3: bright collisions without blinding the detector.',
                },
                {
                  upTo: 150,
                  label: 'Wide Beam',
                  tone: 'discovery',
                  meaning: 'Loose focus—protons mostly miss each other cleanly.',
                },
              ]}
            />

            <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
              <div className="p-2 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">Brightness (Luminosity)</span>
                <span className="text-cern-cyan font-semibold">{lumiVal.toExponential(2)} cm⁻²s⁻¹</span>
              </div>
              <div className="p-2 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">Beam Spot Width</span>
                <span className="text-white font-semibold">~{Math.round(16 * Math.sqrt(betaStarCm / 30))} µm</span>
              </div>
            </div>
          </div>

          <Link
            href="/simulations?module=crab"
            className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black"
          >
            <span>Open HL-LHC Crab Cavity Simulator</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        {/* 4. Invariant Mass (Finding Invisible Bosons) */}
        <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-display font-semibold text-white">
                4. Weighing Invisible Particles
              </h3>
              <span className="text-[11px] font-mono text-cern-cyan">Kinematics</span>
            </div>

            <div className="p-3 bg-canvas-sub border-2 border-black">
              <MathFormula tex="M = \sqrt{2 E_1 E_2 (1 - \cos\theta)}" displayMode />
            </div>

            <div className="p-3 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans leading-relaxed">
              <strong className="text-amber-300 font-mono">ELI5:</strong> A Higgs boson vanishes in a trillionth of a
              trillionth of a second! So scientists measure the energy and angle (<code className="text-white">θ</code>)
              of the two light particles flying out to work backward and weigh the invisible parent!
            </div>

            <ThresholdSlider
              label="Angle Between Photons (θ)"
              value={photonAngleDeg}
              min={15}
              max={180}
              step={5}
              unit="°"
              onChange={setPhotonAngleDeg}
              thresholdValue={180}
              thresholdLabel="180° Back-to-Back"
              minLabel="15° Narrow"
              maxLabel="180° Opposite"
              zones={[
                {
                  upTo: 110,
                  label: 'Low Mass',
                  tone: 'discovery',
                  meaning: `Photons fly close together → reconstructed parent mass is only ${invariantMassGev.toFixed(1)} GeV.`,
                },
                {
                  upTo: 165,
                  label: 'Z-Boson Region',
                  tone: 'caution',
                  meaning: `Wider opening angle → mass climbs to ${invariantMassGev.toFixed(1)} GeV.`,
                },
                {
                  upTo: 180,
                  label: 'Higgs Mass Peak',
                  tone: 'nominal',
                  meaning: `Back-to-back photons hit ${invariantMassGev.toFixed(2)} GeV — the exact Higgs boson mass!`,
                },
              ]}
            />

            <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
              <div className="p-2 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">Reconstructed Mass (M)</span>
                <span className="text-cern-cyan font-semibold">{invariantMassGev.toFixed(2)} GeV/c²</span>
              </div>
              <div className="p-2 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">Closest Known Boson</span>
                <span className="text-white font-semibold">
                  {Math.abs(invariantMassGev - 125.25) < 5
                    ? 'Higgs (125.25 GeV)'
                    : Math.abs(invariantMassGev - 91.19) < 8
                    ? 'Z⁰ Boson (91.2 GeV)'
                    : 'Continuum'}
                </span>
              </div>
            </div>
          </div>

          <Link
            href="/simulations?module=collision-director"
            className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black"
          >
            <span>Open 3D Collision Director</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        {/* 5. 5-Sigma Discovery Confidence */}
        <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-display font-semibold text-white">
                5. The 5-Sigma Discovery Rule
              </h3>
              <span className="text-[11px] font-mono text-cern-cyan">Statistics</span>
            </div>

            <div className="p-3 bg-canvas-sub border-2 border-black">
              <MathFormula tex="Z_0 = \sqrt{2\left((s+b)\ln\!\left(1 + \frac{s}{b}\right) - s\right)}" displayMode />
            </div>

            <div className="p-3 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans leading-relaxed">
              <strong className="text-amber-300 font-mono">ELI5:</strong> If you flip a coin and get 3 heads in a row,
              that&apos;s just luck. To prove a brand-new particle is real (and not cosmic static), physicists wait
              until the bump hits <code className="text-white">5σ</code>—meaning less than a 1-in-3.5-million chance of a fluke!
            </div>

            <ThresholdSlider
              label="Extra Signal Events (s) over 100 Noise"
              value={signalEvents}
              min={5}
              max={80}
              step={1}
              unit="events"
              onChange={setSignalEvents}
              thresholdValue={55}
              thresholdLabel="5σ Gold Standard"
              minLabel="5 (Luck)"
              maxLabel="80 (Certain)"
              zones={[
                {
                  upTo: 31,
                  label: `${z0.toFixed(1)}σ Noise`,
                  tone: 'discovery',
                  meaning: 'Too small—could easily be random background static.',
                },
                {
                  upTo: 54,
                  label: `${z0.toFixed(1)}σ Evidence`,
                  tone: 'caution',
                  meaning: 'Interesting 3σ+ hint! Worth watching, but not official proof yet.',
                },
                {
                  upTo: 80,
                  label: `${z0.toFixed(1)}σ Discovery`,
                  tone: 'nominal',
                  meaning: 'Crossed 5σ! Less than 1 in 3.5 million odds of luck—official discovery!',
                },
              ]}
            />

            <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
              <div className="p-2 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">Significance (Z₀)</span>
                <span className={`font-semibold ${z0 >= 5 ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {z0.toFixed(2)} σ
                </span>
              </div>
              <div className="p-2 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">Status</span>
                <span className="text-white font-semibold">
                  {z0 >= 5 ? 'Official Discovery' : z0 >= 3 ? '3σ Evidence Hint' : 'Collect More Data'}
                </span>
              </div>
            </div>
          </div>

          <Link
            href="/simulations?module=discovery"
            className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black"
          >
            <span>Open 5-Sigma Discovery Lab</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        {/* 6. Neutrino Oscillation */}
        <div className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-display font-semibold text-white">
                6. Shape-Shifting Ghost Particles
              </h3>
              <span className="text-[11px] font-mono text-cern-cyan">Quantum Waves</span>
            </div>

            <div className="p-3 bg-canvas-sub border-2 border-black">
              <MathFormula tex="P(\nu_\mu \to \nu_\tau) = \sin^2(2\theta_{23})\sin^2\!\left(\frac{1.267\,\Delta m^2\,L}{E}\right)" displayMode />
            </div>

            <div className="p-3 bg-amber-300/15 border border-amber-300/40 text-xs text-amber-100 font-sans leading-relaxed">
              <strong className="text-amber-300 font-mono">ELI5:</strong> Neutrinos are like chameleon ghost-particles
              that fly straight through solid rock! As they travel (<code className="text-white">L</code> km), their
              quantum waves mix so a Muon-neutrino can morph into a Tau-neutrino mid-flight!
            </div>

            <ThresholdSlider
              label="Travel Distance Through Earth (L)"
              value={baselineKm}
              min={10}
              max={1300}
              step={10}
              unit="km"
              onChange={setBaselineKm}
              thresholdValue={732}
              thresholdLabel="732 km (CERN→Italy)"
              minLabel="10 km"
              maxLabel="1,300 km"
              zones={[
                {
                  upTo: 250,
                  label: 'Short Baseline',
                  tone: 'discovery',
                  meaning: `Still mostly Muon-type (${oscProb.toFixed(1)}% morphed so far).`,
                },
                {
                  upTo: 900,
                  label: 'Peak Oscillation',
                  tone: 'nominal',
                  meaning: `Near CERN→Gran Sasso (732 km): ${oscProb.toFixed(1)}% have transformed into Tau-neutrinos!`,
                },
                {
                  upTo: 1300,
                  label: 'DUNE Baseline',
                  tone: 'caution',
                  meaning: `Long-distance wave cycle (${oscProb.toFixed(1)}% transformed).`,
                },
              ]}
            />

            <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
              <div className="p-2 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">Transformed to Tau (ντ)</span>
                <span className="text-cern-cyan font-semibold">{oscProb.toFixed(1)}%</span>
              </div>
              <div className="p-2 bg-canvas-sub border border-black">
                <span className="text-text-muted block text-[10px]">Still Muon (νμ)</span>
                <span className="text-white font-semibold">{(100 - oscProb).toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <Link
            href="/simulations?module=neutrinos"
            className="text-xs font-mono text-cern-cyan hover:underline flex items-center gap-1 pt-2 border-t border-black"
          >
            <span>Open PMNS Neutrino Simulator</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </div>
  );
};
