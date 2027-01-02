import {
  LHC_BENDING_RADIUS_M,
  PROTON_MASS_GEV,
} from './constants.js';
import { calculateFromTotalEnergy } from './kinematics.js';
import { calculateMagneticRigidity, calculateRequiredDipoleField } from './rigidity.js';
import { asimovSignificance } from './statistics.js';

// ============================================================================
// 1. UNIFIED MULTIPHYSICS & UNIVERSE SANDBOX SOLVER (/studio)
// ============================================================================

export type StudioParticleKind = 'proton' | 'electron' | 'positron' | 'alpha' | 'probe' | 'photon';
export type StudioGravityKind = 'star' | 'planet' | 'blackHole';
export type StudioZoneKind = 'dipoleB' | 'rfGap' | 'electrode';
export type StudioPresetId =
  | 'lhc-ring'
  | 'blackhole-slingshot'
  | 'penning-trap'
  | 'magnetosphere'
  | 'collider-ip';

export interface StudioTrailPoint {
  x: number;
  y: number;
}

export interface StudioParticle {
  id: string;
  label: string;
  kind: StudioParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  charge: number;
  mass: number;
  radius: number;
  color: string;
  captured?: boolean;
  trail: StudioTrailPoint[];
}

export interface StudioGravityBody {
  id: string;
  label: string;
  kind: StudioGravityKind;
  x: number;
  y: number;
  mass: number;
  radius: number;
  color: string;
  fixed: boolean;
  vx: number;
  vy: number;
  schwarzschildRadiusPx: number;
}

export interface StudioFieldZone {
  id: string;
  kind: StudioZoneKind;
  label: string;
  x: number;
  y: number;
  radius: number;
  strength: number; // +B / -B for dipoleB, axial accel for rfGap, +Q / -Q for electrode
  angleRad?: number;
  color: string;
}

export interface StudioWorldConfig {
  width: number;
  height: number;
  gravityG: number;
  coulombK: number;
  globalBz: number;
  drag: number;
  boundaryMode: 'bounce' | 'wrap' | 'absorb';
  maxTrailPoints: number;
}

export interface StudioWorldState {
  time: number;
  stepCount: number;
  particles: StudioParticle[];
  bodies: StudioGravityBody[];
  zones: StudioFieldZone[];
  config: StudioWorldConfig;
  totalKineticEnergy: number;
  meanSpeed: number;
  activeCount: number;
}

export interface StudioFieldProbe {
  gx: number;
  gy: number;
  gMag: number;
  ex: number;
  ey: number;
  eMag: number;
  bz: number;
  potentialG: number;
  escapeSpeed: number;
  clockRateTauOverT: number;
}

export const DEFAULT_STUDIO_CONFIG: StudioWorldConfig = {
  width: 900,
  height: 520,
  gravityG: 3200,
  coulombK: 4200,
  globalBz: 0.45,
  drag: 0,
  boundaryMode: 'wrap',
  maxTrailPoints: 72,
};

export const PARTICLE_TEMPLATES: Record<
  StudioParticleKind,
  { label: string; charge: number; mass: number; radius: number; color: string }
> = {
  proton: { label: 'p⁺', charge: 1.0, mass: 1.0, radius: 5.5, color: '#00E5FF' },
  electron: { label: 'e⁻', charge: -1.0, mass: 0.28, radius: 4.5, color: '#FFE600' },
  positron: { label: 'e⁺', charge: 1.0, mass: 0.28, radius: 4.5, color: '#FF0055' },
  alpha: { label: '⁴He²⁺', charge: 2.0, mass: 3.9, radius: 7.5, color: '#00FF66' },
  probe: { label: 'Probe', charge: 0.0, mass: 0.8, radius: 5.5, color: '#F8FAFC' },
  photon: { label: 'γ', charge: 0.0, mass: 0.05, radius: 4.0, color: '#C084FC' },
};

export function createParticle(
  id: string,
  kind: StudioParticleKind,
  x: number,
  y: number,
  vx: number,
  vy: number
): StudioParticle {
  const tpl = PARTICLE_TEMPLATES[kind];
  return {
    id,
    label: tpl.label,
    kind,
    x,
    y,
    vx,
    vy,
    charge: tpl.charge,
    mass: tpl.mass,
    radius: tpl.radius,
    color: tpl.color,
    trail: [{ x, y }],
  };
}

export function createGravityBody(
  id: string,
  kind: StudioGravityKind,
  x: number,
  y: number,
  mass?: number,
  fixed = true,
  vx = 0,
  vy = 0
): StudioGravityBody {
  if (kind === 'blackHole') {
    const m = mass ?? 42;
    return {
      id,
      label: 'Schwarzschild BH',
      kind,
      x,
      y,
      mass: m,
      radius: 17,
      color: '#A855F7',
      fixed,
      vx,
      vy,
      schwarzschildRadiusPx: Math.max(12, Math.min(28, 8 + m * 0.28)),
    };
  }
  if (kind === 'star') {
    const m = mass ?? 24;
    return {
      id,
      label: 'Main Star',
      kind,
      x,
      y,
      mass: m,
      radius: 22,
      color: '#FFE600',
      fixed,
      vx,
      vy,
      schwarzschildRadiusPx: 3,
    };
  }
  const m = mass ?? 9;
  return {
    id,
    label: 'Planet',
    kind,
    x,
    y,
    mass: m,
    radius: 14,
    color: '#38BDF8',
    fixed,
    vx,
    vy,
    schwarzschildRadiusPx: 1,
  };
}

