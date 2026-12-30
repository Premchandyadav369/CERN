'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useGlobalStore } from '@/lib/store';
import { useFocusTrap } from '@/lib/a11y';
import { Search, X, ChevronRight, Star, Clock } from 'lucide-react';

const FAVORITES_KEY = 'parton-cmd-favorites';
const RECENTS_KEY = 'parton-cmd-recents';

interface SearchItem {
  id: string;
  title: string;
  category: 'ACCELERATOR' | 'EXPERIMENT' | 'PARTICLE' | 'SIMULATION' | 'LEARN';
  path: string;
  description: string;
}

const SEARCH_ITEMS: SearchItem[] = [
  { id: '1', title: 'LHC Simulator', category: 'SIMULATION', path: '/simulations?module=lhc', description: 'Simulate proton/lead bunches, luminosity, and magnetic rigidity.' },
  { id: '2', title: 'ATLAS Digital Twin', category: 'EXPERIMENT', path: '/detectors?detector=atlas', description: 'Explore subdetectors and visualize real 13 TeV collision events.' },
  { id: '3', title: 'CMS vs ATLAS Comparison', category: 'EXPERIMENT', path: '/detectors?detector=cms', description: 'Compare solenoid vs toroid magnet geometry and ECAL resolutions.' },
  { id: '4', title: 'Trigger/DAQ Pipeline Lab', category: 'SIMULATION', path: '/simulations?module=trigger', description: 'L1 to HLT rate/latency sliders with ROC trade-off curves.' },
  { id: '5', title: 'Higgs Rediscovery Exercise', category: 'SIMULATION', path: '/simulations?module=discovery', description: 'Reconstruct diphoton invariant mass peak on real ATLAS open data.' },
  { id: '6', title: 'WLCG Grid Simulator', category: 'SIMULATION', path: '/computing', description: 'Discrete-event simulation of Tier-0/1/2 job scheduling and failures.' },
  { id: '7', title: 'LHC-TriggerMind AI Benchmark', category: 'SIMULATION', path: '/ai-lab', description: 'Reproducible XGBoost & MLP trigger selection on ATLAS Higgs data.' },
  { id: '8', title: 'Higgs Boson (H0)', category: 'PARTICLE', path: '/learn?particle=higgs', description: 'PDG 2024 review properties, branching fractions, and decay tree.' },
  { id: '9', title: 'Proton Synchrotron (PS)', category: 'ACCELERATOR', path: '/accelerators?id=ps', description: '26 GeV central distributor operating since 1959.' },
  { id: '10', title: 'Super Proton Synchrotron (SPS)', category: 'ACCELERATOR', path: '/accelerators?id=sps', description: '450 GeV final injector to LHC feeding North Area & AWAKE.' },
  { id: '11', title: 'Instantaneous Luminosity', category: 'LEARN', path: '/learn?term=luminosity', description: 'Analytical formula, units, and HL-LHC target parameters.' },
  { id: '12', title: 'Magnetic Rigidity (B*rho)', category: 'LEARN', path: '/learn?term=magnetic-rigidity', description: 'Relativistic momentum per charge and dipole requirements.' },
  { id: '13', title: 'Antimatter Factory (AD/ELENA)', category: 'EXPERIMENT', path: '/simulations?module=antimatter', description: 'Penning traps, laser spectroscopy, and ALPHA-g gravity drop simulation.' },
  { id: '14', title: 'ALICE Heavy Ions (QGP Flow)', category: 'SIMULATION', path: '/simulations?module=alice', description: 'Quark-Gluon Plasma hydrodynamic flow v2 in Pb-Pb collisions.' },
  { id: '15', title: 'CERN Open Data Explorer', category: 'SIMULATION', path: '/open-data', description: 'Query metadata, cutflows, and preview public 13 TeV collision runs.' },
  { id: '16', title: 'Feynman S-Matrix & Conservation Lab', category: 'SIMULATION', path: '/simulations?module=feynman', description: 'Assemble particle reactions, test Q/B/L conservation, and inspect Z0 resonance.' },
  { id: '17', title: 'Cloud Chamber & Lorentz Tracks', category: 'SIMULATION', path: '/simulations?module=cloud-chamber', description: '60 FPS vapor chamber with tunable B-field and particle detective mode.' },
  { id: '18', title: 'Higgs "Mexican Hat" Symmetry Lab', category: 'SIMULATION', path: '/simulations?module=higgs-ewsb', description: 'Cool the early universe past Tc = 159.5 GeV to trigger mass generation.' },
  { id: '19', title: 'Dark Matter CAST & Mono-Jet Lab', category: 'SIMULATION', path: '/simulations?module=dark-matter', description: 'Solar axion Primakoff resonance and LHC invisible recoil detection.' },
  { id: '20', title: 'Hadron Therapy & Bragg Peak Sim', category: 'SIMULATION', path: '/simulations?module=bragg-peak', description: 'Bethe-Bloch proton & C-12 SOBP depth-dose profiles and CERN-MEDICIS.' },
  { id: '21', title: '3D Detector Crystals & Nb3Sn Lattice', category: 'EXPERIMENT', path: '/detectors?tab=materials', description: 'Interactive 3D PbWO4 scintillator, LAr accordion, and 16T superconductors.' },
  { id: '22', title: 'Engineering Cryo, Vacuum & RF Twin', category: 'ACCELERATOR', path: '/engineering', description: '3D dipole cryostat, 1.9 K superfluid phase transition, UHV lifetime, and RF surfing.' },
  { id: '23', title: 'Live arXiv HEP Preprints Feed', category: 'LEARN', path: '/simulations?module=literature', description: 'Real-time LHC Run 3 papers, search, and BibTeX citation export.' },
  { id: '24', title: 'Complete CERN Projects & 3D Site Atlas', category: 'EXPERIMENT', path: '/projects', description: 'Interactive 3D underground tunnel map & 22+ CERN facilities, WWW, and spin-offs.' },
  { id: '25', title: '3D Standard Model & Higgs Yukawa Matrix', category: 'PARTICLE', path: '/simulations?module=sm-3d', description: 'Complete 17-particle periodic table with live 3D quantum wave simulations.' },
  { id: '26', title: 'ISOLDE Nuclear Chart & Mass Separator', category: 'SIMULATION', path: '/simulations?module=isolde', description: 'Segrè nuclide chart, magic shells, RILIS lasers, and magnetic A/q separation.' },
  { id: '27', title: 'LHCb RICH Cherenkov & Medipix3 Color X-Ray', category: 'SIMULATION', path: '/simulations?module=rich-medipix', description: 'Optical Cherenkov photon rings and CERN medical K-edge spectral X-rays.' },
  { id: '28', title: 'Cosmic Big Bang Cooling Time Machine', category: 'SIMULATION', path: '/simulations?module=cosmic', description: 'Rewind universe temperature across QCD confinement & Higgs symmetry breaking.' },
  { id: '29', title: 'Live Browser TriggerMind Neural Inference', category: 'SIMULATION', path: '/ai-lab', description: 'Run real trained TriggerMind-MLP neural network weights in browser with INT8 mode.' },
  { id: '30', title: 'Real CMS/ATLAS Z0 Dimuon Mass Spectrum', category: 'EXPERIMENT', path: '/open-data', description: 'Inspect real CERN Open Data dimuon Z0 pole histogram and cutflow events.' },
  { id: '31', title: '3D Custom Beam Collision Director', category: 'SIMULATION', path: '/simulations?module=collision-director', description: 'Fire custom pp, Pb-Pb, and FCC-ee beam collisions inside a live 3D detector chamber.' },
  { id: '32', title: 'Relativistic Speed & Einstein Clock Race', category: 'SIMULATION', path: '/simulations?module=race', description: 'Race CERN accelerators against a laser beam and compare Lorentz time dilation.' },
  { id: '33', title: 'PMNS 3-Flavor Neutrino Oscillation Lab', category: 'SIMULATION', path: '/simulations?module=neutrinos', description: 'Simulate CNGS 732 km, FASERnu, and DUNE baseline neutrino flavor mixing probabilities.' },
  { id: '34', title: 'LHC 24h Physics Fill Control Room', category: 'SIMULATION', path: '/simulations?module=lhc-fill', description: 'Operate Injection, Ramp, Squeeze, Leveled Stable Beams, and 362 MJ Beam Dump.' },
  { id: '35', title: 'TVA Sacred Timeline, 3D Loom & Multiverse Comparator', category: 'SIMULATION', path: '/simulations?module=tva-timeline', description: 'Retro-CRT & Three.js Temporal Loom mapping Higgs & top quark vacuum stability, Red Line crossings, and Time-Charge pruning.' },
  { id: '36', title: 'TVA Variant Intake Desk (40 MHz Trigger)', category: 'SIMULATION', path: '/simulations?module=tva-intake', description: 'Keep vs Prune real LHC collision topologies under L1 readout bandwidth limits.' },
  { id: '37', title: 'Arc Reactor Cryo Superconducting Dipole HUD', category: 'SIMULATION', path: '/simulations?module=arc-magnet', description: 'Magnetic energy density u_B, Maxwell burst pressure, and Nb3Sn quench thresholds.' },
  { id: '38', title: 'Quantum Realm Scale Zoom Explorer', category: 'SIMULATION', path: '/simulations?module=quantum-zoom', description: 'Logarithmic zoom from 10^26 m cosmos down to 10^-35 m Planck floor.' },
  { id: '39', title: 'Mirror Dimension Extra Dimensions & KK Lab', category: 'SIMULATION', path: '/simulations?module=mirror-dimensions', description: 'Three.js Calabi-Yau manifold and ADD higher-dimensional Planck gravity solver.' },
  { id: '40', title: 'Spider-Glitch Displaced Vertex LLP Detector', category: 'SIMULATION', path: '/simulations?module=displaced-vertex', description: 'Relativistic decay flight across ATLAS, CMS, and FASER.' },
  { id: '41', title: 'Magneto & CERN MoEDAL Magnetic Monopole Arena', category: 'SIMULATION', path: '/simulations?module=monopole-arena', description: 'Compare Lorentz proton bending with 4700x MIP Dirac magnetic monopoles.' },
  { id: '42', title: 'Bifrost Heavy-Ion Pb-Pb & Cosmic Shower Lab', category: 'SIMULATION', path: '/simulations?module=bifrost-rays', description: 'Prismatic ALICE Quark-Gluon Plasma fireball conserving transverse momentum.' },
  { id: '43', title: 'End-to-End Methodology, Formulas & Verification', category: 'LEARN', path: '/methodology', description: '5-stage architecture, live browser KaTeX equation verifier, and cryptographic provenance manifest.' },
  { id: '44', title: 'PARTON Brand Logo, App Icons & Downloader', category: 'LEARN', path: '/brand', description: 'Preview collider emblems, installable app icons, and download SVG/PNG brand assets.' },
  { id: '45', title: 'Inside the Proton: Bjorken-x Parton PDF Explorer', category: 'SIMULATION', path: '/accelerators', description: 'Explore valence quarks vs gluon sea momentum densities and DGLAP Q² scaling.' },
  { id: '46', title: 'Physics Challenges & Law Violation Lab', category: 'SIMULATION', path: '/challenges', description: 'Solve 8 live quantitative missions and explore unbreakable conservation & speed limits (ELI5 + KaTeX).' },
  { id: '47', title: 'Key Formulas & Interactive ELI5 Mini-Sims', category: 'LEARN', path: '/learn', description: '6 core physics equations with interactive ThresholdSliders and plain-English ELI5 analogies.' },
  { id: '48', title: 'CERN Periodic Table & Isotope Synthesis Lab', category: 'SIMULATION', path: '/simulations?module=periodic-table', description: 'All 118 elements, CERN ISOLDE/MEDICIS isotopes, and interactive spallation, fusion & n_TOF synthesis.' },
  { id: '49', title: 'Create New Element Lab (Z=114–120)', category: 'SIMULATION', path: '/simulations?module=create-element', description: 'Fuse bullet + target nuclei across the Coulomb barrier, explore the Island of Stability, and name your element.' },
  { id: '50', title: 'Tony Stark Arc Reactor & Stark Tech Lab', category: 'SIMULATION', path: '/simulations?module=stark-arc-reactor', description: 'How the Arc Reactor, Iron Man 2 basement accelerator, Repulsor thrusters, and Nanotech heat shields work via real physics.' },
  { id: '51', title: 'Human Lift & Energy-by-kg Calculator', category: 'SIMULATION', path: '/simulations?module=stark-arc-reactor', description: 'Compute exact energy (J, kcal, kW, MW) required to lift or hover a human (20-300 kg) with live Power vs Mass curve.' },
  { id: '52', title: 'Avengers & MCU Physics Hub (Cap, Thor, Hulk, Strange, TVA)', category: 'SIMULATION', path: '/simulations?module=mcu-avengers', description: 'Unified Marvel physics hub with Cap Vibranium Shield, Thor Plasma Lightning, Hulk Gamma Pair Production, Ant-Man, Dr. Strange, Spider-Verse, TVA & Magneto.' },
  { id: '53', title: 'Deep Space, Black Holes, Supernovae, Exoplanets & Warp (17 Labs)', category: 'SIMULATION', path: '/simulations?module=universe-laws', description: 'Black Holes, Wormholes, Kerr Spin, Supernovae, Spaghettification, Exoplanet Transits, Alcubierre Warp, Solar CMEs, Kessler Debris & LIGO.' },
  { id: '53a', title: 'CERN Frontiers: FASER, SND@LHC & SHiP Forward Physics', category: 'EXPERIMENT', path: '/simulations?module=cern-frontiers&sub=faser-ship', description: 'Rock-shielded collider neutrinos, boosted long-lived dark photons, and SPS ECN3 Beam Dump Facility.' },
  { id: '53b', title: 'CERN NA62 Rare Kaon Decay (K+ -> pi+ nu nubar)', category: 'EXPERIMENT', path: '/simulations?module=cern-frontiers&sub=na62-kaon', description: 'GigaTracker picosecond missing-mass cut, RICH muon veto, and ultra-rare 8.4e-11 branching hunt.' },
  { id: '53c', title: 'CERN CLOUD Cosmic Ray Cloud Seeding Chamber', category: 'EXPERIMENT', path: '/simulations?module=cern-frontiers&sub=cloud-aerosol', description: 'PS pion beam ionization driving aerosol nucleation rates in ultra-clean atmospheric air.' },
  { id: '53d', title: 'Linac4 H-minus Stripping Foil & Collimator / 362 MJ Dump Shock', category: 'ACCELERATOR', path: '/simulations?module=cern-frontiers&sub=linac4-stripping', description: 'Two-electron foil stripping phase-space painting and 362 MJ graphite beam dump shockwaves.' },
  { id: '53e', title: 'Muon g-2 Magic Momentum Ring & Anti-kT Boosted Fat Jets', category: 'SIMULATION', path: '/simulations?module=cern-frontiers&sub=muon-g2', description: 'Spin precession at gamma=29.304 magic boost and R=0.8 calorimeter jet substructure.' },
  { id: '53f', title: 'Double-Slit Eraser, 2-Qubit CNOT Bell Bloch Sphere & BEC', category: 'SIMULATION', path: '/simulations?module=quantum-nuclear&sub=qubit-bloch', description: 'V^2+D^2 complementarity, 2-qubit H/X/Z/S/T/CNOT Bell entanglement, T1/T2 decoherence, and laser cooling.' },
  { id: '53g', title: 'PWR Fission Control Rods, ITER D-T Fusion Q>=10 & C-14 / PET', category: 'SIMULATION', path: '/simulations?module=quantum-nuclear&sub=fission-fusion', description: 'Delayed neutron reactivity, Lawson triple-product ignition, radiocarbon dating, and 511 keV PET.' },
  { id: '53h', title: 'Mars Porkchop Launch Windows, Artemis Moon & ISS Rendezvous', category: 'SIMULATION', path: '/simulations?module=space-missions&sub=porkchop', description: '2D C3 contour plot, Translunar Free-Return & Lunar Descent, and Clohessy-Wiltshire phasing.' },
  { id: '53i', title: "O'Neill 1g Centrifuge, JWST 5-Layer Sunshield & Dyson Climate", category: 'SIMULATION', path: '/simulations?module=space-missions&sub=jwst-shield', description: 'Coriolis rotation comfort, 6.7 K MIRI cryocooler cascade, and Kardashev Type II climate.' },
  { id: '53j', title: 'Fourier Epicycles, Double Pendulum Chaos, Seismic & Airfoil CFD', category: 'SIMULATION', path: '/simulations?module=waves-earth&sub=chaos-lorenz', description: 'Harmonic wave packets, twin double pendulum & Lorenz butterfly chaos, S-wave shadow, Karman vortices & NACA airfoil polar.' },
  { id: '53k', title: 'Run 3 (13.6 TeV) to HL-LHC (14 TeV) Live Collision Event Player', category: 'EXPERIMENT', path: '/simulations?module=event-player', description: 'Stream synthetic r-phi tracker/ECAL/HCAL/muon collisions and build live 125 GeV Higgs mass peaks.' },
  { id: '53l', title: 'Timed Mission Certification Exam & Operator Certificate (12 Missions)', category: 'SIMULATION', path: '/simulations?module=mission-exam', description: '150-second timed exam mode inside /simulations + downloadable signed JSON certificate synced to /portfolio.' },
  { id: '53m', title: 'Interactive Physics Playground (Cyclotron, Slingshot Golf, Ripple Tank, Coulomb, Muon Dilation, Betatron)', category: 'SIMULATION', path: '/simulations?module=physics-playground', description: '6 pointer-driven physics sandboxes: click & drag orbital probes, wave ripples, electric charges, cyclotrons & quadrupole beam steering.' },
  { id: '53n', title: 'Planetary Survival Hours (With vs Without Suit) & ISRU Water / O2 / H2 Factory', category: 'SIMULATION', path: '/simulations?module=planetary-survival', description: 'Compare suit vs no-suit survival hours across Earth, Vacuum, Mars, Venus, Mercury, Titan & Europa, plus Sabatier/MOXIE/Ilmenite H2O, O2 & H2 production.' },
  { id: '53o', title: 'Interactive Chemistry Suite 9-in-1 (Acids, VSEPR, Gases, Redox, Equilibrium, Phases, Flame, Organic)', category: 'SIMULATION', path: '/simulations?module=chemistry-lab', description: '9-in-1 general, organic & physical chemistry sandbox: titration beaker, catalysts, 3D VSEPR, real gases, batteries, Le Chatelier, Supercritical Phase Diagrams, Flame Tests & Organic groups.' },
  { id: '54', title: 'Why Gravity Bends Light (Glossary & Proof)', category: 'LEARN', path: '/learn?tab=glossary&term=gravitational-lensing', description: 'End-to-end ELI5 + General Relativity null geodesic explanation with interactive lensing simulator and EHT/Einstein references.' },
  { id: '55', title: 'LIGO Gravitational Waves & Pulsar Collapse (Glossary)', category: 'LEARN', path: '/learn?tab=glossary&term=gravitational-waves', description: 'End-to-end binary merger chirp mass, strain h(t), and 2.17 Solar Mass TOV Neutron Star collapse limit.' },
  { id: '56', title: 'Rockets, Propellant Stand, Landing, Slingshots & Ion Hub (8 Labs)', category: 'SIMULATION', path: '/simulations?module=rocket-aero', description: 'Merlin/Raptor/CE-20 rockets, Starship Catch & Falcon 9 Re-Landing, Static-Fire mixtures, Slingshots, Plasma Re-entry, Hall Ion & NERVA.' },
  { id: '57', title: 'CERN Recruiter Portfolio & Live Benchmark Dossier', category: 'LEARN', path: '/portfolio', description: 'Execute live @cern-x/sim-core benchmarks against CERN/PDG tolerances, inspect department alignments & export verification JSON.' },
  { id: '58', title: 'All CERN Research Hub (Run 3 2026, HL-LHC, FCC, Live arXiv)', category: 'LEARN', path: '/research', description: 'Explore active CERN frontiers (Run 3 550 fb^-1, LS3 Nb3Sn, FCC-ee 2026 Strategy, SHiP, CAST, ALPHA-g, QTI) and live arXiv preprints up to today.' },
  { id: '59', title: 'Static Fire Engine & Propellant Mixture Test Stand (LOX/LH2/CH4/RP1)', category: 'SIMULATION', path: '/simulations?module=rocket-aero&sub=test-stand', description: 'Sweep O/F mixture ratio, chamber pressure (bar), and expansion ratio across 6 propellant pairs with Mach shock diamonds and melt warnings.' },
  { id: '60', title: 'Andromeda Wormhole Portal & Negative-Energy Verifier', category: 'SIMULATION', path: '/simulations?module=universe-laws&sub=wormhole', description: '3D Morris-Thorne hyperbolic funnel with interior Andromeda portal view and Casimir exotic stabilization check.' },
  { id: '61', title: 'Kerr Spinning Black Holes, Ergosphere & Penrose Extraction', category: 'SIMULATION', path: '/simulations?module=universe-laws&sub=kerr-bh', description: 'Explore spin a* frame-dragging, shrinking ISCO (6 r_g -> 1.24 r_g), and 29% Penrose rotational energy extraction.' },
  { id: '62', title: 'Sun-Earth Lagrange L1-L5, JWST L2 & Hohmann Transfer Lab', category: 'SIMULATION', path: '/simulations?module=universe-laws&sub=lagrange-orbits', description: 'Animated Sun-Earth Lagrange balance points, JWST L2 halo orbit (1.50M km), and Hohmann transfer Δv.' },
  { id: '63', title: '16 Live Animated Formula Simulations (Relativity, Solar System, Rockets)', category: 'LEARN', path: '/learn?tab=formulas', description: '60 FPS interactive canvas animations paired with every core equation and ELI5 intuition.' },
  { id: '64', title: 'End-to-End Scientific Glossary (47 Complete Dossiers + Papers)', category: 'LEARN', path: '/learn?tab=glossary', description: 'Complete searchable glossary covering CERN, Detectors, Quantum, Solar System, Starship Re-Landing, Exoplanets, Supernovae & Re-entry.' },
  { id: '65', title: 'Gravity Assist & Oberth Slingshot Lab', category: 'SIMULATION', path: '/simulations?module=rocket-aero&sub=slingshot', description: 'Hyperbolic Jupiter/Earth slingshot turning angles and periapsis Oberth burn kinetic energy boost.' },
  { id: '66', title: 'Atmospheric Re-entry & Heat Shield Plasma Tunnel', category: 'SIMULATION', path: '/simulations?module=rocket-aero&sub=reentry', description: 'Sutton-Graves bow-shock heating (W/cm²), Allen-Eggers peak G-load, and ionized radio blackout.' },
  { id: '67', title: 'Hall-Effect Ion, Nuclear NERVA & Solar Sail Propulsion', category: 'SIMULATION', path: '/simulations?module=rocket-aero&sub=deep-propulsion', description: 'Compare 3,000 s Xenon Ion thrusters, NERVA nuclear hydrogen, chemical methalox, and reflective solar sails.' },
  { id: '68', title: 'Supernova & Chandrasekhar Core-Collapse Lab', category: 'SIMULATION', path: '/simulations?module=universe-laws&sub=supernova', description: 'Stellar fusion onion shells, 1.44 Solar Mass collapse trigger, and White Dwarf / Pulsar / Black Hole fates.' },
  { id: '69', title: 'Tidal Spaghettification & Roche Disruption Lab', category: 'SIMULATION', path: '/simulations?module=universe-laws&sub=spaghettification', description: 'Compare differential 1/r^3 tidal tearing around stellar vs supermassive black hole event horizons.' },
  { id: '70', title: 'Exoplanet Transit Light Curve & Goldilocks Zone Lab', category: 'SIMULATION', path: '/simulations?module=universe-laws&sub=exoplanets', description: 'Real-time transit photometry flux dip (Rp/R*)^2, radial velocity star wobble, and Habitable Zone bounds.' },
  { id: '71', title: 'Alcubierre Warp Metric & Negative-Energy Torus', category: 'SIMULATION', path: '/simulations?module=universe-laws&sub=alcubierre', description: 'Explore spacetime contraction/expansion wave bubbles and flat passenger core time flow.' },
  { id: '72', title: 'Solar CME Storms, Magnetopause & Polar Auroras', category: 'SIMULATION', path: '/simulations?module=universe-laws&sub=space-weather', description: 'Chapman-Ferraro magnetopause compression under solar wind ram pressure and aurora oval expansion.' },
  { id: '73', title: 'Kessler Syndrome & Orbital Debris Cascade', category: 'SIMULATION', path: '/simulations?module=universe-laws&sub=kessler', description: 'Interactive LEO/MEO debris shell reproduction number R0 and 5-year deorbit compliance check.' },
  { id: '74', title: 'NASA JPL Solar System Orrery & 2026 Spacecraft Fleet', category: 'SIMULATION', path: '/simulations?module=solar-system', description: 'Interactive 60 FPS heliocentric orbits (Mercury to Pluto), Kepler 2nd Law wedges, Galilean/Titan moons & Nov 2026 Voyager 1 (1 Light-Day) / Roman L2 fleet.' },
  { id: '75', title: 'Starship Mechazilla Catch & Falcon 9 / New Glenn Re-Landing Lab', category: 'SIMULATION', path: '/simulations?module=rocket-aero&sub=landing', description: 'Interactive 60 FPS booster recovery, belly-flop flip, suicide-burn kinematics, crosswind TVC gimbal & tower chopstick catch.' },
  { id: '76', title: 'Core Physics Bench — FODO Beamline Builder', category: 'SIMULATION', path: '/simulations?module=core-physics&sub=beamline-builder', description: 'Construct QF/QD/Dipole/Collimator lattices and solve 2x2 Courant-Snyder stability & beta envelopes.' },
  { id: '77', title: 'Core Physics Bench — Optics & Laser Bench', category: 'SIMULATION', path: '/simulations?module=core-physics&sub=optics-bench', description: 'Snell refraction, thin-lens imaging, Malus cos^2 polarizer & Michelson interferometer fringes.' },
  { id: '78', title: 'Core Physics Bench — Heat Engines (PV Cycles)', category: 'SIMULATION', path: '/simulations?module=core-physics&sub=thermo-engines', description: 'Compare Carnot, Otto, Diesel & Stirling PV loops and second-law efficiency ceilings.' },
  { id: '79', title: 'Core Physics Bench — Semiconductors & LEDs', category: 'SIMULATION', path: '/simulations?module=core-physics&sub=semiconductor-lab', description: 'Explore Si/Ge/GaAs/SiC/GaN bandgaps, LED emission wavelength, P-N depletion & WKB tunneling.' },
  { id: '80', title: 'Interactive Lab Notebook & Snapshot Archive', category: 'LEARN', path: '/notebook', description: 'Review locally saved simulation snapshots, edit notes & export Markdown, JSON, or printable PDF reports.' },
  { id: '81', title: 'Side-by-Side Scenario Compare Mode', category: 'SIMULATION', path: '/compare', description: 'Compare NbTi vs Nb3Sn, Carnot vs Otto, Si vs GaN, Mars vs Venus survival & Flash vs Surfer live.' },
  { id: '82', title: 'DC Universe Physics Hub (9 Labs)', category: 'SIMULATION', path: '/simulations?module=dc-universe', description: 'Flash relativity, Superman solar flux, Batman glide, Green Lantern laser, Aquaman trench & Kryptonite.' },
  { id: '83', title: 'NASA Exploration & Deep Space Centre', category: 'SIMULATION', path: '/nasa', description: 'Unified NASA/JPL hub: 2026 fleet (Voyager 1, JWST, Roman, Parker, Artemis II, Europa Clipper), Mars Porkchop, xEMU survival & rockets.' },
];

