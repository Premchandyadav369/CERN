/**
 * PARTON High-Craft Dark-Mode CERN Telemetry & Scientific Oscilloscope Renderer (#1–#6)
 * Uses volumetric additive glow, phosphor waveforms, shaded spheres, and calibrated plot frames.
 */
import {
  drawAdditiveGlowDot,
  drawAxisChartFrame,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawLuminousStarfield,
  drawPhosphorCurve,
  drawShadedSphere,
  drawVectorArrow,
} from '@/lib/cernVisuals';
import type {
  BaryogenesisResult,
  DarkCosmosResult,
  InfoParadoxResult,
  QcdGapResult,
  QuantumGravityResult,
  RoomTempSupercondFusionResultCompat,
  UnsolvedProblemId,
} from './frontiersTypes';
import {
  drawAbiogenesis,
  drawHierarchyVacuum,
  drawNavierStokesCascade,
  drawQuantumMeasurement,
  drawRiemannPrimes,
  drawStrongCpAxion,
  type ExtendedFrontiersRenderState,
} from './unsolvedFrontiersExtendedRenderer2D';

export interface UnsolvedRenderState extends ExtendedFrontiersRenderState {
  problem: UnsolvedProblemId;
  t: number;
  probeEnergyLog10Gev: number;
  extraDimsN: 0 | 2 | 4 | 6;
  unifiedBreakthrough: boolean;
  qgRes: QuantumGravityResult;
  haloStrength: number;
  darkEnergyW: number;
  dmRes: DarkCosmosResult;
  cpBoostLog10: number;
  ewptStrength: number;
  baryoRes: BaryogenesisResult;
  evapFrac: number;
  unitaryPageCurve: boolean;
  infoRes: InfoParadoxResult;
  quarkSepFm: number;
  qcdTempMev: number;
  qcdRes: QcdGapResult;
  scTcK: number;
  scFieldT: number;
  scRes: RoomTempSupercondFusionResultCompat;
}