export function sampleStudioFieldAt(
  x: number,
  y: number,
  bodies: ReadonlyArray<StudioGravityBody>,
  zones: ReadonlyArray<StudioFieldZone>,
  config: StudioWorldConfig,
  particles: ReadonlyArray<StudioParticle> = []
): StudioFieldProbe {
  let gx = 0;
  let gy = 0;
  let ex = 0;
  let ey = 0;
  let bz = config.globalBz;
  let potentialG = 0;
  let maxRsRatio = 0;

  for (const b of bodies) {
    const dx = b.x - x;
    const dy = b.y - y;
    const soft = Math.max(b.radius * 0.8, 12);
    const r2 = dx * dx + dy * dy + soft * soft;
    const r = Math.sqrt(r2);
    const invR3 = 1 / (r2 * r);
    const coeff = config.gravityG * b.mass;
    gx += coeff * dx * invR3;
    gy += coeff * dy * invR3;
    potentialG -= coeff / r;
    if (b.kind === 'blackHole') {
      const ratio = b.schwarzschildRadiusPx / Math.max(b.schwarzschildRadiusPx + 0.5, Math.hypot(dx, dy));
      if (ratio > maxRsRatio) maxRsRatio = ratio;
    }
  }

  for (const z of zones) {
    const dx = x - z.x;
    const dy = y - z.y;
    const dist = Math.hypot(dx, dy);
    if (z.kind === 'dipoleB' && dist <= z.radius) {
      bz += z.strength;
    } else if (z.kind === 'electrode') {
      const soft = 18;
      const r2 = dx * dx + dy * dy + soft * soft;
      const r = Math.sqrt(r2);
      const ec = (config.coulombK * z.strength) / (r2 * r);
      ex += ec * dx;
      ey += ec * dy;
    }
  }

  // Pairwise charge contribution from airborne particles
  for (const p of particles) {
    if (p.charge === 0 || p.captured) continue;
    const dx = x - p.x;
    const dy = y - p.y;
    const r2 = dx * dx + dy * dy + 225;
    const r = Math.sqrt(r2);
    const ec = (config.coulombK * 0.25 * p.charge) / (r2 * r);
    ex += ec * dx;
    ey += ec * dy;
  }

  const gMag = Math.hypot(gx, gy);
  const eMag = Math.hypot(ex, ey);
  const escapeSpeed = Math.sqrt(Math.max(0, 2 * -potentialG));
  const clockRateTauOverT = Math.sqrt(Math.max(0.05, 1 - Math.min(0.95, maxRsRatio)));

  return {
    gx,
    gy,
    gMag,
    ex,
    ey,
    eMag,
    bz,
    potentialG,
    escapeSpeed,
    clockRateTauOverT,
  };
}

/**
 * Symplectic Boris-Pusher + Velocity Integrator for coupled gravitational,
 * electrostatic (Coulomb), magnetic Lorentz (q v x B), and RF acceleration fields.
 * The Boris rotation preserves exact cyclotron energy under pure magnetic fields.
 */
