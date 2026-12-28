/**
 * PARTON Dark-Mode CERN Telemetry & Oscilloscope CAD 2D Renderer for Lab #42
 */
import { drawCernGridBackdrop } from '@/lib/cernVisuals';
import type {
  CharmRadResult,
  CryoQuantumResult,
  FlashResult,
  GwDetResult,
  GwObservatoryId,
  TofPetResult,
} from '@cern-x/sim-core';

export type AppliedFrontierSubTab =
  | 'flash-therapy'
  | 'tof-pet'
  | 'charm-rad'
  | 'cryo-quantum'
  | 'gw-interferometer';

export interface AppliedRenderState {
  tab: AppliedFrontierSubTab;
  t: number;
  // FLASH
  doseGy: number;
  doseRateGyS: number;
  flashRes: FlashResult;
  // ToF-PET
  coincidencePs: number;
  ringDiameterCm: number;
  petRes: TofPetResult;
  // CHARM
  fluxLog10: number;
  alShieldMm: number;
  tmrEnabled: boolean;
  charmRes: CharmRadResult;
  // Cryo-Quantum
  physicalQubits: number;
  gateErrorPct: number;
  codeDistD: number;
  cryoRes: CryoQuantumResult;
  // GW
  gwObs: GwObservatoryId;
  m1Solar: number;
  m2Solar: number;
  gwDistMpc: number;
  gwRes: GwDetResult;
}

const FONT_MONO = '600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
const FONT_LABEL = '700 11px system-ui, -apple-system, sans-serif';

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

function drawBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, tint: string) {
  drawCernGridBackdrop(ctx, w, h, {
    accentColor: 'rgba(0, 229, 255, 0.06)',
    bgInner: '#091426',
    bgOuter: '#040812',
    gridStep: 28,
  });

  const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.45, Math.max(w, h) * 0.58);
  g.addColorStop(0, tint);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(8, 8, w - 16, h - 16);
}

function drawPill(ctx: CanvasRenderingContext2D, x: number, y: number, txt: string, col: string) {
  ctx.save();
  ctx.font = FONT_MONO;
  const tw = ctx.measureText(txt).width;
  const bw = tw + 14;
  ctx.fillStyle = 'rgba(4, 8, 18, 0.94)';
  ctx.fillRect(x - bw / 2, y - 10, bw, 20);
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x - bw / 2, y - 10, bw, 20);
  ctx.fillStyle = col;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, x, y + 0.5);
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

