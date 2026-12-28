/**
 * PARTON High-Craft Dark-Mode CERN Telemetry & Scientific Oscilloscope Renderers (#7–#12)
 */
import {
  drawAdditiveGlowDot,
  drawAxisChartFrame,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  drawShadedSphere,
  drawVectorArrow,
} from '@/lib/cernVisuals';
import type {
  AbiogenesisResult,
  HierarchyVacuumResult,
  NavierStokesResult,
  QuantumMeasurementResult,
  RiemannPrimesResult,
  StrongCpAxionResult,
} from './frontiersTypes';

export interface ExtendedFrontiersRenderState {
  t: number;
  thetaQcdLog10: number;
  pqScaleLog10Gev: number;
  axionFieldT: number;
  axionRes: StrongCpAxionResult;
  envCouplingLog10: number;
  slitSeparationNm: number;
  massLog10Amu: number;
  objectiveCollapseEnabled: boolean;
  measRes: QuantumMeasurementResult;
  topMassGev: number;
  higgsMassGev: number;
  susyScaleTev: number;
  vacRes: HierarchyVacuumResult;
  riemannMaxX: number;
  riemannZeros: number;
  riemannOffLine: number;
  riemannRes: RiemannPrimesResult;
  reynoldsLog10: number;
  vortexStretch: number;
  viscosityRegularized: boolean;
  nsRes: NavierStokesResult;
  genomeLen: number;
  copyFidelityPct: number;
  catalystBoost: number;
  abioRes: AbiogenesisResult;
}

const FONT_MONO = '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
const FONT_HDR = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';

const ZETA_GAMMAS_VIS = [
  14.13, 21.02, 25.01, 30.42, 32.94,
  37.59, 40.92, 43.33, 48.01, 49.77,
  52.97, 56.45, 59.35, 60.83, 65.11,
  67.08, 69.55, 72.07, 75.70, 77.14,
];

function hash(i: number, seed = 1): number {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawPanel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, title: string, accent = '#00E5FF') {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 9, 20, 0.86)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = 'rgba(0, 229, 255, 0.06)';
  ctx.fillRect(x, y, w, 22);
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, 3, 22);
  ctx.font = FONT_HDR;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x + 10, y + 11.5);
  ctx.restore();
}

function drawFooter(ctx: CanvasRenderingContext2D, w: number, h: number, txt: string, col: string) {
  ctx.save();
  const y = h - 34;
  ctx.fillStyle = 'rgba(2, 6, 14, 0.94)';
  ctx.fillRect(14, y, w - 28, 24);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(14, y, w - 28, 24);
  ctx.fillStyle = col;
  ctx.fillRect(21, y + 9, 6, 6);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_MONO;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, 34, y + 12.5);
  ctx.restore();
}

function drawLegendItem(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, label: string, dashed = false) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  if (dashed) ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 14, y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 9px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 18, y + 0.5);
  ctx.restore();
}

