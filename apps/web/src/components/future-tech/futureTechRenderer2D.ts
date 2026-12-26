/**
 * Kurzgesagt × NASA Technical Breakdown 2D Vector Renderer for /future-tech
 * Clean flat-vector atmospheres, crisp leader-line callouts, smooth rounded geometry,
 * and physically reactive animations with zero jagged 3D planes or wireframe clutter.
 */
import {
  AntimatterYieldResult,
  calculateKugelblitzCore,
  DysonSwarmResult,
  HabitatPresetId,
  InterstellarDriveId,
  InterstellarResult,
  KugelblitzResult,
  MassDriverResult,
  MatrioshkaResult,
  RotatingHabitatResult,
  SpaceElevatorResult,
  STRUCTURAL_MATERIALS,
  StructuralMaterialId,
} from '@cern-x/sim-core';

export type FutureTabId =
  | 'habitats'
  | 'elevator'
  | 'mass-driver'
  | 'dyson'
  | 'interstellar'
  | 'antimatter'
  | 'matrioshka'
  | 'kugelblitz';

export interface RenderState {
  tab: FutureTabId;
  t: number; // continuous time (seconds)
  presetId: HabitatPresetId;
  radiusM: number;
  lengthM: number;
  rpm: number;
  materialId: StructuralMaterialId;
  habRes: RotatingHabitatResult;
  elevRes: SpaceElevatorResult;
  elevMat: StructuralMaterialId;
  mdRes: MassDriverResult;
  mdAccelG: number;
  mdExitKmS: number;
  dysonRes: DysonSwarmResult;
  dysonCovPct: number;
  dysonOrbitAu: number;
  starRes: InterstellarResult;
  driveId: InterstellarDriveId;
  amRes: AntimatterYieldResult;
  amPulseAge: number; // seconds since last controlled flash (99 = idle)
  matRes: MatrioshkaResult;
  kbRes: KugelblitzResult;
}

const FONT_MONO = '600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
const FONT_LABEL = '700 11px system-ui, -apple-system, sans-serif';
const FONT_SUB = '500 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';