const FONT_MONO = '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
const FONT_HDR = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';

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
  // Crisp header strip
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
// 1. QUANTUM GRAVITY & PLANCK SCALE CROSSOVER
// =========================================================================
function drawQuantumGravity(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: '#091326', bgOuter: '#03060D', gridStep: 26, showScanlines: true });
  const splitX = Math.round(w * 0.48);
  const topY = 14, botH = h - 56;

  // LEFT PANEL: 3D-Projected Spacetime Embedding Well + Quantum Foam Fluctuations
  drawPanel(ctx, 14, topY, splitX - 20, botH, 'SPACETIME METRIC & PLANCK FOAM TOPOLOGY', s.qgRes.microBhCreated ? '#FF0055' : '#00E5FF');
  const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
  drawLuminousStarfield(ctx, lx, ly, lw, lh, s.t, 36, 7);

  const cx = lx + lw * 0.5;
  const cy = ly + lh * 0.52;
  const foamAmp = (s.qgRes.foamDistortionPct / 100) * 14;
  const wellDepth = s.qgRes.microBhCreated ? 72 : Math.min(58, Math.max(8, (s.probeEnergyLog10Gev - 2) * 3.4));
  const meshN = 12;

  // Perspective-tilted gravitational embedding mesh (X & Y lines)
  const projWell = (u: number, v: number) => {
    const nx = (u - 0.5) * 2;
    const ny = (v - 0.5) * 2;
    const r = Math.hypot(nx, ny);
    const funnel = -wellDepth * Math.exp(-r * r * 3.2);
    const ripple =
      Math.sin(nx * 10 + s.t * 3.4) * Math.cos(ny * 9 - s.t * 2.8) * foamAmp * (0.45 + 0.55 * Math.exp(-r * 1.4));
    const px = cx + (nx - ny * 0.28) * (lw * 0.37);
    const py = cy + (ny * 0.58 + nx * 0.14) * (lh * 0.35) - funnel + ripple;
    return { x: px, y: py, r };
  };

  for (let i = 0; i <= meshN; i++) {
    const u = i / meshN;
    const ptsU = Array.from({ length: 28 }, (_, j) => projWell(u, j / 27));
    const ptsV = Array.from({ length: 28 }, (_, j) => projWell(j / 27, u));
    const colU = s.unifiedBreakthrough ? '#00FF66' : s.qgRes.microBhCreated ? '#FF0055' : '#00E5FF';
    ctx.strokeStyle = colU;
    ctx.globalAlpha = 0.26 + (i === meshN / 2 ? 0.32 : 0);
    ctx.lineWidth = i === meshN / 2 ? 1.5 : 0.9;
    ctx.beginPath();
    ptsU.forEach((p, k) => (k === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
    ctx.beginPath();
    ptsV.forEach((p, k) => (k === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Probe Wavepacket vs Micro Black Hole Event Horizon
  if (s.qgRes.microBhCreated || s.unifiedBreakthrough) {
    const bhR = 20 + Math.sin(s.t * 3.2) * 1.8;
    drawAdditiveGlowDot(ctx, cx, cy - 6, bhR * 2.6, s.unifiedBreakthrough ? '0, 255, 102' : '255, 0, 85', 0.65);
    // Photon sphere lensing arcs
    ctx.save();
    ctx.strokeStyle = s.unifiedBreakthrough ? '#00FF66' : '#FFE600';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy - 6, bhR * 1.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Black event horizon core
    ctx.fillStyle = '#000000';
    ctx.strokeStyle = s.unifiedBreakthrough ? '#00FF66' : '#FF0055';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy - 6, bhR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Evaporating quanta / unified loops
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + s.t * 1.4;
      const dist = bhR * 1.3 + ((s.t * 28 + k * 7) % 36);
      drawAdditiveGlowDot(ctx, cx + Math.cos(a) * dist, cy - 6 + Math.sin(a) * dist * 0.72, 4.5, s.unifiedBreakthrough ? '0, 255, 102' : '0, 229, 255', 0.85);
    }
  } else {
    // High-frequency colliding wavepacket shrinking as E increases
    const freq = 0.08 + (s.probeEnergyLog10Gev - 2) * 0.02;
    const wavePts = Array.from({ length: 48 }, (_, k) => {
      const u = (k / 47 - 0.5) * 2;
      const env = Math.exp(-u * u * 5.2);
      return { x: cx + u * lw * 0.36, y: cy - 10 - Math.sin(u * 35 * freq + s.t * 7) * env * 28 };
    });
    drawPhosphorCurve(ctx, wavePts, '#00E5FF', 2.0, 0.95);
    drawAdditiveGlowDot(ctx, cx, cy - 10, 14, '0, 229, 255', 0.8);
  }

  drawCanvasTag(
    ctx,
    cx,
    ly + 14,
    s.unifiedBreakthrough ? 'UNIFIED UV-COMPLETE GRAVITY' : s.qgRes.microBhCreated ? 'HORIZON FORMED: r_s ≥ λ_dB' : `FOAM JITTER = ${s.qgRes.foamDistortionPct.toFixed(0)}% · n=${s.extraDimsN} ADD`,
    s.unifiedBreakthrough ? '#00FF66' : s.qgRes.microBhCreated ? '#FF0055' : '#00E5FF',
    'center',
    s.unifiedBreakthrough ? '#00FF66' : s.qgRes.microBhCreated ? '#FF0055' : 'rgba(0,229,255,0.45)'
  );

  // RIGHT PANEL: Calibrated Log-Log Probe Resolution vs Schwarzschild Radius Chart
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, 'LOG-LOG CROSSOVER: λ_dB (QM) vs r_s (GR)', '#C084FC');

  const ax = rpX + 48, ay = topY + 46, aw = rpW - 64, ah = botH - 96;
  const maxLogE = Math.max(4.5, Math.log10(Math.max(1e3, s.qgRes.effectivePlanckGev)) + 1.2);
  drawAxisChartFrame(
    ctx,
    ax,
    ay,
    aw,
    ah,
    [
      { frac: 0, label: '10²' },
      { frac: 0.33, label: `10^${Math.round(2 + (maxLogE - 2) * 0.33)}` },
      { frac: 0.66, label: `10^${Math.round(2 + (maxLogE - 2) * 0.66)}` },
      { frac: 1, label: `10^${Math.round(maxLogE)}` },
    ],
    [
      { frac: 0, label: '-38' },
      { frac: 0.5, label: '-28' },
      { frac: 1, label: '-16' },
    ],
    'Probe Energy log₁₀(E / GeV)',
    'log₁₀(m)'
  );

  // Shaded "Planck Quantum Black Hole Wall" upper-right quadrant
  const crossLogE = Math.log10(s.qgRes.effectivePlanckGev);
  const crossFrac = Math.max(0.05, Math.min(0.95, (crossLogE - 2) / (maxLogE - 2)));
  const crossX = ax + crossFrac * aw;
  ctx.fillStyle = 'rgba(255, 0, 85, 0.14)';
  ctx.fillRect(crossX, ay, ax + aw - crossX, ah);

  // QM de Broglie curve (cyan) & GR Schwarzschild curve (magenta)
  const qmPts = [
    { x: ax, y: ay + 10 },
    { x: crossX, y: ay + ah * 0.52 },
    { x: ax + aw, y: ay + ah - 12 },
  ];
  const grPts = [
    { x: ax, y: ay + ah - 12 },
    { x: crossX, y: ay + ah * 0.52 },
    { x: ax + aw, y: ay + 10 },
  ];
  drawPhosphorCurve(ctx, qmPts, '#00E5FF', 2.0, 0.95);
  drawPhosphorCurve(ctx, grPts, '#FF0055', 2.0, 0.95);

  // Active energy crosshair cursor
  const uE = Math.max(0, Math.min(1, (s.probeEnergyLog10Gev - 2) / (maxLogE - 2)));
  const curX = ax + uE * aw;
  ctx.save();
  ctx.strokeStyle = '#FFE600';
  ctx.lineWidth = 1.3;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(curX, ay);
  ctx.lineTo(curX, ay + ah);
  ctx.stroke();
  ctx.restore();
  const qmY = ay + 10 + uE * (ah - 22);
  drawAdditiveGlowDot(ctx, curX, qmY, 10, '255, 230, 0', 0.95);
  drawShadedSphere(ctx, curX, qmY, 4.2, '#FFE600');

  // Vertical Planck limit marker + Legend
  drawCanvasTag(ctx, Math.min(ax + aw - 36, Math.max(ax + 40, crossX)), ay + 12, `M_Pl* ≈ ${s.qgRes.effectivePlanckGev.toExponential(0)} GeV`, '#FF0055', 'center');
  drawLegendItem(ctx, ax + 6, topY + 34, '#00E5FF', 'λ_dB (QM)');
  drawLegendItem(ctx, ax + 90, topY + 34, '#FF0055', 'r_s (GR)');

  // Force Gap progress indicator below x-axis title
  const gapFrac = Math.max(0, Math.min(1, (38 + s.qgRes.gravityVsStrongLog10) / 38));
  drawFooter(
    ctx,
    w,
    h,
    `E = 10^${s.probeEnergyLog10Gev.toFixed(1)} GeV  ·  λ_dB = ${s.qgRes.deBroglieLengthM.toExponential(1)} m  ·  r_s = ${s.qgRes.schwarzschildRadiusM.toExponential(1)} m  ·  Force Unification ${(gapFrac * 100).toFixed(0)}%`,
    s.unifiedBreakthrough ? '#00FF66' : s.qgRes.microBhCreated ? '#FF0055' : '#00E5FF'
  );
}

// =========================================================================
// 2. DARK MATTER (27%) & DARK ENERGY (68%)
// =========================================================================
function drawDarkCosmos(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: '#071225', bgOuter: '#03060D', gridStep: 26, showScanlines: true });
  const splitX = Math.round(w * 0.45);
  const topY = 14, botH = h - 56;

  // LEFT PANEL: Spiral Galaxy + Volumetric NFW Dark Matter Halo
  drawPanel(ctx, 14, topY, splitX - 20, botH, 'SPIRAL GALAXY & NFW DARK HALO', '#A855F7');
  const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
  drawLuminousStarfield(ctx, lx, ly, lw, lh, s.t, 44, 19);

  const cx = lx + lw * 0.5;
  const cy = ly + lh * 0.47;
  const haloR = Math.min(lw, lh) * 0.34 + s.haloStrength * 18;

  // Translucent NFW Halo shell contours
  if (s.haloStrength > 0.04) {
    const hg = ctx.createRadialGradient(cx, cy, 8, cx, cy, haloR);
    hg.addColorStop(0, `rgba(168, 85, 247, ${Math.min(0.45, 0.14 + s.haloStrength * 0.14)})`);
    hg.addColorStop(0.65, `rgba(124, 58, 237, ${Math.min(0.22, s.haloStrength * 0.09)})`);
    hg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = `rgba(192, 132, 252, ${Math.min(0.75, s.haloStrength * 0.38)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, haloR * 0.88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Luminous Spiral Arms (200+ differential stars + warm core)
  const spin = s.t * (0.28 + s.haloStrength * 0.22);
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 85; i++) {
      const u = i / 84;
      const r = 6 + u * Math.min(lw * 0.38, lh * 0.42);
      const jitter = (hash(i, arm + 3) - 0.5) * (0.35 + u * 0.4);
      const ang = arm * Math.PI + u * 4.5 + jitter + spin;
      const sx = cx + Math.cos(ang) * r;
      const sy = cy + Math.sin(ang) * r * 0.62;
      ctx.fillStyle = u < 0.22 ? `rgba(254,240,138,${0.95 - u})` : u < 0.6 ? `rgba(125,211,252,${0.85 - u * 0.4})` : `rgba(192,132,252,${0.65 - u * 0.35})`;
      ctx.beginPath();
      ctx.arc(sx, sy, u < 0.25 ? 1.9 : 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawAdditiveGlowDot(ctx, cx, cy, 34, '254, 240, 138', 0.85);
  drawCanvasTag(ctx, cx, ly + 14, `HALO STRENGTH = ${s.haloStrength.toFixed(1)}× NFW`, '#C084FC', 'center', 'rgba(192,132,252,0.5)');

  // Cosmic Energy Budget Bar inside bottom of Left Panel
  const barY = ly + lh - 26, barW = lw - 20;
  ctx.fillStyle = '#FFE600';
  ctx.fillRect(lx + 10, barY, barW * 0.05, 9);
  ctx.fillStyle = '#A855F7';
  ctx.fillRect(lx + 10 + barW * 0.05, barY, barW * 0.27, 9);
  ctx.fillStyle = '#00E5FF';
  ctx.fillRect(lx + 10 + barW * 0.32, barY, barW * 0.68, 9);
  ctx.strokeStyle = '#000';
  ctx.strokeRect(lx + 10, barY, barW, 9);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 8.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('5% BARYONS · 27% DARK MATTER · 68% DARK ENERGY', lx + 10, barY - 4);

  // RIGHT PANEL: Calibrated Galaxy Rotation Curve v(r) with Shaded Dark-Matter Gap
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, 'ROTATION CURVE v(r) · 1 → 30 kpc', '#00E5FF');
  const ax = rpX + 46, ay = topY + 46, aw = rpW - 62, ah = botH - 96;
  const maxV = Math.max(280, Math.ceil(Math.max(...s.dmRes.rotationCurve.map((p) => p.vTotalKmS)) / 50) * 50 + 20);
  drawAxisChartFrame(
    ctx,
    ax,
    ay,
    aw,
    ah,
    [
      { frac: 0, label: '1' },
      { frac: 0.33, label: '10' },
      { frac: 0.66, label: '20' },
      { frac: 1, label: '30' },
    ],
    [
      { frac: 0, label: '0' },
      { frac: 0.5, label: `${Math.round(maxV * 0.5)}` },
      { frac: 1, label: `${maxV}` },
    ],
    'Galactocentric Radius r (kpc)',
    'v (km/s)'
  );

  const obsPts = s.dmRes.rotationCurve.map((p) => ({
    x: ax + ((p.rKpc - 1) / 29) * aw,
    y: ay + ah - (p.vTotalKmS / maxV) * ah,
  }));
  const visPts = s.dmRes.rotationCurve.map((p) => ({
    x: ax + ((p.rKpc - 1) / 29) * aw,
    y: ay + ah - (p.vVisibleKmS / maxV) * ah,
  }));

  // Shaded Dark Matter Mass Deficit Fill between Observed & Visible
  if (s.haloStrength > 0.05) {
    ctx.save();
    ctx.fillStyle = 'rgba(168, 85, 247, 0.22)';
    ctx.beginPath();
    obsPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    for (let i = visPts.length - 1; i >= 0; i--) ctx.lineTo(visPts[i].x, visPts[i].y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = '#FFE600';
  ctx.lineWidth = 2;
  ctx.beginPath();
  visPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.restore();
  drawPhosphorCurve(ctx, obsPts, '#00E5FF', 2.4, 0.95);

  drawLegendItem(ctx, ax + 6, topY + 34, '#00E5FF', 'Observed Total');
  drawLegendItem(ctx, ax + 114, topY + 34, '#FFE600', 'Visible Stars', true);
  drawCanvasTag(
    ctx,
    ax + aw - 4,
    ay + 14,
    `${s.dmRes.cosmicFate} (a+30Gyr=${s.dmRes.scaleFactor30Gyr.toFixed(1)}×)`,
    s.darkEnergyW < -1.03 ? '#FF0055' : '#00FF66',
    'right',
    s.darkEnergyW < -1.03 ? '#FF0055' : '#00FF66'
  );

  drawFooter(
    ctx,
    w,
    h,
    `v_vis(30kpc) = ${Math.round(s.dmRes.outerVisibleKmS)} km/s  ·  v_obs = ${Math.round(s.dmRes.outerTotalKmS)} km/s  ·  Flatness = ${s.dmRes.flatnessRatio.toFixed(2)}  ·  w_DE = ${s.darkEnergyW.toFixed(2)}`,
    '#00E5FF'
  );
}

// =========================================================================
// 3. MATTER-ANTIMATTER ASYMMETRY (SAKHAROV BARYOGENESIS)
// =========================================================================
function drawBaryogenesis(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: '#091426', bgOuter: '#03060D', gridStep: 26, showScanlines: true });
  const splitX = Math.round(w * 0.56);
  const topY = 14, botH = h - 56;
  const match = s.baryoRes.status === 'OBSERVED UNIVERSE MATCH!';
  const statusCol = match ? '#00FF66' : s.baryoRes.status === 'OVER-DENSE COLLAPSE RISK' ? '#FF0055' : '#FFE600';

  // LEFT PANEL: Opposing Matter / Antimatter Annihilation Chamber + Surviving Baryons
  drawPanel(ctx, 14, topY, splitX - 20, botH, 'EARLY UNIVERSE ANNIHILATION & SURVIVING MATTER', statusCol);
  const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
  const cx = lx + lw * 0.5, cy = ly + lh * 0.5;

  // Collision zone rings
  ctx.strokeStyle = 'rgba(255, 230, 0, 0.25)';
  ctx.lineWidth = 1;
  [36, 62, 88].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Matter (cyan) vs Antimatter (magenta) beam streams colliding
  for (let i = 0; i < 16; i++) {
    const u = (s.t * 0.65 + i / 16) % 1;
    const dy = Math.sin(i * 1.9 + s.t) * (32 * (1 - u * 0.6));
    const mx = lx + 16 + u * (cx - lx - 16);
    const ax = lx + lw - 16 - u * (cx - lx - 16);
    drawAdditiveGlowDot(ctx, mx, cy + dy, 8, '0, 229, 255', 0.9);
    drawAdditiveGlowDot(ctx, ax, cy - dy, 8, '255, 0, 85', 0.9);
  }
  drawVectorArrow(ctx, lx + 18, ly + 28, lx + 92, ly + 28, '#00E5FF', 1.6, 5);
  ctx.fillStyle = '#00E5FF';
  ctx.font = '700 9px monospace';
  ctx.fillText('MATTER (B = +1)', lx + 18, ly + 19);
  drawVectorArrow(ctx, lx + lw - 18, ly + 28, lx + lw - 92, ly + 28, '#FF0055', 1.6, 5);
  ctx.fillStyle = '#FF0055';
  ctx.textAlign = 'right';
  ctx.fillText('ANTIMATTER (B = -1)', lx + lw - 18, ly + 19);
  ctx.textAlign = 'left';

  // Central Annihilation Flash -> Radiating 511 keV / gamma wave rings
  const flashR = 14 + Math.sin(s.t * 8) * 3;
  drawAdditiveGlowDot(ctx, cx, cy, flashR * 2.5, '255, 230, 0', 0.75);
  const wR = 18 + ((s.t * 48) % 85);
  ctx.strokeStyle = `rgba(255, 230, 0, ${Math.max(0.05, 1 - wR / 100)})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, wR, 0, Math.PI * 2);
  ctx.stroke();

  // Surviving Excess Matter Particles orbiting inside Galactic Core
  const surviveDots = Math.round(Math.min(28, (s.baryoRes.matterFractionSurvivingPct / 100) * 28));
  for (let k = 0; k < surviveDots; k++) {
    const ang = k * 2.39996 + s.t * 0.45;
    const rad = 14 + Math.sqrt(k + 1) * 9.5;
    drawShadedSphere(ctx, cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.75, 3.6, match ? '#00FF66' : '#FFE600');
  }

  drawCanvasTag(ctx, cx, ly + lh - 14, s.baryoRes.status, statusCol, 'center', statusCol);

  // RIGHT PANEL: Log-Scale η_B Bar Chart + Sakharov 3-Condition LEDs
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, 'SAKHAROV CONDITIONS & η_B RATIO', '#FFE600');
  const ax = rpX + 44, ay = topY + 46, aw = rpW - 60, ah = botH - 150;
  drawAxisChartFrame(
    ctx,
    ax,
    ay,
    aw,
    ah,
    [
      { frac: 0.18, label: 'SM CKM' },
      { frac: 0.5, label: 'ACTIVE' },
      { frac: 0.82, label: 'OBSERVED' },
    ],
    [
      { frac: 0, label: '-20' },
      { frac: 0.5, label: '-14' },
      { frac: 1, label: '-8' },
    ],
    'Model',
    'log₁₀ η_B'
  );

  const toFrac = (val: number) => Math.max(0.03, Math.min(1, (Math.log10(Math.max(1e-20, val)) + 20) / 12));
  const bars = [
    { x: ax + aw * 0.18, f: toFrac(1.2e-19), col: '#64748B', lbl: '1.2e-19' },
    { x: ax + aw * 0.5, f: toFrac(s.baryoRes.etaB), col: statusCol, lbl: s.baryoRes.etaB.toExponential(1) },
    { x: ax + aw * 0.82, f: toFrac(6.1e-10), col: '#00FF66', lbl: '6.1e-10' },
  ];
  bars.forEach((b) => {
    const bh = b.f * ah;
    ctx.fillStyle = b.col;
    ctx.fillRect(b.x - 16, ay + ah - bh, 32, bh);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(b.x - 16, ay + ah - bh, 32, bh);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 8.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(b.lbl, b.x, ay + ah - bh - 6);
  });

  // 3 Sakharov LED Conditions Checklist
  const ledY = ay + ah + 36;
  const conds = [
    { ok: true, lbl: '1. Baryon # Violation (Sphalerons)' },
    { ok: s.cpBoostLog10 >= 8.5, lbl: `2. CP Violation (10^${s.cpBoostLog10.toFixed(1)}× SM)` },
    { ok: s.ewptStrength >= 0.9, lbl: `3. 1st-Order EWPT (v_c/T_c = ${s.ewptStrength.toFixed(1)})` },
  ];
  conds.forEach((c, i) => {
    const cyRow = ledY + i * 20;
    ctx.fillStyle = c.ok ? '#00FF66' : '#FF0055';
    ctx.fillRect(rpX + 16, cyRow, 8, 8);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '600 9.5px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(c.lbl, rpX + 30, cyRow + 7.5);
  });

  drawFooter(ctx, w, h, `η_B = ${s.baryoRes.etaB.toExponential(2)} (Target 6.10×10⁻¹⁰)  ·  Matter Surviving ≈ ${s.baryoRes.matterFractionSurvivingPct.toFixed(0)}% of Observed Cosmos`, statusCol);
}