export const CommandPalette: React.FC = () => {
  const isOpen = useGlobalStore((s) => s.commandPaletteOpen);
  const setIsOpen = useGlobalStore((s) => s.setCommandPaletteOpen);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  useFocusTrap(isOpen, dialogRef, () => setIsOpen(false), inputRef);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const f = JSON.parse(window.localStorage.getItem(FAVORITES_KEY) || '[]');
      const r = JSON.parse(window.localStorage.getItem(RECENTS_KEY) || '[]');
      if (Array.isArray(f)) setFavorites(f);
      if (Array.isArray(r)) setRecents(r);
    } catch {}
  }, [isOpen]);

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const next = favorites.includes(id) ? favorites.filter((x) => x !== id) : [id, ...favorites];
    setFavorites(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {}
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(!isOpen);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setIsOpen]);

  const baseFiltered = SEARCH_ITEMS.filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  // When query is empty, surface pinned favorites first, then recents, then catalog
  const filteredItems = query.trim()
    ? baseFiltered
    : [
        ...baseFiltered.filter((i) => favorites.includes(i.id)),
        ...baseFiltered.filter((i) => !favorites.includes(i.id) && recents.includes(i.id)),
        ...baseFiltered.filter((i) => !favorites.includes(i.id) && !recents.includes(i.id)),
      ];

  const handleSelect = (item: SearchItem) => {
    const nextRecents = [item.id, ...recents.filter((r) => r !== item.id)].slice(0, 6);
    setRecents(nextRecents);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(RECENTS_KEY, JSON.stringify(nextRecents));
      } catch {}
    }
    setIsOpen(false);
    setQuery('');
    router.push(item.path);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filteredItems.length > 0 ? (prev + 1) % filteredItems.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (filteredItems.length > 0 ? (prev - 1 + filteredItems.length) % filteredItems.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleSelect(filteredItems[selectedIndex]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/80 backdrop-blur-sm animate-in fade-in duration-100 p-4"
      onClick={() => setIsOpen(false)}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="PARTON Command Palette"
        className="w-full max-w-xl bg-canvas-surface border-3 border-black rounded-none shadow-[8px_8px_0px_#000] overflow-hidden font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b-3 border-black bg-cern-blue text-white">
          <Search className="w-5 h-5 text-cern-cyan shrink-0" />
          <input
            ref={inputRef}
            autoFocus
            type="text"
            aria-label="Search accelerators, experiments, particles, and simulations"
            placeholder="Search accelerators, experiments, particles, simulations..."
            value={query}
            onKeyDown={handleInputKeyDown}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="w-full bg-transparent text-white text-sm font-mono placeholder:text-blue-200 focus:outline-none"
          />
          <button
            type="button"
            aria-label="Close search palette"
            onClick={() => setIsOpen(false)}
            className="p-1 border-2 border-black bg-black text-white hover:bg-zinc-800 transition-colors shadow-[2px_2px_0px_#00E5FF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1.5 bg-canvas-sub">
          {filteredItems.length > 0 ? (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const isFav = favorites.includes(item.id);
              const isRecent = !isFav && recents.includes(item.id) && !query.trim();
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-3 border-2 border-black transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-canvas-raised shadow-[4px_4px_0px_#00E5FF] -translate-x-0.5 -translate-y-0.5'
                      : 'bg-canvas-surface shadow-[2px_2px_0px_#000] text-text-secondary hover:text-white hover:shadow-[3px_3px_0px_#000]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-xs text-white">{item.title}</span>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase border-2 border-black bg-cern-blue text-white shadow-[2px_2px_0px_#000]">
                        {item.category}
                      </span>
                      {isFav && (
                        <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-amber-300 text-black border border-black">
                          PINNED
                        </span>
                      )}
                      {isRecent && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[9px] font-mono bg-canvas-sub text-emerald-400 border border-black">
                          <Clock className="w-2.5 h-2.5" />
                          RECENT
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-text-secondary leading-relaxed line-clamp-1 font-sans">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(e, item.id)}
                      title={isFav ? 'Unpin favorite' : 'Pin to favorites'}
                      className="p-1 hover:bg-black/40 border border-transparent hover:border-white/20 cursor-pointer"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-300 text-amber-300' : 'text-text-muted'}`}
                      />
                    </button>
                    <ChevronRight className="w-4 h-4 text-cern-cyan" />
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-xs font-mono text-text-muted border-2 border-dashed border-black m-2 bg-canvas-surface shadow-[3px_3px_0px_#000]">
              NO MATCHING CERN ENTITIES FOUND IN CATALOGUE.
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2.5 border-t-3 border-black bg-black flex items-center justify-between text-xs font-mono text-text-muted">
          <span>↑ / ↓ TO NAVIGATE · ENTER TO LAUNCH</span>
          <span className="text-cern-cyan font-bold">ESC TO CLOSE</span>
        </div>
      </div>
    </div>
  );
};