// =========================================================================
// 7. STRONG CP PROBLEM & AXION HALOSCOPE
// =========================================================================
export function drawStrongCpAxion(ctx: CanvasRenderingContext2D, w: number, h: number, s: ExtendedFrontiersRenderState) {
  const ok = s.axionRes.edmWithinLimit;
  const col = ok ? '#00FF66' : '#FF0055';
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: ok ? '#071B1E' : '#1B0A16', bgOuter: '#03060D', gridStep: 26, showScanlines: true });

  const splitX = Math.round(w * 0.44);
  const topY = 14, botH = h - 56;

  // LEFT PANEL: Neutron Valence Quark Charge Shell + Electric Dipole Vector
  drawPanel(ctx, 14, topY, splitX - 20, botH, 'NEUTRON EDM & PECCEI-QUINN θ ANGLE', col);
  const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
  const cx = lx + lw * 0.5, cy = ly + lh * 0.43;

  // Neutron volume halo
  drawAdditiveGlowDot(ctx, cx, cy, 74, ok ? '0, 255, 102' : '255, 0, 85', 0.25);
  ctx.strokeStyle = col;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.stroke();

  // Valence quarks: 1 up (+2/3 cyan) + 2 down (-1/3 magenta) displaced by θ_QCD
  const sep = ok ? 4 : Math.min(24, 6 + (s.thetaQcdLog10 + 10) * 1.8);
  const uPos = { x: cx + Math.sin(s.t * 1.8) * 6, y: cy - 12 - sep * 0.45 };
  const d1 = { x: cx - 18 - sep * 0.3, y: cy + 16 + sep * 0.25 };
  const d2 = { x: cx + 18 + sep * 0.3, y: cy + 16 + sep * 0.25 };

  // Gluon exchange springs
  ctx.strokeStyle = 'rgba(255, 230, 0, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(uPos.x, uPos.y);
  ctx.lineTo(d1.x, d1.y);
  ctx.lineTo(d2.x, d2.y);
  ctx.closePath();
  ctx.stroke();

  drawShadedSphere(ctx, uPos.x, uPos.y, 11, '#00E5FF', '#CFFAFE', '#00E5FF');
  drawShadedSphere(ctx, d1.x, d1.y, 10, '#FF0055', '#FECDD3', '#FF0055');
  drawShadedSphere(ctx, d2.x, d2.y, 10, '#FF0055', '#FECDD3', '#FF0055');
  ctx.fillStyle = '#020617';
  ctx.font = '700 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('u', uPos.x, uPos.y + 3);
  ctx.fillText('d', d1.x, d1.y + 3);
  ctx.fillText('d', d2.x, d2.y + 3);

  if (!ok) {
    drawVectorArrow(ctx, cx, cy + 28, cx, cy - 42, '#FFE600', 2.4, 7);
    drawCanvasTag(ctx, cx + 14, cy - 30, 'd_n ≠ 0', '#FFE600', 'left');
  }

  // Mini Peccei-Quinn cosine potential inset at bottom of Left Panel
  const pqX = lx + 18, pqY = ly + lh - 56, pqW = lw - 36, pqH = 38;
  const pqPts = Array.from({ length: 36 }, (_, i) => {
    const u = i / 35;
    const theta = (u - 0.5) * Math.PI * 2;
    return { x: pqX + u * pqW, y: pqY + pqH * 0.5 - Math.cos(theta) * (pqH * 0.4) };
  });
  drawPhosphorCurve(ctx, pqPts, '#C084FC', 1.6, 0.9);
  const ballU = 0.5 + (Math.max(-12, Math.min(0, s.thetaQcdLog10)) + 12) / 28;
  const ballTh = (ballU - 0.5) * Math.PI * 2;
  drawShadedSphere(ctx, pqX + ballU * pqW, pqY + pqH * 0.5 - Math.cos(ballTh) * (pqH * 0.4), 4.5, '#FFE600');
  drawCanvasTag(ctx, cx, ly + 14, ok ? 'θ_QCD ≈ 0 (CP SYMMETRIC)' : 'OUTSIDE nEDM LIMIT!', col, 'center', col);
  drawCanvasTag(ctx, cx, pqY + pqH + 6, 'PQ AXION RELAXATION V(θ)', '#C084FC', 'center');

  // RIGHT PANEL: Cryogenic Haloscope RF Cavity (Primakoff a + B -> γ)
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, `ADMX / IAXO HALOSCOPE CAVITY · B = ${s.axionFieldT.toFixed(1)} T`, '#00E5FF');
  const cxR = rpX + 26, cyR = topY + 46, cwR = rpW - 52, chR = botH - 116;

  // Copper/Superconducting Cavity Cylinder Walls
  ctx.fillStyle = 'rgba(8, 20, 38, 0.85)';
  ctx.fillRect(cxR, cyR, cwR, chR);
  ctx.strokeStyle = '#00E5FF';
  ctx.lineWidth = 2;
  ctx.strokeRect(cxR, cyR, cwR, chR);

  // Uniform B-Field Vertical Flux Arrows
  const nArrows = 7;
  for (let i = 0; i < nArrows; i++) {
    const ax = cxR + ((i + 0.5) / nArrows) * cwR;
    drawVectorArrow(ctx, ax, cyR + 10, ax, cyR + chR - 10, 'rgba(0, 229, 255, 0.3)', 1.2, 5);
  }

  // Incoming dark-matter axion waves converting into bright microwave photons at cavity resonance
  const nWaves = Math.min(8, Math.max(3, Math.round(s.axionRes.scanSensitivityBoost * 2)));
  for (let i = 0; i < nWaves; i++) {
    const yBase = cyR + 24 + (i / Math.max(1, nWaves - 1)) * (chR - 48);
    const ptsIn = Array.from({ length: 18 }, (_, k) => {
      const u = k / 17;
      return { x: cxR + u * cwR * 0.45, y: yBase + Math.sin(u * 14 - s.t * 6 + i) * 5 };
    });
    const ptsOut = Array.from({ length: 18 }, (_, k) => {
      const u = k / 17;
      return { x: cxR + cwR * 0.45 + u * cwR * 0.55, y: yBase + Math.sin(u * 26 - s.t * 14 + i) * 7 };
    });
    drawPhosphorCurve(ctx, ptsIn, '#A855F7', 1.4, 0.72);
    drawPhosphorCurve(ctx, ptsOut, '#FFE600', 1.8, 0.92);
    drawAdditiveGlowDot(ctx, cxR + cwR * 0.45, yBase, 10, '255, 230, 0', 0.75);
  }

  // Readout KPI strip below cavity
  const mY = cyR + chR + 28;
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 10px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`m_a = ${s.axionRes.axionMassUev.toFixed(2)} μeV   ·   ν_RF = ${s.axionRes.haloscopeFreqGhz.toFixed(2)} GHz   ·   GAIN = ${s.axionRes.scanSensitivityBoost.toFixed(1)}×`, rpX + 18, mY);
  drawCanvasTag(ctx, cxR + 8, cyR + 12, 'AXION (DM)', '#C084FC', 'left');
  drawCanvasTag(ctx, cxR + cwR - 8, cyR + 12, 'γ MICROWAVE', '#FFE600', 'right');

  drawFooter(ctx, w, h, `|d_n| = ${s.axionRes.neutronEdmECm.toExponential(2)} e·cm (Exp < 1.8×10⁻²⁶)  ·  ${s.axionRes.status}`, col);
}