export function stepStudioSimulation(
  state: StudioWorldState,
  dt: number,
  substeps = 3
): StudioWorldState {
  const safeDt = Math.max(0.001, Math.min(0.05, dt));
  const h = safeDt / Math.max(1, substeps);
  const cfg = state.config;

  const bodies: StudioGravityBody[] = state.bodies.map((b) => ({ ...b }));
  const particles: StudioParticle[] = state.particles.map((p) => ({
    ...p,
    trail: p.trail.slice(),
  }));

  for (let sub = 0; sub < substeps; sub++) {
    // 1. Move free (non-fixed) gravitational bodies
    for (let i = 0; i < bodies.length; i++) {
      const bi = bodies[i];
      if (bi.fixed) continue;
      let ax = 0;
      let ay = 0;
      for (let j = 0; j < bodies.length; j++) {
        if (i === j) continue;
        const bj = bodies[j];
        const dx = bj.x - bi.x;
        const dy = bj.y - bi.y;
        const soft = bi.radius + bj.radius;
        const r2 = dx * dx + dy * dy + soft * soft;
        const invR3 = 1 / (r2 * Math.sqrt(r2));
        ax += cfg.gravityG * bj.mass * dx * invR3;
        ay += cfg.gravityG * bj.mass * dy * invR3;
      }
      bi.vx += ax * h;
      bi.vy += ay * h;
      bi.x += bi.vx * h;
      bi.y += bi.vy * h;
    }

    // 2. Step particles using Boris Lorentz rotation + E/g/RF half-kicks
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.captured) continue;

      let gx = 0;
      let gy = 0;
      for (const b of bodies) {
        const dx = b.x - p.x;
        const dy = b.y - p.y;
        const dist = Math.hypot(dx, dy);
        // Capture inside black hole Schwarzschild horizon or direct planet/star impact
        const captureR = b.kind === 'blackHole' ? b.schwarzschildRadiusPx : b.radius * 0.9;
        if (dist < captureR) {
          p.captured = true;
          p.vx = 0;
          p.vy = 0;
          break;
        }
        const soft = Math.max(b.radius * 0.75, 10);
        const r2 = dx * dx + dy * dy + soft * soft;
        const invR3 = 1 / (r2 * Math.sqrt(r2));
        gx += cfg.gravityG * b.mass * dx * invR3;
        gy += cfg.gravityG * b.mass * dy * invR3;
      }
      if (p.captured) continue;

      let ex = 0;
      let ey = 0;
      let bz = cfg.globalBz;
      let rfAx = 0;
      let rfAy = 0;

      for (const z of state.zones) {
        const dx = p.x - z.x;
        const dy = p.y - z.y;
        const dist = Math.hypot(dx, dy);
        if (z.kind === 'dipoleB' && dist <= z.radius) {
          bz += z.strength;
        } else if (z.kind === 'electrode') {
          const r2 = dx * dx + dy * dy + 280;
          const ec = (cfg.coulombK * z.strength) / (r2 * Math.sqrt(r2));
          ex += ec * dx;
          ey += ec * dy;
        } else if (z.kind === 'rfGap' && dist <= z.radius) {
          const speed = Math.hypot(p.vx, p.vy);
          const dirX = z.angleRad !== undefined ? Math.cos(z.angleRad) : speed > 1 ? p.vx / speed : 1;
          const dirY = z.angleRad !== undefined ? Math.sin(z.angleRad) : speed > 1 ? p.vy / speed : 0;
          rfAx += dirX * z.strength * 28;
          rfAy += dirY * z.strength * 28;
        }
      }

      // Pairwise particle Coulomb interactions (lightweight N<=80)
      if (p.charge !== 0) {
        for (let j = 0; j < particles.length; j++) {
          if (i === j) continue;
          const pj = particles[j];
          if (pj.charge === 0 || pj.captured) continue;
          const dx = p.x - pj.x;
          const dy = p.y - pj.y;
          const r2 = dx * dx + dy * dy + 260;
          const ec = (cfg.coulombK * 0.25 * pj.charge) / (r2 * Math.sqrt(r2));
          ex += ec * dx;
          ey += ec * dy;
        }
      }

      const qm = p.charge / Math.max(0.05, p.mass);
      const axNonB = gx + rfAx + qm * ex;
      const ayNonB = gy + rfAy + qm * ey;

      // Half linear kick (E + g + RF)
      let vxMinus = p.vx + axNonB * (0.5 * h);
      let vyMinus = p.vy + ayNonB * (0.5 * h);

      // Exact Boris rotation in XY plane for Bz (v_x' from q/m * B_z)
      if (qm !== 0 && bz !== 0) {
        const t = qm * bz * (0.5 * h);
        const s = (2 * t) / (1 + t * t);
        // Right-hand rule: (v x B)_x = +vy*Bz, (v x B)_y = -vx*Bz
        const vPrimeX = vxMinus + vyMinus * t;
        const vPrimeY = vyMinus - vxMinus * t;
        vxMinus = vxMinus + vPrimeY * s;
        vyMinus = vyMinus - vPrimeX * s;
      }

      // Second half linear kick
      p.vx = (vxMinus + axNonB * (0.5 * h)) * Math.max(0, 1 - cfg.drag * h);
      p.vy = (vyMinus + ayNonB * (0.5 * h)) * Math.max(0, 1 - cfg.drag * h);

      // Clamp extreme relativistic speed limit c_sim = 520 px/s for numerical safety
      const vMag = Math.hypot(p.vx, p.vy);
      if (vMag > 520) {
        const scale = 520 / vMag;
        p.vx *= scale;
        p.vy *= scale;
      }

      p.x += p.vx * h;
      p.y += p.vy * h;

      // Boundary condition
      if (cfg.boundaryMode === 'bounce') {
        if (p.x < p.radius) {
          p.x = p.radius;
          p.vx = Math.abs(p.vx);
        } else if (p.x > cfg.width - p.radius) {
          p.x = cfg.width - p.radius;
          p.vx = -Math.abs(p.vx);
        }
        if (p.y < p.radius) {
          p.y = p.radius;
          p.vy = Math.abs(p.vy);
        } else if (p.y > cfg.height - p.radius) {
          p.y = cfg.height - p.radius;
          p.vy = -Math.abs(p.vy);
        }
      } else if (cfg.boundaryMode === 'wrap') {
        if (p.x < 0) {
          p.x += cfg.width;
          p.trail = [];
        } else if (p.x > cfg.width) {
          p.x -= cfg.width;
          p.trail = [];
        }
        if (p.y < 0) {
          p.y += cfg.height;
          p.trail = [];
        } else if (p.y > cfg.height) {
          p.y -= cfg.height;
          p.trail = [];
        }
      } else if (
        p.x < -30 ||
        p.x > cfg.width + 30 ||
        p.y < -30 ||
        p.y > cfg.height + 30
      ) {
        p.captured = true;
      }
    }
  }

  // Record sampled trails once per frame step
  let totalKe = 0;
  let speedSum = 0;
  let activeCount = 0;
  for (const p of particles) {
    if (!p.captured) {
      const sp2 = p.vx * p.vx + p.vy * p.vy;
      totalKe += 0.5 * p.mass * sp2 * 0.01;
      speedSum += Math.sqrt(sp2);
      activeCount++;
      const last = p.trail[p.trail.length - 1];
      if (!last || Math.hypot(p.x - last.x, p.y - last.y) >= 3) {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > cfg.maxTrailPoints) p.trail.shift();
      }
    }
  }

  return {
    time: state.time + safeDt,
    stepCount: state.stepCount + 1,
    particles,
    bodies,
    zones: state.zones,
    config: cfg,
    totalKineticEnergy: totalKe,
    meanSpeed: activeCount > 0 ? speedSum / activeCount : 0,
    activeCount,
  };
}

export interface StudioPresetInfo {
  id: StudioPresetId;
  title: string;
  badge: string;
  description: string;
  build: () => StudioWorldState;
}

