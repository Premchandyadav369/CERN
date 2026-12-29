# PARTON (CERN-X) — Interactive Particle Physics, Accelerator, Chemistry & Space Digital Twin

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Physics Tests: 87/87 PASS](https://img.shields.io/badge/Physics_Tests-87%2F87_PASS-00FF66.svg)](#10-verification--automated-checks)
[![Routes Verified: 164/164 HTTP 200](https://img.shields.io/badge/Routes_Verified-164%2F164_HTTP_200-00E5FF.svg)](#10-verification--automated-checks)
[![Sim Hubs: 44 Live Labs](https://img.shields.io/badge/Sim_Hubs-44_Live_Labs-00E5FF.svg)](#5-all-44-simulation-hubs)
[![Animations: 68/68 Clean](https://img.shields.io/badge/Animations-68%2F68_Clean-FFE600.svg)](#10-verification--automated-checks)
[![Kernels: TS | C++17 | Python](https://img.shields.io/badge/Kernels-TS_%7C_C%2B%2B17_%7C_Python-FFE600.svg)](#7-polyglot-physics-kernels-typescript--c17--python)
[![Next.js 14](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)](apps/web/package.json)
[![TypeScript 5.6](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](package.json)
[![CI: Actions + Playwright](https://img.shields.io/badge/CI-Actions_%2B_Playwright_8%2F8-00FF66.svg)](.github/workflows/ci.yml)
[![Deployment: Vercel](https://img.shields.io/badge/Deployment-Vercel_%7C_Docker_%7C_Render-4C7DFF)](DEPLOYMENT.md)

> **IMPORTANT NON-AFFILIATION NOTICE**: **PARTON** is an independent, open-source educational and computational physics platform created by Premchand Yadav. It is **NOT** affiliated with, sponsored by, endorsed by, or operated by the European Organization for Nuclear Research (**CERN**), NASA, SpaceX, ISRO, ESA, JAXA, ITER, Fermilab, DESY, or CNSA. Protected agency trademarks and official emblems are not claimed. Tech brand icons in the footer marquee come from Simple Icons (MIT/CC0); superhero emblems are original geometric motifs.

![PARTON Interactive Control Center Hero](docs/assets/platform-hero.png)

---

## Table of Contents
1. [Vision, Audience & Why I Built This](#1-vision--end-to-end-scientific-chain)
   - [Who Is This Useful For?](#who-is-this-useful-for)
   - [Why I Built This](#why-i-built-this)
2. [End-to-End System & Monorepo Architecture Diagrams](#2-end-to-end-system--monorepo-architecture-diagrams)
3. [Visual Showcase Gallery](#3-visual-showcase-gallery)
4. [Platform Routes & Core Pages (21 Pages + 5 APIs)](#4-platform-routes--core-pages)
5. [All 44 Simulation Hubs](#5-all-44-simulation-hubs)
6. [Pedagogy, Lab Notebook, Compare Mode & Accessibility](#6-pedagogy-lab-notebook-compare-mode--accessibility)
7. [Polyglot Physics Kernels (TypeScript, C++17 & Python)](#7-polyglot-physics-kernels-typescript--c17--python)
8. [Core Verified Equations Ledger](#8-core-verified-equations-ledger)
9. [Repository Layout](#9-repository-layout)
10. [Verification, CI/CD & Automated Checks](#10-verification--automated-checks)
11. [Quick Start & NPM Scripts](#11-quick-start--npm-scripts)
12. [Deployment & License](#12-deployment--license)

---

## 1. Vision & End-to-End Scientific Chain

**PARTON** transforms high-energy particle physics, superconducting accelerator cryogenics, detector reconstruction, real-time trigger/DAQ electronics, quantum computing, nuclear fusion, chemistry, future space megastructures, General Relativity, and global aerospace propulsion into a **live, browser-executable digital twin**.

Rather than static diagrams or canned animations, every parameter slider invokes pure TypeScript numerical solvers across **23 domain solver modules** (`+ constants.ts`) inside [`@cern-x/sim-core`](packages/sim-core/src/index.ts), paired with a unified HiDPI 60 FPS blueprint CAD rendering engine ([`cernVisuals.ts`](apps/web/src/lib/cernVisuals.ts)), Three.js WebGL scenes, zero-re-render native SVG SMIL animations, and custom GLSL shaders (with automatic 2D Canvas fallback when WebGL2 is unavailable).

The platform bridges the complete CERN physics and instrumentation chain end-to-end:

$$
\text{H}^- \text{ Source} \to \text{Linac4} \to \text{PSB} \to \text{PS} \to \text{SPS} \to \text{LHC (6.8 TeV)} \to \text{Collision} \to \text{Detector} \to \text{L1/HLT Trigger} \to \text{WLCG Grid} \to 5\sigma \text{ Discovery}
$$

### Who Is This Useful For?

| Audience | How They Benefit | Where to Start |
| :--- | :--- | :--- |
| **Curious Beginners & High-School Students** | Learn particle physics, black holes, rockets, chemistry, and quantum mechanics with zero prerequisites—plain-English **ELI5** analogies and pop-culture bridges (Marvel/DC real-physics labs) before equations. | Toggle **ELI5** in the top bar → [`/learn`](apps/web/src/app/learn/page.tsx) & [`/simulations`](apps/web/src/app/simulations/page.tsx) |
| **University Physics & Engineering Students (BSc / MSc)** | Build intuition for relativistic rigidity, FODO quadrupole stability, Snell/Michelson optics, Carnot/Otto PV cycles, semiconductor bandgaps, PMNS oscillations, and $5\sigma$ profile-likelihood statistics—and export snapshots as `.md`/PDF reports. | [`/simulations?module=core-physics`](apps/web/src/app/simulations/page.tsx), [`/compare`](apps/web/src/app/compare/page.tsx) & [`/notebook`](apps/web/src/app/notebook/page.tsx) |
| **Educators, Clubs & Science Communicators** | Classroom-ready projector visuals with live parameter sweeps, 12 quantitative challenges, a 150s timed exam, offline PWA support (`/learn`, `/notebook`, `/compare`), and shareable URL-encoded scenarios—100% free with no login wall. | [`/challenges`](apps/web/src/app/challenges/page.tsx) & [`/accelerators`](apps/web/src/app/accelerators/page.tsx) |
| **CERN, NASA & National Lab Technical Reviewers / Recruiters** | Evaluate readiness for the **CERN Technical Studentship**, Summer Student Programme, and engineering careers: pure TypeScript physics kernels decoupled from UI (`@cern-x/sim-core`), C++17 `-Werror` trigger/RK4 emulators, Python RGE/PMNS verifiers, Zod provenance manifests, `87/87` Vitest assertions, `162/162` route probes, and Playwright Chromium CI. | [`/portfolio`](apps/web/src/app/portfolio/page.tsx) & [`/methodology`](apps/web/src/app/methodology/page.tsx) |
| **Independent Learners & Software Engineers** | Study how real-time browser simulations are architected with Next.js 14, Three.js WebGL (+ 2D fallbacks), native SVG SMIL (zero React re-renders/sec), HiDPI DPR canvases, offscreen RAF suspension, and self-hosted fonts. | [`/research`](apps/web/src/app/research/page.tsx) & [`packages/sim-core`](packages/sim-core/src/index.ts) |

### Why I Built This

Most science resources fall into one of two extremes: **simplified videos** where you can only watch without touching the physics, or **dense academic PDFs and paywalled tools** that assume years of math before giving you intuition.

I built **PARTON** out of **pure curiosity** and a genuine desire to **make every part of modern physics, CERN, chemistry, and spaceflight understandable**—so anyone can:
- **Feel the physics first, verify the math second**: Every hub connects an intuitive **ELI5** story and live visual response directly to exact **KaTeX** equations (`101 → BSc → PhD`).
- **Trust the numbers**: Instead of fake or hardcoded animations, every slider drives pure, unit-tested solver modules cross-checked against PDG 2024 constants, AME2020 nuclear masses, and CERN Design Reports.
- **Learn without friction**: Free, instant, no sign-up, offline-ready for core study pages, and shareable with a single link.
- **In pursuit of the CERN Technical Studentship & careers at CERN**: I built PARTON both to contribute to open-science education and as a hands-on engineering portfolio toward the **CERN Technical Studentship**, **Summer Student Programme**, and long-term technical careers at **CERN** and partner research laboratories—demonstrating end-to-end execution across computational physics, accelerator engineering, real-time visualization, AI/ML triggers, and automated verification (`TypeScript`, `C++17`, `Python`, `Vitest`, `Playwright`).

---

## 2. End-to-End System & Monorepo Architecture Diagrams

### A. End-to-End Pipeline Architecture (Data → Physics Kernel → Verification → UI)

```mermaid
flowchart LR
    subgraph Sources["1. Primary Provenance & Live Feeds"]
        M["data/manifest.json<br/>6 Registered CERN/PDG Sources"]
        C["content/*.json<br/>51 Glossary · 19 Formulas · Particles<br/>Accelerators · Experiments · Projects"]
        EXT["Live Serverless APIs<br/>CERN Open Data · arXiv XML<br/>NOAA SWPC Kp · GroqCloud LLM"]
    end

    subgraph Kernel["2. Pure Physics Kernel (@cern-x/sim-core)"]
        P1["Colliders, Optics & Core<br/>kinematics · rigidity · parton · statistics<br/>feynman · corePhysics (FODO, Optics, Thermo, LEDs)"]
        P2["Quantum, Nuclear & Chem<br/>nuclear · bsm · cernFrontiers · cernPartners<br/>quantumLabs · appliedAndQuantumTech · chemistry<br/>unsolvedFrontiers"]
        P3["Space, Aero & Pop-Physics<br/>universe · aerospace · spaceMissionsAndWaves<br/>planetarySurvival · futureHabitats · interactiveToys<br/>mcuTech · mcuPack2 · dcUniverse"]
    end

    subgraph QA["3. Automated CI/CD Gates (GitHub Actions + Vercel)"]
        G1["ESLint + verify:ui<br/>Tailwind v3 Opacity/Blur Guard<br/>Self-Hosted @fontsource Check"]
        G2["verify:manifest + Vitest<br/>Zod Provenance · 87/87 Physics Tests"]
        G3["Typecheck + Next.js Build<br/>NODE_OPTIONS=4096 · Self-Hosted Fonts"]
        G4["Live Probes + Playwright + C++/Py<br/>164/164 Routes · 8/8 Chromium E2E<br/>g++ -Werror · Python RGE/PMNS/Optics"]
    end

    subgraph Client["4. Interactive Digital Twin (apps/web)"]
        VIS["Rendering Engine (68/68 Clean)<br/>HiDPI 60 FPS CAD · Three.js WebGL<br/>2D Beam Tunnel Fallback · SMIL SVGs<br/>Offscreen/Tab Pause · reduceMotion"]
        PED["Workspace & Pedagogy<br/>44/44 ELI5 · 101/BSc/PhD · KaTeX<br/>Lab Notebook (/notebook) · Compare (/compare)<br/>⌘K Favorites · Offline PWA (sw.js)"]
    end

    M --> G2
    C --> PED
    P1 & P2 & P3 --> G2
    G1 --> G2 --> G3 --> G4
    P1 & P2 & P3 --> VIS
    EXT --> Client
    VIS --> PED
```

### B. Workspace Monorepo Dependency Topology

```mermaid
flowchart TB
    ROOT["cern-x Root Workspace<br/>npm workspaces · TypeScript 5.6 · GitHub Actions"]
    WEB["apps/web (@cern-x/web)<br/>Next.js 14.2 · React 18 · Tailwind 3.4<br/>@fontsource · Three.js 0.169 · D3 7.9 · KaTeX · Zustand<br/>Offline PWA (public/sw.js) · ESLint 8"]
    SIM["packages/sim-core (@cern-x/sim-core)<br/>23 Zero-Dependency TS Solver Modules + constants.ts<br/>Mulberry32 SeededRNG · 87 Vitest Assertions"]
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
    participant UI as ThresholdSlider / URL State
    participant Core as "@cern-x/sim-core (Pure TS)"
    participant Canvas as "HiDPI CAD / Three.js / SMIL SVG"
    participant API as "Next.js APIs (/space-weather · /arxiv · /cern-live · /groq)"

    User->>UI: Adjust slider or open deep-linked ?module=...&sub=...
    UI->>Core: Compute exact analytics (rigidity, FODO Trace(M), GR α, Z₀, bandgap)
    Core-->>UI: Deterministic metrics + status thresholds + curve arrays
    UI->>Canvas: Update physics refs without tearing down RAF loop
    Canvas-->>User: Render 60 FPS volumetric telemetry (pauses offscreen/tab hidden)
    User->>API: Live NOAA Kp index / arXiv preprints / Groq Copilot
    API-->>User: Real JSON/XML response (graceful offline fallback built in)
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

All **22 App Router pages**, **5 API endpoints**, and SEO routes (`/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/og-parton.png`) are audited live by [`scripts/verify_routes.js`](scripts/verify_routes.js) (**`164/164` HTTP `200`**):

| Route | Module | Key Capabilities |
| :--- | :--- | :--- |
| `/` | **Interactive Control Center** | WebGL2 `LightTunnel` hero (with filmic tone-mapping + 2D fallback), accurate per-preset telemetry, keyboard-accessible Geneva `RingMap` with live beam pulses, `ProtonJourneyStepper`, `PipelineView`, `HomeLivePhysicsBench`, symmetrical 6×3 (18-card) hub grid, and 3-row scroll-linked logo/org marquee |
| `/simulations` | **44 Interactive Physics Hubs** | Category filters across **7 domains**, `ThresholdSlider`, `Eli5Card` (`44/44` coverage), **Physics Bet Arena (`CR`)**, **Save to Notebook**, and `.png`/`.py`/`.ipynb`/`.json` export |
| `/notebook` | **Interactive Lab Notebook** | Private browser `localStorage` archive of saved simulation snapshots, editable observation notes, **Markdown (`.md`)**, **JSON (`.json`)**, and **Print / PDF** export |
| `/compare` | **Side-by-Side Compare Mode** | Live `@cern-x/sim-core` sweeps comparing `NbTi` vs `Nb₃Sn`, `Carnot` vs `Otto`, `Si` vs `GaN`, `Mars` vs `Venus` survival, and `Flash IMP` vs `Silver Surfer` (URL-synced `?preset=...&val=...`) |
| `/future-tech` | **Future Space Habitats & Megastructures** | O'Neill Cylinders, Space Elevators, Dyson Swarms, Interstellar Drives, Kugelblitz Micro Black Hole cores, and futuristic propulsion labs |
| `/nasa` | **NASA Exploration & Deep Space Centre** | Unified NASA/JPL mission workbench: live Dec 2026 fleet telemetry (`Voyager 1` 1 Light-Day, `JWST` + `Roman L2`, `Parker`, `Artemis II`, `Europa Clipper`), Solar System Orrery, Mars Porkchop, Artemis Moon, xEMU Suit Survival & ISRU, RS-25/F-1 Rockets & Exoplanets |
| `/frontiers` | **12 Unsolved Science Mysteries** | Dedicated interactive hub covering Quantum Gravity, Dark Cosmos, Baryogenesis, Black Hole Info Paradox, Yang–Mills, Ambient Superconductors, Strong CP/Axions, Hierarchy, Measurement Problem, Riemann, Navier–Stokes, and Abiogenesis |
| `/research` | **All CERN Research Hub (2026+)** | Live **NOAA SWPC Planetary Kp** sparkline strip, Vox paper-collage CERN history timeline, active 2022–2026+ frontiers (Run 3 Finale, LS3 `Nb₃Sn`, FCC-ee Strategy, `2025` O–O ions, `ALPHA-g`, `FASER`, `SHiP`, `QTI`), and **Live arXiv Feed** |
| `/projects` | **CERN Projects & 3D Atlas** | Offscreen-paused Three.js underground facility complex, collider footprint comparator (`PS` → `SPS` → `LHC` → `FCC`), and D3 20-node dependency constellation |
| `/accelerators` | **Accelerator & Parton Complex** | Injector chain (`Linac4` → `FCC`), self-drawing `LhcMapRouteCanvas` (`reduceMotion`-aware), Courant-Snyder Beam Optics, and Bjorken-$x$ PDF Explorer |
| `/detectors` | **3D Detector Digital Twins** | Offscreen-paused `ATLAS`/`CMS`/`ALICE`/`LHCb` Three.js subdetector cutaways, LEGO calorimeters, and HiDPI 3D crystal lattices ($\text{PbWO}_4$, LAr, 16 T $\text{Nb}_3\text{Sn}$) |
| `/experiments` | **Flagship & Fixed-Target Labs** | `ATLAS`, `CMS`, `ALICE`, `LHCb`, `ISOLDE`, `ALPHA`, `CAST`, `SHiP / BDF`, `FASER`, `MoEDAL`, `AWAKE`, `n_TOF`, and `HL-LHC / QTI` |
| `/engineering` | **Cryo, Vacuum & RF Twin** | 3D Dipole Cryostat, $1.9\text{ K}$ Superfluid $\text{He-II}$ GLSL vortex twin, UHV beam lifetime, and $400.79\text{ MHz}$ RF phase surfing |
| `/computing` | **WLCG Exascale Grid Simulator** | Multi-tier Tier-0 / Tier-1 / Tier-2 discrete-event throughput, tape archival, and HL-LHC pile-up queue dynamics |
| `/ai-lab` | **LHC-TriggerMind & Groq AI Lab** | Browser TriggerMind MLP inference, SHAP explainability, and **GroqCloud `GPT-OSS 120B / 20B` Physics Copilot** |
| `/open-data` | **Real CERN Open Data Lab** | Authentic $Z^0 \to \mu^+\mu^-$ dimuon spectrum, live **`/api/cern-live`** stream, and 1-click **`Inspect 3D`** detector handoff |
| `/challenges` | **Challenges Arena & Law Limits** | **12 Interactive Quantitative Missions**, 150s Timed Certification Exam, and **8 Law Violation Interlocks** |
| `/learn` | **51 Glossary Terms & 19 Animated Formulas** | 19 live 60 FPS animated formula sims, 51 searchable 3-depth glossary dossiers, and 1954–2030 CERN timeline |
| `/portfolio` | **CERN Technical Dossier** | Live `@cern-x/sim-core` benchmark runner against PDG/CERN tolerances (`87/87` Vitest), department matrix, and JSON dossier export |
| `/methodology` | **End-to-End Methodology & Proofs** | 5-stage pipeline, Live Browser Physics Verifier, KaTeX ledger, and interactive `data/manifest.json` inspector |
| `/brand` | **PARTON Logo, Icons & PWA Kit** | Minimalist PARTON emblem & icon ladder (`16px–512px`) with 1-click **SVG / PNG** exports |
| `/about` | **Governance & Disclaimer** | Non-affiliation notice, data classification charter, and fidelity badges (`ANALYTIC`, `TOY`, `MONTE CARLO`, `ILLUSTRATIVE`) |
| `/api/*` | **Serverless Endpoints** | `/api/health`, `/api/cern-live`, `/api/arxiv`, **`/api/space-weather`** (live NOAA SWPC Kp `{ time_tag, Kp }` parser with fallback), and `/api/groq` |

---

## 5. All 44 Simulation Hubs

Organized across **7 domain filters** on [`/simulations`](apps/web/src/app/simulations/page.tsx):

- **Colliders & Optics (10 Hubs)**:
  `LHC Dynamics` (`lhc`) · `LHC 24h Fill Control` (`lhc-fill`) · `3D Collision Director` (`collision-director`) · `Relativistic Race` (`race`) · `Beam Optics` (`optics`) · **`Core Physics Bench`** (`core-physics` — 4 CAD labs: FODO Beamline Builder, Optics & Laser Bench, Heat Engine PV Cycles, Semiconductors & LEDs; URL-synced) · `HL-LHC Crab Cavity` (`crab`) · `FCC 91km Collider` (`fcc`) · `CERN Frontiers: FASER, SHiP, NA62, CLOUD, g−2` (`cern-frontiers`) · `CERN Partners, BL4S, SESAME, LUXE & DUNE` (`cern-partners`)
- **Rockets, Propellants & Aero (1 Multi-Lab Hub · 8 Sims)**:
  `Rockets, Re-Landing & Aero` (`rocket-aero` — Starship Mechazilla Catch & Falcon 9 / New Glenn re-landing, Merlin/Raptor/CE-20/RS-25, Static-Fire O/F propellant stand, Gravity Slingshot, Re-entry plasma, Hall Ion/NERVA, Turbofan/Scramjet, Mach cones)
- **Solar System & Deep Space (4 Hubs)**:
  `Solar System Orrery (NASA 2026)` (`solar-system`) · `Universe Laws & Deep Space (17 Labs)` (`universe-laws` — Black Holes, Wormholes, Kerr Spin, Supernovae, Spaghettification, Exoplanets, Alcubierre Warp, Space Weather, Kessler Debris, LIGO, Pulsars) · `Space Missions & JWST` (`space-missions`) · `Planetary Survival & ISRU (H₂O/O₂/H₂)` (`planetary-survival`)
- **Marvel & DC Heroes (3 Hubs · 35+ Blueprint CAD Labs)**:
  `Stark Industries Lab` (`stark-arc-reactor`) · `Avengers & MCU Physics Hub` (`mcu-avengers` — 26 labs incl. Pym Particles, Stormbreaker, Falcon EXO-7, War Machine, Quantum Tunnel, Vibranium, Spider-Web, Sling Ring, Helicarrier, Doc Ock Fusion, Silver Surfer, Cyclops, Wolverine, Scarlet Witch, Quicksilver, Captain Marvel) · **`DC Universe Physics Hub`** (`dc-universe` — 9 labs: Flash IMP, Superman Solar, Batman Cape, Green Lantern 300 MW/N, Cyborg Boom Tube, Aquaman Trench, Wonder Woman Lasso, Dr. Manhattan Cherenkov, Kryptonite Decay)
- **Chemistry, Elements & Detectors (11 Hubs)**:
  `Antimatter & ALPHA-g` (`antimatter`) · `AWAKE Plasma` (`awake`) · `ALICE QGP & Flow` (`alice`) · `LHCb Rare Decays` (`lhcb`) · `ISOLDE Nuclear Lab` (`isolde`) · `RICH & Medipix X-Ray` (`rich-medipix`) · `Cloud Chamber Lab` (`cloud-chamber`) · `3D Detector Crystals & Nb₃Sn` (`materials`) · `Periodic Table & Synthesis` (`periodic-table`) · `Create New Element Lab` (`create-element`) · `9-in-1 Chemistry Suite` (`chemistry-lab` — Acids/Titration, Kinetics, 3D VSEPR, Gas Laws, Redox, Le Chatelier, Phase Diagrams, Flame Spectra, Organic)
- **Quantum & Neutrinos (6 Hubs)**:
  `PMNS Neutrinos` (`neutrinos`) · `Feynman S-Matrix` (`feynman` — native SMIL) · `3D Standard Model` (`sm-3d`) · `Higgs Mexican Hat` (`higgs-ewsb`) · `Quantum, ITER Fusion, Binding Curve (AME2020) & PET` (`quantum-nuclear`) · `Unsolved Science & Breakthroughs` (`unsolved-frontiers`)
- **Trigger, Medical & AI (9 Hubs)**:
  `Fourier, Chaos & Earth CFD` (`waves-earth`) · `Interactive Physics Playground (6 Pointer Toys)` (`physics-playground`) · `Run 3 / HL-LHC Event Player` (`event-player`) · `Challenges & 150s Exam` (`mission-exam`) · `Applied Spin-Offs, Cryo-Quantum & GW` (`applied-frontier` — FLASH RT, ToF-PET, CHARM, 15 mK Qubits, LIGO/LISA/ET) · `Hadron Therapy & Bragg Peak` (`bragg-peak`) · `Trigger & DAQ` (`trigger`) · `5-Sigma Discovery` (`discovery`) · `arXiv & Research Bridge` (`literature`)

---

## 6. Pedagogy, Lab Notebook, Compare Mode & Accessibility

- **Global `101 / BSc / PhD` Depth Switcher + `ELI5` Coverage (`44/44` Hubs)**: Every simulator hub pairs plain-English analogies and myth-busters with exact KaTeX derivations and `Beam Credits (CR)`.
- **Lab Notebook (`/notebook`)**: Every simulator toolbar includes a **Save** button (`LabExportBar.tsx`) writing snapshots to `localStorage` (`parton-lab-notebook`) with editable notes and `.md` / `.json` / Printable PDF export.
- **Compare Mode (`/compare`)**: Side-by-side sweeps on live `@cern-x/sim-core` kernels with URL-synced `?preset=...&val=...` links.
- **`⌘K` Command Palette (`82+` Indexed Entries)**: Supports pinned **Favorites (`★`)**, **Recently Visited**, and instant jumps to `/notebook`, `/compare`, `core-physics`, `dc-universe`, and every lab/glossary dossier.
- **Offline PWA (`public/sw.js`)**: Network-first navigation caching for `/`, `/learn`, `/notebook`, `/compare`; skips `/api/*` so live data stays fresh.
- **Self-Hosted Fonts (`@fontsource`)**: Latin subsets of `Inter`, `Space Grotesk`, and `JetBrains Mono` bundled directly with zero external build-time font fetches.
- **Accessibility (WCAG 2.2 AA)**: Keyboard-operable SVG `RingMap` (`role="button"`, `tabIndex`, `Enter`/`Space`), ARIA labels/pressed states on station pills, skip-to-content link, and global `reduceMotion` respected across all 68 animation loops.

---

## 7. Polyglot Physics Kernels (TypeScript, C++17 & Python)

| Language | Location | Scope |
| :--- | :--- | :--- |
| **TypeScript** | [`packages/sim-core/src/physics`](packages/sim-core/src/physics) | **23 solver modules** + `constants.ts` (**87 Vitest assertions**) |
| **C++17** | [`research/cpp/l1_trigger_hls.cpp`](research/cpp/l1_trigger_hls.cpp) | Fixed-threshold 40 MHz FPGA Level-1 dimuon & diphoton trigger emulator (`125 ns` pipeline latency) |
| **C++17** | [`research/cpp/rk4_track_integrator.cpp`](research/cpp/rk4_track_integrator.cpp) | 4th-order Runge-Kutta relativistic cyclotron & Dirac monopole trajectory integrator (`-O2 -Wall -Wextra -Werror`) |
| **Python** | [`research/scripts/electroweak_vacuum_rge.py`](research/scripts/electroweak_vacuum_rge.py) | NNLO Standard Model Higgs quartic running $\lambda(\mu)$ solver across $10^2 - 10^{19}\text{ GeV}$ |
| **Python** | [`research/scripts/neutrino_pmns_mc.py`](research/scripts/neutrino_pmns_mc.py) | 3-flavor PMNS baseline transition & unitarity verifier (`CNGS`, `FASERnu`, `ProtoDUNE`) |
| **Python** | [`research/scripts/beam_optics.py`](research/scripts/beam_optics.py) | FODO lattice Courant-Snyder beam optics solver |

```bash
# Build & run C++17 kernels (CI verifies with -Wall -Wextra -Werror)
g++ -std=c++17 -O2 -Wall -Wextra -Werror research/cpp/l1_trigger_hls.cpp -o /tmp/l1_trigger_hls && /tmp/l1_trigger_hls
g++ -std=c++17 -O2 -Wall -Wextra -Werror research/cpp/rk4_track_integrator.cpp -o /tmp/rk4_track_integrator && /tmp/rk4_track_integrator

# Run Python physics verifiers
python research/scripts/electroweak_vacuum_rge.py --verify
python research/scripts/neutrino_pmns_mc.py --verify
python research/scripts/beam_optics.py
```

---

## 8. Core Verified Equations Ledger

All equations execute live inside [`packages/sim-core/src/physics`](packages/sim-core/src/physics):

- **Magnetic Rigidity & Dipole Field (`rigidity.ts`)**: $B\rho = \frac{p\;[\text{GeV}/c]}{0.299792458\,|Z|}$, $B = \frac{B\rho}{\rho_{\text{LHC}}}$ ($23{,}349\text{ T}\cdot\text{m}$ & $8.33\text{ T}$ at $7\text{ TeV}$)
- **Courant-Snyder FODO Stability (`corePhysics.ts`)**: $M_{\text{cell}} = \prod_i M_i$, $|\mathrm{Tr}(M_{\text{cell}})| < 2$
- **Optics, Thermo & Bandgap (`corePhysics.ts`)**: $n_1\sin\theta_1 = n_2\sin\theta_2$, $I = I_0\cos^2\theta$, $\eta_C = 1 - \frac{T_C}{T_H}$, $\lambda = \frac{hc}{E_g}$
- **Asimov Discovery Significance (`statistics.ts`)**: $Z_0 = \sqrt{2\left((s+b)\ln\!\left(1 + \frac{s}{b}\right) - s\right)}$
- **Nuclear Binding Curve (`quantumLabs.ts`)**: AME2020 peak at $^{56}\text{Fe}$ ($8.790\text{ MeV}/A$) & $^{62}\text{Ni}$ ($8.795\text{ MeV}/A$)
- **PMNS Neutrino Oscillation (`nuclear.ts`)**: $P(\nu_\mu \to \nu_\tau) \approx \sin^2(2\theta_{23})\sin^2\!\left(\frac{1.267\,\Delta m_{32}^2\,L}{E}\right)$
- **General Relativistic Lensing & Horizon Time (`universe.ts`)**: $\alpha_{\text{GR}} = \frac{4GM}{c^2 b} = 2\,\alpha_{\text{Newton}}$, $d\tau = dt\sqrt{1 - \frac{r_s}{r}}$
- **Tsiolkovsky Rocket Equation & Mach Cone (`aerospace.ts`)**: $\Delta v = I_{\text{sp}}\,g_0\ln\!\left(\frac{m_0}{m_f}\right)$, $\sin\mu = \frac{1}{M}$

---

## 9. Repository Layout

```text
├── apps/web/                         # Next.js 14.2 App Router UI, @fontsource, Three.js, D3, KaTeX, Zustand
│   ├── .eslintrc.json                # Non-interactive ESLint 8 / next/core-web-vitals config
│   ├── next.config.mjs               # Monorepo webpack aliases & security headers
│   ├── public/                       # manifest.json, sw.js (offline PWA), OG image & SVG icons
│   └── src/
│       ├── app/                      # 21 App Router pages + 5 APIs + 2 Edge OG images + SEO routes
│       ├── components/               # 44 simulation hubs, 68 RAF loops (68/68 audited clean), TopBar, Footer
│       ├── data/                     # Pedagogical & challenge mappings
│       └── lib/                      # cernVisuals.ts, seo.ts, Zustand store, WebAudio, exporters
├── packages/
│   ├── content-schema/               # Zod schemas validating manifest & content provenance
│   └── sim-core/                     # Zero-dependency TS physics kernel
│       ├── src/physics/              # 23 solver modules + constants.ts
│       └── tests/                    # physics-validation.test.ts (87/87 assertions)
├── research/                         # C++17 HLS/RK4, Python RGE/PMNS/Optics & TriggerMind ONNX
├── content/ & data/                  # Sourced JSON datasets & manifest.json (6 provenance records)
├── scripts/                          # verify_ui_integrity.js, verify_manifest.js, verify_routes.js, verify_e2e.js, verify_playwright.mjs
├── .github/workflows/ci.yml          # Dual-job CI (ESLint, verify:all, 162 routes, Playwright 7/7, C++17, Python)
├── Dockerfile / render.yaml / vercel.json
└── DEPLOYMENT.md
```

---

## 10. Verification, CI/CD & Automated Checks

Every push to `main` passes dual-job **GitHub Actions** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) and deploys automatically to **Vercel**:

1. **`npm run lint --workspace=@cern-x/web`**: Non-interactive ESLint (`next/core-web-vitals`) — **`0` errors**.
2. **`npm run verify:all`** (with `NODE_OPTIONS=--max-old-space-size=4096`):
   - **`verify:ui`**: [`scripts/verify_ui_integrity.js`](scripts/verify_ui_integrity.js) blocks invalid Tailwind v3 opacity modifiers (`/92`, `/98`), `backdrop-blur-xs`, and flaky `next/font/google` imports.
   - **`verify:manifest`**: Validates [`data/manifest.json`](data/manifest.json) Zod schema (`6` registered records).
   - **`test:physics`**: **87/87 Vitest assertions** in [`physics-validation.test.ts`](packages/sim-core/tests/physics-validation.test.ts).
   - **`typecheck`**: Strict `tsc --noEmit` across `@cern-x/content-schema`, `@cern-x/sim-core`, and `@cern-x/web`.
   - **`build`**: Optimized Next.js production build across all 28 static/dynamic routes.
3. **`npm run verify:routes`**: Confirms **`164/164` routes healthy (HTTP `200`)** including `/nasa`, `/api/space-weather`, `/notebook`, `/compare`, and `core-physics`.
4. **`npm run verify:e2e` + `scripts/verify_playwright.mjs`**: SSR integrity check on 12 flagship pages + **headless Chromium Playwright E2E (`8/8` routes clean)** verifying zero uncaught `pageerror` exceptions and zero `1440px` horizontal overflow.
5. **C++17 & Python Solvers Job**: Compiles with `g++ -std=c++17 -O2 -Wall -Wextra -Werror` and verifies `electroweak_vacuum_rge.py`, `neutrino_pmns_mc.py`, and `beam_optics.py`.
6. **Animation Lifecycle Audit**: **`68/68`** `requestAnimationFrame` components clean (`0` missing `cancelAnimationFrame`, `0` missing offscreen/tab pause, `0` unclamped `dt`, `0` missing HiDPI DPR, `0` missing `reduceMotion`).

---

## 11. Quick Start & NPM Scripts

**Prerequisites**: Node.js `>= 20.0.0` and npm `>= 10.0.0`.

```bash
git clone https://github.com/Premchandyadav369/CERN.git
cd CERN
npm ci
NODE_OPTIONS=--max-old-space-size=4096 npm run verify:all
npm run start
```

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts `@cern-x/web` in Next.js dev mode on port `3000` |
| `npm run lint --workspace=@cern-x/web` | Runs non-interactive ESLint (`next/core-web-vitals`) |
| `npm run verify:ui` | Runs Tailwind v3 invalid-opacity/blur & `next/font/google` guard |
| `npm run verify:manifest` | Validates `data/manifest.json` (`6` provenance records) |
| `npm run test:physics` | Runs **87** Vitest assertions in `packages/sim-core` |
| `npm run typecheck` | Compiles packages and checks strict `tsc --noEmit` across all 3 workspaces |
| `npm run build` | Builds packages + Next.js production bundle |
| `npm run verify:all` | Runs `verify:ui && verify:manifest && test:physics && typecheck && build` |
| `npm run verify:routes` | Audits HTTP `200` across **162** routes & all 5 `/api/*` endpoints |
| `npm run verify:e2e` | Checks SSR/HTML integrity across 12 flagship routes |
| `node scripts/verify_playwright.mjs` | Runs headless Chromium checks (`7/7` routes, zero `pageerror`, zero overflow) |

---

## 12. Deployment & License

PARTON requires **no database** and runs out-of-the-box with zero required secrets (`GROQ_API_KEY` is optional for live AI Copilot inference; deterministic fallback is built in). See [`DEPLOYMENT.md`](DEPLOYMENT.md) for full steps:

- **Vercel *(Recommended)***: Preconfigured via [`vercel.json`](vercel.json) (`buildCommand: "NODE_OPTIONS=--max-old-space-size=4096 npm run build"`, `outputDirectory: "apps/web/.next"`, `installCommand: "npm ci"`, root `./`).
- **Docker / Cloud Run / Fly.io / Railway**: Multi-stage [`Dockerfile`](Dockerfile) with `/api/health` checks (`docker build -t parton . && docker run -p 3000:3000 parton`).
- **Render**: One-click Blueprint via [`render.yaml`](render.yaml).

Distributed under the [MIT License](LICENSE). All upstream scientific datasets remain governed by CERN Open Data, CC-BY-4.0, CC0, PDG, NOAA SWPC, and IAEA licenses.