// =========================================================================
// 8. QUANTUM MEASUREMENT PROBLEM & OBJECTIVE COLLAPSE
// =========================================================================
export function drawQuantumMeasurement(ctx: CanvasRenderingContext2D, w: number, h: number, s: ExtendedFrontiersRenderState) {
  const vis = s.measRes.fringeVisibility;
  const col = vis > 0.55 ? '#00E5FF' : s.measRes.regime === 'GRW OBJECTIVE COLLAPSE' ? '#FFE600' : '#FF0055';
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: '#081426', bgOuter: '#03060D', gridStep: 26, showScanlines: true });

  const splitX = Math.round(w * 0.5);
  const topY = 14, botH = h - 56;

  // LEFT PANEL: Double-Slit Matter-Wave Interferometer + Spontaneous Collapse Hits
  drawPanel(ctx, 14, topY, splitX - 20, botH, 'MATTER-WAVE DOUBLE-SLIT INTERFEROMETER', col);
  const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
  const cy = ly + lh * 0.5;
  const srcX = lx + 26, slitX = lx + lw * 0.34, scrX = lx + lw - 22;
  const sepPx = Math.min(68, Math.max(18, s.slitSeparationNm * 0.14));

  // Source emitter + incident plane waves
  drawAdditiveGlowDot(ctx, srcX, cy, 14, '0, 229, 255', 0.9);
  for (let wIdx = 0; wIdx < 4; wIdx++) {
    const r = 12 + ((s.t * 46 + wIdx * 24) % (slitX - srcX - 4));
    ctx.strokeStyle = `rgba(0, 229, 255, ${Math.max(0.1, 1 - r / (slitX - srcX))})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(srcX, cy, r, -0.65, 0.65);
    ctx.stroke();
  }

  // Barrier wall
  ctx.fillStyle = '#334155';
  ctx.fillRect(slitX - 4, ly + 8, 8, cy - sepPx - 8 - (ly + 8));
  ctx.fillRect(slitX - 4, cy - sepPx + 8, 8, sepPx * 2 - 16);
  ctx.fillRect(slitX - 4, cy + sepPx + 8, 8, ly + lh - 8 - (cy + sepPx + 8));

  // Diffracting Huygens arcs (brightness proportional to fringeVisibility!)
  for (let k = 0; k < 6; k++) {
    const r = 10 + ((s.t * 50 + k * 28) % (scrX - slitX - 6));
    const a = (0.14 + vis * 0.58) * Math.max(0.12, 1 - r / (scrX - slitX));
    ctx.strokeStyle = `rgba(0, 229, 255, ${a})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(slitX + 4, cy - sepPx, r, -0.7, 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(slitX + 4, cy + sepPx, r, -0.7, 0.7);
    ctx.stroke();
  }

  // Environment / GRW spontaneous localization flash events
  const hits = Math.round((1 - vis) * 14);
  for (let i = 0; i < hits; i++) {
    const hx = slitX + 16 + hash(i, Math.floor(s.t * 3) + 2) * (scrX - slitX - 28);
    const hy = cy + (hash(i, Math.floor(s.t * 3) + 11) - 0.5) * (lh - 64);
    drawAdditiveGlowDot(ctx, hx, hy, 9, s.objectiveCollapseEnabled ? '255, 230, 0' : '255, 0, 85', 0.85);
  }

  // Live phosphor screen bar hits on right edge
  for (let j = 0; j < 26; j++) {
    const u = (j / 25) * 2 - 1;
    const val = Math.exp(-u * u * 2.2) * (0.5 + 0.5 * vis * Math.cos(u * 14));
    ctx.fillStyle = `rgba(${vis > 0.5 ? '0,229,255' : '255,176,32'}, ${0.08 + val * 0.88})`;
    ctx.fillRect(scrX - 4, ly + 18 + (j / 25) * (lh - 36), 8, 5);
  }
  drawCanvasTag(ctx, lx + lw * 0.5, ly + 14, s.measRes.regime, col, 'center', col);

  // RIGHT PANEL: Calibrated Detector Intensity Profile I(y)
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, `INTERFERENCE PROFILE I(y) · V = ${(vis * 100).toFixed(0)}%`, col);
  const ax = rpX + 44, ay = topY + 46, aw = rpW - 60, ah = botH - 96;
  drawAxisChartFrame(
    ctx,
    ax,
    ay,
    aw,
    ah,
    [
      { frac: 0, label: '-1.0' },
      { frac: 0.5, label: '0.0' },
      { frac: 1, label: '+1.0' },
    ],
    [
      { frac: 0, label: '0.0' },
      { frac: 0.5, label: '0.5' },
      { frac: 1, label: '1.0' },
    ],
    'Normalized Screen Position y / w',
    'I(y)'
  );

  // Classical incoherent envelope (dashed amber)
  const clsPts = Array.from({ length: 65 }, (_, i) => {
    const u = (i / 64) * 2 - 1;
    const val = 0.5 * Math.exp(-u * u * 2.2);
    return { x: ax + (i / 64) * aw, y: ay + ah - val * (ah - 10) };
  });
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(255, 230, 0, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  clsPts.forEach((p, k) => (k === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.restore();

  // Active quantum curve with translucent fill
  const qPts = Array.from({ length: 85 }, (_, i) => {
    const u = (i / 84) * 2 - 1;
    const val = Math.exp(-u * u * 2.2) * (0.5 + 0.5 * vis * Math.cos(u * 14));
    return { x: ax + (i / 84) * aw, y: ay + ah - val * (ah - 10) };
  });
  ctx.save();
  ctx.fillStyle = vis > 0.5 ? 'rgba(0, 229, 255, 0.14)' : 'rgba(255, 0, 85, 0.14)';
  ctx.beginPath();
  ctx.moveTo(ax, ay + ah);
  qPts.forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.lineTo(ax + aw, ay + ah);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  drawPhosphorCurve(ctx, qPts, col, 2.2, 0.95);

  drawLegendItem(ctx, ax + 6, topY + 34, col, 'Active Quantum I(y)');
  drawLegendItem(ctx, ax + 132, topY + 34, '#FFE600', 'Classical Limit', true);

  drawFooter(ctx, w, h, `Mass = 10^${s.massLog10Amu.toFixed(1)} amu  ·  Δx = ${s.slitSeparationNm} nm  ·  Coherence τ ≈ ${s.measRes.effectiveTauMs > 1e5 ? '> 100 s' : `${s.measRes.effectiveTauMs.toFixed(2)} ms`}`, col);
}

// =========================================================================
// 9. HIERARCHY PROBLEM & HIGGS VACUUM STABILITY
// =========================================================================
export function drawHierarchyVacuum(ctx: CanvasRenderingContext2D, w: number, h: number, s: ExtendedFrontiersRenderState) {
  const verdict = s.vacRes.vacuumVerdict;
  const col = verdict === 'ABSOLUTE STABILITY' ? '#00FF66' : verdict === 'UNSTABLE FALSE VACUUM' ? '#FF0055' : '#FFE600';
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: '#081426', bgOuter: '#03060D', gridStep: 26, showScanlines: true });

  const splitX = Math.round(w * 0.46);
  const topY = 14, botH = h - 56;

  // LEFT PANEL: Calibrated Higgs Potential V(Φ) False Vacuum Well + Tunneling Arrow
  drawPanel(ctx, 14, topY, splitX - 20, botH, 'HIGGS EFFECTIVE POTENTIAL V(Φ)', col);
  const axL = 56, ayL = topY + 46, awL = splitX - 80, ahL = botH - 96;
  drawAxisChartFrame(
    ctx,
    axL,
    ayL,
    awL,
    ahL,
    [
      { frac: 0, label: '0' },
      { frac: 0.28, label: '246 GeV' },
      { frac: 0.85, label: '10¹⁶' },
    ],
    [
      { frac: 0, label: '-V₀' },
      { frac: 0.55, label: '0' },
      { frac: 1, label: '+V₀' },
    ],
    'Higgs Field Expectation Value Φ',
    'V(Φ)'
  );

  const potPts = Array.from({ length: 60 }, (_, i) => {
    const u = i / 59;
    const ewWell = Math.pow((u - 0.28) * 2.1, 2) * 0.45;
    const rollover =
      verdict === 'ABSOLUTE STABILITY'
        ? Math.pow(u, 2.8) * 0.35
        : -Math.pow(Math.max(0, u - 0.4), 2.2) * (verdict === 'UNSTABLE FALSE VACUUM' ? 2.5 : 1.25);
    const val = Math.max(-0.48, Math.min(0.95, 0.14 + ewWell + rollover));
    return { x: axL + u * awL, y: ayL + ahL * 0.5 - val * (ahL * 0.46) };
  });
  drawPhosphorCurve(ctx, potPts, col, 2.4, 0.95);

  // Shaded Electroweak minimum universe sphere + tunneling arrow
  const ux = axL + 0.28 * awL, uy = ayL + ahL * 0.5 - 0.14 * (ahL * 0.46) - 6;
  drawAdditiveGlowDot(ctx, ux, uy, 14, '0, 229, 255', 0.85);
  drawShadedSphere(ctx, ux + Math.sin(s.t * 3.2) * 2.5, uy, 6, '#00E5FF');
  if (verdict !== 'ABSOLUTE STABILITY') {
    drawVectorArrow(ctx, ux + 10, uy, axL + awL * 0.62, uy, '#FF0055', 1.6, 6);
    drawCanvasTag(ctx, axL + awL * 0.47, uy - 12, 'TUNNEL?', '#FF0055', 'center');
  }
  drawCanvasTag(ctx, axL + awL * 0.5, topY + 34, verdict, col, 'center', col);

  // RIGHT PANEL: Quartic Coupling λ(μ) Running Across 10^2 -> 10^19 GeV
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, 'QUARTIC λ(μ) RGE RUNNING · 10² → 10¹⁹ GeV', '#00E5FF');
  const axR = rpX + 48, ayR = topY + 46, awR = rpW - 64, ahR = botH - 96;
  drawAxisChartFrame(
    ctx,
    axR,
    ayR,
    awR,
    ahR,
    [
      { frac: 0, label: '10²' },
      { frac: 0.5, label: '10¹⁰' },
      { frac: 1, label: '10¹⁹' },
    ],
    [
      { frac: 0, label: '-0.08' },
      { frac: 0.3, label: '0.00' },
      { frac: 0.65, label: '0.10' },
      { frac: 1, label: '0.20' },
    ],
    'Energy Scale μ (GeV)',
    'λ(μ)'
  );

  // Shaded False Vacuum Instability Band (λ < 0)
  const zeroY = ayR + ahR * 0.7;
  ctx.fillStyle = 'rgba(255, 0, 85, 0.14)';
  ctx.fillRect(axR, zeroY, awR, ayR + ahR - zeroY);
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = '#FF0055';
  ctx.beginPath();
  ctx.moveTo(axR, zeroY);
  ctx.lineTo(axR + awR, zeroY);
  ctx.stroke();
  ctx.restore();

  const lamPts = s.vacRes.lambdaCurve.map((pt) => {
    const u = (pt.logMu - 2) / 17;
    const cl = Math.max(-0.08, Math.min(0.2, pt.lambda));
    return { x: axR + u * awR, y: ayR + ahR - ((cl + 0.08) / 0.28) * ahR };
  });
  drawPhosphorCurve(ctx, lamPts, '#00E5FF', 2.4, 0.95);

  if (s.vacRes.lambdaInstabilityLog10Gev <= 19) {
    const ix = axR + ((s.vacRes.lambdaInstabilityLog10Gev - 2) / 17) * awR;
    drawAdditiveGlowDot(ctx, ix, zeroY, 12, '255, 0, 85', 0.95);
    drawCanvasTag(ctx, Math.min(axR + awR - 45, ix), zeroY - 12, `Λ ≈ 10^${s.vacRes.lambdaInstabilityLog10Gev.toFixed(1)} GeV`, '#FF0055', 'center');
  }

  drawFooter(ctx, w, h, `m_t = ${s.topMassGev.toFixed(1)} GeV  ·  m_H = ${s.higgsMassGev.toFixed(1)} GeV  ·  Fine-Tuning = 10^${s.vacRes.fineTuningDigits.toFixed(0)}  ·  ${verdict}`, col);
}

