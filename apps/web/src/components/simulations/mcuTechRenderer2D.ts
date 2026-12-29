import type {
  AvengersQuantumTunnelResult,
  FalconWingsResult,
  McuTechId,
  PymParticlesResult,
  StormbreakerResult,
  WakandaVibraniumResult,
  WarMachineResult,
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

export interface McuTechRenderInput {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  t: number;
  pulse: number;
  tab: McuTechId;
  pym: PymParticlesResult;
  pymExp: number;
  pymPreserveMass: boolean;
  storm: StormbreakerResult;
  falcon: FalconWingsResult;
  falconBankDeg: number;
  falconAltKm: number;
  wm: WarMachineResult;
  wmFireRate: number;
  qt: AvengersQuantumTunnelResult;
  qtGapNm: number;
  qtMobiusDeg: number;
  wk: WakandaVibraniumResult;
}

function drawCadFrame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, title: string, accent: string) {
  ctx.fillStyle = 'rgba(3, 9, 20, 0.78)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = `${accent}48`;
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
  ctx.save(); ctx.fillStyle = rgba; ctx.beginPath();
  ctx.moveTo(pts[0].x, baseY);
  for (const p of pts) ctx.lineTo(p.x, p.y);
  ctx.lineTo(pts[pts.length - 1].x, baseY);
  ctx.closePath(); ctx.fill(); ctx.restore();
}

