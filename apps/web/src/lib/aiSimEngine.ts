import {
  ACID_ANALYTES,
  calculateAcidBaseTitration,
  calculateBlackHolePhysics,
  calculateAlcubierreWarpPhysics,
  calculateDoubleSlitInterference,
  calculateDysonSwarm,
  calculateFlashSpeedForce,
  calculateFromTotalEnergy,
  calculateGravityAssistPhysics,
  calculateInterstellarMission,
  calculateKesslerCascadePhysics,
  calculateMagneticRigidity,
  calculateNuclearReactorFusion,
  calculatePlanetaryISRU,
  calculatePlanetarySurvival,
  calculatePropulsiveLandingPhysics,
  calculateReactionKinetics,
  calculateRequiredDipoleField,
  calculateRocketMissionPayload,
  calculateRotatingHabitat,
  calculateSolarSystemBodyState,
  calculateSpaceElevatorTether,
  evaluateLhcPartonLuminosity,
  evaluateProtonPdf,
  asimovSignificance,
  ORBIT_TARGETS,
  PLANET_ENVIRONMENTS,
  PROTON_MASS_GEV,
  ROCKET_ENGINES,
  SOLAR_SYSTEM_BODIES,
  type PlanetEnvId,
  type SolarBodyId,
  asimovSignificance as calcSigma,
} from '@cern-x/sim-core';
import type { UnitSystem } from './units';
import { formatDistanceKm, formatSpeed, formatTempFromC } from './units';

export interface AiSimChartSpec {
  title: string;
  legend: string;
  points: { x: number; y: number }[];
  xRange: [number, number];
  yRange: [number, number];
  xTicks: { value: number; label: string }[];
  yTicks: { value: number; label: string }[];
  cursor?: { x: number; y: number; label?: string };
  threshold?: { y?: number; x?: number; label: string; color?: string };
  color?: string;
}

export interface AiSimRunResult {
  simName: string;
  domainBadge: string;
  summaryText: string;
  metrics: { label: string; value: string; tone?: 'cyan' | 'emerald' | 'amber' | 'rose' }[];
  formulaTex?: string;
  launchHref: string;
  launchLabel: string;
  chart?: AiSimChartSpec;
  liveFeedRequested?: 'nasa' | 'cern';
}

function extractNumbers(text: string): number[] {
  const matches = text.match(/-?\d+(?:\.\d+)?/g);
  return matches ? matches.map(Number).filter(Number.isFinite) : [];
}

/**
 * Parses user natural-language physics/simulation prompts and executes
 * deterministic `@cern-x/sim-core` simulations end-to-end.
 */
