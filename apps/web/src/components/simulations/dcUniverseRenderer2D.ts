import type {
  AquamanTrenchResult,
  BatmanCapeResult,
  CyborgBoomResult,
  DcTechId,
  DrManhattanResult,
  FlashImpResult,
  GreenLanternResult,
  KryptoniteResult,
  SupermanSolarResult,
  WonderWomanResult,
} from '@cern-x/sim-core';
import {
  drawAdditiveGlowDot,
  drawAxisChartFrame,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  drawShadedSphere,
  drawVectorArrow,
} from '@/lib/cernVisuals';

export interface DcRenderInput {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  t: number;
  tab: DcTechId;
  flash: FlashImpResult;
  flashBetaPct: number;
  superman: SupermanSolarResult;
  starTempK: number;
  batman: BatmanCapeResult;
  batRigidPct: number;
  lantern: GreenLanternResult;
  lanternForceN: number;
  cyborg: CyborgBoomResult;
  aquaman: AquamanTrenchResult;
  aquaDepthM: number;
  wonder: WonderWomanResult;
  manhattan: DrManhattanResult;
  kryptonite: KryptoniteResult;
  kryptPbCm: number;
}

const THEME: Record<DcTechId, { accent: string; sub: string; bg: string; glow: string }> = {
  'flash-imp': { accent: '#FFE600', sub: '#FF1744', bg: '#16070D', glow: '255, 23, 68' },
  'superman-solar': { accent: '#60A5FA', sub: '#FBBF24', bg: '#08152B', glow: '251, 191, 36' },
  'batman-cape': { accent: '#FBBF24', sub: '#94A3B8', bg: '#0A0D13', glow: '251, 191, 36' },
  'green-lantern': { accent: '#22C55E', sub: '#86EFAC', bg: '#04170B', glow: '34, 197, 94' },
  'cyborg-boom': { accent: '#C084FC', sub: '#38BDF8', bg: '#110820', glow: '192, 132, 252' },
  'aquaman-trench': { accent: '#06B6D4', sub: '#FBBF24', bg: '#02131F', glow: '6, 182, 212' },
  'wonder-woman': { accent: '#FACC15', sub: '#EF4444', bg: '#180B07', glow: '250, 204, 21' },
  'dr-manhattan': { accent: '#38BDF8', sub: '#E0F2FE', bg: '#041324', glow: '56, 189, 248' },
  'kryptonite-decay': { accent: '#4ADE80', sub: '#A3E635', bg: '#041708', glow: '74, 222, 128' },
};

function drawCadFrame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, title: string, accent: string) {
  ctx.fillStyle = 'rgba(3, 9, 20, 0.78)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = `${accent}55`;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  // Blueprint corner brackets
  const b = 7;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + b); ctx.lineTo(x, y); ctx.lineTo(x + b, y);
  ctx.moveTo(x + w - b, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + b);
  ctx.moveTo(x, y + h - b); ctx.lineTo(x, y + h); ctx.lineTo(x + b, y + h);
  ctx.moveTo(x + w - b, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - b);
  ctx.stroke();
  // Header hairline
  ctx.strokeStyle = `${accent}26`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 21); ctx.lineTo(x + w - 8, y + 21);
  ctx.stroke();
  drawCanvasTag(ctx, x + 9, y + 14, title, accent, 'left');
}

function fillCurveArea(ctx: CanvasRenderingContext2D, pts: { x: number; y: number }[], baseY: number, rgba: string) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.fillStyle = rgba;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, baseY);
  for (const p of pts) ctx.lineTo(p.x, p.y);
  ctx.lineTo(pts[pts.length - 1].x, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRefDashedLine(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, label?: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.setLineDash([]);
  if (label) drawCanvasTag(ctx, x2 - 4, y2 - 4, label, color, 'right');
  ctx.restore();
}

function drawLightningArc(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, segs: number, amp: number, seed: number, color: string, width = 1.8) {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const j = i === 0 || i === segs ? 0 : Math.sin(seed * 7.3 + i * 19.1) * amp * Math.sin(u * Math.PI);
    pts.push({ x: x1 + (x2 - x1) * u, y: y1 + (y2 - y1) * u + j });
  }
  drawPhosphorCurve(ctx, pts, color, width, 0.92);
}

