import type {
  CaptainMarvelResult,
  CyclopsOpticResult,
  DocOckFusionResult,
  HelicarrierResult,
  McuPack2Id,
  QuicksilverResult,
  ScarletWitchResult,
  SilverSurferResult,
  SlingRingResult,
  SpiderWebResult,
  WolverineResult,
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

export interface McuPack2RenderInput {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  t: number;
  tab: McuPack2Id;
  spider: SpiderWebResult;
  spiderDropM: number;
  spiderLenM: number;
  sling: SlingRingResult;
  slingRadiusM: number;
  surfer: SilverSurferResult;
  surferBetaPct: number;
  cyclops: CyclopsOpticResult;
  cyclopsOpenPct: number;
  wolverine: WolverineResult;
  wolverineImpactKn: number;
  scarlet: ScarletWitchResult;
  scarletPhi: number;
  scarletMu: number;
  scarletLam: number;
  quicksilver: QuicksilverResult;
  qsMach: number;
  marvel: CaptainMarvelResult;
  marvelMw: number;
  heli: HelicarrierResult;
  heliKt: number;
  docOck: DocOckFusionResult;
  docOckMw: number;
}

const THEME: Record<McuPack2Id, { accent: string; bg: string; glow: string }> = {
  'spider-web': { accent: '#FF1744', bg: '#150812', glow: '255, 23, 68' },
  'sling-ring': { accent: '#FFB300', bg: '#191005', glow: '255, 179, 0' },
  'silver-surfer': { accent: '#7DD3FC', bg: '#071526', glow: '125, 211, 252' },
  'cyclops-optic': { accent: '#EF4444', bg: '#1B0608', glow: '239, 68, 68' },
  'wolverine-adamantium': { accent: '#FACC15', bg: '#131308', glow: '250, 204, 21' },
  'scarlet-witch': { accent: '#EC4899', bg: '#1B0714', glow: '236, 72, 153' },
  'quicksilver-mach': { accent: '#38BDF8', bg: '#071422', glow: '56, 189, 248' },
  'captain-marvel': { accent: '#FBBF24', bg: '#121024', glow: '251, 191, 36' },
  helicarrier: { accent: '#00E5FF', bg: '#061420', glow: '0, 229, 255' },
  'doc-ock-fusion': { accent: '#F97316', bg: '#180E06', glow: '249, 115, 22' },
};

function frame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, title: string, accent: string) {
  ctx.fillStyle = 'rgba(4, 10, 22, 0.72)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = `${accent}44`;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  drawCanvasTag(ctx, x + 8, y + 14, title, accent, 'left');
}

