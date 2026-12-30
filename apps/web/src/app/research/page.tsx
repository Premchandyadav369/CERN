'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Atom,
  ArrowRight,
  ExternalLink,
  FlaskConical,
  Orbit,
  Radio,
  Telescope,
} from 'lucide-react';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { FidelityBadge } from '@/components/provenance/FidelityBadge';
import { CernHistoryVoxTimeline } from '@/components/research/CernHistoryVoxTimeline';
import { LiveSpaceWeatherStrip } from '@/components/research/LiveSpaceWeatherStrip';
import { ScienceLiteratureBridge } from '@/components/knowledge/ScienceLiteratureBridge';

type ResearchCategory =
  | 'ALL'
  | 'Colliders & Upgrades'
  | 'Precision & Higgs'
  | 'Dark Sector & Neutrinos'
  | 'Antimatter & Heavy-Ion'
  | 'Quantum & AI Computing';

interface ResearchFrontier {
  id: string;
  title: string;
  facility: string;
  era: string;
  status: 'COMPLETED RUN 3' | 'IN PROGRESS (LS3)' | '2026 STRATEGY' | 'ACTIVE R&D';
  category: Exclude<ResearchCategory, 'ALL'>;
  fidelity: 'ANALYTIC' | 'MONTE CARLO' | 'ILLUSTRATIVE';
  headlineMetric: string;
  eli5Summary: string;
  physicsObjective: string;
  simLabel: string;
  simHref: string;
  sourceLabel: string;
  sourceUrl: string;
}

