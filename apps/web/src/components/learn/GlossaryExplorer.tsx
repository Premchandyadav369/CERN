'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import glossaryData from '../../../../../content/glossary.json';
import { MathFormula } from '@/components/ui/MathFormula';
import { Eli5Card } from '@/components/ui/Eli5Card';
import { useGlobalStore, UserLevel } from '@/lib/store';
import {
  Search,
  ExternalLink,
  ArrowRight,
  X,
  BookOpen,
  FileText,
  Lightbulb,
  Play,
} from 'lucide-react';

type GlossaryCategory = 'All' | 'Accelerators' | 'Detectors' | 'Quantum & Higgs' | 'Nuclear & Data' | 'Cosmos & Relativity';

export interface RichGlossaryItem {
  id: string;
  term: string;
  symbol: string;
  units: string;
  category: Exclude<GlossaryCategory, 'All'>;
  equationLatex: string;
  eli5: string;
  beginner: string;
  undergrad: string;
  researcher: string;
  cernContext: string;
  cernValue: string;
  paperLabel: string;
  paperUrl: string;
  simPath: string;
  simLabel: string;
  relatedIds: string[];
}

const EXTRA_GLOSSARY: RichGlossaryItem[] = [
  {
    id: 'higgs-boson',
    term: 'Higgs Boson & Field',
    symbol: 'H⁰',
    units: '125.25 GeV/c²',
    category: 'Quantum & Higgs',
    equationLatex: 'm_f = \\frac{y_f \\, v}{\\sqrt{2}}, \\qquad v = 246.22\\text{ GeV}',
    eli5: 'Imagine walking through an empty room (effortless = light photon) vs. wading through thick festival crowds or sweet jalebi syrup / Swiss snow (heavy = Top quark). The Higgs field fills all space and gives elementary particles their weight!',
    beginner: 'An invisible energy field everywhere in the universe. Particles that interact strongly with it act heavy; particles that ignore it (photons) stay massless.',
    undergrad: 'A spin-0 scalar excitation of the complex SU(2)_L Higgs doublet after electroweak symmetry breaking gives W±, Z⁰, and fermions mass via Yukawa couplings.',
    researcher: 'Measured at m_H = 125.25 ± 0.17 GeV (PDG 2024) via H → γγ and H → ZZ* → 4ℓ at ATLAS & CMS (2012); self-coupling λ governs vacuum stability.',
    cernContext: 'Discovered jointly by ATLAS and CMS at CERN on 4 July 2012.',
    cernValue: '125.25 GeV/c² (Spin 0, Charge 0)',
    paperLabel: 'arXiv:1207.7214 (ATLAS)',
    paperUrl: 'https://arxiv.org/abs/1207.7214',
    simPath: '/simulations?module=higgs-ewsb',
    simLabel: 'Open Higgs Symmetry Lab',
    relatedIds: ['invariant-mass', 'parton'],
  },
  {
    id: 'parton',
    term: 'Parton (Quarks & Gluons)',
    symbol: 'q, g (x)',
    units: 'Bjorken x ∈ (0,1]',
    category: 'Quantum & Higgs',
    equationLatex: 'p_{\\text{parton}} = x \\, P_{\\text{proton}}, \\qquad \\sum \\int_0^1 x\\,f_i(x, Q^2)\\,dx = 1',
    eli5: 'A proton isn’t one solid marble—it’s a busy bag of 3 main quarks plus swirling gluon glue inside! When two protons crash at CERN, only one inner parton from each bag actually collides.',
    beginner: 'Partons are the point-like quarks and gluons inside protons and neutrons. Each carries a fraction x of the proton’s total momentum.',
    undergrad: 'Parton Distribution Functions f_i(x, Q²) describe the probability density of finding a parton carrying momentum fraction x at momentum transfer Q², evolving via DGLAP equations.',
    researcher: 'At LHC energies (Q² ~ 10⁴ GeV²), low-x sea gluons (x < 0.01) dominate Higgs ggF production cross sections.',
    cernContext: 'Explains why 13.6 TeV proton collisions produce wide ranges of partonic center-of-mass energies.',
    cernValue: '3 valence quarks (uud) + gluon sea',
    paperLabel: 'CERN Yellow Report PDF4LHC',
    paperUrl: 'https://arxiv.org/abs/1510.03865',
    simPath: '/accelerators',
    simLabel: 'Open Parton PDF Explorer',
    relatedIds: ['transverse-momentum', 'qgp'],
  },
  {
    id: 'five-sigma',
    term: '5-Sigma Discovery Standard',
    symbol: 'Z₀ ≥ 5σ',
    units: 'p ≈ 2.87×10⁻⁷',
    category: 'Nuclear & Data',
    equationLatex: 'Z_0 = \\sqrt{2\\left((s+b)\\ln\\left(1 + \\frac{s}{b}\\right) - s\\right)}',
    eli5: 'Flipping a ₹10 or €2 coin and getting 4 heads in a row is normal luck. Getting 21+ heads in a row has less than a 1-in-3.5-million chance—that’s CERN’s 5-sigma rule so nobody announces a fake discovery!',
    beginner: 'A strict statistical bar meaning there is less than a 1-in-3.5-million chance that a particle bump is just random background noise.',
    undergrad: 'Profile-likelihood Asimov significance Z₀ quantifies how many Gaussian standard deviations an observed excess s sits above expected background b.',
    researcher: 'Accounts for systematic nuisance uncertainties and look-elsewhere trials factor before claiming formal observation.',
    cernContext: 'Required by ATLAS, CMS, and LHCb before announcing any new particle.',
    cernValue: 'Z₀ ≥ 5.0 (99.99994% confidence)',
    paperLabel: 'arXiv:1007.1727 (Asimov)',
    paperUrl: 'https://arxiv.org/abs/1007.1727',
    simPath: '/simulations?module=discovery',
    simLabel: 'Open 5-Sigma Discovery Lab',
    relatedIds: ['invariant-mass', 'luminosity'],
  },
  {
    id: 'superconductivity-quench',
    term: 'Superconductivity & Magnet Quench',
    symbol: 'Tc, Bc',
    units: '1.9 K · 8.33 T',
    category: 'Accelerators',
    equationLatex: 'u_B = \\frac{B^2}{2\\mu_0}, \\qquad B_{\\text{LHC}} = 8.33\\text{ T}',
    eli5: 'Normally wires get hot when carrying huge electricity. Cooled to -271 °C with superfluid helium, LHC wires lose ALL resistance—like an expressway with zero traffic! A "quench" happens if a tiny spot warms up and suddenly turns resistance back on.',
    beginner: 'Below 9.2 K, Nb-Ti cables carry 11,850 Amps with zero electrical heat. Exceeding temperature or field limits causes a quench, forcing an emergency beam dump.',
    undergrad: 'Type-II Nb-Ti superconductors operate on a 3D critical surface J_c(B, T). Superfluid He-II at 1.9 K provides high thermal conductivity to stabilize windings.',
    researcher: 'Stored magnetic energy across 1,232 LHC dipoles reaches ~10 GJ; quench heaters and energy extraction resistors safely dissipate energy in milliseconds.',
    cernContext: 'Protects the 27 km LHC cryogenic ring and sets the 7 TeV beam ceiling.',
    cernValue: '1.9 K bath · 8.33 T · 11,850 A',
    paperLabel: 'CERN-2004-003 (LHC TDR)',
    paperUrl: 'https://cds.cern.ch/record/782076',
    simPath: '/engineering',
    simLabel: 'Open Cryo & Magnet Twin',
    relatedIds: ['magnetic-rigidity', 'luminosity'],
  },
  {
    id: 'trigger-daq',
    term: '40 MHz Trigger & DAQ',
    symbol: 'L1 / HLT',
    units: '40 MHz → 1 kHz',
    category: 'Nuclear & Data',
    equationLatex: 'R_{\\text{tape}} = R_{\\text{LHC}} \\times \\varepsilon_{\\text{L1}} \\times \\varepsilon_{\\text{HLT}} \\approx 1\\text{ kHz}',
    eli5: 'Imagine checking 40 million festival tickets every second at a busy Mumbai or Paris train junction—and keeping only the 1,000 golden VIP tickets! Custom microchips decide in microseconds so storage disks don’t melt.',
    beginner: 'Electronic and software filters that inspect 40 million collisions per second and save only ~1,000 rare, interesting events per second.',
    undergrad: 'Two-stage pipeline: hardware FPGA Level-1 (L1) cuts 40 MHz → 100 kHz within ~3.2 µs, followed by CPU/GPU High-Level Trigger (HLT) reconstruction down to ~1–3 kHz.',
    researcher: 'Trigger menus balance single/di-lepton pT thresholds against readout deadtime and WLCG Tier-0 tape bandwidth (~GB/s).',
    cernContext: 'Essential for every collision at ATLAS, CMS, ALICE, and LHCb.',
    cernValue: '40,000,000 Hz → ~1,000 Hz saved',
    paperLabel: 'arXiv:1609.02366 (CMS Trigger)',
    paperUrl: 'https://arxiv.org/abs/1609.02366',
    simPath: '/simulations?module=trigger',
    simLabel: 'Open Trigger & DAQ Lab',
    relatedIds: ['transverse-momentum', 'five-sigma'],
  },
  {
    id: 'antimatter',
    term: 'Antimatter (Antihydrogen)',
    symbol: 'p̄, e⁺, H̄',
    units: 'Charge -Q',
    category: 'Quantum & Higgs',
    equationLatex: 'E = m c^2 \\implies p + \\bar{p} \\to \\pi^+ + \\pi^- + \\pi^0 + \\dots',
    eli5: 'Every particle has a mirror-image twin with the opposite electric charge! When matter and antimatter touch, they vanish in a pure flash of energy—so CERN’s Antimatter Factory traps them in magnetic bottles without touching walls.',
    beginner: 'Mirror particles with identical mass but opposite charge (like positively charged positrons and negatively charged antiprotons).',
    undergrad: 'CPT symmetry predicts identical masses and energy spectra for Hydrogen and Antihydrogen; ALPHA-g measures whether antimatter experiences downward Earth gravity.',
    researcher: 'CERN’s AD and ELENA decelerate 3.5 GeV antiprotons down to 100 keV for Penning-Malmberg trapping and 1S-2S laser spectroscopy.',
    cernContext: 'Studied daily at CERN’s Antimatter Factory (ALPHA, BASE, AEgIS, GBAR).',
    cernValue: '100 keV ELENA beam · g_anti ≈ +1g',
    paperLabel: 'Nature ALPHA-g Gravity (2023)',
    paperUrl: 'https://www.nature.com/articles/s41586-023-06527-1',
    simPath: '/simulations?module=antimatter',
    simLabel: 'Open Antimatter ALPHA-g Lab',
    relatedIds: ['higgs-boson', 'neutrino-oscillation'],
  },
  {
    id: 'neutrino-oscillation',
    term: 'Neutrino Flavor Oscillation',
    symbol: 'νₑ, ν_μ, ν_τ',
    units: 'Δm² ≈ 2.5×10⁻³ eV²',
    category: 'Quantum & Higgs',
    equationLatex: 'P(\\nu_\\mu \\to \\nu_\\tau) \\approx \\sin^2(2\\theta_{23})\\sin^2\\!\\left(\\frac{1.267\\,\\Delta m_{32}^2\\,L}{E}\\right)',
    eli5: 'Neutrinos are ghost particles that pass right through Earth without stopping. Even cooler: they shape-shift mid-flight, starting as one flavor in Switzerland and arriving as another flavor 732 km away in Italy!',
    beginner: 'Ghostly neutral particles that switch between three quantum flavors (electron, muon, tau) as they travel through space or rock.',
    undergrad: 'Flavor eigenstates are quantum superpositions of mass eigenstates via the 3×3 PMNS mixing matrix, proving neutrinos have tiny non-zero masses.',
    researcher: 'Measured across CNGS (732 km), FASERnu (480 m at LHC), and ProtoDUNE liquid-argon TPCs at CERN Neutrino Platform.',
    cernContext: 'Proves physics beyond the original massless-neutrino Standard Model.',
    cernValue: '732 km CNGS baseline · 3 flavors',
    paperLabel: 'arXiv:2303.16189 (FASERnu)',
    paperUrl: 'https://arxiv.org/abs/2303.16189',
    simPath: '/simulations?module=neutrinos',
    simLabel: 'Open PMNS Neutrino Lab',
    relatedIds: ['antimatter', 'met'],
  },
  {
    id: 'qgp',
    term: 'Quark-Gluon Plasma (QGP)',
    symbol: 'η/s ≈ 1/4π',
    units: 'T > 155 MeV (~2×10¹² K)',
    category: 'Detectors',
    equationLatex: 'v_2 = \\langle \\cos(2(\\phi - \\Psi_{\\text{RP}})) \\rangle',
    eli5: 'Normally quarks are locked tightly inside protons. When CERN smashes heavy Lead atoms together, it gets 100,000× hotter than the Sun’s core—melting protons into a cosmic soup that filled the universe microseconds after the Big Bang!',
    beginner: 'A super-hot primordial liquid of free quarks and gluons recreated for a split second in Lead-Lead collisions.',
    undergrad: 'Above QCD deconfinement temperature T_c ≈ 155 MeV, hadronic matter melts into a strongly coupled near-ideal fluid with minimal shear viscosity η/s ≈ 1/(4π).',
    researcher: 'Probed by ALICE at √s_NN = 5.36 TeV via elliptic flow v₂, jet quenching R_AA, and strangeness enhancement.',
    cernContext: 'Primary research focus of CERN’s ALICE heavy-ion experiment.',
    cernValue: '5.36 TeV/nucleon Pb–Pb · ~2×10¹² K',
    paperLabel: 'arXiv:2211.04384 (ALICE Review)',
    paperUrl: 'https://arxiv.org/abs/2211.04384',
    simPath: '/simulations?module=alice',
    simLabel: 'Open ALICE QGP Flow Lab',
    relatedIds: ['parton', 'transverse-momentum'],
  },
  {
    id: 'isolde-spallation',
    term: 'ISOLDE Spallation & Isotope Synthesis',
    symbol: 'p + UCx → A/q',
    units: '1.4 GeV · 1,300+ isotopes',
    category: 'Nuclear & Data',
    equationLatex: 'R = \\frac{p}{q B} \\propto \\frac{A}{q}',
    eli5: 'Like chipping pieces off a marble block to sculpt new shapes, CERN’s ISOLDE fires protons at heavy Uranium or Lead targets to create over 1,300 rare atoms—including medical isotopes that fight cancer!',
    beginner: 'Firing 1.4 GeV protons at heavy targets breaks nuclei into hundreds of rare isotopes, which magnets sort by mass-to-charge ratio.',
    undergrad: 'High-energy proton spallation, fission, and fragmentation in thick UCx/Ta/Pb targets followed by RILIS laser ionization and magnetic A/q separation.',
    researcher: 'Produces >1,300 isotopes across 74 elements, feeding CERN-MEDICIS (¹⁶¹Tb, ²²⁵Ac, ⁶⁷Cu, ²¹¹At) and precision nuclear structure traps.',
    cernContext: 'CERN’s oldest continuously operating facility (since 1967), fed by PS Booster.',
    cernValue: '1.4 GeV p⁺ · 1,300+ isotopes',
    paperLabel: 'ISOLDE Facility Review (J. Phys. G)',
    paperUrl: 'https://iopscience.iop.org/article/10.1088/1361-6471/aa78e0',
    simPath: '/simulations?module=periodic-table',
    simLabel: 'Open Periodic Table & Synthesis',
    relatedIds: ['coulomb-barrier', 'magnetic-rigidity'],
  },
  {
    id: 'coulomb-barrier',
    term: 'Coulomb Barrier & Superheavy Fusion',
    symbol: 'V_C',
    units: 'MeV',
    category: 'Nuclear & Data',
    equationLatex: 'V_C \\approx \\frac{1.44\\,Z_1 Z_2}{r_0(A_1^{1/3} + A_2^{1/3} + 2)}',
    eli5: 'Two atom cores both have positive charge, so they push apart like two magnets held North-to-North! To fuse them into a brand-new superheavy element, you must hit a "Goldilocks" speed: not too slow (bounce) and not too fast (shatter)!',
    beginner: 'The electrical repulsion wall that keeps two positively charged atomic nuclei from touching unless thrown fast enough.',
    undergrad: 'Bass fusion barrier scales with Z₁Z₂/R. Exceeding V_C allows strong nuclear force capture, though excess excitation energy triggers prompt compound fission.',
    researcher: 'Hot fusion of ⁴⁸Ca on actinide targets (Pu–Cf) synthesized Z=114–118; ⁵⁰Ti/⁵⁴Cr beams target Z=119–120 near the N=184 Island of Stability.',
    cernContext: 'Governs nuclear synthesis and heavy-ion threshold energies.',
    cernValue: '~230–290 MeV lab fusion window',
    paperLabel: 'Superheavy Elements (Rev. Mod. Phys.)',
    paperUrl: 'https://journals.aps.org/rmp/abstract/10.1103/RevModPhys.91.015001',
    simPath: '/simulations?module=create-element',
    simLabel: 'Open Create New Element Lab',
    relatedIds: ['isolde-spallation', 'parton'],
  },
  {
    id: 'met',
    term: 'Missing Transverse Energy (MET)',
    symbol: 'E_T^miss',
    units: 'GeV',
    category: 'Detectors',
    equationLatex: '\\vec{E}_T^{\\text{miss}} = -\\sum_{i \\in \\text{visible}} \\vec{p}_{T,i}',
    eli5: 'If two skaters push off each other on ice and you only see ONE skater sliding left, you know an invisible skater must be sliding right! Detectors use this exact trick to spot invisible neutrinos or Dark Matter.',
    beginner: 'Sideways momentum imbalance showing that an invisible particle (like a neutrino or dark matter) escaped the detector unseen.',
    undergrad: 'Because initial proton-proton transverse momentum is zero, any non-zero vector sum of visible calorimeter & tracker pT indicates escaping weakly interacting particles.',
    researcher: 'Key signature for W → ℓν, H → ττ, supersymmetric neutralinos, and mono-jet dark matter searches at ATLAS & CMS.',
    cernContext: 'Primary search tool for Dark Matter and neutrinos in collider detectors.',
    cernValue: 'Triggers above ~120 GeV MET',
    paperLabel: 'arXiv:2102.10874 (CMS Mono-Jet)',
    paperUrl: 'https://arxiv.org/abs/2102.10874',
    simPath: '/simulations?module=dark-matter',
    simLabel: 'Open Dark Matter & MET Lab',
    relatedIds: ['transverse-momentum', 'neutrino-oscillation'],
  },
  {
    id: 'gravitational-lensing',
    term: 'Gravitational Lensing (Why Gravity Bends Light)',
    symbol: 'α_GR',
    units: 'radians / arcsec',
    category: 'Cosmos & Relativity',
    equationLatex: '\\alpha_{\\text{GR}} = \\frac{4GM}{c^2 b} = 2\\,\\alpha_{\\text{Newton}}',
    eli5: 'Roll a marble on a trampoline with a heavy bowling ball in the middle: the marble tries to go straight, yet curves around the dip! Even though light has zero mass, stars and black holes bend the fabric of space and time itself—acting like giant glass magnifying lenses in deep space.',
    beginner: 'Massive galaxies and black holes curve spacetime around them, bending passing starlight into luminous arcs or complete Einstein Rings.',
    undergrad: 'Null geodesics ds² = 0 in the Schwarzschild metric experience equal contributions from time curvature (g_00) and spatial curvature (g_rr), yielding twice the Newtonian deflection 4GM/(c²b) with critical capture impact b_crit = 3√3/2 r_s.',
    researcher: 'Solar-limb deflection α = 1.75″ verified by Eddington (1919); strong galaxy-cluster lensing enables high-z galaxy magnification (JWST) and dark-matter mass reconstruction.',
    cernContext: 'Tests General Relativity and maps dark matter halos that neither absorb nor emit photons.',
    cernValue: '1.75″ (Sun) · b_crit = 2.598 r_s',
    paperLabel: 'Einstein (1915) / arXiv:1906.11238 (EHT)',
    paperUrl: 'https://arxiv.org/abs/1906.11238',
    simPath: '/simulations?module=universe-laws&sub=lensing',
    simLabel: 'Open Why Gravity Bends Light Sim',
    relatedIds: ['black-hole-horizon', 'kerr-frame-dragging', 'hawking-redshift'],
  },
  {
    id: 'black-hole-horizon',
    term: 'Black Hole, Event Horizon & Time Dilation',
    symbol: 'r_s, dτ/dt',
    units: 'km / dimensionless',
    category: 'Cosmos & Relativity',
    equationLatex: 'r_s = \\frac{2GM}{c^2}, \\qquad d\\tau = dt\\sqrt{1 - \\frac{r_s}{r}}',
    eli5: 'If a river flows toward a waterfall faster than the fastest speed-boat can paddle, crossing that line means zero escape! At the Event Horizon radius r_s, escape speed hits the speed of light c, approaching disk gas glows blazing cyan from Doppler beaming, and clocks near the edge run visibly slower than clocks on Earth.',
    beginner: 'A region of spacetime compressed smaller than its Schwarzschild radius r_s where gravity traps even light and slows down time dramatically.',
    undergrad: 'Static spherically symmetric vacuum solution yields event horizon at r = r_s, unstable circular photon orbits at 1.5 r_s (photon sphere), and innermost stable matter orbit ISCO at 3 r_s.',
    researcher: 'Directly imaged at horizon scales via VLBI interferometry by the Event Horizon Telescope for M87* (6.5×10⁹ M☉) and Sagittarius A* (4.15×10⁶ M☉).',
    cernContext: 'Connects ultra-high-energy gravity probes, LIGO gravitational waves, and horizon thermodynamics.',
    cernValue: 'r_s ≈ 2.95 km per M☉ · ISCO = 3 r_s',
    paperLabel: 'arXiv:1906.11238 (EHT Collaboration)',
    paperUrl: 'https://arxiv.org/abs/1906.11238',
    simPath: '/simulations?module=universe-laws&sub=black-hole',
    simLabel: 'Open Black Hole & Time Dilation Lab',
    relatedIds: ['kerr-frame-dragging', 'gravitational-lensing', 'hawking-redshift'],
  },
  {
    id: 'kerr-frame-dragging',
    term: 'Kerr Spinning Black Hole, Ergosphere & Penrose Extraction',
    symbol: 'a*, r_+, r_ergo',
    units: '0 ≤ a* ≤ 0.998',
    category: 'Cosmos & Relativity',
    equationLatex: 'r_+ = r_g\\!\\left(1 + \\sqrt{1 - a_*^2}\\right), \\qquad \\Delta E_{\\text{Penrose}} \\le 29\\%\\,Mc^2',
    eli5: 'Spin a marble inside thick honey and all the honey nearby gets dragged into a whirlpool! Spinning Kerr black holes twist empty space itself inside a boundary called the Ergosphere—letting particles drop in backwards and shoot out with stolen black-hole energy!',
    beginner: 'A rotating black hole drags spacetime around its equator inside an Ergosphere (2 r_g), shrinking the inner stable orbit and powering colossal polar jets.',
    undergrad: 'Kerr metric horizon r_+ = r_g(1 + √(1-a*²)) shrinks as spin a* = Jc/GM² approaches the Thorne 0.998 limit, dragging prograde ISCO from 6 r_g down to 1.24 r_g.',
    researcher: 'Blandford–Znajek magnetic flux threading the ergosphere taps up to 29% irreducible-mass rotational energy to launch AGN relativistic jets observed in M87*.',
    cernContext: 'Unifies relativistic jet acceleration astrophysics with extreme curved-spacetime frame-dragging.',
    cernValue: 'r_ergo = 2 r_g · ISCO → 1.24 r_g · ≤29% Mc²',
    paperLabel: 'Kerr (1963) / arXiv:1906.11238',
    paperUrl: 'https://arxiv.org/abs/1906.11238',
    simPath: '/simulations?module=universe-laws&sub=kerr-bh',
    simLabel: 'Open Kerr Frame-Dragging Lab',
    relatedIds: ['black-hole-horizon', 'gravitational-waves'],
  },
  {
    id: 'wormhole-bridge',
    term: 'Traversable Wormhole (Einstein-Rosen Bridge)',
    symbol: 'b₀, r(l)',
    units: 'km',
    category: 'Cosmos & Relativity',
    equationLatex: 'r(l) = \\sqrt{b_0^2 + l^2}, \\qquad \\rho + p < 0',
    eli5: 'Draw two dots at opposite ends of a flat piece of paper: an ant has to walk all the way across. Now fold the paper so the dots touch and poke a short pencil tunnel between them—that cosmic shortcut lets you peek right through into Andromeda, though quantum negative energy is needed to stop it from slamming shut!',
    beginner: 'A theoretical curved bridge connecting two distant regions of spacetime, acting as a geometric shortcut shorter than traveling through normal space.',
    undergrad: 'Morris-Thorne static spherically symmetric metric requires flaring-out throat conditions at r = b₀ that violate the Null Energy Condition (T_μν k^μ k^ν < 0), demanding exotic negative-energy stress.',
    researcher: 'Classical Schwarzschild Einstein-Rosen bridges pinch off faster than light can cross; traversable models rely on Casimir-like quantum fields or ER=EPR dualities.',
    cernContext: 'Bridges General Relativity topology with quantum field vacuum stress-energy limits.',
    cernValue: 'Requires ρ + p < 0 Exotic Stress',
    paperLabel: 'Morris & Thorne (1988 Am. J. Phys.)',
    paperUrl: 'https://arxiv.org/abs/2008.06618',
    simPath: '/simulations?module=universe-laws&sub=wormhole',
    simLabel: 'Open Wormhole Portal Simulator',
    relatedIds: ['black-hole-horizon', 'gravitational-lensing'],
  },
  {
    id: 'lagrange-hohmann',
    term: 'Lagrange Points (L1–L5) & Hohmann Orbital Transfer',
    symbol: 'L1–L5, Δv_H',
    units: 'M km · km/s',
    category: 'Cosmos & Relativity',
    equationLatex: 'R_H \\approx a\\!\\left(\\frac{M_2}{3M_1}\\right)^{1/3}, \\qquad v_{\\text{orb}} = \\sqrt{\\frac{\\mu}{r}}',
    eli5: 'Between Earth and Sun tugging in opposite directions lie 5 magic calm cosmic parking pockets (L1–L5) where telescopes like James Webb float stably for years! To climb between circular orbits without wasting fuel, rockets glide up half an ellipse using just two short Hohmann burns.',
    beginner: 'Special gravitational balance spots (like Sun–Earth L2 at 1.5 million km) plus fuel-optimal elliptical transfers connecting circular orbits.',
    undergrad: 'Restricted three-body rotating frame yields collinear saddle points (L1–L3) and triangular Trojans (L4–L5); Hohmann ellipses minimize total Δv between coplanar circular radii.',
    researcher: 'James Webb Space Telescope orbits Sun–Earth L2 in a periodic halo trajectory minimizing thermal radiation from both Earth and Sun.',
    cernContext: 'Complements space-borne dark-matter/CMB observatories (Planck, Euclid at L2) cross-checked against CERN collider data.',
    cernValue: 'Sun–Earth L2 ≈ 1.50M km · LEO→GEO ≈ 3.89 km/s',
    paperLabel: 'JWST L2 Trajectory (NASA NTRS)',
    paperUrl: 'https://ntrs.nasa.gov/citations/20180005092',
    simPath: '/simulations?module=universe-laws&sub=lagrange-orbits',
    simLabel: 'Open Lagrange L1–L5 & Hohmann Lab',
    relatedIds: ['tsiolkovsky-rocket', 'hawking-redshift'],
  },
  {
    id: 'hawking-redshift',
    term: 'Hawking Radiation & Cosmic Expansion',
    symbol: 'T_H, z',
    units: 'K / dimensionless',
    category: 'Cosmos & Relativity',
    equationLatex: 'T_H = \\frac{\\hbar c^3}{8\\pi G M k_B}, \\qquad 1+z = \\frac{a_0}{a(t)}',
    eli5: 'Empty space sparkles with tiny virtual particle-antiparticle pairs popping in and out! Right on a black hole edge, one falls in while the other escapes—slowly shrinking the black hole. Meanwhile across the Universe, stretching space itself stretches blue starlight toward red (cosmic redshift)!',
    beginner: 'Quantum vacuum fluctuations cause black holes to glow faintly and slowly evaporate, while cosmic dark energy stretches space and redshifts light waves.',
    undergrad: 'Hawking temperature scales inversely with black hole mass T_H ∝ 1/M; cosmological Friedmann expansion stretches emitted photon wavelengths proportionally to 1/a(t).',
    researcher: 'Direct Hawking evaporation of micro-black holes in extra-dimension TeV scenarios has been searched for at ATLAS & CMS via high-multiplicity isotropic final states.',
    cernContext: 'Constrained at LHC by ATLAS/CMS micro-black-hole searches; links QFT vacuum to cosmology.',
    cernValue: 'T_H ∝ 1/M · H₀ ≈ 67.4 km/s/Mpc',
    paperLabel: 'Hawking (1974) / arXiv:1807.06209 (Planck)',
    paperUrl: 'https://arxiv.org/abs/1807.06209',
    simPath: '/simulations?module=universe-laws&sub=cosmos-hawking',
    simLabel: 'Open Hawking & Expanding Space Lab',
    relatedIds: ['black-hole-horizon', 'met'],
  },
  {
    id: 'gravitational-waves',
    term: 'Gravitational Waves & Binary Mergers',
    symbol: 'h(t), ℳ_c',
    units: 'Hz / strain',
    category: 'Cosmos & Relativity',
    equationLatex: 'f_{\\text{GW}} = \\frac{1}{\\pi}\\sqrt{\\frac{G(M_1+M_2)}{r^3}}, \\qquad \\mathcal{M}_c = \\frac{(M_1 M_2)^{3/5}}{(M_1+M_2)^{1/5}}',
    eli5: 'Two bowling balls swirling closer on a trampoline send out ripples across the sheet—getting faster and louder until they slam together with a rising cosmic "whoop!" chirp detected by LIGO lasers on Earth!',
    beginner: 'Ripples in the fabric of spacetime itself emitted when massive black holes or neutron stars orbit and spiral together.',
    undergrad: 'Quadrupole tensor perturbations h_+ and h_× propagate at c with frequency twice the orbital frequency, carrying away orbital energy until ISCO plunge and ringdown.',
    researcher: 'First directly detected in GW150914 (36 + 29 M☉ merger, peak luminosity ~3.6×10⁴⁹ W) via 4 km Fabry-Pérot Michelson laser interferometers.',
    cernContext: 'Tests General Relativity in extreme strong-field gravity complementary to collider searches.',
    cernValue: 'GW150914: ΔL/L ~ 10⁻²¹',
    paperLabel: 'arXiv:1602.03837 (LIGO GW150914)',
    paperUrl: 'https://arxiv.org/abs/1602.03837',
    simPath: '/simulations?module=universe-laws&sub=gw-merger',
    simLabel: 'Open LIGO Merger Chirp Sim',
    relatedIds: ['black-hole-horizon', 'neutron-star-pulsar'],
  },
  {
    id: 'neutron-star-pulsar',
    term: 'Neutron Stars, Pulsars & TOV Limit',
    symbol: 'M_TOV, v_esc',
    units: '2.17 M☉ / %c',
    category: 'Cosmos & Relativity',
    equationLatex: 'v_{\\text{esc}} = \\sqrt{\\frac{2GM}{R}}, \\qquad M_{\\text{TOV}} \\approx 2.17\\,M_\\odot',
    eli5: 'Imagine squishing our entire Sun down to the size of a single city (just 22 km wide)! Just one teaspoon of a neutron star weighs a billion tons, and spinning pulsars sweep lighthouse radio beams up to 716 times EVERY second!',
    beginner: 'Ultra-dense collapsed star cores supported by quantum neutron pressure; push mass above ~2.17 Suns and it collapses into a black hole.',
    undergrad: 'Degenerate QCD nuclear matter reaches supranuclear densities (~4×10¹⁷ kg/m³) with relativistic escape velocities ~0.55–0.70 c until exceeding the Tolman-Oppenheimer-Volkoff limit.',
    researcher: 'Connects equation-of-state QCD physics (ALICE heavy-ion dense matter) with multimessenger neutron star mergers (GW170817).',
    cernContext: 'Heavy-ion QCD nuclear equation-of-state studies at ALICE inform neutron-star core pressure.',
    cernValue: '1 teaspoon ≈ 2B metric tons · M_TOV ≈ 2.17 M☉',
    paperLabel: 'arXiv:1710.05832 (GW170817 EOS)',
    paperUrl: 'https://arxiv.org/abs/1710.05832',
    simPath: '/simulations?module=universe-laws&sub=pulsar-stars',
    simLabel: 'Open Pulsar & TOV Collapse Sim',
    relatedIds: ['gravitational-waves', 'black-hole-horizon'],
  },
  {
    id: 'tsiolkovsky-rocket',
    term: 'Rocket Equation, Specific Impulse & Nozzle Expansion',
    symbol: 'Δv, I_sp',
    units: 'km/s · seconds',
    category: 'Cosmos & Relativity',
    equationLatex: '\\Delta v = I_{\\text{sp}}\\,g_0\\,\\ln\\left(\\frac{m_0}{m_f}\\right), \\qquad F = \\dot{m}\\,v_e + (p_e - p_a)A_e',
    eli5: 'Let go of an inflated balloon and air blasts out the back while the balloon rockets forward! Specific impulse (I_sp) measures how many seconds a kilogram of fuel gives 1 kg of push—Cryogenic LH₂ engines like ISRO CE-20 & NASA RS-25 get ~442–452 s, while SpaceX Merlin/Raptor trade slight I_sp for dense compact punch!',
    beginner: 'Governs how much velocity change a rocket achieves from exhaust speed (I_sp) and propellant fraction (m₀/mf). Real engines from SpaceX, NASA, ISRO, ESA, JAXA, and China optimize chamber pressure and nozzle expansion across altitude.',
    undergrad: 'Derives from conservation of momentum dp = 0 in variable-mass ejection; atmospheric pressure compresses sea-level plumes into Mach shock diamonds while vacuum lowers back-pressure p_a -> 0 to boost nozzle thrust.',
    researcher: 'Full-flow staged combustion (Raptor 3 at 35 MPa), expander bleed (JAXA LE-9), oxidizer-rich kerosene (YF-100 / SCE-200), and hydrolox staged combustion (RS-25) push metallurgical & cryogenic turbo-pump frontiers.',
    cernContext: 'Uses the same cryogenic liquid-helium/liquid-hydrogen fluid engineering & UHV turbopump technology pioneered for superconducting collider rings.',
    cernValue: '7.8 km/s LEO · 452 s (RS-25) · 35 MPa (Raptor 3)',
    paperLabel: 'NASA SP-125 / Space Propulsion Review',
    paperUrl: 'https://ntrs.nasa.gov/citations/19710019929',
    simPath: '/simulations?module=rocket-aero&sub=rockets',
    simLabel: 'Open NASA/SpaceX/ISRO Rocket Bench',
    relatedIds: ['static-fire-propellants', 'mach-shock-aerodynamics'],
  },
  {
    id: 'static-fire-propellants',
    term: 'Propellant Mixture Ratio (O/F), c* & Static-Fire Test Stands',
    symbol: 'O/F, c*, C_F',
    units: 'm/s · kN',
    category: 'Cosmos & Relativity',
    equationLatex: 'c^* = \\frac{P_c\\,A_t}{\\dot{m}} \\propto \\sqrt{\\frac{T_c}{M_{\\text{mol}}}}, \\qquad I_{\\text{sp}} = \\frac{c^*\\,C_F}{g_0}',
    eli5: 'Bolting a giant rocket engine sideways onto a concrete flame trench lets engineers test fuel recipes safely on the ground! Running slightly fuel-rich puts extra super-light hydrogen in the exhaust so gas flies faster—while too much oxygen turns the chamber into a blowtorch that melts copper walls!',
    beginner: 'Balances oxidizer vs fuel mass ratio across Hydrolox (LOX/LH₂), Methalox (LOX/LCH₄), Kerolox (LOX/RP-1), Hypergolics, and Solid boosters to maximize c* without melting nozzles.',
    undergrad: 'Characteristic velocity c* measures combustion efficiency inside the chamber, peaking slightly fuel-rich of stoichiometric due to lower mean exhaust molecular weight M_mol; CF amplifies Isp through De Laval expansion ratio Ae/At.',
    researcher: 'Water deluge trenches suppress ~200 dB acoustic shock waves while regenerative fuel cooling channels protect chamber liners below thermal ablation limits.',
    cernContext: 'High-pressure cryogenic manifold valves, radiation thermal monitoring, and fluid dynamics match collider cryogenic transfer test stands.',
    cernValue: 'Hydrolox c* ≈ 2,390 m/s (O/F 6.0) · Methalox ≈ 1,860 m/s',
    paperLabel: 'Sutton Rocket Propulsion Elements',
    paperUrl: 'https://ntrs.nasa.gov/citations/19710019929',
    simPath: '/simulations?module=rocket-aero&sub=test-stand',
    simLabel: 'Open Static Fire Propellant Test Stand',
    relatedIds: ['tsiolkovsky-rocket', 'mach-shock-aerodynamics'],
  },
  {
    id: 'mach-shock-aerodynamics',
    term: 'Mach Shock Cones, Jet Cycles & Aerodynamics',
    symbol: 'M, sin μ = 1/M',
    units: 'Mach / kPa',
    category: 'Cosmos & Relativity',
    equationLatex: '\\sin\\mu = \\frac{1}{M}, \\qquad L = \\tfrac{1}{2}\\rho V^2 A\\,C_L, \\qquad T_0 = T_a\\left(1 + \\tfrac{\\gamma - 1}{2}M^2\\right)',
    eli5: 'A boat moving faster than water ripples creates a sharp V-shaped wake; a jet flying faster than sound compresses air molecules faster than pressure warnings can travel ahead—creating a sonic boom cone and intense nose heating!',
    beginner: 'Describes subsonic lift, aerodynamic wing stall (>15°), supersonic shock wave angles shrinking as Mach rises, and why engines transition from Turbofans to Afterburners, Ramjets, and Scramjets.',
    undergrad: 'Compressible isentropic flow yields stagnation temperature rise proportional to M² and transonic wave-drag divergence near Mach 0.85–1.2.',
    researcher: 'Supersonic combustion ramjets (scramjets) burn fuel directly inside supersonic internal flow at Mach 5–8 where turbine blades would melt.',
    cernContext: 'Relativistic beam shockwaves (Cherenkov radiation cones sin θ = 1/(βn)) obey the exact optical mathematical analogue of supersonic Mach cones!',
    cernValue: 'Mach 1 ≈ 340 m/s (sea level) · 30° cone at Mach 2',
    paperLabel: 'NACA Report 1135 (Compressible Flow)',
    paperUrl: 'https://ntrs.nasa.gov/citations/19930091059',
    simPath: '/simulations?module=rocket-aero&sub=aero',
    simLabel: 'Open Supersonic Wind Tunnel & Jets',
    relatedIds: ['tsiolkovsky-rocket', 'cherenkov-rich'],
  },
  {
    id: 'courant-snyder-optics',
    term: 'Courant-Snyder Beam Optics & HL-LHC Crab Cavities',
    symbol: 'β*, ε_n',
    units: 'meters · μm·rad',
    category: 'Accelerators',
    equationLatex: '\\sigma = \\sqrt{\\frac{\\beta^*\\,\\varepsilon_n}{\\gamma}}, \\qquad \\mathcal{L} \\propto \\frac{1}{\\beta^*}',
    eli5: 'Imagine focusing sunlight with a magnifying glass down to a microscopic pinhole! Quadrupole magnets act like magnetic lenses squeezing wide proton beams down to a tiny 16-micrometer crosshair inside ATLAS & CMS—while Crab Cavities tilt bunches slightly so every proton hits head-on!',
    beginner: 'Beta-star (β*) measures how tightly quadrupole magnets focus colliding beams; smaller β* dramatically increases collision luminosity.',
    undergrad: 'Transverse betatron oscillations follow Hill’s equation x″ + K(s)x = 0 with beam envelope σ(s) = √(ε β(s)); Liouville invariance forces divergence to flare as spot size shrinks.',
    researcher: 'HL-LHC pushes β* down to 15 cm using high-gradient Nb₃Sn inner-triplet quadrupoles paired with 400 MHz RF crab cavities recovering geometric overlap factor F → 1.',
    cernContext: 'Core accelerator physics of LHC Run 3 and Long Shutdown 3 (2026–2030) HL-LHC upgrade.',
    cernValue: 'β* = 30 cm (Run 3) → 15 cm (HL-LHC)',
    paperLabel: 'CERN-ACC-2015-0140 (HL-LHC TDR)',
    paperUrl: 'https://cds.cern.ch/record/2116337',
    simPath: '/simulations?module=crab',
    simLabel: 'Open HL-LHC Crab & Optics Lab',
    relatedIds: ['luminosity', 'hl-lhc-fcc-horizon'],
  },
  {
    id: 'hl-lhc-fcc-horizon',
    term: 'HL-LHC (2030) & 91 km Future Circular Collider (FCC)',
    symbol: 'FCC-ee / hh',
    units: '91 km · 14–100 TeV',
    category: 'Accelerators',
    equationLatex: '\\Delta E_{\\text{sync}} \\propto \\frac{E^4}{m^4 \\rho}, \\qquad \\mathcal{L}_{\\text{int}} \\approx 3{,}000\\text{ fb}^{-1}',
    eli5: 'After finishing LHC Run 3 in June 2026 (~550 fb⁻¹), CERN’s next two giant steps are upgrading the current 27 km ring into High-Luminosity LHC (2030, 5× brighter collisions!), and studying an even bigger 91 km underground ring under Geneva & France!',
    beginner: 'CERN’s roadmap from 2026 Long Shutdown 3 into High-Luminosity LHC Run 4 (2030) and the 91 km Future Circular Collider (FCC-ee Higgs factory followed by 100 TeV FCC-hh).',
    undergrad: 'Leptons lose synchrotron power E⁴/(m⁴ρ) rapidly in tight rings—necessitating a 91 km tunnel for 365 GeV e+e- top/Higgs factories before 16 T Nb₃Sn/HTS magnets push hadron collisions to 100 TeV.',
    researcher: '2026 European Strategy highlights staged FCC-ee (Z, W, H, tt̄) delivering >10⁶ Higgs bosons with sub-percent coupling precision followed by FCC-hh.',
    cernContext: 'Defines CERN’s frontier experimental programme from July 2026 LS3 well into the 2040s–2070s.',
    cernValue: 'Run 3: ~550 fb⁻¹ · HL-LHC: ~3,000 fb⁻¹ · FCC: 91 km',
    paperLabel: 'CERN 2026 Strategy / FCC CDR',
    paperUrl: 'https://home.cern/science/accelerators/future-circular-collider',
    simPath: '/simulations?module=fcc',
    simLabel: 'Open FCC 91km Collider Simulator',
    relatedIds: ['courant-snyder-optics', 'magnetic-rigidity'],
  },
  {
    id: 'cherenkov-rich',
    term: 'Cherenkov Light Cones (LHCb RICH) & Medipix3',
    symbol: 'cos θ_c = 1/(βn)',
    units: 'n > 1 · keV K-edge',
    category: 'Detectors',
    equationLatex: '\\cos\\theta_c = \\frac{1}{\\beta\\,n}, \\qquad I(E) = I_0 e^{-\\mu(E)x}',
    eli5: 'When a subatomic particle zooms through clear gas FASTER than light travels inside that gas, it sheds a glowing blue sonic-boom halo of photons! LHCb measures those halo ring sizes to tell Pions from Kaons apart—and CERN’s Medipix3 sensor chips turned that photon-counting tech into full-color medical 3D X-rays!',
    beginner: 'Optical shockwave cones emitted when β > 1/n inside a medium (RICH particle ID), plus CERN-invented spectral photon-counting chips (Medipix3) revealing tissue & metal X-ray K-edges.',
    undergrad: 'Cherenkov ring angle θ_c measures particle velocity β; combining β with magnetic tracker momentum p = γmv identifies particle rest mass m (π vs K vs p).',
    researcher: 'LHCb RICH-1 (C₄F₁₀, n=1.0014) & RICH-2 separate kaons from pions across 2–100 GeV/c, while Medipix3 spectral CT bins single photons into gold/iodine/calcium K-edge energy channels.',
    cernContext: 'Cornerstone of LHCb heavy-flavor CP violation and CERN’s flagship medical spin-off technology.',
    cernValue: 'C₄F₁₀ n = 1.0014 · 300 μm silicon pixels',
    paperLabel: 'arXiv:1211.6759 (LHCb RICH)',
    paperUrl: 'https://arxiv.org/abs/1211.6759',
    simPath: '/simulations?module=rich-medipix',
    simLabel: 'Open RICH & Medipix3 Color X-Ray',
    relatedIds: ['mach-shock-aerodynamics', 'bragg-peak-therapy'],
  },
  {
    id: 'magnetic-monopole-moedal',
    term: 'Dirac Magnetic Monopole & MoEDAL Trap',
    symbol: 'g_D = 68.5 e',
    units: '~4,700× MIP',
    category: 'Detectors',
    equationLatex: 'g_D = \\frac{\\hbar c}{2e} \\approx 68.5\\,e, \\qquad Z_{\\text{eff}} \\propto \\beta\\,g_D',
    eli5: 'Every fridge magnet always has BOTH a North pole and a South pole—cut one in half and you get two smaller North+South magnets! Paul Dirac proved that if even ONE pure lone North pole (monopole) exists, it explains why electric charges come in exact steps—and CERN’s MoEDAL hunts them with plastic track sheets & aluminum bars!',
    beginner: 'Hypothetical isolated North or South magnetic charges ionizing detectors ~4,700 times more intensely than ordinary muons and deflecting along B-field lines.',
    undergrad: 'Dirac quantization condition eg = nħc/2 implies unit magnetic charge g_D ≈ 68.5e; unlike electric charges curving in circles ⊥ B, monopoles accelerate parabolically along magnetic field lines.',
    researcher: 'MoEDAL-MAPP at LHC Point 8 uses Nuclear Track Detectors (CR-39) and superconducting SQUID magnetometers scanning 800 kg trapped aluminum rods.',
    cernContext: 'Dedicated LHC Run 3 search experiment exploring quantized magnetism beyond the Standard Model.',
    cernValue: '4,700× ionization · g_D = 68.5 e',
    paperLabel: 'arXiv:2311.06509 (MoEDAL Run 3)',
    paperUrl: 'https://arxiv.org/abs/2311.06509',
    simPath: '/simulations?module=monopole-arena',
    simLabel: 'Open MoEDAL Monopole Arena',
    relatedIds: ['magnetic-rigidity', 'displaced-vertex-llp'],
  },
  {
    id: 'displaced-vertex-llp',
    term: 'Displaced Vertices, Long-Lived Particles & FASER',
    symbol: 'γcτ',
    units: 'mm → 480 m',
    category: 'Detectors',
    equationLatex: 'd_{\\text{lab}} = \\gamma\\,\\beta\\,c\\,\\tau',
    eli5: 'Usually particles born at CERN explode immediately at the center crosshair! Hidden dark-sector "long-lived" particles glide quietly right through steel walls before popping back into visible light millimeters—or 480 meters downstream inside FASER’s quiet side tunnel!',
    beginner: 'Particles with noticeable lifetimes fly centimeters inside ATLAS/CMS or hundreds of meters to FASER before decaying away from the collision point.',
    undergrad: 'Time dilation stretches lab decay length by Lorentz factor γ (d = γβcτ), shifting decay vertices out into muon chambers or forward tunnels.',
    researcher: 'FASER & FASERnu (480 m downstream in TI12) observed the first collider neutrinos in 2023 while SHiP/BDF in SPS ECN3 targets hidden portals across GeV scales.',
    cernContext: 'Major 2023–2030+ frontier combining ATLAS/CMS LLP triggers, FASER, SND@LHC, and approved SHiP.',
    cernValue: 'FASER: 480 m baseline · First collider ν (2023)',
    paperLabel: 'arXiv:2303.14185 (FASER First ν)',
    paperUrl: 'https://arxiv.org/abs/2303.14185',
    simPath: '/simulations?module=displaced-vertex',
    simLabel: 'Open Displaced Vertex LLP Lab',
    relatedIds: ['neutrino-oscillation', 'cast-solar-axion'],
  },
  {
    id: 'ewsb-mexican-hat',
    term: 'Electroweak Symmetry Breaking (Mexican Hat Potential)',
    symbol: 'V(φ), T_c',
    units: 'Tc ≈ 159.5 GeV',
    category: 'Quantum & Higgs',
    equationLatex: 'V(\\phi) = \\mu^2|\\phi|^2 + \\lambda|\\phi|^4, \\qquad v = 246.22\\text{ GeV}',
    eli5: 'Right after the blazing-hot Big Bang, every particle zoomed massless at light speed like a marble balanced at the peak of a Mexican sombrero hat! Once space cooled past Tc = 159.5 GeV, the marble rolled down into the hat’s brim—switching mass ON across the universe!',
    beginner: 'Early-universe cooling phase transition where the Higgs field settled at a non-zero vacuum value v = 246.2 GeV, giving W, Z, and fermions mass while photons stayed massless.',
    undergrad: 'Above Tc, thermal corrections keep symmetric minimum ⟨φ⟩ = 0; below Tc, spontaneous SU(2)_L × U(1)_Y → U(1)_EM symmetry breaking generates longitudinal gauge boson polarizations.',
    researcher: 'Renormalization-group evolution of quartic self-coupling λ(μ) depends delicately on m_H = 125.25 GeV and m_t = 172.69 GeV, placing the Standard Model vacuum inside the metastable regime near 10^10–10^12 GeV.',
    cernContext: 'Tested directly by LHC Higgs coupling & di-Higgs (κ_λ) measurements.',
    cernValue: 'Tc = 159.5 GeV · v = 246.22 GeV',
    paperLabel: 'arXiv:1307.3536 (SM Vacuum Stability)',
    paperUrl: 'https://arxiv.org/abs/1307.3536',
    simPath: '/simulations?module=higgs-ewsb',
    simLabel: 'Open Higgs Mexican Hat Lab',
    relatedIds: ['higgs-boson', 'hawking-redshift'],
  },
  {
    id: 'cast-solar-axion',
    term: 'Solar Axions, Dark Matter & Primakoff Conversion',
    symbol: 'g_{aγ}, m_a',
    units: 'eV · GeV⁻¹',
    category: 'Quantum & Higgs',
    equationLatex: 'P_{a\\to\\gamma} \\propto (g_{a\\gamma} B L)^2 \\operatorname{sinc}^2\\!\\left(\\frac{qL}{2}\\right)',
    eli5: 'CERN recycled a real 9-Tesla prototype LHC dipole magnet into a sun-tracking telescope! If invisible Dark-Matter Axions pour out of the Sun’s core, that intense magnet helps them magically flip into crisp X-ray photons when matching helium gas tunes the light speed!',
    beginner: 'Strong magnetic fields can convert hypothetical Dark-Matter axions from the Sun into detectable X-rays via resonant Primakoff conversion.',
    undergrad: 'Coherent axion-to-photon oscillation inside a magnetic bore of length L peaks when buffer helium plasma imparts an effective photon mass m_γ = m_a.',
    researcher: 'CAST set world-leading limits g_{aγ} < 0.66 × 10⁻¹⁰ GeV⁻¹ across sub-eV mass ranges, seeding next-generation IAXO / BabyIAXO helioscopes.',
    cernContext: 'Clever non-collider Dark Matter experiment reusing flagship LHC magnet engineering.',
    cernValue: '9.0 T · 9.26 m bore · 4.2 keV solar X-rays',
    paperLabel: 'Nature Physics CAST (2017)',
    paperUrl: 'https://arxiv.org/abs/1705.02290',
    simPath: '/simulations?module=dark-matter',
    simLabel: 'Open Dark Matter & CAST Lab',
    relatedIds: ['met', 'ewsb-mexican-hat'],
  },
  {
    id: 'bragg-peak-therapy',
    term: 'Bethe-Bloch Bragg Peak & Hadron Cancer Therapy',
    symbol: '-dE/dx, SOBP',
    units: 'MeV / mm',
    category: 'Nuclear & Data',
    equationLatex: '-\\frac{dE}{dx} \\propto \\frac{z^2}{\\beta^2}\\left[\\ln\\frac{2m_e c^2 \\beta^2\\gamma^2}{I} - \\beta^2\\right]',
    eli5: 'Regular X-rays shine right through a patient—hurting healthy tissue before AND after a tumor! Protons and Carbon ions born in CERN-style accelerators coast gently at high speed and drop almost ALL their energy in one razor-sharp burst (the Bragg Peak) right inside the tumor—then stop dead!',
    beginner: 'Heavy charged beams deposit peak stopping power just millimeters before stopping cleanly inside a tumor, sparing surrounding healthy organs.',
    undergrad: 'As a proton decelerates (β → 0), 1/β² ionization stopping surges sharply to a Bragg Peak before electron capture; stacking beam energies shapes a Spread-Out Bragg Peak (SOBP).',
    researcher: 'CERN technology underpins CNAO, MedAustron, and CERN-MEDICIS theranostic radioisotopes using Synchrotron slow-extraction raster scanning.',
    cernContext: 'One of CERN’s highest-impact medical spin-offs treating thousands of cancer patients worldwide.',
    cernValue: '70–250 MeV p⁺ · ~400 MeV/u ¹²C',
    paperLabel: 'PDG Passage of Particles / CERN-MEDICIS',
    paperUrl: 'https://pdg.lbl.gov/',
    simPath: '/simulations?module=bragg-peak',
    simLabel: 'Open Hadron Therapy Bragg Sim',
    relatedIds: ['isolde-spallation', 'cherenkov-rich'],
  },
  {
    id: 'wlcg-exascale-grid',
    term: 'WLCG Exascale Grid & FAIR Open Data',
    symbol: 'Tier 0–1–2',
    units: 'Exabytes · PB/yr',
    category: 'Nuclear & Data',
    equationLatex: 'T_{\\text{queue}} = \\frac{N_{\\text{events}} \\cdot S_{\\text{event}}}{B_{\\text{link}} \\cdot N_{\\text{sites}}}',
    eli5: 'Because no single computer center on Earth can hold 1+ Exabyte of LHC collisions, CERN shares data across a global spiderweb of 170+ computing centers across 40+ countries—and publishes millions of real collision events free on the internet for anyone to analyze!',
    beginner: 'Worldwide LHC Computing Grid linking CERN Tier-0 with national Tier-1 archives and university Tier-2 compute clusters across the globe.',
    undergrad: 'Hierarchical Tier-0 (CERN Meyrin/Prevessin) -> Tier-1 (13 large national tape/disk centers) -> Tier-2 (>150 regional analysis sites) discrete-event queuing pipeline.',
    researcher: 'Processes >100 PB of fresh Run 3 data yearly while preparing for HL-LHC exascale event sizes via DOMA data lakes and public FAIR Open Data releases.',
    cernContext: 'Backbone computing infrastructure powering every LHC publication and CERN Open Data release.',
    cernValue: '170+ sites · >1 Exabyte under management',
    paperLabel: 'WLCG TDR / CERN Open Data Portal',
    paperUrl: 'https://opendata.cern.ch/',
    simPath: '/computing',
    simLabel: 'Open WLCG Computing Grid Twin',
    relatedIds: ['trigger-daq', 'five-sigma'],
  },
  {
    id: 'oberth-slingshot',
    term: 'Gravity Assist & Oberth Effect',
    symbol: 'δ, ΔKE',
    units: 'deg · km/s',
    category: 'Cosmos & Relativity',
    equationLatex: '\\sin\\!\\left(\\frac{\\delta}{2}\\right) = \\frac{1}{1 + r_p v_\\infty^2/\\mu}, \\qquad \\Delta KE \\approx m v_p\\,\\Delta v',
    eli5: 'Bounce a tennis ball off a fast train and it steals speed for free—and firing your rocket right at deepest dive (periapsis) multiplies the kinetic energy kick!',
    beginner: 'Spacecraft whip past giant planets to borrow orbital momentum without burning propellant, amplifying any periapsis burn via the Oberth effect.',
    undergrad: 'Hyperbolic turning angle δ = 2 arcsin(1/e) rotates v_∞ in the planet frame, changing heliocentric speed while conserving planet-relative |v_∞|.',
    researcher: 'Used by Voyager 1/2 (Grand Tour), Cassini-Huygens (VVEJGA), Parker Solar Probe, and ESA/NASA Europa Clipper.',
    cernContext: 'Applies classical conservation of linear/angular momentum across moving gravitational potentials.',
    cernValue: 'Jupiter max bend > 80° · 2×–4× Oberth leverage',
    paperLabel: 'NASA SP-4110 (Voyager Gravity Assist)',
    paperUrl: 'https://science.nasa.gov/mission/voyager/',
    simPath: '/simulations?module=rocket-aero&sub=slingshot',
    simLabel: 'Open Gravity Assist & Oberth Lab',
    relatedIds: ['lagrange-points', 'tsiolkovsky-rocket'],
  },
  {
    id: 'sutton-graves-reentry',
    term: 'Re-entry Plasma & Sutton–Graves Heating',
    symbol: 'q_conv',
    units: 'W/cm² · g',
    category: 'Cosmos & Relativity',
    equationLatex: 'q_{\\text{conv}} = k_{\\text{SG}}\\sqrt{\\frac{\\rho}{R_n}}\\,v^3, \\qquad g_{\\text{peak}} = \\frac{v_E^2\\sin\\gamma}{2eHg_0}',
    eli5: 'Slamming into air at 28,000–40,000 km/h squashes air ahead of the heat shield into glowing plasma hot enough to block radio signals!',
    beginner: 'Blunt heat shields stand off extreme hypersonic bow-shock plasma while surviving steep thermal loads via v³ aerodynamic heating.',
    undergrad: 'Sutton-Graves convective flux scales inversely with √Rn (favoring blunt capsules) and cubically with entry speed; Allen-Eggers determines deceleration g-loads.',
    researcher: 'Apollo/Orion lunar returns (~11.2 km/s) reach ~4× LEO Dragon convective heating plus strong radiative shock-layer emission.',
    cernContext: 'Shares high-temperature dissociated plasma & radiative transport physics with extreme calorimetry environments.',
    cernValue: 'LEO 7.8 km/s · Lunar 11.2 km/s · 3200 K blackout',
    paperLabel: 'NASA TN D-6440 (Sutton–Graves 1971)',
    paperUrl: 'https://ntrs.nasa.gov/citations/19710023751',
    simPath: '/simulations?module=rocket-aero&sub=reentry',
    simLabel: 'Open Heat Shield Plasma Tunnel',
    relatedIds: ['tsiolkovsky-rocket', 'mach-cone'],
  },
  {
    id: 'hall-ion-thruster',
    term: 'Hall-Effect Ion & Nuclear Thermal Propulsion',
    symbol: 'F_ion, Isp',
    units: '3,000 s · mN–N',
    category: 'Cosmos & Relativity',
    equationLatex: 'F = \\frac{2\\eta P}{g_0 I_{\\text{sp}}}, \\qquad v_e \\approx 30\\text{ km/s (Xe)}',
    eli5: 'Instead of a short roaring fireball, an Ion engine glows electric blue while kicking Xenon ions backward 8× faster than chemical rockets—saving mountains of fuel!',
    beginner: 'Electric magnetic fields accelerate charged Xenon propellant continuously for months, achieving ~3,000 s Isp.',
    undergrad: 'Crossed E × B fields trap Hall electrons to ionize Xenon while electrostatically exhausting ions quasi-neutrally.',
    researcher: 'Powers Starlink station-keeping, NASA Dawn (Ceres/Vesta), Psyche, and Lunar Gateway PPE 50 kW solar-electric array.',
    cernContext: 'Directly mirrors CERN electromagnetic particle acceleration physics applied to spacecraft thrust.',
    cernValue: 'Isp ~ 3,000 s (Ion) · 900 s (NERVA)',
    paperLabel: 'JPL Fundamentals of Electric Propulsion',
    paperUrl: 'https://descanso.jpl.nasa.gov/',
    simPath: '/simulations?module=rocket-aero&sub=deep-propulsion',
    simLabel: 'Open Ion & NERVA Thruster Lab',
    relatedIds: ['tsiolkovsky-rocket', 'oberth-slingshot'],
  },
  {
    id: 'chandrasekhar-supernova',
    term: 'Chandrasekhar Limit & Core-Collapse Supernova',
    symbol: 'M_Ch',
    units: '1.44 M☉',
    category: 'Cosmos & Relativity',
    equationLatex: 'M_{\\text{Ch}} \\approx 1.44\\,M_\\odot, \\qquad E_\\nu \\approx 3\\times 10^{46}\\text{ J}',
    eli5: 'When a heavy star’s iron core reaches 1.44 Suns, quantum electrons can no longer hold back gravity—so the core implodes in milliseconds and blows the star apart!',
    beginner: 'Stars below ~8 solar masses gently shed planetary nebulae into White Dwarfs; massive ≥8 M☉ stars detonate in Type II supernovae leaving Neutron Stars or Black Holes.',
    undergrad: 'Ultrarelativistic electron degeneracy pressure scales slower than gravitational pressure above 1.44 M☉, triggering inverse beta decay and core bounce.',
    researcher: 'Releases ~99% of binding energy (~3×10⁴⁶ J) as MeV neutrinos observed famously from SN 1987A by Kamiokande-II and IMB.',
    cernContext: 'Bridges Fermi–Dirac quantum degeneracy, weak nuclear capture, and supernova neutrino astrophysics studied at CERN.',
    cernValue: 'M_Ch = 1.44 M☉ · v_shock > 10,000 km/s',
    paperLabel: 'Chandrasekhar (1931) ApJ / SN 1987A',
    paperUrl: 'https://arxiv.org/abs/astro-ph/0009093',
    simPath: '/simulations?module=universe-laws&sub=supernova',
    simLabel: 'Open Supernova & Star Fates Lab',
    relatedIds: ['tov-pulsar', 'neutrino-oscillation'],
  },
  {
    id: 'tidal-spaghettification',
    term: 'Roche Radius & Tidal Spaghettification',
    symbol: 'Δa_tidal',
    units: 'm/s² · g',
    category: 'Cosmos & Relativity',
    equationLatex: '\\Delta a = \\frac{2GM\\,\\Delta r}{r^3}, \\qquad r_R \\approx 2.44\\!\\left(\\frac{3M}{4\\pi\\rho}\\right)^{1/3}',
    eli5: 'Gravity weakens sharply with distance—so diving feet-first toward a small black hole stretches you like long noodle dough before you even reach the edge!',
    beginner: 'Differential gravity between the near and far sides of an object tears stars or probes apart inside the tidal disruption radius.',
    undergrad: 'Because r_s ∝ M while Roche radius r_R ∝ M^{1/3}, stellar-mass black holes spaghettify objects outside r_s, whereas supermassive BHs have gentle horizon tides.',
    researcher: 'Powers luminous Tidal Disruption Events (TDEs) observed across optical/X-ray sky surveys when stars pass inside the Hills radius.',
    cernContext: 'Illustrates Riemann curvature tensor geodesic deviation in General Relativity.',
    cernValue: 'Stellar BH: tears OUTSIDE r_s · SMBH: crosses intact',
    paperLabel: 'Hills (1975) Nature / TDE Physics',
    paperUrl: 'https://arxiv.org/abs/2008.05487',
    simPath: '/simulations?module=universe-laws&sub=spaghettification',
    simLabel: 'Open Spaghettification Lab',
    relatedIds: ['kerr-frame-dragging', 'gravitational-lensing'],
  },
  {
    id: 'exoplanet-transit',
    term: 'Exoplanet Transit & Goldilocks Habitable Zone',
    symbol: 'ΔF, a_HZ',
    units: 'ppm · AU',
    category: 'Cosmos & Relativity',
    equationLatex: '\\Delta F = \\left(\\frac{R_p}{R_*}\\right)^2, \\qquad a_{\\text{AU}}^3 = M_*\\!\\left(\\frac{P}{\\text{yr}}\\right)^2',
    eli5: 'Whenever a distant planet passes in front of its star, it blocks a tiny fraction of light like a moth crossing a headlight—telling astronomers its exact radius and year!',
    beginner: 'Measuring tiny dips in starlight detects thousands of exoplanets, while the Goldilocks Habitable Zone tracks where liquid surface water can survive.',
    undergrad: 'Combined transit photometry (radius Rp/R*) and radial-velocity Doppler wobble (planet mass) yields bulk planet density (rocky vs gas giant).',
    researcher: 'Primary discovery channel for NASA Kepler, TESS, ESA CHEOPS/PLATO, and JWST transmission spectroscopy.',
    cernContext: 'Uses precision time-series signal filtering and statistical threshold extraction analogous to collider bump hunts.',
    cernValue: 'Earth-Sun transit = 84 ppm · Jupiter = 10,100 ppm',
    paperLabel: 'arXiv:1001.0410 (Kepler Mission)',
    paperUrl: 'https://arxiv.org/abs/1001.0410',
    simPath: '/simulations?module=universe-laws&sub=exoplanets',
    simLabel: 'Open Exoplanet Transit Lab',
    relatedIds: ['five-sigma', 'lagrange-points'],
  },
  {
    id: 'alcubierre-metric',
    term: 'Alcubierre Warp Metric & Negative Energy',
    symbol: 'v_s, T⁰⁰',
    units: 'Multiples of c',
    category: 'Cosmos & Relativity',
    equationLatex: 'ds^2 = -c^2 dt^2 + (dx - v_s f(r_s)\\,dt)^2 + dy^2 + dz^2',
    eli5: 'Instead of breaking Einstein’s speed limit inside space, warp metrics contract spacetime ahead and expand it behind—keeping passengers weightless inside a flat bubble!',
    beginner: 'A theoretical General Relativity spacetime metric that moves a flat passenger region rapidly by distorting surrounding geometry.',
    undergrad: 'Locally particles stay inside their light cones (zero local speed limit violation), but shaping the bubble wall requires violating the Weak/Null Energy Condition.',
    researcher: 'Requires Casimir-like negative energy density ρ < 0 proportional to v_s² / σ² around the toroidal warp wall.',
    cernContext: 'Connects quantum vacuum expectation values and General Relativity stress-energy conditions alongside Morris-Thorne wormholes.',
    cernValue: 'Local clock dτ/dt = 1.000 · Requires T⁰⁰ < 0',
    paperLabel: 'arXiv:gr-qc/0009013 (Alcubierre)',
    paperUrl: 'https://arxiv.org/abs/gr-qc/0009013',
    simPath: '/simulations?module=universe-laws&sub=alcubierre',
    simLabel: 'Open Alcubierre Warp Lab',
    relatedIds: ['wormhole-bridge', 'gravitational-lensing'],
  },
  {
    id: 'magnetopause-cme',
    term: 'Solar CME, Magnetopause & Aurora Shield',
    symbol: 'r_mp, Kp',
    units: 'R_E · nPa',
    category: 'Cosmos & Relativity',
    equationLatex: 'r_{\\text{mp}} = R_E\\!\\left(\\frac{(2B_0)^2}{2\\mu_0\\,\\rho v^2}\\right)^{1/6}',
    eli5: 'Earth’s magnetic field acts like a giant superhero shield deflecting fierce solar storms—and whenever storm energy sneaks near the poles, the sky lights up with Auroras!',
    beginner: 'Coronal Mass Ejections push Earth’s magnetic boundary inward; severe southward magnetic reconnection triggers G3–G5 geomagnetic storms.',
    undergrad: 'Chapman-Ferraro pressure balance equates dipole magnetic pressure B²/(2μ₀) against solar wind ram pressure ρv², compressing r_mp below 6.6 R_E GEO in extreme CMEs.',
    researcher: 'Carrington-class events (v > 2,000 km/s, strong southward Bz < -30 nT) induce ground geomagnetically induced currents (GICs) and radiation belt enhancements.',
    cernContext: 'Same Lorentz cyclotron & dipole particle-trapping physics governs both Earth’s Van Allen belts and CERN storage rings.',
    cernValue: 'Quiet r_mp ~ 10.5 R_E · GEO 6.6 R_E',
    paperLabel: 'NOAA SWPC / Carrington Space Weather',
    paperUrl: 'https://www.swpc.noaa.gov/',
    simPath: '/simulations?module=universe-laws&sub=space-weather',
    simLabel: 'Open Solar CME & Aurora Lab',
    relatedIds: ['magnetic-rigidity', 'cosmic-rays'],
  },
  {
    id: 'kessler-syndrome',
    term: 'Kessler Syndrome & Orbital Debris Cascade',
    symbol: 'R₀',
    units: 'km/s · years',
    category: 'Cosmos & Relativity',
    equationLatex: 'R_0 = \\sigma_{\\text{shell}}\\,v_{\\text{rel}}\\,N_{\\text{sat}}\\,\\tau_{\\text{deorbit}} \\ge 1',
    eli5: 'Because satellites race at ~28,000 km/h, one crash creates hundreds of flying metal bullets—which can trigger an unstoppable domino cascade if orbits stay crowded!',
    beginner: 'When orbital shell density and debris residence time push R₀ ≥ 1, each collision spawns more fragments faster than atmospheric drag removes them.',
    undergrad: 'Relative hypervelocity impacts (~10 km/s in LEO) fragment spacecraft into thousands of trackable and lethal sub-cm projectiles.',
    researcher: 'Drives strict post-mission 5-year de-orbit regulations and active debris removal missions across 500–1,000 km sun-synchronous shells.',
    cernContext: 'Follows exponential reproduction branching dynamics directly analogous to chain reactions and detector radiation cascades.',
    cernValue: 'LEO impact ~ 10 km/s · R₀ < 1.0 Safe Shell',
    paperLabel: 'Kessler & Cour-Palais (1978) JGR',
    paperUrl: 'https://orbitaldebris.jsc.nasa.gov/',
    simPath: '/simulations?module=universe-laws&sub=kessler',
    simLabel: 'Open Kessler Debris Cascade Lab',
    relatedIds: ['lagrange-points', 'tsiolkovsky-rocket'],
  },
  {
    id: 'solar-system-kepler',
    term: 'Solar System Orrery, Kepler’s Laws & Vis-Viva',
    symbol: 'a, e, T',
    units: 'AU · km/s · yr',
    category: 'Cosmos & Relativity',
    equationLatex: 'v^2 = GM_\\odot\\!\\left(\\frac{2}{r} - \\frac{1}{a}\\right), \\qquad T^2 = \\frac{4\\pi^2}{GM_\\odot}a^3',
    eli5: 'Planets closer to the Sun race around like tight-lane track runners (Mercury hits 47.4 km/s!), while distant ice worlds take centuries per lap—and Voyager 1 crossed 1 Full Light-Day away in Nov 2026!',
    beginner: 'Kepler’s laws describe every elliptical planetary orbit around the Sun; Earth (1.0 AU) orbits inside the liquid-water Goldilocks zone alongside 2026 NASA/ESA probes.',
    undergrad: 'Solving Kepler’s transcendental equation M = E - e sin(E) yields true anomaly ν(t) and heliocentric distance r(t); Vis-Viva governs perihelion speedup and aphelion slowdown.',
    researcher: 'Combines NASA JPL Planetary/Moon Fact Sheets (Galilean, Titan, Enceladus) with Nov/Dec 2026 ephemerides for Voyager 1 (173.45 AU, 1 light-day), Roman L2 First Light, Artemis II, Europa Clipper, and ESA Hera.',
    cernContext: 'Central-force inverse-square kinematics underpins both planetary celestial mechanics and Coulomb scattering.',
    cernValue: 'Earth 1.0 AU (29.8 km/s) · Voyager 1: 173.45 AU',
    paperLabel: 'NASA JPL Planetary Fact Sheet',
    paperUrl: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/',
    simPath: '/simulations?module=solar-system',
    simLabel: 'Open Solar System Simulator',
    relatedIds: ['lagrange-points', 'oberth-slingshot', 'exoplanet-transit'],
  },
  {
    id: 'propulsive-landing-catch',
    term: 'Suicide Burn, Hoverslam & Mechazilla Catch',
    symbol: 'h_burn, TWR, θ_TVC',
    units: 'm · m/s · deg',
    category: 'Cosmos & Relativity',
    equationLatex: 'h_{\\text{burn}} = \\frac{v_{\\text{entry}}^2}{2\\left(\\frac{F\\cos\\theta_{\\text{TVC}} + D}{m} - g_0\\right)}',
    eli5: 'Landing an orbital rocket back onto an ocean barge or catching a 71-meter Starship booster between tower chopsticks means timing a precise retro-burn so vertical speed hits zero right at capture!',
    beginner: 'Falcon 9 cannot hover empty on one Merlin engine, so its speed must reach 0 m/s at exact leg contact (hoverslam). Starship uses 3 Raptor 3s to hover gently into Starbase catch arms.',
    undergrad: 'Couples kinematic stopping distance v²/(2a_net), thrust-vector control (TVC) crosswind gimbaling, and aerodynamic grid-fin / belly-flop flip drag.',
    researcher: 'Operates on SpaceX Super Heavy (3× Raptor 3), Starship Ship belly-flop flip, Falcon 9 ASDS, Blue Origin New Glenn GS1, and Rocket Lab Neutron.',
    cernContext: 'High-rate closed-loop GNC state estimation parallels real-time FPGA accelerator feedback loops.',
    cernValue: 'Starship Catch < 2 m/s · F9 ASDS < 3.5 m/s',
    paperLabel: 'Tsiolkovsky & Closed-Loop GNC Recovery',
    paperUrl: 'https://www.nasa.gov/mission/artemis/',
    simPath: '/simulations?module=rocket-aero&sub=landing',
    simLabel: 'Open Starship & Booster Landing Lab',
    relatedIds: ['tsiolkovsky-rocket', 'atmospheric-reentry', 'oberth-slingshot'],
  },
  {
    id: 'faser-ship-llp',
    term: 'FASER / SHiP Forward LLPs & Dark Photons',
    symbol: 'A′, ν_τ (L = γcτ₀)',
    units: 'm · GeV · ε',
    category: 'Detectors',
    equationLatex: 'L_{\\text{decay}} = \\gamma\\,c\\tau_0 \\propto \\frac{E_{A\'}}{m_{A\'}^2\\,\\varepsilon^2}',
    eli5: 'Most LHC detectors watch sideways, missing ghostlike particles flying straight down the tunnel! Putting 100–480 m of solid rock ahead blocks noisy muons, letting hidden dark photons and neutrinos shine inside FASER and SHiP.',
    beginner: 'Forward detectors sit directly along the proton beam axis behind thick rock or iron shields to catch weakly interacting neutrinos and theoretical long-lived particles.',
    undergrad: 'Boosted long-lived particles (LLPs) travel macroscopic baselines d = βγcτ before decaying inside instrumented tracking volumes shielded from QCD and muon backgrounds.',
    researcher: 'FASERν observed collider neutrinos in Run 3 at TI12 (480 m from ATLAS IP1); SHiP at SPS ECN3 targets 4×10¹⁹ pot in BDF.',
    cernContext: 'Active LHC Run 3 forward experiments (FASER, SND@LHC) and proposed SPS Beam Dump Facility (SHiP).',
    cernValue: '480 m baseline · >10³ μ-suppression',
    paperLabel: 'arXiv:2303.14185 (FASERν)',
    paperUrl: 'https://arxiv.org/abs/2303.14185',
    simPath: '/simulations?module=cern-frontiers&sub=faser-ship',
    simLabel: 'Open FASER & SHiP Lab',
    relatedIds: ['pseudorapidity', 'met'],
  },
  {
    id: 'double-slit-eraser',
    term: 'Quantum Double-Slit & Complementarity',
    symbol: 'V² + D² ≤ 1',
    units: 'Fringe Visibility V ∈ [0,1]',
    category: 'Quantum & Higgs',
    equationLatex: 'V^2 + D^2 \\le 1, \\qquad \\Delta y = \\frac{\\lambda\\,L}{d}',
    eli5: 'Unwatched electrons act like ripples passing through BOTH slits to paint bright and dark zebra stripes. Peek at which slit the electron chose, and the stripes vanish — unless a quantum eraser wipes the memory away!',
    beginner: 'Particle waves interfere constructively and destructively unless path information reveals which slit they traversed.',
    undergrad: 'Englert-Greenberger duality bounds fringe visibility V against path distinguishability D via orthogonal or entangled marker states.',
    researcher: 'Delayed-choice quantum eraser setups recover complementary sub-ensembles by projecting idler states onto diagonal eraser bases.',
    cernContext: 'Direct foundation for superposition, interferometry, and CERN Quantum Technology Initiative (QTI) sensing.',
    cernValue: 'V² + D² ≤ 1 exact',
    paperLabel: 'Scully & Drühl (Quantum Eraser)',
    paperUrl: 'https://quantum.cern/',
    simPath: '/simulations?module=quantum-nuclear&sub=double-slit',
    simLabel: 'Open Double-Slit & Eraser Lab',
    relatedIds: ['higgs-boson'],
  },
  {
    id: 'iter-fusion-lawson',
    term: 'ITER D–T Fusion & Lawson Triple Product',
    symbol: 'n T_i τ_E, Q',
    units: 'keV·s·m⁻³',
    category: 'Nuclear & Data',
    equationLatex: 'n\\,T_i\\,\\tau_E \\ge 3\\times 10^{21}\\text{ keV}\\cdot\\text{s}\\cdot\\text{m}^{-3}, \\qquad Q = \\frac{P_{\\text{fus}}}{P_{\\text{aux}}}',
    eli5: 'Fusing heavy hydrogen nuclei requires sun-hot 150-million °C plasma squeezed dense enough and held inside magnetic donuts long enough for self-heating fusion to outpower external heaters tenfold!',
    beginner: 'Achieving burning plasma (Q ≥ 10 at ITER) needs sufficient density n, temperature T, and energy confinement time τ_E simultaneously.',
    undergrad: 'D + T → ⁴He (3.5 MeV) + n (14.1 MeV) peaks reactivity near T_i ~ 15–20 keV; alpha heating sustains ignition as Lawson criterion is crossed.',
    researcher: 'Tokamak confinement scales with Nb₃Sn toroidal coils (comparable magnetics to HL-LHC), divertor heat-flux limits, and disruption mitigation.',
    cernContext: 'Shared high-field Nb₃Sn magnet & cryogenics engineering heritage with HL-LHC and ITER.',
    cernValue: 'Q = 10 target (500 MW fus / 50 MW in)',
    paperLabel: 'ITER Physics Basis',
    paperUrl: 'https://www.iter.org/',
    simPath: '/simulations?module=quantum-nuclear&sub=fission-fusion',
    simLabel: 'Open Fission & ITER Fusion Lab',
    relatedIds: ['superconductivity-quench'],
  },
  {
    id: 'jwst-sunshield-porkchop',
    term: 'Mars Porkchop C₃ & JWST Passive Cryo Shield',
    symbol: 'C₃, T_MIRI',
    units: 'km²/s² · Kelvin',
    category: 'Cosmos & Relativity',
    equationLatex: 'C_3 = v_\\infty^2, \\qquad T_{n} \\approx T_{0}\\,(1 - \\epsilon_{\\text{reflect}})^{n/4}',
    eli5: 'Planets wait in sync only once every ~26 months ("Porkchop window") so rockets need minimum push C₃. Meanwhile JWST uses 5 shiny kite sheets in deep space to chill mirrors from 383 K sunlight down to -233 °C without burning rocket fuel!',
    beginner: 'Porkchop plots map launch dates against travel days to find fuel-cheap interplanetary trajectories; multi-layer Kapton sunshields bounce heat away passively.',
    undergrad: 'Lambert-solved hyperbolic excess velocity squared (C₃) defines launcher payload curves, while radiative multi-layer V-grooves cut heat loads exponentially.',
    researcher: 'Sun-Earth L2 station-keeping maintains permanent sunshield attitude so MIRI pulse-tube cryocoolers reach 6.7 K far-IR sensitivity.',
    cernContext: 'Multi-layer superinsulation (MLI) mirrors the radiation shields inside LHC 1.9 K dipole cryostats.',
    cernValue: 'Mars C₃ ~ 9 km²/s² · JWST MIRI 6.7 K',
    paperLabel: 'NASA JPL Horizons & JWST Cryo',
    paperUrl: 'https://science.nasa.gov/mission/webb/',
    simPath: '/simulations?module=space-missions&sub=porkchop',
    simLabel: 'Open Porkchop & JWST Lab',
    relatedIds: ['superconductivity-quench'],
  },
];

