/**
 * PARTON Dark-Mode CERN Telemetry & Oscilloscope CAD 2D Renderer for Unsolved Science Problems (#1-#12)
 */
import { drawCernGridBackdrop } from '@/lib/cernVisuals';
import {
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

const FONT_MONO = '600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
const FONT_LABEL = '700 11px system-ui, -apple-system, sans-serif';

function hash(i: number, seed = 1): number {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const cr = Math.min(2, r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + cr, y);
  ctx.arcTo(x + w, y, x + w, y + h, cr);
  ctx.arcTo(x + w, y + h, x, y + h, cr);
  ctx.arcTo(x, y + h, x, y, cr);
  ctx.arcTo(x, y, x + w, y, cr);
  ctx.closePath();
}

function drawBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, tint: string) {
  drawCernGridBackdrop(ctx, w, h, {
    accentColor: 'rgba(0, 229, 255, 0.06)',
    bgInner: '#091426',
    bgOuter: '#040812',
    gridStep: 28,
  });

  const neb = ctx.createRadialGradient(w * 0.5, h * 0.44, 18, w * 0.5, h * 0.44, Math.max(w, h) * 0.58);
  neb.addColorStop(0, tint);
  neb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, w, h);

  // Crisp coordinate scope border
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  for (let i = 0; i < 42; i++) {
    const sx = hash(i, 7) * w;
    const sy = hash(i, 19) * (h - 46);
    const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.1 + i));
    ctx.fillStyle = `rgba(0, 229, 255, ${tw * 0.45})`;
    ctx.fillRect(sx, sy, 1.5, 1.5);
  }
}

function drawPill(ctx: CanvasRenderingContext2D, x: number, y: number, txt: string, col: string, align: CanvasTextAlign = 'left') {
  ctx.save();
  ctx.font = FONT_MONO;
  const tw = ctx.measureText(txt).width;
  const bw = tw + 14;
  const bh = 20;
  const bx = align === 'center' ? x - bw / 2 : align === 'right' ? x - bw : x;
  const by = y - bh / 2;
  ctx.fillStyle = 'rgba(4, 8, 18, 0.94)';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(bx, by, bw, bh);
  ctx.fillStyle = col;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, bx + bw / 2, by + bh / 2 + 0.5);
  ctx.restore();
}

function drawFooter(ctx: CanvasRenderingContext2D, w: number, h: number, txt: string, col: string) {
  ctx.fillStyle = 'rgba(3, 6, 14, 0.95)';
  ctx.fillRect(16, h - 42, w - 32, 28);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(16, h - 42, w - 32, 28);
  ctx.fillStyle = col;
  ctx.fillRect(26, h - 31, 6, 6);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_MONO;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, 40, h - 27.5);
}