const FRONTIERS: ResearchFrontier[] = [
  {
    id: 'run3-higgs-ew',
    title: 'LHC Run 3 Finale: Higgs Width, HH Pair Production & Precision Electroweak',
    facility: 'ATLAS · CMS (13.6 TeV)',
    era: '2022 – Jun 2026',
    status: 'COMPLETED RUN 3',
    category: 'Precision & Higgs',
    fidelity: 'ANALYTIC',
    headlineMetric: '~550 fb⁻¹ Lifetime Integrated Luminosity',
    eli5Summary:
      'After 16 years of smashing protons—finishing Run 3 in June 2026—CERN collected enough collisions to measure the Higgs boson so accurately that tiny differences from Standard Model predictions can expose hidden physics.',
    physicsObjective:
      'Constrains anomalous Higgs self-coupling (κ_λ), off-shell H* -> ZZ width, top-Yukawa couplings, and high-mass diboson resonances across ~125 fb⁻¹/yr 2024–2025 & 2026 campaigns.',
    simLabel: 'Inspect Higgs & EWSB Lab',
    simHref: '/simulations?module=higgs-ewsb',
    sourceLabel: 'CERN LHC Run 3',
    sourceUrl: 'https://home.cern/science/accelerators/large-hadron-collider',
  },
  {
    id: 'ls3-hllhc',
    title: 'Long Shutdown 3 (LS3) & High-Luminosity LHC (Nb₃Sn Magnets & Crab Cavities)',
    facility: 'CERN Accelerator Complex (Pt 1 & Pt 5)',
    era: 'Jul 2026 – Jun 2030',
    status: 'IN PROGRESS (LS3)',
    category: 'Colliders & Upgrades',
    fidelity: 'ANALYTIC',
    headlineMetric: '11–12 T Nb₃Sn Triplets · ~3,000 fb⁻¹ Target',
    eli5Summary:
      'Right now (starting July 2026), engineers are upgrading 1.2 km of the LHC with next-gen superconducting magnets and beam-tilting cavities so Run 4 in June 2030 packs 5× more collisions into every second.',
    physicsObjective:
      'Replaces NbTi inner-triplet quadrupoles with Nb₃Sn at 1.9 K, installs RF crab cavities to maximize bunch overlap, and deploys Phase-2 radiation-hardened trackers for HL-LHC Run 4.',
    simLabel: 'Launch Cryostat & Lattice',
    simHref: '/engineering',
    sourceLabel: 'HL-LHC Project',
    sourceUrl: 'https://hilumilhc.web.cern.ch/',
  },
  {
    id: 'fcc-ee-2026',
    title: 'FCC-ee & 2026 European Strategy for Particle Physics',
    facility: 'Future Circular Collider (~91 km)',
    era: '2026 Strategy Update',
    status: '2026 STRATEGY',
    category: 'Colliders & Upgrades',
    fidelity: 'ANALYTIC',
    headlineMetric: '~91 km Ring · Z / W / H / tt̄ Thresholds',
    eli5Summary:
      'CERN’s 2026 Strategy points toward a 91 km underground electron-positron ring around Geneva that acts like an ultra-clean microscope for Z, W, and Higgs bosons before hosting a 100 TeV proton collider later.',
    physicsObjective:
      'Evaluates civil geology, 91 km synchrotron radiation budgets, crab-waist e+e- optics (91 to 365 GeV), and staged transition to ~100 TeV hadron collisions (FCC-hh).',
    simLabel: 'Compare LHC vs HL-LHC vs FCC',
    simHref: '/simulations?module=fcc',
    sourceLabel: 'FCC Study',
    sourceUrl: 'https://home.cern/science/accelerators/future-circular-collider',
  },
  {
    id: 'alice-ion-2025',
    title: 'ALICE Heavy-Ion & 2025 Light-Ion (O–O, p–O, Ne–Ne) Quark–Gluon Plasma',
    facility: 'ALICE (LHC Point 2)',
    era: '2023 – 2026',
    status: 'COMPLETED RUN 3',
    category: 'Antimatter & Heavy-Ion',
    fidelity: 'MONTE CARLO',
    headlineMetric: '2025 First O–O & Ne–Ne LHC Runs',
    eli5Summary:
      'In addition to smashing giant lead nuclei, CERN tested medium-sized oxygen and neon collisions in 2025 to find the exact minimum size needed to melt protons into a primordial soup of free quarks and gluons.',
    physicsObjective:
      'Bridges pp multiplicity regimes and Pb–Pb hydrodynamics (~5.36 TeV/nucleon) using continuous TPC readout to map jet quenching, collectivity, and strangeness enhancement.',
    simLabel: 'Explore Heavy-Ion QGP',
    simHref: '/simulations?module=alice',
    sourceLabel: 'ALICE Collaboration',
    sourceUrl: 'https://alice-collaboration.web.cern.ch/',
  },
  {
    id: 'alpha-antimatter',
    title: 'ALPHA-g Antimatter Free-Fall & BASE CPT Precision',
    facility: 'Antimatter Decelerator / ELENA',
    era: '2023 – 2026',
    status: 'ACTIVE R&D',
    category: 'Antimatter & Heavy-Ion',
    fidelity: 'ANALYTIC',
    headlineMetric: 'Antihydrogen Falls Downward (~1g Verified)',
    eli5Summary:
      'Instead of smashing things at huge energy, CERN slows antiprotons down until antihydrogen atoms can be dropped inside a magnetic bottle—proving antimatter obeys downward gravity just like normal matter.',
    physicsObjective:
      'Measures gravitational acceleration a_g of trapped antihydrogen atoms in ALPHA-g and compares antiproton/proton magnetic moments & charge-to-mass ratios to parts-per-trillion in BASE.',
    simLabel: 'Simulate Antimatter Trap',
    simHref: '/simulations?module=antimatter',
    sourceLabel: 'CERN Antimatter',
    sourceUrl: 'https://home.cern/science/physics/antimatter',
  },
  {
    id: 'lhcb-allen-smog2',
    title: 'LHCb Upgrade I, SMOG2 Fixed-Target Gas & Allen All-GPU Trigger',
    facility: 'LHCb (LHC Point 8)',
    era: '2022 – 2026',
    status: 'COMPLETED RUN 3',
    category: 'Precision & Higgs',
    fidelity: 'ANALYTIC',
    headlineMetric: '30 MHz Full Software GPU Trigger',
    eli5Summary:
      'LHCb threw away custom hardware pre-filters and now reconstructs 30 million collisions per second in real time on graphics cards—even injecting tiny gas puffs (SMOG2) right inside the beam pipe.',
    physicsObjective:
      'Scrutinizes lepton-flavor universality (R_K, R_D*), rare B_s -> mu+mu- decays, pentaquark spectroscopy, and forward nuclear cosmic-ray kinematics via SMOG2 polarized gas.',
    simLabel: 'Test LHCb Allen GPU Lab',
    simHref: '/ai-lab',
    sourceLabel: 'LHCb Experiment',
    sourceUrl: 'https://lhcb-public.web.cern.ch/',
  },
  {
    id: 'faser-snd-neutrinos',
    title: 'FASER / FASERnu & SND@LHC Forward Collider Neutrinos',
    facility: 'TI12 & TI18 Service Tunnels (480 m from ATLAS)',
    era: '2023 – 2026',
    status: 'COMPLETED RUN 3',
    category: 'Dark Sector & Neutrinos',
    fidelity: 'ANALYTIC',
    headlineMetric: 'First Collider Neutrinos Observed',
    eli5Summary:
      'Tucked inside quiet side tunnels nearly half a kilometer away from ATLAS, compact detectors caught the very first high-energy neutrinos ever produced inside a particle collider.',
    physicsObjective:
      'Measures TeV-scale electron, muon, and tau neutrino cross-sections in previously unprobed forward pseudorapidity (eta > 7) while hunting weakly coupled dark photons and long-lived particles.',
    simLabel: 'Run PMNS Neutrino Lab',
    simHref: '/simulations?module=neutrinos',
    sourceLabel: 'FASER at CERN',
    sourceUrl: 'https://home.cern/science/experiments/faser',
  },
  {
    id: 'ship-na62-na64',
    title: 'NA62, NA64 & SHiP / BDF Hidden-Sector Beam Dump (SPS ECN3)',
    facility: 'North Area / SPS Experimental Hall ECN3',
    era: '2024 – 2031+',
    status: 'ACTIVE R&D',
    category: 'Dark Sector & Neutrinos',
    fidelity: 'MONTE CARLO',
    headlineMetric: '4×10¹⁹ Protons/yr BDF · K+ → π⁺νν̄',
    eli5Summary:
      'Instead of head-on proton crashes, CERN blasts intense beams into solid metal targets in the North Area to manufacture ghostly dark-matter mediators, sterile neutrinos, and ultra-rare kaon decays.',
    physicsObjective:
      'Approved Search for Hidden Particles (SHiP) at SPS BDF targets heavy neutral leptons, dark scalars, and light dark matter alongside NA62 precision K+ -> pi+ nu nubar and NA64 missing-energy searches.',
    simLabel: 'Open Experiment Catalog',
    simHref: '/experiments',
    sourceLabel: 'CERN SHiP / Physics Beyond Colliders',
    sourceUrl: 'https://home.cern/science/experiments/ship',
  },
  {
    id: 'cast-axions',
    title: 'CAST & BabyIAXO / Next-Gen Solar Axion Haloscopes',
    facility: 'Retired LHC Prototype Dipole / Magnet Test Area',
    era: '2003 – 2026',
    status: 'ACTIVE R&D',
    category: 'Dark Sector & Neutrinos',
    fidelity: 'ANALYTIC',
    headlineMetric: '9 T Recycled LHC Dipole Sun-Tracking Telescope',
    eli5Summary:
      'CERN turned a prototype LHC magnet into a dark-matter sun telescope: pointing 9 Tesla magnetic fields straight at the Sun to see if invisible solar axions convert into telltale X-ray photons.',
    physicsObjective:
      'Establishes leading limits on axion-photon coupling g_{aγ} via Primakoff conversion inside a 9 T, 9.26 m bore and seeds BabyIAXO and superconducting microwave cavity haloscopes.',
    simLabel: 'Explore Magnetic Bending & Dark Sector',
    simHref: '/experiments',
    sourceLabel: 'CAST at CERN',
    sourceUrl: 'https://home.cern/science/experiments/cast',
  },
  {
    id: 'qti-opendata-ml',
    title: 'CERN QTI Quantum Sensors, HLS/FPGA Triggers & CERN Open Data',
    facility: 'CERN IT · Quantum Technology Initiative · Open Data',
    era: '2022 – 2026+',
    status: 'ACTIVE R&D',
    category: 'Quantum & AI Computing',
    fidelity: 'MONTE CARLO',
    headlineMetric: '40 MHz Edge-AI Triggers · >5 PB Public Datasets',
    eli5Summary:
      'CERN releases real LHC collision events free to the world and pioneers both sub-microsecond AI chips and quantum sensors to sift 40 million snapshots every second without dropping discoveries.',
    physicsObjective:
      'Combines quantized FPGA autoencoders (hls4ml), graph/transformer jet taggers, quantum-sensing networks via CERN QTI, and FAIR public CMS/ATLAS/ALICE datasets.',
    simLabel: 'Inspect Real CERN Open Data',
    simHref: '/open-data',
    sourceLabel: 'CERN Open Data & QTI',
    sourceUrl: 'https://quantum.cern/',
  },
];