export function renderMcuTechFrame(input: McuTechRenderInput): void {
  const { ctx, w, h, t, pulse, tab } = input;
  const accentMap: Record<McuTechId, { bg: string; rgb: string }> = {
    'pym-particles': { bg: '#150812', rgb: '255, 0, 85' },
    stormbreaker: { bg: '#071426', rgb: '56, 189, 248' },
    'falcon-wings': { bg: '#061524', rgb: '0, 229, 255' },
    'war-machine': { bg: '#13100A', rgb: '251, 191, 36' },
    'avengers-quantum': { bg: '#120822', rgb: '192, 132, 252' },
    'wakanda-tech': { bg: '#120820', rgb: '168, 85, 247' },
  };
  const cfg = accentMap[tab];

  drawCernGridBackdrop(ctx, w, h, {
    accentColor: `rgba(${cfg.rgb}, 0.08)`,
    bgInner: cfg.bg,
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

  let statusText = '';
  let statusColor = '#00FF66';

  if (tab === 'pym-particles') {
    const { pym, pymExp, pymPreserveMass } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'PYM ATOMIC LATTICE COMPRESSION', '#FF0055');
    const visualScale = 0.25 + ((pymExp + 11) / 12.7) * 0.92;
    const outerR = Math.min(panelH * 0.36, 78 * visualScale);
    const glowRgb = pym.subatomicQuantumRegime ? '192, 132, 252' : pym.isBlackHoleCollapse ? '239, 68, 68' : '255, 0, 85';
    drawAdditiveGlowDot(ctx, lcx, lcy, Math.max(24, outerR * 1.55), glowRgb, 0.6 + pulse * 0.2);

    // Calibrated aperture reticle rings
    [outerR + 18, outerR + 6].forEach((r, idx) => {
      ctx.save(); ctx.strokeStyle = idx ? 'rgba(255,0,85,0.45)' : 'rgba(0,229,255,0.28)';
      ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(lcx, lcy, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    });

    const spacing = Math.max(6, Math.min(34, 24 * visualScale));
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const px = lcx + dx * spacing, py = lcy + dy * spacing;
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(px, py, spacing * 0.44, spacing * 0.2, t * 1.1 + dx + dy, 0, Math.PI * 2); ctx.stroke();
        drawShadedSphere(ctx, px, py, Math.max(2.6, spacing * 0.16), dx === 0 && dy === 0 ? '#FFE600' : '#00E5FF');
      }
    }
    if (pym.subatomicQuantumRegime) {
      for (let i = 0; i < 8; i++) {
        const a = t * 1.8 + i * 0.785;
        drawAdditiveGlowDot(ctx, lcx + Math.cos(a) * 62, lcy + Math.sin(a) * 46, 11, '192, 132, 252', 0.75);
      }
      drawCanvasTag(ctx, lcx, panelY + panelH - 12, 'QUANTUM REALM: SUB-BOHR TUNNELING', '#C084FC', 'center');
    } else {
      drawCanvasTag(ctx, lcx, panelY + panelH - 12, `H = ${pym.heightMeters >= 0.01 ? `${pym.heightMeters.toFixed(2)} m` : `${pym.heightMeters.toExponential(1)} m`} · ${pymPreserveMass ? 'M FIXED' : 'M ∝ s³'}`, '#00E5FF', 'center');
    }

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'DENSITY ρ (kg/m³) vs SCALE (log₁₀)', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '10⁻¹¹' }, { frac: 0.5, label: '10⁻⁵' }, { frac: 0.87, label: '1×' }, { frac: 1, label: '50×' }], [{ frac: 0, label: '10³' }, { frac: 0.5, label: '10¹⁸' }, { frac: 1, label: '10³⁵' }], 'Scale Factor (log₁₀)', 'log₁₀ ρ');
    const pts = pym.curvePoints.map((p) => ({
      x: ax + ((p.logScale + 11) / 12.7) * aw,
      y: ay + ah - Math.max(0, Math.min(1, (p.densityLog10 - 3) / 32)) * ah,
    }));
    fillCurveArea(ctx, pts, ay + ah, pymPreserveMass ? 'rgba(255,0,85,0.16)' : 'rgba(0,255,102,0.14)');
    drawPhosphorCurve(ctx, pts, pymPreserveMass ? '#FF0055' : '#00FF66', 2.5);
    const mx = ax + ((pymExp + 11) / 12.7) * aw;
    const my = ay + ah - Math.max(0, Math.min(1, (Math.log10(Math.max(1, pym.densityKgM3)) - 3) / 32)) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 13, '255, 230, 0', 0.9);
    drawShadedSphere(ctx, mx, my, 5, '#FFE600');
    statusText = `PYM: ${pym.regime} · ρ=${pym.densityKgM3.toExponential(1)} kg/m³ · F/W=${pym.squareCubeStrengthRatio.toFixed(1)}× · d_atom=${pym.interatomicSpacingPm.toExponential(1)} pm`;
    statusColor = pym.isBlackHoleCollapse ? '#FF0055' : pym.subatomicQuantumRegime ? '#C084FC' : '#00FF66';
  } else if (tab === 'stormbreaker') {
    const { storm } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'STORMBREAKER · URU + BIFROST THROAT', '#38BDF8');
    const throatR = storm.bifrostOpen ? 62 + Math.sin(t * 4) * 5 : 36;
    drawAdditiveGlowDot(ctx, lcx, lcy, throatR * 1.85, storm.bifrostOpen ? '56, 189, 248' : '251, 191, 36', storm.bifrostOpen ? 0.85 : 0.4);
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = storm.bifrostOpen ? `hsla(${(i * 55 + t * 90) % 360}, 95%, 65%, 0.7)` : 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = storm.bifrostOpen ? 2.1 : 1.2;
      ctx.beginPath();
      ctx.ellipse(lcx, lcy, throatR - i * 8, (throatR - i * 8) * 0.44, t * (i % 2 ? 0.9 : -0.9), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(lcx, lcy);
    ctx.rotate(Math.sin(t * 1.8) * 0.2 - 0.35);
    const woodG = ctx.createLinearGradient(-4, 0, 4, 0);
    woodG.addColorStop(0, '#78350F'); woodG.addColorStop(0.5, '#B45309'); woodG.addColorStop(1, '#451A03');
    ctx.fillStyle = woodG;
    ctx.fillRect(-3.5, -34, 7, 86);
    const uruG = ctx.createLinearGradient(-34, -34, 22, -6);
    uruG.addColorStop(0, '#E2E8F0'); uruG.addColorStop(0.5, '#475569'); uruG.addColorStop(1, '#1E293B');
    ctx.fillStyle = uruG; ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-32, -34); ctx.quadraticCurveTo(-8, -48, 2, -24);
    ctx.lineTo(2, -6); ctx.quadraticCurveTo(-18, 6, -36, -16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#334155'; ctx.fillRect(2, -28, 22, 18); ctx.strokeRect(2, -28, 22, 18);
    ctx.restore();
    // Deterministic crisp plasma arcs
    for (let a = 0; a < 4; a++) {
      const ang = t * 2.2 + a * 1.57;
      const pts = Array.from({ length: 7 }, (_, i) => ({
        x: lcx + Math.cos(ang) * (16 + i * 11) + Math.sin(t * 13 + i * 5 + a) * 4.5,
        y: lcy + Math.sin(ang) * (16 + i * 11) + Math.cos(t * 11 + i * 4 + a) * 4.5,
      }));
      drawPhosphorCurve(ctx, pts, storm.bifrostOpen ? '#00E5FF' : '#FFE600', 1.5, 0.84);
    }

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'KINETIC ENERGY (MJ) vs MACH', '#FFE600');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: 'M1' }, { frac: 0.5, label: 'M12' }, { frac: 1, label: 'M25' }], [{ frac: 0, label: '0' }, { frac: 0.5, label: '450' }, { frac: 1, label: '900' }], 'Throw Mach Number', 'KE (MJ)');
    const pts = Array.from({ length: 30 }, (_, i) => {
      const m = 0.2 + (i / 29) * 24.8;
      const ke = (0.5 * 24 * (m * 343) ** 2) / 1e6;
      return { x: ax + (m / 25) * aw, y: ay + ah - Math.min(1, ke / 900) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(56, 189, 248, 0.16)');
    drawPhosphorCurve(ctx, pts, '#38BDF8', 2.5);
    const mx = ax + (storm.machNumber / 25) * aw, my = ay + ah - Math.min(1, storm.kineticEnergyMj / 900) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '255, 230, 0', 0.9);
    drawShadedSphere(ctx, mx, my, 5, '#FFE600');
    statusText = `${storm.regime} · v=${Math.round(storm.throwSpeedMs)} m/s (M${storm.machNumber.toFixed(1)}) · KE=${storm.kineticEnergyMj.toFixed(1)} MJ · Bifrost=${Math.round(storm.bifrostThroatEnergyGj)} GJ`;
    statusColor = storm.bifrostOpen ? '#00E5FF' : '#FFE600';
  } else if (tab === 'falcon-wings') {
    const { falcon, falconBankDeg } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'EXO-7 SWEPT WINGS · BANK, LIFT & REDWING', '#00E5FF');
    for (let s = 0; s < 6; s++) {
      const sy = panelY + 34 + s * ((panelH - 58) / 5);
      const pts = Array.from({ length: 20 }, (_, i) => ({
        x: pad + 10 + (i / 19) * (leftW - 20),
        y: sy + Math.sin(i * 0.45 - t * 5 + s) * (falcon.bankGLoad > 2.5 ? 5 : 2.5),
      }));
      drawPhosphorCurve(ctx, pts, 'rgba(0, 229, 255, 0.25)', 1.2, 0.55);
    }
    ctx.save();
    ctx.translate(lcx, lcy + 4);
    ctx.rotate((falconBankDeg * Math.PI) / 180 * 0.52);
    const wg = ctx.createLinearGradient(0, -18, 0, 28);
    wg.addColorStop(0, '#334155'); wg.addColorStop(1, '#0F172A');
    ctx.fillStyle = wg; ctx.strokeStyle = '#00E5FF'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -16); ctx.lineTo(-96, 14); ctx.lineTo(-82, 32);
    ctx.lineTo(-14, 10); ctx.lineTo(14, 10); ctx.lineTo(82, 32); ctx.lineTo(96, 14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Wing flap panel seams
    ctx.strokeStyle = 'rgba(255, 23, 68, 0.65)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(-42, 20); ctx.moveTo(42, 0); ctx.lineTo(42, 20); ctx.stroke();
    drawAdditiveGlowDot(ctx, -14, 16, 15, '251, 146, 60', 0.92);
    drawAdditiveGlowDot(ctx, 14, 16, 15, '251, 146, 60', 0.92);
    ctx.restore();
    drawVectorArrow(ctx, lcx, lcy, lcx + Math.sin((falconBankDeg * Math.PI) / 180 * 0.52) * 44, lcy - 56, '#00FF66', 2.4, 7);
    const rx = lcx + Math.cos(t * 2.2) * 78, ry = lcy - 44 + Math.sin(t * 2.2) * 14;
    drawAdditiveGlowDot(ctx, rx, ry, 8, '255, 0, 85', 0.9);
    drawCanvasTag(ctx, rx, ry - 10, 'REDWING', '#FF0055', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'G-LOAD FACTOR n = 1/cos(φ) vs BANK', '#00FF66');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0°' }, { frac: 0.5, label: '39°' }, { frac: 1, label: '78°' }], [{ frac: 0, label: '1g' }, { frac: 0.5, label: '3g' }, { frac: 1, label: '5g' }], 'Bank Angle φ (deg)', 'Load (g)');
    const pts = Array.from({ length: 30 }, (_, i) => {
      const deg = (i / 29) * 78;
      const g = Math.min(5, 1 / Math.cos((deg * Math.PI) / 180));
      return { x: ax + (deg / 78) * aw, y: ay + ah - ((g - 1) / 4) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(0, 229, 255, 0.14)');
    drawPhosphorCurve(ctx, pts, '#00E5FF', 2.5);
    const mx = ax + (falconBankDeg / 78) * aw, my = ay + ah - ((Math.min(5, falcon.bankGLoad) - 1) / 4) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '0, 255, 102', 0.9);
    drawShadedSphere(ctx, mx, my, 5, '#00FF66');
    statusText = `${falcon.regime} · L/D=${falcon.liftToDragRatio.toFixed(1)} · n=${falcon.bankGLoad.toFixed(2)} g · T/W=${falcon.thrustToWeight.toFixed(2)} · Redwing=${falcon.redwingResolutionCm.toFixed(1)} cm`;
    statusColor = falcon.regime === 'STALL WARNING' ? '#FF0055' : '#00FF66';
  } else if (tab === 'war-machine') {
    const { wm, wmFireRate } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'WAR MACHINE · EXO-CHASSIS, RAILGUN & HEAT', '#FBBF24');
    drawAdditiveGlowDot(ctx, lcx, lcy, 66, wm.overheating ? '239, 68, 68' : '251, 191, 36', wm.overheating ? 0.68 : 0.35);
    // Beveled armored shoulder pauldrons & chest plate
    const armorG = ctx.createLinearGradient(lcx - 42, lcy - 36, lcx + 42, lcy + 36);
    armorG.addColorStop(0, '#64748B'); armorG.addColorStop(0.5, '#1E293B'); armorG.addColorStop(1, '#0F172A');
    ctx.fillStyle = armorG; ctx.strokeStyle = wm.overheating ? '#FF0055' : '#CBD5E1'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lcx - 42, lcy - 24); ctx.lineTo(lcx - 24, lcy - 38); ctx.lineTo(lcx + 24, lcy - 38);
    ctx.lineTo(lcx + 42, lcy - 24); ctx.lineTo(lcx + 30, lcy + 34); ctx.lineTo(lcx - 30, lcy + 34);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Red Arc chest core
    drawAdditiveGlowDot(ctx, lcx, lcy - 8, 18, '255, 65, 85', 0.92);
    drawShadedSphere(ctx, lcx, lcy - 8, 8.5, '#FF4466', '#FEE2E2', '#991B1B');
    // Shoulder-mounted dual-rail minigun
    ctx.fillStyle = '#334155'; ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.6;
    ctx.fillRect(lcx + 16, lcy - 56, 52, 14); ctx.strokeRect(lcx + 16, lcy - 56, 52, 14);
    if (wmFireRate > 2) {
      const nTracers = Math.min(9, Math.round(wmFireRate / 12));
      for (let i = 0; i < nTracers; i++) {
        const tx = lcx + 72 + ((t * 310 + i * 20) % Math.max(20, pad + leftW - (lcx + 82)));
        drawPhosphorCurve(ctx, [{ x: tx, y: lcy - 49 }, { x: tx + 18, y: lcy - 49 }], '#FFE600', 2.4);
      }
      drawVectorArrow(ctx, lcx + 12, lcy - 49, lcx - 50, lcy - 49, '#FF0055', 2.4, 7);
      drawCanvasTag(ctx, lcx - 52, lcy - 60, `RECOIL ${wm.recoilForceKn.toFixed(1)} kN`, '#FF0055', 'center');
    }
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `HULL TEMP = ${Math.round(wm.hullTempK)} K (${wm.overheating ? 'OVERHEAT!' : 'NOMINAL'})`, wm.overheating ? '#FF0055' : '#00FF66', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'THERMAL LOAD & HULL T(K) vs RPS', '#FF0055');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0' }, { frac: 0.5, label: '60' }, { frac: 1, label: '120 rps' }], [{ frac: 0, label: '300' }, { frac: 0.5, label: '800' }, { frac: 1, label: '1300 K' }], 'Fire Rate (rounds/sec)', 'Hull K');
    const pts = Array.from({ length: 28 }, (_, i) => {
      const rps = (i / 27) * 120;
      const load = rps * 0.045 * 2000 * 2000 * 0.5 / 1e6 / 0.42 * 0.58;
      const tempEst = Math.min(1300, Math.pow(298 ** 4 + (load * 1e6) / (0.65 * 5.67e-8 * 3.2), 0.25));
      return { x: ax + (rps / 120) * aw, y: ay + ah - Math.max(0, (tempEst - 300) / 1000) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(251, 191, 36, 0.14)');
    drawPhosphorCurve(ctx, pts, '#FBBF24', 2.5);
    const mx = ax + (wmFireRate / 120) * aw, my = ay + ah - Math.max(0, Math.min(1, (wm.hullTempK - 300) / 1000)) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, wm.overheating ? '255,0,85' : '0,255,102', 0.9);
    drawShadedSphere(ctx, mx, my, 5, wm.overheating ? '#FF0055' : '#00FF66');
    statusText = `${wm.regime} · Recoil=${wm.recoilForceKn.toFixed(1)} kN · Heat=${wm.thermalLoadMw.toFixed(1)} MW · Margin=${wm.marginPct.toFixed(0)}% · Hover=${wm.flightHoverMarginKn.toFixed(1)} kN`;
    statusColor = wm.overheating ? '#FF0055' : '#00FF66';
  } else if (tab === 'avengers-quantum') {
    const { qt, qtGapNm, qtMobiusDeg } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'QUANTUM TUNNEL · MÖBIUS & CASIMIR PLATES', '#C084FC');
    const mobPts = Array.from({ length: 72 }, (_, i) => {
      const a = (i / 71) * Math.PI * 2;
      const twist = (qtMobiusDeg / 180) * 0.5;
      return { x: lcx + Math.cos(a) * 72, y: lcy + Math.sin(a * 2) * (26 + Math.sin(a + t * 1.6) * 8 * twist) };
    });
    drawPhosphorCurve(ctx, mobPts, qt.temporalLockAchieved ? '#00E5FF' : '#C084FC', 2.8);
    drawAdditiveGlowDot(ctx, lcx, lcy, 44 + Math.sin(t * 3) * 6, qt.temporalLockAchieved ? '0, 229, 255' : '192, 132, 252', 0.68);
    const gapPx = Math.max(12, Math.min(54, qtGapNm * 0.45));
    const pG = ctx.createLinearGradient(lcx - 66, 0, lcx + 66, 0);
    pG.addColorStop(0, '#1E293B'); pG.addColorStop(0.5, '#64748B'); pG.addColorStop(1, '#1E293B');
    ctx.fillStyle = pG;
    ctx.fillRect(lcx - 66, lcy - gapPx - 7, 132, 7);
    ctx.fillRect(lcx - 66, lcy + gapPx, 132, 7);
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `CASIMIR d=${qtGapNm} nm · |P|=${qt.casimirPressureKpa.toFixed(1)} kPa`, qt.temporalLockAchieved ? '#00FF66' : '#C084FC', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'MÖBIUS EIGENSTABILITY vs TWIST ANGLE φ', '#00E5FF');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '0°' }, { frac: 0.5, label: '180°' }, { frac: 1, label: '360°' }], [{ frac: 0, label: '0%' }, { frac: 0.5, label: '50%' }, { frac: 1, label: '100%' }], 'Möbius Twist Angle φ', 'Stability');
    const pts = Array.from({ length: 36 }, (_, i) => {
      const deg = (i / 35) * 360;
      const stab = Math.cos(((deg - 180) * Math.PI) / 360) ** 2;
      return { x: ax + (deg / 360) * aw, y: ay + ah - stab * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(192, 132, 252, 0.16)');
    drawPhosphorCurve(ctx, pts, '#C084FC', 2.5);
    const mx = ax + (qtMobiusDeg / 360) * aw, my = ay + ah - Math.min(1, qt.mobiusEigenStability) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, qt.temporalLockAchieved ? '0, 255, 102' : '255, 230, 0', 0.9);
    drawShadedSphere(ctx, mx, my, 5, qt.temporalLockAchieved ? '#00FF66' : '#FFE600');
    statusText = `${qt.regime} · Stability=${(qt.mobiusEigenStability * 100).toFixed(0)}% · log₁₀(T)=${qt.transmissionLog10.toFixed(1)} · Margin=${qt.decoherenceMarginPct.toFixed(0)}%`;
    statusColor = qt.temporalLockAchieved ? '#00FF66' : '#C084FC';
  } else {
    // wakanda-tech
    const { wk } = input;
    drawCadFrame(ctx, pad, panelY, leftW, panelH, 'VIBRANIUM WEAVE & VISION PHASING', '#A855F7');
    for (let r = 1; r <= 4; r++) {
      const rr = r * 19 + ((t * 28) % 19) * (wk.kineticDischargeReady ? 1 : 0.25);
      ctx.strokeStyle = `rgba(168, 85, 247, ${Math.max(0.12, (1 - r / 5) * (0.4 + wk.latticeStrainPct / 140))})`;
      ctx.lineWidth = wk.kineticDischargeReady ? 2.4 : 1.3;
      ctx.beginPath();
      for (let side = 0; side < 6; side++) {
        const a = (side / 6) * Math.PI * 2 + Math.PI / 6;
        const px = lcx + Math.cos(a) * rr, py = lcy + Math.sin(a) * rr;
        if (side === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    }
    const alpha = Math.max(0.22, 1 - wk.visionPhasePct / 110);
    ctx.globalAlpha = alpha;
    drawShadedSphere(ctx, lcx, lcy, 25, '#A855F7', '#F3E8FF', '#581C87');
    ctx.globalAlpha = 1;
    drawAdditiveGlowDot(ctx, lcx, lcy - 2, 16, '255, 230, 0', 0.88);
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `ρ_eff=${Math.round(wk.effectiveDensityKgM3)} kg/m³ · TUNNEL=${wk.tunnelProbPct.toFixed(0)}%`, '#C084FC', 'center');

    drawCadFrame(ctx, rightX, panelY, rightW, panelH, 'PULSE POWER (MW) vs DISCHARGE Δt', '#FFE600');
    drawAxisChartFrame(ctx, ax, ay, aw, ah, [{ frac: 0, label: '2 ms' }, { frac: 0.5, label: '40' }, { frac: 1, label: '80 ms' }], [{ frac: 0, label: '0' }, { frac: 0.5, label: '200' }, { frac: 1, label: '400 MW' }], 'Release Duration Δt (ms)', 'MW');
    const pts = Array.from({ length: 28 }, (_, i) => {
      const dtMs = 2 + (i / 27) * 78;
      const mw = (wk.storedEnergyKj / 1000) / (dtMs / 1000);
      return { x: ax + ((dtMs - 2) / 78) * aw, y: ay + ah - Math.min(1, mw / 400) * ah };
    });
    fillCurveArea(ctx, pts, ay + ah, 'rgba(168, 85, 247, 0.16)');
    drawPhosphorCurve(ctx, pts, '#A855F7', 2.5);
    const dtCur = (wk.storedEnergyKj / 1000) / Math.max(0.01, wk.pulsePowerMw) * 1000;
    const mx = ax + Math.max(0, Math.min(1, (dtCur - 2) / 78)) * aw;
    const my = ay + ah - Math.min(1, wk.pulsePowerMw / 400) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '255, 230, 0', 0.9);
    drawShadedSphere(ctx, mx, my, 5, '#FFE600');
    statusText = `${wk.regime} · E=${wk.storedEnergyKj} kJ · P=${wk.pulsePowerMw.toFixed(1)} MW · Strain=${wk.latticeStrainPct.toFixed(0)}% · Phase=${wk.visionPhasePct}%`;
    statusColor = wk.kineticDischargeReady ? '#C084FC' : '#00FF66';
  }

  const stripY = h - pad - stripH;
  ctx.fillStyle = 'rgba(2, 6, 14, 0.94)';
  ctx.fillRect(pad, stripY, w - pad * 2, stripH);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(pad, stripY, w - pad * 2, stripH);
  ctx.fillStyle = statusColor;
  ctx.font = '600 9.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(statusText, pad + 10, stripY + 19);
}