// =========================================================================
// 4. BLACK HOLE INFORMATION PARADOX (PAGE CURVE & QUANTUM ISLANDS)
// =========================================================================
function drawInfoParadox(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: '#071225', bgOuter: '#03060D', gridStep: 26, showScanlines: true });
  const splitX = Math.round(w * 0.45);
  const topY = 14, botH = h - 56;
  const col = s.unitaryPageCurve ? '#00FF66' : '#FF0055';

  // LEFT PANEL: Evaporating Black Hole + ER=EPR Holographic Entanglement Bridges
  drawPanel(ctx, 14, topY, splitX - 20, botH, 'EVAPORATING HORIZON & QUANTUM ISLAND', col);
  const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
  drawLuminousStarfield(ctx, lx, ly, lw, lh, s.t, 38, 41);

  const bx = lx + lw * 0.5, by = ly + lh * 0.5;
  const rBh = Math.max(14, 62 * (1 - s.evapFrac * 0.72));

  // Outer Accretion Halo + Inner Quantum Extremal Island dashed ring
  drawAdditiveGlowDot(ctx, bx, by, rBh * 2.2, s.unitaryPageCurve ? '0, 255, 102' : '255, 0, 85', 0.4);
  if (s.unitaryPageCurve && s.evapFrac >= 0.45) {
    ctx.save();
    ctx.strokeStyle = '#00E5FF';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx, by, rBh * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#000000';
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(bx, by, rBh, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Radiating Hawking Quanta + Entanglement Bridges to Interior Island
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + s.t * 0.42;
    const prog = (s.t * 0.35 + i / 12) % 1;
    const extR = rBh + 12 + prog * 68;
    const ex = bx + Math.cos(a) * extR;
    const ey = by + Math.sin(a) * extR * 0.85;
    if (s.unitaryPageCurve && s.evapFrac >= 0.5) {
      const ix = bx + Math.cos(a + 0.2) * (rBh * 0.5);
      const iy = by + Math.sin(a + 0.2) * (rBh * 0.42);
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(ix, iy);
      ctx.quadraticCurveTo(bx + Math.cos(a - 0.35) * (extR * 0.65), by + Math.sin(a - 0.35) * (extR * 0.52), ex, ey);
      ctx.stroke();
      ctx.restore();
    }
    drawAdditiveGlowDot(ctx, ex, ey, 6, s.unitaryPageCurve ? '0, 255, 102' : '255, 0, 85', 0.9);
  }
  drawCanvasTag(ctx, bx, ly + 14, `INFO RECOVERED: ${s.infoRes.informationRecoveredPct}%`, col, 'center', col);
  drawCanvasTag(ctx, bx, ly + lh - 14, s.unitaryPageCurve ? 'ER=EPR ISLANDS ACTIVE' : 'THERMAL LOSS (NON-UNITARY)', s.unitaryPageCurve ? '#00E5FF' : '#FF0055', 'center');

  // RIGHT PANEL: Calibrated Page Curve vs Naive Hawking Entropy Plot
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, 'ENTANGLEMENT ENTROPY: HAWKING vs PAGE CURVE', '#00E5FF');
  const ax = rpX + 46, ay = topY + 46, aw = rpW - 62, ah = botH - 96;
  drawAxisChartFrame(
    ctx,
    ax,
    ay,
    aw,
    ah,
    [
      { frac: 0, label: '0%' },
      { frac: 0.5, label: '50% t_P' },
      { frac: 1, label: '100%' },
    ],
    [
      { frac: 0, label: '0.0' },
      { frac: 0.5, label: '0.5' },
      { frac: 1, label: '1.0' },
    ],
    'Black Hole Evaporation Fraction (t / t_evap)',
    'S_rad / S_0'
  );

  // Page Time vertical dashed line
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(ax + aw * 0.5, ay);
  ctx.lineTo(ax + aw * 0.5, ay + ah);
  ctx.stroke();
  ctx.restore();

  const hawkPts = s.infoRes.curvePoints.map((pt) => ({ x: ax + pt.f * aw, y: ay + ah - pt.hawking * ah }));
  const pagePts = s.infoRes.curvePoints.map((pt) => ({ x: ax + pt.f * aw, y: ay + ah - pt.page * ah }));

  // Shaded Info-Saved region between Hawking & Page curves post-Page time
  if (s.unitaryPageCurve) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 255, 102, 0.14)';
    ctx.beginPath();
    hawkPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    for (let i = pagePts.length - 1; i >= 0; i--) ctx.lineTo(pagePts[i].x, pagePts[i].y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = '#FF0055';
  ctx.lineWidth = 2;
  ctx.beginPath();
  hawkPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.restore();
  drawPhosphorCurve(ctx, pagePts, '#00FF66', 2.4, 0.95);

  const curX = ax + s.evapFrac * aw;
  const curY = ay + ah - s.infoRes.activeRadiationEntropy * ah;
  drawAdditiveGlowDot(ctx, curX, curY, 12, '255, 230, 0', 0.95);
  drawShadedSphere(ctx, curX, curY, 4.5, '#FFE600');

  drawLegendItem(ctx, ax + 6, topY + 34, '#00FF66', 'Page Islands (Unitary)');
  drawLegendItem(ctx, ax + 146, topY + 34, '#FF0055', 'Naive Hawking', true);

  drawFooter(ctx, w, h, `Evaporation = ${(s.evapFrac * 100).toFixed(0)}%  ·  Active S_rad = ${s.infoRes.activeRadiationEntropy.toFixed(2)}  ·  ${s.infoRes.status}`, col);
}