// =========================================================================
// 10. RIEMANN HYPOTHESIS & QUANTUM CHAOS PRIMES
// =========================================================================
export function drawRiemannPrimes(ctx: CanvasRenderingContext2D, w: number, h: number, s: ExtendedFrontiersRenderState) {
  const holds = s.riemannOffLine <= 0.05;
  const col = holds ? '#00FF66' : '#FF0055';
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: '#0A1024', bgOuter: '#03060D', gridStep: 26, showScanlines: true });

  const splitX = Math.round(w * 0.36);
  const topY = 14, botH = h - 56;

  // LEFT PANEL: Complex Critical Strip 0 <= Re(s) <= 1 with Real Zeta Zero Heights
  drawPanel(ctx, 14, topY, splitX - 20, botH, 'CRITICAL STRIP · Re(s)=½', col);
  const axL = 44, ayL = topY + 42, awL = splitX - 66, ahL = botH - 84;
  drawAxisChartFrame(
    ctx,
    axL,
    ayL,
    awL,
    ahL,
    [
      { frac: 0, label: '0' },
      { frac: 0.5, label: '0.5' },
      { frac: 1, label: '1.0' },
    ],
    [
      { frac: 0, label: '14' },
      { frac: 0.5, label: '45' },
      { frac: 1, label: '78' },
    ],
    'Re(s)',
    'Im(s)'
  );

  const halfX = axL + awL * 0.5;
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(halfX, ayL);
  ctx.lineTo(halfX, ayL + ahL);
  ctx.stroke();

  for (let k = 0; k < Math.min(20, s.riemannZeros); k++) {
    const g = ZETA_GAMMAS_VIS[k];
    const yy = ayL + ahL - ((g - 12) / 68) * ahL;
    const isRogue = k === 0 && !holds;
    const xx = isRogue ? axL + (0.5 + s.riemannOffLine) * awL : halfX;
    if (isRogue) {
      ctx.strokeStyle = '#FF0055';
      ctx.setLineDash([3, 2]);
      ctx.beginPath();
      ctx.moveTo(halfX, yy);
      ctx.lineTo(xx, yy);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const pulse = 0.7 + 0.3 * Math.sin(s.t * 4 + k * 0.6);
    drawAdditiveGlowDot(ctx, xx, yy, isRogue ? 12 : 7, isRogue ? '255,0,85' : '255,230,0', pulse);
    ctx.fillStyle = isRogue ? '#FF0055' : '#FFE600';
    ctx.beginPath();
    ctx.arc(xx, yy, isRogue ? 4.2 : 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // RIGHT PANEL: Calibrated Prime Counting Error Oscillations vs O(sqrt(x) log x)
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, 'PRIME ERROR WAVE π(x) − Li(x) vs √x·log(x) BOUND', '#00E5FF');
  const axR = rpX + 48, ayR = topY + 46, awR = rpW - 64, ahR = botH - 96;
  const maxAbs = Math.max(8, ...s.riemannRes.points.map((p) => Math.max(Math.abs(p.deltaOsc), p.rhEnvelope) * 1.15));
  drawAxisChartFrame(
    ctx,
    axR,
    ayR,
    awR,
    ahR,
    [
      { frac: 0, label: '15' },
      { frac: 0.5, label: `${Math.round(s.riemannMaxX * 0.5)}` },
      { frac: 1, label: `${s.riemannMaxX}` },
    ],
    [
      { frac: 0, label: `-${maxAbs.toFixed(0)}` },
      { frac: 0.5, label: '0' },
      { frac: 1, label: `+${maxAbs.toFixed(0)}` },
    ],
    'Integer Range x',
    'Δ(x)'
  );

  const midY = ayR + ahR * 0.5;
  // Shaded Emerald RH Envelope Trumpet
  ctx.save();
  ctx.fillStyle = 'rgba(0, 255, 102, 0.1)';
  ctx.beginPath();
  s.riemannRes.points.forEach((pt, idx) => {
    const xx = axR + (idx / (s.riemannRes.points.length - 1)) * awR;
    const yy = midY - (pt.rhEnvelope / maxAbs) * (ahR * 0.46);
    if (idx === 0) ctx.moveTo(xx, yy);
    else ctx.lineTo(xx, yy);
  });
  for (let i = s.riemannRes.points.length - 1; i >= 0; i--) {
    const pt = s.riemannRes.points[i];
    ctx.lineTo(axR + (i / (s.riemannRes.points.length - 1)) * awR, midY + (pt.rhEnvelope / maxAbs) * (ahR * 0.46));
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Dashed upper/lower RH bound lines
  for (const sign of [1, -1]) {
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(0, 255, 102, 0.65)';
    ctx.beginPath();
    s.riemannRes.points.forEach((pt, idx) => {
      const xx = axR + (idx / (s.riemannRes.points.length - 1)) * awR;
      const yy = midY - sign * (pt.rhEnvelope / maxAbs) * (ahR * 0.46);
      if (idx === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    });
    ctx.stroke();
    ctx.restore();
  }

  const wavePts = s.riemannRes.points.map((pt, idx) => ({
    x: axR + (idx / (s.riemannRes.points.length - 1)) * awR,
    y: midY - (pt.deltaOsc / maxAbs) * (ahR * 0.46),
  }));
  drawPhosphorCurve(ctx, wavePts, col, 2.2, 0.95);

  drawLegendItem(ctx, axR + 6, topY + 34, col, holds ? 'RH Wave (Bounded)' : 'Off-Line Blowup');
  drawLegendItem(ctx, axR + 132, topY + 34, '#00FF66', '±√x·ln(x)/8 Bound', true);

  drawFooter(ctx, w, h, `N_zeros = ${s.riemannZeros}  ·  x_max = ${s.riemannMaxX}  ·  Peak / RH Bound = ${s.riemannRes.boundRatioVsRh.toFixed(2)}×  ·  ${s.riemannRes.status}`, col);
}

// =========================================================================
// 11. NAVIER-STOKES SMOOTHNESS & KOLMOGOROV TURBULENCE
// =========================================================================
export function drawNavierStokesCascade(ctx: CanvasRenderingContext2D, w: number, h: number, s: ExtendedFrontiersRenderState) {
  const blowup = s.nsRes.status === 'FINITE-TIME BLOWUP SINGULARITY RISK!';
  const col = blowup ? '#FF0055' : s.viscosityRegularized ? '#00E5FF' : '#FFE600';
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: blowup ? '#1D0914' : '#081426', bgOuter: '#03060D', gridStep: 26, showScanlines: true });

  const splitX = Math.round(w * 0.45);
  const topY = 14, botH = h - 56;

  // LEFT PANEL: Multi-Scale Rotating Eddy Energy Cascade (L -> eta)
  drawPanel(ctx, 14, topY, splitX - 20, botH, 'TURBULENT EDDY CASCADE (L → η)', col);
  const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
  const cx = lx + lw * 0.5, cy = ly + lh * 0.5;

  const scales = Math.min(5, Math.max(2, Math.round(s.reynoldsLog10 * 0.65)));
  for (let lv = 0; lv < scales; lv++) {
    const count = lv + 1;
    const rad = Math.max(12, Math.min(lw, lh) * 0.34 * Math.pow(0.58, lv));
    for (let j = 0; j < count; j++) {
      const ang = s.t * (0.9 + lv * 0.8) * (j % 2 === 0 ? 1 : -1) + (j * Math.PI * 2) / count;
      const ox = lv === 0 ? cx : cx + Math.cos(ang * 0.45) * (46 - lv * 4);
      const oy = lv === 0 ? cy : cy + Math.sin(ang * 0.45) * (42 - lv * 4);
      const eCol = lv === scales - 1 && blowup ? '#FF0055' : lv % 2 === 0 ? '#00E5FF' : '#C084FC';
      ctx.save();
      ctx.strokeStyle = eCol;
      ctx.lineWidth = Math.max(1.2, 3.0 - lv * 0.4);
      ctx.beginPath();
      ctx.arc(ox, oy, rad * 0.72, ang, ang + Math.PI * 1.5);
      ctx.stroke();
      ctx.restore();
      if (lv === scales - 1) {
        drawAdditiveGlowDot(ctx, ox, oy, blowup ? 14 : 6, blowup ? '255,0,85' : '0,229,255', 0.5);
      }
    }
  }
  drawCanvasTag(ctx, cx, ly + 14, `Re = 10^${s.reynoldsLog10.toFixed(1)} · η/L = ${s.nsRes.kolmogorovScaleRatio.toExponential(0)}`, col, 'center', col);
  drawCanvasTag(ctx, cx, ly + lh - 14, blowup ? 'SINGULARITY RISK!' : 'VISCOUS REGULARIZED', col, 'center');

  // RIGHT PANEL: Calibrated Log-Log Kolmogorov Energy Spectrum E(k)
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, 'KOLMOGOROV SPECTRUM log E(k) vs log k', '#00E5FF');
  const ax = rpX + 48, ay = topY + 46, aw = rpW - 64, ah = botH - 96;
  drawAxisChartFrame(
    ctx,
    ax,
    ay,
    aw,
    ah,
    [
      { frac: 0, label: '10⁰' },
      { frac: 0.5, label: '10³·⁵' },
      { frac: 1, label: '10⁷' },
    ],
    [
      { frac: 0, label: '-13' },
      { frac: 0.5, label: '-6.5' },
      { frac: 1, label: '0' },
    ],
    'Wavenumber k = 2π / ℓ',
    'log E(k)'
  );

  // Ideal -5/3 Kolmogorov Inertial Reference Slope (dashed amber)
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(255, 230, 0, 0.55)';
  ctx.beginPath();
  ctx.moveTo(ax, ay + 6);
  ctx.lineTo(ax + aw, ay + ah * 0.9);
  ctx.stroke();
  ctx.restore();

  const specPts = s.nsRes.spectrum.map((pt) => {
    const xx = ax + (pt.logK / 7) * aw;
    const normE = Math.max(0.02, Math.min(0.98, 1 + pt.logE / 13));
    return { x: xx, y: ay + ah - normE * ah };
  });
  drawPhosphorCurve(ctx, specPts, col, 2.4, 0.95);

  drawLegendItem(ctx, ax + 6, topY + 34, col, s.viscosityRegularized ? 'Viscous Cutoff' : 'Inviscid Tail');
  drawLegendItem(ctx, ax + 114, topY + 34, '#FFE600', 'k⁻⁵/³ Law', true);

  drawFooter(ctx, w, h, `Enstrophy Growth ≈ ${s.nsRes.peakEnstrophyGrowth.toFixed(0)}×  ·  ${s.nsRes.status}`, col);
}

