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

const THEME: Record<McuPack2Id, { accent: string; sub: string; bg: string; glow: string }> = {
  'spider-web': { accent: '#FF1744', sub: '#38BDF8', bg: '#150812', glow: '255, 23, 68' },
  'sling-ring': { accent: '#FFB300', sub: '#FFE082', bg: '#191005', glow: '255, 179, 0' },
  'silver-surfer': { accent: '#7DD3FC', sub: '#E2E8F0', bg: '#071526', glow: '125, 211, 252' },
  'cyclops-optic': { accent: '#EF4444', sub: '#FDE047', bg: '#1B0608', glow: '239, 68, 68' },
  'wolverine-adamantium': { accent: '#FACC15', sub: '#CBD5E1', bg: '#131308', glow: '250, 204, 21' },
  'scarlet-witch': { accent: '#EC4899', sub: '#F472B6', bg: '#1B0714', glow: '236, 72, 153' },
  'quicksilver-mach': { accent: '#38BDF8', sub: '#E2E8F0', bg: '#071422', glow: '56, 189, 248' },
  'captain-marvel': { accent: '#FBBF24', sub: '#38BDF8', bg: '#121024', glow: '251, 191, 36' },
  helicarrier: { accent: '#00E5FF', sub: '#FFE600', bg: '#061420', glow: '0, 229, 255' },
  'doc-ock-fusion': { accent: '#F97316', sub: '#00FF66', bg: '#180E06', glow: '249, 115, 22' },
};

function drawCadFrame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, title: string, accent: string) {
  ctx.fillStyle = 'rgba(3, 9, 20, 0.78)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = `${accent}50`;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  const b = 7;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + b); ctx.lineTo(x, y); ctx.lineTo(x + b, y);
  ctx.moveTo(x + w - b, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + b);
  ctx.moveTo(x, y + h - b); ctx.lineTo(x, y + h); ctx.lineTo(x + b, y + h);
  ctx.moveTo(x + w - b, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - b);
  ctx.stroke();
  ctx.strokeStyle = `${accent}24`; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 8, y + 21); ctx.lineTo(x + w - 8, y + 21); ctx.stroke();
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
  ctx.strokeStyle = color; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.setLineDash([]);
  if (label) drawCanvasTag(ctx, x2 - 4, y2 - 4, label, color, 'right');
  ctx.restore();
}

