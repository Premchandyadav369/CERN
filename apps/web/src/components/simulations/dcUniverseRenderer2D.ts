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

const THEME: Record<DcTechId, { accent: string; bg: string; glow: string }> = {
  'flash-imp': { accent: '#FFE600', bg: '#1A080C', glow: '255, 23, 68' },
  'superman-solar': { accent: '#60A5FA', bg: '#091529', glow: '251, 191, 36' },
  'batman-cape': { accent: '#FBBF24', bg: '#0C0F14', glow: '148, 163, 184' },
  'green-lantern': { accent: '#22C55E', bg: '#04190C', glow: '34, 197, 94' },
  'cyborg-boom': { accent: '#C084FC', bg: '#12091E', glow: '192, 132, 252' },
  'aquaman-trench': { accent: '#06B6D4', bg: '#031521', glow: '6, 182, 212' },
  'wonder-woman': { accent: '#FACC15', bg: '#1A0C08', glow: '250, 204, 21' },
  'dr-manhattan': { accent: '#38BDF8', bg: '#051526', glow: '56, 189, 248' },
  'kryptonite-decay': { accent: '#4ADE80', bg: '#051A09', glow: '74, 222, 128' },
};

function frame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, title: string, accent: string) {
  ctx.fillStyle = 'rgba(4, 10, 20, 0.72)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = `${accent}44`;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  drawCanvasTag(ctx, x + 8, y + 14, title, accent, 'left');
}

