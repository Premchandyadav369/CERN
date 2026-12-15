# PARTON (CERN-X) — Interactive Particle Physics, Accelerator & Space Digital Twin

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Physics Tests: 35/35 PASS](https://img.shields.io/badge/Physics_Tests-35%2F35_PASS-00FF66.svg)](#10-verification--automated-checks)
[![Routes Verified: 50/50 HTTP 200](https://img.shields.io/badge/Routes_Verified-50%2F50_HTTP_200-00E5FF.svg)](#10-verification--automated-checks)
[![Kernels: TS | C++17 | Python](https://img.shields.io/badge/Kernels-TS_%7C_C%2B%2B17_%7C_Python-FFE600.svg)](#7-polyglot-physics-kernels-typescript--c17--python)
[![Next.js 14](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)](apps/web/package.json)
[![TypeScript 5.6](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](package.json)
[![Three.js WebGL](https://img.shields.io/badge/3D_Graphics-Three.js_0.169-00E5FF)](apps/web/package.json)
[![Deployment: Ready](https://img.shields.io/badge/Deployment-Vercel_%7C_Docker_%7C_Render-4C7DFF)](DEPLOYMENT.md)

> **IMPORTANT NON-AFFILIATION NOTICE**: **PARTON** is an independent, open-source educational and computational physics platform created by Premchand Yadav. It is **NOT** affiliated with, sponsored by, endorsed by, or operated by the European Organization for Nuclear Research (**CERN**), NASA, SpaceX, ISRO, ESA, JAXA, or CNSA. Protected agency trademarks and official emblems are not used.

![PARTON Interactive Control Center Hero](docs/assets/platform-hero.png)

---

## Table of Contents
1. [Vision & End-to-End Scientific Chain](#1-vision--end-to-end-scientific-chain)
2. [End-to-End System & Monorepo Architecture Diagrams](#2-end-to-end-system--monorepo-architecture-diagrams)
3. [Visual Showcase Gallery](#3-visual-showcase-gallery)
4. [Platform Routes & Core Pages](#4-platform-routes--core-pages)
5. [All 29 Simulation Hubs (Separated Rockets, Space, Jets & MCU Hubs)](#5-all-29-simulation-hubs-separated-rockets-space-jets--mcu-hubs)
6. [Pedagogical System: ELI5 Stories, 101/BSc/PhD Depth, Glossary & AI Copilot](#6-pedagogical-system-eli5-stories-101bscphd-depth-glossary--ai-copilot)
7. [Polyglot Physics Kernels (TypeScript, C++17 & Python)](#7-polyglot-physics-kernels-typescript-c17--python)
8. [Core Verified Equations Ledger](#8-core-verified-equations-ledger)
9. [Repository Layout](#9-repository-layout)
10. [Verification & Automated Checks](#10-verification--automated-checks)
11. [Quick Start & NPM Scripts](#11-quick-start--npm-scripts)
12. [Deployment & License](#12-deployment--license)

---

## 1. Vision & End-to-End Scientific Chain

**PARTON** transforms high-energy particle physics, superconducting accelerator cryogenics, detector reconstruction, real-time trigger/DAQ electronics, astrophysics, General Relativity, and global aerospace propulsion into a **live, browser-executable digital twin**.

Rather than static diagrams or canned animations, every parameter slider invokes pure TypeScript numerical solvers across **10 domain modules** inside [`@cern-x/sim-core`](packages/sim-core/src/index.ts), paired with a unified HiDPI 60 FPS CAD + additive phosphor rendering engine ([`cernVisuals.ts`](apps/web/src/lib/cernVisuals.ts)) and Three.js WebGL shaders.

The platform bridges the complete physics and instrumentation chain end-to-end:

$$
\text{H}^- \text{ Source} \to \text{Linac4} \to \text{PSB} \to \text{PS} \to \text{SPS} \to \text{LHC (6.8 TeV)} \to \text{Collision} \to \text{Detector} \to \text{L1/HLT Trigger} \to \text{WLCG Grid} \to 5\sigma \text{ Discovery}
$$

---

## 2. End-to-End System & Monorepo Architecture Diagrams

### A. End-to-End Pipeline Architecture (Data → Physics Kernel → Verification → UI)

```mermaid
flowchart LR
    subgraph Sources["1. Primary Provenance & Curated Content"]
        M["data/manifest.json<br/>6 Registered CERN/PDG Sources"]
        C["content/*.json<br/>Glossary · Accelerators · Particles<br/>Experiments · Projects"]
        EXT["Live External Feeds<br/>CERN Open Data · arXiv XML<br/>GroqCloud LLM API"]
    end

    subgraph Kernel["2. Pure Physics Kernel (@cern-x/sim-core)"]
        P1["Collider & HEP<br/>constants · kinematics · rigidity<br/>feynman · statistics · parton"]
        P2["Nuclear & BSM<br/>nuclear.ts (PMNS, ISOLDE, K-Edge)<br/>bsm.ts (EWSB, CAST, Monopoles)"]
        P3["Space & Aerospace<br/>universe.ts (GR Lensing, BH, LIGO, TOV)<br/>aerospace.ts (Rockets, Jets, Mach)"]
    end

    subgraph QA["3. Automated Verification Gates (verify:all + verify:routes)"]
        G1["verify_manifest.js<br/>Zod Schema & Attribution Check"]
        G2["Vitest Physics Suite<br/>35/35 Numerical Invariant Tests"]
        G3["Cross-Workspace Typecheck<br/>tsc --noEmit (3 Workspaces)"]
        G4["Next.js Prod Build + Probe<br/>22 Routes · 50/50 HTTP 200 Probes"]
    end

    subgraph Client["4. Interactive Digital Twin (apps/web)"]
        VIS["Rendering Toolkit (cernVisuals.ts)<br/>HiDPI 60 FPS Canvas · Additive Phosphor<br/>Three.js WebGL & Custom GLSL Shaders<br/>IntersectionObserver Auto-Pause"]
        PED["Pedagogy & State<br/>Zustand (101/BSc/PhD + Credits)<br/>KaTeX Formulas · ThresholdSlider<br/>ELI5 Cards · Dossier Glossary"]
    end

    M --> G1
    C --> PED
    P1 & P2 & P3 --> G2
    G1 & G2 --> G3 --> G4
    P1 & P2 & P3 --> VIS
    EXT --> Client
    VIS --> PED
```

### B. Workspace Monorepo Dependency Topology

```mermaid
flowchart TB
    ROOT["cern-x Root Workspace<br/>npm workspaces · TypeScript 5.6 · CI"]
    WEB["apps/web (@cern-x/web)<br/>Next.js 14.2 · React 18 · Tailwind 3.4<br/>Three.js 0.169 · D3 7.9 · KaTeX · Zustand"]
    SIM["packages/sim-core (@cern-x/sim-core)<br/>Zero-Dependency TS Physics Engines<br/>Mulberry32 SeededRNG · 35 Vitest Tests"]
    SCH["packages/content-schema (@cern-x/content-schema)<br/>Zod Provenance & Dataset Validators"]
    RES["research/<br/>C++17 L1 Trigger & RK4 Integrator<br/>Python RGE, PMNS, Optics & TriggerMind ONNX"]

    ROOT --> WEB
    ROOT --> SIM
    ROOT --> SCH
    WEB -->|workspace dependency| SIM
    WEB -->|workspace dependency| SCH
    SIM -.->|cross-validated against| RES
```

### C. Live Interactive Loop & Telemetry Execution Sequence

```mermaid
sequenceDiagram
    actor User as Operator / Student
    participant UI as ThresholdSlider & Mode Selector
    participant Core as "@cern-x/sim-core (Pure TS)"
    participant Canvas as "HiDPI CAD Canvas / Three.js WebGL"
    participant API as "Next.js API (/api/groq · /api/arxiv · /api/cern-live)"

    User->>UI: Adjust slider (e.g. Dipole Field B, Rocket Altitude, Impact Param b)
    UI->>Core: Compute exact analytics (rigidity, rocket delta-v, GR alpha, Z0)
    Core-->>UI: Deterministic metrics + status threshold + SVG curve points
    UI->>Canvas: Update physics refs without tearing down RAF loop
    Canvas-->>User: Render 60 FPS volumetric phosphor trace, vectors & shaders
    User->>API: Optional Copilot question / Live arXiv preprint query
    API-->>User: Stream grounded equation & paper response (offline fallback ready)
```

![PARTON End-to-End Computational & Provenance Architecture](docs/assets/cernx-architecture.png)

---

## 3. Visual Showcase Gallery

| **Standard Model Vacuum Stability Phase Diagram (Python RGE)** | **TVA Sacred Timeline Loom (`?module=tva-timeline`)** |
| :---: | :---: |
| ![Standard Model Electroweak Vacuum Phase Diagram](docs/assets/sm-vacuum-phase.png) | ![TVA Sacred Timeline Monitor](docs/assets/tva-temporal-loom-3d.png) |

| **3D Mirror Dimension Calabi-Yau Manifold (`Three.js WebGL`)** | **Quantum Scale Zoom (`10^26 m` to `10^-35 m`)** |
| :---: | :---: |
| ![Mirror Dimension Calabi-Yau 3D Manifold](docs/assets/mirror-dimension-3d.png) | ![Quantum Scale Zoom Explorer](docs/assets/quantum-quarks-zoom.png) |

| **Magneto & MoEDAL Dirac Monopole Field Chamber** | **Categorized Simulator Hub & Domain Filters** |
| :---: | :---: |
| ![Dirac Monopole Ionization Chamber](docs/assets/monopole-arena-canvas.png) | ![Simulations Hub Header](docs/assets/simulations-hub-header.png) |

---

## 4. Platform Routes & Core Pages

All **17 App Router routes** and **4 API endpoints** are audited live by [`scripts/verify_routes.js`](scripts/verify_routes.js) (`50/50` checks returning HTTP `200`):

| Route | Module | Key Capabilities |
| :--- | :--- | :--- |
| `/` | **Interactive Control Center** | 3D Hero Beam Tunnel, clickable Geneva Ring Map, Proton Journey Stepper, Pipeline Overview (`KaTeX`), and Provenance summary |
| `/projects` | **CERN Projects & 3D Atlas** | Interactive Three.js underground facility complex, collider circumference overlay (`LHC`, `FCC-hh`, `HL-LHC`), and knowledge graph |
| `/accelerators` | **Accelerator & Parton Complex** | Injector chain (`Linac4` through `FCC`), **LHC Dynamics**, **Courant-Snyder Beam Optics**, and **Inside-the-Proton Bjorken-$x$ PDF Explorer** |
| `/research` | **All CERN Research Hub (2026+)** | Active 2022–2026+ CERN Frontiers (Run 3 Finale `~550 fb^-1`, LS3 & HL-LHC `Nb3Sn`, `2026` FCC-ee Strategy, `2025` O–O ions, `ALPHA-g`, `FASER`, `SHiP`, `CAST`, `QTI`) + **Live arXiv Feed** |
| `/experiments` | **Flagship & Fixed-Target Labs** | `ATLAS`, `CMS`, `ALICE`, `LHCb`, `ISOLDE`, `ALPHA`, `CAST`, `SHiP / BDF`, `FASER`, `MoEDAL`, `AWAKE`, `n_TOF`, and `HL-LHC / QTI` |
| `/portfolio` | **CERN Technical Dossier** | Live `@cern-x/sim-core` benchmark runner against PDG/CERN tolerances, department alignment matrix, and signed JSON dossier export |
| `/detectors` | **3D Detector Digital Twins** | Toggleable `ATLAS` / `CMS` / `ALICE` / `LHCb` subdetector layers, **Open Data 3D Handoff**, LEGO calorimeters, $\text{PbWO}_4$ & $\text{Nb}_3\text{Sn}$ crystal lattices |
| `/simulations` | **30 Interactive Physics Hubs** | Category filters across **7 domains** (**Solar System & Deep Space**, **Rockets & Propellants**, **Stark & MCU**, **Colliders**, **Detectors**, **Quantum**, **Data/Medical**), `ThresholdSlider`, `Eli5Card`, **Physics Bet Arena (`CR`)**, and `.py`/`.ipynb` export |
| `/engineering` | **Cryo, Vacuum & RF Twin** | 3D Dipole Cryostat, **$1.9\text{ K}$ Superfluid $\text{He-II}$ Quantized Vortex GLSL Twin**, UHV beam lifetime, and $400.79\text{ MHz}$ RF phase surfing |
| `/computing` | **WLCG Exascale Grid Simulator** | Multi-tier Tier-0 / Tier-1 / Tier-2 discrete-event throughput, tape archival, and HL-LHC pile-up queue dynamics |
| `/ai-lab` | **LHC-TriggerMind & Groq AI Lab** | Browser TriggerMind MLP inference, SHAP explainability, and **GroqCloud `GPT-OSS 120B / 20B` Physics Copilot** |
| `/open-data` | **Real CERN Open Data Lab** | Authentic $Z^0 \to \mu^+\mu^-$ dimuon spectrum, live **`/api/cern-live`** stream, and 1-click **`Inspect 3D`** detector handoff |
| `/challenges` | **Physics Challenges & Law Limits** | **8 Interactive Parameter Challenges** + **8 Law Violation Interlocks** (`Break Laws & Hard Limitations`) explaining hard physical ceilings |
| `/learn` | **15 Animated Formulas, 46-Term Glossary & Elements** | **15 live 60 FPS animated formula sims**, **118-Element Periodic Table & Create New Element Lab**, **End-to-End 46-Term Glossary** (`Accelerators`, `Detectors`, `Quantum & Higgs`, `Cosmos & Relativity`, `Nuclear & Data`), **Site Orchestrator**, & 1954–2030 Timeline |
| `/methodology` | **End-to-End Methodology & Proofs** | 5-stage pipeline, **Live Browser Physics Verifier**, full KaTeX ledger, and interactive `data/manifest.json` inspector |
| `/brand` | **PARTON Logo, Icons & PWA Kit** | Minimalist PARTON emblem & icon ladder (`16px–512px`) with 1-click **SVG / PNG** exports |
| `/about` | **Governance & Disclaimer** | Non-affiliation notice, permitted data classification charter, and fidelity badges (`ANALYTIC`, `TOY`, `MONTE CARLO`, `ILLUSTRATIVE`) |
| `/api/*` | **Serverless Endpoints** | `/api/health`, `/api/cern-live`, `/api/arxiv`, and `/api/groq` |

---

## 5. All 30 Simulation Hubs (Solar System, Rockets, Deep Space, Jets & MCU Hubs)

Simulations on [`/simulations`](apps/web/src/app/simulations/page.tsx) are organized into **30 clean top-level hubs**, featuring a dedicated **NASA JPL Solar System Simulator (`?module=solar-system`)** alongside **Rockets, Propellant Testing & Aerodynamics (`?module=rocket-aero`)** and **Universe Laws & Deep Space (`?module=universe-laws`)**:

### Solar System Simulator (`?module=solar-system`)
- Full interactive 60 FPS **NASA JPL Planetary Fact Sheet Orrery** (`Mercury` → `Pluto` + Kuiper Belt + Main Asteroid Belt + Comet ion tail), Newton–Raphson Kepler solver, **Kepler's 2nd Law Equal-Area Sweep Wedge**, Earth-to-planet Hohmann Transfer ellipse ($\Delta v$ & days), Major Moons zoom (`Io`, `Europa`, `Ganymede`, `Callisto`, `Saturn Rings`, `Enceladus`, `Titan`), Time-Warp scrubber (`1d/s`–`180d/s`), and **Dec 2026 NASA/ESA Spacecraft Fleet** (`Voyager 1` 1 Light-Day @ `173.45 AU`, `Parker Solar Probe`, `JWST` + `Nancy Grace Roman L2`, `Artemis II`, `ESA Hera`, `Europa Clipper`).

### Rockets, Spaceflight & Aerodynamics Hub (`?module=rocket-aero` · 7 Interactive Labs)
  1. **Rocket & Payload Centre (`rockets`)**: Compare real flight engines (**SpaceX** `Merlin 1D+` & `Raptor 3`, **NASA** `RS-25` & `F-1`, **ISRO** `CE-20` & `SCE-200`, **ESA** `Vulcain 2.1`, **JAXA** `LE-9`, **CNSA** `YF-100`) with a live **Launch Mission Sequence** (pad steam billows, Max-Q vapor cone, Stage-1 drop, fairing jettison, satellite deployment), cutaway turbopump & Mach diamonds, and real **Payloads** (`Chandrayaan-3`, `JWST`, `Crew Dragon`, `Starlink`, `Mega-Cargo`) to `LEO`/`GTO`/`Moon`/`Mars`.
  2. **Static Fire & Propellant Mixture Lab (`test-stand`)**: Horizontal flame-trench test bed evaluating `LOX/LH2`, `LOX/LCH4`, `LOX/RP-1`, `N2O4/UDMH`, `LOX/Ethanol`, and `APCP Solid` across live **O/F Mixture Ratio**, **Chamber Pressure (bar)**, and **Nozzle Area Ratio** ($A_e/A_t$) sliders with live exhaust flame chemistry shifts, Mach shock diamonds, deluge water spray, and oxidizer-rich melt warnings.
  3. **Gravity Assist & Oberth Slingshot (`slingshot`)**: Hyperbolic planetary flybys (`Venus`, `Earth`, `Mars`, `Jupiter`, `Saturn`) demonstrating turning angle $\delta$, momentum transfer, and periapsis Oberth burn shock rings.
  4. **Atmospheric Re-entry & Heat Shield Plasma (`reentry`)**: Sutton–Graves convective heat flux ($q_{\text{conv}} \propto v^3/\sqrt{R_n}$), Allen–Eggers peak deceleration ($g$), bow-shock plasma glow, ablative wake embers, and S-band radio blackout thresholds (`Crew Dragon LEO`, `Orion Lunar`, `Mars CO2`).
  5. **Ion, Nuclear NERVA & Solar Sail Propulsion (`deep-propulsion`)**: Split-screen Hall-Effect Xenon Ion ($I_{\text{sp}} \approx 3{,}000\text{ s}$), Nuclear Thermal NERVA, Chemical Methalox, and Reflective Solar Sail thruster plumes + Mars transfer spiral.
  6. **Jet Propulsion Cycles (`jets`)**: Spinning compressor/turbine stages vs oblique supersonic intakes across **Turbofan**, **Afterburner**, **Ramjet**, and **Scramjet**.
  7. **Aerodynamics & Shocks (`aero`)**: Wind-tunnel streamlines, aerodynamic stall ($>15^\circ$), Lift/Drag vectors, Mach shock cones ($\sin\mu = 1/M$), and hypersonic stagnation heating.

### Deep Space & Universe Laws Hub (`?module=universe-laws` · 17 Integrated Labs)
  1. **Black Holes & Horizons (`black-hole`)**: Multi-ring relativistic Doppler-beamed accretion vortex, polar synchrotron jets, secondary gravitationally lensed halo arches, photon sphere ($1.5\,r_s$), and dual horizon-vs-Earth clocks.
  2. **Wormholes & Exotic Energy (`wormhole`)**: Rotating 3D Morris-Thorne embedding funnel with live interior Andromeda portal view through the throat, bidirectional shortcut transits, and negative-energy pinch collapse.
  3. **Why Gravity Bends Light (`lensing`)**: Curved 2D spacetime mesh, multi-ray null geodesics, Einstein Rings ($\alpha_{\text{GR}} = 2\alpha_{\text{Newton}}$), and $2.598\,r_s$ shadow capture.
  4. **Kerr Spinning Black Holes & Penrose (`kerr-bh`)**: Equatorial ergosphere frame-dragging vortex ($r_{\text{ergo}} = 2r_g$), prograde ISCO shrinkage ($6r_g \to 1.24r_g$), and $\le 29\%\,Mc^2$ Penrose energy extraction.
  5. **Lagrange Points & Orbital Transfers (`lagrange-orbits`)**: Rotating Sun–Earth balance points ($L_1\text{–}L_5$), **JWST** $L_2$ Lissajous halo orbit ($1.50\text{M km}$), and two-burn Hohmann orbital transfer $\Delta v$.
  6. **Supernovae & Chandrasekhar Core Collapse (`supernova`)**: Fusion onion shells, $1.44\,M_\odot$ Chandrasekhar collapse trigger, expanding nebula filaments, and White Dwarf / Neutron Star / Stellar Black Hole fates.
  7. **Tidal Spaghettification & Roche Radius (`spaghettification`)**: Longitudinal stretching and radial compression across differential $1/r^3$ tides comparing stellar vs supermassive black hole horizons.
  8. **Exoplanets & Goldilocks Habitable Zone (`exoplanets`)**: Orbiting planet + live photometric transit light-curve dip ($\Delta F = (R_p/R_*)^2$), stellar radial-velocity wobble, and habitable zone bounds.
  9. **Alcubierre Warp Drive Metric (`alcubierre`)**: Contracting spacetime grid ahead and expanding behind with negative Casimir torus and local flat bubble clock ($d\tau/dt = 1.000$).
  10. **Solar CME Storms & Aurora Shield (`space-weather`)**: Solar plasma ram-pressure compression of Earth’s dipole magnetopause ($r_{\text{mp}}$) inside GEO orbits and shimmering polar Auroras.
  11. **Kessler Syndrome & Orbital Debris Cascade (`kessler`)**: LEO/MEO satellite shell fragmentation cascade, reproduction ratio $R_0$, and 5-year de-orbit rule compliance.
  12. **Gravitational Waves (`gw-merger`)**: Binary compact merger spirals, deforming quadrupole $h_+$ spacetime grid, and rising LIGO chirp waveform $h(t)$.
  13. **Pulsars & Neutron Stars (`pulsar-stars`)**: Rotating millisecond lighthouse jets flashing an Earth radio dish in sync, teaspoon density, and $2.17\,M_\odot$ TOV black-hole collapse.
  14. **Hawking Radiation & Expanding Space (`cosmos-hawking`)**: Horizon virtual pair creation alongside an expanding Friedmann grid redshifting photon wavelengths.
  15. **Big Bang Time Machine (`cosmic`)**, **Dark Matter & Axions (`dark-matter`)**, and **Antimatter & ALPHA-g (`antimatter`)** embedded seamlessly.

### Stark & MCU Hubs (2 Unified Hubs · 15 Integrated Modules)
- **Stark Industries Lab (`?module=stark-arc-reactor`)**: 5 First-Grade CAD modules — **Arc Reactor Core** (tokamak confinement & Palladium toxicity), **Basement Particle Accelerator** (UHV pump purity & synthesis prism), **Repulsor Thrusters** (Mach shock diamonds & thrust vector), **Nanotech & Heat Shield** (Stefan-Boltzmann $T^4$ cooling), and **Lift Human (Energy / kg)** (elevation gantry, $mgh$ work, air-rotor vs plasma hover power curve).
- **Avengers & MCU Physics Hub (`?module=mcu-avengers`)**: Combines **Capt. America Vibranium Shield Kinetic Lab** (phonon damping oscillogram & recoil conservation), **Thor Lightning Plasma & Air Breakdown** ($3.0\text{ MV/m}$ dielectric breakdown & branched fractal lightning), and **Hulk Gamma Ray & QED Pair Production** ($E_\gamma \ge 1.022\text{ MeV} \to e^- + e^+$), alongside **Ant-Man Quantum Zoom** (`?module=quantum-zoom`), **Dr. Strange Mirror Extra Dimensions** (`?module=mirror-dimensions`), **Spider-Verse Displaced LLP** (`?module=displaced-vertex`), **Loki TVA Sacred Timeline** (`?module=tva-timeline`), **TVA 40 MHz Variant Intake** (`?module=tva-intake`), **Magneto MoEDAL Monopole Arena** (`?module=monopole-arena`), and **Bifrost Heavy-Ion Shower** (`?module=bifrost-rays`).

### Colliders & Beam Optics (7 Hubs)
`LHC Dynamics` (`lhc`) · `LHC 24h Fill Control` (`lhc-fill`) · `3D Collision Director` (`collision-director`) · `Relativistic Race` (`race`) · `Beam Optics` (`optics`) · `HL-LHC Crab Cavity` (`crab`) · `FCC 91km Collider` (`fcc`)

### Experiments & Detectors (10 Hubs)
`Antimatter & ALPHA-g` (`antimatter`) · `AWAKE Plasma` (`awake`) · `ALICE QGP & Flow` (`alice`) · `LHCb Rare Decays` (`lhcb`) · `ISOLDE Nuclear Lab` (`isolde`) · `RICH & Medipix X-Ray` (`rich-medipix`) · `Cloud Chamber Lab` (`cloud-chamber`) · `3D Detector Crystals & Nb3Sn` (`materials`) · `Periodic Table & Synthesis` (`periodic-table`) · `Create New Element Lab` (`create-element`)

### Quantum & Neutrinos (4 Hubs)
`PMNS Neutrinos` (`neutrinos`) · `Feynman S-Matrix` (`feynman`) · `3D Standard Model` (`sm-3d`) · `Higgs Mexican Hat` (`higgs-ewsb`)

### Trigger, Medical & AI (4 Hubs)
`Hadron Therapy & Bragg Peak` (`bragg-peak`) · `Trigger & DAQ` (`trigger`) · `5-Sigma Discovery` (`discovery`) · `arXiv & Research Bridge` (`literature`)

---

## 6. Pedagogical System: ELI5 Stories, 101/BSc/PhD Depth, Glossary & AI Copilot

- **Global `101 / BSc / PhD` Depth Switcher & Beam Credits**: Adjust physics depth dynamically from the top bar across pages and track earned **`Beam Credits` (`CR`)**.
- **Per-Tab ELI5 Analogies & Everyday World Examples**: Every physics, space, aerospace, and MCU module includes relatable everyday metaphors (cricket balls, high-speed trains, bowling balls on trampolines, Diwali rockets, thunderbolts) alongside a **Myth-Buster** and **Physics Bet Arena (`PhysicsBetArena`)**.
- **End-to-End Dossier Glossary ([`GlossaryExplorer.tsx`](apps/web/src/components/learn/GlossaryExplorer.tsx))**: Double-click any glossary card to inspect its 3-depth guide + related concepts, or double-click any **Paper** badge (`arXiv`, `CERN-2004-003`, `LIGO GW150914`, `EHT M87*`, `NASA SP-125`) to open primary literature directly.
- **`⌘K` Command Palette (`56` Indexed Targets)** & **Groq Physics Copilot (`/api/groq`)**: Instant search across simulators, experiments, glossary dossiers, and equations, plus context-injected AI explanations with built-in deterministic fallback.

---

## 7. Polyglot Physics Kernels (TypeScript, C++17 & Python)

| Language | Location | Scope |
| :--- | :--- | :--- |
| **TypeScript** | [`packages/sim-core/src/physics`](packages/sim-core/src/physics) | **10 modules**: `constants.ts`, `kinematics.ts`, `rigidity.ts`, `statistics.ts`, `feynman.ts`, `bsm.ts`, `nuclear.ts`, `parton.ts`, `universe.ts`, `aerospace.ts` (**35 Vitest assertions**) |
| **C++17** | [`research/cpp/l1_trigger_hls.cpp`](research/cpp/l1_trigger_hls.cpp) | Fixed-threshold 40 MHz FPGA Level-1 dimuon & diphoton invariant-mass trigger emulator (`125 ns` pipeline latency) |
| **C++17** | [`research/cpp/rk4_track_integrator.cpp`](research/cpp/rk4_track_integrator.cpp) | 4th-order Runge-Kutta relativistic cyclotron & Dirac monopole trajectory integrator (`-O3 -Wall -Wextra -Werror`) |
| **Python** | [`research/scripts/electroweak_vacuum_rge.py`](research/scripts/electroweak_vacuum_rge.py) | NNLO Standard Model Higgs quartic running $\lambda(\mu)$ solver across $10^2 - 10^{19}\text{ GeV}$ |
| **Python** | [`research/scripts/neutrino_pmns_mc.py`](research/scripts/neutrino_pmns_mc.py) | 3-flavor PMNS baseline transition & unitarity verifier (`CNGS`, `FASERnu`, `ProtoDUNE`) |
| **Python** | [`research/scripts/train_triggermind.py`](research/scripts/train_triggermind.py) | TriggerMind training, ONNX export, bootstrap confidence intervals & HEPData validation |

```bash
# Build & verify C++17 kernels cleanly
cmake -S research/cpp -B /tmp/cernx_cpp && cmake --build /tmp/cernx_cpp && ctest --test-dir /tmp/cernx_cpp --output-on-failure

# Run Python physics verifiers
python research/scripts/electroweak_vacuum_rge.py --verify
python research/scripts/neutrino_pmns_mc.py --verify
```

---

## 8. Core Verified Equations Ledger

All equations execute live inside [`packages/sim-core/src/physics`](packages/sim-core/src/physics):

- **Magnetic Rigidity & Dipole Field (`rigidity.ts`)**: $B\rho = \frac{p\;[\text{GeV}/c]}{0.299792458\,|Z|}$, $B = \frac{B\rho}{\rho_{\text{LHC}}}$ ($23,349\text{ T}\cdot\text{m}$ & $8.33\text{ T}$ at $7\text{ TeV}$)
- **Collider Luminosity (`rigidity.ts`)**: $\mathcal{L} = \frac{N_1 N_2\,n_b\,f_{\text{rev}}\,\gamma}{4\pi\,\varepsilon_n\,\beta^*}\,F$
- **Two-Body Invariant Mass (`kinematics.ts`)**: $M^2 = \left(\sum_i E_i\right)^2 - \left|\sum_i \vec{p}_i\right|^2$
- **Asimov Discovery Significance (`statistics.ts`)**: $Z_0 = \sqrt{2\left((s+b)\ln\!\left(1 + \frac{s}{b}\right) - s\right)}$
- **PMNS Neutrino Oscillation (`nuclear.ts`)**: $P(\nu_\mu \to \nu_\tau) \approx \sin^2(2\theta_{23})\sin^2\!\left(\frac{1.267\,\Delta m_{32}^2\,L}{E}\right)$
- **General Relativistic Light Lensing & Horizon Time (`universe.ts`)**: $\alpha_{\text{GR}} = \frac{4GM}{c^2 b} = 2\,\alpha_{\text{Newton}}$, $d\tau = dt\sqrt{1 - \frac{r_s}{r}}$
- **Tsiolkovsky Rocket Equation & Mach Cone (`aerospace.ts`)**: $\Delta v = I_{\text{sp}}\,g_0\ln\!\left(\frac{m_0}{m_f}\right)$, $\sin\mu = \frac{1}{M}$

---

## 9. Repository Layout

```text
├── apps/
│   └── web/                          # Next.js 14.2 App Router UI, Three.js, D3, KaTeX & Zustand
│       ├── next.config.mjs           # Monorepo webpack aliases & security headers
│       └── src/
│           ├── app/                  # 17 App Router routes + 4 API routes (/arxiv, /cern-live, /groq, /health)
│           ├── components/           # 29 simulation hubs, RocketAeroLab, UniverseLawsLab, AvengersMcuHub, StarkArcReactorLab
│           ├── data/                 # eli5AndBets.ts pedagogical & challenge mappings
│           └── lib/                  # cernVisuals.ts (HiDPI CAD + GLSL toolkit), Zustand store, WebAudio, .py/.ipynb exporter
├── packages/
│   ├── content-schema/               # Zod schemas validating manifest & content provenance
│   └── sim-core/                     # Zero-dependency TS physics kernel
│       ├── src/physics/              # 10 modules (aerospace, bsm, constants, feynman, kinematics, nuclear, parton, rigidity, statistics, universe)
│       └── tests/                    # physics-validation.test.ts (35/35 assertions)
├── research/
│   ├── cpp/                          # C++17 L1 trigger emulator & RK4 trajectory integrator
│   ├── scripts/                      # Python RGE, PMNS, FODO beam optics & ML scripts
│   └── benchmarks/                   # TriggerMind trained ONNX & metrics
├── content/                          # Sourced JSON datasets (accelerators, experiments, projects, glossary, particles)
├── data/                             # manifest.json provenance registry (6 records) & CERN Open Data overlays
├── scripts/                          # verify_manifest.js & verify_routes.js (50-route HTTP 200 smoke suite)
├── docs/assets/                      # Architecture diagrams & UI showcase renders
├── .github/workflows/ci.yml          # Dual-job CI workflow
├── Dockerfile                        # Multi-stage Node 20 Alpine standalone image
├── render.yaml / vercel.json         # Cloud deployment presets
└── DEPLOYMENT.md                     # Step-by-step deployment documentation
```

---

## 10. Verification & Automated Checks

Every change passes the full automated gate chain before deployment:

1. **`npm run verify:all`**:
   - **`verify:manifest`**: Validates [`data/manifest.json`](data/manifest.json) schema integrity (`6` registered provenance records).
   - **`test:physics`**: Executes **35/35 deterministic Vitest assertions** in [`physics-validation.test.ts`](packages/sim-core/tests/physics-validation.test.ts) covering kinematics, LHC rigidity, Asimov significance, PMNS unitarity, QCD PDFs, General Relativity lensing, Kerr spin/Penrose, Lagrange/Hohmann orbits, LIGO chirps, TOV neutron stars, Tsiolkovsky 2-stage rockets, static-fire propellant chemistry, and supersonic Mach cones.
   - **`typecheck`**: Compiles declarations and runs strict `tsc --noEmit` across `@cern-x/content-schema`, `@cern-x/sim-core`, and `@cern-x/web`.
   - **`build`**: Produces optimized Next.js production bundles across all `22` static & dynamic server routes.
2. **`npm run verify:routes`**:
   - Probes [`scripts/verify_routes.js`](scripts/verify_routes.js) against a live `next start` server, verifying **50/50 routes return HTTP `200`**.

---

## 11. Quick Start & NPM Scripts

**Prerequisites**: Node.js `>= 20.0.0` and npm `>= 10.0.0`.

```bash
git clone https://github.com/Premchandyadav369/CERN.git
cd CERN
npm ci
npm run verify:all
npm run start
```

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts `@cern-x/web` in Next.js development mode on port `3000` |
| `npm run build:packages` | Compiles `@cern-x/content-schema` and `@cern-x/sim-core` declarations & bundles |
| `npm run build` | Builds workspace packages followed by Next.js production bundle |
| `npm run start` | Boots the production Next.js server via `@cern-x/web` |
| `npm run test:physics` | Runs **35** Vitest physics assertions in `packages/sim-core` |
| `npm run typecheck` | Compiles workspace declarations and checks strict `tsc --noEmit` across all 3 workspaces |
| `npm run verify:manifest` | Validates `data/manifest.json` schema integrity (`6` records) |
| `npm run verify:routes` | Audits HTTP `200` responses across **50** routes, `/api/health`, `/api/cern-live`, `/api/groq` |
| `npm run verify:all` | Runs `verify:manifest && test:physics && typecheck && build` |

---

## 12. Deployment & License

PARTON requires **no database** and runs out-of-the-box with zero required secrets (`GROQ_API_KEY` is optional for live AI Copilot inference; deterministic physics fallback is built in). Full instructions live in [`DEPLOYMENT.md`](DEPLOYMENT.md):

- **Vercel *(Recommended — Free Hobby Tier)***: Preconfigured via [`vercel.json`](vercel.json) from monorepo root:

  | Preset | Value |
  | :--- | :--- |
  | **Framework Preset** | `Next.js` |
  | **Root Directory** | `./` *(keep at monorepo root)* |
  | **Build Command** | `npm run build` |
  | **Output Directory** | `apps/web/.next` |
  | **Install Command** | `npm ci` |
  | **Node.js Version** | `20.x` |
  | **Optional Env Vars** | `GROQ_API_KEY`, `GROQ_PRIMARY_MODEL=openai/gpt-oss-120b`, `GROQ_FAST_MODEL=openai/gpt-oss-20b` |

- **Docker / Cloud Run / Fly.io / Railway**: Multi-stage [`Dockerfile`](Dockerfile) with `/api/health` checks (`docker build -t parton . && docker run -p 3000:3000 parton`).
- **Render**: One-click Blueprint via [`render.yaml`](render.yaml).

Distributed under the [MIT License](LICENSE). All upstream scientific datasets remain governed by CERN Open Data, CC-BY-4.0, CC0, PDG, and IAEA licenses.