export function renderDcUniverseFrame(input: DcRenderInput): void {
  const { ctx, w, h, t, tab } = input;
  const th = THEME[tab];
  drawCernGridBackdrop(ctx, w, h, {
    accentColor: `rgba(${th.glow}, 0.08)`,
    bgInner: th.bg,
    bgOuter: '#020408',
    gridStep: 24,
    showScanlines: true,
  });

  const pad = 14, stripH = 30;
  const panelY = pad, panelH = h - pad * 2 - stripH - 8;
  const leftW = Math.round((w - pad * 3) * 0.52);
  const rightX = pad * 2 + leftW, rightW = w - rightX - pad;
  const lcx = pad + leftW * 0.5, lcy = panelY + panelH * 0.54;
  const ax = rightX + 44, ay = panelY + 38, aw = rightW - 60, ah = panelH - 72;

  let status = '';

  if (tab === 'flash-imp') {
    const { flash, flashBetaPct } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'FLASH · RELATIVISTIC PLASMA WAKE & IMP', th.accent);
    // Lorentz-contracted background grid lines rushing past
    for (let i = 0; i < 8; i++) {
      const gx = pad + leftW - (((t * (180 + flashBetaPct * 3.8) + i * 44) % (leftW - 20)) + 10);
      ctx.strokeStyle = 'rgba(255, 23, 68, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx, panelY + 26); ctx.lineTo(gx, panelY + panelH - 22); ctx.stroke();
    }
    // Bow shock Mach cone around runner
    const shockAng = Math.max(0.22, 1.05 - flash.beta * 0.8);
    const tipX = lcx + 68, tipY = lcy;
    drawPhosphorCurve(ctx, [{ x: tipX, y: tipY }, { x: pad + 18, y: tipY - Math.tan(shockAng) * 140 }], 'rgba(255, 230, 0, 0.45)', 1.5);
    drawPhosphorCurve(ctx, [{ x: tipX, y: tipY }, { x: pad + 18, y: tipY + Math.tan(shockAng) * 140 }], 'rgba(255, 230, 0, 0.45)', 1.5);
    // Multi-strand Speed Force lightning wake
    for (let s = 0; s < 5; s++) {
      const y0 = tipY + (s - 2) * 13;
      drawLightningArc(ctx, pad + 20, y0 + Math.sin(t * 6 + s) * 8, tipX - 6, tipY, 14, 11 + s * 2, t * 5 + s * 2.3, s % 2 ? '#FFE600' : '#FF1744', s === 2 ? 2.6 : 1.5);
    }
    // Relativistic trailing afterimages
    for (let g = 3; g >= 1; g--) {
      ctx.globalAlpha = 0.22 / g;
      drawShadedSphere(ctx, tipX - g * 24, tipY, 12, '#FF1744');
    }
    ctx.globalAlpha = 1;
    // Glowing crest sphere + angular lightning emblem
    drawAdditiveGlowDot(ctx, tipX, tipY, 34, '255, 230, 0', 0.88);
    drawShadedSphere(ctx, tipX, tipY, 15, '#FF1744', '#FEF08A', '#7F1D1D');
    ctx.fillStyle = '#FFE600';
    ctx.beginPath();
    ctx.moveTo(tipX + 2, tipY - 9); ctx.lineTo(tipX - 5, tipY + 1); ctx.lineTo(tipX + 0.5, tipY + 1);
    ctx.lineTo(tipX - 2, tipY + 9); ctx.lineTo(tipX + 5.5, tipY - 1); ctx.lineTo(tipX - 0.5, tipY - 1);
    ctx.closePath(); ctx.fill();
    drawCanvasTag(ctx, pad + 14, panelY + panelH - 12, `τ/t = ${flash.timeDilationFrac.toFixed(3)} · p = ${flash.punchMomentumNsec.toExponential(1)} N·s`, '#FFE600', 'left');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'RELATIVISTIC E = (γ−1)mc² (PJ) vs β', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0.1c' }, { frac: 0.5, label: '0.55c' }, { frac: 1, label: '0.999c' }], [{ frac: 0, label: '0' }, { frac: 0.5, label: '1000' }, { frac: 1, label: '2000 PJ' }], 'Speed β = v/c', 'PJ');
    const pts = Array.from({ length: 38 }, (_, i) => {
      const b = 0.05 + (i / 37) * 0.949;
      const e = ((1 / Math.sqrt(1 - b * b) - 1) * 0.65 * 299792458 ** 2) / 1e15;
      return { x: ax + (b / 0.999) * aw, y: ay + ah - Math.min(1, e / 2000) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(255, 23, 68, 0.14)');
    drawPhosphorCurve(ctx, pts, '#FFE600', 2.5);
    const mx = ax + (flash.beta / 0.999) * aw;
    const my = ay + ah - Math.min(1, flash.relativisticEnergyPj / 2000) * ah;
    drawRefDashedLine(ctx, mx, ay + ah, mx, my, 'rgba(255,230,0,0.5)');
    drawAdditiveGlowDot(ctx, mx, my, 13, '255, 23, 68', 0.95);
    drawShadedSphere(ctx, mx, my, 5, '#FFE600');
    status = `${flash.regime} · γ=${flash.gamma.toFixed(2)} · τ/t=${flash.timeDilationFrac.toFixed(3)} · KE=${flash.relativisticEnergyPj.toFixed(1)} PJ`;
  } else if (tab === 'superman-solar') {
    const { superman, starTempK } = input;
    const isRed = starTempK < 4200, isYellow = starTempK >= 4200 && starTempK < 7600;
    const starCol = isRed ? '#EF4444' : isYellow ? '#FBBF24' : '#60A5FA';
    const starRgb = isRed ? '239, 68, 68' : isYellow ? '251, 191, 36' : '96, 165, 250';
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'SUPERMAN · SOLAR CORONA & PLANCK RADIATION', th.accent);
    // Orbital solar flux rings + corona filaments
    drawAdditiveGlowDot(ctx, lcx - 34, lcy, 76, starRgb, 0.72);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + t * 0.45;
      const len = 34 + Math.sin(t * 3 + i * 1.7) * 8;
      drawPhosphorCurve(ctx, [{ x: lcx - 34 + Math.cos(a) * 26, y: lcy + Math.sin(a) * 26 }, { x: lcx - 34 + Math.cos(a) * (26 + len), y: lcy + Math.sin(a) * (26 + len) }], `${starCol}88`, 1.4);
    }
    drawShadedSphere(ctx, lcx - 34, lcy, 29, starCol, '#FFFFFF', starCol);
    // Incoming photon packet stream to solar-cell target (right)
    const tx = pad + leftW - 44;
    for (let p = 0; p < 5; p++) {
      const py = lcy + (p - 2) * 14;
      const px = lcx + 2 + ((t * 90 + p * 22) % Math.max(20, tx - lcx - 12));
      drawAdditiveGlowDot(ctx, px, py, 7, starRgb, 0.9);
      drawPhosphorCurve(ctx, [{ x: px - 14, y: py }, { x: px, y: py }], starCol, 1.5);
    }
    // Diamond receiver crest
    ctx.strokeStyle = '#60A5FA'; ctx.fillStyle = 'rgba(239, 68, 68, 0.22)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tx, lcy - 22); ctx.lineTo(tx + 20, lcy - 8); ctx.lineTo(tx, lcy + 24); ctx.lineTo(tx - 20, lcy - 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `${superman.starTypeLabel} · λ_peak = ${Math.round(superman.peakWavelengthNm)} nm`, starCol, 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'WIEN PLANCK SPECTRUM B(λ, T)', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '150 nm' }, { frac: 0.4, label: '550 nm' }, { frac: 1, label: '1500 nm' }], [{ frac: 0, label: '0' }, { frac: 0.5, label: '50%' }, { frac: 1, label: 'Peak' }], 'Wavelength λ (nm)', 'Flux');
    // Visible rainbow band highlight (380-750nm)
    const vX1 = ax + ((380 - 150) / 1350) * aw, vX2 = ax + ((750 - 150) / 1350) * aw;
    const visG = ctx.createLinearGradient(vX1, 0, vX2, 0);
    visG.addColorStop(0, 'rgba(139,92,246,0.22)'); visG.addColorStop(0.5, 'rgba(34,197,94,0.22)'); visG.addColorStop(1, 'rgba(239,68,68,0.22)');
    ctx.fillStyle = visG; ctx.fillRect(vX1, ay, vX2 - vX1, ah);
    // Exact normalized Planck curve shape
    const raw = Array.from({ length: 42 }, (_, i) => {
      const lamNm = 150 + (i / 41) * 1350;
      const x = 1.4388e7 / (lamNm * starTempK);
      const val = x > 50 ? 0 : 1 / (Math.pow(lamNm / 500, 5) * (Math.exp(x) - 1));
      return { lamNm, val };
    });
    const maxV = Math.max(1e-9, ...raw.map((r) => r.val));
    const pts = raw.map((r) => ({ x: ax + ((r.lamNm - 150) / 1350) * aw, y: ay + ah - (r.val / maxV) * ah * 0.92 }));
    fillCurveArea(ctx, pts, ay + ah, `rgba(${starRgb}, 0.16)`);
    drawPhosphorCurve(ctx, pts, starCol, 2.5);
    const pkX = ax + Math.max(0, Math.min(1, (superman.peakWavelengthNm - 150) / 1350)) * aw;
    drawRefDashedLine(ctx, pkX, ay, pkX, ay + ah, '#FFE600', `λ=${Math.round(superman.peakWavelengthNm)}nm`);
    status = `${superman.starTypeLabel} · E_γ=${superman.photonEnergyEv.toFixed(2)} eV · Flux=${Math.round(superman.absorbedFluxWm2)} W/m² · Heat=${Math.round(superman.heatVisionTempK)} K`;
  } else if (tab === 'batman-cape') {
    const { batman, batRigidPct } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'BATMAN · MEMORY-CLOTH AIRFOIL & GLIDE', th.accent);
    // Wind tunnel streamlines curving over scalloped airfoil cape
    for (let s = 0; s < 7; s++) {
      const baseY = panelY + 34 + s * ((panelH - 64) / 6);
      const pts = Array.from({ length: 24 }, (_, i) => {
        const fx = pad + 10 + (i / 23) * (leftW - 20);
        const dx = (fx - lcx) / 72;
        const bump = Math.abs(dx) < 1.3 ? Math.exp(-dx * dx * 2.2) * (s < 4 ? -12 : 4) * (batRigidPct / 100) : 0;
        const wake = fx > lcx + 20 ? Math.sin(i * 0.7 - t * 6 + s) * 2.5 : 0;
        return { x: fx, y: baseY + bump + wake };
      });
      drawPhosphorCurve(ctx, pts, 'rgba(148, 163, 184, 0.3)', 1.2, 0.55);
    }
    // Layered armored scalloped Bat-glide silhouette
    ctx.save();
    ctx.translate(lcx, lcy + 4);
    ctx.rotate(-0.14);
    const wingG = ctx.createLinearGradient(0, -28, 0, 28);
    wingG.addColorStop(0, '#334155'); wingG.addColorStop(1, '#090D16');
    ctx.fillStyle = wingG; ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(14, -10); ctx.lineTo(88, -22);
    ctx.quadraticCurveTo(64, 4, 48, 18); ctx.quadraticCurveTo(28, 2, 16, 16);
    ctx.lineTo(0, 28); ctx.lineTo(-16, 16); ctx.quadraticCurveTo(-28, 2, -48, 18);
    ctx.quadraticCurveTo(-64, 4, -88, -22); ctx.lineTo(-14, -10);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // Force vectors: Lift (green), Drag (red), Weight (amber)
    drawVectorArrow(ctx, lcx, lcy, lcx + 8, lcy - 56, '#00FF66', 2.4, 7);
    drawCanvasTag(ctx, lcx + 14, lcy - 52, 'LIFT', '#00FF66', 'left');
    drawVectorArrow(ctx, lcx, lcy, lcx - 52, lcy - 6, '#EF4444', 2.0, 6);
    drawCanvasTag(ctx, lcx - 54, lcy - 12, 'DRAG', '#EF4444', 'right');
    drawVectorArrow(ctx, lcx, lcy, lcx, lcy + 52, '#FBBF24', 2.0, 6);
    drawCanvasTag(ctx, lcx + 8, lcy + 50, 'mg', '#FBBF24', 'left');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'GLIDE RATIO (L/D) & SAFE LANDING ZONE', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '10%' }, { frac: 0.5, label: '55%' }, { frac: 1, label: '100%' }], [{ frac: 0, label: '1' }, { frac: 0.5, label: '3.5' }, { frac: 1, label: '6 L/D' }], 'Cape Rigidity %', 'L/D');
    const pts = [{ x: ax, y: ay + ah - ((1.6 + 0.38 - 1) / 5) * ah }, { x: ax + aw, y: ay + ah - ((1.6 + 3.8 - 1) / 5) * ah }];
    fillCurveArea(ctx, pts, ay + ah, 'rgba(251, 191, 36, 0.14)');
    drawPhosphorCurve(ctx, pts, '#FBBF24', 2.5);
    drawRefDashedLine(ctx, ax, ay + ah - ((3.2 - 1) / 5) * ah, ax + aw, ay + ah - ((3.2 - 1) / 5) * ah, 'rgba(0,255,102,0.55)', 'Safe Glide');
    const mx = ax + ((batRigidPct - 10) / 90) * aw, my = ay + ah - ((batman.glideRatioLD - 1) / 5) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, batman.safeLanding ? '0,255,102' : '239,68,68', 0.9);
    drawShadedSphere(ctx, mx, my, 5, batman.safeLanding ? '#00FF66' : '#EF4444');
    status = `${batman.regime} · L/D=${batman.glideRatioLD.toFixed(2)} · Sink=${batman.sinkRateMs.toFixed(1)} m/s · Range=${Math.round(batman.glideRangeM)} m · Grapple=${batman.grappleTensionKn.toFixed(2)} kN`;
  } else if (tab === 'green-lantern') {
    const { lantern, lanternForceN } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'GREEN LANTERN · 532 nm PHOTON PRESSURE', th.accent);
    // Emitter Power Ring band
    const ex = pad + 48;
    drawAdditiveGlowDot(ctx, ex, lcy, 36, '34, 197, 94', 0.9);
    ctx.strokeStyle = '#86EFAC'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(ex, lcy, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex - 16, lcy - 18); ctx.lineTo(ex + 16, lcy - 18); ctx.moveTo(ex - 16, lcy + 18); ctx.lineTo(ex + 16, lcy + 18); ctx.stroke();
    // Coherent emerald laser wave train
    const boxX = lcx + 12, boxW = 84, boxH = 74;
    const beamG = ctx.createLinearGradient(ex + 14, lcy, boxX, lcy);
    beamG.addColorStop(0, 'rgba(134, 239, 172, 0.92)'); beamG.addColorStop(1, 'rgba(34, 197, 94, 0.35)');
    ctx.fillStyle = beamG;
    ctx.fillRect(ex + 14, lcy - 14, boxX - ex - 14, 28);
    // Photon standing-wave ripples inside beam
    const wavePts = Array.from({ length: 18 }, (_, i) => ({
      x: ex + 16 + (i / 17) * (boxX - ex - 18),
      y: lcy + Math.sin(i * 1.1 - t * 12) * 8,
    }));
    drawPhosphorCurve(ctx, wavePts, '#DCFCE7', 1.6);
    // Solidified Hard-Light wireframe lattice construct
    ctx.fillStyle = 'rgba(34, 197, 94, 0.16)'; ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 2.2;
    ctx.fillRect(boxX, lcy - boxH / 2, boxW, boxH); ctx.strokeRect(boxX, lcy - boxH / 2, boxW, boxH);
    for (let g = 1; g < 4; g++) {
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(boxX + (g * boxW) / 4, lcy - boxH / 2); ctx.lineTo(boxX + (g * boxW) / 4, lcy + boxH / 2);
      ctx.moveTo(boxX, lcy - boxH / 2 + (g * boxH) / 4); ctx.lineTo(boxX + boxW, lcy - boxH / 2 + (g * boxH) / 4); ctx.stroke();
    }
    drawVectorArrow(ctx, boxX + boxW * 0.5, lcy, boxX + boxW + 30, lcy, '#86EFAC', 2.4, 7);
    drawCanvasTag(ctx, boxX + boxW * 0.5, lcy + 4, `${lanternForceN.toFixed(0)} N`, '#DCFCE7', 'center');
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `P = F·c = ${(lantern.requiredLaserMw / 1000).toFixed(2)} GW (300 MW / N!)`, '#4ADE80', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'OPTICAL POWER BUDGET (P = F · c)', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0' }, { frac: 0.5, label: '50 N' }, { frac: 1, label: '100 N' }], [{ frac: 0, label: '0' }, { frac: 0.5, label: '15' }, { frac: 1, label: '30 GW' }], 'Construct Force (N)', 'GW');
    const pts = [{ x: ax, y: ay + ah }, { x: ax + aw, y: ay + ah - (100 * 0.2998 / 30) * ah }];
    fillCurveArea(ctx, pts, ay + ah, 'rgba(34, 197, 94, 0.16)');
    drawPhosphorCurve(ctx, pts, '#22C55E', 2.6);
    drawRefDashedLine(ctx, ax, ay + ah - (1.0 / 30) * ah, ax + aw, ay + ah - (1.0 / 30) * ah, 'rgba(255,230,0,0.45)', '1 GW Grid');
    const mx = ax + (lanternForceN / 100) * aw, my = ay + ah - Math.min(1, lantern.requiredLaserMw / 30000) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 13, '34, 197, 94', 0.95);
    drawShadedSphere(ctx, mx, my, 5, '#FFE600');
    status = `${lantern.regime} · P=${(lantern.requiredLaserMw / 1000).toFixed(2)} GW · 10^${lantern.photonsPerSecExp.toFixed(1)} photons/s · Charge=${lantern.ringChargeHrs.toFixed(1)} h`;
  } else if (tab === 'cyborg-boom') {
    const { cyborg } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'CYBORG · MOTHER BOX BOOM TUBE & FARADAY', th.accent);
    const rr = 28 + cyborg.throatRadiusM * 9.5;
    // Outer Faraday octagon housing
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = lcx + Math.cos(a) * (rr + 18), py = lcy + Math.sin(a) * (rr + 18);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
    // Swirling wormhole throat gradient
    drawAdditiveGlowDot(ctx, lcx, lcy, rr * 1.45, '192, 132, 252', cyborg.portalReady ? 0.85 : 0.35);
    for (let i = 0; i < 5; i++) {
      const ang0 = t * (i % 2 ? 1.8 : -1.5) + i * 0.7;
      ctx.strokeStyle = i % 2 ? 'rgba(192, 132, 252, 0.85)' : 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(lcx, lcy, Math.max(8, rr - i * 8.5), ang0, ang0 + 4.4); ctx.stroke();
    }
    drawShadedSphere(ctx, lcx, lcy, 11, '#E9D5FF', '#FFFFFF', '#7E22CE');
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `FARADAY ${cyborg.empShieldDb.toFixed(0)} dB · ${cyborg.portalReady ? 'PORTAL LOCKED' : 'CHARGING'}`, '#38BDF8', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'BOOM TUBE ENERGY (E ∝ r²) vs RADIUS', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0.5m' }, { frac: 0.5, label: '3.2m' }, { frac: 1, label: '6m' }], [{ frac: 0, label: '0' }, { frac: 0.5, label: '82' }, { frac: 1, label: '165 GJ' }], 'Throat Radius (m)', 'GJ');
    const pts = Array.from({ length: 28 }, (_, i) => {
      const r = 0.5 + (i / 27) * 5.5;
      return { x: ax + ((r - 0.5) / 5.5) * aw, y: ay + ah - Math.min(1, (4.5 * r * r) / 165) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(192, 132, 252, 0.16)');
    drawPhosphorCurve(ctx, pts, '#C084FC', 2.5);
    const mx = ax + ((cyborg.throatRadiusM - 0.5) / 5.5) * aw, my = ay + ah - Math.min(1, cyborg.boomEnergyGj / 165) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '56, 189, 248', 0.9);
    drawShadedSphere(ctx, mx, my, 5, '#00E5FF');
    status = `${cyborg.regime} · Boom=${cyborg.boomEnergyGj.toFixed(1)} GJ · EMP=${cyborg.empShieldDb.toFixed(0)} dB · Torque=${Math.round(cyborg.servoTorqueNm)} N·m`;
  } else if (tab === 'aquaman-trench') {
    const { aquaman, aquaDepthM } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'AQUAMAN · HADAL TRENCH & SONAR SWEEP', th.accent);
    // Vertical ocean depth gradient
    const ocG = ctx.createLinearGradient(pad, panelY + 22, pad, panelY + panelH);
    ocG.addColorStop(0, 'rgba(6, 182, 212, 0.18)'); ocG.addColorStop(1, 'rgba(2, 12, 28, 0.85)');
    ctx.fillStyle = ocG; ctx.fillRect(pad + 1, panelY + 22, leftW - 2, panelH - 23);
    // Expanding sonar wave rings + rotating sweep wedge
    const sweepAng = t * 1.4;
    ctx.fillStyle = 'rgba(6, 182, 212, 0.14)';
    ctx.beginPath(); ctx.moveTo(lcx, lcy); ctx.arc(lcx, lcy, 96, sweepAng - 0.45, sweepAng); ctx.closePath(); ctx.fill();
    for (let r = 0; r < 4; r++) {
      const sr = 12 + ((t * 48 + r * 26) % 96);
      ctx.strokeStyle = `rgba(34, 211, 238, ${Math.max(0.05, 1 - sr / 100) * 0.7})`;
      ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(lcx, lcy, sr, 0, Math.PI * 2); ctx.stroke();
    }
    // Depth marker bar on left edge
    const depthFrac = aquaDepthM / 11000;
    const dY = panelY + 34 + depthFrac * (panelH - 64);
    ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pad + 14, panelY + 34); ctx.lineTo(pad + 14, panelY + panelH - 30); ctx.stroke();
    drawShadedSphere(ctx, pad + 14, dY, 4.5, '#FBBF24');
    // Trident silhouette center
    ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(lcx, lcy - 28); ctx.lineTo(lcx, lcy + 30);
    ctx.moveTo(lcx - 16, lcy - 20); ctx.lineTo(lcx - 16, lcy - 4); ctx.quadraticCurveTo(lcx - 16, lcy + 8, lcx, lcy + 8);
    ctx.quadraticCurveTo(lcx + 16, lcy + 8, lcx + 16, lcy - 4); ctx.lineTo(lcx + 16, lcy - 20);
    ctx.stroke();
    drawAdditiveGlowDot(ctx, lcx, lcy - 8, 22, '251, 191, 36', 0.45);
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `${Math.round(aquaman.pressureBar)} bar (${aquaDepthM} m) · c_s = ${Math.round(aquaman.soundSpeedMs)} m/s`, '#06B6D4', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'HYDROSTATIC PRESSURE P = P₀ + ρgh', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0 km' }, { frac: 0.5, label: '5.5 km' }, { frac: 1, label: '11 km' }], [{ frac: 0, label: '1' }, { frac: 0.5, label: '575' }, { frac: 1, label: '1150 bar' }], 'Ocean Depth (m)', 'bar');
    const pts = [{ x: ax, y: ay + ah }, { x: ax + aw, y: ay + ah - Math.min(1, (1 + 1025 * 9.81 * 11000 / 1e5) / 1150) * ah }];
    fillCurveArea(ctx, pts, ay + ah, 'rgba(6, 182, 212, 0.18)');
    drawPhosphorCurve(ctx, pts, '#06B6D4', 2.6);
    drawRefDashedLine(ctx, ax, ay + ah - (400 / 1150) * ah, ax + aw, ay + ah - (400 / 1150) * ah, 'rgba(239,68,68,0.5)', 'Sub Crush Limit');
    const mx = ax + (aquaDepthM / 11000) * aw, my = ay + ah - Math.min(1, aquaman.pressureBar / 1150) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '251, 191, 36', 0.9);
    drawShadedSphere(ctx, mx, my, 5, '#FBBF24');
    status = `${aquaman.regime} · P=${Math.round(aquaman.pressureBar)} bar · c_s=${Math.round(aquaman.soundSpeedMs)} m/s · Drag=${Math.round(aquaman.dragForceN)} N`;
  } else if (tab === 'wonder-woman') {
    const { wonder } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'WONDER WOMAN · LASSO HARMONIC & BRACELET', th.accent);
    // Double harmonic glowing golden standing wave
    const freq = 3 + wonder.waveSpeedMs * 0.03;
    const envWave = Array.from({ length: 44 }, (_, i) => {
      const u = i / 43;
      return { x: pad + 18 + u * (leftW - 36), y: lcy + Math.sin(u * Math.PI * 4 - t * freq) * Math.sin(u * Math.PI) * 38 };
    });
    const envWave2 = Array.from({ length: 44 }, (_, i) => {
      const u = i / 43;
      return { x: pad + 18 + u * (leftW - 36), y: lcy - Math.sin(u * Math.PI * 4 - t * freq) * Math.sin(u * Math.PI) * 26 };
    });
    drawPhosphorCurve(ctx, envWave2, 'rgba(239, 68, 68, 0.55)', 1.6);
    drawPhosphorCurve(ctx, envWave, '#FACC15', 2.8);
    // Impact shockwave concentric rings centered at bracelet contact
    for (let r = 0; r < 3; r++) {
      const sr = 10 + ((t * 42 + r * 24) % 72);
      ctx.strokeStyle = `rgba(250, 204, 21, ${Math.max(0.05, 1 - sr / 74) * 0.6})`;
      ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(lcx, lcy, sr, 0, Math.PI * 2); ctx.stroke();
    }
    drawAdditiveGlowDot(ctx, lcx, lcy, 22, '250, 204, 21', 0.8);
    drawShadedSphere(ctx, lcx, lcy, 8, '#FACC15', '#FEF9C3', '#B45309');
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `DEFLECT θ = ${wonder.deflectAngleDeg.toFixed(0)}° · v = ${Math.round(wonder.waveSpeedMs)} m/s`, '#FACC15', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'TRANSVERSE WAVE SPEED v = √(T / μ)', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '50' }, { frac: 0.5, label: '2500' }, { frac: 1, label: '5000 N' }], [{ frac: 0, label: '0' }, { frac: 0.5, label: '125' }, { frac: 1, label: '250 m/s' }], 'Lasso Tension (N)', 'm/s');
    const pts = Array.from({ length: 28 }, (_, i) => {
      const T = 50 + (i / 27) * 4950;
      return { x: ax + (T / 5000) * aw, y: ay + ah - Math.min(1, Math.sqrt(T / 0.085) / 250) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(250, 204, 21, 0.14)');
    drawPhosphorCurve(ctx, pts, '#FACC15', 2.5);
    const mx = ax + Math.min(1, (wonder.waveSpeedMs ** 2 * 0.085) / 5000) * aw;
    const my = ay + ah - Math.min(1, wonder.waveSpeedMs / 250) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '239, 68, 68', 0.9);
    drawShadedSphere(ctx, mx, my, 5, '#EF4444');
    status = `${wonder.regime} · v_wave=${Math.round(wonder.waveSpeedMs)} m/s · Peak=${wonder.impulsePeakKn.toFixed(1)} kN · Diss=${wonder.dissipationPct.toFixed(0)}%`;
  } else if (tab === 'dr-manhattan') {
    const { manhattan } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'DR. MANHATTAN · CHERENKOV RADIATION CONE', th.accent);
    // Concentric Huygens optical wavefront spheres emitted along path
    if (manhattan.emittingBlueGlow) {
      for (let i = 0; i < 6; i++) {
        const u = ((t * 0.65 + i / 6) % 1);
        const wx = pad + 30 + (lcx + 16 - (pad + 30)) * (1 - u);
        ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - u) * 0.45})`;
        ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(wx, lcy, u * 68, 0, Math.PI * 2); ctx.stroke();
      }
      const rad = (manhattan.cherenkovAngleDeg * Math.PI) / 180;
      const tipX = lcx + 22;
      drawPhosphorCurve(ctx, [{ x: tipX, y: lcy }, { x: tipX - Math.cos(rad) * 120, y: lcy - Math.sin(rad) * 120 }], '#E0F2FE', 2.2);
      drawPhosphorCurve(ctx, [{ x: tipX, y: lcy }, { x: tipX - Math.cos(rad) * 120, y: lcy + Math.sin(rad) * 120 }], '#E0F2FE', 2.2);
      drawCanvasTag(ctx, tipX - 58, lcy - 44, `θ_C = ${manhattan.cherenkovAngleDeg.toFixed(1)}°`, '#E0F2FE', 'center');
    }
    // Luminous Hydrogen Bohr H¹ core mark
    drawAdditiveGlowDot(ctx, lcx + 22, lcy, manhattan.emittingBlueGlow ? 64 : 34, '56, 189, 248', 0.92);
    ctx.strokeStyle = '#E0F2FE'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(lcx + 22, lcy, 24, 0, Math.PI * 2); ctx.stroke();
    drawShadedSphere(ctx, lcx + 22 + Math.cos(t * 3.2) * 24, lcy + Math.sin(t * 3.2) * 24, 3.8, '#FFFFFF');
    drawShadedSphere(ctx, lcx + 22, lcy, 12, '#38BDF8', '#FFFFFF', '#0369A1');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'CHERENKOV ANGLE cos θ = 1 / (n · β)', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0.1c' }, { frac: 0.5, label: '0.55c' }, { frac: 1, label: '1.0c' }], [{ frac: 0, label: '0°' }, { frac: 0.5, label: '33°' }, { frac: 1, label: '66°' }], 'Particle β = v/c', 'θ°');
    const pts = Array.from({ length: 34 }, (_, i) => {
      const b = 0.1 + (i / 33) * 0.9;
      const deg = b > 1 / manhattan.refractiveIndex ? (Math.acos(1 / (manhattan.refractiveIndex * b)) * 180) / Math.PI : 0;
      return { x: ax + ((b - 0.1) / 0.9) * aw, y: ay + ah - Math.min(1, deg / 66) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(56, 189, 248, 0.18)');
    drawPhosphorCurve(ctx, pts, '#38BDF8', 2.5);
    const thX = ax + Math.max(0, Math.min(1, (manhattan.cherenkovThresholdBeta - 0.1) / 0.9)) * aw;
    drawRefDashedLine(ctx, thX, ay, thX, ay + ah, '#FFE600', `β_th=${manhattan.cherenkovThresholdBeta.toFixed(2)}`);
    const mx = ax + ((manhattan.beta - 0.1) / 0.9) * aw, my = ay + ah - Math.min(1, manhattan.cherenkovAngleDeg / 66) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '224, 242, 254', 0.9);
    drawShadedSphere(ctx, mx, my, 5, '#FFE600');
    status = `${manhattan.regime} · θ_C=${manhattan.cherenkovAngleDeg.toFixed(1)}° · β_th=${manhattan.cherenkovThresholdBeta.toFixed(3)} · n=${manhattan.refractiveIndex.toFixed(2)}`;
  } else {
    // kryptonite-decay
    const { kryptonite, kryptPbCm } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'KRYPTONITE · γ-RAY ATTENUATION & Pb WALL', th.accent);
    const sx = pad + 54, wallX = lcx + 8;
    const pbW = Math.max(6, kryptPbCm * 5.2);
    // Faceted radioactive crystal core
    drawAdditiveGlowDot(ctx, sx, lcy, 48, '74, 222, 128', 0.85 * Math.max(0.25, kryptonite.remainingPct / 100));
    const cryG = ctx.createLinearGradient(sx - 14, lcy - 24, sx + 14, lcy + 24);
    cryG.addColorStop(0, '#DCFCE7'); cryG.addColorStop(0.5, '#4ADE80'); cryG.addColorStop(1, '#14532D');
    ctx.fillStyle = cryG; ctx.strokeStyle = '#A3E635'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(sx, lcy - 26); ctx.lineTo(sx + 16, lcy - 8); ctx.lineTo(sx + 10, lcy + 24); ctx.lineTo(sx - 10, lcy + 24); ctx.lineTo(sx - 16, lcy - 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Streaming gamma rays hitting Pb wall (some stopped, fraction penetrates)
    const transFrac = 1 - kryptonite.shieldAttenPct / 100;
    for (let g = 0; g < 7; g++) {
      const gy = lcy + (g - 3) * 14;
      const passes = (g / 7) < transFrac;
      const endX = passes ? pad + leftW - 18 : wallX;
      drawPhosphorCurve(ctx, [{ x: sx + 18, y: gy }, { x: endX, y: gy }], passes ? '#A3E635' : 'rgba(74,222,128,0.45)', passes ? 1.8 : 1.1);
      if (passes) {
        const px = sx + 18 + ((t * 120 + g * 28) % Math.max(20, endX - sx - 18));
        drawAdditiveGlowDot(ctx, px, gy, 5, '163, 230, 53', 0.9);
      }
    }
    // Layered lead shield slab with diagonal hatching
    ctx.fillStyle = '#334155'; ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.8;
    ctx.fillRect(wallX - pbW / 2, lcy - 62, pbW, 124); ctx.strokeRect(wallX - pbW / 2, lcy - 62, pbW, 124);
    drawCanvasTag(ctx, wallX, lcy + 74, `${kryptPbCm} cm Pb (${kryptonite.shieldAttenPct.toFixed(0)}% blocked)`, '#CBD5E1', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'EXPONENTIAL DOSE ATTENUATION (Pb HVL)', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0' }, { frac: 0.5, label: '6 cm' }, { frac: 1, label: '12 cm' }], [{ frac: 0, label: '0' }, { frac: 0.5, label: '210' }, { frac: 1, label: '420' }], 'Lead Thickness (cm)', 'mSv/h');
    const pts = Array.from({ length: 28 }, (_, i) => {
      const pb = (i / 27) * 12;
      const d = 420 * (kryptonite.remainingPct / 100) * Math.pow(0.5, pb / 1.4);
      return { x: ax + (pb / 12) * aw, y: ay + ah - Math.min(1, d / 420) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(74, 222, 128, 0.16)');
    drawPhosphorCurve(ctx, pts, '#4ADE80', 2.5);
    drawRefDashedLine(ctx, ax, ay + ah - (50 / 420) * ah, ax + aw, ay + ah - (50 / 420) * ah, 'rgba(239,68,68,0.6)', '50 mSv/h');
    const mx = ax + (kryptPbCm / 12) * aw, my = ay + ah - Math.min(1, kryptonite.doseMsvHr / 420) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, kryptonite.doseMsvHr >= 50 ? '239,68,68' : '74,222,128', 0.9);
    drawShadedSphere(ctx, mx, my, 5, kryptonite.doseMsvHr >= 50 ? '#EF4444' : '#4ADE80');
    status = `${kryptonite.regime} · Rem=${kryptonite.remainingPct.toFixed(1)}% · Dose=${kryptonite.doseMsvHr.toFixed(1)} mSv/h · Safe≈${Math.round(kryptonite.safeExposureMin)} min`;
  }

  const stripY = h - pad - stripH;
  ctx.fillStyle = 'rgba(2, 6, 14, 0.94)';
  ctx.fillRect(pad, stripY, w - pad * 2, stripH);
  ctx.strokeStyle = `${th.accent}70`;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(pad, stripY, w - pad * 2, stripH);
  ctx.fillStyle = th.accent;
  ctx.font = '600 9.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(status, pad + 10, stripY + 19);
}
