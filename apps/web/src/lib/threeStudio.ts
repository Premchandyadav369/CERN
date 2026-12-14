import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * Shared Three.js Studio Infrastructure synthesized from `open-3d-skills` (threejs-scene,
 * exploded-view, render-reel, cursor-rig) & `threejs-webgl` best practices:
 * - RoomEnvironment PMREM Image-Based Lighting (metallic reflections without external HDR files)
 * - ACESFilmicToneMapping + capped DPR (<= 2) + sRGB output color space
 * - Selective HDR UnrealBloomPass + OutputPass composer
 * - ExplodeAssemblyRig (staged explode, shell x-ray ghosting, local section cutaway, raycast picker)
 * - Full GPU resource disposal helper
 */

export interface StudioRendererHandle {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  pmrem: THREE.PMREMGenerator;
  envRT: THREE.WebGLRenderTarget;
  dispose: () => void;
}

export function createStudioWebGLContext(
  container: HTMLElement,
  options?: {
    clearColor?: number;
    exposure?: number;
    fogDensity?: number;
    envIntensity?: number;
    localClipping?: boolean;
  }
): StudioRendererHandle | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const w = Math.max(240, container.clientWidth || 640);
  const h = Math.max(180, container.clientHeight || 360);
  const clearColor = options?.clearColor ?? 0x03060d;

  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2));
  renderer.setClearColor(clearColor, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = options?.exposure ?? 1.08;
  renderer.localClippingEnabled = Boolean(options?.localClipping);

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  if (options?.fogDensity && options.fogDensity > 0) {
    scene.fog = new THREE.FogExp2(clearColor, options.fogDensity);
  }

  // Procedural Studio IBL (RoomEnvironment -> PMREMGenerator) so metals reflect crisp studio highlights
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  roomEnv.dispose();

  scene.environment = envRT.texture;
  scene.environmentIntensity = options?.envIntensity ?? 0.65;

  const dispose = () => {
    disposeSceneResources(scene);
    envRT.dispose();
    pmrem.dispose();
    renderer.dispose();
  };

  return { renderer, scene, pmrem, envRT, dispose };
}

export interface StudioBloomHandle {
  composer: EffectComposer;
  bloomPass: UnrealBloomPass;
  resize: (width: number, height: number) => void;
  render: () => void;
  dispose: () => void;
}

/**
 * Sets up a clean HalfFloat HDR RenderPass -> UnrealBloomPass -> OutputPass pipeline.
 * Keeps metallic highlights natural while giving Cherenkov tracks, RF plasma, & black-hole jets optical bloom.
 */
export function createStudioBloomComposer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number,
  options?: {
    strength?: number;
    radius?: number;
    threshold?: number;
  }
): StudioBloomHandle {
  const safeW = Math.max(64, width);
  const safeH = Math.max(64, height);
  const rt = new THREE.WebGLRenderTarget(safeW, safeH, {
    type: THREE.HalfFloatType,
    samples: 4,
  });
  const composer = new EffectComposer(renderer, rt);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(safeW, safeH),
    options?.strength ?? 0.36,
    options?.radius ?? 0.55,
    options?.threshold ?? 0.72
  );
  const outputPass = new OutputPass();

  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  const resize = (nw: number, nh: number) => {
    const sw = Math.max(64, nw);
    const sh = Math.max(64, nh);
    composer.setSize(sw, sh);
    bloomPass.setSize(sw, sh);
  };

  const render = () => {
    composer.render();
  };

  const dispose = () => {
    bloomPass.dispose();
    composer.dispose();
    rt.dispose();
  };

  return { composer, bloomPass, resize, render, dispose };
}

/**
 * Recursively disposes geometries, materials, textures, and InstancedMeshes across a Three.js graph.
 */
export function disposeSceneResources(root: THREE.Object3D) {
  root.traverse((obj) => {
    const anyObj = obj as unknown as {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
      dispose?: () => void;
    };
    if (anyObj.geometry) {
      anyObj.geometry.dispose();
    }
    if (anyObj.material) {
      const mats = Array.isArray(anyObj.material) ? anyObj.material : [anyObj.material];
      mats.forEach((m) => {
        // Dispose any texture maps attached to material
        const rec = m as unknown as Record<string, unknown>;
        for (const k of Object.keys(rec)) {
          const val = rec[k];
          if (val && typeof val === 'object' && 'isTexture' in val) {
            (val as THREE.Texture).dispose();
          }
        }
        m.dispose();
      });
    }
  });
}

export interface ExplodablePartMeta {
  title: string;
  spec: string;
  stage?: number;
  shell?: boolean;
  explode?: [number, number, number];
}

interface ExplodeItem {
  group: THREE.Object3D;
  home: THREE.Vector3;
  offset: THREE.Vector3;
  stage: number;
  meta: ExplodablePartMeta;
}

interface XrayMatState {
  mat: THREE.Material & {
    opacity: number;
    transparent: boolean;
    depthWrite: boolean;
  };
  origOpacity: number;
  origTransparent: boolean;
  origDepthWrite: boolean;
}

const smoothHermite = (t: number) => t * t * (3 - 2 * t);