export function renderMcuPack2Frame(input: McuPack2RenderInput): void {
  const { ctx, w, h, t, tab } = input;
  const th = THEME[tab];
  drawCernGridBackdrop(ctx, w, h, {
    accentColor: `rgba(${th.glow}, 0.08)`,
    bgInner: th.bg,
    bgOuter: '#020409',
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

  if (tab === 'spider-web') {
    const { spider, spiderDropM, spiderLenM } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'SPIDER-MAN · PENDULUM TENSION & ARC', th.accent);
    const pivotX = lcx, pivotY = panelY + 36;
    const lenPx = Math.min(panelH - 72, 56 + spiderLenM * 1.45);
    // Dashed pendulum trajectory arc
    ctx.save(); ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)'; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.arc(pivotX, pivotY, lenPx, Math.PI * 0.25, Math.PI * 0.75); ctx.stroke(); ctx.restore();
    // City anchor bracket
    ctx.fillStyle = '#334155'; ctx.fillRect(pivotX - 18, pivotY - 8, 36, 8);
    const ang = Math.sin(t * 2.1) * 0.72;
    const bx = pivotX + Math.sin(ang) * lenPx, by = pivotY + Math.cos(ang) * lenPx;
    drawPhosphorCurve(ctx, [{ x: pivotX, y: pivotY }, { x: bx, y: by }], spider.breaksSilk ? '#EF4444' : '#E2E8F0', 2.2);
    // Velocity tangent & tension vectors
    drawVectorArrow(ctx, bx, by, bx + Math.cos(ang) * 48, by - Math.sin(ang) * 48, '#38BDF8', 2.2, 6);
    drawVectorArrow(ctx, bx, by, bx - Math.sin(ang) * 34, by - Math.cos(ang) * 34, '#FFE600', 1.8, 5);
    drawAdditiveGlowDot(ctx, bx, by, 18, th.glow, 0.85);
    drawShadedSphere(ctx, bx, by, 8.5, '#FF1744', '#FECDD3', '#1D4ED8');
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, spider.breaksSilk ? 'WEB SNAPPED (>1.5 GPa)!' : `RELEASE RANGE ≈ ${spider.releaseRangeM.toFixed(1)} m`, spider.breaksSilk ? '#EF4444' : '#00FF66', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'SILK STRESS σ (GPa) vs DROP HEIGHT', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '2m' }, { frac: 1, label: `${Math.round(spiderLenM)}m` }], [{ frac: 0, label: '0' }, { frac: 0.5, label: '1.5' }, { frac: 1, label: '3 GPa' }], 'Drop Height h', 'GPa');
    const pts = Array.from({ length: 28 }, (_, i) => {
      const hh = 2 + (i / 27) * (spiderLenM * 0.95 - 2);
      const ten = 76 * 9.81 * (1 + (2 * hh) / spiderLenM);
      const st = ten / Math.max(1e-7, Math.PI * 0.001 ** 2) / 1e9;
      return { x: ax + (hh / spiderLenM) * aw, y: ay + ah - Math.min(1, st / 3) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(255, 23, 68, 0.16)');
    drawPhosphorCurve(ctx, pts, '#FF1744', 2.4);
    drawRefDashedLine(ctx, ax, ay + ah * 0.5, ax + aw, ay + ah * 0.5, 'rgba(255,230,0,0.6)', 'Silk 1.5 GPa');
    const mx = ax + (spiderDropM / spiderLenM) * aw, my = ay + ah - Math.min(1, spider.stressGpa / 3) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '255,230,0', 0.9);
    drawShadedSphere(ctx, mx, my, 4.8, '#FFE600');
    status = `${spider.regime} · v=${spider.swingSpeedMs.toFixed(1)} m/s · T=${spider.tensionKn.toFixed(2)} kN · σ=${spider.stressGpa.toFixed(2)} GPa · SF=${spider.safetyFactor.toFixed(2)}`;
  } else if (tab === 'sling-ring') {
    const { sling } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'DR. STRANGE · MANDALA PORTAL APERTURE', th.accent);
    const pr = Math.min(panelH * 0.34, 28 + sling.throatRadiusM * 7);
    drawAdditiveGlowDot(ctx, lcx, lcy, pr * 1.65, th.glow, 0.6);
    // Rotating geometric Eldritch mandala square + circle
    ctx.save(); ctx.translate(lcx, lcy); ctx.rotate(t * 0.6);
    ctx.strokeStyle = 'rgba(255, 179, 0, 0.45)'; ctx.lineWidth = 1.3;
    ctx.strokeRect(-pr * 0.66, -pr * 0.66, pr * 1.32, pr * 1.32);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-pr * 0.66, -pr * 0.66, pr * 1.32, pr * 1.32);
    ctx.restore();
    // Swirling spark ring emitter
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + t * 3.8;
      const rx = lcx + Math.cos(a) * pr, ry = lcy + Math.sin(a) * pr;
      drawAdditiveGlowDot(ctx, rx, ry, 5.5, '255, 200, 60', 0.9);
      drawPhosphorCurve(ctx, [{ x: rx, y: ry }, { x: lcx + Math.cos(a + 0.35) * (pr + 14), y: lcy + Math.sin(a + 0.35) * (pr + 14) }], '#FFB300', 1.4, 0.72);
    }
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `THROAT r=${sling.throatRadiusM.toFixed(1)} m · LENS=${sling.lensingAngleDeg.toFixed(0)}°`, th.accent, 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'POINCARÉ RECURRENCE vs REWIND %', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0%' }, { frac: 1, label: '100%' }], [{ frac: 0, label: '10⁴' }, { frac: 1, label: '10⁵⁶ yr' }], 'Entropy Order Rewind %', 'log₁₀ yr');
    const pts = Array.from({ length: 22 }, (_, i) => ({ x: ax + (i / 21) * aw, y: ay + ah - (i / 21) * ah }));
    fillCurveArea(ctx, pts, ay + ah, 'rgba(255, 179, 0, 0.16)');
    drawPhosphorCurve(ctx, pts, th.accent, 2.5);
    const mx = ax + (sling.entropyOrderPct / 100) * aw, my = ay + ah - (sling.entropyOrderPct / 100) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '0, 229, 255', 0.9);
    drawShadedSphere(ctx, mx, my, 5, '#00E5FF');
    status = `${sling.regime} · E=${sling.portalEnergyTj.toFixed(1)} TJ · Recurrence ≈ 10^${Math.round(sling.recurrenceLog10Yr)} yr`;
  } else if (tab === 'silver-surfer') {
    const { surfer, surferBetaPct } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'SILVER SURFER · COSMIC SAIL & BLUESHIFT', th.accent);
    for (let s = 0; s < 10; s++) {
      const sy = panelY + 30 + s * ((panelH - 52) / 9);
      const sx = pad + leftW - (((t * (130 + surferBetaPct * 3.4) + s * 46) % (leftW - 10)));
      drawPhosphorCurve(ctx, [{ x: sx, y: sy }, { x: sx - 44, y: sy }], s % 2 ? '#7DD3FC' : '#E2E8F0', 1.4, 0.55);
    }
    // Metallic gradient board + propulsion plasma ribbon
    const bdG = ctx.createLinearGradient(lcx - 62, lcy, lcx + 62, lcy);
    bdG.addColorStop(0, '#475569'); bdG.addColorStop(0.5, '#F8FAFC'); bdG.addColorStop(1, '#38BDF8');
    ctx.fillStyle = bdG; ctx.strokeStyle = '#7DD3FC'; ctx.lineWidth = 1.6;
    ctx.save(); ctx.translate(lcx, lcy + 8); ctx.rotate(-0.12);
    ctx.beginPath(); ctx.ellipse(0, 0, 62, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    drawAdditiveGlowDot(ctx, lcx - 50, lcy + 14, 28, '125, 211, 252', 0.9);
    drawShadedSphere(ctx, lcx, lcy - 10, 12, '#E2E8F0', '#FFFFFF', '#475569');
    drawVectorArrow(ctx, lcx + 14, lcy - 4, lcx + 76, lcy - 14, '#7DD3FC', 2.4, 7);
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `DOPPLER BLUESHIFT = ${surfer.dopplerBlueshift.toFixed(2)}×`, '#7DD3FC', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'LORENTZ FACTOR γ vs SPEED β = v/c', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0.1c' }, { frac: 1, label: '0.995c' }], [{ frac: 0, label: '1' }, { frac: 0.5, label: '5' }, { frac: 1, label: '10' }], 'Speed β = v/c', 'γ');
    const pts = Array.from({ length: 34 }, (_, i) => {
      const b = 0.05 + (i / 33) * 0.945;
      const g = Math.min(10, 1 / Math.sqrt(1 - b * b));
      return { x: ax + (b / 0.995) * aw, y: ay + ah - ((g - 1) / 9) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(125, 211, 252, 0.16)');
    drawPhosphorCurve(ctx, pts, th.accent, 2.5);
    const mx = ax + (surfer.beta / 0.995) * aw, my = ay + ah - (Math.min(10, surfer.gamma) - 1) / 9 * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '255,230,0', 0.9);
    drawShadedSphere(ctx, mx, my, 5, '#FFE600');
    status = `${surfer.regime} · β=${surfer.beta.toFixed(3)} · γ=${surfer.gamma.toFixed(2)} · Doppler=${surfer.dopplerBlueshift.toFixed(2)}× · Sail=${surfer.sailForceKn.toFixed(3)} kN`;
  } else if (tab === 'cyclops-optic') {
    const { cyclops, cyclopsOpenPct } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'CYCLOPS · DIFFRACTION & RUBY APERTURE', th.accent);
    const vx = pad + 42, spread = Math.max(6, (cyclopsOpenPct / 100) * 56);
    // Visor machined titanium frame
    ctx.fillStyle = '#334155'; ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 1.6;
    ctx.fillRect(vx - 18, lcy - 28, 18, 56); ctx.strokeRect(vx - 18, lcy - 28, 18, 56);
    ctx.fillStyle = '#EF4444'; ctx.fillRect(vx - 2, lcy - 12, 4, 24);
    const beamG = ctx.createLinearGradient(vx, lcy, pad + leftW - 14, lcy);
    beamG.addColorStop(0, 'rgba(255, 60, 60, 0.95)'); beamG.addColorStop(0.5, 'rgba(239, 68, 68, 0.55)'); beamG.addColorStop(1, 'rgba(239, 68, 68, 0.14)');
    ctx.fillStyle = beamG;
    ctx.beginPath(); ctx.moveTo(vx, lcy - 8); ctx.lineTo(pad + leftW - 14, lcy - spread); ctx.lineTo(pad + leftW - 14, lcy + spread); ctx.lineTo(vx, lcy + 8); ctx.closePath(); ctx.fill();
    drawAdditiveGlowDot(ctx, vx + 4, lcy, 22, '239, 68, 68', 0.95);
    drawPhosphorCurve(ctx, [{ x: vx, y: lcy }, { x: pad + leftW - 14, y: lcy }], '#FEE2E2', 2.4);
    // Diffraction fringe ring target
    const tx = pad + leftW - 22;
    drawAdditiveGlowDot(ctx, tx, lcy, spread * 0.65, '255, 60, 60', 0.6);
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `SPOT ${cyclops.spotDiameterCm.toFixed(1)} cm · DIV ${cyclops.divergenceMrad.toFixed(2)} mrad`, '#FDE047', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'DELIVERED BEAM POWER vs APERTURE %', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '5%' }, { frac: 1, label: '100%' }], [{ frac: 0, label: '0' }, { frac: 1, label: '80 MW' }], 'Visor Aperture %', 'MW');
    const pts = Array.from({ length: 24 }, (_, i) => {
      const f = 0.05 + (i / 23) * 0.95;
      return { x: ax + f * aw, y: ay + ah - Math.min(1, ((cyclops.beamPowerMw / Math.max(0.05, cyclopsOpenPct / 100)) * f) / 80) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(239, 68, 68, 0.16)');
    drawPhosphorCurve(ctx, pts, '#EF4444', 2.5);
    drawShadedSphere(ctx, ax + (cyclopsOpenPct / 100) * aw, ay + ah - Math.min(1, cyclops.beamPowerMw / 80) * ah, 5, '#FFE600');
    status = `${cyclops.regime} · P=${cyclops.beamPowerMw.toFixed(1)} MW · Div=${cyclops.divergenceMrad.toFixed(2)} mrad · Recoil=${cyclops.photonRecoilN.toFixed(3)} N`;
  } else if (tab === 'wolverine-adamantium') {
    const { wolverine, wolverineImpactKn } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'WOLVERINE · ADAMANTIUM TIP STRESS', th.accent);
    // Metallic bevel-shaded triple blades
    for (let c = -1; c <= 1; c++) {
      const cy = lcy + c * 26;
      const bg = ctx.createLinearGradient(0, cy - 6, 0, cy + 6);
      bg.addColorStop(0, '#F8FAFC'); bg.addColorStop(0.5, '#64748B'); bg.addColorStop(1, '#E2E8F0');
      ctx.fillStyle = bg; ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad + 26, cy - 6); ctx.lineTo(pad + leftW - 50, cy - 4);
      ctx.lineTo(pad + leftW - 18, cy); ctx.lineTo(pad + leftW - 50, cy + 5); ctx.lineTo(pad + 26, cy + 5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      drawAdditiveGlowDot(ctx, pad + leftW - 22, cy, 18, wolverine.cracks ? '239, 68, 68' : '250, 204, 21', 0.85);
    }
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `SKELETON MASS ${wolverine.skeletonMassKg.toFixed(0)} kg · PENALTY +${wolverine.sprintPenaltyPct.toFixed(0)}%`, '#FACC15', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'FRACTURE STRESS K_I vs TOUGHNESS K_Ic', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0' }, { frac: 1, label: '400 kN' }], [{ frac: 0, label: '0' }, { frac: 1, label: '400' }], 'Impact Force (kN)', 'K_I');
    const threshY = ay + ah - Math.min(1, wolverine.fractureToughness / 400) * ah;
    drawRefDashedLine(ctx, ax, threshY, ax + aw, threshY, '#00FF66', `K_Ic=${Math.round(wolverine.fractureToughness)}`);
    const kLine = [{ x: ax, y: ay + ah }, { x: ax + aw, y: ay + ah - Math.min(1, (wolverine.stressIntensityK / Math.max(1, wolverineImpactKn)) * 400 / 400) * ah }];
    fillCurveArea(ctx, kLine, ay + ah, 'rgba(250, 204, 21, 0.14)');
    drawPhosphorCurve(ctx, kLine, wolverine.cracks ? '#EF4444' : '#FACC15', 2.5);
    drawShadedSphere(ctx, ax + (wolverineImpactKn / 400) * aw, ay + ah - Math.min(1, wolverine.stressIntensityK / 400) * ah, 5, wolverine.cracks ? '#EF4444' : '#FFE600');
    status = `${wolverine.regime} · K_I=${wolverine.stressIntensityK.toFixed(0)} / K_Ic=${wolverine.fractureToughness.toFixed(0)} · Skel=${wolverine.skeletonMassKg.toFixed(0)} kg`;
  } else if (tab === 'scarlet-witch') {
    const { scarlet, scarletPhi, scarletMu, scarletLam } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'SCARLET WITCH · CHAOS HEX & SYMMETRY', th.accent);
    drawAdditiveGlowDot(ctx, lcx, lcy, 58, th.glow, 0.65);
    for (let r = 1; r <= 4; r++) {
      const rr = r * 19 + Math.sin(t * 2.5 + r) * 3.5;
      ctx.strokeStyle = `rgba(236, 72, 153, ${0.9 - r * 0.17})`; ctx.lineWidth = 2.2 - r * 0.2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + t * 0.45 * (r % 2 ? 1 : -1);
        const px = lcx + Math.cos(a) * rr, py = lcy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    }
    drawShadedSphere(ctx, lcx, lcy, 12, '#EC4899', '#FCE7F3', '#831843');
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `TUNNEL PROB = ${scarlet.tunnelProbPct.toFixed(0)}% · ${scarlet.symmetryBroken ? 'EWSB BROKEN' : 'SYMMETRIC'}`, '#F472B6', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'MEXICAN-HAT POTENTIAL V(φ) = −μ²φ² + λφ⁴', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '-2' }, { frac: 0.5, label: '0' }, { frac: 1, label: '+2' }], [{ frac: 0, label: '-2' }, { frac: 0.5, label: '0' }, { frac: 1, label: '+4' }], 'Field φ', 'V(φ)');
    const pts = Array.from({ length: 44 }, (_, i) => {
      const p = -2 + (i / 43) * 4;
      const v = -scarletMu * p * p + scarletLam * p ** 4;
      return { x: ax + ((p + 2) / 4) * aw, y: ay + ah - Math.max(0, Math.min(1, (v + 2) / 6)) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(236, 72, 153, 0.16)');
    drawPhosphorCurve(ctx, pts, '#EC4899', 2.6);
    const mx = ax + ((scarletPhi + 2) / 4) * aw, my = ay + ah - Math.max(0, Math.min(1, (scarlet.potentialV + 2) / 6)) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 13, '255,230,0', 0.9);
    drawShadedSphere(ctx, mx, my, 5, '#FFE600');
    status = `${scarlet.regime} · V(φ)=${scarlet.potentialV.toFixed(2)} · Tunnel=${scarlet.tunnelProbPct.toFixed(0)}% · Coherence=${scarlet.coherencePct.toFixed(0)}%`;
  } else if (tab === 'quicksilver-mach') {
    const { quicksilver, qsMach } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'QUICKSILVER · OBLIQUE SHOCK & HEATING', th.accent);
    const tipX = lcx + 58, coneAng = qsMach > 1 ? Math.asin(1 / qsMach) : 1.05;
    // Plasma stagnation bow heating cone
    drawAdditiveGlowDot(ctx, tipX, lcy, Math.min(54, 16 + qsMach * 3.5), qsMach >= 5 ? '251, 146, 60' : '56, 189, 248', 0.72);
    drawPhosphorCurve(ctx, [{ x: tipX, y: lcy }, { x: pad + 14, y: lcy - Math.tan(Math.min(1.05, coneAng)) * 130 }], '#38BDF8', 2.2);
    drawPhosphorCurve(ctx, [{ x: tipX, y: lcy }, { x: pad + 14, y: lcy + Math.tan(Math.min(1.05, coneAng)) * 130 }], '#38BDF8', 2.2);
    for (let i = 0; i < 8; i++) {
      const lx = pad + leftW - (((t * (170 + qsMach * 44) + i * 42) % (leftW - 12)));
      drawPhosphorCurve(ctx, [{ x: lx, y: panelY + 34 + i * 24 }, { x: lx - 40, y: panelY + 34 + i * 24 }], '#E2E8F0', 1.4, 0.52);
    }
    drawShadedSphere(ctx, tipX, lcy, 10, '#E2E8F0', '#FFFFFF', '#0284C7');
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `MACH ${qsMach.toFixed(1)} · T₀ = ${Math.round(quicksilver.stagnationTempK)} K`, '#38BDF8', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'STAGNATION TEMP T₀ = T(1 + 0.2M²)', '#FFE600');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: 'M1' }, { frac: 1, label: 'M12' }], [{ frac: 0, label: '300' }, { frac: 1, label: '9000 K' }], 'Mach Speed', 'T₀ (K)');
    const pts = Array.from({ length: 30 }, (_, i) => {
      const m = 0.2 + (i / 29) * 11.8;
      const t0 = 293 * (1 + 0.2 * m * m);
      return { x: ax + (m / 12) * aw, y: ay + ah - Math.min(1, (t0 - 300) / 8700) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(56, 189, 248, 0.16)');
    drawPhosphorCurve(ctx, pts, th.accent, 2.5);
    drawRefDashedLine(ctx, ax, ay + ah - ((1800 - 300) / 8700) * ah, ax + aw, ay + ah - ((1800 - 300) / 8700) * ah, 'rgba(239,68,68,0.5)', 'Steel Melt');
    drawShadedSphere(ctx, ax + (qsMach / 12) * aw, ay + ah - Math.min(1, (quicksilver.stagnationTempK - 300) / 8700) * ah, 5, '#FFE600');
    status = `${quicksilver.regime} · v=${Math.round(quicksilver.speedMs)} m/s · T₀=${Math.round(quicksilver.stagnationTempK)} K · ΔP=${quicksilver.overpressureKpa.toFixed(0)} kPa`;
  } else if (tab === 'captain-marvel') {
    const { marvel, marvelMw } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'CAPTAIN MARVEL · BINARY STAR ABSORPTION', th.accent);
    drawAdditiveGlowDot(ctx, lcx, lcy, marvel.cherenkovGlow ? 76 : 48, marvel.cherenkovGlow ? '56, 189, 248' : '251, 191, 36', 0.85);
    // Rotating Hala 8-point starburst rings
    ctx.save(); ctx.translate(lcx, lcy); ctx.rotate(t * 0.7);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      drawVectorArrow(ctx, Math.cos(a) * 18, Math.sin(a) * 18, Math.cos(a) * 62, Math.sin(a) * 62, i % 2 ? '#38BDF8' : '#FBBF24', 2, 6);
    }
    ctx.restore();
    drawShadedSphere(ctx, lcx, lcy, 20, '#FBBF24', '#FEF9C3', '#DC2626');
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `BINARY T = ${Math.round(marvel.binaryTempK)} K · γ = ${marvel.gammaFactor.toFixed(2)}`, '#FBBF24', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'PHOTON JET THRUST vs ABSORBED MW', '#38BDF8');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0' }, { frac: 1, label: '500 MW' }], [{ frac: 0, label: '0' }, { frac: 1, label: '5 kN' }], 'Absorbed Power (MW)', 'kN');
    const pts = [{ x: ax, y: ay + ah }, { x: ax + aw, y: ay + ah - Math.min(1, ((500 * 1e6) / 1.2e5 / 1000) / 5) * ah }];
    fillCurveArea(ctx, pts, ay + ah, 'rgba(251, 191, 36, 0.16)');
    drawPhosphorCurve(ctx, pts, th.accent, 2.5);
    drawShadedSphere(ctx, ax + (marvelMw / 500) * aw, ay + ah - Math.min(1, marvel.jetThrustKn / 5) * ah, 5, '#38BDF8');
    status = `${marvel.regime} · Flux=${marvel.absorbedFluxMwM2.toFixed(0)} MW/m² · T=${Math.round(marvel.binaryTempK)} K · Thrust=${marvel.jetThrustKn.toFixed(2)} kN`;
  } else if (tab === 'helicarrier') {
    const { heli, heliKt } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'S.H.I.E.L.D. · 4-ROTOR CARRIER DECK CAD', th.accent);
    // Detailed angled flight deck carrier planform
    const deckG = ctx.createLinearGradient(lcx - 66, lcy - 28, lcx + 66, lcy + 28);
    deckG.addColorStop(0, '#1E293B'); deckG.addColorStop(0.5, '#0F172A'); deckG.addColorStop(1, '#1E293B');
    ctx.fillStyle = deckG; ctx.strokeStyle = '#00E5FF'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(lcx - 64, lcy - 18); ctx.lineTo(lcx + 56, lcy - 26); ctx.lineTo(lcx + 76, lcy);
    ctx.lineTo(lcx + 56, lcy + 26); ctx.lineTo(lcx - 64, lcy + 18);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Runway dashed centerline
    drawRefDashedLine(ctx, lcx - 56, lcy, lcx + 64, lcy, 'rgba(255,230,0,0.65)');
    // 4 spinning shrouded turbines with downwash blur rings
    [[-66, -34], [58, -36], [-66, 34], [58, 36]].forEach(([dx, dy]) => {
      const rx = lcx + dx, ry = lcy + dy;
      drawAdditiveGlowDot(ctx, rx, ry, 24, '0, 229, 255', 0.4);
      ctx.strokeStyle = '#00E5FF'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(rx, ry, 21, 0, Math.PI * 2); ctx.stroke();
      for (let b = 0; b < 4; b++) {
        const a = t * 11 + (b * Math.PI) / 2;
        drawPhosphorCurve(ctx, [{ x: rx, y: ry }, { x: rx + Math.cos(a) * 18, y: ry + Math.sin(a) * 18 }], '#E0F2FE', 1.8);
      }
      drawShadedSphere(ctx, rx, ry, 4, '#00E5FF');
    });
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `HOVER ${heli.requiredHoverPowerGw.toFixed(2)} GW · ${heli.diskLoadingKpa.toFixed(1)} kPa`, heli.feasibleConventional ? '#00FF66' : '#EF4444', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'MOMENTUM HOVER POWER P = T^(3/2)/√(2ρA)', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '5 kt' }, { frac: 1, label: '200 kt' }], [{ frac: 0, label: '0' }, { frac: 1, label: '45 GW' }], 'Carrier Mass (kt)', 'GW');
    const pts = Array.from({ length: 28 }, (_, i) => {
      const kt = 5 + (i / 27) * 195;
      const pGw = Math.pow(kt * 1e6 * 9.81, 1.5) / Math.sqrt(2 * 1.225 * heli.rotorAreaM2) / 1e9 / 0.72;
      return { x: ax + (kt / 200) * aw, y: ay + ah - Math.min(1, pGw / 45) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(0, 229, 255, 0.16)');
    drawPhosphorCurve(ctx, pts, '#00E5FF', 2.5);
    drawRefDashedLine(ctx, ax, ay + ah - (1.0 / 45) * ah, ax + aw, ay + ah - (1.0 / 45) * ah, 'rgba(0,255,102,0.55)', '1 GW Plant');
    drawShadedSphere(ctx, ax + (heliKt / 200) * aw, ay + ah - Math.min(1, heli.requiredHoverPowerGw / 45) * ah, 5, heli.feasibleConventional ? '#00FF66' : '#EF4444');
    status = `${heli.regime} · P=${heli.requiredHoverPowerGw.toFixed(2)} GW · Fuel=${Math.round(heli.jetFuelTonnesPerHr).toLocaleString()} t/hr · Disk=${heli.diskLoadingKpa.toFixed(1)} kPa`;
  } else {
    // doc-ock-fusion
    const { docOck, docOckMw } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'DOC OCK · MAGNETIC PINCH & 4 PID ARMS', th.accent);
    // Concentric pinch containment rings
    [52, 38, 26].forEach((r, idx) => {
      ctx.strokeStyle = docOck.contained ? `rgba(249, 115, 22, ${0.35 + idx * 0.2})` : 'rgba(239, 68, 68, 0.7)';
      ctx.lineWidth = idx === 2 ? 2 : 1.1; ctx.beginPath(); ctx.arc(lcx, lcy, r, 0, Math.PI * 2); ctx.stroke();
    });
    drawAdditiveGlowDot(ctx, lcx, lcy, docOck.contained ? 50 : 68, docOck.contained ? '249, 115, 22' : '239, 68, 68', 0.9);
    drawShadedSphere(ctx, lcx, lcy, 19, '#FBBF24', '#FEF08A', '#EA580C');
    // Segmented metallic robotic tentacles with glowing PID claws
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], i) => {
      const startX = pad + (sx < 0 ? 14 : leftW - 14);
      const startY = panelY + (sy < 0 ? 30 : panelH - 16);
      const midX = lcx + sx * 68, midY = lcy + sy * 12 + Math.sin(t * 2.5 + i) * 8;
      const endX = lcx + sx * 34, endY = lcy + sy * 30;
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 4.2; ctx.beginPath();
      ctx.moveTo(startX, startY); ctx.quadraticCurveTo(midX, midY, endX, endY); ctx.stroke();
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      drawAdditiveGlowDot(ctx, endX, endY, 10, docOck.contained ? '0, 255, 102' : '239, 68, 68', 0.9);
      drawShadedSphere(ctx, endX, endY, 4.5, docOck.contained ? '#00FF66' : '#EF4444');
    });

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'FUSION GAIN Q vs TRITIUM INPUT (MW)', th.sub);
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '10' }, { frac: 1, label: '240 MW' }], [{ frac: 0, label: '0' }, { frac: 1, label: '14' }], 'Tritium Input (MW)', 'Q');
    const pts = [{ x: ax, y: ay + ah }, { x: ax + aw, y: ay + ah - Math.min(1, ((240 / 45) * Math.pow(docOck.magneticPinchT / 6, 0.9)) / 14) * ah }];
    fillCurveArea(ctx, pts, ay + ah, 'rgba(249, 115, 22, 0.16)');
    drawPhosphorCurve(ctx, pts, '#F97316', 2.5);
    drawRefDashedLine(ctx, ax, ay + ah - (1 / 14) * ah, ax + aw, ay + ah - (1 / 14) * ah, 'rgba(0,255,102,0.55)', 'Q=1 Break-even');
    drawShadedSphere(ctx, ax + (docOckMw / 240) * aw, ay + ah - Math.min(1, docOck.fusionGainQ / 14) * ah, 5, docOck.contained ? '#00FF66' : '#EF4444');
    status = `${docOck.regime} · Q=${docOck.fusionGainQ.toFixed(2)} · T=${Math.round(docOck.plasmaTempMk)} MK · PID Margin=${docOck.pidMarginPct.toFixed(0)}%`;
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
