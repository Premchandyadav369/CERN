'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useGlobalStore } from '@/lib/store';
import {
  createPlasmaWaveShaderMaterial,
  observeOffscreenVisibility,
} from '@/lib/cernVisuals';
import { Rotate3D } from 'lucide-react';

export type MegaViewMode =
  | 'oneill'
  | 'stanford-torus'
  | 'kalpana'
  | 'bishop-ring'
  | 'dyson'
  | 'elevator'
  | 'mass-driver'
  | 'interstellar'
  | 'antimatter-lab'
  | 'matrioshka'
  | 'kugelblitz';

interface FutureHabitat3DCanvasProps {
  mode: MegaViewMode;
  rpm: number;
  lengthRatio: number;
  structurallySafe: boolean;
  passivelySpinStable?: boolean;
  openAirRetained: boolean;
  dysonCoveragePct: number;
  dysonOrbitAu: number;
  elevatorFeasible: boolean;
  accelG?: number;
  cruiseBetaC?: number;
  antimatterPulseSeq?: number;
  antimatterYieldKt?: number;
  matrioshkaShells?: number;
  kugelblitzTempLog10?: number;
}

export const FutureHabitat3DCanvas: React.FC<FutureHabitat3DCanvasProps> = ({
  mode,
  rpm,
  lengthRatio,
  structurallySafe,
  passivelySpinStable = true,
  openAirRetained,
  dysonCoveragePct,
  dysonOrbitAu,
  elevatorFeasible,
  accelG = 3,
  cruiseBetaC = 0.1,
  antimatterPulseSeq = 0,
  antimatterYieldKt = 43,
  matrioshkaShells = 4,
  kugelblitzTempLog10 = 11,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [webglFailed, setWebglFailed] = useState(false);

  const pulseRef = useRef<{ seq: number; age: number }>({ seq: antimatterPulseSeq, age: 99 });
  if (antimatterPulseSeq !== pulseRef.current.seq) {
    pulseRef.current = { seq: antimatterPulseSeq, age: 0 };
  }

  const stateRef = useRef({
    mode,
    rpm,
    lengthRatio,
    structurallySafe,
    passivelySpinStable,
    openAirRetained,
    dysonCoveragePct,
    dysonOrbitAu,
    elevatorFeasible,
    accelG,
    cruiseBetaC,
    antimatterYieldKt,
    matrioshkaShells,
    kugelblitzTempLog10,
    reduceMotion,
  });
  stateRef.current = {
    mode,
    rpm,
    lengthRatio,
    structurallySafe,
    passivelySpinStable,
    openAirRetained,
    dysonCoveragePct,
    dysonOrbitAu,
    elevatorFeasible,
    accelG,
    cruiseBetaC,
    antimatterYieldKt,
    matrioshkaShells,
    kugelblitzTempLog10,
    reduceMotion,
  };

  const camRef = useRef({
    az: 0.62,
    el: 0.34,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 360;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.setClearColor(0x02050c, 1);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x02050c, 0.018);
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 160);

    // 3-point space lighting: cool Earthshine hemi, crisp warm sunlight key, cyan rim
    scene.add(new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 0.95));
    const sunKey = new THREE.DirectionalLight(0xfff4d6, 2.35);
    sunKey.position.set(10, 8, 9);
    scene.add(sunKey);
    const rimLight = new THREE.DirectionalLight(0x00e5ff, 1.0);
    rimLight.position.set(-9, -4, -7);
    scene.add(rimLight);
    const accentPt = new THREE.PointLight(0xff0055, 1.2, 24);
    accentPt.position.set(0, 3, 5);
    scene.add(accentPt);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    // Layered twinkling starfield
    const starCount = 820;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 24 + Math.random() * 48;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      starPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      starPos[i * 3 + 2] = r * Math.cos(ph);
      const tint = Math.random();
      starCol[i * 3] = tint > 0.7 ? 0.85 : 1.0;
      starCol[i * 3 + 1] = tint < 0.2 ? 0.9 : 0.97;
      starCol[i * 3 + 2] = 1.0;
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = track(
      new THREE.PointsMaterial({ vertexColors: true, size: 0.14, transparent: true, opacity: 0.9 })
    );
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Rich procedural hull texture (rivers, forests, city lights, sunlit atmospheric windows)
    const hullCanvas = document.createElement('canvas');
    hullCanvas.width = 512;
    hullCanvas.height = 128;
    const hctx = hullCanvas.getContext('2d');
    if (hctx) {
      hctx.fillStyle = '#1e293b';
      hctx.fillRect(0, 0, 512, 128);
      for (let s = 0; s < 3; s++) {
        const x0 = Math.floor((s * 512) / 3);
        const segW = Math.floor(512 / 6);
        // Land strip
        hctx.fillStyle = '#334155';
        hctx.fillRect(x0, 0, segW, 128);
        hctx.fillStyle = '#0f766e';
        hctx.fillRect(x0 + 6, 8, segW - 12, 112);
        hctx.fillStyle = '#10b981';
        hctx.fillRect(x0 + 12, 16, segW - 24, 96);
        // Blue winding river ribbon
        hctx.strokeStyle = '#38bdf8';
        hctx.lineWidth = 4;
        hctx.beginPath();
        hctx.moveTo(x0 + segW * 0.5, 0);
        hctx.bezierCurveTo(x0 + segW * 0.3, 42, x0 + segW * 0.72, 84, x0 + segW * 0.5, 128);
        hctx.stroke();
        // Sparkling city lights
        hctx.fillStyle = '#fef08a';
        for (let c = 0; c < 18; c++) {
          const lx = x0 + 14 + ((c * 29 + s * 17) % (segW - 28));
          const ly = 14 + ((c * 43 + s * 31) % 100);
          hctx.fillRect(lx, ly, 2, 2);
        }
        // Luminous sunlit window strip
        const wg = hctx.createLinearGradient(x0 + segW, 0, x0 + segW * 2, 0);
        wg.addColorStop(0, '#0284c7');
        wg.addColorStop(0.5, '#e0f2fe');
        wg.addColorStop(1, '#0284c7');
        hctx.fillStyle = wg;
        hctx.fillRect(x0 + segW, 2, segW - 2, 124);
      }
      // Structural stiffening ribs
      hctx.fillStyle = '#94a3b8';
      for (let y = 0; y < 128; y += 32) hctx.fillRect(0, y, 512, 3);
    }
    const hullTex = track(new THREE.CanvasTexture(hullCanvas));
    hullTex.wrapS = THREE.RepeatWrapping;
    hullTex.wrapT = THREE.RepeatWrapping;

    const hullMat = track(
      new THREE.MeshStandardMaterial({
        map: hullTex,
        emissiveMap: hullTex,
        emissive: 0x1e3a5f,
        emissiveIntensity: 0.42,
        metalness: 0.48,
        roughness: 0.32,
        side: THREE.DoubleSide,
      })
    );
    const frameMetalMat = track(
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.82, roughness: 0.24 })
    );
    const mirrorMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.22,
        metalness: 0.94,
        roughness: 0.1,
        side: THREE.DoubleSide,
      })
    );
    const plasmaShader = track(createPlasmaWaveShaderMaterial(0xf59e0b, 0xfff3b0));
    const antimatterShader = track(createPlasmaWaveShaderMaterial(0xff0055, 0x00e5ff));

    // Procedural Earth Texture (continents + oceans)
    const earthCanvas = document.createElement('canvas');
    earthCanvas.width = 256;
    earthCanvas.height = 128;
    const ectx = earthCanvas.getContext('2d');
    if (ectx) {
      ectx.fillStyle = '#0369a1';
      ectx.fillRect(0, 0, 256, 128);
      ectx.fillStyle = '#15803d';
      [
        [45, 36, 36, 22], [115, 30, 44, 24], [140, 68, 28, 30], [200, 48, 30, 18], [72, 78, 20, 28],
      ].forEach(([cx, cy, rx, ry]) => {
        ectx.beginPath();
        ectx.ellipse(cx, cy, rx, ry, 0.2, 0, Math.PI * 2);
        ectx.fill();
      });
      ectx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let k = 0; k < 22; k++) {
        ectx.fillRect((k * 47) % 256, (k * 23) % 116, 26, 4);
      }
    }
    const earthTex = track(new THREE.CanvasTexture(earthCanvas));

    // ------------------------------------------------------------------
    // 1. O'NEILL CYLINDER (Twin Counter-Rotating + Mirror Light Cones)
    // ------------------------------------------------------------------
    const oneillGroup = new THREE.Group();
    const cylA = new THREE.Group();
    const cylB = new THREE.Group();
    const cylGeo = track(new THREE.CylinderGeometry(0.88, 0.88, 3.8, 36, 1, true));
    const capGeo = track(new THREE.CylinderGeometry(0.88, 0.88, 0.12, 32));
    const mirrorGeo = track(new THREE.PlaneGeometry(0.95, 2.85));
    const lightBeamGeo = track(new THREE.ConeGeometry(0.75, 2.4, 20, 1, true));
    const lightBeamMat = track(
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.08, side: THREE.DoubleSide })
    );

    [cylA, cylB].forEach((cg, idx) => {
      const shell = new THREE.Mesh(cylGeo, hullMat);
      shell.rotation.z = Math.PI / 2;
      cg.add(shell);
      [-1.9, 1.9].forEach((x) => {
        const cap = new THREE.Mesh(capGeo, frameMetalMat);
        cap.rotation.z = Math.PI / 2;
        cap.position.x = x;
        cg.add(cap);
      });
      // Sunlit reflection beam glowing inside endcap
      const beam = new THREE.Mesh(lightBeamGeo, lightBeamMat);
      beam.rotation.z = -Math.PI / 2;
      beam.position.x = 3.0;
      cg.add(beam);
      // 3 hinged solar mirror petals
      for (let m = 0; m < 3; m++) {
        const ang = (m * Math.PI * 2) / 3 + 0.35;
        const piv = new THREE.Group();
        piv.position.set(1.9, Math.cos(ang) * 0.88, Math.sin(ang) * 0.88);
        piv.rotation.x = ang;
        const panel = new THREE.Mesh(mirrorGeo, mirrorMat);
        panel.rotation.z = Math.PI / 2;
        panel.position.set(1.22, 0.48, 0);
        panel.rotation.y = 0.48;
        piv.add(panel);
        cg.add(piv);
      }
      cg.position.z = idx === 0 ? -1.35 : 1.35;
      oneillGroup.add(cg);
    });
    const trussBarGeo = track(new THREE.CylinderGeometry(0.075, 0.075, 2.8, 12));
    [-1.9, 1.9].forEach((x) => {
      const tr = new THREE.Mesh(trussBarGeo, frameMetalMat);
      tr.rotation.x = Math.PI / 2;
      tr.position.x = x;
      oneillGroup.add(tr);
    });
    oneillGroup.position.x = -0.65;
    scene.add(oneillGroup);

    // ------------------------------------------------------------------
    // 2. STANFORD TORUS (Wheel + Spoke Transit Pods + Sun Dome Beam)
    // ------------------------------------------------------------------
    const torusGroup = new THREE.Group();
    const torusSpin = new THREE.Group();
    const torusGeo = track(new THREE.TorusGeometry(2.6, 0.48, 22, 64));
    const torusMesh = new THREE.Mesh(torusGeo, hullMat);
    torusMesh.rotation.x = Math.PI / 2;
    torusSpin.add(torusMesh);
    const spokeGeo = track(new THREE.CylinderGeometry(0.065, 0.065, 5.2, 10));
    const podGeo = track(new THREE.SphereGeometry(0.11, 10, 10));
    const podMat = track(new THREE.MeshBasicMaterial({ color: 0xffe600 }));
    const torusPods: Array<{ mesh: THREE.Mesh; ang: number; phase: number }> = [];
    for (let s = 0; s < 3; s++) {
      const ang = (s * Math.PI) / 3;
      const spoke = new THREE.Mesh(spokeGeo, frameMetalMat);
      spoke.rotation.z = Math.PI / 2;
      spoke.rotation.y = ang;
      torusSpin.add(spoke);
      const pod = new THREE.Mesh(podGeo, podMat);
      torusSpin.add(pod);
      torusPods.push({ mesh: pod, ang, phase: s * 0.33 });
    }
    const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.42, 1.4, 24)), frameMetalMat);
    torusSpin.add(hub);
    torusGroup.add(torusSpin);
    const dish = new THREE.Mesh(track(new THREE.CylinderGeometry(1.5, 0.45, 0.7, 24, 1, true)), mirrorMat);
    dish.position.y = 1.65;
    torusGroup.add(dish);
    const domeBeam = new THREE.Mesh(track(new THREE.ConeGeometry(2.6, 1.6, 32, 1, true)), lightBeamMat);
    domeBeam.position.y = 0.8;
    torusGroup.add(domeBeam);
    scene.add(torusGroup);

    // ------------------------------------------------------------------
    // 3. KALPANA ONE (Real Nutation Wobble When I_z / I_x < 1!)
    // ------------------------------------------------------------------
    const kalpanaGroup = new THREE.Group();
    const kalpInner = new THREE.Group();
    kalpInner.add(new THREE.Mesh(track(new THREE.CylinderGeometry(1.85, 1.85, 2.3, 40, 1, true)), hullMat));
    const kalpRimGeo = track(new THREE.TorusGeometry(1.85, 0.09, 12, 48));
    [-1.15, 1.15].forEach((y) => {
      const rim = new THREE.Mesh(kalpRimGeo, frameMetalMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = y;
      kalpInner.add(rim);
    });
    const kalpAtmMat = track(
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
    );
    kalpInner.add(new THREE.Mesh(track(new THREE.CylinderGeometry(1.68, 1.68, 2.1, 32)), kalpAtmMat));
    kalpanaGroup.add(kalpInner);
    scene.add(kalpanaGroup);

    // ------------------------------------------------------------------
    // 4. BISHOP RING (Open-Air Atmosphere Band + City-Light Ring)
    // ------------------------------------------------------------------
    const bishopGroup = new THREE.Group();
    bishopGroup.add(new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 3.2, 1.5, 64, 1, true)), hullMat));
    const wallGeo = track(new THREE.RingGeometry(2.65, 3.22, 64));
    [-0.75, 0.75].forEach((y) => {
      const wall = new THREE.Mesh(wallGeo, frameMetalMat);
      wall.rotation.x = Math.PI / 2;
      wall.position.y = y;
      bishopGroup.add(wall);
    });
    const bAtmMat = track(
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
    );
    bishopGroup.add(new THREE.Mesh(track(new THREE.CylinderGeometry(2.95, 2.95, 1.38, 48, 1, true)), bAtmMat));
    const cityPts = new Float32Array(96 * 3);
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      cityPts[i * 3] = Math.cos(a) * 3.12;
      cityPts[i * 3 + 1] = ((i % 7) - 3) * 0.16;
      cityPts[i * 3 + 2] = Math.sin(a) * 3.12;
    }
    const cityGeo = track(new THREE.BufferGeometry());
    cityGeo.setAttribute('position', new THREE.BufferAttribute(cityPts, 3));
    bishopGroup.add(new THREE.Points(cityGeo, track(new THREE.PointsMaterial({ color: 0xfef08a, size: 0.1 }))));
    scene.add(bishopGroup);

    // ------------------------------------------------------------------
    // 5. DYSON SWARM (GLSL Plasma Sun + Orbiting Collector Statites)
    // ------------------------------------------------------------------
    const dysonGroup = new THREE.Group();
    dysonGroup.add(new THREE.Mesh(track(new THREE.SphereGeometry(1.18, 36, 36)), plasmaShader));
    dysonGroup.add(
      new THREE.Mesh(
        track(new THREE.SphereGeometry(1.52, 24, 24)),
        track(new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.18 }))
      )
    );
    const maxCollectors = 200;
    const colGeo = track(new THREE.PlaneGeometry(0.24, 0.16));
    const colMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x00e5ff,
        emissive: 0x0284c7,
        emissiveIntensity: 0.55,
        metalness: 0.9,
        roughness: 0.15,
        side: THREE.DoubleSide,
      })
    );
    const collectors: Array<{ mesh: THREE.Mesh; radius: number; inc: number; phase: number; speed: number }> = [];
    for (let i = 0; i < maxCollectors; i++) {
      const m = new THREE.Mesh(colGeo, colMat);
      dysonGroup.add(m);
      collectors.push({
        mesh: m,
        radius: 2.1 + (i % 5) * 0.28,
        inc: ((i * 1.19) % Math.PI) - Math.PI / 2,
        phase: (i / maxCollectors) * Math.PI * 2 * 5,
        speed: 0.28 + (i % 4) * 0.08,
      });
    }
    scene.add(dysonGroup);

    // ------------------------------------------------------------------
    // 6. SPACE ELEVATOR (Textured Earth + Laser Beam + Climber)
    // ------------------------------------------------------------------
    const elevGroup = new THREE.Group();
    const earthMesh = new THREE.Mesh(
      track(new THREE.SphereGeometry(1.5, 40, 40)),
      track(new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.55, metalness: 0.1 }))
    );
    elevGroup.add(earthMesh);
    elevGroup.add(
      new THREE.Mesh(
        track(new THREE.SphereGeometry(1.62, 24, 24)),
        track(new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.18 }))
      )
    );
    const tetherMat = track(
      new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 0.5 })
    );
    const tether = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.024, 3.85, 12)), tetherMat);
    tether.position.y = 3.4;
    elevGroup.add(tether);
    const laserMat = track(new THREE.MeshBasicMaterial({ color: 0xffe600, transparent: true, opacity: 0.45 }));
    const laserBeam = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.04, 1.8, 8)), laserMat);
    elevGroup.add(laserBeam);
    const cw = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.32, 0)), frameMetalMat);
    cw.position.y = 5.38;
    elevGroup.add(cw);
    const climber = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.2, 0.28, 0.2)),
      track(new THREE.MeshStandardMaterial({ color: 0xffe600, emissive: 0xf59e0b, emissiveIntensity: 0.75 }))
    );
    elevGroup.add(climber);
    scene.add(elevGroup);

    // ------------------------------------------------------------------
    // 7. EM MASS DRIVER (3D Sequential Coil Wave + Blazing Sled)
    // ------------------------------------------------------------------
    const mdGroup = new THREE.Group();
    const mdCoils: THREE.Mesh[] = [];
    const mdCoilGeo = track(new THREE.TorusGeometry(0.95, 0.08, 12, 32));
    for (let i = 0; i < 14; i++) {
      const cMat = track(
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.3 })
      );
      const coil = new THREE.Mesh(mdCoilGeo, cMat);
      coil.rotation.y = Math.PI / 2;
      coil.position.x = -5.2 + i * 0.8;
      mdGroup.add(coil);
      mdCoils.push(coil);
    }
    const mdSled = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.28, 0.9, 12)),
      track(new THREE.MeshStandardMaterial({ color: 0xffe600, emissive: 0x00e5ff, emissiveIntensity: 0.85 }))
    );
    mdSled.rotation.z = -Math.PI / 2;
    mdGroup.add(mdSled);
    const railGeo = track(new THREE.CylinderGeometry(0.05, 0.05, 11.2, 8));
    [-0.55, 0.55].forEach((z) => {
      const rail = new THREE.Mesh(railGeo, frameMetalMat);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, -0.45, z);
      mdGroup.add(rail);
    });
    scene.add(mdGroup);

    // ------------------------------------------------------------------
    // 8. INTERSTELLAR RELATIVISTIC SHIP (Exhaust Cone + Warp Streaks)
    // ------------------------------------------------------------------
    const shipGroup = new THREE.Group();
    const hullCone = new THREE.Mesh(track(new THREE.ConeGeometry(0.38, 1.8, 16)), frameMetalMat);
    hullCone.rotation.z = -Math.PI / 2;
    hullCone.position.x = 1.1;
    shipGroup.add(hullCone);
    const shipBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.34, 0.5, 2.2, 16)), frameMetalMat);
    shipBody.rotation.z = Math.PI / 2;
    shipBody.position.x = -0.8;
    shipGroup.add(shipBody);
    const shieldDisk = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.15, 1.15, 0.08, 32)),
      track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35 }))
    );
    shieldDisk.rotation.z = Math.PI / 2;
    shieldDisk.position.x = 1.5;
    shipGroup.add(shieldDisk);
    const plumeMat = track(
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
    );
    const plume = new THREE.Mesh(track(new THREE.ConeGeometry(0.85, 3.8, 24, 1, true)), plumeMat);
    plume.rotation.z = Math.PI / 2;
    plume.position.x = -3.7;
    shipGroup.add(plume);
    const streakCount = 48;
    const streakMeshes: THREE.Mesh[] = [];
    const streakGeo = track(new THREE.BoxGeometry(1.6, 0.03, 0.03));
    const streakMat = track(new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.7 }));
    for (let i = 0; i < streakCount; i++) {
      const m = new THREE.Mesh(streakGeo, streakMat);
      m.position.set((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
      shipGroup.add(m);
      streakMeshes.push(m);
    }
    scene.add(shipGroup);

    // ------------------------------------------------------------------
    // 9. ANTIMATTER CONTAINMENT BOTTLE + EXPANDING BLAST SHOCKWAVE
    // ------------------------------------------------------------------
    const amGroup = new THREE.Group();
    const amCoilGeo = track(new THREE.TorusGeometry(1.55, 0.1, 14, 48));
    [-1.4, -0.5, 0.5, 1.4].forEach((y) => {
      const ring = new THREE.Mesh(amCoilGeo, frameMetalMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      amGroup.add(ring);
    });
    const amBottle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.2, 1.2, 3.4, 32, 1, true)),
      track(new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.14, side: THREE.DoubleSide }))
    );
    amGroup.add(amBottle);
    const amCore = new THREE.Mesh(track(new THREE.SphereGeometry(0.55, 32, 32)), antimatterShader);
    amGroup.add(amCore);
    const blastMat = track(
      new THREE.MeshBasicMaterial({ color: 0xff0055, transparent: true, opacity: 0, wireframe: false, side: THREE.DoubleSide })
    );
    const blastWave = new THREE.Mesh(track(new THREE.SphereGeometry(1.0, 28, 28)), blastMat);
    amGroup.add(blastWave);
    const flashRingMat = track(
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0, side: THREE.DoubleSide })
    );
    const flashRing = new THREE.Mesh(track(new THREE.RingGeometry(0.85, 1.05, 48)), flashRingMat);
    flashRing.rotation.x = Math.PI / 2;
    amGroup.add(flashRing);
    scene.add(amGroup);

    // ------------------------------------------------------------------
    // 10. MATRIOSHKA BRAIN (6 Nested Counter-Rotating Compute Shells)
    // ------------------------------------------------------------------
    const matGroup = new THREE.Group();
    matGroup.add(new THREE.Mesh(track(new THREE.SphereGeometry(0.75, 24, 24)), plasmaShader));
    const matColors = [0x38bdf8, 0xfef08a, 0xfbbf24, 0xf97316, 0xef4444, 0xa855f7];
    const matShellMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(
        track(new THREE.IcosahedronGeometry(1.25 + i * 0.48, 1)),
        track(
          new THREE.MeshBasicMaterial({
            color: matColors[i],
            wireframe: true,
            transparent: true,
            opacity: 0.35 + (5 - i) * 0.08,
          })
        )
      );
      matGroup.add(m);
      matShellMeshes.push(m);
    }
    scene.add(matGroup);

    // ------------------------------------------------------------------
    // 11. KUGELBLITZ MICRO BLACK HOLE CORE (Hawking Radiation Glow)
    // ------------------------------------------------------------------
    const kbGroup = new THREE.Group();
    kbGroup.add(
      new THREE.Mesh(
        track(new THREE.SphereGeometry(0.92, 36, 36)),
        track(new THREE.MeshBasicMaterial({ color: 0x000000 }))
      )
    );
    const kbHaloMat = track(
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    const kbHalo = new THREE.Mesh(track(new THREE.TorusGeometry(1.28, 0.14, 18, 64)), kbHaloMat);
    kbGroup.add(kbHalo);
    const kbDiskMat = track(
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.48, side: THREE.DoubleSide })
    );
    const kbDisk = new THREE.Mesh(track(new THREE.RingGeometry(1.05, 2.55, 64)), kbDiskMat);
    kbDisk.rotation.x = Math.PI / 2 - 0.28;
    kbGroup.add(kbDisk);
    const kbOuter = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.15, 0.05, 10, 64)),
      track(new THREE.MeshBasicMaterial({ color: 0xff0055, transparent: true, opacity: 0.65 }))
    );
    kbOuter.rotation.x = Math.PI / 3;
    kbGroup.add(kbOuter);
    scene.add(kbGroup);

    let isVisible = true;
    const stopVis = observeOffscreenVisibility(container, (v) => {
      isVisible = v;
    });

    let animId = 0;
    let clock = 0;

    const animate = () => {
      if (isVisible) {
        const s = stateRef.current;
        if (!s.reduceMotion) {
          clock += 0.016;
          if (!camRef.current.dragging) camRef.current.az += 0.0028;
          pulseRef.current.age += 0.016;
        }

        plasmaShader.uniforms.uTime.value = clock * 2.1;
        antimatterShader.uniforms.uTime.value = clock * 3.0;

        oneillGroup.visible = s.mode === 'oneill';
        torusGroup.visible = s.mode === 'stanford-torus';
        kalpanaGroup.visible = s.mode === 'kalpana';
        bishopGroup.visible = s.mode === 'bishop-ring';
        dysonGroup.visible = s.mode === 'dyson';
        elevGroup.visible = s.mode === 'elevator';
        mdGroup.visible = s.mode === 'mass-driver';
        shipGroup.visible = s.mode === 'interstellar';
        amGroup.visible = s.mode === 'antimatter-lab';
        matGroup.visible = s.mode === 'matrioshka';
        kbGroup.visible = s.mode === 'kugelblitz';

        const spinRate = Math.max(0.08, Math.min(2.6, s.rpm * 0.45));
        frameMetalMat.color.setHex(s.structurallySafe ? 0x94a3b8 : 0xef4444);

        if (s.mode === 'oneill') {
          cylA.rotation.x = clock * spinRate;
          cylB.rotation.x = -clock * spinRate;
          const lenScale = Math.max(0.55, Math.min(1.4, s.lengthRatio / 8));
          cylA.scale.set(lenScale, 1, 1);
          cylB.scale.set(lenScale, 1, 1);
        } else if (s.mode === 'stanford-torus') {
          torusSpin.rotation.y = clock * spinRate;
          torusPods.forEach((p) => {
            const rr = 0.55 + Math.sin(clock * 1.4 + p.phase * Math.PI * 2) * 1.85;
            p.mesh.position.set(Math.cos(-p.ang) * rr, 0, Math.sin(-p.ang) * rr);
          });
        } else if (s.mode === 'kalpana') {
          kalpInner.rotation.y = clock * spinRate;
          const hScale = Math.max(0.45, Math.min(1.9, s.lengthRatio / 1.3));
          kalpanaGroup.scale.set(1, hScale, 1);
          // Real rigid-body nutation wobble when passively unstable!
          kalpanaGroup.rotation.z = s.passivelySpinStable ? 0 : Math.sin(clock * 2.6) * 0.28;
          kalpAtmMat.color.setHex(s.structurallySafe ? 0x38bdf8 : 0xef4444);
        } else if (s.mode === 'bishop-ring') {
          bishopGroup.rotation.y = clock * Math.max(0.08, spinRate * 0.85);
          bAtmMat.color.setHex(s.openAirRetained ? 0x00e5ff : 0xf97316);
          bAtmMat.opacity = s.openAirRetained ? 0.26 : 0.08;
        } else if (s.mode === 'dyson') {
          const activeCount = Math.max(8, Math.min(maxCollectors, Math.round((s.dysonCoveragePct / 100) * maxCollectors)));
          const rScale = Math.max(0.75, Math.min(1.45, 0.72 + s.dysonOrbitAu * 0.35));
          collectors.forEach((c, idx) => {
            c.mesh.visible = idx < activeCount;
            if (idx < activeCount) {
              const a = c.phase + clock * c.speed;
              const rr = c.radius * rScale;
              c.mesh.position.set(
                Math.cos(a) * rr,
                Math.sin(a) * Math.sin(c.inc) * rr,
                Math.sin(a) * Math.cos(c.inc) * rr
              );
              c.mesh.lookAt(0, 0, 0);
            }
          });
        } else if (s.mode === 'elevator') {
          earthMesh.rotation.y = clock * 0.14;
          tetherMat.color.setHex(s.elevatorFeasible ? 0x00e5ff : 0xef4444);
          tetherMat.emissive.setHex(s.elevatorFeasible ? 0x00e5ff : 0xef4444);
          const climbProg = (clock * 0.16) % 1;
          const cy = 1.65 + climbProg * 3.45;
          climber.position.y = cy;
          climber.rotation.y = clock * 1.4;
          laserBeam.scale.set(1, Math.max(0.05, (cy - 1.5) / 1.8), 1);
          laserBeam.position.y = 1.5 + (cy - 1.5) * 0.5;
        } else if (s.mode === 'mass-driver') {
          const p = (clock * Math.max(0.3, Math.min(1.8, (s.accelG || 3) * 0.14))) % 1;
          const sx = -5.2 + p * p * 10.4;
          mdSled.position.x = sx;
          mdCoils.forEach((c) => {
            const mat = c.material as THREE.MeshStandardMaterial;
            const hot = Math.abs(c.position.x - sx) < 1.1;
            mat.emissive.setHex(hot ? 0xffe600 : 0x0284c7);
            mat.emissiveIntensity = hot ? 1.8 : 0.25;
          });
        } else if (s.mode === 'interstellar') {
          const spd = 0.25 + (s.cruiseBetaC || 0.1) * 1.8;
          plume.scale.set(0.8 + Math.sin(clock * 14) * 0.12, 0.7 + (s.cruiseBetaC || 0.1), 0.8 + Math.sin(clock * 14) * 0.12);
          streakMeshes.forEach((st) => {
            st.position.x -= spd * 0.45;
            if (st.position.x < -9) st.position.x = 9;
          });
        } else if (s.mode === 'antimatter-lab') {
          amCore.scale.setScalar(1 + Math.sin(clock * 5) * 0.08);
          amCore.rotation.y = clock * 1.5;
          const age = pulseRef.current.age;
          if (age < 1.8) {
            const u = age / 1.8;
            const blastScale = 0.6 + u * (3.2 + Math.min(2.2, Math.log10(Math.max(1, s.antimatterYieldKt)) * 0.45));
            blastWave.scale.setScalar(blastScale);
            blastMat.opacity = Math.max(0, (1 - u) * 0.55);
            flashRing.scale.setScalar(blastScale * 1.15);
            flashRingMat.opacity = Math.max(0, (1 - u) * 0.85);
          } else {
            blastMat.opacity = 0;
            flashRingMat.opacity = 0;
          }
        } else if (s.mode === 'matrioshka') {
          matShellMeshes.forEach((m, idx) => {
            m.visible = idx < (s.matrioshkaShells || 4);
            m.rotation.y = clock * (idx % 2 === 0 ? 0.22 : -0.18) * (1 - idx * 0.08);
            m.rotation.x = clock * 0.08 * (idx + 1) * 0.4;
          });
        } else if (s.mode === 'kugelblitz') {
          const hotNorm = Math.max(0, Math.min(1, ((s.kugelblitzTempLog10 || 11) - 8) / 7));
          kbHaloMat.color.setHSL(0.55 - hotNorm * 0.42, 0.95, 0.65);
          kbDisk.rotation.z = clock * (1.2 + hotNorm * 2.5);
          kbOuter.rotation.z = -clock * (0.9 + hotNorm * 1.8);
          kbHalo.scale.setScalar(1 + Math.sin(clock * (4 + hotNorm * 8)) * 0.06);
        }

        const baseDist =
          s.mode === 'elevator' ? 11.4 : s.mode === 'oneill' ? 10.8 : s.mode === 'mass-driver' ? 11.6 : s.mode === 'matrioshka' ? 10.2 : 8.8;
        const { az, el } = camRef.current;
        const lookY = s.mode === 'elevator' ? 2.1 : 0;
        camera.position.set(
          baseDist * Math.cos(el) * Math.sin(az),
          lookY + baseDist * Math.sin(el),
          baseDist * Math.cos(el) * Math.cos(az)
        );
        camera.lookAt(0, lookY, 0);
        renderer.render(scene, camera);
      }
      if (!stateRef.current.reduceMotion) animId = requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      stopVis();
      window.removeEventListener('resize', handleResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [reduceMotion]);

  if (webglFailed) {
    return (
      <div className="w-full h-[360px] flex items-center justify-center bg-[#02050c] border-2 border-zinc-800 text-xs font-mono text-zinc-400">
        WebGL context unavailable — use the HiDPI 2D physics canvas below for live telemetry.
      </div>
    );
  }

  return (
    <div className="relative w-full h-[360px] bg-[#02050c] border-2 border-black overflow-hidden">
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          camRef.current.dragging = true;
          camRef.current.lastX = e.clientX;
          camRef.current.lastY = e.clientY;
        }}
        onPointerMove={(e) => {
          if (!camRef.current.dragging) return;
          const dx = e.clientX - camRef.current.lastX;
          const dy = e.clientY - camRef.current.lastY;
          camRef.current.az -= dx * 0.009;
          camRef.current.el = Math.max(-1.1, Math.min(1.15, camRef.current.el + dy * 0.009));
          camRef.current.lastX = e.clientX;
          camRef.current.lastY = e.clientY;
        }}
        onPointerUp={() => {
          camRef.current.dragging = false;
        }}
        onPointerLeave={() => {
          camRef.current.dragging = false;
        }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />
      <div className="pointer-events-none absolute top-2.5 left-2.5 px-2 py-1 bg-black/75 border border-cern-cyan/50 text-[10px] font-mono font-bold text-cern-cyan flex items-center gap-1.5">
        <Rotate3D className="w-3.5 h-3.5" />
        <span>DRAG TO ORBIT · 3D WEBGL (ACES FILMIC + GLSL)</span>
      </div>
      {!structurallySafe && (mode === 'oneill' || mode === 'stanford-torus' || mode === 'kalpana' || mode === 'bishop-ring') && (
        <div className="pointer-events-none absolute top-2.5 right-2.5 px-2 py-1 bg-red-600/90 border border-black text-[10px] font-mono font-black text-white">
          HOOP STRESS EXCEEDED!
        </div>
      )}
    </div>
  );
};