// =========================================================================
// 5. YANG-MILLS MASS GAP & QCD CONFINEMENT (CORNELL FLUX TUBE)
// =========================================================================
function drawQcdMassGap(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: s.qcdRes.qgpDeconfined ? '#1E0A14' : '#081526', bgOuter: '#03060D', gridStep: 26, showScanlines: true });
  const splitX = Math.round(w * 0.5);
  const topY = 14, botH = h - 56;
  const stateCol = s.qcdRes.qgpDeconfined ? '#FF0055' : s.qcdRes.stringBroken ? '#FFE600' : '#00FF66';

  // LEFT PANEL: Color Flux Tube / Meson Pair Creation / Deconfined QGP Soup
  drawPanel(ctx, 14, topY, splitX - 20, botH, 'QCD COLOR FLUX TUBE & CONFINEMENT STAGE', stateCol);
  const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
  const cx = lx + lw * 0.5, cy = ly + lh * 0.5;
  const span = Math.min(lw - 70, s.quarkSepFm * (lw * 0.42));

  if (s.qcdRes.qgpDeconfined) {
    // ALICE Quark-Gluon Plasma: free RGB color charges with Debye halos
    drawAdditiveGlowDot(ctx, cx, cy, 108, '255, 0, 85', 0.25);
    for (let i = 0; i < 24; i++) {
      const a = s.t * (0.9 + (i % 4) * 0.25) + i * 1.47;
      const rx = Math.cos(a) * (24 + (i % 5) * 20);
      const ry = Math.sin(a * 1.2) * (18 + (i % 4) * 18);
      const qCol = i % 3 === 0 ? '#FF0055' : i % 3 === 1 ? '#00E5FF' : '#00FF66';
      drawAdditiveGlowDot(ctx, cx + rx, cy + ry, 9, i % 3 === 0 ? '255,0,85' : i % 3 === 1 ? '0,229,255' : '0,255,102', 0.55);
      drawShadedSphere(ctx, cx + rx, cy + ry, 5.5, qCol);
    }
    drawCanvasTag(ctx, cx, ly + 14, 'DECONFINED QUARK-GLUON PLASMA (T ≥ 155 MeV)', '#FF0055', 'center', '#FF0055');
  } else if (s.qcdRes.stringBroken) {
    // String Snap! Vacuum spawned new q-qbar meson pair
    const leftPair: [number, number] = [cx - span * 0.5, cx - 22];
    const rightPair: [number, number] = [cx + 22, cx + span * 0.5];
    drawAdditiveGlowDot(ctx, cx, cy, 34, '255, 230, 0', 0.65);
    for (const [axp, bxp] of [leftPair, rightPair]) {
      const pts = Array.from({ length: 18 }, (_, i) => {
        const u = i / 17;
        return { x: axp + u * (bxp - axp), y: cy + Math.sin(u * Math.PI * 5 + s.t * 10) * 4 };
      });
      drawPhosphorCurve(ctx, pts, '#FFE600', 3.0, 0.9);
      drawShadedSphere(ctx, axp, cy, 11, '#FF0055', '#FECDD3', '#FF0055');
      drawShadedSphere(ctx, bxp, cy, 11, '#00E5FF', '#CFFAFE', '#00E5FF');
    }
    drawCanvasTag(ctx, cx, ly + 14, 'FLUX TUBE SNAPPED → NEW q-q̄ MESON PAIR!', '#FFE600', 'center', '#FFE600');
  } else {
    // Stretched vibrating multi-strand gluon flux tube
    const q1 = cx - span * 0.5, q2 = cx + span * 0.5;
    for (let strand = -1; strand <= 1; strand++) {
      const pts = Array.from({ length: 30 }, (_, i) => {
        const u = i / 29;
        const env = Math.sin(u * Math.PI);
        return {
          x: q1 + u * span,
          y: cy + strand * 5 * env + Math.sin(u * Math.PI * 6 + s.t * 9 + strand * 2) * (3.5 + env * 4),
        };
      });
      drawPhosphorCurve(ctx, pts, strand === 0 ? '#FFE600' : '#00FF66', strand === 0 ? 3.2 : 1.6, 0.9);
    }
    drawAdditiveGlowDot(ctx, q1, cy, 24, '255, 0, 85', 0.65);
    drawAdditiveGlowDot(ctx, q2, cy, 24, '0, 229, 255', 0.65);
    drawShadedSphere(ctx, q1, cy, 13, '#FF0055', '#FECDD3', '#FF0055');
    drawShadedSphere(ctx, q2, cy, 13, '#00E5FF', '#CFFAFE', '#00E5FF');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('q', q1, cy + 3.5);
    ctx.fillText('q̄', q2, cy + 3.5);
    drawCanvasTag(ctx, cx, ly + 14, `STRETCHED GLUON TUBE · σ = ${s.qcdRes.stringTensionGevFm.toFixed(2)} GeV/fm`, '#00FF66', 'center', '#00FF66');
  }

  // RIGHT PANEL: Calibrated Cornell Potential V(r) = -4/3 α_s ħc/r + σr
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, 'CORNELL POTENTIAL V(r) & STRING-BREAK WALL', '#FFE600');
  const ax = rpX + 46, ay = topY + 46, aw = rpW - 62, ah = botH - 96;
  drawAxisChartFrame(
    ctx,
    ax,
    ay,
    aw,
    ah,
    [
      { frac: 0, label: '0.1' },
      { frac: 0.48, label: '1.1' },
      { frac: 1, label: '2.2' },
    ],
    [
      { frac: 0, label: '-0.6' },
      { frac: 0.28, label: '0.0' },
      { frac: 0.66, label: '0.95' },
      { frac: 1, label: '1.8' },
    ],
    'Quark Separation r (fm)',
    'V (GeV)'
  );

  // Pair creation threshold dashed line (V = 0.95 GeV)
  const snapY = ay + ah - ((0.95 - -0.6) / 2.4) * ah;
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(255, 0, 85, 0.7)';
  ctx.beginPath();
  ctx.moveTo(ax, snapY);
  ctx.lineTo(ax + aw, snapY);
  ctx.stroke();
  ctx.restore();
  drawCanvasTag(ctx, ax + 6, snapY - 9, 'PAIR SNAP (0.95 GeV)', '#FF0055', 'left');

  const cornellPts = Array.from({ length: 40 }, (_, i) => {
    const r = 0.14 + (i / 39) * 2.06;
    const alphaS = Math.min(0.85, 0.22 + 0.14 * r);
    const v = -(4 / 3) * alphaS * (0.1973 / r) + s.qcdRes.stringTensionGevFm * r;
    const clampedV = Math.max(-0.6, Math.min(1.8, v));
    return { x: ax + ((r - 0.1) / 2.1) * aw, y: ay + ah - ((clampedV + 0.6) / 2.4) * ah };
  });
  drawPhosphorCurve(ctx, cornellPts, '#00E5FF', 2.4, 0.95);

  const curX = ax + Math.max(0, Math.min(1, (s.quarkSepFm - 0.1) / 2.1)) * aw;
  const clampedCurV = Math.max(-0.6, Math.min(1.8, s.qcdRes.cornellPotentialGev));
  const curY = ay + ah - ((clampedCurV + 0.6) / 2.4) * ah;
  drawAdditiveGlowDot(ctx, curX, curY, 12, '255, 230, 0', 0.95);
  drawShadedSphere(ctx, curX, curY, 4.5, '#FFE600');

  drawFooter(ctx, w, h, `r = ${s.quarkSepFm.toFixed(2)} fm  ·  V(r) = ${s.qcdRes.cornellPotentialGev.toFixed(2)} GeV  ·  T = ${s.qcdTempMev} MeV  ·  Gluon Field Mass ≈ ${s.qcdRes.protonMassOriginPct}%`, stateCol);
}