export function runEndToEndAiSimulation(prompt: string, unitSystem: UnitSystem = 'SI'): AiSimRunResult | null {
  const q = prompt.toLowerCase();
  const nums = extractNumbers(prompt);

  // 1. Live NASA / NOAA feed request
  if (/(live\s*nasa|asteroid.*today|neows|donki|cme.*today|kp\s*today|exoplanet.*live|epic\s*earth)/.test(q)) {
    return {
      simName: 'Live NASA & NOAA Telemetry Bridge',
      domainBadge: 'LIVE API SIMULATION',
      summaryText: 'Fetching real-time feeds from `/api/nasa-live` (DSCOVR EPIC, NeoWs, JPL CAD, Exoplanet Archive, DONKI CME, EONET, NOAA Kp/F10.7)...',
      metrics: [
        { label: 'Pipeline', value: '9 Live Feeds Active', tone: 'emerald' },
        { label: 'Command Center', value: '/nasa', tone: 'cyan' },
      ],
      launchHref: '/nasa',
      launchLabel: 'Open NASA Exploration Centre',
      liveFeedRequested: 'nasa',
    };
  }

  // 2. Live CERN Status request
  if (/(live\s*cern|lhc\s*status|beam\s*status|current\s*cern)/.test(q)) {
    return {
      simName: 'Live CERN Beam & Collider Status',
      domainBadge: 'LIVE CERN TELEMETRY',
      summaryText: 'Querying live `/api/cern-live` beam energy, fill status, and luminosity metrics...',
      metrics: [
        { label: 'Feed', value: '/api/cern-live', tone: 'cyan' },
        { label: 'Open Data', value: '13 TeV Run 2 / Run 3', tone: 'emerald' },
      ],
      launchHref: '/open-data',
      launchLabel: 'Open CERN Open Data Lab',
      liveFeedRequested: 'cern',
    };
  }

  // 2.5 Proton Parton Distribution Functions (PDF) & LHC Channel Luminosity
  if (/(parton\s+(?:pdf|distribution|model|luminosity|function)|bjorken|pdf\b|gluon|dglap|quarks.*proton|proton.*structure)/.test(q)) {
    const massGev = Math.max(10, Math.min(4000, nums.find((n) => n >= 10 && n <= 4000) ?? 125.25));
    const sqrtSTev = Math.max(1, Math.min(100, nums.find((n) => n >= 1 && n <= 100 && n !== massGev) ?? 13.6));
    const est = evaluateLhcPartonLuminosity(massGev, sqrtSTev);
    const pt = evaluateProtonPdf(est.typicalX, est.qScaleGev);
    const pdfPts = Array.from({ length: 22 }, (_, i) => {
      const lx = 0.002 + Math.pow(i / 21, 2.2) * 0.78;
      return { x: lx, y: evaluateProtonPdf(lx, est.qScaleGev).xGluon };
    });
    const maxG = Math.max(4, Math.ceil(Math.max(...pdfPts.map((p) => p.y))));
    return {
      simName: `DGLAP Proton Parton PDF & Luminosity (M_X = ${massGev} GeV)`,
      domainBadge: 'QCD PARTON ENGINE',
      summaryText: `Producing a ${massGev} GeV state at √s = ${sqrtSTev} TeV probes Bjorken x ≈ ${est.typicalX.toFixed(4)} where gluons carry ${(pt.gluonFraction * 100).toFixed(1)}% of sampled density (${est.dominantSubprocess}, gg share ${(est.ggChannelShare * 100).toFixed(1)}%).`,
      metrics: [
        { label: 'Bjorken x', value: est.typicalX.toFixed(4), tone: 'cyan' },
        { label: 'gg Fusion Share', value: `${(est.ggChannelShare * 100).toFixed(1)}%`, tone: 'emerald' },
        { label: 'qq̄ Drell-Yan', value: `${(est.qqbarChannelShare * 100).toFixed(1)}%`, tone: 'amber' },
        { label: 'x·g(x,Q²)', value: pt.xGluon.toFixed(2), tone: 'cyan' },
      ],
      formulaTex: 'x\\,\\text{typical} = \\frac{M_X}{\\sqrt{s}}, \\qquad \\frac{\\partial f_i(x,Q^2)}{\\partial \\ln Q^2} = \\frac{\\alpha_s}{2\\pi}\\!(P\\otimes f)(x,Q^2)',
      launchHref: '/open-data',
      launchLabel: 'Open Proton Parton & Open Data Lab',
      chart: {
        title: `Gluon Momentum Density x·g(x, Q = ${Math.round(est.qScaleGev)} GeV)`,
        legend: `x·g = ${pt.xGluon.toFixed(2)}`,
        points: pdfPts,
        xRange: [0.002, 0.78],
        yRange: [0, maxG],
        xTicks: [
          { value: 0.002, label: '0.002' },
          { value: est.typicalX, label: `${est.typicalX.toFixed(3)}` },
          { value: 0.78, label: '0.78' },
        ],
        yTicks: [
          { value: 0, label: '0' },
          { value: maxG * 0.5, label: `${(maxG * 0.5).toFixed(1)}` },
          { value: maxG, label: `${maxG}` },
        ],
        cursor: { x: est.typicalX, y: Math.min(maxG, pt.xGluon), label: `x=${est.typicalX.toFixed(3)}` },
      },
    };
  }

  // 2.6 ITER Tokamak Fusion & Fission Reactor
  if (/(iter|tokamak|fusion|fission|lawson|q.?factor|triple product)/.test(q)) {
    const isFission = q.includes('fission') || q.includes('pwr') || q.includes('uranium');
    const tempKev = Math.max(4, Math.min(40, nums[0] ?? 18));
    const tauS = Math.max(0.5, Math.min(7, nums[1] ?? 3.6));
    const res = calculateNuclearReactorFusion(isFission ? 'fission' : 'fusion', isFission ? (nums[0] ?? 45) : 50, tempKev, 1.1, tauS);
    if (isFission) {
      return {
        simName: 'PWR Uranium Fission Chain-Reaction Simulator',
        domainBadge: 'NUCLEAR REACTOR',
        summaryText: `Simulated PWR core: neutron multiplication k_eff = ${res.keff.toFixed(4)} (${res.regime}), thermal power ${Math.round(res.thermalPowerMw)} MW_th.`,
        metrics: [
          { label: 'Neutron k_eff', value: res.keff.toFixed(4), tone: res.keff >= 1.007 ? 'rose' : 'emerald' },
          { label: 'Thermal Output', value: `${Math.round(res.thermalPowerMw)} MW`, tone: 'amber' },
          { label: 'State', value: res.regime, tone: 'cyan' },
        ],
        formulaTex: 'k_{\\text{eff}} = \\frac{\\text{Neutrons Produced}}{\\text{Neutrons Absorbed + Leaked}}',
        launchHref: '/simulations?module=quantum-nuclear&sub=fission-fusion',
        launchLabel: 'Launch Nuclear & ITER Fusion Lab',
      };
    }
    const qPts = Array.from({ length: 20 }, (_, i) => {
      const t = 4 + (i / 19) * 36;
      return { x: t, y: calculateNuclearReactorFusion('fusion', 50, t, 1.1, tauS).fusionGainQ };
    });
    const maxQ = Math.max(12, Math.ceil(Math.max(...qPts.map((p) => p.y))));
    return {
      simName: `ITER D–T Tokamak Plasma Simulator (T = ${tempKev} keV)`,
      domainBadge: 'THERMONUCLEAR FUSION',
      summaryText: `D–T plasma at ${tempKev} keV and τ_E = ${tauS.toFixed(1)} s reaches Lawson triple product ${res.tripleProductE20.toFixed(1)}×10²⁰ keV·s/m³, achieving gain Q = ${res.fusionGainQ.toFixed(2)} (${Math.round(res.thermalPowerMw)} MW thermal fusion power).`,
      metrics: [
        { label: 'Fusion Gain Q', value: `Q = ${res.fusionGainQ.toFixed(2)}`, tone: res.ignitionAchieved ? 'emerald' : 'amber' },
        { label: 'Thermal Output', value: `${Math.round(res.thermalPowerMw)} MW`, tone: 'cyan' },
        { label: 'Regime', value: res.regime, tone: res.ignitionAchieved ? 'emerald' : 'cyan' },
      ],
      formulaTex: 'n\\,T\\,\\tau_E \\ge 3\\times 10^{21}\\;\\text{keV}\\cdot\\text{s}/\\text{m}^3',
      launchHref: '/simulations?module=quantum-nuclear&sub=fission-fusion',
      launchLabel: 'Open ITER Tokamak Reactor Lab',
      chart: {
        title: `ITER Fusion Gain Q vs Plasma Temp (τ_E = ${tauS.toFixed(1)} s)`,
        legend: `Q = ${res.fusionGainQ.toFixed(2)}`,
        points: qPts,
        xRange: [4, 40],
        yRange: [0, maxQ],
        xTicks: [
          { value: 4, label: '4' },
          { value: tempKev, label: `${tempKev}` },
          { value: 40, label: '40 keV' },
        ],
        yTicks: [
          { value: 0, label: '0' },
          { value: 10, label: 'Q=10' },
          { value: maxQ, label: `Q=${maxQ}` },
        ],
        threshold: { y: 10, label: 'ITER Q = 10 Burning Plasma Target', color: '#00FF66' },
        cursor: { x: tempKev, y: res.fusionGainQ, label: `Q=${res.fusionGainQ.toFixed(1)}` },
      },
    };
  }

  // 2.7 Quantum Double-Slit Complementarity
  if (/(double.?slit|quantum eraser|which.?way|interference|wave.?particle)/.test(q)) {
    const wl = Math.max(380, Math.min(750, nums[0] ?? 532));
    const detFrac = q.includes('which') && !q.includes('eraser') ? 0.85 : 0.15;
    const eraser = q.includes('eraser');
    const ds = calculateDoubleSlitInterference(wl, 90, 20, detFrac, eraser);
    const pts = ds.intensityCurve.map((val, idx) => ({ x: -12 + (idx / 60) * 24, y: val }));
    return {
      simName: `Quantum Double-Slit Interference (λ = ${wl} nm)`,
      domainBadge: 'QUANTUM OPTICS',
      summaryText: `Solved Fraunhofer wave interference at λ = ${wl} nm: fringe visibility V = ${ds.fringeVisibility.toFixed(2)}, complementarity V² + D² = ${ds.complementaritySumSq.toFixed(2)} ≤ 1 (${ds.regime}).`,
      metrics: [
        { label: 'Visibility V', value: ds.fringeVisibility.toFixed(2), tone: 'cyan' },
        { label: 'V² + D²', value: ds.complementaritySumSq.toFixed(2), tone: 'emerald' },
        { label: 'Fringe Spacing', value: `${ds.fringeSpacingMm.toFixed(2)} mm`, tone: 'amber' },
      ],
      formulaTex: 'V^2 + D^2 \\le 1, \\qquad \\Delta y = \\frac{\\lambda L}{d}',
      launchHref: '/simulations?module=quantum-nuclear&sub=double-slit',
      launchLabel: 'Open Double-Slit & Quantum Eraser',
      chart: {
        title: `Detector Screen Intensity I(y) (mm)`,
        legend: ds.regime,
        points: pts,
        xRange: [-12, 12],
        yRange: [0, 1.05],
        xTicks: [
          { value: -12, label: '-12' },
          { value: 0, label: '0 mm' },
          { value: 12, label: '+12' },
        ],
        yTicks: [
          { value: 0, label: '0' },
          { value: 0.5, label: '0.5' },
          { value: 1, label: '1.0' },
        ],
      },
    };
  }

  // 2.8 Alcubierre Warp & Kessler Space Debris Cascade
  if (/(alcubierre|warp drive|negative energy)/.test(q)) {
    const beta = Math.max(1, Math.min(100, nums[0] ?? 12));
    const sigma = Math.max(1, Math.min(40, nums[1] ?? 6));
    const warp = calculateAlcubierreWarpPhysics(beta, 50, sigma);
    const pts = Array.from({ length: 18 }, (_, i) => {
      const cVal = 1 + (i / 17) * Math.max(25, beta * 1.4);
      return { x: cVal, y: calculateAlcubierreWarpPhysics(cVal, 50, sigma).proximaCentauriDays };
    });
    return {
      simName: `Alcubierre Spacetime Warp Metric (${beta}c)`,
      domainBadge: 'WARP METRIC',
      summaryText: `A ${beta}c Alcubierre warp bubble (wall thickness σ = ${sigma} m) reaches Proxima Centauri (4.25 ly) in ${warp.proximaCentauriDays.toFixed(1)} ship & Earth days with zero twin paradox, requiring |T₀₀| = ${warp.negativeEnergyDensityJm3.toExponential(2)} J/m³ exotic negative energy.`,
      metrics: [
        { label: 'Proxima Transit', value: `${warp.proximaCentauriDays.toFixed(1)} days`, tone: 'emerald' },
        { label: 'Warp Speed', value: `${beta}c`, tone: 'cyan' },
        { label: 'Exotic |M_eq|', value: `${warp.solarMassEquivalent.toExponential(1)} M☉`, tone: 'rose' },
      ],
      formulaTex: 'ds^2 = -c^2 dt^2 + (dx - v_s f(r_s)\\,dt)^2 + dy^2 + dz^2',
      launchHref: '/simulations?module=universe-laws&sub=alcubierre',
      launchLabel: 'Open Alcubierre Warp Simulator',
      chart: {
        title: `Proxima Centauri Transit Days vs Warp Factor (c)`,
        legend: `${warp.proximaCentauriDays.toFixed(1)} d`,
        points: pts,
        xRange: [1, Math.max(25, beta * 1.4)],
        yRange: [0, Math.min(1600, Math.ceil(pts[0].y))],
        xTicks: [
          { value: 1, label: '1c' },
          { value: beta, label: `${beta}c` },
          { value: Math.round(Math.max(25, beta * 1.4)), label: `${Math.round(Math.max(25, beta * 1.4))}c` },
        ],
        yTicks: [
          { value: 0, label: '0 d' },
          { value: 500, label: '500' },
          { value: 1550, label: '1550 d' },
        ],
        cursor: { x: beta, y: Math.min(1600, warp.proximaCentauriDays), label: `${warp.proximaCentauriDays.toFixed(0)}d` },
      },
    };
  }

  if (/(kessler|space debris|satellite.*cascade|deorbit)/.test(q)) {
    const sats = Math.max(500, Math.min(45000, nums.find((n) => n >= 500) ?? 18000));
    const alt = Math.max(350, Math.min(2000, nums.find((n) => n >= 350 && n <= 2000 && n !== sats) ?? 780));
    const deorbit = Math.max(1, Math.min(150, nums.find((n) => n <= 150) ?? 45));
    const k = calculateKesslerCascadePhysics(alt, sats, 2, deorbit);
    const pts = Array.from({ length: 18 }, (_, i) => {
      const nSat = 1000 + (i / 17) * 34000;
      return { x: nSat / 1000, y: calculateKesslerCascadePhysics(alt, nSat, 2, deorbit).reproductionNumberR0 };
    });
    const maxR = Math.max(2, Math.ceil(Math.max(...pts.map((p) => p.y))));
    return {
      simName: `LEO Kessler Syndrome Cascade (${alt} km · ${sats.toLocaleString()} Sats)`,
      domainBadge: 'ORBITAL DEBRIS',
      summaryText: `${sats.toLocaleString()} satellites at ${alt} km (${deorbit}-yr deorbit rule) yield debris reproduction R₀ = ${k.reproductionNumberR0.toFixed(2)} (${k.kesslerRunaway ? 'RUNAWAY CASCADE R₀ ≥ 1' : 'Self-Cleaning Shell'}), projected 20-yr fragments ~ ${k.projectedFragmentsYear20.toLocaleString()}.`,
      metrics: [
        { label: 'Reproduction R₀', value: k.reproductionNumberR0.toFixed(2), tone: k.kesslerRunaway ? 'rose' : 'emerald' },
        { label: 'Impact Speed', value: formatSpeed(k.meanCollisionVelocityKmS, unitSystem), tone: 'amber' },
        { label: '20-yr Fragments', value: k.projectedFragmentsYear20.toLocaleString(), tone: k.kesslerRunaway ? 'rose' : 'cyan' },
      ],
      formulaTex: 'R_0 = \\sigma_{\\text{shell}}\\,v_{\\text{rel}}\\,N_{\\text{sat}}\\,\\tau_{\\text{deorbit}} \\ge 1',
      launchHref: '/simulations?module=universe-laws&sub=kessler',
      launchLabel: 'Open Kessler Cascade Simulator',
      chart: {
        title: `Debris Factor R₀ vs Thousand Satellites (${alt} km)`,
        legend: `R₀ = ${k.reproductionNumberR0.toFixed(2)}`,
        points: pts,
        xRange: [1, 35],
        yRange: [0, maxR],
        xTicks: [
          { value: 1, label: '1k' },
          { value: sats / 1000, label: `${(sats / 1000).toFixed(0)}k` },
          { value: 35, label: '35k' },
        ],
        yTicks: [
          { value: 0, label: '0' },
          { value: 1, label: '1.0' },
          { value: maxR, label: `${maxR}` },
        ],
        threshold: { y: 1, label: 'R₀ = 1.0 Runaway Instability', color: '#F43F5E' },
        cursor: { x: sats / 1000, y: k.reproductionNumberR0, label: `R₀=${k.reproductionNumberR0.toFixed(2)}` },
      },
    };
  }

  // 2.9 Space Elevator & Interstellar Starship Drives
  if (/(space elevator|tether|cnt|carbon nanotube)/.test(q)) {
    const se = calculateSpaceElevatorTether({ materialId: 'cnt', safetyFactor: 2.0, payloadTons: 20, climberSpeedMs: 120 });
    return {
      simName: 'GEO Carbon-Nanotube Space Elevator Tether',
      domainBadge: 'MEGASTRUCTURE',
      summaryText: `CNT tether (63 GPa) at 2.0× safety factor yields taper ratio ${se.taperRatio.toFixed(2)}× (${se.feasible ? 'ENGINEERING FEASIBLE' : 'IMPRACTICAL'}), climbing 35,786 km to GEO in ${se.transitHoursToGeo.toFixed(1)} hours.`,
      metrics: [
        { label: 'GEO Taper Ratio', value: `${se.taperRatio.toFixed(2)}×`, tone: se.feasible ? 'emerald' : 'rose' },
        { label: 'Transit Time', value: `${se.transitHoursToGeo.toFixed(1)} hrs`, tone: 'cyan' },
        { label: 'Required Strength', value: `${se.requiredMinTensileGpa.toFixed(1)} GPa`, tone: 'amber' },
      ],
      formulaTex: '\\frac{A(r)}{A_0} = \\exp\\!\\left(\\frac{\\rho\\,\\Delta\\Phi(r)}{\\sigma_{\\text{allow}}}\\right)',
      launchHref: '/future-tech',
      launchLabel: 'Open 3D Space Elevator Simulator',
    };
  }

  if (/(interstellar|alpha centauri|proxima|antimatter drive|laser sail|daedalus)/.test(q)) {
    const drive = q.includes('laser') ? 'laser-sail' : q.includes('fusion') || q.includes('daedalus') ? 'fusion-daedalus' : 'antimatter-pion';
    const is = calculateInterstellarMission({ driveId: drive, targetId: 'alpha-centauri', massRatio: 4.5, laserPowerGw: 80, payloadTons: 50 });
    return {
      simName: `${is.driveName} → ${is.targetName}`,
      domainBadge: 'INTERSTELLAR DRIVE',
      summaryText: `Relativistic Tsiolkovsky cruise at ${(is.cruiseBetaC * 100).toFixed(1)}% c (γ = ${is.lorentzGamma.toFixed(2)}×) reaches ${is.targetName} (${is.distanceLy} ly) in ${is.earthTimeYears.toFixed(1)} Earth years (${is.shipProperTimeYears.toFixed(1)} ship years).`,
      metrics: [
        { label: 'Cruise Speed', value: `${(is.cruiseBetaC * 100).toFixed(1)}% c`, tone: 'cyan' },
        { label: 'Ship Time τ', value: `${is.shipProperTimeYears.toFixed(1)} yr`, tone: 'emerald' },
        { label: 'Time Saved', value: `${is.timeDilationSavedPct.toFixed(1)}%`, tone: 'amber' },
      ],
      formulaTex: '\\frac{v}{c} = \\tanh\\!\\left(\\frac{v_e}{c}\\ln\\frac{m_0}{m_f}\\right)',
      launchHref: '/future-tech',
      launchLabel: 'Open Interstellar Propulsion Lab',
    };
  }

  // 3. 5-Sigma Higgs Discovery / Asimov Statistics
  if (/(sigma|5σ|significance|asimov|higgs.*discover|discovery.*threshold)/.test(q) && (nums.length >= 2 || /sim|calc|run|test/.test(q))) {
    const cleaned = prompt.replace(/\b\d+(?:\.\d+)?\s*(?:σ|sigma)\b/gi, ' ');
    const sigMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(?:sig(?:nal)?\b|events?\s*(?:over|above))/i);
    const bgMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(?:bg|background|noise)\b/i);
    const filteredNums = extractNumbers(cleaned);
    const s = Math.max(1, Math.min(500, sigMatch ? Number(sigMatch[1]) : filteredNums[0] ?? 48));
    const b = Math.max(1, Math.min(2000, bgMatch ? Number(bgMatch[1]) : filteredNums[1] ?? 55));
    const z = calcSigma(s, b);
    const points = Array.from({ length: 24 }, (_, i) => {
      const sig = 5 + (i / 23) * Math.max(100, s * 1.8);
      return { x: sig, y: asimovSignificance(sig, b) };
    });
    return {
      simName: '5-Sigma Asimov Profile Likelihood Simulator',
      domainBadge: 'PARTICLE STATISTICS',
      summaryText: `Computed exact Asimov discovery significance for ${s} signal events over ${b} background events: Z₀ = ${z.toFixed(2)}σ (${z >= 5 ? 'OFFICIAL 5σ DISCOVERY THRESHOLD EXCEEDED!' : z >= 3 ? '3σ Evidence Tier' : 'Sub-threshold Fluctuation'}).`,
      metrics: [
        { label: 'Asimov Z₀', value: `${z.toFixed(2)} σ`, tone: z >= 5 ? 'emerald' : z >= 3 ? 'amber' : 'rose' },
        { label: 'Signal (s)', value: `${s} events`, tone: 'cyan' },
        { label: 'Background (b)', value: `${b} events`, tone: 'cyan' },
        { label: 'Verdict', value: z >= 5 ? 'DISCOVERY (≥5σ)' : z >= 3 ? 'EVIDENCE (≥3σ)' : 'BACKGROUND', tone: z >= 5 ? 'emerald' : 'amber' },
      ],
      formulaTex: 'Z_0 = \\sqrt{2\\left[(s+b)\\ln\\left(1 + \\frac{s}{b}\\right) - s\\right]}',
      launchHref: '/simulations?module=discovery',
      launchLabel: 'Open 5-Sigma Discovery Lab',
      chart: {
        title: `Significance Z₀ vs Signal Events (Bg b = ${b})`,
        legend: `${z.toFixed(2)} σ`,
        points,
        xRange: [5, Math.max(105, s * 1.8)],
        yRange: [0, Math.max(8, Math.ceil(z + 2))],
        xTicks: [
          { value: 5, label: '5' },
          { value: Math.round(s), label: `${Math.round(s)}` },
          { value: Math.round(Math.max(105, s * 1.8)), label: `${Math.round(Math.max(105, s * 1.8))}` },
        ],
        yTicks: [
          { value: 0, label: '0σ' },
          { value: 3, label: '3σ' },
          { value: 5, label: '5σ' },
        ],
        threshold: { y: 5, label: '5σ Discovery Standard', color: '#00FF66' },
        cursor: { x: s, y: z, label: `${z.toFixed(2)}σ` },
      },
    };
  }

  // 4. LHC / FCC Collider Rigidity & Kinematics
  if (/(lhc|fcc|rigidity|dipole|proton.*energy|tev|gev|collider)/.test(q) && (nums.length >= 1 || /sim|run|calc|lhc|fcc/.test(q))) {
    const rawNum = nums[0] ?? (q.includes('fcc') ? 50 : 6.8);
    const beamEnergyGev = q.includes('gev') && !q.includes('tev') ? Math.max(1, rawNum) : Math.min(100000, rawNum * 1000);
    const radiusM = q.includes('fcc') ? 14430 : 2803.95;
    const kin = calculateFromTotalEnergy(beamEnergyGev + PROTON_MASS_GEV, PROTON_MASS_GEV);
    const brho = calculateMagneticRigidity(kin.momentumGevC, 1);
    const bTesla = calculateRequiredDipoleField(kin.momentumGevC, radiusM, 1);
    const pts = Array.from({ length: 24 }, (_, i) => {
      const e = 450 + (i / 23) * Math.max(14000, beamEnergyGev * 1.2);
      return { x: e / 1000, y: calculateRequiredDipoleField(e, radiusM, 1) };
    });
    return {
      simName: q.includes('fcc') ? 'FCC-hh 91 km Ring Dipole & Rigidity Solver' : 'LHC Superconducting Beam & Rigidity Simulator',
      domainBadge: 'ACCELERATOR PHYSICS',
      summaryText: `Simulated ${q.includes('fcc') ? 'FCC-hh' : 'LHC'} protons at ${(beamEnergyGev / 1000).toFixed(2)} TeV per beam (√s = ${(2 * beamEnergyGev / 1000).toFixed(2)} TeV). Speed β = ${kin.beta.toFixed(8)} c, Lorentz γ = ${Math.round(kin.gamma).toLocaleString()}, bending requires ${bTesla.toFixed(2)} T dipoles.`,
      metrics: [
        { label: 'Beam Energy', value: `${(beamEnergyGev / 1000).toFixed(2)} TeV`, tone: 'cyan' },
        { label: 'Magnetic Rigidity Bρ', value: `${Math.round(brho).toLocaleString()} T·m`, tone: 'amber' },
        { label: 'Required Dipole B', value: `${bTesla.toFixed(2)} T`, tone: bTesla > 16 ? 'rose' : bTesla > 8.5 ? 'amber' : 'emerald' },
        { label: 'Lorentz γ', value: `${Math.round(kin.gamma).toLocaleString()}×`, tone: 'cyan' },
      ],
      formulaTex: 'B\\rho = \\frac{p}{0.299792\\,|Z|}, \\qquad E = \\gamma m_p c^2',
      launchHref: q.includes('fcc') ? '/simulations?module=fcc' : '/simulations?module=lhc',
      launchLabel: q.includes('fcc') ? 'Launch FCC 91km Collider' : 'Launch LHC Dynamics Simulator',
      chart: {
        title: `Dipole Field B (T) vs Beam Energy (ρ = ${Math.round(radiusM)} m)`,
        legend: `${bTesla.toFixed(2)} T`,
        points: pts,
        xRange: [0.45, Math.max(14, (beamEnergyGev * 1.2) / 1000)],
        yRange: [0, Math.max(18, Math.ceil(bTesla + 2))],
        xTicks: [
          { value: 0.45, label: '0.45' },
          { value: beamEnergyGev / 1000, label: `${(beamEnergyGev / 1000).toFixed(1)}` },
          { value: Math.max(14, (beamEnergyGev * 1.2) / 1000), label: `${Math.max(14, (beamEnergyGev * 1.2) / 1000).toFixed(0)} TeV` },
        ],
        yTicks: [
          { value: 0, label: '0 T' },
          { value: 8.33, label: '8.3 NbTi' },
          { value: 16, label: '16 Nb₃Sn' },
        ],
        threshold: { y: 8.33, label: 'LHC NbTi 8.33 T Nominal', color: '#00FF66' },
        cursor: { x: beamEnergyGev / 1000, y: bTesla, label: `${bTesla.toFixed(2)} T` },
      },
    };
  }

  // 5. Starship Mechazilla Catch & Booster Re-Landing
  if (/(starship|mechazilla|booster|falcon|re-?land|landing|suicide.?burn)/.test(q)) {
    const vehicle = q.includes('falcon') ? 'falcon-9' : q.includes('glenn') ? 'new-glenn' : 'starship-sh';
    const alt = Math.max(200, Math.min(4000, nums.find((n) => n >= 200 && n <= 4000) ?? 1200));
    const speed = Math.max(40, Math.min(320, nums.find((n) => n >= 50 && n <= 320 && n !== alt) ?? 145));
    const wind = Math.max(0, Math.min(35, nums.find((n) => n >= 1 && n <= 35) ?? 8));
    const res = calculatePropulsiveLandingPhysics(vehicle, alt, speed, 78, wind, 28);
    return {
      simName: `${res.vehicleSpec.vehicle} Propulsive Recovery Simulator`,
      domainBadge: 'AEROSPACE LANDING',
      summaryText: `${res.outcome}: Ignited burn at ${alt} m with entry speed ${formatSpeed(speed / 1000, unitSystem, 3)} and ${wind} m/s crosswind. Touchdown speed ${res.touchdownSpeedMs.toFixed(1)} m/s with ${res.remainingFuelTons.toFixed(1)} t fuel remaining.`,
      metrics: [
        { label: 'Outcome', value: res.outcome, tone: res.catchSuccess ? 'emerald' : 'rose' },
        { label: 'Touchdown Speed', value: `${res.touchdownSpeedMs.toFixed(1)} m/s`, tone: res.touchdownSpeedMs <= 4 ? 'emerald' : 'amber' },
        { label: 'TVC Gimbal Tilt', value: `${res.tvcGimbalDeg.toFixed(1)}°`, tone: 'cyan' },
        { label: 'Min Burn Height', value: `${Math.round(res.requiredIgnitionAltM)} m`, tone: 'amber' },
      ],
      formulaTex: 'h_{\\text{burn}} = \\frac{v^2}{2\\,a_{\\text{net}}}, \\qquad \\theta_{\\text{TVC}} \\propto v_{\\text{wind}}',
      launchHref: '/simulations?module=rocket-aero&sub=landing',
      launchLabel: 'Open Starship Catch & Booster Lab',
    };
  }

  // 6. Gravity Assist / Rockets / DART Asteroid Deflection
  if (/(slingshot|gravity assist|oberth)/.test(q)) {
    const pid = q.includes('saturn') ? 'saturn' : q.includes('venus') ? 'venus' : q.includes('earth') ? 'earth' : 'jupiter';
    const vInf = Math.max(2, Math.min(25, nums[0] ?? 8.2));
    const burn = Math.max(0, Math.min(4, nums[1] ?? 0.8));
    const res = calculateGravityAssistPhysics(pid, 180000, vInf, burn);
    return {
      simName: `${res.planetName} Gravity Assist & Oberth Slingshot`,
      domainBadge: 'ORBITAL MECHANICS',
      summaryText: `Flyby past ${res.planetName} at ${vInf} km/s (with ${burn} km/s periapsis Oberth burn) bends trajectory by ${res.turningAngleDeg.toFixed(1)}° and adds +${formatSpeed(res.heliocentricGainKmS, unitSystem)} heliocentric Δv!`,
      metrics: [
        { label: 'Heliocentric Gain', value: `+${formatSpeed(res.heliocentricGainKmS, unitSystem)}`, tone: 'emerald' },
        { label: 'Turn Angle δ', value: `${res.turningAngleDeg.toFixed(1)}°`, tone: 'cyan' },
        { label: 'Oberth Multiplier', value: `${res.oberthMultiplier.toFixed(2)}×`, tone: 'amber' },
      ],
      formulaTex: '\\sin(\\delta/2) = \\frac{1}{1 + r_p v_\\infty^2/\\mu}',
      launchHref: '/simulations?module=rocket-aero&sub=slingshot',
      launchLabel: 'Launch Gravity Assist Lab',
    };
  }

  if (/(asteroid|dart|deflect|apophis|neo|rocket|payload|starlink|falcon|saturn v|sls)/.test(q)) {
    if (/(asteroid|dart|deflect|apophis)/.test(q)) {
      const diam = Math.max(10, Math.min(1000, nums[0] ?? 160));
      const vel = Math.max(5, Math.min(45, nums[1] ?? 15));
      const dvMmS = Math.max(0.2, Math.min(20, nums[2] ?? 3.2));
      const leadYrs = Math.max(0.5, Math.min(20, nums[3] ?? 6));
      const massKg = (4 / 3) * Math.PI * (diam * 0.5) ** 3 * 2600;
      const energyMt = (0.5 * massKg * (vel * 1000) ** 2) / 4.184e15;
      const shiftKm = (3 * (dvMmS * 1e-3) * (leadYrs * 365.25 * 86400)) / 1000;
      return {
        simName: 'NASA DART Kinetic Planetary Defense Simulator',
        domainBadge: 'PLANETARY DEFENSE',
        summaryText: `A Ø ${diam} m asteroid at ${formatSpeed(vel, unitSystem)} carries ${energyMt.toFixed(1)} MT TNT impact energy. A ${dvMmS} mm/s DART kinetic nudge applied ${leadYrs} years early shifts its crossing position by +${formatDistanceKm(shiftKm, unitSystem)}!`,
        metrics: [
          { label: 'Trajectory Shift Δb', value: `+${formatDistanceKm(shiftKm, unitSystem)}`, tone: shiftKm > 6371 ? 'emerald' : 'amber' },
          { label: 'Kinetic Yield', value: `${energyMt.toFixed(1)} MT TNT`, tone: 'amber' },
          { label: 'Earth Radii Cleared', value: `${(shiftKm / 6371).toFixed(2)} R⊕`, tone: 'cyan' },
        ],
        formulaTex: '\\Delta b \\approx 3\\,\\Delta v\\,t_{\\text{lead}}, \\qquad E = \\tfrac{1}{2}mv^2',
        launchHref: '/nasa',
        launchLabel: 'Open Live NASA Asteroid Defense Theater',
      };
    }

    const eng = q.includes('raptor')
      ? ROCKET_ENGINES.find((e) => e.id.includes('raptor')) ?? ROCKET_ENGINES[0]
      : q.includes('rs-25') || q.includes('sls')
      ? ROCKET_ENGINES.find((e) => e.id.includes('rs-25')) ?? ROCKET_ENGINES[0]
      : ROCKET_ENGINES[0];
    const orbit = q.includes('mars') ? ORBIT_TARGETS[3] : q.includes('lunar') || q.includes('moon') ? ORBIT_TARGETS[2] : ORBIT_TARGETS[0];
    const payload = Math.max(1, Math.min(120, nums[0] ?? 16.5));
    const mis = calculateRocketMissionPayload(eng, 9, 505, payload, orbit);
    return {
      simName: `2-Stage Rocket Mission (${eng.name} → ${orbit.label})`,
      domainBadge: 'ROCKET STAGING',
      summaryText: `Configured 9× ${eng.name} lifting ${payload} t toward ${orbit.label}: Liftoff TWR = ${mis.liftoffTwr.toFixed(2)}×, total 2-stage Δv = ${formatSpeed(mis.twoStageDeltaVKmS, unitSystem)} (required ${orbit.requiredDeltaVKmS} km/s).`,
      metrics: [
        { label: 'Liftoff TWR', value: `${mis.liftoffTwr.toFixed(2)}×`, tone: mis.liftoffTwr >= 1.15 ? 'emerald' : 'rose' },
        { label: '2-Stage Δv', value: formatSpeed(mis.twoStageDeltaVKmS, unitSystem), tone: mis.payloadDelivered ? 'emerald' : 'amber' },
        { label: 'Mission Status', value: mis.payloadDelivered ? 'ORBIT DELIVERED' : 'Δv SHORTFALL', tone: mis.payloadDelivered ? 'emerald' : 'rose' },
      ],
      formulaTex: '\\Delta v = I_{\\text{sp}}\\,g_0\\ln(m_{\\text{wet}}/m_{\\text{dry}})',
      launchHref: '/simulations?module=rocket-aero',
      launchLabel: 'Launch Rocket & Payload Centre',
    };
  }

  // 7. Planetary Survival + ISRU (H2O/O2/H2)
  if (/(\bsuit\b|without a suit|bare exposure|how long.*(live|alive|survive)|surviv|spacesuit|xemu|mars.*oxygen|isru|moxie|sabatier|titan|europa|venus.*suit|armstrong limit)/.test(q)) {
    const envKeys = Object.keys(PLANET_ENVIRONMENTS) as PlanetEnvId[];
    const env = envKeys.find((k) => q.includes(k)) ?? 'mars';
    const surv = calculatePlanetarySurvival({
      environment: env,
      suit: 'nasa-eva',
      tempOffsetC: 0,
      pressureScale: 1,
      metabolicWatts: 180,
      o2ReserveHoursNominal: 8.5,
      solarStormMultiplier: 1,
    });
    const isru = calculatePlanetaryISRU({
      site: env === 'moon' ? 'moon-ilmenite' : env === 'venus-clouds' ? 'venus-clouds' : 'mars-sabatier',
      reactorPowerKw: 40,
      feedstockKgPerHr: 12,
      efficiencyPct: 78,
      waterReserveFraction: 0.35,
      crewSize: 6,
    });
    const metabPoints = Array.from({ length: 18 }, (_, i) => {
      const watts = 100 + (i / 17) * 400;
      const run = calculatePlanetarySurvival({
        environment: env,
        suit: 'nasa-eva',
        tempOffsetC: 0,
        pressureScale: 1,
        metabolicWatts: watts,
        o2ReserveHoursNominal: 8.5,
        solarStormMultiplier: 1,
      });
      return { x: watts, y: Math.min(24, run.suitedHours) };
    });
    const maxHoursY = Math.max(12, Math.ceil(Math.max(...metabPoints.map((p) => p.y))));
    return {
      simName: `${surv.environment.name} Survival & Off-World ISRU Lab`,
      domainBadge: 'ASTROBIOLOGY & ISRU',
      summaryText: `Without a suit on ${surv.environment.name}: ${surv.unprotectedFormatted} (${surv.unprotectedReason}). With NASA xEMU EVA suit: ${surv.suitedFormatted}. 40 kW ISRU reactor brews ${isru.oxygenKgPerDay.toFixed(1)} kg/d O₂ + ${isru.waterLitersPerDay.toFixed(1)} L/d potable H₂O + ${isru.hydrogenKgPerDay.toFixed(1)} kg/d H₂.`,
      metrics: [
        { label: 'Bare Exposure', value: surv.unprotectedFormatted, tone: 'rose' },
        { label: 'NASA xEMU Suit', value: surv.suitedFormatted, tone: 'emerald' },
        { label: 'ISRU Output', value: `${isru.oxygenKgPerDay.toFixed(1)} kg O₂/d · ${isru.waterLitersPerDay.toFixed(1)} L H₂O/d`, tone: 'cyan' },
      ],
      formulaTex: '2\\text{H}_2\\text{O} \\xrightarrow{\\text{e}^-} 2\\text{H}_2 + \\text{O}_2, \\qquad \\text{CO}_2 + 4\\text{H}_2 \\to \\text{CH}_4 + 2\\text{H}_2\\text{O}',
      launchHref: '/simulations?module=planetary-survival',
      launchLabel: 'Launch Survival & ISRU Reactor Lab',
      chart: {
        title: `xEMU EVA Suit Endurance vs Metabolic Work (${surv.environment.shortName})`,
        legend: `${surv.suitedFormatted}`,
        points: metabPoints,
        xRange: [100, 500],
        yRange: [0, maxHoursY],
        xTicks: [
          { value: 100, label: '100 W' },
          { value: 180, label: '180 W' },
          { value: 500, label: '500 W' },
        ],
        yTicks: [
          { value: 0, label: '0 hr' },
          { value: 8.5, label: '8.5 hr' },
          { value: maxHoursY, label: `${maxHoursY} hr` },
        ],
        cursor: { x: 180, y: Math.min(maxHoursY, surv.suitedHours), label: surv.suitedFormatted },
      },
    };
  }

  // 8. Solar System Planet & Hohmann Transfer
  if (/(solar system|orrery|hohmann|mercury|venus|jupiter|saturn|uranus|neptune|pluto|mars.*orbit)/.test(q)) {
    const body =
      SOLAR_SYSTEM_BODIES.find((b) => q.includes(b.id) || q.includes(b.name.toLowerCase().split(' ')[0])) ??
      SOLAR_SYSTEM_BODIES.find((b) => b.id === 'mars')!;
    const st = calculateSolarSystemBodyState(body.id as SolarBodyId, 0);
    return {
      simName: `NASA JPL Solar System Ephemeris: ${st.body.name}`,
      domainBadge: 'ASTROPHYSICS ORRERY',
      summaryText: `${st.body.name} orbits at ${st.distanceAu.toFixed(3)} AU traveling ${formatSpeed(st.instantSpeedKmS, unitSystem)} (mean temp ${formatTempFromC(st.body.meanTempC, unitSystem)}). A minimum-energy Hohmann transfer from Earth takes ${Math.round(st.hohmannTransferDays)} days (Δv ≈ ${formatSpeed(st.hohmannDeltaVFromEarthKmS, unitSystem)}).`,
      metrics: [
        { label: 'Orbital Speed', value: formatSpeed(st.instantSpeedKmS, unitSystem), tone: 'cyan' },
        { label: 'Sun Light Delay', value: `${st.sunLightMinutes.toFixed(1)} min`, tone: 'amber' },
        { label: 'Hohmann Transit', value: `${Math.round(st.hohmannTransferDays)} days`, tone: 'emerald' },
        { label: 'Mean Temp', value: formatTempFromC(st.body.meanTempC, unitSystem), tone: 'cyan' },
      ],
      formulaTex: 'v^2 = GM_\\odot\\!\\left(\\frac{2}{r} - \\frac{1}{a}\\right)',
      launchHref: '/simulations?module=solar-system',
      launchLabel: 'Open 60 FPS Solar System Orrery',
    };
  }

  // 9. Black Holes & Time Dilation
  if (/(black hole|schwarzschild|event horizon|time dilation|hawking)/.test(q)) {
    const mass = Math.max(0.1, Math.min(1e10, nums[0] ?? 10));
    const rRatio = Math.max(1.01, Math.min(50, nums[1] ?? 2));
    const bh = calculateBlackHolePhysics(mass, rRatio);
    return {
      simName: `Schwarzschild Black Hole Horizon (${mass} M☉)`,
      domainBadge: 'GENERAL RELATIVITY',
      summaryText: `A ${mass} M☉ black hole has Schwarzschild radius r_s = ${formatDistanceKm(bh.schwarzschildRadiusKm, unitSystem)}. Hovering at ${rRatio} r_s slows local clocks to ${(bh.timeDilationFactor * 100).toFixed(1)}% of distant Earth time.`,
      metrics: [
        { label: 'Event Horizon r_s', value: formatDistanceKm(bh.schwarzschildRadiusKm, unitSystem), tone: 'cyan' },
        { label: 'Clock Tick dτ/dt', value: `${bh.timeDilationFactor.toFixed(4)}×`, tone: 'amber' },
        { label: 'Hawking Temp', value: `${bh.hawkingTempK.toExponential(2)} K`, tone: 'emerald' },
      ],
      formulaTex: 'r_s = \\frac{2GM}{c^2}, \\qquad d\\tau = dt\\sqrt{1 - \\frac{r_s}{r}}',
      launchHref: '/simulations?module=universe-laws&sub=black-hole',
      launchLabel: 'Launch Black Hole Relativity Twin',
    };
  }

  // 10. Future Space Habitats (O'Neill Cylinder & Dyson Swarm)
  if (/(o'neill|oneill|cylinder|space habitat|centrifuge|dyson|kardashev|future tech)/.test(q)) {
    if (q.includes('dyson') || q.includes('kardashev')) {
      const cov = Math.max(0.01, Math.min(100, nums[0] ?? 5));
      const d = calculateDysonSwarm({
        coveragePct: cov,
        orbitAu: 0.7,
        mirrorArealGM2: 12,
        wasteHeatEffPct: 35,
      });
      return {
        simName: `Dyson Swarm Collector (${cov}% Solar Capture)`,
        domainBadge: 'KARDASHEV MEGASTRUCTURE',
        summaryText: `Capturing ${cov}% of sunlight at 0.7 AU yields ${(d.collectedPowerW / 1e24).toFixed(2)}×10²⁴ W (Kardashev Type ${d.kardashevIndex.toFixed(2)}) using ${(d.mercuryMassFraction * 100).toFixed(3)}% of Mercury's mass.`,
        metrics: [
          { label: 'Harvested Power', value: `${d.collectedPowerW.toExponential(2)} W`, tone: 'amber' },
          { label: 'Kardashev Scale', value: `Type ${d.kardashevIndex.toFixed(2)}`, tone: 'cyan' },
          { label: 'Mirror Eq Temp', value: `${Math.round(d.equilibriumTempK)} K`, tone: 'emerald' },
        ],
        formulaTex: 'P = f\\,L_\\odot\\,\\eta, \\qquad K = \\frac{\\log_{10} P - 6}{10}',
        launchHref: '/future-tech',
        launchLabel: 'Open Future Space Habitats Lab',
      };
    }
    const radiusM = Math.max(50, Math.min(16000, nums[0] ?? 4000));
    const rpm = Math.max(0.1, Math.min(8, nums[1] ?? 0.47));
    const hab = calculateRotatingHabitat({
      radiusM,
      lengthM: radiusM * 5,
      rpm,
      materialId: 'steel',
      hullThicknessM: 0.35,
      shieldArealKgM2: 4500,
      landFraction: 0.5,
    });
    return {
      simName: `O'Neill Rotating Space Habitat (R = ${radiusM} m)`,
      domainBadge: 'FUTURE SPACE HABITAT',
      summaryText: `Spinning a ${radiusM} m radius cylinder at ${rpm.toFixed(2)} RPM generates ${hab.centripetalG.toFixed(2)} g₀ artificial gravity at ${Math.round(hab.rimSpeedMs)} m/s rim speed (Safety Factor ${hab.safetyFactor.toFixed(2)}×).`,
      metrics: [
        { label: 'Artificial Gravity', value: `${hab.centripetalG.toFixed(2)} g₀`, tone: hab.centripetalG >= 0.8 && hab.centripetalG <= 1.2 ? 'emerald' : 'amber' },
        { label: 'Structural Safety', value: `${hab.safetyFactor.toFixed(2)}× SF`, tone: hab.structurallySafe ? 'emerald' : 'rose' },
        { label: 'Vestibular Comfort', value: hab.vestibularComfort, tone: 'cyan' },
      ],
      formulaTex: 'g_{\\text{eff}} = \\frac{\\omega^2 r}{g_0}, \\qquad \\sigma_{\\theta} \\approx \\rho v_{\\text{rim}}^2',
      launchHref: '/future-tech',
      launchLabel: 'Open 3D O’Neill Habitat Lab',
    };
  }

  // 11. Chemistry Acid-Base Titration OR Arrhenius Kinetics
  if (/(arrhenius|activation energy|cataly|kinetics)/.test(q)) {
    const tempK = Math.max(250, Math.min(1200, nums[0] ?? 520));
    const catPct = Math.max(0, Math.min(70, nums[1] ?? 35));
    const kin = calculateReactionKinetics({
      preset: 'haber-nh3',
      temperatureK: tempK,
      activationEnergyKjMol: 75,
      catalystReductionPct: catPct,
      reactantMolarity: 1.5,
    });
    const curvePts = kin.energyCurve.map((p) => ({ x: p.rxnCoord * 100, y: p.catalyzedKj }));
    return {
      simName: `Arrhenius Kinetics & Catalysis (${tempK} K, −${catPct}% Eₐ)`,
      domainBadge: 'CHEMICAL KINETICS',
      summaryText: `At ${tempK} K with ${catPct}% catalytic activation drop (E_a,eff = ${kin.effectiveEaKjMol.toFixed(1)} kJ/mol), rate accelerates ${kin.catalyticSpeedupFactor.toFixed(1)}× (${kin.regimeLabel}).`,
      metrics: [
        { label: 'Effective Eₐ', value: `${kin.effectiveEaKjMol.toFixed(1)} kJ/mol`, tone: 'cyan' },
        { label: 'Catalyst Speedup', value: `${kin.catalyticSpeedupFactor.toFixed(1)}×`, tone: 'emerald' },
        { label: 'Regime', value: kin.regimeLabel, tone: 'amber' },
      ],
      formulaTex: 'k = A\\exp\\!\\left(-\\frac{E_a}{RT}\\right)',
      launchHref: '/simulations?module=chemistry-lab&sub=kinetics-arrhenius',
      launchLabel: 'Open Chemical Kinetics Lab',
      chart: {
        title: `Catalyzed Reaction Coordinate Energy (kJ/mol)`,
        legend: `${kin.effectiveEaKjMol.toFixed(1)} kJ/mol`,
        points: curvePts,
        xRange: [0, 100],
        yRange: [0, 130],
        xTicks: [
          { value: 0, label: 'Reactants' },
          { value: 50, label: 'TS Peak' },
          { value: 100, label: 'Products' },
        ],
        yTicks: [
          { value: 0, label: '0' },
          { value: 65, label: '65' },
          { value: 130, label: '130 kJ' },
        ],
      },
    };
  }

  if (/(titrat|ph\b|acetic|acid|chemistry|vsepr|mol\b|molar)/.test(q)) {
    const analyte = q.includes('hcl') || q.includes('strong') ? 'hcl' : 'acetic';
    const vb = Math.max(0, Math.min(60, nums[0] ?? 15));
    const res = calculateAcidBaseTitration({
      analyte: analyte as keyof typeof ACID_ANALYTES,
      acidVolumeMl: 25,
      acidMolarity: 0.1,
      baseAddedMl: vb,
      baseMolarity: 0.1,
      indicator: 'phenolphthalein',
    });
    return {
      simName: `9-in-1 Chemistry Titration (${analyte === 'hcl' ? 'Strong HCl' : 'Acetic CH₃COOH'})`,
      domainBadge: 'CHEMISTRY SUITE',
      summaryText: `25 mL 0.10 M ${analyte.toUpperCase()} + ${vb.toFixed(1)} mL 0.10 M NaOH yields pH = ${res.ph.toFixed(2)} (${res.regime.replace(/_/g, ' ')}; indicator: ${res.indicatorColorLabel}).`,
      metrics: [
        { label: 'Live Solution pH', value: res.ph.toFixed(2), tone: 'cyan' },
        { label: 'Equivalence Vol', value: `${res.equivalenceMl.toFixed(1)} mL`, tone: 'emerald' },
        { label: 'Indicator State', value: res.indicatorColorLabel, tone: 'amber' },
      ],
      formulaTex: '\\text{pH} = \\text{p}K_a + \\log_{10}\\!\\left(\\frac{[\\text{A}^-]}{[\\text{HA}]}\\right)',
      launchHref: '/simulations?module=chemistry-lab',
      launchLabel: 'Launch 9-in-1 Chemistry Suite',
    };
  }

  // 12. DC Flash Infinite Mass Punch / MCU Speedforce
  if (/(flash|infinite mass punch|imp|speedforce|0\.99|superman|batman|vibranium|stark|arc reactor)/.test(q)) {
    const betaPct = Math.max(5, Math.min(99.99, nums[0] ? (nums[0] < 1 ? nums[0] * 100 : nums[0]) : 99.9));
    const flash = calculateFlashSpeedForce(betaPct, 0.7);
    return {
      simName: `Relativistic Punch / DC Speed Force (β = ${(flash.beta * 100).toFixed(2)}% c)`,
      domainBadge: 'HERO RELATIVITY',
      summaryText: `At ${(flash.beta * 100).toFixed(2)}% light speed, Lorentz factor γ = ${flash.gamma.toFixed(1)}× boosts fist kinetic energy to ${flash.relativisticEnergyPj.toFixed(2)} PJ and slows Flash's clock to ${(flash.timeDilationFrac * 100).toFixed(2)}% of bystanders!`,
      metrics: [
        { label: 'Lorentz Factor γ', value: `${flash.gamma.toFixed(1)}×`, tone: 'cyan' },
        { label: 'Kinetic Impact Energy', value: `${flash.relativisticEnergyPj.toFixed(2)} PJ`, tone: 'amber' },
        { label: 'Regime', value: flash.regime, tone: 'emerald' },
      ],
      formulaTex: 'E_k = (\\gamma - 1)m c^2, \\qquad \\gamma = (1 - \\beta^2)^{-1/2}',
      launchHref: '/simulations?module=dc-universe&sub=flash-imp',
      launchLabel: 'Launch DC & Marvel Physics Hub',
    };
  }

  // 13. Platform-Wide End-to-End Navigation & Career / Feature Routing
  const routeGuides: Array<{
    test: RegExp;
    simName: string;
    domainBadge: string;
    summaryText: string;
    launchHref: string;
    launchLabel: string;
    routeMetric: string;
  }> = [
    {
      test: /(unsolved|mystery|dark cosmos|baryogenesis|yang.?mills|navier|riemann|quantum gravity|info paradox)/,
      simName: '12 Unsolved Science Mysteries & Breakthroughs Hub',
      domainBadge: 'FRONTIER NAVIGATOR',
      summaryText: 'Explore interactive telemetry models for 12 unsolved problems in physics and math: Quantum Gravity, Dark Cosmos, Baryogenesis, Black Hole Info Paradox, Yang–Mills, Navier–Stokes, and Riemann Zeta zeros.',
      launchHref: '/frontiers',
      launchLabel: 'Open Unsolved Frontiers Hub',
      routeMetric: '/frontiers',
    },
    {
      test: /(recruiter|portfolio|studentship|internship|resume|hire|career|dossier|interview|bl4s)/,
      simName: 'CERN Recruiter Dossier, Live Benchmarks & BL4S Track',
      domainBadge: 'CAREER & BENCHMARKS',
      summaryText: 'Inspect live-executed physics verification benchmarks (BE-ABP, EP-DT, IT-SFT, Aerospace), export verified proof tables, and track BL4S & Summer Student milestones.',
      launchHref: '/portfolio',
      launchLabel: 'Open Recruiter Benchmark Dossier',
      routeMetric: '/portfolio',
    },
    {
      test: /(detector|atlas\b|cms\b|alice\b|lhcb\b|calorimeter|tracker|pbwo4|nb3sn)/,
      simName: '3D Detector Twins & Layered Spectrometer Designer',
      domainBadge: 'DETECTOR TWIN',
      summaryText: 'Inspect interactive 3D twins of ATLAS, CMS, ALICE, and LHCb, test PbWO₄ crystals and LAr calorimeters, or design custom silicon-calorimeter muon layers.',
      launchHref: '/detectors',
      launchLabel: 'Open 3D Detector Twins',
      routeMetric: '/detectors',
    },
    {
      test: /(nasa|artemis|jwst|perseverance|voyager|dsn|iss\b|roman|clipper|spacex)/,
      simName: 'NASA Exploration Centre & Real-Time Feeds',
      domainBadge: 'NASA COMMAND',
      summaryText: 'Track live DSCOVR EPIC Earth telemetry, NeoWs close-approach asteroids, DONKI solar CME flares, NASA Exoplanets, and Artemis II / Roman Space Telescope mission suites.',
      launchHref: '/nasa',
      launchLabel: 'Open Live NASA Centre',
      routeMetric: '/nasa',
    },
    {
      test: /(marvel|avengers|iron man|thor|pym|wakanda|batman|superman|dc\b|lantern|manhattan)/,
      simName: 'Marvel & DC Physics Laboratories (15+ Simulations)',
      domainBadge: 'HERO PHYSICS LAB',
      summaryText: 'Analyze Stark Arc Reactor plasmas, Mjolnir/Stormbreaker electromagnetic thrust, Pym particle mass scaling, Flash Speed Force γ, and Dr. Manhattan quantum decoherence.',
      launchHref: '/simulations?module=mcu-avengers',
      launchLabel: 'Open Avengers & DC Physics Hubs',
      routeMetric: '/simulations?module=mcu-avengers',
    },
    {
      test: /(challenge|exam|quiz|bet\b|test my|game)/,
      simName: '12 Physics Challenges & 150s CERN Verification Exam',
      domainBadge: 'CHALLENGES ARENA',
      summaryText: 'Test law-violation boundary limits (speed of light, 16 T quench, 5σ threshold) and earn credits across timed CERN/NASA verification challenges.',
      launchHref: '/challenges',
      launchLabel: 'Open Challenges Arena',
      routeMetric: '/challenges',
    },
    {
      test: /(element|periodic|create.*element|z=119|z=120|superheavy|glossary|formula|learn|certificate)/,
      simName: 'Learn Hub: 118 Elements, Formulas, Glossary & Certificates',
      domainBadge: 'LEARNING HUB',
      summaryText: 'Browse 118 elements, synthesize hypothetical Z=119–120 island-of-stability nuclei, search 47 verified terms, or export HiDPI PNG/SVG mastery certificates.',
      launchHref: '/learn',
      launchLabel: 'Open PARTON Learn Hub',
      routeMetric: '/learn',
    },
  ];

  const matchedGuide = routeGuides.find((g) => g.test.test(q));
  if (matchedGuide) {
    return {
      simName: matchedGuide.simName,
      domainBadge: matchedGuide.domainBadge,
      summaryText: matchedGuide.summaryText,
      metrics: [
        { label: 'Target Route', value: matchedGuide.routeMetric, tone: 'cyan' },
        { label: 'Access', value: '1-Click Ready', tone: 'emerald' },
      ],
      launchHref: matchedGuide.launchHref,
      launchLabel: matchedGuide.launchLabel,
    };
  }

  return null;
}