const JSON_META_MAP: Record<
  string,
  {
    category: Exclude<GlossaryCategory, 'All'>;
    eli5: string;
    cernValue: string;
    paperLabel: string;
    paperUrl: string;
    simPath: string;
    simLabel: string;
    relatedIds: string[];
  }
> = {
  luminosity: {
    category: 'Accelerators',
    eli5: 'Like turning up a flashlight in a dark room or aiming two water hoses tightly together—higher luminosity means way more particle collisions happen every second!',
    cernValue: '2.14 × 10³⁴ cm⁻²s⁻¹ (Run 3)',
    paperLabel: 'CERN-2004-003 (LHC TDR)',
    paperUrl: 'https://cds.cern.ch/record/782076',
    simPath: '/simulations?module=lhc',
    simLabel: 'Open LHC Luminosity Sim',
    relatedIds: ['magnetic-rigidity', 'five-sigma'],
  },
  'magnetic-rigidity': {
    category: 'Accelerators',
    eli5: 'Just like a fast train or motorcycle resists turning a tight corner, a super-fast proton resists bending—so CERN needs 8.33 Tesla frozen magnets to keep it on the 27 km track!',
    cernValue: '22,682 T·m at 6.8 TeV',
    paperLabel: 'CERN-2004-003 (Dipoles)',
    paperUrl: 'https://cds.cern.ch/record/782076',
    simPath: '/simulations?module=lhc',
    simLabel: 'Open Magnetic Rigidity Sim',
    relatedIds: ['superconductivity-quench', 'luminosity'],
  },
  pseudorapidity: {
    category: 'Detectors',
    eli5: 'Think of an angle ruler inside a giant barrel camera: 0 means flying straight sideways into the wall, while big numbers mean flying almost straight down the pipe!',
    cernValue: '|η| < 2.5 (Tracker) · |η| < 4.9 (Calo)',
    paperLabel: 'arXiv:1402.4770 (Higgs ML)',
    paperUrl: 'https://arxiv.org/abs/1402.4770',
    simPath: '/detectors',
    simLabel: 'Open 3D Detector Twins',
    relatedIds: ['transverse-momentum', 'invariant-mass'],
  },
  'transverse-momentum': {
    category: 'Detectors',
    eli5: 'When two cars crash head-on, pieces flying hard out to the SIDE tell you it was a violent hit! Sideways kick (pT) lets CERN ignore boring grazing hits.',
    cernValue: 'pT > 24 GeV L1 Muon Trigger',
    paperLabel: 'arXiv:1609.02366 (Trigger)',
    paperUrl: 'https://arxiv.org/abs/1609.02366',
    simPath: '/simulations?module=trigger',
    simLabel: 'Open Trigger & DAQ Lab',
    relatedIds: ['met', 'trigger-daq'],
  },
  'invariant-mass': {
    category: 'Quantum & Higgs',
    eli5: 'A Higgs boson vanishes instantly, so physicists weigh the two light beams flying out and work backward—like weighing a broken piñata by summing all the flying candies!',
    cernValue: '125.25 GeV (H⁰) · 91.19 GeV (Z⁰)',
    paperLabel: 'PDG 2024 Review / arXiv:1207.7214',
    paperUrl: 'https://arxiv.org/abs/1207.7214',
    simPath: '/simulations?module=discovery',
    simLabel: 'Open 5-Sigma Mass Peak Lab',
    relatedIds: ['higgs-boson', 'five-sigma'],
  },
};