// =========================================================================
// 6. ROOM-TEMP SUPERCONDUCTIVITY & HIGH-FIELD FUSION (B^4 POWER SCALING)
// =========================================================================
function drawRoomTempScFusion(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: '#061524', bgOuter: '#03060D', gridStep: 26, showScanlines: true });
  const splitX = Math.round(w * 0.48);
  const topY = 14, botH = h - 56;
  const col = s.scRes.ambientBreakthrough ? '#00FF66' : s.scTcK >= 77 ? '#00E5FF' : '#C084FC';

  // LEFT PANEL: Cutaway Tokamak Reactor Size Comparison (ITER ghost vs Compact Active Coil)
  drawPanel(ctx, 14, topY, splitX - 20, botH, 'COMPACT TOKAMAK CROSS-SECTION (V ∝ B⁻³)', col);
  const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
  const cx = lx + lw * 0.5, cy = ly + lh * 0.52;

  // ITER 5.3 T Reference Silhouette (dashed outer ring)
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 108, 68, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  drawCanvasTag(ctx, cx, cy - 78, 'ITER 5.3 T BASELINE', '#94A3B8', 'center');

  // Active High-Field Coil Shrinking Inversely with B!
  const scale = Math.max(0.45, Math.min(1.0, Math.pow(5.3 / Math.max(4.5, s.scFieldT), 0.45)));
  const rMaj = 104 * scale, rMin = 64 * scale;

  // Toroidal Magnet Coils (8 radial TF coil ribs)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * rMaj * 0.5, cy + Math.sin(a) * rMin * 0.35, rMaj * 0.45, rMin * 0.55, a * 0.15, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Glowing Confined D-T Plasma Torus
  const plasmaPts = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 47) * Math.PI * 2;
    const twist = Math.sin(a * 5 + s.t * 5) * 3;
    return { x: cx + Math.cos(a) * (rMaj * 0.72 + twist), y: cy + Math.sin(a) * (rMin * 0.62 + twist * 0.5) };
  });
  drawPhosphorCurve(ctx, plasmaPts, col, 3.8, 0.95);
  drawAdditiveGlowDot(ctx, cx, cy, rMaj * 0.72, s.scRes.ambientBreakthrough ? '0, 255, 102' : '0, 229, 255', 0.25);

  drawCanvasTag(ctx, cx, ly + lh - 14, `VOLUME SHRINK: ${s.scRes.tokamakVolumeShrinkFactor.toFixed(1)}× SMALLER`, col, 'center', col);

  // RIGHT PANEL: Calibrated B^4 Fusion Power Density Curve + Cryo Saved
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, 'FUSION POWER SCALING (P_fus ∝ B⁴ vs ITER)', '#00FF66');
  const ax = rpX + 48, ay = topY + 46, aw = rpW - 64, ah = botH - 122;
  drawAxisChartFrame(
    ctx,
    ax,
    ay,
    aw,
    ah,
    [
      { frac: 0, label: '5 T' },
      { frac: 0.5, label: '15 T' },
      { frac: 1, label: '25 T' },
    ],
    [
      { frac: 0, label: '0×' },
      { frac: 0.5, label: '250×' },
      { frac: 1, label: '500×' },
    ],
    'Toroidal Magnetic Field B (Tesla)',
    'P / P_ITER'
  );

  const bPts = Array.from({ length: 36 }, (_, i) => {
    const b = 5 + (i / 35) * 20;
    const boost = Math.min(500, Math.pow(b / 5.3, 4));
    return { x: ax + ((b - 5) / 20) * aw, y: ay + ah - (boost / 500) * ah };
  });
  drawPhosphorCurve(ctx, bPts, '#00FF66', 2.4, 0.95);

  const curBoost = Math.min(500, s.scRes.fusionPowerBoostVsIter);
  const curX = ax + Math.max(0, Math.min(1, (s.scFieldT - 5) / 20)) * aw;
  const curY = ay + ah - (curBoost / 500) * ah;
  drawAdditiveGlowDot(ctx, curX, curY, 13, '255, 230, 0', 0.95);
  drawShadedSphere(ctx, curX, curY, 4.5, '#FFE600');

  // Compact Metric Readout Strip below chart
  const mY = ay + ah + 32;
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 10px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`POWER: ${s.scRes.fusionPowerBoostVsIter.toFixed(1)}× ITER   ·   GAIN Q ≈ ${s.scRes.fusionGainQ.toFixed(1)}   ·   CRYO SAVED: ${s.scRes.cryoPowerSavedMw.toFixed(0)} MW`, rpX + 16, mY);

  drawFooter(ctx, w, h, `Tc = ${s.scTcK} K  ·  B = ${s.scFieldT.toFixed(1)} T  ·  ${s.scRes.breakthroughTier}`, col);
}

