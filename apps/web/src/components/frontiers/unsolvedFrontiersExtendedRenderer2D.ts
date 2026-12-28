/**
 * PARTON Dark-Mode CERN Telemetry & Oscilloscope CAD 2D Renderers (#7-#12)
 */
import { drawCernGridBackdrop } from '@/lib/cernVisuals';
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
  // 7. Strong CP & Axion
  thetaQcdLog10: number;
  pqScaleLog10Gev: number;
  axionFieldT: number;
  axionRes: StrongCpAxionResult;
  // 8. Quantum Measurement & Decoherence
  envCouplingLog10: number;
  slitSeparationNm: number;
  massLog10Amu: number;
  objectiveCollapseEnabled: boolean;
  measRes: QuantumMeasurementResult;
  // 9. Hierarchy Problem & Vacuum Stability
  topMassGev: number;
  higgsMassGev: number;
  susyScaleTev: number;
  vacRes: HierarchyVacuumResult;
  // 10. Riemann Hypothesis & Primes
  riemannMaxX: number;
  riemannZeros: number;
  riemannOffLine: number;
  riemannRes: RiemannPrimesResult;
  // 11. Navier-Stokes Turbulence
  reynoldsLog10: number;
  vortexStretch: number;
  viscosityRegularized: boolean;
  nsRes: NavierStokesResult;
  // 12. Abiogenesis & Eigen Threshold
  genomeLen: number;
  copyFidelityPct: number;
  catalystBoost: number;
  abioRes: AbiogenesisResult;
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

  ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  for (let i = 0; i < 40; i++) {
    const sx = hash(i, 11) * w;
    const sy = hash(i, 23) * (h - 46);
    const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.15 + i));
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