/**
 * TypeScript port of open-3d-skills `Exploder` + `Xray` + `Section` + `Picker`:
 * Coordinates staged part separation, outer casing X-Ray transparency, clipping-plane
 * section cutaways, and pointer raycasting for hover inspection.
 */
export class ExplodeAssemblyRig {
  private items: ExplodeItem[] = [];
  private stages: number[] = [];
  private xrayMats: XrayMatState[] = [];
  private sectionPlane: THREE.Plane;
  private currentExplode = 0;

  constructor(private root: THREE.Group, sectionNormal: [number, number, number] = [0, 0, -1]) {
    this.sectionPlane = new THREE.Plane(new THREE.Vector3(...sectionNormal), 1e6);
    this.rebuildIndex();
  }

  rebuildIndex() {
    this.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(this.root);
    const center = box.getCenter(new THREE.Vector3());
    const sizeLen = Math.max(1, box.getSize(new THREE.Vector3()).length());
    const stageSet = new Set<number>();

    this.items = [];
    this.xrayMats = [];

    for (const child of this.root.children) {
      const ud = child.userData as Partial<ExplodablePartMeta>;
      const home = child.position.clone();
      let offset: THREE.Vector3;

      if (ud.explode) {
        offset = new THREE.Vector3(...ud.explode);
      } else {
        const cBox = new THREE.Box3().setFromObject(child);
        const dir = cBox.getCenter(new THREE.Vector3()).sub(center);
        offset =
          dir.lengthSq() < 1e-6
            ? new THREE.Vector3(0, sizeLen * 0.25, 0)
            : dir.multiplyScalar(1.1);
      }

      const stage = ud.stage ?? 0;
      stageSet.add(stage);

      this.items.push({
        group: child,
        home,
        offset,
        stage,
        meta: {
          title: ud.title ?? child.name ?? 'Subsystem',
          spec: ud.spec ?? 'CERN Hardware Component',
          stage,
          shell: Boolean(ud.shell),
          explode: ud.explode,
        },
      });

      if (ud.shell) {
        child.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh || !mesh.material) return;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            m.clippingPlanes = [this.sectionPlane];
            m.clipShadows = true;
            m.side = THREE.DoubleSide;
            if (!this.xrayMats.some((e) => e.mat === m)) {
              this.xrayMats.push({
                mat: m as XrayMatState['mat'],
                origOpacity: m.opacity,
                origTransparent: m.transparent,
                origDepthWrite: m.depthWrite,
              });
            }
          }
        });
      }
    }

    this.stages = Array.from(stageSet).sort((a, b) => a - b);
  }

  /** Staged separation: outer stages slide clear before inner stages move. */
  setExplode(progress: number) {
    this.currentExplode = THREE.MathUtils.clamp(progress, 0, 1);
    const n = this.stages.length;
    const windowW = n > 1 ? 2 / (n + 1) : 1;

    for (const it of this.items) {
      const idx = this.stages.indexOf(it.stage);
      const start = n > 1 ? (idx * windowW) / 2 : 0;
      const k = smoothHermite(THREE.MathUtils.clamp((this.currentExplode - start) / windowW, 0, 1));
      it.group.position.copy(it.home).addScaledVector(it.offset, k);
    }
  }

  getExplode() {
    return this.currentExplode;
  }

  setXray(enabled: boolean, ghostOpacity = 0.14) {
    for (const entry of this.xrayMats) {
      entry.mat.transparent = enabled || entry.origTransparent;
      entry.mat.opacity = enabled ? Math.min(ghostOpacity, entry.origOpacity) : entry.origOpacity;
      entry.mat.depthWrite = enabled ? false : entry.origDepthWrite;
      entry.mat.needsUpdate = true;
    }
  }

  /** Slice shells cleanly open via local clipping plane (null turns slice off). */
  setSectionOffset(offset: number | null) {
    this.sectionPlane.constant = offset === null || !Number.isFinite(offset) ? 1e6 : offset;
  }

  /** Raycasts pointer coordinates against assembly parts and highlights hovered part gently. */
  pickAt(
    clientX: number,
    clientY: number,
    canvas: HTMLCanvasElement,
    camera: THREE.Camera
  ): ExplodablePartMeta | null {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, camera);

    const roots = this.items.map((i) => i.group);
    const hits = ray.intersectObjects(roots, true).filter((h) => {
      if (!h.object.visible) return false;
      const mat = (h.object as THREE.Mesh).material as THREE.Material | undefined;
      return !(mat && mat.opacity < 0.25);
    });
    if (hits.length === 0) return null;

    let hitRoot = hits[0].object;
    while (hitRoot.parent && hitRoot.parent !== this.root) {
      hitRoot = hitRoot.parent;
    }
    const found = this.items.find((i) => i.group === hitRoot);
    return found?.meta ?? null;
  }
}

/**
 * Generates deterministic seeded procedural CanvasTextures (technical blueprint grid / metallic sheen)
 * so 3D components gain crisp surface scale & tactile detail with zero external asset downloads.
 */
export function createBlueprintFloorTexture(accentHex = '#00E5FF'): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#040812';
  ctx.fillRect(0, 0, size, size);

  // Subtle radial glow center
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 229, 255, 0.09)');
  grad.addColorStop(1, 'rgba(3, 6, 13, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= size; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