export function renderUnsolvedFrontierFrame(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  switch (s.problem) {
    case 'quantum-gravity':
      drawQuantumGravity(ctx, w, h, s);
      break;
    case 'dark-cosmos':
      drawDarkCosmos(ctx, w, h, s);
      break;
    case 'baryogenesis':
      drawBaryogenesis(ctx, w, h, s);
      break;
    case 'info-paradox':
      drawInfoParadox(ctx, w, h, s);
      break;
    case 'qcd-mass-gap':
      drawQcdMassGap(ctx, w, h, s);
      break;
    case 'room-temp-sc-fusion':
      drawRoomTempScFusion(ctx, w, h, s);
      break;
    case 'strong-cp-axion':
      drawStrongCpAxion(ctx, w, h, s);
      break;
    case 'measurement-collapse':
      drawQuantumMeasurement(ctx, w, h, s);
      break;
    case 'hierarchy-naturalness':
      drawHierarchyVacuum(ctx, w, h, s);
      break;
    case 'riemann-primes':
      drawRiemannPrimes(ctx, w, h, s);
      break;
    case 'navier-stokes-turbulence':
      drawNavierStokesCascade(ctx, w, h, s);
      break;
    case 'abiogenesis-rna':
      drawAbiogenesis(ctx, w, h, s);
      break;
  }
}
