import type {
  BeamlineResult,
  CorePhysicsSubTab,
  OpticsBenchResult,
  SemiconductorResult,
  ThermoEngineResult,
} from '@cern-x/sim-core';
import {
  drawAdditiveGlowDot,
  drawAxisChartFrame,
  drawCanvasTag,
  drawCernGridBackdrop,
  drawPhosphorCurve,
  drawShadedSphere,
} from '@/lib/cernVisuals';

export interface CorePhysicsRenderInput {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  t: number;
  tab: CorePhysicsSubTab;
  beam: BeamlineResult;
  optics: OpticsBenchResult;
  incidentDeg: number;
  focalCm: number;
  objectDistCm: number;
  thermo: ThermoEngineResult;
  semicon: SemiconductorResult;
  oxideNm: number;
}

function drawCadFrame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, title: string, accent: string) {
  ctx.fillStyle = 'rgba(3, 9, 20, 0.8)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = `${accent}48`; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
  const b = 7;
  ctx.strokeStyle = accent; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + b); ctx.lineTo(x, y); ctx.lineTo(x + b, y);
  ctx.moveTo(x + w - b, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + b);
  ctx.moveTo(x, y + h - b); ctx.lineTo(x, y + h); ctx.lineTo(x + b, y + h);
  ctx.moveTo(x + w - b, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - b);
  ctx.stroke();
  drawCanvasTag(ctx, x + 9, y + 14, title, accent, 'left');
}

function fillCurve(ctx: CanvasRenderingContext2D, pts: { x: number; y: number }[], baseY: number, rgba: string) {
  if (pts.length < 2) return;
  ctx.save(); ctx.fillStyle = rgba; ctx.beginPath();
  ctx.moveTo(pts[0].x, baseY); for (const p of pts) ctx.lineTo(p.x, p.y); ctx.lineTo(pts[pts.length - 1].x, baseY);
  ctx.closePath(); ctx.fill(); ctx.restore();
}