export const STUDIO_PRESETS: StudioPresetInfo[] = [
  {
    id: 'lhc-ring',
    title: 'Magnetic Synchrotron Ring',
    badge: 'Colliders',
    description: 'Protons & alpha ions bent cleanly through sector dipole zones + an RF acceleration gap.',
    build: () => {
      const cfg: StudioWorldConfig = {
        ...DEFAULT_STUDIO_CONFIG,
        gravityG: 0,
        coulombK: 600,
        globalBz: 0.92,
        boundaryMode: 'bounce',
      };
      const particles: StudioParticle[] = [
        createParticle('p-1', 'proton', 450, 125, 160, 0),
        createParticle('p-2', 'proton', 450, 145, 152, 8),
        createParticle('a-1', 'alpha', 450, 385, -135, 0),
        createParticle('e-1', 'electron', 330, 260, 0, -110),
      ];
      const zones: StudioFieldZone[] = [
        { id: 'rf-1', kind: 'rfGap', label: 'RF Cavity (+Kick)', x: 640, y: 260, radius: 58, strength: 1.8, angleRad: Math.PI / 2, color: '#FFE600' },
        { id: 'b-1', kind: 'dipoleB', label: '8.33 T Sector Trim', x: 260, y: 260, radius: 66, strength: 0.65, color: '#00E5FF' },
      ];
      return {
        time: 0,
        stepCount: 0,
        particles,
        bodies: [],
        zones,
        config: cfg,
        totalKineticEnergy: 0,
        meanSpeed: 140,
        activeCount: particles.length,
      };
    },
  },
  {
    id: 'blackhole-slingshot',
    title: 'Schwarzschild Gravity Assist',
    badge: 'Relativity',
    description: 'Slingshot probes past a central black hole & orbiting companion world without hitting the horizon.',
    build: () => {
      const cfg: StudioWorldConfig = {
        ...DEFAULT_STUDIO_CONFIG,
        gravityG: 4600,
        coulombK: 0,
        globalBz: 0,
        boundaryMode: 'wrap',
      };
      const bh = createGravityBody('bh-core', 'blackHole', 450, 260, 56, true);
      const planet = createGravityBody('moon-1', 'planet', 650, 260, 10, false, 0, -35.8);
      const particles: StudioParticle[] = [
        createParticle('pr-1', 'probe', 210, 165, 195, 72),
        createParticle('pr-2', 'probe', 210, 355, 205, -62),
        createParticle('ph-1', 'photon', 120, 195, 360, 0),
      ];
      return {
        time: 0,
        stepCount: 0,
        particles,
        bodies: [bh, planet],
        zones: [],
        config: cfg,
        totalKineticEnergy: 0,
        meanSpeed: 240,
        activeCount: particles.length,
      };
    },
  },
  {
    id: 'penning-trap',
    title: 'ALPHA-g Antimatter Penning Trap',
    badge: 'Antimatter',
    description: 'Confine positrons & protons using twin positive electrodes and axial magnetic field B_z.',
    build: () => {
      const cfg: StudioWorldConfig = {
        ...DEFAULT_STUDIO_CONFIG,
        gravityG: 0,
        coulombK: 5200,
        globalBz: 1.45,
        boundaryMode: 'bounce',
      };
      const zones: StudioFieldZone[] = [
        { id: 'el-1', kind: 'electrode', label: '+Endcap Wall', x: 245, y: 260, radius: 28, strength: 1.8, color: '#00E5FF' },
        { id: 'el-2', kind: 'electrode', label: '+Endcap Wall', x: 655, y: 260, radius: 28, strength: 1.8, color: '#00E5FF' },
        { id: 'el-3', kind: 'electrode', label: '-Well Center', x: 450, y: 260, radius: 32, strength: -1.6, color: '#FF0055' },
      ];
      const particles: StudioParticle[] = [
        createParticle('pos-1', 'positron', 385, 210, 75, 40),
        createParticle('pos-2', 'positron', 515, 305, -80, -35),
        createParticle('p-trap', 'proton', 450, 175, 110, 10),
      ];
      return {
        time: 0,
        stepCount: 0,
        particles,
        bodies: [],
        zones,
        config: cfg,
        totalKineticEnergy: 0,
        meanSpeed: 95,
        activeCount: particles.length,
      };
    },
  },
  {
    id: 'magnetosphere',
    title: 'Planetary Magnetosphere Shield',
    badge: 'Space Weather',
    description: 'Solar wind protons & electrons deflecting around a magnetized planet dipole shield.',
    build: () => {
      const cfg: StudioWorldConfig = {
        ...DEFAULT_STUDIO_CONFIG,
        gravityG: 2200,
        coulombK: 1200,
        globalBz: 0.05,
        boundaryMode: 'wrap',
      };
      const earth = createGravityBody('earth-mag', 'planet', 560, 260, 22, true);
      const zones: StudioFieldZone[] = [
        { id: 'mag-shield', kind: 'dipoleB', label: 'Magnetosphere (B)', x: 560, y: 260, radius: 135, strength: 2.2, color: '#00FF66' },
      ];
      const particles: StudioParticle[] = [
        createParticle('sw-1', 'proton', 90, 180, 220, 10),
        createParticle('sw-2', 'proton', 120, 240, 230, 0),
        createParticle('sw-3', 'proton', 90, 300, 220, -8),
        createParticle('sw-4', 'electron', 140, 270, 250, 0),
        createParticle('sw-5', 'alpha', 70, 215, 185, 4),
      ];
      return {
        time: 0,
        stepCount: 0,
        particles,
        bodies: [earth],
        zones,
        config: cfg,
        totalKineticEnergy: 0,
        meanSpeed: 220,
        activeCount: particles.length,
      };
    },
  },
  {
    id: 'collider-ip',
    title: 'Counter-Rotating e⁻ / e⁺ Collider',
    badge: 'QED Beams',
    description: 'Electrons and positrons steerable by central solenoid field toward head-on annihilation focus.',
    build: () => {
      const cfg: StudioWorldConfig = {
        ...DEFAULT_STUDIO_CONFIG,
        gravityG: 0,
        coulombK: 3400,
        globalBz: 0.55,
        boundaryMode: 'bounce',
      };
      const zones: StudioFieldZone[] = [
        { id: 'sol-ip', kind: 'dipoleB', label: 'CMS Solenoid 3.8T', x: 450, y: 260, radius: 145, strength: 0.75, color: '#FF0055' },
        { id: 'ip-focus', kind: 'electrode', label: 'IP Pinch Trim', x: 450, y: 260, radius: 22, strength: -0.6, color: '#FFE600' },
      ];
      const particles: StudioParticle[] = [
        createParticle('em-1', 'electron', 170, 250, 175, 25),
        createParticle('ep-1', 'positron', 730, 270, -175, -25),
        createParticle('em-2', 'electron', 210, 300, 165, -22),
        createParticle('ep-2', 'positron', 690, 220, -165, 22),
      ];
      return {
        time: 0,
        stepCount: 0,
        particles,
        bodies: [],
        zones,
        config: cfg,
        totalKineticEnergy: 0,
        meanSpeed: 175,
        activeCount: particles.length,
      };
    },
  },
];