export function renderDcUniverseFrame(input: DcRenderInput): void {
  const { ctx, w, h, t, tab } = input;
  const th = THEME[tab];
  drawCernGridBackdrop(ctx, w, h, {
    accentColor: `rgba(${th.glow}, 0.08)`,
    bgInner: th.bg,
    bgOuter: '#020409',
    gridStep: 26,
    showScanlines: true,
  });

  const pad = 14, stripH = 30;
  const panelY = pad, panelH = h - pad * 2 - stripH - 8;
  const leftW = Math.round((w - pad * 3) * 0.5);
  const rightX = pad * 2 + leftW, rightW = w - rightX - pad;
  const lcx = pad + leftW * 0.5, lcy = panelY + panelH * 0.52;
  const ax = rightX + 42, ay = panelY + 34, aw = rightW - 58, ah = panelH - 64;

  let status = '';

  if (tab === 'flash-imp') {
    const { flash, flashBetaPct } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'FLASH · SPEED FORCE RELATIVITY', th.accent);
    for (let i = 0; i < 4; i++) {
      const yOff = (i - 1.5) * 16;
      const pts = Array.from({ length: 12 }, (_, k) => ({
        x: pad + 18 + (k / 11) * (leftW - 52),
        y: lcy + yOff + Math.sin(k * 1.4 - t * 14 + i) * (5 + flashBetaPct * 0.06),
      }));
      drawPhosphorCurve(ctx, pts, i % 2 ? '#FF1744' : '#FFE600', i % 2 ? 2.1 : 1.6);
    }
    drawAdditiveGlowDot(ctx, lcx + 52, lcy, 22, '255, 230, 0', 0.9);
    drawShadedSphere(ctx, lcx + 52, lcy, 10, '#FF1744', '#FEF08A', '#991B1B');
    frame(ctx, rightX, panelY, rightW, panelH, 'RELATIVISTIC E = γmc² (PJ) vs β', '#FF1744');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0.1c' }, { frac: 1, label: '0.999c' }], [{ frac: 0, label: '0' }, { frac: 0.5, label: '1000' }, { frac: 1, label: '2000 PJ' }], 'Speed β = v/c', 'PJ');
    const pts = Array.from({ length: 34 }, (_, i) => {
      const b = 0.05 + (i / 33) * 0.949;
      const e = ((1 / Math.sqrt(1 - b * b) - 1) * 0.65 * 299792458 ** 2) / 1e15;
      return { x: ax + (b / 0.999) * aw, y: ay + ah - Math.min(1, e / 2000) * ah };
    });
    drawPhosphorCurve(ctx, pts, '#FFE600', 2.4);
    drawShadedSphere(ctx, ax + (flash.beta / 0.999) * aw, ay + ah - Math.min(1, flash.relativisticEnergyPj / 2000) * ah, 4.5, '#FF1744');
    status = `${flash.regime} · γ=${flash.gamma.toFixed(2)} · τ/t=${flash.timeDilationFrac.toFixed(3)} · KE=${flash.relativisticEnergyPj.toFixed(1)} PJ`;
  } else if (tab === 'superman-solar') {
    const { superman, starTempK } = input;
    const starCol = starTempK < 4200 ? '#EF4444' : starTempK < 7600 ? '#FBBF24' : '#60A5FA';
    frame(ctx, pad, panelY, leftW, panelH, 'SUPERMAN · STAR SPECTRUM (WIEN)', th.accent);
    drawAdditiveGlowDot(ctx, lcx, lcy, 58, starTempK < 4200 ? '239, 68, 68' : starTempK < 7600 ? '251, 191, 36' : '96, 165, 250', 0.85);
    drawShadedSphere(ctx, lcx, lcy, 24, starCol, '#FFFFFF', starCol);
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `${superman.starTypeLabel} · λ=${Math.round(superman.peakWavelengthNm)} nm`, starCol, 'center');
    frame(ctx, rightX, panelY, rightW, panelH, 'SOLAR FLUX POWER MULTIPLIER', '#FBBF24');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '2500 K' }, { frac: 1, label: '18000 K' }], [{ frac: 0, label: '0' }, { frac: 1, label: '10×' }], 'Star Surface Temp (K)', 'Power');
    const pts = Array.from({ length: 30 }, (_, i) => {
      const T = 2500 + (i / 29) * 15500;
      const p = Math.pow(T / 5778, 1.8);
      return { x: ax + ((T - 2500) / 15500) * aw, y: ay + ah - Math.min(1, p / 10) * ah };
    });
    drawPhosphorCurve(ctx, pts, starCol, 2.4);
    drawShadedSphere(ctx, ax + ((starTempK - 2500) / 15500) * aw, ay + ah - Math.min(1, superman.powerMultiplier / 10) * ah, 4.5, '#FFE600');
    status = `${superman.starTypeLabel} · E_γ=${superman.photonEnergyEv.toFixed(2)} eV · Flux=${Math.round(superman.absorbedFluxWm2)} W/m² · Heat=${Math.round(superman.heatVisionTempK)} K`;
  } else if (tab === 'batman-cape') {
    const { batman, batRigidPct } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'BATMAN · MEMORY-CLOTH GLIDE', th.accent);
    ctx.fillStyle = '#1E293B'; ctx.strokeStyle = th.accent; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lcx, lcy - 20); ctx.lineTo(lcx - 86, lcy + 16); ctx.lineTo(lcx - 42, lcy + 4); ctx.lineTo(lcx, lcy + 26); ctx.lineTo(lcx + 42, lcy + 4); ctx.lineTo(lcx + 86, lcy + 16); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawVectorArrow(ctx, lcx, lcy, lcx + 52, lcy + 18, '#FBBF24', 2.2, 6);
    frame(ctx, rightX, panelY, rightW, panelH, 'GLIDE RATIO (L/D) vs RIGIDITY %', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '10%' }, { frac: 1, label: '100%' }], [{ frac: 0, label: '1' }, { frac: 1, label: '6' }], 'Cape Rigidity %', 'L/D');
    drawPhosphorCurve(ctx, [{ x: ax, y: ay + ah - ((1.6 + 0.38 - 1) / 5) * ah }, { x: ax + aw, y: ay + ah - ((1.6 + 3.8 - 1) / 5) * ah }], th.accent, 2.4);
    drawShadedSphere(ctx, ax + ((batRigidPct - 10) / 90) * aw, ay + ah - ((batman.glideRatioLD - 1) / 5) * ah, 4.5, batman.safeLanding ? '#00FF66' : '#EF4444');
    status = `${batman.regime} · L/D=${batman.glideRatioLD.toFixed(2)} · Sink=${batman.sinkRateMs.toFixed(1)} m/s · Range=${Math.round(batman.glideRangeM)} m · Grapple=${batman.grappleTensionKn.toFixed(2)} kN`;
  } else if (tab === 'green-lantern') {
    const { lantern, lanternForceN } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'GREEN LANTERN · 532 nm HARD LIGHT', th.accent);
    drawAdditiveGlowDot(ctx, pad + 42, lcy, 22, th.glow, 0.95);
    ctx.strokeStyle = th.accent; ctx.lineWidth = 3;
    ctx.strokeRect(lcx - 10, lcy - 32, 64, 64);
    drawPhosphorCurve(ctx, [{ x: pad + 42, y: lcy }, { x: lcx - 10, y: lcy }], '#86EFAC', 3);
    drawCanvasTag(ctx, lcx + 22, lcy + 4, `${lanternForceN.toFixed(1)} N`, '#86EFAC', 'center');
    frame(ctx, rightX, panelY, rightW, panelH, 'REQUIRED LASER POWER (P = F·c)', '#4ADE80');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0' }, { frac: 1, label: '100 N' }], [{ frac: 0, label: '0' }, { frac: 1, label: '30 GW' }], 'Construct Force (N)', 'GW');
    drawPhosphorCurve(ctx, [{ x: ax, y: ay + ah }, { x: ax + aw, y: ay + ah - (100 * 0.2998 / 30) * ah }], th.accent, 2.5);
    drawShadedSphere(ctx, ax + (lanternForceN / 100) * aw, ay + ah - Math.min(1, lantern.requiredLaserMw / 30000) * ah, 4.5, '#FFE600');
    status = `${lantern.regime} · P=${(lantern.requiredLaserMw / 1000).toFixed(2)} GW (300 MW/N!) · 10^${lantern.photonsPerSecExp.toFixed(1)} photons/s · Charge=${lantern.ringChargeHrs.toFixed(1)} h`;
  } else if (tab === 'cyborg-boom') {
    const { cyborg } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'CYBORG · MOTHER BOX BOOM TUBE', th.accent);
    const rr = 22 + cyborg.throatRadiusM * 9;
    drawAdditiveGlowDot(ctx, lcx, lcy, rr * 1.5, th.glow, cyborg.portalReady ? 0.85 : 0.35);
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = `rgba(192, 132, 252, ${0.85 - i * 0.16})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(lcx, lcy, Math.max(8, rr - i * 9), t * (i % 2 ? 1 : -1), t * (i % 2 ? 1 : -1) + 4.8); ctx.stroke();
    }
    frame(ctx, rightX, panelY, rightW, panelH, 'BOOM THROAT ENERGY vs RADIUS', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0.5m' }, { frac: 1, label: '6m' }], [{ frac: 0, label: '0' }, { frac: 1, label: '165 GJ' }], 'Throat Radius (m)', 'GJ');
    const pts = Array.from({ length: 24 }, (_, i) => {
      const r = 0.5 + (i / 23) * 5.5;
      return { x: ax + ((r - 0.5) / 5.5) * aw, y: ay + ah - Math.min(1, (4.5 * r * r) / 165) * ah };
    });
    drawPhosphorCurve(ctx, pts, th.accent, 2.3);
    drawShadedSphere(ctx, ax + ((cyborg.throatRadiusM - 0.5) / 5.5) * aw, ay + ah - Math.min(1, cyborg.boomEnergyGj / 165) * ah, 4.5, '#00E5FF');
    status = `${cyborg.regime} · Boom=${cyborg.boomEnergyGj.toFixed(1)} GJ · EMP=${cyborg.empShieldDb.toFixed(0)} dB · Torque=${Math.round(cyborg.servoTorqueNm)} N·m`;
  } else if (tab === 'aquaman-trench') {
    const { aquaman, aquaDepthM } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'AQUAMAN · HADAL SONAR & PRESSURE', th.accent);
    for (let r = 0; r < 3; r++) {
      const sr = 12 + ((t * 50 + r * 36) % 92);
      ctx.strokeStyle = `rgba(6, 182, 212, ${Math.max(0.05, 1 - sr / 95)})`;
      ctx.beginPath(); ctx.arc(lcx, lcy, sr, 0, Math.PI * 2); ctx.stroke();
    }
    drawShadedSphere(ctx, lcx, lcy, 10, '#FBBF24');
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `${Math.round(aquaman.pressureBar)} bar · ${Math.round(aquaman.soundSpeedMs)} m/s sound`, th.accent, 'center');
    frame(ctx, rightX, panelY, rightW, panelH, 'PRESSURE (bar) vs OCEAN DEPTH', '#FBBF24');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0 km' }, { frac: 1, label: '11 km' }], [{ frac: 0, label: '1' }, { frac: 1, label: '1150' }], 'Depth (m)', 'bar');
    drawPhosphorCurve(ctx, [{ x: ax, y: ay + ah }, { x: ax + aw, y: ay + ah - Math.min(1, (1 + 1025 * 9.81 * 11000 / 1e5) / 1150) * ah }], th.accent, 2.4);
    drawShadedSphere(ctx, ax + (aquaDepthM / 11000) * aw, ay + ah - Math.min(1, aquaman.pressureBar / 1150) * ah, 4.5, '#FBBF24');
    status = `${aquaman.regime} · P=${Math.round(aquaman.pressureBar)} bar · c_s=${Math.round(aquaman.soundSpeedMs)} m/s · Drag=${Math.round(aquaman.dragForceN)} N`;
  } else if (tab === 'wonder-woman') {
    const { wonder } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'WONDER WOMAN · LASSO WAVE SPEED', th.accent);
    const wavePts = Array.from({ length: 34 }, (_, i) => ({
      x: pad + 18 + (i / 33) * (leftW - 36),
      y: lcy + Math.sin(i * 0.45 - t * (3 + wonder.waveSpeedMs * 0.03)) * 24,
    }));
    drawPhosphorCurve(ctx, wavePts, th.accent, 2.6);
    drawAdditiveGlowDot(ctx, lcx, lcy, 16, th.glow, 0.7);
    frame(ctx, rightX, panelY, rightW, panelH, 'WAVE SPEED v = √(T/μ)', '#EF4444');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '50' }, { frac: 1, label: '5000 N' }], [{ frac: 0, label: '0' }, { frac: 1, label: '250 m/s' }], 'Lasso Tension (N)', 'm/s');
    const pts = Array.from({ length: 24 }, (_, i) => {
      const T = 50 + (i / 23) * 4950;
      return { x: ax + (T / 5000) * aw, y: ay + ah - Math.min(1, Math.sqrt(T / 0.085) / 250) * ah };
    });
    drawPhosphorCurve(ctx, pts, th.accent, 2.4);
    drawShadedSphere(ctx, ax + Math.min(1, (wonder.waveSpeedMs ** 2 * 0.085) / 5000) * aw, ay + ah - Math.min(1, wonder.waveSpeedMs / 250) * ah, 4.5, '#EF4444');
    status = `${wonder.regime} · v_wave=${Math.round(wonder.waveSpeedMs)} m/s · Peak=${wonder.impulsePeakKn.toFixed(1)} kN · Diss=${wonder.dissipationPct.toFixed(0)}%`;
  } else if (tab === 'dr-manhattan') {
    const { manhattan } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'DR. MANHATTAN · CHERENKOV CONE', th.accent);
    drawAdditiveGlowDot(ctx, lcx, lcy, manhattan.emittingBlueGlow ? 60 : 32, th.glow, 0.9);
    drawShadedSphere(ctx, lcx, lcy, 18, '#38BDF8', '#E0F2FE', '#0284C7');
    if (manhattan.emittingBlueGlow) {
      const rad = (manhattan.cherenkovAngleDeg * Math.PI) / 180;
      drawPhosphorCurve(ctx, [{ x: lcx, y: lcy }, { x: lcx + Math.cos(rad) * 76, y: lcy - Math.sin(rad) * 76 }], '#E0F2FE', 2);
      drawPhosphorCurve(ctx, [{ x: lcx, y: lcy }, { x: lcx + Math.cos(rad) * 76, y: lcy + Math.sin(rad) * 76 }], '#E0F2FE', 2);
    }
    frame(ctx, rightX, panelY, rightW, panelH, 'CHERENKOV ANGLE cos θ = 1/(nβ)', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0.1c' }, { frac: 1, label: '1.0c' }], [{ frac: 0, label: '0°' }, { frac: 1, label: '66°' }], 'Particle β = v/c', 'θ°');
    const pts = Array.from({ length: 30 }, (_, i) => {
      const b = 0.1 + (i / 29) * 0.9;
      const deg = b > 1 / manhattan.refractiveIndex ? (Math.acos(1 / (manhattan.refractiveIndex * b)) * 180) / Math.PI : 0;
      return { x: ax + (b - 0.1) / 0.9 * aw, y: ay + ah - Math.min(1, deg / 66) * ah };
    });
    drawPhosphorCurve(ctx, pts, th.accent, 2.4);
    drawShadedSphere(ctx, ax + (manhattan.beta - 0.1) / 0.9 * aw, ay + ah - Math.min(1, manhattan.cherenkovAngleDeg / 66) * ah, 4.5, '#FFE600');
    status = `${manhattan.regime} · θ_C=${manhattan.cherenkovAngleDeg.toFixed(1)}° · β_th=${manhattan.cherenkovThresholdBeta.toFixed(3)} · n=${manhattan.refractiveIndex.toFixed(2)}`;
  } else {
    // kryptonite-decay
    const { kryptonite, kryptPbCm } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'KRYPTONITE · Pb SHIELD & DOSE', th.accent);
    drawAdditiveGlowDot(ctx, pad + 52, lcy, 38, th.glow, 0.85 * (kryptonite.remainingPct / 100));
    drawShadedSphere(ctx, pad + 52, lcy, 16, '#4ADE80', '#DCFCE7', '#15803D');
    ctx.fillStyle = '#475569';
    const pbW = Math.max(4, kryptPbCm * 4.5);
    ctx.fillRect(lcx - pbW / 2, lcy - 54, pbW, 108);
    drawCanvasTag(ctx, lcx, lcy + 68, `${kryptPbCm} cm Pb (${kryptonite.shieldAttenPct.toFixed(0)}% blocked)`, '#94A3B8', 'center');
    frame(ctx, rightX, panelY, rightW, panelH, 'DOSE RATE (mSv/hr) vs Pb SHIELD', '#4ADE80');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0' }, { frac: 1, label: '12 cm' }], [{ frac: 0, label: '0' }, { frac: 1, label: '420' }], 'Lead Thickness (cm)', 'mSv/h');
    const pts = Array.from({ length: 24 }, (_, i) => {
      const pb = (i / 23) * 12;
      const d = 420 * (kryptonite.remainingPct / 100) * Math.pow(0.5, pb / 1.4);
      return { x: ax + (pb / 12) * aw, y: ay + ah - Math.min(1, d / 420) * ah };
    });
    drawPhosphorCurve(ctx, pts, th.accent, 2.4);
    drawShadedSphere(ctx, ax + (kryptPbCm / 12) * aw, ay + ah - Math.min(1, kryptonite.doseMsvHr / 420) * ah, 4.5, kryptonite.doseMsvHr >= 50 ? '#EF4444' : '#4ADE80');
    status = `${kryptonite.regime} · Rem=${kryptonite.remainingPct.toFixed(1)}% · Dose=${kryptonite.doseMsvHr.toFixed(1)} mSv/h · Safe≈${Math.round(kryptonite.safeExposureMin)} min`;
  }

  const stripY = h - pad - stripH;
  ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
  ctx.fillRect(pad, stripY, w - pad * 2, stripH);
  ctx.strokeStyle = `${th.accent}66`;
  ctx.strokeRect(pad, stripY, w - pad * 2, stripH);
  ctx.fillStyle = th.accent;
  ctx.font = '600 9.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(status, pad + 10, stripY + 19);
}