export function renderCorePhysicsFrame(input: CorePhysicsRenderInput): void {
  const { ctx, w, h, t, tab } = input;
  drawCernGridBackdrop(ctx, w, h, { accentColor: 'rgba(0, 229, 255, 0.06)', bgInner: '#071426', bgOuter: '#020408', gridStep: 24, showScanlines: true });

  const pad = 14, stripH = 30;
  const panelY = pad, panelH = h - pad * 2 - stripH - 8;
  const leftW = Math.round((w - pad * 3) * 0.54);
  const rightX = pad * 2 + leftW, rightW = w - rightX - pad;
  const lcx = pad + leftW * 0.5, lcy = panelY + panelH * 0.54;
  const ax = rightX + 42, ay = panelY + 36, aw = rightW - 58, ah = panelH - 68;

  let status = '';
  let statusColor = '#00FF66';

  if (tab === 'beamline-builder') {
    const { beam } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'COURANT-SNYDER LATTICE & BEAM ENVELOPE', '#00E5FF');
    const maxS = Math.max(1, beam.envelopePoints[beam.envelopePoints.length - 1].sM);
    const maxBeta = Math.max(20, beam.betaMaxM * 1.15);
    const sx = (s: number) => pad + 18 + (s / maxS) * (leftW - 36);
    // Beam axis
    ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(pad + 14, lcy); ctx.lineTo(pad + leftW - 14, lcy); ctx.stroke(); ctx.setLineDash([]);
    // Magnet element blocks
    beam.envelopePoints.slice(1).forEach((el, idx) => {
      const prevS = beam.envelopePoints[idx].sM;
      const x1 = sx(prevS), x2 = sx(el.sM);
      const col = el.type === 'QF' ? '#00E5FF' : el.type === 'QD' ? '#FF0055' : el.type === 'DIPOLE' ? '#FBBF24' : el.type === 'COLL' ? '#94A3B8' : 'transparent';
      if (el.type !== 'DRIFT') {
        ctx.fillStyle = `${col}22`; ctx.strokeStyle = col; ctx.lineWidth = 1.5;
        ctx.fillRect(x1 + 1, lcy - 54, Math.max(8, x2 - x1 - 2), 108);
        ctx.strokeRect(x1 + 1, lcy - 54, Math.max(8, x2 - x1 - 2), 108);
        drawCanvasTag(ctx, (x1 + x2) * 0.5, lcy + 66, el.type, col, 'center');
      }
    });
    // Symmetric glowing beam envelope ±sqrt(beta)
    const topPts = beam.envelopePoints.map((p) => ({ x: sx(p.sM), y: lcy - (p.betaM / maxBeta) * 52 }));
    const botPts = beam.envelopePoints.map((p) => ({ x: sx(p.sM), y: lcy + (p.betaM / maxBeta) * 52 }));
    drawPhosphorCurve(ctx, topPts, beam.stable ? '#00FF66' : '#EF4444', 2.4);
    drawPhosphorCurve(ctx, botPts, beam.stable ? '#00FF66' : '#EF4444', 2.4);
    // Moving proton bunch pulse
    const u = (t * 0.25) % 1;
    drawAdditiveGlowDot(ctx, pad + 18 + u * (leftW - 36), lcy, 10, '255, 230, 0', 0.9);

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'β(s) OPTICAL FUNCTION (m)', '#00FF66');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0m' }, { frac: 1, label: `${maxS.toFixed(0)}m` }], [{ frac: 0, label: '0' }, { frac: 1, label: `${Math.round(maxBeta)}m` }], 'Longitudinal s (m)', 'β(m)');
    const bPts = beam.envelopePoints.map((p) => ({ x: ax + (p.sM / maxS) * aw, y: ay + ah - (p.betaM / maxBeta) * ah }));
    fillCurve(ctx, bPts, ay + ah, beam.stable ? 'rgba(0,255,102,0.16)' : 'rgba(239,68,68,0.18)');
    drawPhosphorCurve(ctx, bPts, beam.stable ? '#00FF66' : '#EF4444', 2.4);
    status = `LATTICE: ${beam.stable ? 'STABLE' : 'UNSTABLE!'} · Tr(M)=${beam.trace.toFixed(2)} · μ=${beam.phaseAdvanceDeg.toFixed(1)}° · β_max=${beam.betaMaxM.toFixed(1)} m · σ=${beam.rmsSpotMaxMm.toFixed(2)} mm`;
    statusColor = beam.stable ? '#00FF66' : '#FF0055';
  } else if (tab === 'optics-bench') {
    const { optics, incidentDeg } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'SNELL REFRACTION & LASER CAVITY BENCH', '#00E5FF');
    // Vertical glass interface block
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'; ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.6;
    ctx.fillRect(lcx, panelY + 26, leftW * 0.44, panelH - 42); ctx.strokeRect(lcx, panelY + 26, leftW * 0.44, panelH - 42);
    ctx.save(); ctx.strokeStyle = 'rgba(148,163,184,0.4)'; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(pad + 18, lcy); ctx.lineTo(pad + leftW - 18, lcy); ctx.stroke(); ctx.restore();
    const r1 = (incidentDeg * Math.PI) / 180;
    const r2 = (optics.refractedDeg * Math.PI) / 180;
    drawPhosphorCurve(ctx, [{ x: lcx - Math.cos(r1) * 95, y: lcy - Math.sin(r1) * 95 }, { x: lcx, y: lcy }], '#FFE600', 2.5);
    drawAdditiveGlowDot(ctx, lcx, lcy, 12, '0, 229, 255', 0.9);
    drawPhosphorCurve(ctx, [{ x: lcx, y: lcy }, { x: lcx + Math.cos(r2) * 95, y: lcy + Math.sin(r2) * 95 }], optics.totalInternalReflection ? '#FF0055' : '#00E5FF', 2.5);
    drawCanvasTag(ctx, lcx - 56, lcy - 54, `θ₁=${incidentDeg}°`, '#FFE600', 'center');
    drawCanvasTag(ctx, lcx + 62, lcy + 56, `θ₂=${optics.refractedDeg.toFixed(1)}°`, '#00E5FF', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'MALUS POLARIZATION I = I₀ cos²(θ)', '#FFE600');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0°' }, { frac: 0.5, label: '90°' }, { frac: 1, label: '180°' }], [{ frac: 0, label: '0%' }, { frac: 1, label: '100%' }], 'Polarizer Angle θ', 'I/I₀');
    const pts = Array.from({ length: 36 }, (_, i) => {
      const deg = (i / 35) * 180;
      const val = Math.cos((deg * Math.PI) / 180) ** 2;
      return { x: ax + (deg / 180) * aw, y: ay + ah - val * ah };
    });
    fillCurve(ctx, pts, ay + ah, 'rgba(255, 230, 0, 0.14)');
    drawPhosphorCurve(ctx, pts, '#FFE600', 2.4);
    status = `θ₂=${optics.refractedDeg.toFixed(1)}° · d_i=${optics.imageDistCm.toFixed(1)} cm (${optics.isVirtual ? 'VIRTUAL' : 'REAL'}) · Malus=${optics.malusTransmissionPct.toFixed(0)}% · Δm=${optics.michelsonFringeShift.toFixed(2)} fringes`;
  } else if (tab === 'thermo-engines') {
    const { thermo } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, `${thermo.cycle.toUpperCase()} CYCLE · LIVE P-V DIAGRAM`, '#FBBF24');
    const px = pad + 42, py = panelY + 34, pw = leftW - 60, ph = panelH - 68;
    drawAxisChartFrame(ctx, px, py, pw, ph, [{ frac: 0, label: 'V_min' }, { frac: 1, label: 'V_max' }], [{ frac: 0, label: '0' }, { frac: 1, label: 'P_max' }], 'Cylinder Volume V', 'Pressure P');
    const pts = thermo.pvLoop.map((pt) => ({ x: px + pt.v * pw, y: py + ph - pt.p * ph * 0.9 }));
    fillCurve(ctx, pts, py + ph, 'rgba(251, 191, 36, 0.18)');
    drawPhosphorCurve(ctx, pts, '#FBBF24', 2.5);
    const idx = Math.floor(((t * 0.35) % 1) * (pts.length - 1));
    drawAdditiveGlowDot(ctx, pts[idx].x, pts[idx].y, 12, '0, 229, 255', 0.9);
    drawShadedSphere(ctx, pts[idx].x, pts[idx].y, 4.8, '#00E5FF');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'EFFICIENCY vs CARNOT CEILING', '#00FF66');
    const barW = 46, baseY = ay + ah - 18;
    const hCarnot = (thermo.carnotLimitPct / 100) * (ah - 40);
    const hActual = (thermo.actualEfficiencyPct / 100) * (ah - 40);
    ctx.fillStyle = 'rgba(0,229,255,0.28)'; ctx.strokeStyle = '#00E5FF';
    ctx.fillRect(ax + aw * 0.25 - barW / 2, baseY - hCarnot, barW, hCarnot);
    ctx.strokeRect(ax + aw * 0.25 - barW / 2, baseY - hCarnot, barW, hCarnot);
    drawCanvasTag(ctx, ax + aw * 0.25, baseY - hCarnot - 6, `${thermo.carnotLimitPct.toFixed(1)}%`, '#00E5FF', 'center');
    drawCanvasTag(ctx, ax + aw * 0.25, baseY + 14, 'Carnot', '#94A3B8', 'center');

    ctx.fillStyle = 'rgba(251,191,36,0.38)'; ctx.strokeStyle = '#FBBF24';
    ctx.fillRect(ax + aw * 0.72 - barW / 2, baseY - hActual, barW, hActual);
    ctx.strokeRect(ax + aw * 0.72 - barW / 2, baseY - hActual, barW, hActual);
    drawCanvasTag(ctx, ax + aw * 0.72, baseY - hActual - 6, `${thermo.actualEfficiencyPct.toFixed(1)}%`, '#FBBF24', 'center');
    drawCanvasTag(ctx, ax + aw * 0.72, baseY + 14, thermo.cycle.toUpperCase(), '#94A3B8', 'center');
    status = `${thermo.cycle.toUpperCase()} η=${thermo.actualEfficiencyPct.toFixed(1)}% · Carnot Ceiling=${thermo.carnotLimitPct.toFixed(1)}% · Net Work=${thermo.netWorkKjKg.toFixed(0)} kJ/kg`;
  } else {
    // semiconductor-lab
    const { semicon, oxideNm } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, `${semicon.material} BANDGAP & LED EMISSION`, semicon.ledColorHex);
    const bandGapPx = Math.min(82, 22 + semicon.bandgapEv * 18);
    // Conduction & Valence bands
    ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'; ctx.strokeStyle = '#38BDF8';
    ctx.fillRect(pad + 26, lcy - bandGapPx * 0.5 - 32, leftW - 52, 32);
    ctx.strokeRect(pad + 26, lcy - bandGapPx * 0.5 - 32, leftW - 52, 32);
    ctx.fillStyle = 'rgba(168, 85, 247, 0.2)'; ctx.strokeStyle = '#C084FC';
    ctx.fillRect(pad + 26, lcy + bandGapPx * 0.5, leftW - 52, 32);
    ctx.strokeRect(pad + 26, lcy + bandGapPx * 0.5, leftW - 52, 32);
    drawCanvasTag(ctx, pad + 34, lcy - bandGapPx * 0.5 - 12, 'CONDUCTION BAND (E_c)', '#38BDF8', 'left');
    drawCanvasTag(ctx, pad + 34, lcy + bandGapPx * 0.5 + 20, 'VALENCE BAND (E_v)', '#C084FC', 'left');
    // Recombining electron emitting glowing LED photon
    drawAdditiveGlowDot(ctx, lcx, lcy, 24, '255, 230, 0', 0.5);
    drawShadedSphere(ctx, lcx, lcy, 9, semicon.ledColorHex, '#FFFFFF', semicon.ledColorHex);
    drawCanvasTag(ctx, lcx + 22, lcy + 4, `E_g=${semicon.bandgapEv.toFixed(2)} eV → λ=${Math.round(semicon.ledWavelengthNm)} nm`, semicon.ledColorHex, 'left');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'WKB GATE TUNNEL LEAKAGE vs t_ox', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '1 nm' }, { frac: 1, label: '10 nm' }], [{ frac: 0, label: '10⁻¹⁴' }, { frac: 1, label: '10² A' }], 'Oxide Thickness t_ox', 'log₁₀ I');
    const pts = Array.from({ length: 24 }, (_, i) => {
      const ox = 0.8 + (i / 23) * 9.2;
      const lg = Math.max(-14, 2.5 - ox * 1.45);
      return { x: ax + ((ox - 0.8) / 9.2) * aw, y: ay + ah - ((lg + 14) / 16.5) * ah };
    });
    fillCurve(ctx, pts, ay + ah, 'rgba(0, 229, 255, 0.14)');
    drawPhosphorCurve(ctx, pts, '#00E5FF', 2.4);
    drawShadedSphere(ctx, ax + ((oxideNm - 0.8) / 9.2) * aw, ay + ah - ((semicon.tunnelLeakageLog10 + 14) / 16.5) * ah, 5, semicon.ledColorHex);
    status = `${semicon.material} · E_g=${semicon.bandgapEv.toFixed(2)} eV · λ=${Math.round(semicon.ledWavelengthNm)} nm · W_dep=${Math.round(semicon.depletionWidthNm)} nm · Tunnel=10^${semicon.tunnelLeakageLog10.toFixed(1)}`;
  }

  const stripY = h - pad - stripH;
  ctx.fillStyle = 'rgba(2, 6, 14, 0.94)'; ctx.fillRect(pad, stripY, w - pad * 2, stripH);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)'; ctx.strokeRect(pad, stripY, w - pad * 2, stripH);
  ctx.fillStyle = statusColor; ctx.font = '600 9.5px monospace'; ctx.textAlign = 'left';
  ctx.fillText(status, pad + 10, stripY + 19);
}