const CATEGORIES: ResearchCategory[] = [
  'ALL',
  'Colliders & Upgrades',
  'Precision & Higgs',
  'Dark Sector & Neutrinos',
  'Antimatter & Heavy-Ion',
  'Quantum & AI Computing',
];

const STATUS_STYLE: Record<ResearchFrontier['status'], string> = {
  'COMPLETED RUN 3': 'bg-emerald-400 text-black',
  'IN PROGRESS (LS3)': 'bg-cern-cyan text-black',
  '2026 STRATEGY': 'bg-cern-yellow text-black',
  'ACTIVE R&D': 'bg-cern-magenta text-white',
};

export default function ResearchHubPage() {
  const [selectedCategory, setSelectedCategory] = useState<ResearchCategory>('ALL');

  const visibleFrontiers = useMemo(() => {
    if (selectedCategory === 'ALL') return FRONTIERS;
    return FRONTIERS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <header className="p-6 md:p-8 bg-canvas-surface border-2 border-black shadow-[6px_6px_0px_#000] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
            <span className="px-2.5 py-1 bg-cern-cyan text-black border-2 border-black font-bold">
              CERN PROGRAMME HUB · 1954 → RUN 3 (2026) → HL-LHC (2030)
            </span>
            <span className="px-2.5 py-1 bg-canvas-raised text-emerald-400 border-2 border-black font-bold">
              UP TO TODAY: LIVE ARXIV &amp; 2026 LS3 TRANSITION
            </span>
          </div>
          <Link
            href="/portfolio"
            className="px-3 py-1.5 bg-canvas-raised hover:bg-black text-white border-2 border-black shadow-[2px_2px_0px_#000] font-mono text-xs flex items-center gap-1.5"
          >
            <span>CERN Technical Dossier</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="space-y-2 max-w-4xl">
          <h1 className="font-display font-bold text-3xl md:text-4xl text-white tracking-tight">
            All CERN Research Programmes &amp; Live Frontiers
          </h1>
          <p className="text-sm text-text-secondary font-sans leading-relaxed">
            End-to-end map of CERN physics through the June 2026 LHC Run 3 finale, Long Shutdown 3
            (LS3) magnet and detector overhaul, SHiP/BDF beam-dump approval, ALPHA-g antimatter
            gravity, 2026 European Strategy FCC-ee roadmap, and real-time arXiv preprints sorted by
            submission date.
          </p>
        </div>

        {/* Verified Status Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="p-3 bg-canvas-sub border-2 border-black">
            <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
              LHC Run 3 Milestone (Jun 2026)
            </div>
            <div className="font-mono font-bold text-lg text-cern-cyan tabular-nums mt-0.5">
              ~550 fb⁻¹ Lifetime
            </div>
            <div className="font-sans text-[11px] text-text-secondary">
              13.6 TeV pp + 2025 O–O / Ne–Ne ions
            </div>
          </div>
          <div className="p-3 bg-canvas-sub border-2 border-black">
            <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
              Current Era (Jul 2026 – 2030)
            </div>
            <div className="font-mono font-bold text-lg text-emerald-400 tabular-nums mt-0.5">
              LS3 → HL-LHC Run 4
            </div>
            <div className="font-sans text-[11px] text-text-secondary">
              1.2 km Nb₃Sn &amp; Phase-2 overhaul
            </div>
          </div>
          <div className="p-3 bg-canvas-sub border-2 border-black">
            <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
              Non-Collider &amp; Fixed Target
            </div>
            <div className="font-mono font-bold text-lg text-cern-yellow tabular-nums mt-0.5">
              SHiP · ALPHA-g · FASER
            </div>
            <div className="font-sans text-[11px] text-text-secondary">
              Antimatter fall, TeV ν, dark sector
            </div>
          </div>
          <div className="p-3 bg-canvas-sub border-2 border-black">
            <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
              Long-Term &amp; Computing Horizon
            </div>
            <div className="font-mono font-bold text-lg text-white tabular-nums mt-0.5">
              FCC-ee (~91 km) + QTI
            </div>
            <div className="font-sans text-[11px] text-text-secondary">
              2026 Strategy · 40 MHz Edge AI
            </div>
          </div>
        </div>
      </header>

      {/* Live NOAA SWPC Space Weather Feed */}
      <LiveSpaceWeatherStrip />

      {/* ELI5 Card */}
      <Eli5Card
        betContextId="research"
        title="How CERN Studies the Universe Without Leaving Geneva"
        analogy="CERN works like four giant kinds of scientific cameras running at once: a 27 km proton racetrack (LHC), side-tunnel neutrino scopes (FASER & SND@LHC), high-intensity fixed metal targets (SHiP & ISOLDE), and magnetic ice-cold bottles that weigh falling antimatter (ALPHA-g)."
        keyPoints={[
          'Run 3 wrapped up in June 2026 (~550 fb⁻¹ lifetime data), and Long Shutdown 3 (July 2026 – June 2030) is upgrading the magnets for High-Luminosity LHC Run 4.',
          'Outside the main ring, CERN proved antimatter falls downward (ALPHA-g), detected collider neutrinos (FASER), blasted fixed targets for dark sectors (NA62/NA64/SHiP), and tested oxygen–oxygen collisions (2025).',
          'Every frontier below links directly into a live interactive PARTON simulator and real arXiv papers submitted right up to today.',
        ]}
        whatToTry="Filter by research frontier below to launch matching simulators, or scroll down to query live arXiv hep-ex / physics.acc-ph preprints sorted up to today."
        citationLabel="CERN Programme & 2026 Strategy"
      />

      {/* Vox Paper-Collage CERN History Archive (1954 → 2026+) */}
      <CernHistoryVoxTimeline />

      {/* Active Frontiers Filter & Grid */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000]">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 flex items-center justify-center bg-canvas-raised text-cern-cyan border-2 border-black">
              <Telescope className="w-4 h-4" strokeWidth={1.5} />
            </span>
            <div>
              <h2 className="font-display font-bold text-lg text-white">
                Active 2022–2026+ CERN Research Frontiers ({visibleFrontiers.length})
              </h2>
              <p className="font-mono text-[11px] text-text-muted">
                Every programme maps to verified constants, CERN experiments, and interactive PARTON twins.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-2.5 py-1.5 border-2 border-black transition-colors cursor-pointer ${
                    active
                      ? 'bg-cern-cyan text-black font-bold shadow-[2px_2px_0px_#000]'
                      : 'bg-canvas-raised text-text-secondary hover:bg-black hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleFrontiers.map((item) => (
            <article
              key={item.id}
              className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] flex flex-col justify-between gap-4 hover:border-cern-cyan transition-colors"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
                    <span
                      className={`px-2 py-0.5 border border-black font-bold ${STATUS_STYLE[item.status]}`}
                    >
                      {item.status}
                    </span>
                    <span className="px-2 py-0.5 bg-canvas-sub text-text-muted border border-black">
                      {item.era}
                    </span>
                  </div>
                  <FidelityBadge type={item.fidelity} />
                </div>

                <div className="space-y-1">
                  <div className="font-mono text-[11px] text-cern-cyan uppercase tracking-wider">
                    {item.facility}
                  </div>
                  <h3 className="font-display font-bold text-base text-white leading-snug">
                    {item.title}
                  </h3>
                </div>

                <div className="px-3 py-1.5 bg-canvas-sub border-l-4 border-cern-cyan font-mono text-xs text-white font-semibold tabular-nums">
                  {item.headlineMetric}
                </div>

                <p className="text-xs text-text-secondary font-sans leading-relaxed">
                  <span className="font-mono font-bold text-emerald-400 mr-1.5">[ELI5]</span>
                  {item.eli5Summary}
                </p>

                <p className="text-[11px] text-text-muted font-sans leading-relaxed border-t border-white/10 pt-2">
                  <span className="font-mono text-white/80 uppercase mr-1.5">Physics Scope:</span>
                  {item.physicsObjective}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 font-mono text-xs">
                <Link
                  href={item.simHref}
                  className="px-3 py-1.5 bg-cern-cyan hover:bg-[#5df0ff] text-black border-2 border-black shadow-[2px_2px_0px_#000] font-bold flex items-center gap-1.5"
                >
                  <span>{item.simLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </Link>
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1.5 bg-canvas-raised hover:bg-black text-text-secondary hover:text-white border-2 border-black flex items-center gap-1 text-[11px]"
                >
                  <span>{item.sourceLabel}</span>
                  <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Quick Cross-Navigation into Full Catalog & 1954-2030 Timeline */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/experiments"
          className="p-4 bg-canvas-surface hover:bg-canvas-raised border-2 border-black shadow-[4px_4px_0px_#000] flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 flex items-center justify-center bg-canvas-sub text-cern-yellow border-2 border-black">
              <FlaskConical className="w-4 h-4" strokeWidth={1.5} />
            </span>
            <div>
              <div className="font-display font-bold text-sm text-white group-hover:text-cern-cyan">
                12-Experiment CERN Catalog
              </div>
              <div className="font-mono text-[11px] text-text-muted">
                ATLAS · CMS · ALICE · LHCb · SHiP · CAST · QTI
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-cern-cyan shrink-0" />
        </Link>

        <Link
          href="/learn"
          className="p-4 bg-canvas-surface hover:bg-canvas-raised border-2 border-black shadow-[4px_4px_0px_#000] flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 flex items-center justify-center bg-canvas-sub text-emerald-400 border-2 border-black">
              <Orbit className="w-4 h-4" strokeWidth={1.5} />
            </span>
            <div>
              <div className="font-display font-bold text-sm text-white group-hover:text-cern-cyan">
                1954 – 2030 CERN Timeline
              </div>
              <div className="font-mono text-[11px] text-text-muted">
                From Geneva charter &amp; W/Z to Run 3 Finale &amp; HL-LHC
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-cern-cyan shrink-0" />
        </Link>

        <Link
          href="/detectors"
          className="p-4 bg-canvas-surface hover:bg-canvas-raised border-2 border-black shadow-[4px_4px_0px_#000] flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 flex items-center justify-center bg-canvas-sub text-cern-magenta border-2 border-black">
              <Atom className="w-4 h-4" strokeWidth={1.5} />
            </span>
            <div>
              <div className="font-display font-bold text-sm text-white group-hover:text-cern-cyan">
                3D Detector Twins &amp; Open Data
              </div>
              <div className="font-mono text-[11px] text-text-muted">
                Interactive WebGL layers + real CMS Z→μ⁺μ⁻ events
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-cern-cyan shrink-0" />
        </Link>
      </section>

      {/* Embedded Live arXiv + Grounded Benchmark Papers */}
      <section className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cern-cyan font-bold">
            <Radio className="w-4 h-4" strokeWidth={1.5} />
            <span>Live CERN Preprints Up to Today &amp; Grounded PDG / CERN Literature</span>
          </div>
          <span className="font-mono text-[11px] text-text-muted">
            Switch to Live arXiv Feed tab for real-time hep-ex / physics.acc-ph queries sorted by submission date
          </span>
        </div>
        <ScienceLiteratureBridge />
      </section>
    </div>
  );
}