export function renderAppliedFrontierFrame(ctx: CanvasRenderingContext2D, w: number, h: number, s: AppliedRenderState) {
  if (s.tab === 'flash-therapy') {
    const col = s.flashRes.isFlashRegime ? '#34D399' : '#38BDF8';
    drawBackdrop(ctx, w, h, s.flashRes.isFlashRegime ? 'rgba(52, 211, 153, 0.14)' : 'rgba(56, 189, 248, 0.12)');
    // Left: CERN CLIC/Linac FLASH Electron/Proton Beam hitting Tumor while sparing Healthy Cell Envelope
    const cy = (h - 52) * 0.5;
    ctx.strokeStyle = col;
    ctx.lineWidth = s.flashRes.isFlashRegime ? 10 : 4;
    ctx.beginPath();
    ctx.moveTo(40, cy);
    ctx.lineTo(w * 0.34, cy);
    ctx.stroke();
    // Healthy tissue ring (glows emerald when FLASH spared!)
    ctx.fillStyle = s.flashRes.isFlashRegime ? 'rgba(52, 211, 153, 0.18)' : 'rgba(251, 113, 133, 0.22)';
    ctx.strokeStyle = s.flashRes.isFlashRegime ? '#34D399' : '#FB7185';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(w * 0.32, cy, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Target tumor core
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.arc(w * 0.32, cy, 22 + Math.sin(s.t * 4) * 2, 0, Math.PI * 2);
    ctx.fill();
    drawPill(ctx, w * 0.28, 30, s.flashRes.isFlashRegime ? `FLASH ACTIVE (${s.doseRateGyS} Gy/s)` : `CONVENTIONAL (${s.doseRateGyS} Gy/s)`, col);

    // Right: TCP vs Healthy Complication Curves
    const px = w * 0.5, pw = w * 0.45, py = 56, ph = h - 128;
    roundRect(ctx, px, py, pw, ph, 14);
    ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.28)';
    ctx.stroke();
    ctx.fillStyle = '#E2E8F0';
    ctx.font = FONT_LABEL;
    ctx.fillText('TUMOR CONTROL vs HEALTHY SPARING', px + 18, py + 26);

    const bars = [
      { label: 'Tumor Control (TCP)', val: s.flashRes.tumorControlPct, c: '#38BDF8', y: py + 76 },
      { label: 'Healthy Tissue Risk (NTCP)', val: s.flashRes.healthyComplicationPct, c: s.flashRes.isFlashRegime ? '#34D399' : '#FB7185', y: py + 148 },
    ];
    bars.forEach((b) => {
      ctx.fillStyle = '#CBD5E1';
      ctx.font = FONT_MONO;
      ctx.fillText(`${b.label}: ${b.val.toFixed(1)}%`, px + 22, b.y);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(px + 22, b.y + 10, pw - 44, 22);
      ctx.fillStyle = b.c;
      ctx.fillRect(px + 22, b.y + 10, ((pw - 44) * Math.min(100, b.val)) / 100, 22);
    });
    drawFooter(ctx, w, h, `Dose = ${s.doseGy} Gy @ ${s.doseRateGyS} Gy/s  ·  Normal Tissue Sparing = ${s.flashRes.normalTissueSparingPct}%  ·  ${s.flashRes.status}`, col);
    return;
  }

  if (s.tab === 'tof-pet') {
    const col = s.coincidencePs <= 120 ? '#34D399' : '#22D3EE';
    drawBackdrop(ctx, w, h, 'rgba(34, 211, 238, 0.12)');
    const cx = w * 0.34, cy = (h - 52) * 0.5, rad = 98;
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();

    // Back-to-back 511 keV annihilation photons + ToF uncertainty segment Delta-x
    const ang = s.t * 0.5;
    const tx = cx + Math.cos(ang) * 28;
    const ty = cy + Math.sin(ang) * 28;
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(ang) * rad, cy - Math.sin(ang) * rad);
    ctx.lineTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
    ctx.stroke();

    const errPx = Math.min(68, Math.max(5, s.petRes.spatialLocalizationMm * 0.75));
    ctx.strokeStyle = col;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(tx - Math.cos(ang) * errPx * 0.5, ty - Math.sin(ang) * errPx * 0.5);
    ctx.lineTo(tx + Math.cos(ang) * errPx * 0.5, ty + Math.sin(ang) * errPx * 0.5);
    ctx.stroke();
    drawPill(ctx, cx, 30, `Δx = ${s.petRes.spatialLocalizationMm.toFixed(1)} mm (${s.coincidencePs} ps)`, col);

    const px = w * 0.57, pw = w * 0.38, py = 66, ph = h - 140;
    roundRect(ctx, px, py, pw, ph, 14);
    ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.stroke();
    ctx.fillStyle = '#E2E8F0';
    ctx.font = FONT_LABEL;
    ctx.fillText('CERN SiPM ToF-PET GAIN', px + 18, py + 28);
    ctx.fillStyle = col;
    ctx.font = '800 30px system-ui, sans-serif';
    ctx.fillText(`${s.petRes.effectiveSensitivityBoost.toFixed(1)}× Gain`, px + 18, py + 82);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = FONT_MONO;
    ctx.fillText(`SNR Boost: ${s.petRes.snrGainFactor.toFixed(2)}×`, px + 18, py + 122);
    ctx.fillText(`Ring Ø: ${s.ringDiameterCm} cm`, px + 18, py + 146);
    drawFooter(ctx, w, h, `Δt = ${s.coincidencePs} ps  ·  Localization Δx = ${s.petRes.spatialLocalizationMm.toFixed(1)} mm  ·  ${s.petRes.status}`, col);
    return;
  }

  if (s.tab === 'charm-rad') {
    const ok = s.charmRes.status !== 'HIGH SEU CORRUPTION RISK!';
    const col = s.charmRes.status === 'SPACE-QUALIFIED RAD-HARD' ? '#34D399' : ok ? '#FBBF24' : '#FB7185';
    drawBackdrop(ctx, w, h, ok ? 'rgba(52, 211, 153, 0.12)' : 'rgba(244, 63, 94, 0.15)');

    // Shielding Slab + Triple Modular Redundancy CPU Cores
    const sx = w * 0.28, cy = (h - 52) * 0.5;
    const shieldW = Math.max(4, s.alShieldMm * 1.4);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(sx - shieldW * 0.5, cy - 88, shieldW, 176);

    for (let i = 0; i < 12; i++) {
      const prog = (s.t * 0.8 + i / 12) % 1;
      const rx = 36 + prog * (w * 0.42);
      const ry = cy - 70 + ((i * 29) % 140);
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const coreCount = s.tmrEnabled ? 3 : 1;
    for (let c = 0; c < coreCount; c++) {
      const yy = cy - (coreCount === 3 ? 52 : 0) + c * 52;
      roundRect(ctx, w * 0.56, yy - 18, 170, 36, 8);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.font = FONT_MONO;
      ctx.fillText(s.tmrEnabled ? `TMR CORE #${c + 1} [OK]` : 'SINGLE CPU CORE', w * 0.58, yy + 4);
    }
    drawPill(ctx, w * 0.5, 30, s.charmRes.status, col);
    drawFooter(ctx, w, h, `Flux = 10^${s.fluxLog10.toFixed(1)}/cm²s  ·  Al = ${s.alShieldMm} mm  ·  Effective Errors/Day = ${s.charmRes.tmrFailureRatePerDay.toFixed(2)}`, col);
    return;
  }

  if (s.tab === 'cryo-quantum') {
    const col = s.cryoRes.thermalMarginOk && s.cryoRes.belowThreshold ? '#34D399' : '#FB7185';
    drawBackdrop(ctx, w, h, 'rgba(56, 189, 248, 0.12)');
    // Left: 4-Stage Dilution Refrigerator Chandelier (50K -> 4K -> 800mK -> 15mK MXC)
    const cx = w * 0.28;
    const stages = [
      { y: 78, r: 92, lbl: '50 K Radiation Shield', c: '#FBBF24' },
      { y: 142, r: 74, lbl: '4 K Pulse Tube Stage', c: '#38BDF8' },
      { y: 206, r: 58, lbl: '800 mK Still Plate', c: '#A855F7' },
      { y: 272, r: 44, lbl: `${s.cryoRes.mxcTempMk.toFixed(1)} mK QPU MXC`, c: col },
    ];
    stages.forEach((st, idx) => {
      roundRect(ctx, cx - st.r, st.y, st.r * 2, 16, 6);
      ctx.fillStyle = st.c;
      ctx.fill();
      ctx.fillStyle = '#E2E8F0';
      ctx.font = FONT_MONO;
      ctx.fillText(st.lbl, cx + st.r + 10, st.y + 12);
      if (idx < stages.length - 1) {
        ctx.strokeStyle = 'rgba(148,163,184,0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - st.r * 0.5, st.y + 16);
        ctx.lineTo(cx - stages[idx + 1].r * 0.5, stages[idx + 1].y);
        ctx.moveTo(cx + st.r * 0.5, st.y + 16);
        ctx.lineTo(cx + stages[idx + 1].r * 0.5, stages[idx + 1].y);
        ctx.stroke();
      }
    });
    drawPill(ctx, cx, 30, `QUBITS = ${s.physicalQubits} · CODE d = ${s.codeDistD}`, col);

    // Right: Logical Error Suppression Summary
    const px = w * 0.56, pw = w * 0.39, py = 68, ph = h - 140;
    roundRect(ctx, px, py, pw, ph, 14);
    ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.stroke();
    ctx.fillStyle = '#E2E8F0';
    ctx.font = FONT_LABEL;
    ctx.fillText('SURFACE CODE LOGICAL P_L', px + 18, py + 28);
    ctx.fillStyle = col;
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText(s.cryoRes.logicalErrorRate.toExponential(1), px + 18, py + 82);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = FONT_MONO;
    ctx.fillText(`MXC Load: ${s.cryoRes.mxcHeatLoadUw.toFixed(0)} μW`, px + 18, py + 124);
    ctx.fillText(`Gate Error p: ${s.gateErrorPct.toFixed(2)}% (Th 1.0%)`, px + 18, py + 148);
    drawFooter(ctx, w, h, s.cryoRes.status, col);
    return;
  }

  // gw-interferometer
  const col = s.gwRes.inBand && s.gwRes.snrEstimate >= 8 ? '#34D399' : '#FBBF24';
  drawBackdrop(ctx, w, h, 'rgba(168, 85, 247, 0.13)');
  // Left: Orbiting Binary Black Holes + Rippling Spacetime Metric
  const bx = w * 0.25, by = (h - 52) * 0.5;
  for (let ring = 1; ring <= 4; ring++) {
    ctx.strokeStyle = `rgba(168, 85, 247, ${0.42 - ring * 0.08})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(bx, by, ring * 26 + ((s.t * 25) % 24), (ring * 26 + ((s.t * 25) % 24)) * 0.72, s.t * 0.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  const orb = s.t * 3.2;
  ctx.fillStyle = '#020617';
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.5;
  for (const sign of [1, -1]) {
    ctx.beginPath();
    ctx.arc(bx + Math.cos(orb) * 26 * sign, by + Math.sin(orb) * 18 * sign, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  drawPill(ctx, bx, 30, `CHIRP MASS M_c = ${s.gwRes.chirpMassSolar.toFixed(1)} M☉`, '#A855F7');

  // Right: Gravitational-Wave Chirp Strain h(t)
  const px = w * 0.48, pw = w * 0.47, py = 56, ph = h - 128;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.84)';
  ctx.fill();
  ctx.strokeStyle = col;
  ctx.stroke();
  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.fillText(`CHIRP STRAIN h(t) · ${s.gwObs.toUpperCase()} · SNR = ${s.gwRes.snrEstimate.toFixed(1)}`, px + 16, py + 26);

  const ax = px + 24, ay = py + 50, aw = pw - 44, ah = ph - 82;
  const mid = ay + ah * 0.5;
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i <= 110; i++) {
    const u = i / 110;
    const env = u < 0.82 ? Math.pow(0.15 + u, 2.2) : Math.exp(-(u - 0.82) * 22) * 0.95;
    const phase = Math.pow(u * 4.5, 2.4) * 3.5 - s.t * 5;
    const xx = ax + u * aw;
    const yy = mid + Math.sin(phase) * env * (ah * 0.44);
    if (i === 0) ctx.moveTo(xx, yy);
    else ctx.lineTo(xx, yy);
  }
  ctx.stroke();

  drawFooter(ctx, w, h, `f_ISCO = ${s.gwRes.iscoFreqHz < 0.1 ? s.gwRes.iscoFreqHz.toExponential(1) : s.gwRes.iscoFreqHz.toFixed(1)} Hz  ·  h₀ = ${s.gwRes.peakStrainH.toExponential(1)}  ·  ${s.gwRes.status}`, col);
}
