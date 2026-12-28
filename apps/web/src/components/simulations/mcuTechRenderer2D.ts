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

function drawSplitPanelFrame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, title: string, accent: string) {
  ctx.fillStyle = 'rgba(4, 10, 22, 0.72)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  drawCanvasTag(ctx, x + 8, y + 14, title, accent, 'left');
}

export function renderMcuTechFrame(input: McuTechRenderInput): void {
  const { ctx, w, h, t, pulse, tab } = input;
  const accentMap: Record<McuTechId, string> = {
    'pym-particles': 'rgba(255, 0, 85, 0.07)',
    stormbreaker: 'rgba(56, 189, 248, 0.08)',
    'falcon-wings': 'rgba(0, 229, 255, 0.06)',
    'war-machine': 'rgba(251, 191, 36, 0.07)',
    'avengers-quantum': 'rgba(192, 132, 252, 0.08)',
    'wakanda-tech': 'rgba(168, 85, 247, 0.08)',
  };

  drawCernGridBackdrop(ctx, w, h, {
    accentColor: accentMap[tab],
    bgInner: '#081428',
    bgOuter: '#03060D',
    gridStep: 26,
    showScanlines: true,
  });

  const pad = 14;
  const stripH = 30;
  const panelY = pad;
  const panelH = h - pad * 2 - stripH - 8;
  const leftW = Math.round((w - pad * 3) * 0.5);
  const rightX = pad * 2 + leftW;
  const rightW = w - rightX - pad;

  const lcx = pad + leftW * 0.5;
  const lcy = panelY + panelH * 0.54;

  let statusText = '';
  let statusColor = '#00FF66';

  if (tab === 'pym-particles') {
    const { pym, pymExp, pymPreserveMass } = input;
    drawSplitPanelFrame(ctx, pad, panelY, leftW, panelH, 'PYM ATOMIC LATTICE COMPRESSION', '#FF0055');
    // Atomic rings scaling visibly with pymExp (-11..+1.7)
    const visualScale = 0.24 + ((pymExp + 11) / 12.7) * 0.92;
    const outerR = Math.min(panelH * 0.36, 78 * visualScale);
    const glowRgb = pym.subatomicQuantumRegime ? '192, 132, 252' : pym.isBlackHoleCollapse ? '239, 68, 68' : '255, 0, 85';
    drawAdditiveGlowDot(ctx, lcx, lcy, Math.max(20, outerR * 1.45), glowRgb, 0.55 + pulse * 0.2);

    // 3×3 atom cluster shrinking/expanding around center
    const spacing = Math.max(6, Math.min(34, 24 * visualScale));
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const ax = lcx + dx * spacing;
        const ay = lcy + dy * spacing;
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(ax, ay, spacing * 0.42, spacing * 0.19, t * 0.9 + dx + dy, 0, Math.PI * 2);
        ctx.stroke();
        drawShadedSphere(ctx, ax, ay, Math.max(2.6, spacing * 0.16), dx === 0 && dy === 0 ? '#FFE600' : '#00E5FF');
      }
    }
    if (pym.subatomicQuantumRegime) {
      for (let i = 0; i < 6; i++) {
        const a = t * 1.5 + i * 1.05;
        drawAdditiveGlowDot(ctx, lcx + Math.cos(a) * 58, lcy + Math.sin(a) * 44, 10, '192, 132, 252', 0.75);
      }
      drawCanvasTag(ctx, lcx, panelY + panelH - 12, 'QUANTUM REALM: SUB-BOHR TUNNELING', '#C084FC', 'center');
    } else {
      drawCanvasTag(ctx, lcx, panelY + panelH - 12, `H = ${pym.heightMeters >= 0.01 ? `${pym.heightMeters.toFixed(2)} m` : `${pym.heightMeters.toExponential(1)} m`} · ${pymPreserveMass ? 'M FIXED' : 'M ∝ s³'}`, '#00E5FF', 'center');
    }

    // Right chart: log10(Density) vs log10(Scale)
    drawSplitPanelFrame(ctx, rightX, panelY, rightW, panelH, 'DENSITY ρ (kg/m³) vs SCALE (log₁₀)', '#00E5FF');
    const ax = rightX + 42, ay = panelY + 34, aw = rightW - 58, ah = panelH - 64;
    drawAxisChartFrame(
      ctx, ax, ay, aw, ah,
      [{ frac: 0, label: '10⁻¹¹' }, { frac: 0.5, label: '10⁻⁵' }, { frac: 0.87, label: '1×' }, { frac: 1, label: '50×' }],
      [{ frac: 0, label: '10³' }, { frac: 0.5, label: '10¹⁸' }, { frac: 1, label: '10³⁵' }],
      'Scale Factor (log₁₀)', 'log₁₀ ρ'
    );
    const pts = pym.curvePoints.map((p) => ({
      x: ax + ((p.logScale + 11) / 12.7) * aw,
      y: ay + ah - Math.max(0, Math.min(1, (p.densityLog10 - 3) / 32)) * ah,
    }));
    drawPhosphorCurve(ctx, pts, pymPreserveMass ? '#FF0055' : '#00FF66', 2.4);
    const mx = ax + ((pymExp + 11) / 12.7) * aw;
    const my = ay + ah - Math.max(0, Math.min(1, (Math.log10(Math.max(1, pym.densityKgM3)) - 3) / 32)) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '255, 230, 0', 0.9);
    drawShadedSphere(ctx, mx, my, 4.5, '#FFE600');
    statusText = `PYM: ${pym.regime} · ρ=${pym.densityKgM3.toExponential(1)} kg/m³ · F/W=${pym.squareCubeStrengthRatio.toFixed(1)}× · d_atom=${pym.interatomicSpacingPm.toExponential(1)} pm`;
    statusColor = pym.isBlackHoleCollapse ? '#FF0055' : pym.subatomicQuantumRegime ? '#C084FC' : '#00FF66';
  } else if (tab === 'stormbreaker') {
    const { storm } = input;
    drawSplitPanelFrame(ctx, pad, panelY, leftW, panelH, 'STORMBREAKER · URU + BIFROST THROAT', '#38BDF8');
    // Bifrost throat spiral rings if open or charging
    const throatR = storm.bifrostOpen ? 58 + Math.sin(t * 4) * 5 : 32;
    drawAdditiveGlowDot(ctx, lcx, lcy, throatR * 1.9, storm.bifrostOpen ? '56, 189, 248' : '251, 191, 36', storm.bifrostOpen ? 0.85 : 0.35);
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = storm.bifrostOpen ? `hsla(${(i * 60 + t * 90) % 360}, 95%, 65%, 0.65)` : 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = storm.bifrostOpen ? 2 : 1.2;
      ctx.beginPath();
      ctx.ellipse(lcx, lcy, throatR - i * 8, (throatR - i * 8) * 0.45, t * (i % 2 ? 0.9 : -0.9), 0, Math.PI * 2);
      ctx.stroke();
    }
    // Stylized CAD Stormbreaker axe head & Groot handle rotating gently
    ctx.save();
    ctx.translate(lcx, lcy);
    ctx.rotate(Math.sin(t * 1.8) * 0.25 - 0.35);
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 48); ctx.lineTo(0, -34);
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-28, -32); ctx.quadraticCurveTo(-8, -46, 0, -24);
    ctx.lineTo(0, -8); ctx.quadraticCurveTo(-18, 2, -32, -16);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, -28, 20, 18);
    ctx.strokeRect(0, -28, 20, 18);
    ctx.restore();
    // Lightning arcs
    for (let a = 0; a < 3; a++) {
      const ang = t * 2 + a * 2.1;
      const pts = Array.from({ length: 6 }, (_, i) => ({
        x: lcx + Math.cos(ang) * (18 + i * 11) + (Math.random() - 0.5) * 6,
        y: lcy + Math.sin(ang) * (18 + i * 11) + (Math.random() - 0.5) * 6,
      }));
      drawPhosphorCurve(ctx, pts, storm.bifrostOpen ? '#00E5FF' : '#FFE600', 1.4, 0.78);
    }

    drawSplitPanelFrame(ctx, rightX, panelY, rightW, panelH, 'KINETIC ENERGY (MJ) vs MACH', '#FFE600');
    const ax = rightX + 42, ay = panelY + 34, aw = rightW - 58, ah = panelH - 64;
    drawAxisChartFrame(
      ctx, ax, ay, aw, ah,
      [{ frac: 0, label: 'M1' }, { frac: 0.5, label: 'M12' }, { frac: 1, label: 'M25' }],
      [{ frac: 0, label: '0' }, { frac: 0.5, label: '450' }, { frac: 1, label: '900' }],
      'Throw Mach Number', 'KE (MJ)'
    );
    const pts = Array.from({ length: 30 }, (_, i) => {
      const m = 0.2 + (i / 29) * 24.8;
      const ke = (0.5 * 24 * (m * 343) ** 2) / 1e6;
      return { x: ax + (m / 25) * aw, y: ay + ah - Math.min(1, ke / 900) * ah };
    });
    drawPhosphorCurve(ctx, pts, '#38BDF8', 2.4);
    const mx = ax + (storm.machNumber / 25) * aw;
    const my = ay + ah - Math.min(1, storm.kineticEnergyMj / 900) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '255, 230, 0', 0.9);
    drawShadedSphere(ctx, mx, my, 4.5, '#FFE600');
    statusText = `${storm.regime} · v=${Math.round(storm.throwSpeedMs)} m/s (M${storm.machNumber.toFixed(1)}) · KE=${storm.kineticEnergyMj.toFixed(1)} MJ · Bifrost=${Math.round(storm.bifrostThroatEnergyGj)} GJ`;
    statusColor = storm.bifrostOpen ? '#00E5FF' : '#FFE600';
  } else if (tab === 'falcon-wings') {
    const { falcon, falconBankDeg } = input;
    drawSplitPanelFrame(ctx, pad, panelY, leftW, panelH, 'EXO-7 SWEPT WINGS · BANK & LIFT', '#00E5FF');
    // Airflow streamlines
    for (let s = 0; s < 5; s++) {
      const sy = panelY + 34 + s * ((panelH - 54) / 4);
      const pts = Array.from({ length: 18 }, (_, i) => {
        const fx = pad + 10 + (i / 17) * (leftW - 20);
        const wave = Math.sin(i * 0.45 - t * 4.5 + s) * (falcon.bankGLoad > 2.5 ? 5 : 2.5);
        return { x: fx, y: sy + wave };
      });
      drawPhosphorCurve(ctx, pts, 'rgba(0, 229, 255, 0.25)', 1.2, 0.55);
    }
    // Swept EXO-7 Wing Silhouette tilted by bankAngleDeg
    ctx.save();
    ctx.translate(lcx, lcy);
    ctx.rotate((falconBankDeg * Math.PI) / 180 * 0.55);
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(-92, 16); ctx.lineTo(-76, 30);
    ctx.lineTo(-10, 8); ctx.lineTo(10, 8); ctx.lineTo(76, 30); ctx.lineTo(92, 16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Twin jetpack nozzles
    drawAdditiveGlowDot(ctx, -12, 16, 12, '251, 146, 60', 0.9);
    drawAdditiveGlowDot(ctx, 12, 16, 12, '251, 146, 60', 0.9);
    ctx.restore();
    // Lift vector arrow
    drawVectorArrow(ctx, lcx, lcy, lcx + Math.sin((falconBankDeg * Math.PI) / 180 * 0.55) * 42, lcy - 54, '#00FF66', 2.4, 7);
    // Orbiting Redwing drone
    const rx = lcx + Math.cos(t * 2.2) * 76, ry = lcy - 44 + Math.sin(t * 2.2) * 14;
    drawAdditiveGlowDot(ctx, rx, ry, 7, '255, 0, 85', 0.9);
    drawCanvasTag(ctx, rx, ry - 10, 'REDWING', '#FF0055', 'center');

    drawSplitPanelFrame(ctx, rightX, panelY, rightW, panelH, 'G-LOAD FACTOR n = 1/cos(φ) vs BANK', '#00FF66');
    const ax = rightX + 42, ay = panelY + 34, aw = rightW - 58, ah = panelH - 64;
    drawAxisChartFrame(
      ctx, ax, ay, aw, ah,
      [{ frac: 0, label: '0°' }, { frac: 0.5, label: '39°' }, { frac: 1, label: '78°' }],
      [{ frac: 0, label: '1g' }, { frac: 0.5, label: '3g' }, { frac: 1, label: '5g' }],
      'Bank Angle φ (deg)', 'Load (g)'
    );
    const pts = Array.from({ length: 30 }, (_, i) => {
      const deg = (i / 29) * 78;
      const g = Math.min(5, 1 / Math.cos((deg * Math.PI) / 180));
      return { x: ax + (deg / 78) * aw, y: ay + ah - ((g - 1) / 4) * ah };
    });
    drawPhosphorCurve(ctx, pts, '#00E5FF', 2.4);
    const mx = ax + (falconBankDeg / 78) * aw;
    const my = ay + ah - ((Math.min(5, falcon.bankGLoad) - 1) / 4) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '0, 255, 102', 0.9);
    drawShadedSphere(ctx, mx, my, 4.5, '#00FF66');
    statusText = `${falcon.regime} · L/D=${falcon.liftToDragRatio.toFixed(1)} · n=${falcon.bankGLoad.toFixed(2)} g · T/W=${falcon.thrustToWeight.toFixed(2)} · Redwing=${falcon.redwingResolutionCm.toFixed(1)} cm`;
    statusColor = falcon.regime === 'STALL WARNING' ? '#FF0055' : '#00FF66';
  } else if (tab === 'war-machine') {
    const { wm, wmFireRate } = input;
    drawSplitPanelFrame(ctx, pad, panelY, leftW, panelH, 'WAR MACHINE · RAILGUN & HULL HEAT', '#FBBF24');
    // Armored torso chassis + thermal aura
    drawAdditiveGlowDot(ctx, lcx, lcy, 58, wm.overheating ? '239, 68, 68' : '251, 191, 36', wm.overheating ? 0.65 : 0.35);
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = wm.overheating ? '#FF0055' : '#94A3B8';
    ctx.lineWidth = 2.4;
    ctx.fillRect(lcx - 30, lcy - 34, 60, 68);
    ctx.strokeRect(lcx - 30, lcy - 34, 60, 68);
    // Arc reactor chest core
    drawAdditiveGlowDot(ctx, lcx, lcy - 8, 16, '255, 80, 80', 0.85);
    drawShadedSphere(ctx, lcx, lcy - 8, 7.5, '#FF4466', '#FEE2E2', '#DC2626');
    // Shoulder-mounted rotary railgun + tracer salvo
    ctx.fillStyle = '#334155';
    ctx.fillRect(lcx + 18, lcy - 54, 46, 12);
    ctx.strokeRect(lcx + 18, lcy - 54, 46, 12);
    if (wmFireRate > 2) {
      const nTracers = Math.min(8, Math.round(wmFireRate / 15));
      for (let i = 0; i < nTracers; i++) {
        const tx = lcx + 68 + ((t * 280 + i * 24) % Math.max(20, pad + leftW - (lcx + 76)));
        drawPhosphorCurve(ctx, [{ x: tx, y: lcy - 48 }, { x: tx + 16, y: lcy - 48 }], '#FFE600', 2.2);
      }
      drawVectorArrow(ctx, lcx + 12, lcy - 48, lcx - 44, lcy - 48, '#FF0055', 2.4, 7);
      drawCanvasTag(ctx, lcx - 48, lcy - 58, `RECOIL ${wm.recoilForceKn.toFixed(1)} kN`, '#FF0055', 'center');
    }
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `HULL TEMP = ${Math.round(wm.hullTempK)} K (${wm.overheating ? 'OVERHEAT!' : 'NOMINAL'})`, wm.overheating ? '#FF0055' : '#00FF66', 'center');

    drawSplitPanelFrame(ctx, rightX, panelY, rightW, panelH, 'THERMAL LOAD & HULL T(K) vs RPS', '#FF0055');
    const ax = rightX + 42, ay = panelY + 34, aw = rightW - 58, ah = panelH - 64;
    drawAxisChartFrame(
      ctx, ax, ay, aw, ah,
      [{ frac: 0, label: '0' }, { frac: 0.5, label: '60' }, { frac: 1, label: '120 rps' }],
      [{ frac: 0, label: '300' }, { frac: 0.5, label: '800' }, { frac: 1, label: '1300 K' }],
      'Fire Rate (rounds/sec)', 'Hull K'
    );
    const pts = Array.from({ length: 26 }, (_, i) => {
      const rps = (i / 25) * 120;
      const load = rps * 0.045 * 2000 * 2000 * 0.5 / 1e6 / 0.42 * 0.58;
      const tempEst = Math.min(1300, Math.pow(298 ** 4 + (load * 1e6) / (0.65 * 5.67e-8 * 3.2), 0.25));
      return { x: ax + (rps / 120) * aw, y: ay + ah - Math.max(0, (tempEst - 300) / 1000) * ah };
    });
    drawPhosphorCurve(ctx, pts, '#FBBF24', 2.4);
    const mx = ax + (wmFireRate / 120) * aw;
    const my = ay + ah - Math.max(0, Math.min(1, (wm.hullTempK - 300) / 1000)) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, wm.overheating ? '255, 0, 85' : '0, 255, 102', 0.9);
    drawShadedSphere(ctx, mx, my, 4.5, wm.overheating ? '#FF0055' : '#00FF66');
    statusText = `${wm.regime} · Recoil=${wm.recoilForceKn.toFixed(1)} kN · Heat=${wm.thermalLoadMw.toFixed(1)} MW · Margin=${wm.marginPct.toFixed(0)}% · Hover=${wm.flightHoverMarginKn.toFixed(1)} kN`;
    statusColor = wm.overheating ? '#FF0055' : '#00FF66';
  } else if (tab === 'avengers-quantum') {
    const { qt, qtGapNm, qtMobiusDeg } = input;
    drawSplitPanelFrame(ctx, pad, panelY, leftW, panelH, 'QUANTUM TUNNEL · MÖBIUS & CASIMIR', '#C084FC');
    // Inverted Mobius figure-8 ribbon + concentric tunnel rings
    const mobPts = Array.from({ length: 64 }, (_, i) => {
      const a = (i / 63) * Math.PI * 2;
      const twist = (qtMobiusDeg / 180) * 0.5;
      const mx = lcx + Math.cos(a) * 68;
      const my = lcy + Math.sin(a * 2) * (24 + Math.sin(a + t * 1.4) * 8 * twist);
      return { x: mx, y: my };
    });
    drawPhosphorCurve(ctx, mobPts, qt.temporalLockAchieved ? '#00E5FF' : '#C084FC', 2.6);
    drawAdditiveGlowDot(ctx, lcx, lcy, 38 + Math.sin(t * 3) * 6, qt.temporalLockAchieved ? '0, 229, 255' : '192, 132, 252', 0.65);
    // Casimir twin parallel plates around center
    const gapPx = Math.max(12, Math.min(54, qtGapNm * 0.45));
    ctx.fillStyle = '#334155';
    ctx.fillRect(lcx - 62, lcy - gapPx - 6, 124, 6);
    ctx.fillRect(lcx - 62, lcy + gapPx, 124, 6);
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `CASIMIR d=${qtGapNm} nm · |P|=${qt.casimirPressureKpa.toFixed(1)} kPa`, qt.temporalLockAchieved ? '#00FF66' : '#C084FC', 'center');

    drawSplitPanelFrame(ctx, rightX, panelY, rightW, panelH, 'CASIMIR |P| (1/d⁴) & EIGENSTABILITY', '#00E5FF');
    const ax = rightX + 42, ay = panelY + 34, aw = rightW - 58, ah = panelH - 64;
    drawAxisChartFrame(
      ctx, ax, ay, aw, ah,
      [{ frac: 0, label: '0°' }, { frac: 0.5, label: '180°' }, { frac: 1, label: '360°' }],
      [{ frac: 0, label: '0%' }, { frac: 0.5, label: '50%' }, { frac: 1, label: '100%' }],
      'Möbius Twist Angle φ', 'Stability'
    );
    const pts = Array.from({ length: 36 }, (_, i) => {
      const deg = (i / 35) * 360;
      const stab = Math.cos(((deg - 180) * Math.PI) / 360) ** 2;
      return { x: ax + (deg / 360) * aw, y: ay + ah - stab * ah };
    });
    drawPhosphorCurve(ctx, pts, '#C084FC', 2.4);
    const mx = ax + (qtMobiusDeg / 360) * aw;
    const my = ay + ah - Math.min(1, qt.mobiusEigenStability) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, qt.temporalLockAchieved ? '0, 255, 102' : '255, 230, 0', 0.9);
    drawShadedSphere(ctx, mx, my, 4.5, qt.temporalLockAchieved ? '#00FF66' : '#FFE600');
    statusText = `${qt.regime} · Stability=${(qt.mobiusEigenStability * 100).toFixed(0)}% · log₁₀(T)=${qt.transmissionLog10.toFixed(1)} · Margin=${qt.decoherenceMarginPct.toFixed(0)}%`;
    statusColor = qt.temporalLockAchieved ? '#00FF66' : '#C084FC';
  } else {
    // wakanda-tech: Black Panther Vibranium Kinetic Suit & Vision Phasing
    const { wk } = input;
    drawSplitPanelFrame(ctx, pad, panelY, leftW, panelH, 'VIBRANIUM WEAVE & VISION PHASING', '#A855F7');
    const rings = 4;
    for (let r = 1; r <= rings; r++) {
      const rr = r * 18 + ((t * 28) % 18) * (wk.kineticDischargeReady ? 1 : 0.2);
      ctx.strokeStyle = `rgba(168, 85, 247, ${Math.max(0.1, (1 - r / 5) * (wk.latticeStrainPct / 100))})`;
      ctx.lineWidth = wk.kineticDischargeReady ? 2.4 : 1.2;
      ctx.beginPath();
      for (let side = 0; side < 6; side++) {
        const a = (side / 6) * Math.PI * 2 + Math.PI / 6;
        const px = lcx + Math.cos(a) * rr, py = lcy + Math.sin(a) * rr;
        if (side === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    const alpha = Math.max(0.22, 1 - wk.visionPhasePct / 110);
    ctx.globalAlpha = alpha;
    drawShadedSphere(ctx, lcx, lcy, 24, '#A855F7', '#F3E8FF', '#6B21A8');
    ctx.globalAlpha = 1;
    // Mind Stone solar gem at top center
    drawAdditiveGlowDot(ctx, lcx, lcy - 2, 14, '255, 230, 0', 0.85);
    drawCanvasTag(ctx, lcx, panelY + panelH - 12, `ρ_eff=${Math.round(wk.effectiveDensityKgM3)} kg/m³ · TUNNEL=${wk.tunnelProbPct.toFixed(0)}%`, '#C084FC', 'center');

    drawSplitPanelFrame(ctx, rightX, panelY, rightW, panelH, 'PULSE POWER (MW) vs DISCHARGE Δt', '#FFE600');
    const ax = rightX + 42, ay = panelY + 34, aw = rightW - 58, ah = panelH - 64;
    drawAxisChartFrame(
      ctx, ax, ay, aw, ah,
      [{ frac: 0, label: '2 ms' }, { frac: 0.5, label: '40' }, { frac: 1, label: '80 ms' }],
      [{ frac: 0, label: '0' }, { frac: 0.5, label: '200' }, { frac: 1, label: '400 MW' }],
      'Release Duration Δt (ms)', 'MW'
    );
    const pts = Array.from({ length: 28 }, (_, i) => {
      const dtMs = 2 + (i / 27) * 78;
      const mw = (wk.storedEnergyKj / 1000) / (dtMs / 1000);
      return { x: ax + ((dtMs - 2) / 78) * aw, y: ay + ah - Math.min(1, mw / 400) * ah };
    });
    drawPhosphorCurve(ctx, pts, '#A855F7', 2.4);
    const dtCur = (wk.storedEnergyKj / 1000) / Math.max(0.01, wk.pulsePowerMw) * 1000;
    const mx = ax + Math.max(0, Math.min(1, (dtCur - 2) / 78)) * aw;
    const my = ay + ah - Math.min(1, wk.pulsePowerMw / 400) * ah;
    drawAdditiveGlowDot(ctx, mx, my, 12, '255, 230, 0', 0.9);
    drawShadedSphere(ctx, mx, my, 4.5, '#FFE600');
    statusText = `${wk.regime} · E=${wk.storedEnergyKj} kJ · P=${wk.pulsePowerMw.toFixed(1)} MW · Strain=${wk.latticeStrainPct.toFixed(0)}% · Phase=${wk.visionPhasePct}%`;
    statusColor = wk.kineticDischargeReady ? '#C084FC' : '#00FF66';
  }

  // Bottom Telemetry Strip
  const stripY = h - pad - stripH;
  ctx.fillStyle = 'rgba(2, 6, 14, 0.92)';
  ctx.fillRect(pad, stripY, w - pad * 2, stripH);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
  ctx.strokeRect(pad, stripY, w - pad * 2, stripH);
  ctx.fillStyle = statusColor;
  ctx.font = '600 9.5px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(statusText, pad + 10, stripY + 19);
}