const ALL_GLOSSARY_ITEMS: RichGlossaryItem[] = [
  ...glossaryData.map((g) => {
    const meta = JSON_META_MAP[g.id] || {
      category: 'Accelerators' as const,
      eli5: g.beginner,
      cernValue: 'CERN Reference',
      paperLabel: 'CERN Document Server',
      paperUrl: 'https://cds.cern.ch/',
      simPath: '/simulations',
      simLabel: 'Open Simulator',
      relatedIds: [],
    };
    return {
      ...g,
      ...meta,
    };
  }),
  ...EXTRA_GLOSSARY,
];

const CATEGORIES: GlossaryCategory[] = [
  'All',
  'Accelerators',
  'Detectors',
  'Quantum & Higgs',
  'Cosmos & Relativity',
  'Nuclear & Data',
];

export const GlossaryExplorer: React.FC = () => {
  const searchParams = useSearchParams();
  const userLevel = useGlobalStore((s) => s.userLevel);
  const setUserLevel = useGlobalStore((s) => s.setUserLevel);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlossaryCategory>('All');
  const [selectedItem, setSelectedItem] = useState<RichGlossaryItem | null>(null);

  useEffect(() => {
    const termParam = searchParams.get('term');
    if (termParam) {
      const match = ALL_GLOSSARY_ITEMS.find(
        (item) => item.id === termParam || item.term.toLowerCase().includes(termParam.toLowerCase())
      );
      if (match) setSelectedItem(match);
    }
  }, [searchParams]);

  const filtered = ALL_GLOSSARY_ITEMS.filter((item) => {
    const catMatch = category === 'All' || item.category === category;
    const q = query.trim().toLowerCase();
    if (!q) return catMatch;
    return (
      catMatch &&
      (item.term.toLowerCase().includes(q) ||
        item.symbol.toLowerCase().includes(q) ||
        item.eli5.toLowerCase().includes(q) ||
        item.paperLabel.toLowerCase().includes(q) ||
        item.cernContext.toLowerCase().includes(q))
    );
  });

  const openPaperDirect = (url: string) => {
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="space-y-5">
      <Eli5Card
        title="Complete CERN Glossary (End-to-End Explorer)"
        analogy="Every term below explains what it means in plain everyday words first, then shows the real math and CERN reference. Double-click any card to inspect its full end-to-end guide, or double-click any paper badge to jump straight to that research paper!"
        keyPoints={[
          'Single-click or double-click any glossary card to open its full End-to-End Dossier with simulator links.',
          'Double-click any Paper Badge (e.g. arXiv:1207.7214 or CERN-2004-003) to open the primary scientific paper directly!'
        ]}
        whatToTry="Search 'Higgs', 'Quench', or 'Spallation', or double-click any Paper tag to jump straight to the source paper."
        citationLabel="CERN Design Reports, PDG 2024 & arXiv Primary Literature"
      />

      {/* Search + Category + Depth Bar */}
      <div className="p-4 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-cern-cyan absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any term, symbol, or paper (e.g. Higgs, Luminosity, Quench, arXiv)..."
              className="w-full pl-9 pr-3 py-2 bg-canvas-sub border-2 border-black text-xs font-mono text-white placeholder:text-text-muted focus:outline-none focus:border-cern-cyan"
              aria-label="Search glossary terms"
            />
          </div>

          <div className="flex items-center p-1 bg-canvas-sub border-2 border-black text-xs font-mono gap-1 self-start md:self-auto">
            {(['BEGINNER', 'UNDERGRAD', 'RESEARCHER'] as UserLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setUserLevel(lvl)}
                className={`px-2.5 py-1 border border-black font-semibold cursor-pointer transition-colors duration-150 ${
                  userLevel === lvl ? 'bg-cern-cyan text-black' : 'text-text-muted hover:text-white'
                }`}
              >
                {lvl === 'BEGINNER' ? '101' : lvl === 'UNDERGRAD' ? 'BSc' : 'PhD'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
            {CATEGORIES.map((cat) => {
              const count =
                cat === 'All'
                  ? ALL_GLOSSARY_ITEMS.length
                  : ALL_GLOSSARY_ITEMS.filter((i) => i.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 border border-black cursor-pointer transition-colors duration-150 ${
                    category === cat
                      ? 'bg-cern-cyan text-black font-semibold'
                      : 'bg-canvas-sub text-text-secondary hover:text-white'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
          <span className="text-[11px] font-mono text-text-muted">
            Tip: Double-click a card for full details · Double-click a <span className="text-cern-cyan">Paper</span> badge to open it
          </span>
        </div>
      </div>

      {/* Glossary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((item) => (
          <div
            key={item.id}
            onDoubleClick={() => setSelectedItem(item)}
            className="p-5 bg-canvas-surface border-2 border-black shadow-[4px_4px_0px_#000] hover:border-cern-cyan/70 transition-colors duration-150 space-y-3 flex flex-col justify-between"
            title="Double-click card to open full End-to-End Term Dossier"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono text-text-muted block">{item.category}</span>
                  <h3 className="text-base font-display font-semibold text-white">{item.term}</h3>
                </div>
                <span className="font-mono text-xs text-cern-cyan px-2 py-0.5 border border-black bg-canvas-sub shrink-0 tabular-nums">
                  {item.symbol}
                </span>
              </div>

              {/* ELI5 Plain-English Box */}
              <div className="p-2.5 bg-amber-300/15 border border-amber-300/35 text-xs text-amber-100 font-sans leading-relaxed">
                <strong className="text-amber-300 font-mono mr-1">ELI5:</strong>
                {item.eli5}
              </div>

              <div className="p-2.5 bg-canvas-sub border border-black">
                <MathFormula tex={item.equationLatex} displayMode />
              </div>

              <div className="text-xs text-text-secondary leading-relaxed font-sans">
                {userLevel === 'BEGINNER' && <p>{item.beginner}</p>}
                {userLevel === 'UNDERGRAD' && <p>{item.undergrad}</p>}
                {userLevel === 'RESEARCHER' && <p>{item.researcher}</p>}
              </div>
            </div>

            {/* Footer: Double-clickable Paper Badge + Inspect & Sim Actions */}
            <div className="pt-3 border-t border-black flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <button
                type="button"
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  openPaperDirect(item.paperUrl);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  openPaperDirect(item.paperUrl);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 bg-canvas-sub hover:bg-black text-cern-cyan border border-black cursor-pointer transition-colors duration-150"
                title={`Click or double-click to open primary paper: ${item.paperLabel}`}
              >
                <FileText className="w-3 h-3" strokeWidth={1.5} />
                <span>{item.paperLabel}</span>
                <ExternalLink className="w-2.5 h-2.5 opacity-80" />
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="px-2 py-1 bg-canvas-raised hover:bg-black text-white border border-black cursor-pointer"
                >
                  Full Info
                </button>
                <Link
                  href={item.simPath}
                  className="px-2 py-1 bg-cern-cyan hover:bg-[#5df0ff] text-black font-semibold border border-black inline-flex items-center gap-1"
                >
                  <Play className="w-3 h-3" strokeWidth={1.75} />
                  <span>Sim</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* End-to-End Term Dossier Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`End-to-end dossier for ${selectedItem.term}`}
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-canvas-surface border-2 border-cern-cyan shadow-[6px_6px_0px_#000] p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-black pb-3">
              <div>
                <span className="text-[11px] font-mono text-cern-cyan">{selectedItem.category} · End-to-End Dossier</span>
                <h2 className="text-xl sm:text-2xl font-display font-semibold text-white">
                  {selectedItem.term} ({selectedItem.symbol})
                </h2>
                <p className="text-xs font-mono text-text-muted mt-0.5 tabular-nums">
                  CERN Baseline: {selectedItem.cernValue} · Units: {selectedItem.units}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-1.5 bg-canvas-sub hover:bg-black text-white border border-black cursor-pointer"
                aria-label="Close dossier"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 bg-amber-300 text-black border-2 border-black space-y-1">
              <div className="text-[11px] font-mono font-semibold flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Everyday ELI5 Picture</span>
              </div>
              <p className="text-xs sm:text-sm font-sans font-medium leading-relaxed">{selectedItem.eli5}</p>
            </div>

            <div className="p-3 bg-canvas-sub border-2 border-black">
              <MathFormula tex={selectedItem.equationLatex} displayMode />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-sans">
              <div className="p-3 bg-canvas-sub border border-black space-y-1">
                <strong className="font-mono text-cern-cyan block text-[11px]">101 Beginner</strong>
                <p className="text-text-secondary leading-relaxed">{selectedItem.beginner}</p>
              </div>
              <div className="p-3 bg-canvas-sub border border-black space-y-1">
                <strong className="font-mono text-white block text-[11px]">BSc Undergrad</strong>
                <p className="text-text-secondary leading-relaxed">{selectedItem.undergrad}</p>
              </div>
              <div className="p-3 bg-canvas-sub border border-black space-y-1">
                <strong className="font-mono text-emerald-400 block text-[11px]">PhD Researcher</strong>
                <p className="text-text-secondary leading-relaxed">{selectedItem.researcher}</p>
              </div>
            </div>

            <div className="p-3 bg-canvas-sub border border-black text-xs font-sans text-text-secondary">
              <strong className="font-mono text-white mr-1.5">Why it matters at CERN:</strong>
              {selectedItem.cernContext}
            </div>

            {selectedItem.relatedIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="text-text-muted">Related (double-click to jump):</span>
                {selectedItem.relatedIds.map((rid) => {
                  const rel = ALL_GLOSSARY_ITEMS.find((x) => x.id === rid);
                  if (!rel) return null;
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => setSelectedItem(rel)}
                      onDoubleClick={() => setSelectedItem(rel)}
                      className="px-2 py-1 bg-canvas-sub hover:bg-canvas-raised text-cern-cyan border border-black cursor-pointer"
                    >
                      {rel.term}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="pt-3 border-t-2 border-black flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
              <a
                href={selectedItem.paperUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-canvas-sub hover:bg-black text-cern-cyan border-2 border-black"
              >
                <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Open Primary Paper ({selectedItem.paperLabel})</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <Link
                href={selectedItem.simPath}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-cern-cyan hover:bg-[#5df0ff] text-black font-semibold border-2 border-black"
              >
                <span>{selectedItem.simLabel}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