export function getStudioPreset(id: StudioPresetId): StudioWorldState {
  const found = STUDIO_PRESETS.find((p) => p.id === id) || STUDIO_PRESETS[0];
  return found.build();
}

// ============================================================================
// 2. RESEARCH-GRADE PARAMETER SWEEP & REGRESSION ENGINE
// ============================================================================

export type SweepModelId =
  | 'lhc-rigidity'
  | 'higgs-significance'
  | 'schwarzschild-dilation'
  | 'rocket-tsiolkovsky'
  | 'iter-fusion-q'
  | 'arrhenius-kinetics';

export interface SweepPoint {
  x: number;
  y1: number;
  y2: number;
  dy1dx: number;
}

export interface LinearRegressionSummary {
  slope: number;
  intercept: number;
  rSquared: number;
}

export interface SweepThresholdMarker {
  x?: number;
  y?: number;
  label: string;
  color: string;
}

export interface SweepResult {
  modelId: SweepModelId;
  title: string;
  xLabel: string;
  xUnit: string;
  y1Label: string;
  y1Unit: string;
  y2Label: string;
  y2Unit: string;
  paramLabel: string;
  paramUnit: string;
  paramValue: number;
  formulaTex: string;
  points: SweepPoint[];
  regression: LinearRegressionSummary;
  minY1: number;
  maxY1: number;
  thresholds: SweepThresholdMarker[];
}

export interface SweepModelMeta {
  id: SweepModelId;
  title: string;
  shortLabel: string;
  xMin: number;
  xMax: number;
  defaultXMin: number;
  defaultXMax: number;
  paramLabel: string;
  paramUnit: string;
  paramMin: number;
  paramMax: number;
  paramStep: number;
  paramDefault: number;
  href: string;
}

export const SWEEP_MODELS: SweepModelMeta[] = [
  {
    id: 'lhc-rigidity',
    title: 'Collider Magnetic Field vs Beam Energy',
    shortLabel: 'LHC Dipole B(E)',
    xMin: 450,
    xMax: 50000,
    defaultXMin: 450,
    defaultXMax: 25000,
    paramLabel: 'Bending Radius Multiplier',
    paramUnit: '× LHC (2.804 km)',
    paramMin: 0.5,
    paramMax: 3.5,
    paramStep: 0.1,
    paramDefault: 1.0,
    href: '/simulations?module=lhc',
  },
  {
    id: 'higgs-significance',
    title: 'Higgs 5σ Asimov Significance vs Luminosity',
    shortLabel: '5σ Higgs Z(L)',
    xMin: 1,
    xMax: 300,
    defaultXMin: 2,
    defaultXMax: 150,
    paramLabel: 'Selection Cut Efficiency',
    paramUnit: '%',
    paramMin: 40,
    paramMax: 100,
    paramStep: 5,
    paramDefault: 80,
    href: '/simulations?module=discovery',
  },
  {
    id: 'schwarzschild-dilation',
    title: 'Schwarzschild Time Dilation & Escape Velocity',
    shortLabel: 'Black Hole dτ/dt',
    xMin: 1.04,
    xMax: 12.0,
    defaultXMin: 1.05,
    defaultXMax: 10.0,
    paramLabel: 'Spin / Horizon Margin Scale',
    paramUnit: 'r_s',
    paramMin: 0.8,
    paramMax: 1.5,
    paramStep: 0.05,
    paramDefault: 1.0,
    href: '/simulations?module=universe-laws&sub=spaghettification',
  },
  {
    id: 'rocket-tsiolkovsky',
    title: 'Tsiolkovsky Rocket Δv vs Wet/Dry Mass Ratio',
    shortLabel: 'Rocket Δv(m₀/mf)',
    xMin: 1.2,
    xMax: 18.0,
    defaultXMin: 1.5,
    defaultXMax: 14.0,
    paramLabel: 'Engine Specific Impulse (Isp)',
    paramUnit: 's',
    paramMin: 240,
    paramMax: 470,
    paramStep: 5,
    paramDefault: 363,
    href: '/simulations?module=rocket-aero&sub=landing',
  },
  {
    id: 'iter-fusion-q',
    title: 'D–T Tokamak Fusion Gain Q vs Plasma Temp',
    shortLabel: 'ITER Fusion Q(T)',
    xMin: 4,
    xMax: 45,
    defaultXMin: 5,
    defaultXMax: 40,
    paramLabel: 'Magnetic Confinement Scaling',
    paramUnit: '× Nominal',
    paramMin: 0.4,
    paramMax: 1.8,
    paramStep: 0.05,
    paramDefault: 1.0,
    href: '/simulations?module=quantum-nuclear&sub=fission-fusion',
  },
  {
    id: 'arrhenius-kinetics',
    title: 'Arrhenius Rate Constant vs Temperature',
    shortLabel: 'Arrhenius k(T)',
    xMin: 240,
    xMax: 950,
    defaultXMin: 250,
    defaultXMax: 850,
    paramLabel: 'Activation Energy Barrier (Ea)',
    paramUnit: 'kJ/mol',
    paramMin: 20,
    paramMax: 110,
    paramStep: 2,
    paramDefault: 52,
    href: '/simulations?module=chemistry-lab&sub=kinetics-arrhenius',
  },
];