export function renderMcuPack2Frame(input: McuPack2RenderInput): void {
  const { ctx, w, h, t, tab } = input;
  const th = THEME[tab];
  drawCernGridBackdrop(ctx, w, h, {
    accentColor: `rgba(${th.glow}, 0.08)`,
    bgInner: th.bg,
    bgOuter: '#03050B',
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
  let statusCol = th.accent;

  if (tab === 'spider-web') {
    const { spider, spiderDropM, spiderLenM } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'SPIDER-MAN · PENDULUM WEB TENSION', th.accent);
    const pivotX = lcx, pivotY = panelY + 34;
    const ang = Math.sin(t * 2.1) * 0.72;
    const lenPx = Math.min(panelH - 68, 56 + spiderLenM * 1.4);
    const bx = pivotX + Math.sin(ang) * lenPx, by = pivotY + Math.cos(ang) * lenPx;
    drawPhosphorCurve(ctx, [{ x: pivotX, y: pivotY }, { x: bx, y: by }], spider.breaksSilk ? '#EF4444' : '#E2E8F0', 2);
    drawAdditiveGlowDot(ctx, bx, by, 14, th.glow, 0.85);
    drawShadedSphere(ctx, bx, by, 6.5, '#FF1744', '#FECDD3', '#1D4ED8');
    drawVectorArrow(ctx, bx, by, bx + Math.cos(ang) * 40, by - Math.sin(ang) * 40, '#00E5FF', 2.2, 6);
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, spider.breaksSilk ? 'WEB SNAPPED (>1.5 GPa)!' : `RANGE ≈ ${spider.releaseRangeM.toFixed(1)} m`, spider.breaksSilk ? '#EF4444' : '#00FF66', 'center');

    frame(ctx, rightX, panelY, rightW, panelH, 'SILK STRESS (GPa) vs DROP HEIGHT', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '2m' }, { frac: 1, label: `${Math.round(spiderLenM)}m` }], [{ frac: 0, label: '0' }, { frac: 0.5, label: '1.5' }, { frac: 1, label: '3 GPa' }], 'Drop Height h', 'GPa');
    const pts = Array.from({ length: 24 }, (_, i) => {
      const hh = 2 + (i / 23) * (spiderLenM * 0.95 - 2);
      const ten = 76 * 9.81 * (1 + (2 * hh) / spiderLenM);
      const st = ten / Math.max(1e-7, Math.PI * 0.001 ** 2) / 1e9;
      return { x: ax + (hh / spiderLenM) * aw, y: ay + ah - Math.min(1, st / 3) * ah };
    });
    drawPhosphorCurve(ctx, pts, th.accent, 2.2);
    drawShadedSphere(ctx, ax + (spiderDropM / spiderLenM) * aw, ay + ah - Math.min(1, spider.stressGpa / 3) * ah, 4.5, '#FFE600');
    status = `${spider.regime} · v=${spider.swingSpeedMs.toFixed(1)} m/s · T=${spider.tensionKn.toFixed(2)} kN · σ=${spider.stressGpa.toFixed(2)} GPa · SF=${spider.safetyFactor.toFixed(2)}`;
  } else if (tab === 'sling-ring') {
    const { sling } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'DR. STRANGE · SLING RING PORTAL', th.accent);
    const pr = Math.min(panelH * 0.34, 24 + sling.throatRadiusM * 7);
    drawAdditiveGlowDot(ctx, lcx, lcy, pr * 1.65, th.glow, 0.55);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + t * 3.5;
      drawAdditiveGlowDot(ctx, lcx + Math.cos(a) * pr, lcy + Math.sin(a) * pr, 5.5, '255, 200, 50', 0.9);
      drawPhosphorCurve(ctx, [{ x: lcx + Math.cos(a) * pr, y: lcy + Math.sin(a) * pr }, { x: lcx + Math.cos(a + 0.3) * (pr + 12), y: lcy + Math.sin(a + 0.3) * (pr + 12) }], '#FFB300', 1.4, 0.7);
    }
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `THROAT r=${sling.throatRadiusM.toFixed(1)} m · LENS=${sling.lensingAngleDeg.toFixed(0)}°`, th.accent, 'center');

    frame(ctx, rightX, panelY, rightW, panelH, 'POINCARÉ RECURRENCE vs REWIND %', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0%' }, { frac: 1, label: '100%' }], [{ frac: 0, label: '10⁴' }, { frac: 1, label: '10⁵⁶ yr' }], 'Entropy Order Rewind %', 'log₁₀ yr');
    const pts = Array.from({ length: 22 }, (_, i) => ({ x: ax + (i / 21) * aw, y: ay + ah - (i / 21) * ah }));
    drawPhosphorCurve(ctx, pts, th.accent, 2.3);
    drawShadedSphere(ctx, ax + (sling.entropyOrderPct / 100) * aw, ay + ah - (sling.entropyOrderPct / 100) * ah, 4.5, '#00E5FF');
    status = `${sling.regime} · E=${sling.portalEnergyTj.toFixed(1)} TJ · Recurrence ≈ 10^${Math.round(sling.recurrenceLog10Yr)} yr`;
  } else if (tab === 'silver-surfer') {
    const { surfer, surferBetaPct } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'SILVER SURFER · RELATIVISTIC BOARD', th.accent);
    for (let s = 0; s < 6; s++) {
      const sy = panelY + 34 + s * ((panelH - 56) / 5);
      const sx = pad + leftW - ((t * (120 + surferBetaPct * 3) + s * 60) % leftW);
      drawPhosphorCurve(ctx, [{ x: sx, y: sy }, { x: sx - 38, y: sy }], '#7DD3FC', 1.4, 0.55);
    }
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(lcx, lcy + 8, 52, 8, -0.1, 0, Math.PI * 2); ctx.stroke();
    drawAdditiveGlowDot(ctx, lcx - 38, lcy + 12, 22, th.glow, 0.85);
    drawShadedSphere(ctx, lcx, lcy - 10, 10, '#E2E8F0', '#FFFFFF', '#64748B');
    frame(ctx, rightX, panelY, rightW, panelH, 'LORENTZ γ vs SPEED β = v/c', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0.1c' }, { frac: 1, label: '0.995c' }], [{ frac: 0, label: '1' }, { frac: 0.5, label: '5' }, { frac: 1, label: '10' }], 'Speed β = v/c', 'γ');
    const pts = Array.from({ length: 32 }, (_, i) => {
      const b = 0.05 + (i / 31) * 0.945;
      const g = Math.min(10, 1 / Math.sqrt(1 - b * b));
      return { x: ax + (b / 0.995) * aw, y: ay + ah - ((g - 1) / 9) * ah };
    });
    drawPhosphorCurve(ctx, pts, th.accent, 2.3);
    drawShadedSphere(ctx, ax + (surfer.beta / 0.995) * aw, ay + ah - (Math.min(10, surfer.gamma) - 1) / 9 * ah, 4.5, '#FFE600');
    status = `${surfer.regime} · β=${surfer.beta.toFixed(3)} · γ=${surfer.gamma.toFixed(2)} · Doppler=${surfer.dopplerBlueshift.toFixed(2)}× · Sail=${surfer.sailForceKn.toFixed(3)} kN`;
  } else if (tab === 'cyclops-optic') {
    const { cyclops, cyclopsOpenPct } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'CYCLOPS · RUBY-QUARTZ VISOR BEAM', th.accent);
    const spread = Math.max(4, (cyclopsOpenPct / 100) * 44);
    ctx.fillStyle = '#1E293B'; ctx.fillRect(pad + 26, lcy - 22, 16, 44);
    drawAdditiveGlowDot(ctx, pad + 42, lcy, 18, th.glow, 0.95);
    const grad = ctx.createLinearGradient(pad + 42, lcy, pad + leftW - 14, lcy);
    grad.addColorStop(0, 'rgba(255, 40, 40, 0.95)');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0.18)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(pad + 42, lcy - 8); ctx.lineTo(pad + leftW - 14, lcy - spread); ctx.lineTo(pad + leftW - 14, lcy + spread); ctx.lineTo(pad + 42, lcy + 8); ctx.closePath(); ctx.fill();
    drawPhosphorCurve(ctx, [{ x: pad + 42, y: lcy }, { x: pad + leftW - 14, y: lcy }], '#FEE2E2', 2.2);
    frame(ctx, rightX, panelY, rightW, panelH, 'SPOT DIAMETER & DIFFRACTION', '#FFE600');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '5%' }, { frac: 1, label: '100%' }], [{ frac: 0, label: '0' }, { frac: 1, label: '80 MW' }], 'Visor Aperture %', 'MW');
    const pts = Array.from({ length: 24 }, (_, i) => {
      const f = 0.05 + (i / 23) * 0.95;
      return { x: ax + f * aw, y: ay + ah - Math.min(1, (cyclops.beamPowerMw / Math.max(0.05, cyclopsOpenPct / 100) * f) / 80) * ah };
    });
    drawPhosphorCurve(ctx, pts, th.accent, 2.3);
    drawShadedSphere(ctx, ax + (cyclopsOpenPct / 100) * aw, ay + ah - Math.min(1, cyclops.beamPowerMw / 80) * ah, 4.5, '#FFE600');
    status = `${cyclops.regime} · P=${cyclops.beamPowerMw.toFixed(1)} MW · Div=${cyclops.divergenceMrad.toFixed(2)} mrad · Recoil=${cyclops.photonRecoilN.toFixed(3)} N`;
  } else if (tab === 'wolverine-adamantium') {
    const { wolverine, wolverineImpactKn } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'WOLVERINE · 3 CLAW STRESS CONC.', th.accent);
    for (let c = -1; c <= 1; c++) {
      const cy = lcy + c * 22;
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath(); ctx.moveTo(pad + 34, cy - 4); ctx.lineTo(pad + leftW - 44, cy - 1); ctx.lineTo(pad + leftW - 22, cy); ctx.lineTo(pad + leftW - 44, cy + 4); ctx.lineTo(pad + 34, cy + 4); ctx.closePath(); ctx.fill();
      drawAdditiveGlowDot(ctx, pad + leftW - 24, cy, 12, wolverine.cracks ? '239, 68, 68' : th.glow, 0.8);
    }
    frame(ctx, rightX, panelY, rightW, panelH, 'STRESS K_I vs TOUGHNESS K_Ic', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0' }, { frac: 1, label: '400 kN' }], [{ frac: 0, label: '0' }, { frac: 1, label: '400' }], 'Impact Force (kN)', 'K_I');
    const threshY = ay + ah - Math.min(1, wolverine.fractureToughness / 400) * ah;
    drawPhosphorCurve(ctx, [{ x: ax, y: threshY }, { x: ax + aw, y: threshY }], '#00FF66', 1.6);
    const kLine = [{ x: ax, y: ay + ah }, { x: ax + aw, y: ay + ah - Math.min(1, (wolverine.stressIntensityK / Math.max(1, wolverineImpactKn)) * 400 / 400) * ah }];
    drawPhosphorCurve(ctx, kLine, wolverine.cracks ? '#EF4444' : th.accent, 2.3);
    drawShadedSphere(ctx, ax + (wolverineImpactKn / 400) * aw, ay + ah - Math.min(1, wolverine.stressIntensityK / 400) * ah, 4.5, wolverine.cracks ? '#EF4444' : '#FFE600');
    status = `${wolverine.regime} · K_I=${wolverine.stressIntensityK.toFixed(0)} / K_Ic=${wolverine.fractureToughness.toFixed(0)} · Skel=${wolverine.skeletonMassKg.toFixed(0)} kg`;
  } else if (tab === 'scarlet-witch') {
    const { scarlet, scarletPhi, scarletMu, scarletLam } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'SCARLET WITCH · CHAOS HEX FIELD', th.accent);
    for (let r = 1; r <= 4; r++) {
      const rr = r * 18 + Math.sin(t * 2 + r) * 3;
      ctx.strokeStyle = `rgba(${th.glow}, ${0.8 - r * 0.16})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + t * 0.4 * (r % 2 ? 1 : -1);
        const px = lcx + Math.cos(a) * rr, py = lcy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    }
    drawAdditiveGlowDot(ctx, lcx, lcy, 24, th.glow, 0.9);
    frame(ctx, rightX, panelY, rightW, panelH, 'MEXICAN-HAT POTENTIAL V(φ)', '#EC4899');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '-2' }, { frac: 0.5, label: '0' }, { frac: 1, label: '+2' }], [{ frac: 0, label: '-2' }, { frac: 0.5, label: '0' }, { frac: 1, label: '+4' }], 'Field φ', 'V(φ)');
    const pts = Array.from({ length: 40 }, (_, i) => {
      const p = -2 + (i / 39) * 4;
      const v = -scarletMu * p * p + scarletLam * p ** 4;
      return { x: ax + ((p + 2) / 4) * aw, y: ay + ah - Math.max(0, Math.min(1, (v + 2) / 6)) * ah };
    });
    drawPhosphorCurve(ctx, pts, th.accent, 2.4);
    drawShadedSphere(ctx, ax + ((scarletPhi + 2) / 4) * aw, ay + ah - Math.max(0, Math.min(1, (scarlet.potentialV + 2) / 6)) * ah, 4.5, '#FFE600');
    status = `${scarlet.regime} · V(φ)=${scarlet.potentialV.toFixed(2)} · Tunnel=${scarlet.tunnelProbPct.toFixed(0)}% · Coherence=${scarlet.coherencePct.toFixed(0)}%`;
  } else if (tab === 'quicksilver-mach') {
    const { quicksilver, qsMach } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'QUICKSILVER · MACH SHOCK CONE', th.accent);
    const coneAng = qsMach > 1 ? Math.asin(1 / qsMach) : 1.1;
    drawPhosphorCurve(ctx, [{ x: lcx + 42, y: lcy }, { x: pad + 18, y: lcy - Math.tan(Math.min(1.1, coneAng)) * 90 }], th.accent, 2);
    drawPhosphorCurve(ctx, [{ x: lcx + 42, y: lcy }, { x: pad + 18, y: lcy + Math.tan(Math.min(1.1, coneAng)) * 90 }], th.accent, 2);
    for (let i = 0; i < 6; i++) {
      const lx = pad + leftW - ((t * (150 + qsMach * 40) + i * 50) % leftW);
      drawPhosphorCurve(ctx, [{ x: lx, y: lcy + (i - 2.5) * 14 }, { x: lx - 36, y: lcy + (i - 2.5) * 14 }], '#E2E8F0', 1.5, 0.55);
    }
    drawAdditiveGlowDot(ctx, lcx + 42, lcy, 16, th.glow, 0.9);
    frame(ctx, rightX, panelY, rightW, panelH, 'STAGNATION TEMP T₀ vs MACH', '#FFE600');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: 'M1' }, { frac: 1, label: 'M12' }], [{ frac: 0, label: '300' }, { frac: 1, label: '9000 K' }], 'Mach Speed', 'T₀ (K)');
    const pts = Array.from({ length: 28 }, (_, i) => {
      const m = 0.2 + (i / 27) * 11.8;
      const t0 = 293 * (1 + 0.2 * m * m);
      return { x: ax + (m / 12) * aw, y: ay + ah - Math.min(1, (t0 - 300) / 8700) * ah };
    });
    drawPhosphorCurve(ctx, pts, th.accent, 2.3);
    drawShadedSphere(ctx, ax + (qsMach / 12) * aw, ay + ah - Math.min(1, (quicksilver.stagnationTempK - 300) / 8700) * ah, 4.5, '#FFE600');
    status = `${quicksilver.regime} · v=${Math.round(quicksilver.speedMs)} m/s · T₀=${Math.round(quicksilver.stagnationTempK)} K · ΔP=${quicksilver.overpressureKpa.toFixed(0)} kPa`;
  } else if (tab === 'captain-marvel') {
    const { marvel, marvelMw } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'CAPTAIN MARVEL · BINARY CORE', th.accent);
    drawAdditiveGlowDot(ctx, lcx, lcy, marvel.cherenkovGlow ? 66 : 42, marvel.cherenkovGlow ? '56, 189, 248' : th.glow, 0.85);
    drawShadedSphere(ctx, lcx, lcy, 18, '#FBBF24', '#FEF08A', '#DC2626');
    for (let i = 0; i < 8; i++) {
      const a = t * 2.4 + (i * Math.PI) / 4;
      drawVectorArrow(ctx, lcx, lcy, lcx + Math.cos(a) * 56, lcy + Math.sin(a) * 56, i % 2 ? '#38BDF8' : '#FBBF24', 1.8, 5);
    }
    frame(ctx, rightX, panelY, rightW, panelH, 'PHOTON JET THRUST vs ABSORBED MW', '#38BDF8');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0' }, { frac: 1, label: '500 MW' }], [{ frac: 0, label: '0' }, { frac: 1, label: '5 kN' }], 'Absorbed Power (MW)', 'kN');
    drawPhosphorCurve(ctx, [{ x: ax, y: ay + ah }, { x: ax + aw, y: ay + ah - Math.min(1, ((500 * 1e6) / 1.2e5 / 1000) / 5) * ah }], th.accent, 2.4);
    drawShadedSphere(ctx, ax + (marvelMw / 500) * aw, ay + ah - Math.min(1, marvel.jetThrustKn / 5) * ah, 4.5, '#38BDF8');
    status = `${marvel.regime} · Flux=${marvel.absorbedFluxMwM2.toFixed(0)} MW/m² · T=${Math.round(marvel.binaryTempK)} K · Thrust=${marvel.jetThrustKn.toFixed(2)} kN`;
  } else if (tab === 'helicarrier') {
    const { heli, heliKt } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'S.H.I.E.L.D. · 4-ROTOR HELICARRIER', th.accent);
    ctx.fillStyle = '#0F172A'; ctx.strokeStyle = th.accent; ctx.lineWidth = 1.8;
    ctx.fillRect(lcx - 58, lcy - 22, 116, 44); ctx.strokeRect(lcx - 58, lcy - 22, 116, 44);
    [[-64, -26], [64, -26], [-64, 26], [64, 26]].forEach(([dx, dy]) => {
      const rx = lcx + dx, ry = lcy + dy;
      ctx.strokeStyle = '#00E5FF'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(rx, ry, 18, 0, Math.PI * 2); ctx.stroke();
      for (let b = 0; b < 3; b++) {
        const a = t * 9 + (b * Math.PI * 2) / 3;
        drawPhosphorCurve(ctx, [{ x: rx, y: ry }, { x: rx + Math.cos(a) * 16, y: ry + Math.sin(a) * 16 }], '#E0F2FE', 1.5);
      }
    });
    frame(ctx, rightX, panelY, rightW, panelH, 'HOVER POWER (GW) vs CARRIER MASS', '#FFE600');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '5 kt' }, { frac: 1, label: '200 kt' }], [{ frac: 0, label: '0' }, { frac: 1, label: '45 GW' }], 'Carrier Mass (kt)', 'GW');
    const pts = Array.from({ length: 28 }, (_, i) => {
      const kt = 5 + (i / 27) * 195;
      const pGw = Math.pow(kt * 1e6 * 9.81, 1.5) / Math.sqrt(2 * 1.225 * heli.rotorAreaM2) / 1e9 / 0.72;
      return { x: ax + (kt / 200) * aw, y: ay + ah - Math.min(1, pGw / 45) * ah };
    });
    drawPhosphorCurve(ctx, pts, th.accent, 2.3);
    drawShadedSphere(ctx, ax + (heliKt / 200) * aw, ay + ah - Math.min(1, heli.requiredHoverPowerGw / 45) * ah, 4.5, heli.feasibleConventional ? '#00FF66' : '#EF4444');
    status = `${heli.regime} · P=${heli.requiredHoverPowerGw.toFixed(2)} GW · Fuel=${Math.round(heli.jetFuelTonnesPerHr).toLocaleString()} t/hr · Disk=${heli.diskLoadingKpa.toFixed(1)} kPa`;
  } else {
    // doc-ock-fusion
    const { docOck, docOckMw } = input;
    frame(ctx, pad, panelY, leftW, panelH, 'DOC OCK · TRITIUM SUN & 4 ARMS', th.accent);
    drawAdditiveGlowDot(ctx, lcx, lcy, docOck.contained ? 44 : 58, docOck.contained ? '249, 115, 22' : '239, 68, 68', 0.85);
    drawShadedSphere(ctx, lcx, lcy, 16, '#FBBF24', '#FEF08A', '#EA580C');
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], i) => {
      const ex = lcx + sx * (42 + Math.sin(t * 2 + i) * 6), ey = lcy + sy * (38 + Math.cos(t * 2 + i) * 6);
      drawPhosphorCurve(ctx, [{ x: pad + (sx < 0 ? 12 : leftW - 12), y: panelY + (sy < 0 ? 28 : panelH - 18) }, { x: ex, y: ey }], '#94A3B8', 3.4);
      drawShadedSphere(ctx, ex, ey, 5, docOck.contained ? '#00FF66' : '#EF4444');
    });
    frame(ctx, rightX, panelY, rightW, panelH, 'FUSION GAIN Q vs TRITIUM POWER', '#00FF66');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '10' }, { frac: 1, label: '240 MW' }], [{ frac: 0, label: '0' }, { frac: 1, label: '14' }], 'Tritium Input (MW)', 'Q');
    drawPhosphorCurve(ctx, [{ x: ax, y: ay + ah }, { x: ax + aw, y: ay + ah - Math.min(1, ((240 / 45) * Math.pow(docOck.magneticPinchT / 6, 0.9)) / 14) * ah }], th.accent, 2.4);
    drawShadedSphere(ctx, ax + (docOckMw / 240) * aw, ay + ah - Math.min(1, docOck.fusionGainQ / 14) * ah, 4.5, docOck.contained ? '#00FF66' : '#EF4444');
    status = `${docOck.regime} · Q=${docOck.fusionGainQ.toFixed(2)} · T=${Math.round(docOck.plasmaTempMk)} MK · PID Margin=${docOck.pidMarginPct.toFixed(0)}%`;
  }

  const stripY = h - pad - stripH;
  ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
  ctx.fillRect(pad, stripY, w - pad * 2, stripH);
  ctx.strokeStyle = `${th.accent}66`;
  ctx.strokeRect(pad, stripY, w - pad * 2, stripH);
  ctx.fillStyle = statusCol;
  ctx.font = '600 9.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(status, pad + 10, stripY + 19);
}