// 1. QUANTUM GRAVITY & PLANCK SCALE CROSSOVER
function drawQuantumGravity(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  drawBackdrop(ctx, w, h, s.t, 'rgba(168, 85, 247, 0.14)');

  // Left: Spacetime Quantum Foam Grid warping dynamically with foamDistortionPct
  const gx = 32, gw = w * 0.44, gy = 54, gh = h - 118;
  const dist = (s.qgRes.foamDistortionPct / 100) * 16;
  ctx.strokeStyle = s.qgRes.microBhCreated ? 'rgba(251, 113, 133, 0.45)' : 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1.3;
  for (let row = 0; row <= 6; row++) {
    ctx.beginPath();
    for (let col = 0; col <= 18; col++) {
      const u = col / 18;
      const v = row / 6;
      const px = gx + u * gw;
      const py = gy + v * gh + Math.sin(u * 9 + s.t * 3 + row) * dist + Math.cos(v * 7 - s.t * 2.5 + col) * dist * 0.6;
      if (col === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Central Probe Wavelength vs Planck Micro-BH Horizon
  const cx = gx + gw * 0.5;
  const cy = gy + gh * 0.5;
  if (s.qgRes.microBhCreated || s.unifiedBreakthrough) {
    const rad = 22 + Math.sin(s.t * 4) * 3;
    ctx.fillStyle = s.unifiedBreakthrough ? 'rgba(52, 211, 153, 0.25)' : 'rgba(251, 113, 133, 0.25)';
    ctx.beginPath();
    ctx.arc(cx, cy, rad + 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.strokeStyle = s.unifiedBreakthrough ? '#34D399' : '#FB7185';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  drawPill(
    ctx,
    cx,
    30,
    s.unifiedBreakthrough ? 'QUANTUM GRAVITY UNIFIED!' : s.qgRes.microBhCreated ? 'PLANCK HORIZON CROSSED (MICRO-BH)' : `QUANTUM FOAM = ${s.qgRes.foamDistortionPct.toFixed(0)}%`,
    s.unifiedBreakthrough ? '#34D399' : s.qgRes.microBhCreated ? '#FB7185' : '#38BDF8',
    'center'
  );

  // Right: Log-Log λ_deBroglie (decreasing) vs r_Schwarzschild (rising) Crossover Chart!
  const px = w * 0.54, pw = w * 0.41, py = 62, ph = h - 134;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.32)';
  ctx.stroke();

  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText('PROBE SCALE: λ_dB (CYAN) vs r_s (ROSE)', px + 18, py + 26);

  const ax = px + 26, ay = py + 50, aw = pw - 48, ah = ph - 82;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.strokeRect(ax, ay, aw, ah);

  // Draw crossed X lines for QM wavelength vs GR horizon
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(ax, ay + 12);
  ctx.lineTo(ax + aw, ay + ah - 12);
  ctx.stroke();

  ctx.strokeStyle = '#FB7185';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(ax, ay + ah - 12);
  ctx.lineTo(ax + aw, ay + 12);
  ctx.stroke();

  // Active energy marker normalized between log10(E)=2 and Planck
  const maxLog = Math.log10(Math.max(1e3, s.qgRes.effectivePlanckGev));
  const uPos = Math.max(0.02, Math.min(0.98, (s.probeEnergyLog10Gev - 2) / Math.max(1.5, maxLog - 2 + 1)));
  const mx = ax + uPos * aw;
  ctx.strokeStyle = '#FDE047';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(mx, ay);
  ctx.lineTo(mx, ay + ah);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.arc(mx, ay + uPos * (ah - 24) + 12, 5.5, 0, Math.PI * 2);
  ctx.fill();

  drawFooter(ctx, w, h, `E_probe = 10^${s.probeEnergyLog10Gev.toFixed(1)} GeV  ·  λ_dB = ${s.qgRes.deBroglieLengthM.toExponential(1)} m  ·  r_s = ${s.qgRes.schwarzschildRadiusM.toExponential(1)} m`, '#A855F7');
}

// 2. DARK MATTER & DARK ENERGY
function drawDarkCosmos(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  drawBackdrop(ctx, w, h, s.t, 'rgba(56, 189, 248, 0.12)');

  // Left: Rotating Spiral Galaxy + Halo Envelope
  const gx = w * 0.25, gy = (h - 52) * 0.5;
  if (s.haloStrength > 0.05) {
    const hg = ctx.createRadialGradient(gx, gy, 10, gx, gy, 72 + s.haloStrength * 28);
    hg.addColorStop(0, `rgba(168, 85, 247, ${Math.min(0.5, s.haloStrength * 0.22)})`);
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(gx, gy, 72 + s.haloStrength * 28, 0, Math.PI * 2);
    ctx.fill();
  }
  const spinFactor = 0.4 + s.haloStrength * 0.45;
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 36; i++) {
      const u = i / 35;
      const r = 8 + u * 86;
      const a = arm * Math.PI + u * 4.2 + s.t * spinFactor;
      ctx.fillStyle = u < 0.25 ? '#FEF08A' : '#7DD3FC';
      ctx.beginPath();
      ctx.arc(gx + Math.cos(a) * r, gy + Math.sin(a) * r * 0.72, 2.8 - u * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawPill(ctx, gx, 30, `DARK HALO STRENGTH: ${s.haloStrength.toFixed(1)}×`, '#A855F7', 'center');

  // Right: Galaxy Rotation Curve (Keplerian drop dashed vs Flat Observed Total!)
  const px = w * 0.48, pw = w * 0.47, py = 56, ph = h - 128;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText('GALAXY ROTATION CURVE v(r) · 1 → 30 kpc', px + 18, py + 26);

  const ax = px + 36, ay = py + 50, aw = pw - 58, ah = ph - 88;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.strokeRect(ax, ay, aw, ah);

  const maxV = Math.max(260, ...s.dmRes.rotationCurve.map((p) => p.vTotalKmS * 1.1));
  // Visible-only Keplerian curve (dashed amber)
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  s.dmRes.rotationCurve.forEach((p, idx) => {
    const x = ax + ((p.rKpc - 1) / 29) * aw;
    const y = ay + ah - (p.vVisibleKmS / maxV) * ah;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();

  // Observed Total Curve (cyan solid)
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 3;
  ctx.beginPath();
  s.dmRes.rotationCurve.forEach((p, idx) => {
    const x = ax + ((p.rKpc - 1) / 29) * aw;
    const y = ay + ah - (p.vTotalKmS / maxV) * ah;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  drawPill(ctx, px + pw - 16, py + ph - 20, s.dmRes.cosmicFate, s.darkEnergyW < -1.03 ? '#FB7185' : '#34D399', 'right');
  drawFooter(ctx, w, h, `v_vis(30 kpc) = ${Math.round(s.dmRes.outerVisibleKmS)} km/s vs v_obs = ${Math.round(s.dmRes.outerTotalKmS)} km/s  ·  w_DE = ${s.darkEnergyW.toFixed(2)}  ·  a(+30 Gyr) = ${s.dmRes.scaleFactor30Gyr.toFixed(1)}×`, '#22D3EE');
}

// 3. MATTER-ANTIMATTER ASYMMETRY (BARYOGENESIS)
function drawBaryogenesis(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  drawBackdrop(ctx, w, h, s.t, 'rgba(251, 191, 36, 0.11)');

  const cx = w * 0.5, cy = (h - 52) * 0.48;
  const match = s.baryoRes.status === 'OBSERVED UNIVERSE MATCH!';
  const col = match ? '#34D399' : s.baryoRes.status === 'OVER-DENSE COLLAPSE RISK' ? '#FB7185' : '#FBBF24';

  // Animated Left Matter (Cyan) vs Right Antimatter (Rose) Annihilation Stream
  const nPairs = 14;
  for (let i = 0; i < nPairs; i++) {
    const u = (s.t * 0.55 + i / nPairs) % 1;
    const spreadY = ((i % 7) - 3) * 24;
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(48 + u * (cx - 64), cy + spreadY * (1 - u * 0.4), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(w - 48 - u * (cx - 64), cy + spreadY * (1 - u * 0.4), 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Surviving Matter Fraction Halo (galaxies survive ONLY if η_B matches ~6.1e-10!)
  const rad = 36 + Math.min(48, s.baryoRes.matterFractionSurvivingPct * 0.45);
  ctx.fillStyle = match ? 'rgba(52, 211, 153, 0.2)' : 'rgba(251, 191, 36, 0.12)';
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (s.baryoRes.matterFractionSurvivingPct > 15) {
    for (let k = 0; k < Math.round(s.baryoRes.matterFractionSurvivingPct * 0.16); k++) {
      const a = s.t * 0.5 + k * 2.1;
      const rr = (k % 3 + 1) * (rad * 0.25);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawPill(ctx, cx, 32, s.baryoRes.status, col, 'center');
  drawFooter(ctx, w, h, `Baryon-to-Photon η_B = ${s.baryoRes.etaB.toExponential(2)} (Target 6.10e-10)  ·  CP Boost = 10^${s.cpBoostLog10.toFixed(1)}×  ·  EWPT = ${s.ewptStrength.toFixed(1)}`, col);
}

// 4. BLACK HOLE INFORMATION PARADOX (PAGE CURVE)
function drawInfoParadox(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  drawBackdrop(ctx, w, h, s.t, 'rgba(56, 189, 248, 0.1)');

  // Left: Evaporating Black Hole + Entangled Radiation Pairs
  const bx = w * 0.25, by = (h - 52) * 0.5;
  const rBh = Math.max(12, 74 * (1 - s.evapFrac * 0.85));
  ctx.fillStyle = '#020617';
  ctx.strokeStyle = s.unitaryPageCurve ? '#34D399' : '#FB7185';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(bx, by, rBh, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10 + s.t * 0.6;
    const prog = (s.t * 0.45 + i * 0.1) % 1;
    const rr = rBh + 12 + prog * 68;
    ctx.fillStyle = s.unitaryPageCurve ? '#34D399' : '#FB7185';
    ctx.beginPath();
    ctx.arc(bx + Math.cos(a) * rr, by + Math.sin(a) * rr, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  drawPill(ctx, bx, 30, `INFO RECOVERED: ${s.infoRes.informationRecoveredPct}%`, s.unitaryPageCurve ? '#34D399' : '#FB7185', 'center');

  // Right: Hawking Monotonic Rise vs Page Curve Triangle
  const px = w * 0.48, pw = w * 0.47, py = 56, ph = h - 128;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText('ENTANGLEMENT ENTROPY: HAWKING (ROSE) vs PAGE (GREEN)', px + 16, py + 26);

  const ax = px + 26, ay = py + 50, aw = pw - 48, ah = ph - 82;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.strokeRect(ax, ay, aw, ah);

  // Hawking monotonic line
  ctx.strokeStyle = '#FB7185';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  s.infoRes.curvePoints.forEach((pt, idx) => {
    const x = ax + pt.f * aw;
    const y = ay + ah - pt.hawking * ah;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Page Curve
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 3;
  ctx.beginPath();
  s.infoRes.curvePoints.forEach((pt, idx) => {
    const x = ax + pt.f * aw;
    const y = ay + ah - pt.page * ah;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  const curX = ax + s.evapFrac * aw;
  const curY = ay + ah - s.infoRes.activeRadiationEntropy * ah;
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.arc(curX, curY, 6, 0, Math.PI * 2);
  ctx.fill();

  drawFooter(ctx, w, h, `Evaporation = ${(s.evapFrac * 100).toFixed(0)}%  ·  ${s.infoRes.status}`, s.unitaryPageCurve ? '#34D399' : '#FB7185');
}

// 5. QCD CONFINEMENT & YANG-MILLS MASS GAP
function drawQcdMassGap(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  drawBackdrop(ctx, w, h, s.t, s.qcdRes.qgpDeconfined ? 'rgba(244, 63, 94, 0.16)' : 'rgba(52, 211, 153, 0.12)');

  const cx = w * 0.5, cy = (h - 52) * 0.44;
  const span = Math.min(280, s.quarkSepFm * 135);
  const q1x = cx - span * 0.5, q2x = cx + span * 0.5;

  if (s.qcdRes.qgpDeconfined) {
    for (let i = 0; i < 24; i++) {
      const a = s.t * 1.4 + i * 1.7;
      const x = cx + Math.cos(a) * (40 + (i % 4) * 32);
      const y = cy + Math.sin(a * 1.3) * (25 + (i % 3) * 22);
      ctx.fillStyle = i % 3 === 0 ? '#FB7185' : i % 3 === 1 ? '#38BDF8' : '#34D399';
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (s.qcdRes.stringBroken) {
    // String snapped into TWO confined meson pairs!
    for (const [ax, bx] of [[q1x, cx - 24], [cx + 24, q2x]]) {
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ax, cy);
      ctx.lineTo(bx, cy);
      ctx.stroke();
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.arc(ax, cy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(bx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Stretched vibrating gluon flux tube
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(q1x, cy);
    ctx.lineTo(q2x, cy);
    ctx.stroke();
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = q1x + u * span;
      const y = cy + Math.sin(u * Math.PI * 6 + s.t * 8) * 5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(q1x, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(q2x, cy, 13, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPill(ctx, cx, 32, s.qcdRes.status, s.qcdRes.qgpDeconfined ? '#FB7185' : s.qcdRes.stringBroken ? '#FDE047' : '#34D399', 'center');
  drawFooter(ctx, w, h, `r = ${s.quarkSepFm.toFixed(2)} fm  ·  V(r) = ${s.qcdRes.cornellPotentialGev.toFixed(2)} GeV  ·  T = ${s.qcdTempMev} MeV  ·  Proton Gluon Mass ≈ ${s.qcdRes.protonMassOriginPct}%`, '#FDE047');
}

// 6. ROOM-TEMP SUPERCONDUCTIVITY & HIGH-FIELD FUSION BREAKTHROUGH
function drawRoomTempScFusion(ctx: CanvasRenderingContext2D, w: number, h: number, s: UnsolvedRenderState) {
  drawBackdrop(ctx, w, h, s.t, s.scRes.ambientBreakthrough ? 'rgba(52, 211, 153, 0.14)' : 'rgba(56, 189, 248, 0.12)');

  // Left: Compact High-Field Tokamak Ring (visually shrinks as (5.3 / B) scales compact power density!)
  const tx = w * 0.3, ty = (h - 52) * 0.5;
  const tokR = Math.max(46, Math.min(108, 108 * Math.pow(5.3 / Math.max(4, s.scFieldT), 0.45)));
  const plCol = s.scRes.ambientBreakthrough ? '#34D399' : '#A855F7';

  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(tx, ty, tokR, tokR * 0.62, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = plCol;
  ctx.lineWidth = 4 + Math.sin(s.t * 5) * 1.2;
  ctx.beginPath();
  ctx.ellipse(tx, ty, tokR * 0.72, tokR * 0.42, 0, 0, Math.PI * 2);
  ctx.stroke();

  drawPill(ctx, tx, 30, `SIZE SHRINK: ${s.scRes.tokamakVolumeShrinkFactor.toFixed(1)}× SMALLER`, plCol, 'center');

  // Right: Fusion Power Boost B^4 & Cryo Saved Card
  const px = w * 0.55, pw = w * 0.4, py = 62, ph = h - 134;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.32)';
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText('BREAKTHROUGH IMPACT METRICS', px + 18, py + 28);

  ctx.fillStyle = '#34D399';
  ctx.font = '800 28px system-ui, sans-serif';
  ctx.fillText(`${s.scRes.fusionPowerBoostVsIter.toFixed(1)}× P_fus`, px + 18, py + 72);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = FONT_MONO;
  ctx.fillText(`Fusion Gain Q ≈ ${s.scRes.fusionGainQ.toFixed(1)}`, px + 18, py + 112);
  ctx.fillText(`Helium Cryo Saved: ${s.scRes.cryoPowerSavedMw.toFixed(0)} MW`, px + 18, py + 138);
  drawPill(ctx, px + 18, py + ph - 24, s.scRes.ambientBreakthrough ? 'AMBIENT 300K BREAKTHROUGH' : `Tc = ${s.scTcK} K`, s.scRes.ambientBreakthrough ? '#34D399' : '#38BDF8', 'left');

  drawFooter(ctx, w, h, `Tc = ${s.scTcK} K  ·  B = ${s.scFieldT.toFixed(1)} T  ·  ${s.scRes.breakthroughTier}`, plCol);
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