// Deterministic pseudo-random helper (no jitter on re-render)
function hash(i: number, seed = 1): number {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawSpaceBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  topHex: string,
  botHex: string,
  nebulaColor: string,
  starCount = 72
) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, topHex);
  bg.addColorStop(1, botHex);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft Kurzgesagt radial nebula atmosphere glow
  const neb = ctx.createRadialGradient(w * 0.55, h * 0.42, 20, w * 0.55, h * 0.42, Math.max(w, h) * 0.65);
  neb.addColorStop(0, nebulaColor);
  neb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, w, h);

  // Delicate twinkling stars (varied warm-white / soft-blue radii)
  for (let i = 0; i < starCount; i++) {
    const sx = hash(i, 11) * w;
    const sy = hash(i, 23) * (h - 44);
    const r = 0.7 + hash(i, 37) * 1.4;
    const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + hash(i, 51) * 1.8) + i));
    ctx.fillStyle =
      i % 5 === 0
        ? `rgba(186, 230, 253, ${twinkle})`
        : i % 7 === 0
        ? `rgba(254, 240, 138, ${twinkle})`
        : `rgba(255, 255, 255, ${twinkle})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPillTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  accent: string,
  align: CanvasTextAlign = 'left'
) {
  ctx.save();
  ctx.font = FONT_MONO;
  const padX = 8;
  const tw = ctx.measureText(text).width;
  const bw = tw + padX * 2;
  const bh = 20;
  const bx = align === 'center' ? x - bw / 2 : align === 'right' ? x - bw : x;
  const by = y - bh / 2;
  roundRectPath(ctx, bx, by, bw, bh, 10);
  ctx.fillStyle = 'rgba(7, 13, 28, 0.84)';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.5);
  ctx.restore();
}

function drawCallout(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  lx: number,
  ly: number,
  label: string,
  accent: string,
  align: CanvasTextAlign = 'left'
) {
  ctx.save();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(lx, ly);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(ax, ay, 3.2, 0, Math.PI * 2);
  ctx.fill();

  drawPillTag(ctx, lx, ly, label, accent, align);
  ctx.restore();
}

function drawBottomTelemetry(ctx: CanvasRenderingContext2D, w: number, h: number, text: string, accent = '#38BDF8') {
  const barH = 32;
  const y = h - barH - 10;
  roundRectPath(ctx, 16, y, w - 32, barH, 8);
  ctx.fillStyle = 'rgba(6, 12, 26, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(30, y + barH / 2, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_MONO;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 42, y + barH / 2 + 0.5);
}

// =========================================================================
// 1. ROTATING SPACE HABITATS (Kurzgesagt Cutaway + Cross-Section Wheel)
// =========================================================================
function drawHabitatsScene(ctx: CanvasRenderingContext2D, w: number, h: number, s: RenderState) {
  drawSpaceBackdrop(ctx, w, h, s.t, '#060D21', '#0B1633', 'rgba(16, 185, 129, 0.08)', 76);

  const stageH = h - 54;
  const cy = stageH * 0.44;
  const safeCol = s.habRes.structurallySafe ? '#34D399' : '#FB7185';
  const hullTint = s.habRes.structurallySafe ? '#CBD5E1' : '#FCA5A5';

  // Left: Sleek Flat-Vector Exterior Cutaway (NO ugly floating flaps!)
  const leftCx = w * 0.34;
  const isTorus = s.presetId === 'stanford-torus';
  const isBishop = s.presetId === 'bishop-ring';
  const isKalpana = s.presetId === 'kalpana';

  ctx.save();
  ctx.translate(leftCx, cy);
  if (isKalpana && !s.habRes.passivelySpinStable) {
    ctx.rotate(Math.sin(s.t * 2.4) * 0.16);
  }

  if (isTorus) {
    // Sleek angled wheel habitat (Stanford Torus)
    const rx = Math.min(185, w * 0.23);
    const ry = rx * 0.46;
    // Ambient dome sunlight cone
    const beam = ctx.createLinearGradient(0, -135, 0, 0);
    beam.addColorStop(0, 'rgba(253, 224, 71, 0.28)');
    beam.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(-48, -110);
    ctx.lineTo(48, -110);
    ctx.lineTo(rx, 0);
    ctx.lineTo(-rx, 0);
    ctx.closePath();
    ctx.fill();

    // Floating solar mirror dome
    ctx.fillStyle = '#FDE68A';
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -112, 52, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Torus body (back glow + crisp ring + inner green valley band)
    ctx.strokeStyle = hullTint;
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, -4, rx - 4, ry - 4, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Spokes & spinning elevator pods
    for (let i = 0; i < 6; i++) {
      const a = s.t * Math.max(0.25, s.rpm * 0.4) + (i * Math.PI) / 3;
      const sx = Math.cos(a) * rx;
      const sy = Math.sin(a) * ry;
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.72)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sx, sy);
      ctx.stroke();
      const pr = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(s.t * 1.4 + i));
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(sx * pr, sy * pr, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Central hub
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    roundRectPath(ctx, -22, -16, 44, 32, 10);
    ctx.fill();
    ctx.stroke();
  } else if (isBishop) {
    // Open-air Bishop Ring cutaway showing trapped blue sky wall
    const rw = Math.min(200, w * 0.25);
    const rh = 78;
    const atmCol = s.habRes.openAirRetained ? 'rgba(56, 189, 248, 0.36)' : 'rgba(251, 146, 60, 0.28)';
    // Outer band shadow
    ctx.fillStyle = '#1E293B';
    roundRectPath(ctx, -rw, -rh * 0.55, rw * 2, rh * 1.1, 28);
    ctx.fill();
    ctx.strokeStyle = hullTint;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner atmospheric band retained inside rim walls
    ctx.fillStyle = atmCol;
    ctx.beginPath();
    ctx.ellipse(0, -10, rw - 10, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Green continental terrain floor strip
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(0, 14, rw - 16, 36, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Open sky edge walls
    ctx.strokeStyle = safeCol;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-rw, -36);
    ctx.lineTo(-rw, 22);
    ctx.moveTo(rw, -36);
    ctx.lineTo(rw, 22);
    ctx.stroke();

    // Sparkling city beacons
    for (let i = 0; i < 18; i++) {
      const a = 0.25 + (i / 17) * (Math.PI - 0.5) + Math.sin(s.t * 0.3) * 0.04;
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (rw - 18), 14 + Math.sin(a) * 34, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // O'Neill Cylinder (twin sleek cutaway) or Kalpana One (squat)
    const lenRatio = Math.min(2.3, Math.max(0.9, s.lengthM / Math.max(1, s.radiusM * 3.5)));
    const cylW = isKalpana ? 140 : Math.min(260, 155 * lenRatio * 0.72);
    const cylH = isKalpana ? 132 : 96;
    const offsets = isKalpana ? [0] : [-58, 58];

    offsets.forEach((yOff, idx) => {
      ctx.save();
      ctx.translate(0, yOff);

      // Soft sunlight glow pouring into cylinder end window
      const sunCone = ctx.createLinearGradient(cylW / 2, 0, -cylW / 2, 0);
      sunCone.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
      sunCone.addColorStop(0.65, 'rgba(56, 189, 248, 0.14)');
      sunCone.addColorStop(1, 'rgba(16, 185, 129, 0.05)');

      // Capsule body
      roundRectPath(ctx, -cylW / 2, -cylH / 2, cylW, cylH, isKalpana ? 22 : 28);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.save();
      ctx.clip();

      // Interior cutaway strips (scroll smoothly with spin rpm!)
      const spinScroll = ((s.t * s.rpm * 26 * (idx === 0 ? 1 : -1)) % cylH + cylH) % cylH;
      ctx.fillStyle = sunCone;
      ctx.fillRect(-cylW / 2, -cylH / 2, cylW, cylH);
      for (let b = -1; b <= 3; b++) {
        const yy = -cylH / 2 + b * (cylH / 3) + (spinScroll % (cylH / 3)) - 12;
        // Emerald valley band
        ctx.fillStyle = '#059669';
        ctx.fillRect(-cylW / 2 + 12, yy, cylW - 24, cylH * 0.17);
        // Winding sky-blue river
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-cylW / 2 + 14, yy + cylH * 0.08);
        ctx.bezierCurveTo(-cylW * 0.15, yy + 2, cylW * 0.15, yy + cylH * 0.16, cylW / 2 - 14, yy + cylH * 0.09);
        ctx.stroke();
        // Tiny warm city lights
        ctx.fillStyle = '#FEF08A';
        for (let k = 0; k < 5; k++) {
          ctx.fillRect(-cylW / 2 + 32 + k * ((cylW - 64) / 4.5), yy + 4 + (k % 2) * 7, 2.5, 2.5);
        }
      }
      // Subtle cylindrical shading top/bottom
      const sh = ctx.createLinearGradient(0, -cylH / 2, 0, cylH / 2);
      sh.addColorStop(0, 'rgba(255,255,255,0.16)');
      sh.addColorStop(0.22, 'rgba(255,255,255,0.0)');
      sh.addColorStop(0.78, 'rgba(0,0,0,0.0)');
      sh.addColorStop(1, 'rgba(0,0,0,0.52)');
      ctx.fillStyle = sh;
      ctx.fillRect(-cylW / 2, -cylH / 2, cylW, cylH);
      ctx.restore();

      // Crisp hull stroke & structural stiffening ribs
      roundRectPath(ctx, -cylW / 2, -cylH / 2, cylW, cylH, isKalpana ? 22 : 28);
      ctx.strokeStyle = hullTint;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = 1.6;
      for (const frac of [0.28, 0.5, 0.72]) {
        const rx = -cylW / 2 + cylW * frac;
        ctx.beginPath();
        ctx.moveTo(rx, -cylH / 2 + 2);
        ctx.lineTo(rx, cylH / 2 - 2);
        ctx.stroke();
      }

      // Integrated flush mirror end-caps (clean geometric solar collector wedges!)
      if (!isKalpana) {
        const dirLabel = idx === 0 ? '↻ CW' : '↺ CCW';
        drawPillTag(ctx, -cylW / 2 - 12, 0, dirLabel, '#38BDF8', 'right');
      }
      ctx.restore();
    });

    // Twin connecting truss bar
    if (!isKalpana) {
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-cylW / 2 + 12, -58 + cylH / 2);
      ctx.lineTo(-cylW / 2 + 12, 58 - cylH / 2);
      ctx.moveTo(cylW / 2 - 12, -58 + cylH / 2);
      ctx.lineTo(cylW / 2 - 12, 58 - cylH / 2);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Clean leader-line callouts
  const structTag = isKalpana
    ? s.habRes.passivelySpinStable
      ? 'SPIN-STABLE (Iz > Ix)'
      : 'NUTATION WOBBLE!'
    : isBishop
    ? s.habRes.openAirRetained
      ? 'AIR RETAINED IN RIM'
      : 'AIR ESCAPING!'
    : s.habRes.structurallySafe
    ? `SF ${s.habRes.safetyFactor.toFixed(2)}× SAFE`
    : `HOOP STRESS ALERT!`;
  drawPillTag(ctx, leftCx, 30, structTag, safeCol, 'center');

  // Right: Cross-section rotating wheel + Coriolis Ball Drop
  const wheelCx = w * 0.77;
  const wheelCy = stageH * 0.39;
  const wheelR = Math.max(66, Math.min(104, 66 + Math.log10(Math.max(100, s.radiusM)) * 8.5));

  ctx.save();
  ctx.translate(wheelCx, wheelCy);
  // Subtle glow halo
  const wg = ctx.createRadialGradient(0, 0, wheelR * 0.7, 0, 0, wheelR + 18);
  wg.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
  wg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.arc(0, 0, wheelR + 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(s.t * Math.max(0.18, Math.min(2.0, s.rpm * 0.45)));
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI * 2) / 6;
    ctx.strokeStyle = k % 2 === 0 ? '#10B981' : '#38BDF8';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, wheelR - 4, a + 0.08, a + Math.PI / 3 - 0.08);
    ctx.stroke();
  }
  ctx.strokeStyle = safeCol;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, wheelR + 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Coriolis ball drop curve (ghost trail)
  const deflect = Math.min(54, s.habRes.coriolisAccelAtWalkMs2 * 24);
  const dropP = (s.t * 0.52) % 1;
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.6)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    const x = wheelCx + u * u * deflect;
    const y = wheelCy - wheelR * 0.65 + u * wheelR * 1.48;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  const bx = wheelCx + dropP * dropP * deflect;
  const by = wheelCy - wheelR * 0.65 + dropP * wheelR * 1.48;
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
  ctx.fill();
  drawPillTag(ctx, wheelCx, 30, 'CROSS-SECTION & CORIOLIS DROP', '#38BDF8', 'center');

  // Sleek Hoop Stress Bar under wheel
  const gx = w * 0.6;
  const gw = w * 0.34;
  const gy = stageH - 76;
  const ratio = Math.min(1.5, s.habRes.totalHoopStressMpa / Math.max(1, s.habRes.allowableStressMpa));
  ctx.fillStyle = '#CBD5E1';
  ctx.font = FONT_SUB;
  ctx.textAlign = 'left';
  ctx.fillText(
    `HOOP STRESS ${Math.round(s.habRes.totalHoopStressMpa)} / ${Math.round(s.habRes.allowableStressMpa)} MPa`,
    gx,
    gy - 8
  );
  roundRectPath(ctx, gx, gy, gw, 16, 8);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fill();
  roundRectPath(ctx, gx, gy, Math.max(10, gw * (ratio / 1.5)), 16, 8);
  ctx.fillStyle = safeCol;
  ctx.fill();
  const lx = gx + gw * (1 / 1.5);
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lx, gy - 4);
  ctx.lineTo(lx, gy + 20);
  ctx.stroke();
  ctx.fillStyle = '#94A3B8';
  ctx.textAlign = 'left';
  ctx.fillText(`Iz/Ix = ${s.habRes.spinStabilityRatio.toFixed(2)}  ·  ${s.habRes.vestibularComfort}`, gx, gy + 32);

  drawBottomTelemetry(
    ctx,
    w,
    h,
    `g_rim = ${s.habRes.centripetalG.toFixed(2)} g  ·  v_rim = ${s.habRes.rimSpeedMs.toFixed(0)} m/s  ·  Land = ${s.habRes.usableAreaKm2 >= 1000 ? `${(s.habRes.usableAreaKm2 / 1000).toFixed(1)}k` : s.habRes.usableAreaKm2.toFixed(1)} km²  ·  Pop ≈ ${s.habRes.estimatedPopulation.toLocaleString('en-US')}`,
    safeCol
  );
}

// =========================================================================
// 2. SPACE ELEVATOR TETHER (Curved Earth Limb + Taper Curve Inset)
// =========================================================================
function drawElevatorScene(ctx: CanvasRenderingContext2D, w: number, h: number, s: RenderState) {
  drawSpaceBackdrop(ctx, w, h, s.t, '#030816', '#0A1938', 'rgba(56, 189, 248, 0.14)', 70);

  const tx = w * 0.28;
  const earthR = Math.max(380, w * 0.48);
  const earthCy = h - 76 + earthR;

  // Blue atmospheric scattering halo behind Earth limb
  const atm = ctx.createRadialGradient(tx, earthCy, earthR - 6, tx, earthCy, earthR + 34);
  atm.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
  atm.addColorStop(0.5, 'rgba(14, 165, 233, 0.18)');
  atm.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = atm;
  ctx.beginPath();
  ctx.arc(tx, earthCy, earthR + 34, Math.PI * 1.18, Math.PI * 1.82);
  ctx.fill();

  // Earth limb
  const eGrad = ctx.createLinearGradient(0, h - 120, 0, h);
  eGrad.addColorStop(0, '#0284C7');
  eGrad.addColorStop(1, '#082F49');
  ctx.fillStyle = eGrad;
  ctx.beginPath();
  ctx.arc(tx, earthCy, earthR, 0, Math.PI * 2);
  ctx.fill();

  // Subtle green continent arcs
  ctx.fillStyle = 'rgba(16, 185, 129, 0.55)';
  ctx.beginPath();
  ctx.ellipse(tx - 95, h - 62, 56, 14, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(tx + 120, h - 48, 68, 16, 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Tether ribbon from sea anchor platform up to GEO counterweight
  const yBase = h - 78;
  const yGeo = 76;
  const feasibleCol = s.elevRes.feasible ? '#22D3EE' : '#FB7185';
  ctx.strokeStyle = feasibleCol;
  ctx.lineWidth = s.elevRes.feasible ? 3.2 : 4.5;
  ctx.beginPath();
  ctx.moveTo(tx, yBase);
  ctx.lineTo(tx, yGeo);
  ctx.stroke();

  // Faint width taper visualization sheath
  ctx.fillStyle = s.elevRes.feasible ? 'rgba(34, 211, 238, 0.16)' : 'rgba(251, 113, 133, 0.22)';
  ctx.beginPath();
  ctx.moveTo(tx - 3, yBase);
  ctx.lineTo(tx - (s.elevRes.feasible ? 11 : 28), yGeo + 56);
  ctx.lineTo(tx + (s.elevRes.feasible ? 11 : 28), yGeo + 56);
  ctx.lineTo(tx + 3, yBase);
  ctx.closePath();
  ctx.fill();

  // Laser power beam & climbing pod
  const climbP = (s.t * 0.16) % 1;
  const yPod = yBase - climbP * (yBase - yGeo - 26);
  const laserG = ctx.createLinearGradient(0, yBase, 0, yPod);
  laserG.addColorStop(0, 'rgba(253, 224, 71, 0.65)');
  laserG.addColorStop(1, 'rgba(253, 224, 71, 0.12)');
  ctx.strokeStyle = laserG;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tx + 28, yBase - 4);
  ctx.lineTo(tx, yPod + 10);
  ctx.stroke();

  // Ground Anchor Sea Platform
  ctx.fillStyle = '#E2E8F0';
  roundRectPath(ctx, tx - 26, yBase - 6, 52, 12, 4);
  ctx.fill();

  // Climber pod
  ctx.fillStyle = '#FDE047';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, tx - 10, yPod - 12, 20, 24, 5);
  ctx.fill();
  ctx.stroke();

  // GEO Counterweight Station
  ctx.fillStyle = '#CBD5E1';
  roundRectPath(ctx, tx - 28, yGeo - 16, 56, 22, 8);
  ctx.fill();
  ctx.strokeStyle = feasibleCol;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  drawCallout(ctx, tx + 28, yGeo - 5, tx + 76, yGeo - 5, 'GEO 35,786 km', feasibleCol, 'left');
  drawCallout(ctx, tx + 10, yPod, tx + 76, yPod, 'LASER CLIMBER', '#FDE047', 'left');
  drawCallout(ctx, tx + 26, yBase - 4, tx + 76, yBase - 22, 'EQUATOR ANCHOR', '#38BDF8', 'left');

  // Right: Clean Exponential Taper Profile Card
  const cx = w * 0.54;
  const cw = w * 0.41;
  const cy = 54;
  const ch = h - 148;
  roundRectPath(ctx, cx, cy, cw, ch, 14);
  ctx.fillStyle = 'rgba(7, 13, 28, 0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#E2E8F0';
  ctx.font = FONT_LABEL;
  ctx.textAlign = 'left';
  ctx.fillText(`Taper Ratio A(h) / A₀ · ${STRUCTURAL_MATERIALS[s.elevMat].name}`, cx + 18, cy + 26);

  const px = cx + 44;
  const py = cy + 48;
  const pw = cw - 66;
  const ph = ch - 90;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const yy = py + (i / 4) * ph;
    ctx.beginPath();
    ctx.moveTo(px, yy);
    ctx.lineTo(px + pw, yy);
    ctx.stroke();
  }
  ctx.strokeStyle = feasibleCol;
  ctx.lineWidth = 3;
  ctx.beginPath();
  s.elevRes.profilePoints.forEach((pt, idx) => {
    const u = pt.altKm / 35793;
    const norm =
      s.elevRes.taperRatio > 50
        ? Math.log10(Math.max(1, pt.areaRatio)) / Math.max(1, s.elevRes.log10TaperRatio)
        : (pt.areaRatio - 1) / Math.max(0.1, s.elevRes.taperRatio - 1);
    const x = px + u * pw;
    const y = py + ph - Math.min(1, Math.max(0, norm)) * ph;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  const statusText = s.elevRes.feasible
    ? `FEASIBLE (${s.elevRes.taperRatio.toFixed(2)}×)`
    : `IMPOSSIBLE (10^${s.elevRes.log10TaperRatio.toFixed(0)}×)`;
  drawPillTag(ctx, cx + cw - 18, cy + ch - 24, statusText, feasibleCol, 'right');
  ctx.fillStyle = '#94A3B8';
  ctx.font = FONT_SUB;
  ctx.textAlign = 'left';
  ctx.fillText('0 km → 35,786 km GEO', px, py + ph + 18);

  drawBottomTelemetry(
    ctx,
    w,
    h,
    `ΔΦ = ${s.elevRes.specificEnergyMjKg.toFixed(2)} MJ/kg  ·  Transit = ${s.elevRes.transitHoursToGeo.toFixed(1)} hr  ·  Specific Strength = ${s.elevRes.specificStrengthMYuri.toFixed(1)} MYuri  ·  Min Req = ${s.elevRes.requiredMinTensileGpa.toFixed(1)} GPa`,
    feasibleCol
  );
}

// =========================================================================
// 3. ELECTROMAGNETIC MASS DRIVER (Sweeping Curved Horizon Launch Ramp)
// =========================================================================
function drawMassDriverScene(ctx: CanvasRenderingContext2D, w: number, h: number, s: RenderState) {
  drawSpaceBackdrop(ctx, w, h, s.t, '#060917', '#13203A', 'rgba(56, 189, 248, 0.12)', 72);

  // Curved lunar/planetary surface ridge
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.quadraticCurveTo(w * 0.42, h - 150, w, h - 42);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Rising launch track coordinates
  const x0 = 64, y0 = h - 102;
  const x1 = w * 0.72, y1 = 152;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);

  // Orbital trajectory extension arc
  ctx.save();
  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(w * 0.88, 76, w - 24, 62);
  ctx.stroke();
  ctx.restore();

  // Accelerating capsule progress x = 1/2 a t^2
  const cycle = (s.t * Math.max(0.28, Math.min(1.5, s.mdAccelG * 0.14))) % 1;
  const uPos = cycle * cycle;

  // Draw sleek segmented superconducting accelerator tube + coil wave
  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(ang);
  // Structural support pylons
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 5; i++) {
    const px = (i / 6) * len;
    ctx.beginPath();
    ctx.moveTo(px, 14);
    ctx.lineTo(px, 68);
    ctx.stroke();
  }
  roundRectPath(ctx, 0, -16, len, 32, 10);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fill();
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2;
  ctx.stroke();

  const sledX = uPos * len;
  for (let i = 0; i < 16; i++) {
    const cx = ((i + 0.5) / 16) * len;
    const active = Math.abs(cx - sledX) < 56;
    ctx.strokeStyle = active ? '#FDE047' : 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = active ? 4.5 : 2;
    ctx.beginPath();
    ctx.moveTo(cx, -20);
    ctx.lineTo(cx, 20);
    ctx.stroke();
  }

  // Launch capsule + plasma tail
  const tg = ctx.createLinearGradient(sledX - 58, 0, sledX, 0);
  tg.addColorStop(0, 'rgba(34, 211, 238, 0)');
  tg.addColorStop(1, 'rgba(34, 211, 238, 0.85)');
  ctx.fillStyle = tg;
  ctx.fillRect(Math.max(0, sledX - 58), -7, Math.min(58, sledX), 14);

  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.moveTo(sledX + 18, 0);
  ctx.lineTo(sledX - 8, -9);
  ctx.lineTo(sledX - 8, 9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Exit Mach shock cone flare when sled clears muzzle
  if (uPos > 0.72) {
    const mg = ctx.createRadialGradient(x1, y1, 4, x1, y1, 46);
    mg.addColorStop(0, 'rgba(253, 224, 71, 0.75)');
    mg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(x1, y1, 46, 0, Math.PI * 2);
    ctx.fill();
  }

  const safetyCol = s.mdAccelG <= 3 ? '#34D399' : s.mdAccelG <= 20 ? '#FBBF24' : '#FB7185';
  drawPillTag(ctx, x1, y1 - 38, `EXIT ${s.mdExitKmS.toFixed(1)} km/s (Mach ${s.mdRes.exitMachSeaLevel.toFixed(1)})`, '#FDE047', 'center');
  drawCallout(ctx, x0 + dx * 0.45, y0 + dy * 0.45, w * 0.24, 86, `TRACK L = ${s.mdRes.trackLengthKm >= 100 ? s.mdRes.trackLengthKm.toFixed(0) : s.mdRes.trackLengthKm.toFixed(2)} km`, '#38BDF8', 'center');
  drawPillTag(ctx, w - 24, 34, s.mdRes.crewSafety, safetyCol, 'right');

  drawBottomTelemetry(
    ctx,
    w,
    h,
    `Peak Power = ${s.mdRes.peakPowerMw.toFixed(0)} MW  ·  Avg Power = ${s.mdRes.avgPowerMw.toFixed(1)} MW  ·  Kinetic E = ${s.mdRes.kineticEnergyGj.toFixed(2)} GJ  ·  Transit = ${s.mdRes.transitTimeS.toFixed(1)} s`,
    safetyCol
  );
}

// =========================================================================
// 4. DYSON SWARM & STATITES (Kurzgesagt Layered Sun + Tilted Hex Rings)
// =========================================================================
function drawDysonScene(ctx: CanvasRenderingContext2D, w: number, h: number, s: RenderState) {
  drawSpaceBackdrop(ctx, w, h, s.t, '#060814', '#160E24', 'rgba(251, 146, 60, 0.14)', 90);

  const sx = w * 0.36;
  const sy = (h - 50) * 0.5;
  const sunR = 54;

  // Soft concentric Kurzgesagt solar corona bands
  [128, 96, 74].forEach((rr, idx) => {
    ctx.fillStyle = `rgba(251, 146, 60, ${0.07 + idx * 0.06})`;
    ctx.beginPath();
    ctx.arc(sx, sy, rr + Math.sin(s.t * 1.4 + idx) * 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Tilted elliptical collector rings (BACK halves first)
  const baseOrb = Math.max(88, Math.min(182, 82 + s.dysonOrbitAu * 72));
  const rings = [
    { rx: baseOrb, ry: baseOrb * 0.34, rot: -0.28, spd: 0.42 },
    { rx: baseOrb * 1.12, ry: baseOrb * 0.4, rot: 0.45, spd: -0.34 },
    { rx: baseOrb * 0.9, ry: baseOrb * 0.3, rot: 1.08, spd: 0.52 },
  ];
  const nTotal = Math.max(9, Math.min(60, Math.round(9 + s.dysonCovPct * 0.52)));

  const drawCollectors = (frontHalf: boolean) => {
    rings.forEach((rg, rIdx) => {
      if (!frontHalf) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(rg.rot);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, rg.rx, rg.ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const perRing = Math.ceil(nTotal / rings.length);
      for (let i = 0; i < perRing; i++) {
        const ang = s.t * rg.spd + (i * Math.PI * 2) / perRing + rIdx * 0.6;
        const isFront = Math.sin(ang) >= 0;
        if (isFront !== frontHalf) continue;
        const lx = Math.cos(ang) * rg.rx;
        const ly = Math.sin(ang) * rg.ry;
        const px = sx + lx * Math.cos(rg.rot) - ly * Math.sin(rg.rot);
        const py = sy + lx * Math.sin(rg.rot) + ly * Math.cos(rg.rot);

        // Energy collection beam pulsing softly inward
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();

        // Crisp flat-vector solar collector diamond
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rg.rot + ang * 0.25);
        ctx.fillStyle = isFront ? '#22D3EE' : '#0284C7';
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -6.5);
        ctx.lineTo(9.5, 0);
        ctx.lineTo(0, 6.5);
        ctx.lineTo(-9.5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    });
  };

  drawCollectors(false);

  // Layered Solar Photosphere
  const sunG = ctx.createRadialGradient(sx - 14, sy - 14, 8, sx, sy, sunR);
  sunG.addColorStop(0, '#FFFBEB');
  sunG.addColorStop(0.55, '#FDE047');
  sunG.addColorStop(1, '#F97316');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(sx, sy, sunR, 0, Math.PI * 2);
  ctx.fill();

  drawCollectors(true);

  // Right: Clean Kardashev II Gauge & Statite Physics Card
  const cx = w * 0.65;
  const cw = w * 0.3;
  const cy = 66;
  const ch = h - 164;
  roundRectPath(ctx, cx, cy, cw, ch, 16);
  ctx.fillStyle = 'rgba(7, 13, 28, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = '#FDE047';
  ctx.font = FONT_LABEL;
  ctx.textAlign = 'left';
  ctx.fillText('KARDASHEV SCALE INDEX', cx + 20, cy + 32);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 32px system-ui, -apple-system, sans-serif';
  ctx.fillText(`K = ${s.dysonRes.kardashevIndex.toFixed(2)}`, cx + 20, cy + 72);

  const bx = cx + 20;
  const bw = cw - 40;
  roundRectPath(ctx, bx, cy + 94, bw, 16, 8);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  const kFrac = Math.max(0.04, Math.min(1, s.dysonRes.kardashevIndex / 2.2));
  const kg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  kg.addColorStop(0, '#38BDF8');
  kg.addColorStop(1, '#FDE047');
  roundRectPath(ctx, bx, cy + 94, bw * kFrac, 16, 8);
  ctx.fillStyle = kg;
  ctx.fill();

  ctx.fillStyle = '#CBD5E1';
  ctx.font = FONT_MONO;
  ctx.fillText(`Coverage: ${s.dysonCovPct.toFixed(2)}% of L☉`, bx, cy + 138);
  ctx.fillText(`Power: ${(s.dysonRes.collectedPowerW / 1e24).toFixed(2)} YW`, bx, cy + 162);
  ctx.fillText(`Mass: ${(s.dysonRes.mercuryMassFraction * 100).toFixed(2)}% of Mercury`, bx, cy + 186);
  ctx.fillText(`Statite β: ${s.dysonRes.statiteBeta.toFixed(2)}`, bx, cy + 210);
  drawPillTag(
    ctx,
    bx,
    cy + ch - 28,
    s.dysonRes.canHoverAsStatite ? 'HOVERS AS STATITE (β ≥ 1)' : 'KEPLERIAN ORBIT (β < 1)',
    s.dysonRes.canHoverAsStatite ? '#34D399' : '#FBBF24',
    'left'
  );

  drawBottomTelemetry(
    ctx,
    w,
    h,
    `Orbit = ${s.dysonOrbitAu.toFixed(2)} AU  ·  Equilibrium T = ${Math.round(s.dysonRes.equilibriumTempK)} K  ·  Collector Area = ${(s.dysonRes.swarmAreaKm2 / 1e9).toFixed(2)}B km²`,
    '#FDE047'
  );
}

// =========================================================================
// 5. INTERSTELLAR RELATIVISTIC DRIVES (Sleek Vector Starship + Twin Clocks)
// =========================================================================
function drawInterstellarScene(ctx: CanvasRenderingContext2D, w: number, h: number, s: RenderState) {
  drawSpaceBackdrop(ctx, w, h, s.t, '#040814', '#0E1730', 'rgba(56, 189, 248, 0.1)', 48);

  const beta = s.starRes.cruiseBetaC;
  const spdVis = 0.6 + beta * 6.5;

  // Relativistic Doppler-shifted star streaks (cyan ahead, warm-amber behind)
  for (let i = 0; i < 42; i++) {
    const sy = 64 + hash(i, 61) * (h - 190);
    const streakLen = 14 + beta * (70 + hash(i, 73) * 90);
    const sx = w - (((s.t * 140 * spdVis * (0.4 + hash(i, 89)) + hash(i, 97) * w) % (w + streakLen)));
    const stG = ctx.createLinearGradient(sx, sy, sx + streakLen, sy);
    stG.addColorStop(0, 'rgba(125, 211, 252, 0.85)');
    stG.addColorStop(1, 'rgba(251, 146, 60, 0.0)');
    ctx.strokeStyle = stG;
    ctx.lineWidth = 1.4 + hash(i, 101) * 1.1;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + streakLen, sy);
    ctx.stroke();
  }

  // Sleek Kurzgesagt Vector Starship Silhouette centered in viewport
  const shipX = w * 0.52;
  const shipY = h * 0.43 + Math.sin(s.t * 1.6) * 4;
  const isAM = s.driveId === 'antimatter-pion';
  const plumeRgb = isAM ? '251, 113, 133' : s.driveId === 'laser-sail' ? '253, 224, 71' : '34, 211, 238';
  const plumeHex = isAM ? '#FB7185' : s.driveId === 'laser-sail' ? '#FDE047' : '#22D3EE';

  // Sculpted plasma exhaust plume / laser beam cone
  const pLen = 140 + beta * 165 + Math.sin(s.t * 16) * 10;
  const pg = ctx.createLinearGradient(shipX - 96, shipY, shipX - 96 - pLen, shipY);
  pg.addColorStop(0, `rgba(${plumeRgb}, 0.92)`);
  pg.addColorStop(0.45, `rgba(${plumeRgb}, 0.35)`);
  pg.addColorStop(1, `rgba(${plumeRgb}, 0)`);
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.moveTo(shipX - 92, shipY - 12);
  ctx.lineTo(shipX - 92 - pLen, shipY - 38);
  ctx.lineTo(shipX - 92 - pLen, shipY + 38);
  ctx.lineTo(shipX - 92, shipY + 12);
  ctx.closePath();
  ctx.fill();

  // Inner Mach plasma core diamonds
  for (let d = 0; d < 4; d++) {
    const dx = shipX - 108 - d * (24 + beta * 18);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.75 - d * 0.16})`;
    ctx.beginPath();
    ctx.ellipse(dx, shipY, 10 - d * 1.5, 4.5 - d * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing thermal radiator wings (amber-crimson!)
  const radG = ctx.createLinearGradient(shipX - 65, shipY - 62, shipX - 65, shipY - 12);
  radG.addColorStop(0, '#FB7185');
  radG.addColorStop(1, '#F59E0B');
  ctx.fillStyle = radG;
  ctx.beginPath();
  ctx.moveTo(shipX - 82, shipY - 12);
  ctx.lineTo(shipX - 58, shipY - 56);
  ctx.lineTo(shipX - 28, shipY - 56);
  ctx.lineTo(shipX - 42, shipY - 12);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(shipX - 82, shipY + 12);
  ctx.lineTo(shipX - 58, shipY + 56);
  ctx.lineTo(shipX - 28, shipY + 56);
  ctx.lineTo(shipX - 42, shipY + 12);
  ctx.closePath();
  ctx.fill();

  // Magnetic nozzle bell
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(shipX - 96, shipY - 18);
  ctx.lineTo(shipX - 64, shipY - 10);
  ctx.lineTo(shipX - 64, shipY + 10);
  ctx.lineTo(shipX - 96, shipY + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Truss spine + propellant spheres (connected flush to nose Whipple shield)
  ctx.fillStyle = '#E2E8F0';
  roundRectPath(ctx, shipX - 64, shipY - 7, 158, 14, 5);
  ctx.fill();
  [-30, 0, 30].forEach((ox) => {
    ctx.fillStyle = isAM ? '#FDA4AF' : '#7DD3FC';
    ctx.beginPath();
    ctx.arc(shipX + ox, shipY - 12, 7.5, 0, Math.PI * 2);
    ctx.arc(shipX + ox, shipY + 12, 7.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Crew ring module & noseWhipple shield
  ctx.fillStyle = '#0EA5E9';
  roundRectPath(ctx, shipX + 54, shipY - 22, 16, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.ellipse(shipX + 94, shipY, 9, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = plumeHex;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Clean Top Mission Progress Track
  const px0 = 56, px1 = w - 56;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px0, 38);
  ctx.lineTo(px1, 38);
  ctx.stroke();
  const prog = (s.t * (0.08 + beta * 0.25)) % 1;
  ctx.strokeStyle = plumeHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(px0, 38);
  ctx.lineTo(px0 + (px1 - px0) * prog, 38);
  ctx.stroke();
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(px0, 38, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.arc(px1, 38, 7.5, 0, Math.PI * 2);
  ctx.fill();
  drawPillTag(ctx, w * 0.5, 38, `v = ${(beta * 100).toFixed(2)}% c  ·  γ = ${s.starRes.lorentzGamma.toFixed(3)}`, '#FDE047', 'center');

  // Bottom-side Twin Relativistic Analog Clocks (visually showing τ = t / γ!)
  const drawClock = (cx: number, cy: number, rate: number, label: string, sub: string, col: string) => {
    ctx.fillStyle = 'rgba(7, 13, 28, 0.88)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const ang = -Math.PI / 2 + s.t * 2.2 * rate;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 16, cy + Math.sin(ang) * 16);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = FONT_LABEL;
    ctx.textAlign = 'left';
    ctx.fillText(label, cx + 34, cy - 5);
    ctx.fillStyle = col;
    ctx.font = FONT_MONO;
    ctx.fillText(sub, cx + 34, cy + 12);
  };

  const eLbl = s.starRes.earthTimeYears >= 1 ? `${s.starRes.earthTimeYears.toFixed(1)} yr` : `${(s.starRes.earthTimeYears * 365.25).toFixed(1)} d`;
  const cLbl = s.starRes.shipProperTimeYears >= 1 ? `${s.starRes.shipProperTimeYears.toFixed(1)} yr` : `${(s.starRes.shipProperTimeYears * 365.25).toFixed(1)} d`;
  drawClock(w * 0.24, h - 84, 1.0, 'EARTH CLOCK', eLbl, '#38BDF8');
  drawClock(w * 0.62, h - 84, 1 / Math.max(1, s.starRes.lorentzGamma), 'CREW CLOCK (τ)', cLbl, '#34D399');

  drawBottomTelemetry(
    ctx,
    w,
    h,
    `Target: ${s.starRes.targetName} (${s.starRes.distanceLy >= 0.1 ? `${s.starRes.distanceLy} ly` : '0.52 AU'})  ·  Drive: ${s.starRes.driveName}  ·  Time Saved: ${s.starRes.timeDilationSavedPct.toFixed(2)}%`,
    plumeHex
  );
}

// =========================================================================
// 6. ANTIMATTER ENERGY & TRAP REALITY (Cutaway Penning Bottle + Log Chart)
// =========================================================================
function drawAntimatterScene(ctx: CanvasRenderingContext2D, w: number, h: number, s: RenderState) {
  drawSpaceBackdrop(ctx, w, h, s.t, '#070614', '#160A22', 'rgba(244, 63, 94, 0.11)', 64);

  const bx = w * 0.24;
  const by = (h - 52) * 0.5;

  // Magnetic flux lines curving smoothly inside Penning-Malmberg bottle
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1.4;
  [-42, -20, 20, 42].forEach((ox) => {
    ctx.beginPath();
    ctx.moveTo(bx + ox, by - 96);
    ctx.quadraticCurveTo(bx + ox * 0.38, by, bx + ox, by + 96);
    ctx.stroke();
  });

  // Vacuum vessel glass silhouette
  roundRectPath(ctx, bx - 68, by - 102, 136, 204, 24);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Superconducting magnet coil cross-sections
  [-74, -26, 26, 74].forEach((oy) => {
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, bx - 84, by + oy - 10, 24, 20, 6);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, bx + 60, by + oy - 10, 24, 20, 6);
    ctx.fill();
    ctx.stroke();
  });

  // Suspended glowing antimatter cloud core
  const pulse = 1 + Math.sin(s.t * 5) * 0.08;
  const coreG = ctx.createRadialGradient(bx, by, 4, bx, by, 38 * pulse);
  coreG.addColorStop(0, '#FFFFFF');
  coreG.addColorStop(0.35, '#FB7185');
  coreG.addColorStop(1, 'rgba(244, 63, 94, 0)');
  ctx.fillStyle = coreG;
  ctx.beginPath();
  ctx.arc(bx, by, 38 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Triggered controlled annihilation flash & layered shockwave!
  if (s.amPulseAge < 1.8) {
    const u = s.amPulseAge / 1.8;
    const maxR = 135 + Math.min(80, Math.log10(Math.max(1, s.amRes.yieldKtTnt)) * 22);
    const rr = 14 + u * maxR;
    ctx.strokeStyle = `rgba(253, 224, 71, ${Math.max(0, 1 - u)})`;
    ctx.lineWidth = 4 * (1 - u * 0.6);
    ctx.beginPath();
    ctx.arc(bx, by, rr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(251, 113, 133, ${Math.max(0, 0.85 - u)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(bx, by, rr * 0.72, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawPillTag(ctx, bx, 32, 'PENNING-MALMBERG MAGNETIC BOTTLE', '#38BDF8', 'center');

  // Right: Clean Logarithmic Energy Scale Chart
  const cx = w * 0.45;
  const cw = w * 0.5;
  const cy = 62;
  const ch = h - 148;
  roundRectPath(ctx, cx, cy, cw, ch, 16);
  ctx.fillStyle = 'rgba(7, 13, 28, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(244, 63, 94, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#FDE047';
  ctx.font = FONT_LABEL;
  ctx.textAlign = 'left';
  ctx.fillText('LOG₁₀ ENERGY RELEASE COMPARISON (JOULES)', cx + 22, cy + 30);

  const refs = [
    { label: 'Lightning Bolt', logJ: 9.0, col: '#38BDF8' },
    { label: 'Hiroshima (15 kt)', logJ: 13.8, col: '#FBBF24' },
    { label: 'Chelyabinsk (500 kt)', logJ: 15.3, col: '#F97316' },
    { label: 'Tsar Bomba (50 Mt)', logJ: 17.3, col: '#FB7185' },
    { label: 'YOUR ANTIMATTER', logJ: Math.log10(Math.max(1, s.amRes.energyJoules)), col: '#34D399' },
  ];
  const minL = 4, maxL = 20;
  const bx0 = cx + 150;
  const bwMax = cw - 224;
  refs.forEach((r, idx) => {
    const yy = cy + 62 + idx * 44;
    const frac = Math.max(0.04, Math.min(1, (r.logJ - minL) / (maxL - minL)));
    ctx.fillStyle = '#E2E8F0';
    ctx.font = FONT_MONO;
    ctx.textAlign = 'right';
    ctx.fillText(r.label, bx0 - 12, yy + 13);
    roundRectPath(ctx, bx0, yy, bwMax, 20, 6);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    roundRectPath(ctx, bx0, yy, bwMax * frac, 20, 6);
    ctx.fillStyle = r.col;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.fillText(`10^${r.logJ.toFixed(1)} J`, bx0 + bwMax * frac + 8, yy + 13);
  });

  drawBottomTelemetry(
    ctx,
    w,
    h,
    `Yield = ${s.amRes.yieldMtTnt >= 1 ? `${s.amRes.yieldMtTnt.toFixed(2)} Mt` : `${s.amRes.yieldKtTnt.toExponential(2)} kt`} TNT  ·  CERN AD/ELENA Make Time ≈ ${s.amRes.cernYearsToProduce >= 1e6 ? `${(s.amRes.cernYearsToProduce / 1e6).toFixed(1)}M yrs` : `${s.amRes.cernYearsToProduce.toExponential(1)} yrs`}  ·  5-psi Blast Est = ${s.amRes.sedovBlastRadiusKm.toFixed(2)} km`,
    '#34D399'
  );
}

// =========================================================================
// 7. MATRIOSHKA BRAIN (Iconic Concentric Carnot Cutaway Shells)
// =========================================================================
function drawMatrioshkaScene(ctx: CanvasRenderingContext2D, w: number, h: number, s: RenderState) {
  drawSpaceBackdrop(ctx, w, h, s.t, '#060714', '#140C24', 'rgba(168, 85, 247, 0.14)', 80);

  const cx = w * 0.34;
  const cy = (h - 52) * 0.5;
  const colors = ['#38BDF8', '#FEF08A', '#FBBF24', '#F97316', '#EF4444', '#A855F7'];

  // Nested concentric compute cutaway rings
  const n = s.matRes.shells.length;
  for (let i = n - 1; i >= 0; i--) {
    const sh = s.matRes.shells[i];
    const rr = 48 + (i + 1) * 26;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(s.t * (i % 2 === 0 ? 0.25 : -0.19) * (1 - i * 0.08));
    ctx.strokeStyle = colors[i];
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    for (let seg = 0; seg < 4; seg++) {
      const a0 = (seg * Math.PI) / 2 + 0.12;
      ctx.beginPath();
      ctx.arc(0, 0, rr, a0, a0 + Math.PI / 2 - 0.24);
      ctx.stroke();
    }
    ctx.restore();

    // Leader tag on right side stepping down cleanly
    const tagY = 74 + i * 44;
    drawCallout(ctx, cx + rr * 0.72, cy - rr * 0.35 + i * 8, w * 0.62, tagY, `S${sh.index}: ${Math.round(sh.coldTempK)} K · 10^${sh.log10OpsPerSec.toFixed(1)} ops/s`, colors[i], 'left');
  }

  // Blazing central star core
  const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
  cg.addColorStop(0, '#FFFFFF');
  cg.addColorStop(0.5, '#FDE047');
  cg.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();

  drawPillTag(ctx, cx, 32, `CARNOT CASCADE η = ${(s.matRes.totalCarnotEff * 100).toFixed(2)}%`, '#FDE047', 'center');

  drawBottomTelemetry(
    ctx,
    w,
    h,
    `Shells = ${n}  ·  Kardashev K = ${s.matRes.kardashevIndex.toFixed(2)}  ·  Total Compute = 10^${s.matRes.totalLog10OpsPerSec.toFixed(1)} bits/s (Landauer Limit)`,
    '#A855F7'
  );
}

// =========================================================================
// 8. KUGELBLITZ MICRO BLACK HOLE CORE (Gargantua × Kurzgesagt Lensing!)
// =========================================================================
function drawKugelblitzScene(ctx: CanvasRenderingContext2D, w: number, h: number, s: RenderState) {
  drawSpaceBackdrop(ctx, w, h, s.t, '#04050E', '#110920', 'rgba(249, 115, 22, 0.14)', 88);

  const cx = w * 0.35;
  const cy = (h - 52) * 0.5;
  const logM = Math.log10(Math.max(1, s.kbRes.massKg));
  const hotNorm = Math.max(0, Math.min(1, 1 - (logM - 5) / 9)); // lighter = hotter blue-white
  const rShadow = Math.max(42, Math.min(72, 42 + ((logM - 5) / 9) * 28));
  const jetCol = hotNorm > 0.55 ? '125, 211, 252' : '251, 146, 60';
  const diskHex = hotNorm > 0.55 ? '#7DD3FC' : '#FBBF24';

  // Faint Hawking polar radiation jets
  for (const dir of [-1, 1]) {
    const jLen = 84 + hotNorm * 56;
    const jg = ctx.createLinearGradient(cx, cy, cx, cy + dir * (rShadow + jLen));
    jg.addColorStop(0, `rgba(${jetCol}, 0.65)`);
    jg.addColorStop(1, `rgba(${jetCol}, 0)`);
    ctx.fillStyle = jg;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + dir * (rShadow * 0.85));
    ctx.lineTo(cx - 26, cy + dir * (rShadow + jLen));
    ctx.lineTo(cx + 26, cy + dir * (rShadow + jLen));
    ctx.lineTo(cx + 10, cy + dir * (rShadow * 0.85));
    ctx.closePath();
    ctx.fill();
  }

  // Secondary gravitationally lensed halo sweeping OVER and UNDER shadow
  for (let b = 0; b < 3; b++) {
    const hR = rShadow + 14 + b * 10;
    ctx.strokeStyle = b === 0 ? '#FEF08A' : diskHex;
    ctx.globalAlpha = 0.72 - b * 0.18;
    ctx.lineWidth = 4.5 - b * 1.1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, hR * 1.06, hR * 0.96, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, hR * 1.04, hR * 0.58, 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Back half of flat swirling accretion disk
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.45)';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rShadow * 2.15, rShadow * 0.34, -0.06, Math.PI, Math.PI * 2);
  ctx.stroke();

  // Razor-sharp black Event Horizon shadow + Photon Sphere glow rim
  const rimG = ctx.createRadialGradient(cx, cy, rShadow - 2, cx, cy, rShadow + 18);
  rimG.addColorStop(0, '#FFFFFF');
  rimG.addColorStop(0.28, diskHex);
  rimG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rimG;
  ctx.beginPath();
  ctx.arc(cx, cy, rShadow + 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#020308';
  ctx.beginPath();
  ctx.arc(cx, cy, rShadow, 0, Math.PI * 2);
  ctx.fill();

  // Front half of Doppler-beamed accretion band
  const frontG = ctx.createLinearGradient(cx - rShadow * 2.2, cy, cx + rShadow * 2.2, cy);
  frontG.addColorStop(0, '#FFFBEB');
  frontG.addColorStop(0.45, diskHex);
  frontG.addColorStop(1, '#EA580C');
  ctx.strokeStyle = frontG;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rShadow * 2.2, rShadow * 0.34, -0.06, 0.08, Math.PI - 0.08);
  ctx.stroke();

  // Animated orbiting plasma highlights
  for (let p = 0; p < 6; p++) {
    const a = s.t * (1.5 + hotNorm * 2.0) + (p * Math.PI * 2) / 6;
    if (Math.sin(a) < 0) continue;
    const px = cx + Math.cos(a) * rShadow * 2.15;
    const py = cy + Math.sin(a) * rShadow * 0.34;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(px, py, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  drawCallout(ctx, cx - rShadow * 0.72, cy - rShadow * 0.72, 26, 52, 'PHOTON RING (1.5 r_s)', '#FDE047', 'left');
  drawCallout(ctx, cx, cy, 26, h - 88, `r_s = ${s.kbRes.schwarzschildRadiusM.toExponential(1)} m`, '#38BDF8', 'left');

  // Right: Clean Hawking Luminosity M^-2 Card
  const cardX = w * 0.62;
  const cardW = w * 0.33;
  const cardY = 66;
  const cardH = h - 160;
  roundRectPath(ctx, cardX, cardY, cardW, cardH, 16);
  ctx.fillStyle = 'rgba(7, 13, 28, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.32)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#FB7185';
  ctx.font = FONT_LABEL;
  ctx.textAlign = 'left';
  ctx.fillText('HAWKING POWER CURVE (P_H ∝ M⁻²)', cardX + 18, cardY + 28);

  const px = cardX + 26;
  const py = cardY + 52;
  const pw = cardW - 48;
  const ph = cardH - 102;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px, py, pw, ph);

  ctx.strokeStyle = '#FB7185';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  for (let i = 0; i <= 36; i++) {
    const lm = 5 + (i / 36) * 9;
    const lp = Math.log10(Math.max(1, calculateKugelblitzCore(lm).luminosityW));
    const x = px + (i / 36) * pw;
    const y = py + ph - Math.min(1, Math.max(0, (lp - 4) / 22)) * ph;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const curLP = Math.log10(Math.max(1, s.kbRes.luminosityW));
  const dx = px + ((logM - 5) / 9) * pw;
  const dy = py + ph - Math.min(1, Math.max(0, (curLP - 4) / 22)) * ph;
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.arc(dx, dy, 6.5, 0, Math.PI * 2);
  ctx.fill();

  drawPillTag(ctx, cardX + cardW * 0.5, cardY + cardH - 24, s.kbRes.regime, '#FDE047', 'center');

  drawBottomTelemetry(
    ctx,
    w,
    h,
    `Mass = 10^${logM.toFixed(1)} kg  ·  T_H = ${s.kbRes.hawkingTempK.toExponential(2)} K  ·  P_H = ${s.kbRes.luminosityW.toExponential(2)} W  ·  Evap = ${s.kbRes.evaporationYears.toExponential(2)} yr`,
    '#FB7185'
  );
}

export function renderFutureTechFrame(ctx: CanvasRenderingContext2D, w: number, h: number, s: RenderState) {
  switch (s.tab) {
    case 'habitats':
      drawHabitatsScene(ctx, w, h, s);
      break;
    case 'elevator':
      drawElevatorScene(ctx, w, h, s);
      break;
    case 'mass-driver':
      drawMassDriverScene(ctx, w, h, s);
      break;
    case 'dyson':
      drawDysonScene(ctx, w, h, s);
      break;
    case 'interstellar':
      drawInterstellarScene(ctx, w, h, s);
      break;
    case 'antimatter':
      drawAntimatterScene(ctx, w, h, s);
      break;
    case 'matrioshka':
      drawMatrioshkaScene(ctx, w, h, s);
      break;
    case 'kugelblitz':
      drawKugelblitzScene(ctx, w, h, s);
      break;
  }
}
