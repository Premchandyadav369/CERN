/**
 * PARTON High-Craft Dark-Mode CERN Telemetry & Oscilloscope CAD Renderer for Lab #42
 * Covers: FLASH Radiotherapy, ToF-PET/MRI, CHARM Space Rad, Cryo-Quantum Stack, LIGO/LISA/ET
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
  doseGy: number;
  doseRateGyS: number;
  flashRes: FlashResult;
  coincidencePs: number;
  ringDiameterCm: number;
  petRes: TofPetResult;
  fluxLog10: number;
  alShieldMm: number;
  tmrEnabled: boolean;
  charmRes: CharmRadResult;
  physicalQubits: number;
  gateErrorPct: number;
  codeDistD: number;
  cryoRes: CryoQuantumResult;
  gwObs: GwObservatoryId;
  m1Solar: number;
  m2Solar: number;
  gwDistMpc: number;
  gwRes: GwDetResult;
}

const FONT_MONO = '600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
const FONT_HDR = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';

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

export function renderAppliedFrontierFrame(ctx: CanvasRenderingContext2D, w: number, h: number, s: AppliedRenderState) {
  const topY = 14, botH = h - 56;

  // =========================================================================
  // 1. FLASH ULTRA-HIGH DOSE RADIOTHERAPY
  // =========================================================================
  if (s.tab === 'flash-therapy') {
    const isFlash = s.flashRes.isFlashRegime;
    const col = isFlash ? '#00FF66' : '#00E5FF';
    drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: isFlash ? '#061A1B' : '#081426', bgOuter: '#03060D', gridStep: 26, showScanlines: true });

    const splitX = Math.round(w * 0.48);
    drawPanel(ctx, 14, topY, splitX - 20, botH, 'CLIC / LINAC FLASH BEAM & CELLULAR SPARING', col);
    const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
    const cy = ly + lh * 0.5;
    const tx = lx + lw * 0.62;

    // Healthy tissue envelope (glows emerald when oxygen depletion spares healthy cells!)
    drawAdditiveGlowDot(ctx, tx, cy, 78, isFlash ? '0, 255, 102' : '255, 0, 85', 0.22);
    ctx.strokeStyle = isFlash ? '#00FF66' : '#FF0055';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tx, cy, 62, 0, Math.PI * 2);
    ctx.stroke();

    // High-energy electron/proton beam pulse stream
    const beamPts = Array.from({ length: 24 }, (_, i) => ({
      x: lx + 14 + (i / 23) * (tx - lx - 14),
      y: cy + Math.sin(i * 0.7 - s.t * 14) * (isFlash ? 3.5 : 1.5),
    }));
    drawPhosphorCurve(ctx, beamPts, col, isFlash ? 4.8 : 2.2, 0.95);
    for (let p = 0; p < 5; p++) {
      const px = lx + 16 + ((s.t * 160 + p * 38) % Math.max(40, tx - lx - 20));
      drawAdditiveGlowDot(ctx, px, cy, isFlash ? 11 : 6, isFlash ? '0,255,102' : '0,229,255', 0.9);
    }

    // Tumor core sphere
    drawShadedSphere(ctx, tx, cy, 20 + Math.sin(s.t * 3.5) * 1.5, '#FF0055', '#FECDD3', '#FF0055');
    drawCanvasTag(ctx, tx, cy, 'TUMOR', '#FFFFFF', 'center');
    drawCanvasTag(ctx, lx + lw * 0.5, ly + 14, isFlash ? `FLASH ACTIVE (${s.doseRateGyS} Gy/s)` : `CONVENTIONAL (${s.doseRateGyS} Gy/s)`, col, 'center', col);
    drawCanvasTag(ctx, tx, ly + lh - 14, isFlash ? `HEALTHY SPARED: -${s.flashRes.normalTissueSparingPct}% TOXICITY` : 'HIGH NORMAL O₂ RADICAL DAMAGE', isFlash ? '#00FF66' : '#FF0055', 'center');

    // Right Panel: Calibrated TCP vs NTCP Dose-Response Sigmoid Curves
    const rpX = splitX + 4, rpW = w - rpX - 14;
    drawPanel(ctx, rpX, topY, rpW, botH, 'SIGMOID DOSE RESPONSE: TCP vs HEALTHY NTCP', '#00E5FF');
    const ax = rpX + 46, ay = topY + 46, aw = rpW - 62, ah = botH - 96;
    drawAxisChartFrame(
      ctx,
      ax,
      ay,
      aw,
      ah,
      [
        { frac: 0, label: '5 Gy' },
        { frac: 0.5, label: '20 Gy' },
        { frac: 1, label: '35 Gy' },
      ],
      [
        { frac: 0, label: '0%' },
        { frac: 0.5, label: '50%' },
        { frac: 1, label: '100%' },
      ],
      'Delivered Tumor Dose (Gy)',
      'Prob %'
    );

    const tcpPts = Array.from({ length: 40 }, (_, i) => {
      const d = 5 + (i / 39) * 30;
      const tcp = 100 / (1 + Math.exp(-(d - 15) / 3.2));
      return { x: ax + (i / 39) * aw, y: ay + ah - (tcp / 100) * ah };
    });
    const ntcpPts = Array.from({ length: 40 }, (_, i) => {
      const d = 5 + (i / 39) * 30;
      const base = 100 / (1 + Math.exp(-(d - 18) / 3.5));
      const spared = base * (1 - s.flashRes.normalTissueSparingPct / 100);
      return { x: ax + (i / 39) * aw, y: ay + ah - (spared / 100) * ah };
    });
    drawPhosphorCurve(ctx, tcpPts, '#00E5FF', 2.4, 0.95);
    drawPhosphorCurve(ctx, ntcpPts, isFlash ? '#00FF66' : '#FF0055', 2.4, 0.95);

    const dx = ax + ((s.doseGy - 5) / 30) * aw;
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = '#FFE600';
    ctx.beginPath();
    ctx.moveTo(dx, ay);
    ctx.lineTo(dx, ay + ah);
    ctx.stroke();
    ctx.restore();
    drawShadedSphere(ctx, dx, ay + ah - (s.flashRes.tumorControlPct / 100) * ah, 4.5, '#00E5FF');
    drawShadedSphere(ctx, dx, ay + ah - (s.flashRes.healthyComplicationPct / 100) * ah, 4.5, isFlash ? '#00FF66' : '#FF0055');

    drawLegendItem(ctx, ax + 6, topY + 34, '#00E5FF', 'Tumor Control (TCP)');
    drawLegendItem(ctx, ax + 132, topY + 34, isFlash ? '#00FF66' : '#FF0055', 'Healthy Risk (NTCP)');
    drawFooter(ctx, w, h, `Dose = ${s.doseGy} Gy @ ${s.doseRateGyS} Gy/s  ·  TCP = ${s.flashRes.tumorControlPct.toFixed(1)}%  ·  NTCP = ${s.flashRes.healthyComplicationPct.toFixed(1)}%  ·  ${s.flashRes.status}`, col);
    return;
  }

  // =========================================================================
  // 2. TIME-OF-FLIGHT PET / MRI SCANNER
  // =========================================================================
  if (s.tab === 'tof-pet') {
    const col = s.coincidencePs <= 120 ? '#00FF66' : '#00E5FF';
    drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: '#071426', bgOuter: '#03060D', gridStep: 26, showScanlines: true });
    const splitX = Math.round(w * 0.48);

    drawPanel(ctx, 14, topY, splitX - 20, botH, '511 keV ANNIHILATION RING & ToF LOR WINDOW', col);
    const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
    const cx = lx + lw * 0.5, cy = ly + lh * 0.5;
    const rad = Math.min(lw, lh) * 0.36;

    // Segmented SiPM Crystal Scintillator Ring (24 blocks)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? '#1E3A5F' : '#0F2540';
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 1;
      ctx.fillRect(-5, -4, 10, 8);
      ctx.strokeRect(-5, -4, 10, 8);
      ctx.restore();
    }

    // Active back-to-back 511 keV photon tracks + uncertainty Δx segment
    const ang = s.t * 0.45;
    const vx = cx + Math.cos(ang + 0.6) * 20;
    const vy = cy + Math.sin(ang + 0.6) * 16;
    const x1 = cx + Math.cos(ang) * (rad - 6), y1 = cy + Math.sin(ang) * (rad - 6);
    const x2 = cx - Math.cos(ang) * (rad - 6), y2 = cy - Math.sin(ang) * (rad - 6);
    drawPhosphorCurve(ctx, [{ x: x1, y: y1 }, { x: x2, y: y2 }], '#FFE600', 1.6, 0.85);
    drawAdditiveGlowDot(ctx, x1, y1, 10, '255, 230, 0', 0.9);
    drawAdditiveGlowDot(ctx, x2, y2, 10, '255, 230, 0', 0.9);

    const errPx = Math.min(rad * 1.1, Math.max(6, s.petRes.spatialLocalizationMm * 0.72));
    drawPhosphorCurve(
      ctx,
      [
        { x: vx - Math.cos(ang) * errPx * 0.5, y: vy - Math.sin(ang) * errPx * 0.5 },
        { x: vx + Math.cos(ang) * errPx * 0.5, y: vy + Math.sin(ang) * errPx * 0.5 },
      ],
      col,
      4.5,
      0.95
    );
    drawAdditiveGlowDot(ctx, vx, vy, 12, '255, 0, 85', 0.9);
    drawCanvasTag(ctx, cx, ly + 14, `Δx = ${s.petRes.spatialLocalizationMm.toFixed(1)} mm (${s.coincidencePs} ps)`, col, 'center', col);

    // Right Panel: Sensitivity Gain Curve vs Coincidence Timing Resolution (30..500 ps)
    const rpX = splitX + 4, rpW = w - rpX - 14;
    drawPanel(ctx, rpX, topY, rpW, botH, 'ToF EFFECTIVE SENSITIVITY GAIN (D / Δx)', '#00FF66');
    const ax = rpX + 46, ay = topY + 46, aw = rpW - 62, ah = botH - 96;
    drawAxisChartFrame(
      ctx,
      ax,
      ay,
      aw,
      ah,
      [
        { frac: 0, label: '30 ps' },
        { frac: 0.5, label: '265 ps' },
        { frac: 1, label: '500 ps' },
      ],
      [
        { frac: 0, label: '0×' },
        { frac: 0.5, label: '90×' },
        { frac: 1, label: '180×' },
      ],
      'Coincidence Timing Resolution Δt (ps)',
      'Gain ×'
    );

    const gPts = Array.from({ length: 44 }, (_, i) => {
      const ps = 30 + (i / 43) * 470;
      const dxMm = (299.792e9 * ps * 1e-12) / 2;
      const gain = Math.min(180, (s.ringDiameterCm * 10) / dxMm);
      return { x: ax + (i / 43) * aw, y: ay + ah - (gain / 180) * ah };
    });
    drawPhosphorCurve(ctx, gPts, '#00FF66', 2.4, 0.95);
    const curX = ax + ((s.coincidencePs - 30) / 470) * aw;
    const curY = ay + ah - (Math.min(180, s.petRes.effectiveSensitivityBoost) / 180) * ah;
    drawAdditiveGlowDot(ctx, curX, curY, 12, '255, 230, 0', 0.95);
    drawShadedSphere(ctx, curX, curY, 4.5, '#FFE600');

    drawFooter(ctx, w, h, `Δt = ${s.coincidencePs} ps  ·  Δx = ${s.petRes.spatialLocalizationMm.toFixed(1)} mm  ·  SNR = ${s.petRes.snrGainFactor.toFixed(2)}×  ·  Gain = ${s.petRes.effectiveSensitivityBoost.toFixed(1)}×`, col);
    return;
  }

  // =========================================================================
  // 3. CHARM SPACE-ELECTRONICS RADIATION HARDENING
  // =========================================================================
  if (s.tab === 'charm-rad') {
    const ok = s.charmRes.status !== 'HIGH SEU CORRUPTION RISK!';
    const col = s.charmRes.status === 'SPACE-QUALIFIED RAD-HARD' ? '#00FF66' : ok ? '#FFE600' : '#FF0055';
    drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: ok ? '#071724' : '#1E0A14', bgOuter: '#03060D', gridStep: 26, showScanlines: true });
    const splitX = Math.round(w * 0.56);

    drawPanel(ctx, 14, topY, splitX - 20, botH, 'MIXED PROTON/NEUTRON BEAM & TMR VOTING ARRAY', col);
    const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
    const cy = ly + lh * 0.5;
    const sx = lx + lw * 0.36;
    const shieldW = Math.max(6, s.alShieldMm * 1.4);

    // Aluminum Shield Slab with hatching
    ctx.fillStyle = 'rgba(100, 116, 139, 0.65)';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.6;
    ctx.fillRect(sx - shieldW * 0.5, ly + 28, shieldW, lh - 56);
    ctx.strokeRect(sx - shieldW * 0.5, ly + 28, shieldW, lh - 56);
    drawCanvasTag(ctx, sx, ly + 14, `${s.alShieldMm} mm Al SHIELD`, '#CBD5E1', 'center');

    // Incoming radiation particles attenuated across slab
    for (let i = 0; i < 16; i++) {
      const prog = (s.t * 0.72 + i / 16) % 1;
      const rx = lx + 12 + prog * (lw - 32);
      const ry = ly + 42 + ((i * 37) % Math.max(40, lh - 84));
      const stopped = rx > sx && (i % 10) < Math.min(9, Math.round(s.alShieldMm / 2.6));
      if (!stopped) {
        drawAdditiveGlowDot(ctx, rx, ry, rx > sx ? 4.5 : 7, '255, 0, 85', 0.85);
      }
    }

    // Triple Modular Redundancy CPU Cores + Majority Voter Node
    const coreX = lx + lw * 0.56, voterX = lx + lw - 42;
    const nCores = s.tmrEnabled ? 3 : 1;
    for (let c = 0; c < nCores; c++) {
      const yy = cy + (nCores === 3 ? (c - 1) * 52 : 0);
      ctx.fillStyle = 'rgba(8, 20, 38, 0.94)';
      ctx.fillRect(coreX, yy - 15, 86, 30);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(coreX, yy - 15, 86, 30);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '700 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(s.tmrEnabled ? `CORE #${c + 1}` : 'SINGLE CPU', coreX + 43, yy + 3);
      if (s.tmrEnabled) {
        ctx.strokeStyle = col;
        ctx.beginPath();
        ctx.moveTo(coreX + 86, yy);
        ctx.lineTo(voterX - 18, cy);
        ctx.stroke();
      }
    }
    if (s.tmrEnabled) {
      drawShadedSphere(ctx, voterX, cy, 17, '#00FF66', '#DCFCE7', '#00FF66');
      ctx.fillStyle = '#020617';
      ctx.font = '700 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('2/3', voterX, cy + 3);
    }

    // Right Panel: Log-Scale Daily Bit-Upset Rate Comparison Bar Chart
    const rpX = splitX + 4, rpW = w - rpX - 14;
    drawPanel(ctx, rpX, topY, rpW, botH, 'DAILY SEU UPSET RATE (LOG SCALE)', col);
    const ax = rpX + 46, ay = topY + 46, aw = rpW - 62, ah = botH - 110;
    drawAxisChartFrame(
      ctx,
      ax,
      ay,
      aw,
      ah,
      [
        { frac: 0.28, label: 'UNPROTECTED' },
        { frac: 0.72, label: 'MITIGATED' },
      ],
      [
        { frac: 0, label: '0.01' },
        { frac: 0.5, label: '10' },
        { frac: 1, label: '10⁴' },
      ],
      'Architecture',
      'SEU / day'
    );
    const logFrac = (v: number) => Math.max(0.03, Math.min(1, (Math.log10(Math.max(0.01, v)) + 2) / 6));
    const b1H = logFrac(s.charmRes.seuRatePerDay) * ah;
    const b2H = logFrac(s.charmRes.tmrFailureRatePerDay) * ah;
    ctx.fillStyle = '#FF0055';
    ctx.fillRect(ax + aw * 0.28 - 20, ay + ah - b1H, 40, b1H);
    ctx.fillStyle = col;
    ctx.fillRect(ax + aw * 0.72 - 20, ay + ah - b2H, 40, b2H);
    drawCanvasTag(ctx, ax + aw * 0.28, ay + ah - b1H - 9, `${s.charmRes.seuRatePerDay.toFixed(1)}`, '#FF0055', 'center');
    drawCanvasTag(ctx, ax + aw * 0.72, ay + ah - b2H - 9, `${s.charmRes.tmrFailureRatePerDay.toFixed(2)}`, col, 'center');

    drawFooter(ctx, w, h, `Flux = 10^${s.fluxLog10.toFixed(1)} /cm²s  ·  TID = ${s.charmRes.annualTidKrad.toFixed(1)} krad/yr  ·  ${s.charmRes.status}`, col);
    return;
  }

  // =========================================================================
  // 4. CRYO-QUANTUM COMPUTER STACK (DILUTION FRIDGE + SURFACE CODE)
  // =========================================================================
  if (s.tab === 'cryo-quantum') {
    const col = s.cryoRes.thermalMarginOk && s.cryoRes.belowThreshold ? '#00FF66' : '#FF0055';
    drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: '#071426', bgOuter: '#03060D', gridStep: 26, showScanlines: true });
    const splitX = Math.round(w * 0.48);

    // LEFT PANEL: Precision Gold-Plated Dilution Refrigerator Chandelier
    drawPanel(ctx, 14, topY, splitX - 20, botH, 'DILUTION REFRIGERATOR · 50 K → 15 mK QPU', col);
    const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
    const cx = lx + lw * 0.42;

    const stages = [
      { y: ly + 36, hw: 86, lbl: '50 K Shield', c: '#D97706', rim: '#FDE047' },
      { y: ly + 96, hw: 74, lbl: '4 K Pulse Tube', c: '#0284C7', rim: '#38BDF8' },
      { y: ly + 156, hw: 62, lbl: '800 mK Still', c: '#7C3AED', rim: '#C084FC' },
      { y: ly + 218, hw: 50, lbl: `${s.cryoRes.mxcTempMk.toFixed(1)} mK MXC`, c: col, rim: '#FFFFFF' },
    ];

    // Microwave Coax Harness Bundles pulsing downward into QPU
    for (let cxIdx = -3; cxIdx <= 3; cxIdx++) {
      const topPt = cx + cxIdx * 10;
      const botPt = cx + cxIdx * 6;
      const coaxPts = Array.from({ length: 14 }, (_, k) => {
        const u = k / 13;
        return { x: topPt + (botPt - topPt) * u + Math.sin(u * 9 + cxIdx) * 2, y: stages[0].y + u * (stages[3].y - stages[0].y) };
      });
      ctx.strokeStyle = 'rgba(255, 230, 0, 0.35)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      coaxPts.forEach((p, k) => (k === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      // Traveling microwave readout pulse
      const uPulse = (s.t * 0.55 + Math.abs(cxIdx) * 0.14) % 1;
      drawAdditiveGlowDot(ctx, topPt + (botPt - topPt) * uPulse, stages[0].y + uPulse * (stages[3].y - stages[0].y), 4.5, '0, 229, 255', 0.85);
    }

    // Gold/Cryo Plates + Labels + Thermal Support Struts
    stages.forEach((st, idx) => {
      if (idx < stages.length - 1) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx - st.hw * 0.72, st.y + 10);
        ctx.lineTo(cx - stages[idx + 1].hw * 0.72, stages[idx + 1].y);
        ctx.moveTo(cx + st.hw * 0.72, st.y + 10);
        ctx.lineTo(cx + stages[idx + 1].hw * 0.72, stages[idx + 1].y);
        ctx.stroke();
      }
      const plateGrad = ctx.createLinearGradient(cx - st.hw, st.y, cx + st.hw, st.y);
      plateGrad.addColorStop(0, '#0F172A');
      plateGrad.addColorStop(0.5, st.c);
      plateGrad.addColorStop(1, '#0F172A');
      ctx.fillStyle = plateGrad;
      ctx.strokeStyle = st.rim;
      ctx.lineWidth = 1.4;
      ctx.fillRect(cx - st.hw, st.y, st.hw * 2, 12);
      ctx.strokeRect(cx - st.hw, st.y, st.hw * 2, 12);

      drawCanvasTag(ctx, cx + st.hw + 8, st.y + 6, st.lbl, st.rim, 'left');
    });

    // Hanging QPU Chip Matrix beneath 15 mK Mixing Chamber
    const qpuY = stages[3].y + 20;
    ctx.fillStyle = '#090E1A';
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.8;
    ctx.fillRect(cx - 26, qpuY, 52, 28);
    ctx.strokeRect(cx - 26, qpuY, 52, 28);
    drawAdditiveGlowDot(ctx, cx, qpuY + 14, 18, s.cryoRes.belowThreshold ? '0, 255, 102' : '255, 0, 85', 0.55);
    for (let qi = 0; qi < 12; qi++) {
      const qx = cx - 18 + (qi % 4) * 12;
      const qy = qpuY + 6 + Math.floor(qi / 4) * 8;
      ctx.fillStyle = qi % 2 === 0 ? '#00E5FF' : col;
      ctx.fillRect(qx - 2, qy - 2, 4, 4);
    }

    // MXC Cooling Capacity Gauge Bar
    const loadFrac = Math.min(1.2, s.cryoRes.mxcHeatLoadUw / 1000);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(lx + 10, ly + lh - 18, lw - 20, 8);
    ctx.fillStyle = loadFrac <= 0.95 ? '#00FF66' : '#FF0055';
    ctx.fillRect(lx + 10, ly + lh - 18, (lw - 20) * Math.min(1, loadFrac), 8);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 8.5px monospace';
    ctx.fillText(`MXC THERMAL LOAD: ${s.cryoRes.mxcHeatLoadUw.toFixed(0)} / 1000 μW`, lx + 10, ly + lh - 22);

    // RIGHT PANEL: Log-Scale Surface Code Logical Error Rate P_L vs Distance d
    const rpX = splitX + 4, rpW = w - rpX - 14;
    drawPanel(ctx, rpX, topY, rpW, botH, 'SURFACE CODE P_L vs DISTANCE (d = 3 → 13)', '#00E5FF');
    const ax = rpX + 48, ay = topY + 46, aw = rpW - 64, ah = botH - 96;
    drawAxisChartFrame(
      ctx,
      ax,
      ay,
      aw,
      ah,
      [
        { frac: 0, label: 'd=3' },
        { frac: 0.4, label: 'd=7' },
        { frac: 1, label: 'd=13' },
      ],
      [
        { frac: 0, label: '10⁻¹⁰' },
        { frac: 0.5, label: '10⁻⁵' },
        { frac: 1, label: '10⁰' },
      ],
      'Surface Code Distance d',
      'log₁₀ P_L'
    );

    const pNorm = Math.max(0.0001, s.gateErrorPct / 100) / 0.01;
    const pts = [3, 5, 7, 9, 11, 13].map((d) => {
      const pl = Math.min(0.95, 0.1 * Math.pow(pNorm, (d + 1) / 2));
      const logPl = Math.max(-10, Math.min(0, Math.log10(Math.max(1e-12, pl))));
      return { x: ax + ((d - 3) / 10) * aw, y: ay + ah - ((logPl + 10) / 10) * ah };
    });
    drawPhosphorCurve(ctx, pts, col, 2.4, 0.95);

    const curDFrac = (s.codeDistD - 3) / 10;
    const curLogPl = Math.max(-10, Math.min(0, Math.log10(Math.max(1e-12, s.cryoRes.logicalErrorRate))));
    drawAdditiveGlowDot(ctx, ax + curDFrac * aw, ay + ah - ((curLogPl + 10) / 10) * ah, 12, '255, 230, 0', 0.95);
    drawShadedSphere(ctx, ax + curDFrac * aw, ay + ah - ((curLogPl + 10) / 10) * ah, 4.5, '#FFE600');

    drawLegendItem(ctx, ax + 6, topY + 34, col, `p = ${s.gateErrorPct.toFixed(2)}% (p_th 1.0%)`);
    drawFooter(ctx, w, h, `P_L = ${s.cryoRes.logicalErrorRate.toExponential(1)}  ·  Qubits = ${s.physicalQubits}  ·  ${s.cryoRes.status}`, col);
    return;
  }

  // =========================================================================
  // 5. GRAVITATIONAL-WAVE INTERFEROMETERS (LIGO / ET / LISA)
  // =========================================================================
  const col = s.gwRes.inBand && s.gwRes.snrEstimate >= 8 ? '#00FF66' : '#FFE600';
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.055)', bgInner: '#0A1026', bgOuter: '#03060D', gridStep: 26, showScanlines: true });
  const splitX = Math.round(w * 0.44);

  drawPanel(ctx, 14, topY, splitX - 20, botH, 'BINARY MERGER & SPACETIME RIPPLES', '#C084FC');
  const lx = 22, ly = topY + 26, lw = splitX - 36, lh = botH - 34;
  drawLuminousStarfield(ctx, lx, ly, lw, lh, s.t, 38, 61);

  const bx = lx + lw * 0.5, by = ly + lh * 0.5;
  for (let ring = 0; ring < 5; ring++) {
    const rPhase = ((s.t * 0.42 + ring / 5) % 1);
    const rr = 18 + rPhase * Math.min(lw, lh) * 0.44;
    ctx.strokeStyle = `rgba(192, 132, 252, ${Math.max(0.05, (1 - rPhase) * 0.65)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(bx, by, rr, rr * 0.7, s.t * 0.35 + ring * 0.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  const orb = s.t * 3.4;
  for (const sign of [1, -1]) {
    const px = bx + Math.cos(orb) * 24 * sign;
    const py = by + Math.sin(orb) * 16 * sign;
    drawAdditiveGlowDot(ctx, px, py, 16, '0, 229, 255', 0.45);
    ctx.fillStyle = '#000000';
    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  drawCanvasTag(ctx, bx, ly + 14, `CHIRP MASS M_c = ${s.gwRes.chirpMassSolar.toFixed(1)} M☉`, '#C084FC', 'center', '#C084FC');

  // Right Panel: Calibrated Chirp Strain Oscilloscope h(t)
  const rpX = splitX + 4, rpW = w - rpX - 14;
  drawPanel(ctx, rpX, topY, rpW, botH, `CHIRP STRAIN h(t) · ${s.gwObs.toUpperCase()} · SNR = ${s.gwRes.snrEstimate.toFixed(1)}`, col);
  const ax = rpX + 46, ay = topY + 46, aw = rpW - 62, ah = botH - 96;
  drawAxisChartFrame(
    ctx,
    ax,
    ay,
    aw,
    ah,
    [
      { frac: 0, label: 'Inspiral' },
      { frac: 0.72, label: 'Merger' },
      { frac: 1, label: 'Ringdown' },
    ],
    [
      { frac: 0, label: '-h₀' },
      { frac: 0.5, label: '0' },
      { frac: 1, label: '+h₀' },
    ],
    'Merger Phase Time',
    'Strain h(t)'
  );
  const mid = ay + ah * 0.5;
  const chirpPts = Array.from({ length: 120 }, (_, i) => {
    const u = i / 119;
    const env = u < 0.76 ? Math.pow(0.14 + u, 2.2) : Math.exp(-(u - 0.76) * 20) * 0.96;
    const phase = Math.pow(u * 4.6, 2.4) * 3.5 - s.t * 5;
    return { x: ax + u * aw, y: mid + Math.sin(phase) * env * (ah * 0.45) };
  });
  drawPhosphorCurve(ctx, chirpPts, col, 2.1, 0.95);

  drawFooter(ctx, w, h, `f_ISCO = ${s.gwRes.iscoFreqHz < 0.1 ? s.gwRes.iscoFreqHz.toExponential(1) : s.gwRes.iscoFreqHz.toFixed(1)} Hz  ·  h₀ = ${s.gwRes.peakStrainH.toExponential(1)}  ·  ${s.gwRes.status}`, col);
}
