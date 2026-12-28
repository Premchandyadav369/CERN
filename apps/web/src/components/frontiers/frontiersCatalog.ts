import type { UnsolvedProblemId } from '@cern-x/sim-core';

export type FrontierCategory = 'all' | 'cern-physics' | 'cosmos-quantum' | 'math-life';

export interface FrontierProblemMeta {
  id: UnsolvedProblemId;
  category: Exclude<FrontierCategory, 'all'>;
  label: string;
  shortLabel: string;
  era: string;
  badge: string;
  mystery: string;
  cernLink: string;
  openWall: string;
  breakthroughDiscovery: string;
  downstreamTech: string;
  breakthroughFuture: string;
  tex: string;
}

export const FRONTIER_CATEGORIES: { id: FrontierCategory; label: string }[] = [
  { id: 'all', label: 'All Mysteries (12)' },
  { id: 'cern-physics', label: 'CERN & Fundamental Physics (5)' },
  { id: 'cosmos-quantum', label: 'Cosmos & Quantum Foundations (4)' },
  { id: 'math-life', label: 'Millennium Math & Origin of Life (3)' },
];

export const FRONTIER_PROBLEMS: FrontierProblemMeta[] = [
  {
    id: 'quantum-gravity',
    category: 'cosmos-quantum',
    label: 'Quantum Gravity & Planck Scale',
    shortLabel: 'Quantum Gravity',
    era: 'Open Since 1915',
    badge: 'HOLY GRAIL',
    mystery:
      'General Relativity treats spacetime as smooth geometry while QFT uses discrete quanta. Above 10¹⁹ GeV (Planck scale), probing smaller distances forms microscopic black holes.',
    cernLink: 'LHC ATLAS/CMS searches for ADD/RS gravitons & microscopic black hole evaporation.',
    openWall: 'A 38-order-of-magnitude coupling chasm separates gravity from the Strong & Electroweak forces.',
    breakthroughDiscovery: 'String/Loop/Holographic UV-completion OR TeV-scale ADD large extra dimensions.',
    downstreamTech: 'Planck-precision quantum interferometers, singularity resolution & relativistic metric control.',
    breakthroughFuture: 'Clarifies Big Bang initial conditions, spacetime entanglement, and ultimate interferometry limits.',
    tex: '\\ell_P = \\sqrt{\\frac{\\hbar G}{c^3}} \\approx 1.62\\times 10^{-35}\\text{ m}, \\qquad \\lambda = \\frac{\\hbar c}{E}',
  },
  {
    id: 'dark-cosmos',
    category: 'cosmos-quantum',
    label: 'Dark Matter & Dark Energy (95%)',
    shortLabel: 'Dark Cosmos (95%)',
    era: 'Vera Rubin 1970 / 1998',
    badge: 'COSMIC 95%',
    mystery:
      'Visible stars cannot explain flat outer galaxy rotation curves (27% Dark Matter), and dark energy (68%) accelerates cosmic expansion 10¹²⁰× weaker than naive QFT vacuum estimates.',
    cernLink: 'ATLAS/CMS mono-jet searches + SHiP/FASER dark-sector & CAST/IAXO axion probes.',
    openWall: '95% of cosmic energy density produces no direct electromagnetic light in telescopes or colliders yet.',
    breakthroughDiscovery: 'Direct collider/haloscope detection of WIMP, sterile-neutrino, or sub-meV dark sector portals.',
    downstreamTech: 'Dark-sector gravitational tomography and precision dark-energy equation-of-state forecasting.',
    breakthroughFuture: 'Unlocks sterile-sector astronomy and solves why vacuum energy is non-zero yet tiny.',
    tex: 'v_{\\text{tot}}(r) = \\sqrt{v_{\\text{vis}}^2(r) + v_{\\text{DM}}^2(r)}, \\qquad P = w\\,\\rho c^2',
  },
  {
    id: 'baryogenesis',
    category: 'cern-physics',
    label: 'Matter–Antimatter Asymmetry',
    shortLabel: 'Baryogenesis',
    era: 'Sakharov 1967',
    badge: 'CERN SEARCH',
    mystery:
      'Standard Model CP violation is ~10⁹× too weak to explain why 1 proton per ~1.6 billion photons survived Big Bang pair annihilation to form galaxies and us.',
    cernLink: 'LHCb flavor CP tests, ALPHA-g / BASE antimatter symmetry & CERN/Fermilab DUNE leptogenesis.',
    openWall: 'Pure Standard Model CKM phases plus smooth electroweak crossover leave an empty radiation-only cosmos.',
    breakthroughDiscovery: 'Strong 1st-order Electroweak Phase Transition (v_c/T_c > 1) + BSM CP phases or Dirac leptogenesis.',
    downstreamTech: 'Maps primordial gravitational wave backgrounds (LISA) & precision antimatter trap interferometry.',
    breakthroughFuture: 'Pinpoints the exact high-energy CP violation that created cosmic matter.',
    tex: '\\eta_B = \\frac{n_B - n_{\\bar{B}}}{n_\\gamma} \\approx 6.1\\times 10^{-10}',
  },
  {
    id: 'info-paradox',
    category: 'cosmos-quantum',
    label: 'Black Hole Information Paradox',
    shortLabel: 'Info Paradox',
    era: 'Hawking 1975 / Page 1993',
    badge: 'QUANTUM GRAVITY',
    mystery:
      'Naive thermal Hawking evaporation destroys quantum phase memory, violating unitarity—unless Quantum Extremal Islands bend radiation entropy back down along the Page Curve.',
    cernLink: 'Guides AdS/CFT quantum error-correction research & CERN QTI holographic tensor circuits.',
    openWall: 'Semiclassical Hawking radiation rises monotonically to non-zero entropy even after BH vanishes.',
    breakthroughDiscovery: 'Non-perturbative wormhole saddle points & Quantum Extremal Islands turn entropy back at Page Time.',
    downstreamTech: 'Fault-tolerant holographic quantum error-correcting codes for scalable quantum processors.',
    breakthroughFuture: 'Proves spacetime geometry itself emerges from quantum entanglement.',
    tex: 'S_{\\text{rad}}(t) = \\min\\!\\big(S_{\\text{Hawking}}(t),\\;S_{\\text{BH}}(t)\\big)',
  },
  {
    id: 'qcd-mass-gap',
    category: 'cern-physics',
    label: 'Yang–Mills Mass Gap & Confinement',
    shortLabel: 'Yang–Mills ($1M)',
    era: '$1M Clay Millennium Problem',
    badge: '$1M MILLENNIUM',
    mystery:
      'Gluons have zero bare mass, yet ~99% of your body mass comes dynamically from strong gluon flux tubes that snap into mesons when stretched past ~1.25 fm.',
    cernLink: 'ALICE heavy-ion O–O & Pb–Pb QGP melting + LHCb tetraquark/pentaquark spectroscopy.',
    openWall: 'Lacks a rigorous analytical proof of a positive mass gap Δ > 0 in non-Abelian 4D Yang–Mills QFT.',
    breakthroughDiscovery: 'Axiomatic/constructive Yang–Mills proof paired with cold-atom & digital quantum lattice QCD.',
    downstreamTech: 'Exact first-principles nuclear reaction cross-sections & neutron-star equation-of-state design.',
    breakthroughFuture: 'Solves strong-force confinement mathematically from pure gauge symmetry.',
    tex: '\\begin{aligned} V_{\\text{Cornell}}(r) &= -\\frac{4}{3}\\frac{\\alpha_s \\hbar c}{r} + \\sigma r \\\\ \\sigma &\\approx 0.90\\text{ GeV/fm} \\end{aligned}',
  },
  {
    id: 'room-temp-sc-fusion',
    category: 'cern-physics',
    label: 'Room-Temp Superconductors & Fusion',
    shortLabel: 'Ambient Supercond.',
    era: 'BCS 1957 → Present',
    badge: 'ENERGY FRONTIER',
    mystery:
      'High-Tc superconductors lack a universal predictive ambient-pressure design law. Solving this unlocks 20+ T magnets and lossless grids without liquid helium.',
    cernLink: 'CERN TE-MSC Nb₃Sn & 20 T REBCO HTS dipole R&D directly feeds compact fusion tokamaks.',
    openWall: 'Hydrides only reach ~250–290 K above 150 GPa; cuprates remain capped far below 273 K at 1 atm.',
    breakthroughDiscovery: 'AI + DFT discovery of strong electron-phonon / flat-band ambient-pressure Cooper pairing.',
    downstreamTech: 'Compact high-Q fusion tokamaks (B⁴ power scaling), 100 TeV FCC dipoles & zero-loss power grids.',
    breakthroughFuture: 'Multiplies fusion power density by B⁴ (~16×) while eliminating ~42 MW cryo plants.',
    tex: 'P_{\\text{fus}} \\propto \\beta^2 B^4, \\qquad V_{\\text{tokamak}} \\propto \\left(\\frac{1}{B}\\right)^3',
  },
  {
    id: 'strong-cp-axion',
    category: 'cern-physics',
    label: 'Strong CP Problem & Axion CDM',
    shortLabel: 'Strong CP & Axions',
    era: 'Peccei–Quinn 1977',
    badge: 'CERN IAXO / CAST',
    mystery:
      'Nothing in the Standard Model stops QCD from having θ ≈ 1, yet neutron electric dipole experiments prove |θ| < 10⁻¹⁰. Why is the strong force astonishingly CP-symmetric?',
    cernLink: 'CERN CAST → BabyIAXO / IAXO solar axion helioscope & LHC ultra-peripheral γγ searches.',
    openWall: 'Fine-tuning θ to 10⁻¹⁰ by hand is unexplained; axion mass window spans μeV to meV.',
    breakthroughDiscovery: 'Peccei–Quinn U(1) symmetry dynamically relaxes θ → 0 and predicts relic Cold Dark Matter axions.',
    downstreamTech: 'Quantum-limited microwave haloscopes & superconducting cavity dark-matter astronomy.',
    breakthroughFuture: 'Solves two top physics mysteries in one stroke: Strong CP naturalness and Dark Matter.',
    tex: '\\begin{aligned} |d_n| &\\approx 3.6\\times 10^{-16}\\,|\\theta_{\\text{QCD}}|\\text{ e}\\cdot\\text{cm} \\\\ m_a &\\approx 5.7\\,\\mu\\text{eV}\\left(\\frac{10^{12}\\text{ GeV}}{f_a}\\right) \\end{aligned}',
  },
  {
    id: 'hierarchy-naturalness',
    category: 'cern-physics',
    label: 'Hierarchy Problem & Higgs Vacuum',
    shortLabel: 'Hierarchy & Vacuum',
    era: 'Higgs 125 GeV / FCC-hh',
    badge: 'CERN CORE',
    mystery:
      'Quantum top-quark loops pull the Higgs mass toward the 10¹⁹ GeV Planck scale AND drive the quartic coupling λ(μ) negative around 10¹⁰ GeV—meaning our cosmos may sit in a metastable false vacuum.',
    cernLink: 'HL-LHC di-Higgs self-coupling (λ) & 100 TeV FCC-hh stop/partner searches.',
    openWall: 'Cancellation to 1 part in 10³⁰ between bare mass and quantum loops without nearby top partners.',
    breakthroughDiscovery: 'Composite Higgs, TeV SUSY top partners, or precision measurement confirming λ(μ) stability.',
    downstreamTech: 'Precision high-field SRF/Nb₃Sn magnets & femtoscale vacuum phase-transition physics.',
    breakthroughFuture: 'Determines whether our universe is permanently stable or slowly tunneling.',
    tex: '\\begin{aligned} \\Delta m_H^2 &\\sim \\frac{3 y_t^2}{8\\pi^2}\\Lambda_{\\text{UV}}^2 \\\\ \\lambda(\\mu &\\sim 10^{10}\\text{ GeV}) < 0\\;? \\end{aligned}',
  },
  {
    id: 'measurement-collapse',
    category: 'cosmos-quantum',
    label: 'Quantum Measurement & Collapse',
    shortLabel: 'Measurement Problem',
    era: 'Born 1926 / GRW / Penrose',
    badge: 'QUANTUM FOUNDATIONS',
    mystery:
      'The Schrödinger equation keeps systems in linear superposition forever, yet detectors click cleanly at one spot. Does environment decoherence suffice, or does gravity trigger objective collapse?',
    cernLink: 'Macroscopic nanoparticle interferometry & CERN AEgIS / BASE antimatter quantum tests.',
    openWall: 'Standard decoherence explains apparent collapse locally but cannot derive why one outcome becomes real.',
    breakthroughDiscovery: 'Testing interferometry with 10⁷–10¹⁰ amu masses to detect/rule out Penrose–Diósi & GRW collapse.',
    downstreamTech: 'Defines exact hardware error floors for fault-tolerant million-qubit quantum computers.',
    breakthroughFuture: 'Discovers the true boundary between microscopic quantum superpositions and classical reality.',
    tex: 'V(\\tau) = \\exp\\!\\Big[-\\big(\\Gamma_{\\text{dec}}(\\Lambda,\\Delta x^2) + \\Gamma_{\\text{GRW}}(M)\\big)\\tau\\Big]',
  },
  {
    id: 'riemann-primes',
    category: 'math-life',
    label: 'Riemann Hypothesis & Quantum Chaos',
    shortLabel: 'Riemann ($1M)',
    era: '1859 · $1M Clay Prize',
    badge: '$1M MILLENNIUM',
    mystery:
      'Every non-trivial zero of ζ(s) checked so far (10¹³+) sits on Re(s) = ½, matching random matrix (GUE) energy levels of a mysterious quantum chaotic Hamiltonian.',
    cernLink: 'Quantum-chaos random-matrix (RMT) statistics shared with nuclear & chiral QCD Dirac spectra.',
    openWall: 'No proof forbids an off-line zero at Re(s) > ½ that would shatter sharp prime-counting error bounds.',
    breakthroughDiscovery: 'Constructing the Berry–Keating self-adjoint quantum operator whose eigenvalues are the Riemann zeros.',
    downstreamTech: 'Optimal deterministic primality & cryptographic security bounds across global computing.',
    breakthroughFuture: 'Unifies prime number theory with spectral quantum chaos.',
    tex: '\\begin{aligned} \\zeta(s)=0 \\implies \\text{Re}(s)&=\\tfrac{1}{2} \\\\ |\\pi(x)-\\text{Li}(x)| &\\le \\frac{\\sqrt{x}\\ln x}{8\\pi} \\end{aligned}',
  },
  {
    id: 'navier-stokes-turbulence',
    category: 'math-life',
    label: 'Navier–Stokes & Turbulence ($1M)',
    shortLabel: 'Navier–Stokes ($1M)',
    era: '1822 · $1M Clay Prize',
    badge: '$1M MILLENNIUM',
    mystery:
      'Do smooth 3D incompressible fluid equations ALWAYS stay smooth forever, or can intense vortex stretching concentrate infinite energy at a point in finite time?',
    cernLink: 'Superfluid cryogenic helium & high-Reynolds tokamak/accelerator fluid turbulence modeling.',
    openWall: '3D vortex stretching fights viscous dissipation; analytical bounds fail above high Reynolds numbers.',
    breakthroughDiscovery: 'Global regularity proof OR explicit self-similar Navier–Stokes finite-time blowup profile.',
    downstreamTech: 'Zero-margin hypersonic CFD, magnetohydrodynamic fusion stabilization & hyper-accurate climate engines.',
    breakthroughFuture: 'Cracks the hardest classical partial differential equation in physics and engineering.',
    tex: '\\begin{aligned} \\partial_t \\mathbf{u} + (\\mathbf{u}\\cdot\\nabla)\\mathbf{u} &= -\\nabla p + \\nu\\nabla^2\\mathbf{u} \\\\ E(k) &\\propto k^{-5/3} \\end{aligned}',
  },
  {
    id: 'abiogenesis-rna',
    category: 'math-life',
    label: 'Origin of Life & Eigen Threshold',
    shortLabel: 'Origin of Life',
    era: 'Eigen 1971 / Prebiotic Earth',
    badge: 'ASTROBIOLOGY',
    mystery:
      'Non-living chemistry needs high copy fidelity and long polymers to evolve, yet long polymers suffer Error Catastrophe without enzymes. How did first protocells cross Eigen’s Threshold?',
    cernLink: 'Astrobiology radiation catalysis & chirality tests + space-mission biosignature modeling.',
    openWall: 'Prebiotic copying fidelity (~97%) melts genomes above ~50 bases before catalytic ribozymes emerge.',
    breakthroughDiscovery: 'Mineral-clay templating, wet-dry cycling & lipid compartmentalization pushing σ > 5.',
    downstreamTech: 'Programmable synthetic minimal cells, green enzymatic synthesis & quantitative alien life odds.',
    breakthroughFuture: 'Explains how inanimate physics crosses into Darwinian living matter across the cosmos.',
    tex: 'L_{\\max} = \\frac{\\ln(\\sigma)}{1 - q}, \\qquad P_{\\text{survive}} = q^L',
  },
];