export function computeLinearRegression(
  pts: ReadonlyArray<{ x: number; y: number }>
): LinearRegressionSummary {
  if (pts.length < 2) return { slope: 0, intercept: pts[0]?.y ?? 0, rSquared: 1 };
  let sumX = 0;
  let sumY = 0;
  for (const p of pts) {
    sumX += p.x;
    sumY += p.y;
  }
  const meanX = sumX / pts.length;
  const meanY = sumY / pts.length;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const p of pts) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }
  if (sxx < 1e-12) return { slope: 0, intercept: meanY, rSquared: 1 };
  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const rSquared = syy < 1e-12 ? 1 : Math.min(1, Math.max(0, (sxy * sxy) / (sxx * syy)));
  return { slope, intercept, rSquared };
}

export function executeParameterSweep(
  modelId: SweepModelId,
  xMinInput?: number,
  xMaxInput?: number,
  paramInput?: number,
  samples = 60
): SweepResult {
  const meta = SWEEP_MODELS.find((m) => m.id === modelId) || SWEEP_MODELS[0];
  const n = Math.max(12, Math.min(180, Math.round(samples)));
  const lo = Math.max(meta.xMin, Math.min(meta.xMax - 0.1, xMinInput ?? meta.defaultXMin));
  const hi = Math.max(lo + 0.1, Math.min(meta.xMax, xMaxInput ?? meta.defaultXMax));
  const param = Math.max(meta.paramMin, Math.min(meta.paramMax, paramInput ?? meta.paramDefault));

  const rawPoints: { x: number; y1: number; y2: number }[] = [];
  for (let i = 0; i < n; i++) {
    const x = lo + ((hi - lo) * i) / (n - 1);
    let y1 = 0;
    let y2 = 0;

    if (modelId === 'lhc-rigidity') {
      const kin = calculateFromTotalEnergy(Math.max(PROTON_MASS_GEV, x), PROTON_MASS_GEV);
      const rig = calculateMagneticRigidity(kin.momentumGevC, 1); // T*m
      const bT = calculateRequiredDipoleField(kin.momentumGevC, LHC_BENDING_RADIUS_M * param, 1);
      y1 = bT;
      y2 = rig / 1000; // kT*m
    } else if (modelId === 'higgs-significance') {
      // H->gg benchmark scaling: ~19 sig, ~48 bg at 25 fb^-1 @ 100% eff
      const eff = param / 100;
      const sig = 0.76 * x * eff;
      const bg = 1.92 * x * (0.45 + 0.55 * eff);
      y1 = asimovSignificance(sig, Math.max(0.5, bg));
      y2 = sig;
    } else if (modelId === 'schwarzschild-dilation') {
      const ratio = Math.min(0.99, param / Math.max(1.01, x));
      y1 = Math.sqrt(Math.max(0, 1 - ratio)) * 100; // Clock flow %
      y2 = Math.sqrt(ratio); // v_esc / c
    } else if (modelId === 'rocket-tsiolkovsky') {
      const ve = param * 9.80665;
      y1 = (ve * Math.log(Math.max(1.01, x))) / 1000; // km/s
      y2 = (1 / x) * 100; // dry+payload fraction %
    } else if (modelId === 'iter-fusion-q') {
      // Peaking near ~15-20 keV for D-T reactivity, scaled by confinement factor
      const tNorm = x / 17.5;
      const reactivityShape = Math.exp(-Math.pow(Math.log(Math.max(0.15, tNorm)), 2) / 0.95);
      const radLossPenalty = Math.max(0.25, 1 - Math.max(0, x - 24) * 0.015);
      y1 = Math.max(0.05, 11.4 * param * reactivityShape * radLossPenalty);
      y2 = Math.max(0, 480 * param * reactivityShape);
    } else {
      // Arrhenius k(T) normalized vs T0=298.15K
      const rGas = 8.31446;
      const eaJ = param * 1000;
      const lnRatio = (-eaJ / rGas) * (1 / x - 1 / 298.15);
      y1 = lnRatio / Math.LN10; // log10(k / k298)
      y2 = Math.exp(-eaJ / (rGas * x)) * 1e9; // Boltzmann factor * 10^9
    }

    rawPoints.push({ x, y1, y2 });
  }

  const points: SweepPoint[] = rawPoints.map((pt, idx) => {
    const prev = rawPoints[Math.max(0, idx - 1)];
    const next = rawPoints[Math.min(rawPoints.length - 1, idx + 1)];
    const dx = Math.max(1e-6, next.x - prev.x);
    return {
      x: pt.x,
      y1: pt.y1,
      y2: pt.y2,
      dy1dx: (next.y1 - prev.y1) / dx,
    };
  });

  const regression = computeLinearRegression(points.map((p) => ({ x: p.x, y: p.y1 })));
  const minY1 = Math.min(...points.map((p) => p.y1));
  const maxY1 = Math.max(...points.map((p) => p.y1));

  if (modelId === 'lhc-rigidity') {
    return {
      modelId,
      title: meta.title,
      xLabel: 'Beam Energy',
      xUnit: 'GeV',
      y1Label: 'Dipole Field B',
      y1Unit: 'T',
      y2Label: 'Rigidity Bρ',
      y2Unit: 'kT·m',
      paramLabel: meta.paramLabel,
      paramUnit: meta.paramUnit,
      paramValue: param,
      formulaTex: 'B = \\frac{p}{0.29979\\,q\\,\\rho}, \\qquad B\\rho = \\frac{p}{q}',
      points,
      regression,
      minY1,
      maxY1,
      thresholds: [
        { y: 8.33, label: 'Nb-Ti Nominal (8.33 T)', color: '#FFE600' },
        { y: 16.0, label: 'Nb₃Sn FCC Target (16 T)', color: '#FF0055' },
      ],
    };
  }

  if (modelId === 'higgs-significance') {
    return {
      modelId,
      title: meta.title,
      xLabel: 'Integrated Luminosity',
      xUnit: 'fb⁻¹',
      y1Label: 'Asimov Significance Z₀',
      y1Unit: 'σ',
      y2Label: 'Expected Signal Events',
      y2Unit: 'ev',
      paramLabel: meta.paramLabel,
      paramUnit: meta.paramUnit,
      paramValue: param,
      formulaTex: 'Z_0 = \\sqrt{2\\left((s+b)\\ln\\left(1+\\frac{s}{b}\\right)-s\\right)}',
      points,
      regression,
      minY1,
      maxY1,
      thresholds: [
        { y: 3.0, label: '3σ Evidence', color: '#FFE600' },
        { y: 5.0, label: '5σ Discovery', color: '#00FF66' },
      ],
    };
  }

  if (modelId === 'schwarzschild-dilation') {
    return {
      modelId,
      title: meta.title,
      xLabel: 'Radial Coordinate',
      xUnit: 'r_s',
      y1Label: 'Clock Flow dτ/dt',
      y1Unit: '%',
      y2Label: 'Escape Speed v_esc/c',
      y2Unit: 'c',
      paramLabel: meta.paramLabel,
      paramUnit: meta.paramUnit,
      paramValue: param,
      formulaTex: '\\frac{d\\tau}{dt} = \\sqrt{1 - \\frac{r_s}{r}}, \\qquad \\frac{v_{\\text{esc}}}{c} = \\sqrt{\\frac{r_s}{r}}',
      points,
      regression,
      minY1,
      maxY1,
      thresholds: [
        { x: 1.5, label: 'Photon Sphere (1.5 r_s)', color: '#FF0055' },
        { x: 3.0, label: 'ISCO (3.0 r_s)', color: '#FFE600' },
      ],
    };
  }

  if (modelId === 'rocket-tsiolkovsky') {
    return {
      modelId,
      title: meta.title,
      xLabel: 'Mass Ratio m₀/mf',
      xUnit: '×',
      y1Label: 'Mission Δv',
      y1Unit: 'km/s',
      y2Label: 'Dry Mass Fraction',
      y2Unit: '%',
      paramLabel: meta.paramLabel,
      paramUnit: meta.paramUnit,
      paramValue: param,
      formulaTex: '\\Delta v = I_{\\text{sp}}\\,g_0\\,\\ln\\!\\left(\\frac{m_0}{m_f}\\right)',
      points,
      regression,
      minY1,
      maxY1,
      thresholds: [
        { y: 9.4, label: 'LEO Insertion (9.4 km/s)', color: '#00E5FF' },
        { y: 11.2, label: 'Earth Escape (11.2 km/s)', color: '#00FF66' },
      ],
    };
  }

  if (modelId === 'iter-fusion-q') {
    return {
      modelId,
      title: meta.title,
      xLabel: 'Core Ion Temperature',
      xUnit: 'keV',
      y1Label: 'Fusion Gain Q',
      y1Unit: 'Q',
      y2Label: 'Thermal Power',
      y2Unit: 'MW',
      paramLabel: meta.paramLabel,
      paramUnit: meta.paramUnit,
      paramValue: param,
      formulaTex: 'Q = \\frac{P_{\\text{fus}}}{P_{\\text{aux}}}, \\qquad n T \\tau_E \\ge 3 \\times 10^{21}\\,\\text{keV\\,s/m}^3',
      points,
      regression,
      minY1,
      maxY1,
      thresholds: [
        { y: 1.0, label: 'Q=1 Scientific Breakeven', color: '#FFE600' },
        { y: 10.0, label: 'ITER Target Q=10', color: '#00FF66' },
      ],
    };
  }

  return {
    modelId,
    title: meta.title,
    xLabel: 'Temperature T',
    xUnit: 'K',
    y1Label: 'log₁₀(k / k₂₉₈)',
    y1Unit: 'dec',
    y2Label: 'Boltzmann Tail',
    y2Unit: '×10⁻⁹',
    paramLabel: meta.paramLabel,
    paramUnit: meta.paramUnit,
    paramValue: param,
    formulaTex: 'k(T) = A\\,\\exp\\!\\left(-\\frac{E_a}{R T}\\right)',
    points,
    regression,
    minY1,
    maxY1,
    thresholds: [{ x: 298.15, label: '298.15 K Standard', color: '#00E5FF' }],
  };
}