// 7. STRONG CP PROBLEM & AXION HALOSCOPE
export function drawStrongCpAxion(ctx: CanvasRenderingContext2D, w: number, h: number, s: ExtendedFrontiersRenderState) {
  const ok = s.axionRes.edmWithinLimit;
  const col = ok ? '#34D399' : '#FB7185';
  drawBackdrop(ctx, w, h, s.t, ok ? 'rgba(52, 211, 153, 0.12)' : 'rgba(244, 63, 94, 0.14)');

  // Left: Neutron Charge Distribution + Peccei-Quinn Cosine Relaxation Potential
  const nx = w * 0.25, ny = (h - 52) * 0.45;
  const tiltRad = Math.min(1.1, Math.max(0.02, Math.pow(10, Math.max(-3, s.thetaQcdLog10 + 9.5) * 0.35) * 0.16));
  const spin = s.t * 1.4;

  // Neutron outer shell
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(nx, ny, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Valence quarks +u (cyan) and -d (rose) displaced by CP angle theta
  const off = ok ? 3 : 22;
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(nx + Math.cos(spin) * off, ny - 16 + Math.sin(tiltRad) * 6, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FB7185';
  ctx.beginPath();
  ctx.arc(nx - 14 - off * 0.4, ny + 18, 8, 0, Math.PI * 2);
  ctx.arc(nx + 14 + off * 0.4, ny + 18, 8, 0, Math.PI * 2);
  ctx.fill();

  // EDM vector arrow
  if (!ok) {
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(nx, ny + 32);
    ctx.lineTo(nx, ny - 48);
    ctx.stroke();
  }
  drawPill(ctx, nx, 30, ok ? 'θ_QCD ≈ 0 (EDM NULL!)' : 'FORBIDDEN NEUTRON EDM!', col, 'center');

  // Right: ADMX / IAXO RF Magnet Cavity Converting Cosmic Axions into Photons
  const px = w * 0.48, pw = w * 0.47, py = 56, ph = h - 128;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText(`HALOSCOPE CAVITY · B = ${s.axionFieldT.toFixed(1)} T · ν = ${s.axionRes.haloscopeFreqGhz.toFixed(2)} GHz`, px + 16, py + 26);

  // Magnetic field lines (cyan dashed)
  const cavX = px + 36, cavY = py + 52, cavW = pw - 72, cavH = ph - 82;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 5; row++) {
    const yy = cavY + (row + 0.5) * (cavH / 5);
    ctx.beginPath();
    ctx.moveTo(cavX, yy);
    ctx.lineTo(cavX + cavW, yy);
    ctx.stroke();
  }

  // Incoming dark-matter axion waves converting into bright microwave photons
  const nWaves = Math.min(10, Math.max(3, Math.round(s.axionRes.scanSensitivityBoost * 2.5)));
  for (let i = 0; i < nWaves; i++) {
    const prog = (s.t * 0.45 + i / nWaves) % 1;
    const xx = cavX + prog * cavW;
    const yy = cavY + cavH * (0.2 + ((i * 37) % 65) / 100);
    const converted = prog > 0.42;
    ctx.fillStyle = converted ? '#FDE047' : '#A855F7';
    ctx.beginPath();
    ctx.arc(xx, yy + (converted ? Math.sin(s.t * 16 + i) * 5 : 0), converted ? 4.5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPill(ctx, px + pw - 16, py + ph - 20, `m_a = ${s.axionRes.axionMassUev.toFixed(1)} μeV · Gain ${s.axionRes.scanSensitivityBoost.toFixed(1)}×`, '#FDE047', 'right');
  drawFooter(ctx, w, h, `|d_n| = ${s.axionRes.neutronEdmECm.toExponential(1)} e·cm (Exp < 1.8e-26)  ·  ${s.axionRes.status}`, col);
}

// 8. QUANTUM MEASUREMENT PROBLEM & OBJECTIVE COLLAPSE
export function drawQuantumMeasurement(ctx: CanvasRenderingContext2D, w: number, h: number, s: ExtendedFrontiersRenderState) {
  const vis = s.measRes.fringeVisibility;
  const col = vis > 0.55 ? '#22D3EE' : s.measRes.regime === 'GRW OBJECTIVE COLLAPSE' ? '#FBBF24' : '#FB7185';
  drawBackdrop(ctx, w, h, s.t, 'rgba(34, 211, 238, 0.12)');

  // Left: Double-Slit Matter-Wave Packet + Environmental / GRW Collapse Hits
  const sx = 54, slitX = w * 0.24, screenX = w * 0.47, cy = (h - 52) * 0.5;
  const sepPx = Math.min(82, Math.max(18, s.slitSeparationNm * 0.12));

  // Double-slit barrier
  ctx.fillStyle = '#334155';
  ctx.fillRect(slitX - 4, cy - 115, 8, 115 - sepPx - 10);
  ctx.fillRect(slitX - 4, cy - sepPx + 10, 8, sepPx * 2 - 20);
  ctx.fillRect(slitX - 4, cy + sepPx + 10, 8, 115 - sepPx - 10);

  // Expanding quantum waves (fading as visibility drops)
  ctx.strokeStyle = `rgba(34, 211, 238, ${0.15 + vis * 0.55})`;
  ctx.lineWidth = 1.6;
  for (let rIdx = 0; rIdx < 5; rIdx++) {
    const rr = ((s.t * 55 + rIdx * 34) % 160) + 12;
    ctx.beginPath();
    ctx.arc(slitX, cy - sepPx, rr, -0.7, 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(slitX, cy + sepPx, rr, -0.7, 0.7);
    ctx.stroke();
  }

  // Decoherence / GRW spontaneous hits
  const hitCount = Math.round((1 - vis) * 16);
  for (let i = 0; i < hitCount; i++) {
    const hx = slitX + 20 + hash(i, Math.floor(s.t * 4) + 3) * (screenX - slitX - 36);
    const hy = cy + (hash(i, Math.floor(s.t * 4) + 9) - 0.5) * 170;
    ctx.fillStyle = s.objectiveCollapseEnabled ? '#FBBF24' : '#FB7185';
    ctx.beginPath();
    ctx.arc(hx, hy, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  drawPill(ctx, sx + 70, 30, s.measRes.regime, col, 'center');

  // Right: Interference Pattern Profile on Detector Screen (sharp peaks vs classical flat hump!)
  const px = w * 0.53, pw = w * 0.42, py = 56, ph = h - 128;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText(`DETECTOR FRINGE VISIBILITY V = ${(vis * 100).toFixed(0)}%`, px + 18, py + 26);

  const ax = px + 26, ay = py + 52, aw = pw - 48, ah = ph - 86;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.strokeRect(ax, ay, aw, ah);

  ctx.strokeStyle = col;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 80; i++) {
    const u = (i / 80) * 2 - 1; // -1 .. +1
    const env = Math.exp(-u * u * 2.2);
    const intensity = env * (0.5 + 0.5 * vis * Math.cos(u * 15));
    const xx = ax + (i / 80) * aw;
    const yy = ay + ah - intensity * (ah - 14);
    if (i === 0) ctx.moveTo(xx, yy);
    else ctx.lineTo(xx, yy);
  }
  ctx.stroke();

  drawFooter(ctx, w, h, `Mass = 10^${s.massLog10Amu.toFixed(1)} amu  ·  Δx = ${s.slitSeparationNm} nm  ·  Coherence τ ≈ ${s.measRes.effectiveTauMs > 1e5 ? '> 100 s' : `${s.measRes.effectiveTauMs.toFixed(2)} ms`}`, col);
}

// 9. HIERARCHY PROBLEM & HIGGS VACUUM STABILITY
export function drawHierarchyVacuum(ctx: CanvasRenderingContext2D, w: number, h: number, s: ExtendedFrontiersRenderState) {
  const verdict = s.vacRes.vacuumVerdict;
  const col = verdict === 'ABSOLUTE STABILITY' ? '#34D399' : verdict === 'UNSTABLE FALSE VACUUM' ? '#FB7185' : '#FBBF24';
  drawBackdrop(ctx, w, h, s.t, 'rgba(250, 204, 21, 0.11)');

  // Left: Higgs Potential V(Phi) Showing False Vacuum Dip + Quantum Tunneling Arrow
  const pxL = 24, pwL = w * 0.42, pyL = 56, phL = h - 128;
  roundRect(ctx, pxL, pyL, pwL, phL, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)';
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText('HIGGS VACUUM POTENTIAL V(Φ)', pxL + 16, pyL + 26);

  const axL = pxL + 22, ayL = pyL + 54, awL = pwL - 44, ahL = phL - 84;
  ctx.strokeStyle = col;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 50; i++) {
    const u = i / 50; // normalized field scale
    // Electroweak dip around u=0.28; turns over downward at large u unless stabilized
    const ewWell = Math.pow((u - 0.28) * 2.2, 2) * 0.45;
    const rollover = verdict === 'ABSOLUTE STABILITY' ? Math.pow(u, 3) * 0.35 : -Math.pow(Math.max(0, u - 0.42), 2.3) * (verdict === 'UNSTABLE FALSE VACUUM' ? 2.4 : 1.15);
    const val = Math.max(-0.4, Math.min(1.0, 0.22 + ewWell + rollover));
    const xx = axL + u * awL;
    const yy = ayL + ahL * 0.65 - val * ahL * 0.55;
    if (i === 0) ctx.moveTo(xx, yy);
    else ctx.lineTo(xx, yy);
  }
  ctx.stroke();

  // Pulsing universe ball sitting in Electroweak minimum (u=0.28)
  const bx = axL + 0.28 * awL;
  const by = ayL + ahL * 0.65 - 0.22 * ahL * 0.55 - 6;
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(bx + Math.sin(s.t * 3) * 3, by, 7, 0, Math.PI * 2);
  ctx.fill();
  drawPill(ctx, pxL + pwL * 0.5, 30, verdict, col, 'center');

  // Right: Quartic Coupling Running lambda(mu) Across 10^2 -> 10^19 GeV
  const pxR = w * 0.48, pwR = w * 0.47, pyR = 56, phR = h - 128;
  roundRect(ctx, pxR, pyR, pwR, phR, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText('QUARTIC λ(μ) RUNNING · 10² → 10¹⁹ GeV', pxR + 18, pyR + 26);

  const axR = pxR + 30, ayR = pyR + 50, awR = pwR - 52, ahR = phR - 82;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.strokeRect(axR, ayR, awR, ahR);

  // Zero instability threshold line
  const zeroY = ayR + ahR * 0.66;
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.6)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(axR, zeroY);
  ctx.lineTo(axR + awR, zeroY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  s.vacRes.lambdaCurve.forEach((pt, idx) => {
    const u = (pt.logMu - 2) / 17;
    const clampedLam = Math.max(-0.08, Math.min(0.2, pt.lambda));
    const yy = zeroY - (clampedLam / 0.2) * (ahR * 0.58);
    const xx = axR + u * awR;
    if (idx === 0) ctx.moveTo(xx, yy);
    else ctx.lineTo(xx, yy);
  });
  ctx.stroke();

  drawFooter(ctx, w, h, `m_t = ${s.topMassGev.toFixed(1)} GeV  ·  m_H = ${s.higgsMassGev.toFixed(1)} GeV  ·  Fine Tuning = 10^${s.vacRes.fineTuningDigits.toFixed(0)}  ·  Instability ≈ 10^${s.vacRes.lambdaInstabilityLog10Gev.toFixed(1)} GeV`, col);
}

// 10. RIEMANN HYPOTHESIS & QUANTUM CHAOS PRIMES
export function drawRiemannPrimes(ctx: CanvasRenderingContext2D, w: number, h: number, s: ExtendedFrontiersRenderState) {
  const holds = s.riemannOffLine <= 0.05;
  const col = holds ? '#34D399' : '#FB7185';
  drawBackdrop(ctx, w, h, s.t, 'rgba(168, 85, 247, 0.13)');

  // Left: Complex Critical Strip (0 <= Re(s) <= 1) & Glowing Re(s) = 1/2 Critical Line
  const sx = 24, sw = w * 0.34, sy = 56, sh = h - 128;
  roundRect(ctx, sx, sy, sw, sh, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.32)';
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText('CRITICAL STRIP · Re(s)=½', sx + 16, sy + 26);

  const lineX = sx + sw * 0.5;
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lineX, sy + 46);
  ctx.lineTo(lineX, sy + sh - 16);
  ctx.stroke();

  for (let k = 0; k < s.riemannZeros; k++) {
    const yy = sy + 56 + (k / Math.max(1, s.riemannZeros - 1)) * (sh - 80);
    const xx = k === 0 && !holds ? sx + sw * (0.5 + s.riemannOffLine * 0.9) : lineX;
    const pulse = 3.5 + Math.sin(s.t * 4 + k * 0.7) * 1.1;
    ctx.fillStyle = k === 0 && !holds ? '#FB7185' : '#FDE047';
    ctx.beginPath();
    ctx.arc(xx, yy, pulse, 0, Math.PI * 2);
    ctx.fill();
  }
  drawPill(ctx, sx + sw * 0.5, 30, holds ? 'ALL ZEROS ON Re(s) = ½' : 'OFF-LINE ZERO VIOLATION!', col, 'center');

  // Right: Prime Error Wave Delta(x) Inside/Outside O(sqrt(x) log x) RH Trumpet
  const px = w * 0.4, pw = w * 0.55, py = 56, ph = h - 128;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText('PRIME ERROR π(x) − Li(x) vs √x·log(x) ENVELOPE', px + 18, py + 26);

  const ax = px + 24, ay = py + 50, aw = pw - 44, ah = ph - 82;
  const midY = ay + ah * 0.5;
  const maxAbs = Math.max(6, ...s.riemannRes.points.map((p) => Math.max(Math.abs(p.deltaOsc), p.rhEnvelope) * 1.12));

  // + / - RH envelope curves (dashed green)
  for (const sign of [1, -1]) {
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.6)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    s.riemannRes.points.forEach((pt, idx) => {
      const xx = ax + (idx / (s.riemannRes.points.length - 1)) * aw;
      const yy = midY - sign * (pt.rhEnvelope / maxAbs) * (ah * 0.46);
      if (idx === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Live oscillatory Riemann wave
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  s.riemannRes.points.forEach((pt, idx) => {
    const xx = ax + (idx / (s.riemannRes.points.length - 1)) * aw;
    const yy = midY - (pt.deltaOsc / maxAbs) * (ah * 0.46);
    if (idx === 0) ctx.moveTo(xx, yy);
    else ctx.lineTo(xx, yy);
  });
  ctx.stroke();

  drawFooter(ctx, w, h, `N_zeros = ${s.riemannZeros}  ·  x_max = ${s.riemannMaxX}  ·  Peak / RH Envelope = ${s.riemannRes.boundRatioVsRh.toFixed(2)}×  ·  ${s.riemannRes.status}`, col);
}

// 11. NAVIER-STOKES SMOOTHNESS & KOLMOGOROV TURBULENCE
export function drawNavierStokesCascade(ctx: CanvasRenderingContext2D, w: number, h: number, s: ExtendedFrontiersRenderState) {
  const blowup = s.nsRes.status === 'FINITE-TIME BLOWUP SINGULARITY RISK!';
  const col = blowup ? '#FB7185' : s.viscosityRegularized ? '#38BDF8' : '#FBBF24';
  drawBackdrop(ctx, w, h, s.t, blowup ? 'rgba(244, 63, 94, 0.14)' : 'rgba(56, 189, 248, 0.12)');

  // Left: Multi-Scale Rotating Eddies Cascading L -> Kolmogorov microscale eta
  const ex = w * 0.24, ey = (h - 52) * 0.5;
  const scales = Math.min(5, Math.max(2, Math.round(s.reynoldsLog10 * 0.7)));
  for (let lv = 0; lv < scales; lv++) {
    const count = lv + 1;
    const rad = Math.max(12, 82 * Math.pow(0.56, lv));
    for (let j = 0; j < count; j++) {
      const ang = s.t * (0.9 + lv * 0.9) * (j % 2 === 0 ? 1 : -1) + (j * Math.PI * 2) / count;
      const ox = lv === 0 ? ex : ex + Math.cos(ang * 0.5) * (54 - lv * 6);
      const oy = lv === 0 ? ey : ey + Math.sin(ang * 0.5) * (54 - lv * 6);
      ctx.strokeStyle = lv === scales - 1 && blowup ? '#FB7185' : lv % 2 === 0 ? '#38BDF8' : '#A855F7';
      ctx.lineWidth = Math.max(1.2, 3.2 - lv * 0.45);
      ctx.beginPath();
      ctx.arc(ox, oy, rad * 0.7, ang, ang + Math.PI * 1.45);
      ctx.stroke();
    }
  }
  drawPill(ctx, ex, 30, `Re = 10^${s.reynoldsLog10.toFixed(1)} · η/L = ${s.nsRes.kolmogorovScaleRatio.toExponential(0)}`, col, 'center');

  // Right: Log-Log Energy Spectrum E(k) ~ k^(-5/3) + Viscous Cutoff
  const px = w * 0.48, pw = w * 0.47, py = 56, ph = h - 128;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText('KOLMOGOROV SPECTRUM log E(k) · -5/3 CASCADE', px + 18, py + 26);

  const ax = px + 28, ay = py + 50, aw = pw - 50, ah = ph - 82;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.strokeRect(ax, ay, aw, ah);

  ctx.strokeStyle = col;
  ctx.lineWidth = 3;
  ctx.beginPath();
  s.nsRes.spectrum.forEach((pt, idx) => {
    const xx = ax + (pt.logK / 7) * aw;
    const normE = Math.max(0.02, Math.min(0.98, 1 + pt.logE / 13));
    const yy = ay + ah - normE * ah;
    if (idx === 0) ctx.moveTo(xx, yy);
    else ctx.lineTo(xx, yy);
  });
  ctx.stroke();

  drawFooter(ctx, w, h, `Enstrophy Growth ≈ ${s.nsRes.peakEnstrophyGrowth.toFixed(0)}×  ·  ${s.nsRes.status}`, col);
}

// 12. ABIOGENESIS & EIGEN'S ERROR THRESHOLD
export function drawAbiogenesis(ctx: CanvasRenderingContext2D, w: number, h: number, s: ExtendedFrontiersRenderState) {
  const viable = s.abioRes.selfReplicationViable;
  const col = viable ? '#34D399' : s.abioRes.status === 'EDGE OF EIGEN THRESHOLD' ? '#FBBF24' : '#FB7185';
  drawBackdrop(ctx, w, h, s.t, viable ? 'rgba(52, 211, 153, 0.12)' : 'rgba(251, 191, 36, 0.1)');

  // Left: Self-Replicating RNA Protocell Ring + Base Pairs (errors light up rose!)
  const cx = w * 0.25, cy = (h - 52) * 0.48;
  ctx.strokeStyle = viable ? 'rgba(52, 211, 153, 0.55)' : 'rgba(251, 113, 133, 0.45)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.stroke();

  const bases = 22;
  const errorProb = 1 - s.copyFidelityPct / 100;
  for (let i = 0; i < bases; i++) {
    const a = (i / bases) * Math.PI * 2 + s.t * 0.45;
    const isError = hash(i, Math.floor(s.t * 2)) < errorProb * 6;
    const rr = 58;
    ctx.fillStyle = isError ? '#FB7185' : '#22D3EE';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  drawPill(ctx, cx, 30, `SURVIVAL q^L = ${s.abioRes.wholeGenomeSurvivalPct.toFixed(1)}%`, col, 'center');

  // Right: Eigen Error Catastrophe Cliff (L_max = ln(sigma) / (1 - q))
  const px = w * 0.48, pw = w * 0.47, py = 56, ph = h - 128;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.28)';
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText("EIGEN'S ERROR THRESHOLD (MAX GENOME L_max)", px + 18, py + 26);

  const ax = px + 26, ay = py + 52, aw = pw - 48, ah = ph - 84;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.strokeRect(ax, ay, aw, ah);

  // Survival curve across L = 10..300
  const q = Math.min(0.9999, s.copyFidelityPct / 100);
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const lVal = 10 + (i / 40) * 290;
    const surv = Math.pow(q, lVal);
    const xx = ax + (i / 40) * aw;
    const yy = ay + ah - surv * (ah - 10);
    if (i === 0) ctx.moveTo(xx, yy);
    else ctx.lineTo(xx, yy);
  }
  ctx.stroke();

  // Vertical L_max threshold dashed line
  const maxU = Math.min(1, Math.max(0.03, (s.abioRes.errorThresholdMaxLength - 10) / 290));
  ctx.strokeStyle = '#FDE047';
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(ax + maxU * aw, ay);
  ctx.lineTo(ax + maxU * aw, ay + ah);
  ctx.stroke();
  ctx.setLineDash([]);

  // Current active genome length dot
  const curU = Math.min(1, Math.max(0, (s.genomeLen - 10) / 290));
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(ax + curU * aw, ay + ah - (s.abioRes.wholeGenomeSurvivalPct / 100) * (ah - 10), 6.5, 0, Math.PI * 2);
  ctx.fill();

  drawFooter(ctx, w, h, `L = ${s.genomeLen} nt  ·  L_max = ${Math.round(s.abioRes.errorThresholdMaxLength)} nt  ·  ${s.abioRes.status}`, col);
}