// =========================================================================
// 12. ABIOGENESIS & EIGEN'S ERROR THRESHOLD
// =========================================================================
export function drawAbiogenesis(ctx: CanvasRenderingContext2D, w: number, h: number, s: ExtendedFrontiersRenderState) {
  const viable = s.abioRes.selfReplicationViable;
  const col = viable ? '#00FF66' : s.abioRes.status === 'EDGE OF EIGEN THRESHOLD' ? '#FFE600' : '#FF0055';
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: viable ? '#071D1C' : '#18130B', bgOuter: '#03060D', gridStep: 26, showScanlines: true });

  const splitX = Math.round(w * 0.45);
  const topY = 14, botH = h - 56;

  // LEFT PANEL: Lipid Bilayer Protocell & Self-Replicating RNA Ring
  drawPanel(ctx, 14, topY, splitX - 20, botH, 'PROTOCELL & RNA REPLICATION FIDELITY', col);
  const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
  const cx = lx + lw * 0.5, cy = ly + lh * 0.5;

  // Outer lipid bilayer ring
  const memR = Math.min(lw, lh) * 0.36;
  drawAdditiveGlowDot(ctx, cx, cy, memR * 1.4, viable ? '0, 255, 102' : '255, 0, 85', 0.22);
  ctx.strokeStyle = viable ? 'rgba(0, 255, 102, 0.65)' : 'rgba(255, 0, 85, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, memR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, memR - 7, 0, Math.PI * 2);
  ctx.stroke();

  // Inner base-pair strand showing faithful cyan bases vs rose mutations
  const nBases = 26;
  const errProb = 1 - s.copyFidelityPct / 100;
  for (let i = 0; i < nBases; i++) {
    const a = (i / nBases) * Math.PI * 2 + s.t * 0.38;
    const isErr = hash(i, Math.floor(s.t * 2)) < errProb * 6;
    const rIn = memR * 0.56, rOut = memR * 0.72;
    ctx.strokeStyle = isErr ? '#FF0055' : '#00E5FF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
    ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
    ctx.stroke();
    drawShadedSphere(ctx, cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut, 3.2, isErr ? '#FF0055' : '#00E5FF');
  }
  // Ribozyme catalyst glow core
  drawAdditiveGlowDot(ctx, cx, cy, 14 + s.catalystBoost * 2.2, '255, 230, 0', 0.7);
  drawCanvasTag(ctx, cx, ly + 14, `SURVIVAL q^L = ${s.abioRes.wholeGenomeSurvivalPct.toFixed(1)}%`, col, 'center', col);
  drawCanvasTag(ctx, cx, ly + lh - 14, `CATALYST σ BOOST: ${s.catalystBoost.toFixed(1)}×`, '#FFE600', 'center');

  // RIGHT PANEL: Calibrated Eigen Error Catastrophe Cliff Plot (q^L vs Genome Length L)
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, "EIGEN'S ERROR THRESHOLD (L_max = ln σ / (1−q))", '#00FF66');
  const ax = rpX + 48, ay = topY + 46, aw = rpW - 64, ah = botH - 96;
  drawAxisChartFrame(
    ctx,
    ax,
    ay,
    aw,
    ah,
    [
      { frac: 0, label: '10 nt' },
      { frac: 0.5, label: '155 nt' },
      { frac: 1, label: '300 nt' },
    ],
    [
      { frac: 0, label: '0%' },
      { frac: 0.5, label: '50%' },
      { frac: 1, label: '100%' },
    ],
    'Genome Length L (nucleotides)',
    'q^L (%)'
  );

  // Shaded viable Darwinian region left of L_max
  const maxU = Math.min(1, Math.max(0.02, (s.abioRes.errorThresholdMaxLength - 10) / 290));
  ctx.fillStyle = 'rgba(0, 255, 102, 0.1)';
  ctx.fillRect(ax, ay, maxU * aw, ah);
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = '#FFE600';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(ax + maxU * aw, ay);
  ctx.lineTo(ax + maxU * aw, ay + ah);
  ctx.stroke();
  ctx.restore();
  drawCanvasTag(ctx, Math.min(ax + aw - 36, Math.max(ax + 34, ax + maxU * aw)), ay + 12, `L_max = ${Math.round(s.abioRes.errorThresholdMaxLength)} nt`, '#FFE600', 'center');

  const q = Math.min(0.9999, s.copyFidelityPct / 100);
  const survPts = Array.from({ length: 48 }, (_, i) => {
    const lVal = 10 + (i / 47) * 290;
    const surv = Math.pow(q, lVal);
    return { x: ax + (i / 47) * aw, y: ay + ah - surv * (ah - 8) };
  });
  drawPhosphorCurve(ctx, survPts, '#00E5FF', 2.4, 0.95);

  const curU = Math.min(1, Math.max(0, (s.genomeLen - 10) / 290));
  const curY = ay + ah - (s.abioRes.wholeGenomeSurvivalPct / 100) * (ah - 8);
  drawAdditiveGlowDot(ctx, ax + curU * aw, curY, 13, viable ? '0,255,102' : '255,0,85', 0.95);
  drawShadedSphere(ctx, ax + curU * aw, curY, 4.5, col);

  drawFooter(ctx, w, h, `L = ${s.genomeLen} nt  ·  Fidelity q = ${s.copyFidelityPct.toFixed(1)}%  ·  L_max = ${Math.round(s.abioRes.errorThresholdMaxLength)} nt  ·  ${s.abioRes.status}`, col);
}