// ============================================================================
// 3. LOGARITHMIC SCALE OF THE UNIVERSE CATALOG (10^-35 m -> 10^27 m)
// ============================================================================

export interface UniverseScaleLandmark {
  id: string;
  log10Meters: number;
  sizeText: string;
  title: string;
  category: 'Quantum' | 'Particle' | 'Matter' | 'Earth & CERN' | 'Cosmic';
  accent: string;
  summary: string;
  eli5: string;
  href: string;
  linkLabel: string;
}

export const UNIVERSE_SCALE_LANDMARKS: UniverseScaleLandmark[] = [
  {
    id: 'planck',
    log10Meters: -35,
    sizeText: '1.62 × 10⁻³⁵ m',
    title: 'Planck Length',
    category: 'Quantum',
    accent: '#C084FC',
    summary: 'Scale where quantum fluctuations and spacetime curvature become equally fierce.',
    eli5: 'The tiniest possible pixel of spacetime—smaller than an atom by as much as an atom is smaller than Earth!',
    href: '/frontiers?problem=quantum-gravity',
    linkLabel: 'Quantum Gravity Lab',
  },
  {
    id: 'ewsb',
    log10Meters: -18,
    sizeText: '~10⁻¹⁸ m',
    title: 'LHC Quark / Electroweak Probe',
    category: 'Particle',
    accent: '#FF0055',
    summary: 'Spatial resolution achieved by 13.6 TeV proton-proton collisions at ATLAS and CMS.',
    eli5: 'High-energy LHC collisions act like an ultra-sharp microscope resolving down to a thousandth of a proton.',
    href: '/simulations?module=higgs-ewsb',
    linkLabel: 'Higgs Symmetry Lab',
  },
  {
    id: 'proton',
    log10Meters: -15,
    sizeText: '0.84 × 10⁻¹⁵ m',
    title: 'Proton Charge Radius',
    category: 'Particle',
    accent: '#00E5FF',
    summary: 'Confined trio of up/down valence quarks bound by gluons and virtual sea pairs.',
    eli5: 'Inside every hydrogen nucleus lives a bubbling bag of three quarks dancing at the speed of light.',
    href: '/accelerators',
    linkLabel: 'Proton PDF Explorer',
  },
  {
    id: 'hydrogen',
    log10Meters: -10,
    sizeText: '1.06 × 10⁻¹⁰ m (1 Å)',
    title: 'Hydrogen Atom Diameter',
    category: 'Matter',
    accent: '#00FF66',
    summary: 'Bohr orbital cloud and atomic crystal lattice spacing studied in Chemistry & ISOLDE.',
    eli5: 'If the proton nucleus were a marble in the center of a football stadium, the electron would orbit in the outer nosebleed seats!',
    href: '/simulations?module=chemistry-lab',
    linkLabel: 'Chemistry & Orbitals',
  },
  {
    id: 'cms',
    log10Meters: 1.3,
    sizeText: '21 m',
    title: 'CMS 14,000-Ton Detector',
    category: 'Earth & CERN',
    accent: '#FFE600',
    summary: '15 m diameter, 21 m long superconducting solenoid camera 100 m underground at Cessy.',
    eli5: 'A 5-story cylindrical digital camera weighing twice as much as the Eiffel Tower!',
    href: '/detectors',
    linkLabel: '3D Detector Twin',
  },
  {
    id: 'lhc-ring',
    log10Meters: 4.43,
    sizeText: '26.66 km',
    title: 'LHC Tunnel Circumference',
    category: 'Earth & CERN',
    accent: '#00E5FF',
    summary: 'World’s largest particle collider spanning the Swiss–French Geneva basin.',
    eli5: 'An underground circular highway big enough to loop around Geneva Airport with protons doing 11,245 laps every second!',
    href: '/simulations?module=lhc',
    linkLabel: 'LHC Dynamics Lab',
  },
  {
    id: 'earth',
    log10Meters: 7.1,
    sizeText: '12,742 km',
    title: 'Planet Earth',
    category: 'Cosmic',
    accent: '#38BDF8',
    summary: 'Home orbit shielded by geomagnetic Van Allen dipole fields & tracked by DSCOVR.',
    eli5: 'Our home planet—carrying oceans, rockets in LEO, and a giant magnetic shield deflecting solar storms.',
    href: '/nasa',
    linkLabel: 'NASA Exploration Centre',
  },
  {
    id: 'solar-system',
    log10Meters: 13.0,
    sizeText: '9.0 × 10¹² m (~60 AU)',
    title: 'Outer Kuiper Solar System',
    category: 'Cosmic',
    accent: '#FBBF24',
    summary: 'Heliocentric orbital mechanics spanning Mercury (0.39 AU) out to Neptune (30 AU) & JWST.',
    eli5: 'Our Sun’s neighborhood where Voyager & New Horizons fly for decades.',
    href: '/simulations?module=solar-system',
    linkLabel: 'Solar System Orrery',
  },
  {
    id: 'milky-way',
    log10Meters: 21.0,
    sizeText: '1.0 × 10²¹ m (~105k ly)',
    title: 'Milky Way Galaxy Disk',
    category: 'Cosmic',
    accent: '#C084FC',
    summary: '100–400 billion stars anchored by central supermassive black hole Sagittarius A*.',
    eli5: 'A spiral city of hundreds of billions of suns anchored by a supermassive black hole at the core.',
    href: '/simulations?module=universe-laws',
    linkLabel: 'Black Holes & Warp',
  },
  {
    id: 'observable',
    log10Meters: 26.9,
    sizeText: '8.8 × 10²⁶ m (93 Gly)',
    title: 'Observable Universe',
    category: 'Cosmic',
    accent: '#00FF66',
    summary: 'Cosmic horizon shaped by ΛCDM expansion from Big Bang nucleosynthesis at t = 10⁻¹² s.',
    eli5: 'All light that could reach us since the Big Bang 13.8 billion years ago—connecting tiny quarks to the largest galaxies!',
    href: '/simulations?module=cosmic',
    linkLabel: 'Big Bang Timeline',
  },
];

export function findClosestScaleLandmark(log10Meters: number): UniverseScaleLandmark {
  let best = UNIVERSE_SCALE_LANDMARKS[0];
  let bestDist = Infinity;
  for (const lm of UNIVERSE_SCALE_LANDMARKS) {
    const d = Math.abs(lm.log10Meters - log10Meters);
    if (d < bestDist) {
      bestDist = d;
      best = lm;
    }
  }
  return best;
}
