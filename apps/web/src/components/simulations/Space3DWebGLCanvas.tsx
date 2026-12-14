'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useGlobalStore } from '@/lib/store';
import {
  createStudioBloomComposer,
  createStudioWebGLContext,
  ExplodeAssemblyRig,
} from '@/lib/threeStudio';
import { observeOffscreenVisibility } from '@/lib/cernVisuals';
import { Eye, Layers, Rotate3D, Scissors } from 'lucide-react';

export type Space3DSceneKind =
  | 'black-hole'
  | 'kerr-bh'
  | 'wormhole'
  | 'lensing'
  | 'lagrange-orbits'
  | 'supernova'
  | 'spaghettification'
  | 'exoplanets'
  | 'alcubierre'
  | 'space-weather'
  | 'kessler'
  | 'gw-merger'
  | 'pulsar-stars'
  | 'cosmos-hawking'
  | 'rocket'
  | 'reentry';

interface Space3DWebGLCanvasProps {
  kind: Space3DSceneKind;
  intensity?: number; // 0..1 scaled parameter (spin, warp, kessler R0, storm strength, throttle)
  accentColor?: number;
  label?: string;
}

export const Space3DWebGLCanvas: React.FC<Space3DWebGLCanvasProps> = ({
  kind,
  intensity = 0.75,
  label,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [webglFailed, setWebglFailed] = useState(false);
  const [explodePct, setExplodePct] = useState(0);
  const [xrayMode, setXrayMode] = useState(false);
  const [sectionCut, setSectionCut] = useState(false);

  const rigRef = useRef<ExplodeAssemblyRig | null>(null);
  const explodeRef = useRef(0);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;
  const reduceRef = useRef(reduceMotion);
  reduceRef.current = reduceMotion;

  const camRef = useRef({
    azimuth: 0.62,
    elevation: 0.36,
    distance: 9.8,
    isDragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    explodeRef.current = explodePct / 100;
    rigRef.current?.setExplode(explodePct / 100);
  }, [explodePct]);

  useEffect(() => {
    rigRef.current?.setXray(xrayMode, 0.16);
  }, [xrayMode]);

  useEffect(() => {
    rigRef.current?.setSectionOffset(sectionCut ? 0.0 : null);
  }, [sectionCut]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let isVisible = true;
    const stopVis = observeOffscreenVisibility(container, (v) => {
      isVisible = v;
    });

    const studio = createStudioWebGLContext(container, {
      clearColor: 0x03060d,
      exposure: 1.08,
      fogDensity: 0.018,
      envIntensity: 0.72,
      localClipping: true,
    });
    if (!studio) {
      setWebglFailed(true);
      stopVis();
      return;
    }

    const { renderer, scene, dispose: disposeStudio } = studio;
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 360;
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);

    const bloom = createStudioBloomComposer(renderer, scene, camera, w, h, {
      strength: 0.45,
      radius: 0.56,
      threshold: 0.65,
    });

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.48));
    const key = new THREE.DirectionalLight(0x38bdf8, 1.8);
    key.position.set(8, 12, 8);
    scene.add(key);
    const rim = new THREE.PointLight(0xa855f7, 1.8, 24);
    rim.position.set(-7, -4, -6);
    scene.add(rim);

    // Subtle deep-space background starfield (Instanced / Points)
    const starCount = 260;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 18 + (i % 7) * 2.5;
      const th = (i * 2.39996) % (Math.PI * 2);
      const ph = Math.acos(1 - 2 * ((i + 0.5) / starCount));
      starPositions[i * 3] = r * Math.sin(ph) * Math.cos(th);
      starPositions[i * 3 + 1] = r * Math.cos(ph);
      starPositions[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.12, transparent: true, opacity: 0.7 });
    scene.add(new THREE.Points(starGeo, starMat));

    const clock = new THREE.Clock();
    let updater: ((t: number, dt: number) => void) | null = null;
    rigRef.current = null;

    if (kind === 'black-hole' || kind === 'kerr-bh' || kind === 'spaghettification' || kind === 'lensing') {
      // Event Horizon Core + Photon Sphere + Relativistic Ergosphere + Instanced Doppler Disk + Polar Jets
      const bhCore = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 40, 32),
        new THREE.MeshBasicMaterial({ color: 0x000000 })
      );
      scene.add(bhCore);

      const photonRim = new THREE.Mesh(
        new THREE.TorusGeometry(1.48, 0.045, 16, 72),
        new THREE.MeshBasicMaterial({ color: 0x00e5ff })
      );
      scene.add(photonRim);

      if (kind === 'kerr-bh') {
        const ergo = new THREE.Mesh(
          new THREE.SphereGeometry(1.85, 28, 20),
          new THREE.MeshBasicMaterial({
            color: 0xa855f7,
            wireframe: true,
            transparent: true,
            opacity: 0.25,
          })
        );
        ergo.scale.set(1.15, 0.72, 1.15);
        scene.add(ergo);
      }

      // 420 Instanced Accretion Plasma Clumps swirling around horizon
      const count = 420;
      const orbGeo = new THREE.SphereGeometry(0.065, 8, 8);
      const orbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const diskInst = new THREE.InstancedMesh(orbGeo, orbMat, count);
      const dummy = new THREE.Object3D();
      const radii = new Float32Array(count);
      const angles = new Float32Array(count);
      const speeds = new Float32Array(count);
      const tmpCol = new THREE.Color();

      for (let i = 0; i < count; i++) {
        radii[i] = 1.65 + (i / count) * 3.1;
        angles[i] = (i * 2.39996) % (Math.PI * 2);
        speeds[i] = 2.4 / Math.pow(radii[i], 1.35);
      }
      scene.add(diskInst);

      // Polar Relativistic Jets
      const jetMat = new THREE.MeshBasicMaterial({
        color: kind === 'kerr-bh' ? 0x38bdf8 : 0xa855f7,
        transparent: true,
        opacity: 0.48,
      });
      const jetGeo = new THREE.ConeGeometry(0.32, 3.8, 20, 1, true);
      const jetTop = new THREE.Mesh(jetGeo, jetMat);
      jetTop.position.y = 2.4;
      jetTop.rotation.x = Math.PI;
      const jetBot = new THREE.Mesh(jetGeo, jetMat);
      jetBot.position.y = -2.4;
      scene.add(jetTop, jetBot);

      updater = (t) => {
        photonRim.lookAt(camera.position);
        const spinMult = 0.6 + intensityRef.current * 1.4;
        for (let i = 0; i < count; i++) {
          const a = angles[i] + t * speeds[i] * spinMult;
          const r = radii[i];
          const x = Math.cos(a) * r;
          const z = Math.sin(a) * r;
          const y = Math.sin(a * 3 + i) * 0.08;
          dummy.position.set(x, y, z);
          const s = kind === 'spaghettification' && r < 2.2 ? 1.8 : 0.75 + 0.45 * (1 - (r - 1.65) / 3.1);
          dummy.scale.setScalar(s);
          dummy.updateMatrix();
          diskInst.setMatrixAt(i, dummy.matrix);
          // Relativistic Doppler blueshift/redshift tint across X
          const approaching = x > 0 ? 1 : 0;
          tmpCol.setHSL(approaching ? 0.53 : 0.07, 0.95, 0.62);
          diskInst.setColorAt(i, tmpCol);
        }
        diskInst.instanceMatrix.needsUpdate = true;
        if (diskInst.instanceColor) diskInst.instanceColor.needsUpdate = true;
        jetTop.scale.setScalar(0.75 + Math.sin(t * 4) * 0.12);
        jetBot.scale.setScalar(0.75 + Math.sin(t * 4) * 0.12);
      };
    } else if (kind === 'wormhole') {
      // Morris-Thorne Hyperbolic Embedding Funnel + Central Glowing Portal Sphere + Transit Pulses
      const lathePts: THREE.Vector2[] = [];
      for (let i = -24; i <= 24; i++) {
        const l = (i / 24) * 3.4;
        const r = Math.sqrt(0.95 + l * l * 0.85);
        lathePts.push(new THREE.Vector2(r, l));
      }
      const funnelGeo = new THREE.LatheGeometry(lathePts, 44);
      const funnelMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0369a1,
        emissiveIntensity: 0.4,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      });
      const funnel = new THREE.Mesh(funnelGeo, funnelMat);
      funnel.rotation.z = Math.PI / 2;
      scene.add(funnel);

      const portalCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.9, 32, 24),
        new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 })
      );
      scene.add(portalCore);

      const travelers: THREE.Mesh[] = [];
      const trGeo = new THREE.SphereGeometry(0.11, 12, 12);
      for (let i = 0; i < 6; i++) {
        const m = new THREE.Mesh(trGeo, new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x00ff66 : 0xa855f7 }));
        scene.add(m);
        travelers.push(m);
      }

      updater = (t) => {
        funnel.rotation.x = t * 0.25;
        portalCore.scale.setScalar(0.9 + Math.sin(t * 3) * 0.08);
        travelers.forEach((tr, idx) => {
          const u = ((t * 0.45 + idx * 0.16) % 1) * 2 - 1;
          const x = u * 3.4;
          const rad = Math.sqrt(0.95 + x * x * 0.85) * 0.55;
          tr.position.set(x, Math.sin(idx * 2 + t * 4) * rad * 0.35, Math.cos(idx * 2 + t * 4) * rad * 0.35);
        });
      };
    } else if (kind === 'space-weather') {
      // 3D Earth + Dipolar Magnetosphere Cages + Aurora Rings + Instanced CME Wind
      const earth = new THREE.Mesh(
        new THREE.SphereGeometry(1.1, 32, 24),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.25 })
      );
      scene.add(earth);

      for (const sgn of [-1, 1]) {
        const aur = new THREE.Mesh(
          new THREE.TorusGeometry(0.68, 0.055, 12, 42),
          new THREE.MeshBasicMaterial({ color: 0x00ff66 })
        );
        aur.position.y = sgn * 0.92;
        aur.rotation.x = Math.PI / 2;
        scene.add(aur);
      }

      for (let m = 0; m < 6; m++) {
        const ang = (m / 6) * Math.PI * 2;
        const loop = new THREE.Mesh(
          new THREE.TorusGeometry(1.9, 0.02, 8, 48),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38 })
        );
        loop.rotation.y = ang;
        loop.position.set(Math.cos(ang) * 0.7, 0, Math.sin(ang) * 0.7);
        scene.add(loop);
      }

      const windCount = 160;
      const windGeo = new THREE.SphereGeometry(0.05, 6, 6);
      const windInst = new THREE.InstancedMesh(windGeo, new THREE.MeshBasicMaterial({ color: 0xfbbf24 }), windCount);
      const dummy = new THREE.Object3D();
      scene.add(windInst);

      updater = (t) => {
        earth.rotation.y = t * 0.4;
        const speed = 1.6 + intensityRef.current * 2.5;
        for (let i = 0; i < windCount; i++) {
          const frac = ((t * speed * 0.28 + i * 0.037) % 1);
          const x = -7 + frac * 14;
          const y = ((i * 19) % 13 - 6) * 0.42;
          const z = ((i * 23) % 11 - 5) * 0.45;
          // Deflect around magnetosphere dipole bubble
          const dCenter = Math.hypot(x - 0.3, y, z);
          const deflect = dCenter < 2.2 ? (2.2 - dCenter) * 1.15 : 0;
          dummy.position.set(x, y + (y >= 0 ? deflect : -deflect), z);
          dummy.updateMatrix();
          windInst.setMatrixAt(i, dummy.matrix);
        }
        windInst.instanceMatrix.needsUpdate = true;
      };
    } else if (kind === 'rocket' || kind === 'reentry') {
      // 3D Explodable 2-Stage Orbital Rocket Assembly OR Blazing Re-entry Capsule!
      const assembly = new THREE.Group();
      scene.add(assembly);

      if (kind === 'reentry') {
        const capGroup = new THREE.Group();
        capGroup.userData = { title: 'Orion / Dragon Crew Module', spec: 'Blunt PICA-X TPS Capsule', stage: 1, explode: [0, 1.2, 0] };
        const capsule = new THREE.Mesh(
          new THREE.ConeGeometry(1.1, 1.45, 32),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.25 })
        );
        capGroup.add(capsule);
        assembly.add(capGroup);

        const shieldGroup = new THREE.Group();
        shieldGroup.userData = { title: 'Ablative Heat Shield Tile Cap', spec: 'Phenolic Impregnated Carbon Ablator', stage: 0, shell: true, explode: [0, -1.3, 0] };
        const shield = new THREE.Mesh(
          new THREE.CylinderGeometry(1.12, 0.95, 0.22, 32),
          new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xea580c, emissiveIntensity: 0.95, metalness: 0.4, roughness: 0.45 })
        );
        shield.position.y = -0.82;
        shieldGroup.add(shield);
        assembly.add(shieldGroup);

        const bowGroup = new THREE.Group();
        bowGroup.userData = { title: 'Sutton-Graves Bow-Shock Plasma', spec: '5,000-14,000 K Dissociated Plasma', stage: 2, explode: [0, -2.0, 0] };
        const bow = new THREE.Mesh(
          new THREE.SphereGeometry(1.45, 28, 16, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, wireframe: true, transparent: true, opacity: 0.65 })
        );
        bow.position.y = -0.45;
        bowGroup.add(bow);
        assembly.add(bowGroup);

        const rig = new ExplodeAssemblyRig(assembly, [0, 0, -1]);
        rigRef.current = rig;
        updater = (t) => {
          bow.rotation.y = t * 1.4;
          assembly.rotation.z = -0.22 + Math.sin(t * 2) * 0.03;
        };
      } else {
        // 3D Multi-Stage Orbital Rocket (Booster Core + Upper Stage + Payload + Fairings)
        const boosterGroup = new THREE.Group();
        boosterGroup.userData = { title: 'Stage-1 Booster Core', spec: 'RP-1 / Methalox Propellant Stack + Octoweb Bells', stage: 0, explode: [0, -1.75, 0] };
        const booster = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.45, 2.8, 28),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.55, roughness: 0.3 })
        );
        booster.position.y = -0.7;
        const nozzle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.36, 0.42, 24, 1, true),
          new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.9, roughness: 0.2, side: THREE.DoubleSide })
        );
        nozzle.position.y = -2.3;
        const plume = new THREE.Mesh(
          new THREE.ConeGeometry(0.32, 1.5, 20),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
        );
        plume.position.y = -3.15;
        boosterGroup.add(booster, nozzle, plume);
        assembly.add(boosterGroup);

        const upperGroup = new THREE.Group();
        upperGroup.userData = { title: 'Stage-2 Upper Vacuum Stage', spec: 'MVac / CE-20 Cryogenic Upper Stage', stage: 1, explode: [0, 0.35, 0] };
        const upper = new THREE.Mesh(
          new THREE.CylinderGeometry(0.44, 0.44, 0.95, 28),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.78, roughness: 0.25 })
        );
        upper.position.y = 1.25;
        upperGroup.add(upper);
        assembly.add(upperGroup);

        const satGroup = new THREE.Group();
        satGroup.userData = { title: 'Deployed Satellite Payload', spec: 'Solar Array Bus · Orbit Insertion Package', stage: 2, explode: [0, 1.9, 0] };
        const satBus = new THREE.Mesh(
          new THREE.BoxGeometry(0.36, 0.55, 0.36),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.92, roughness: 0.18 })
        );
        satBus.position.y = 2.25;
        const wings = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.04, 0.32),
          new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.5, metalness: 0.85 })
        );
        wings.position.y = 2.25;
        satGroup.add(satBus, wings);
        assembly.add(satGroup);

        const fairingGroup = new THREE.Group();
        fairingGroup.userData = { title: 'Composite Nose Fairing Shell', spec: 'Jettisons above Karman Line (~110 km)', stage: 0, shell: true, explode: [1.35, 1.85, 0] };
        const fairing = new THREE.Mesh(
          new THREE.ConeGeometry(0.5, 1.35, 28),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.25, transparent: true, opacity: 0.65 })
        );
        fairing.position.y = 2.4;
        fairingGroup.add(fairing);
        assembly.add(fairingGroup);

        const rig = new ExplodeAssemblyRig(assembly, [0, 0, -1]);
        rigRef.current = rig;
        updater = (t) => {
          plume.scale.set(0.9 + Math.sin(t * 22) * 0.15, 0.85 + intensityRef.current * 0.55 + Math.cos(t * 17) * 0.12, 0.9 + Math.sin(t * 22) * 0.15);
        };
      }
    } else {
      // Exoplanets / Kessler / Lagrange / Supernova / Alcubierre / Pulsar / GW 3D Orbital Arena
      const centerColor = kind === 'exoplanets' ? 0xfbbf24 : kind === 'alcubierre' ? 0xa855f7 : 0x0284c7;
      const coreMesh = new THREE.Mesh(
        new THREE.SphereGeometry(kind === 'alcubierre' ? 0.65 : 1.05, 32, 24),
        new THREE.MeshStandardMaterial({
          color: centerColor,
          emissive: kind === 'exoplanets' ? 0xf59e0b : 0x0369a1,
          emissiveIntensity: kind === 'exoplanets' ? 1.15 : 0.45,
          roughness: 0.3,
          metalness: 0.45,
        })
      );
      scene.add(coreMesh);

      const orbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.8, 0.03, 12, 72),
        new THREE.MeshBasicMaterial({ color: kind === 'kessler' ? 0xef4444 : 0x00ff66, transparent: true, opacity: 0.65 })
      );
      orbitRing.rotation.x = Math.PI / 2;
      scene.add(orbitRing);

      // 180 Instanced Orbital Bodies / Debris / Pulsar Spores
      const orbCount = 180;
      const itemGeo = new THREE.SphereGeometry(kind === 'exoplanets' ? 0.08 : 0.055, 8, 8);
      const itemMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const inst = new THREE.InstancedMesh(itemGeo, itemMat, orbCount);
      const dummy = new THREE.Object3D();
      const col = new THREE.Color();
      scene.add(inst);

      updater = (t) => {
        coreMesh.rotation.y = t * 0.5;
        const fast = 0.6 + intensityRef.current * 1.4;
        for (let i = 0; i < orbCount; i++) {
          const r = 1.9 + ((i * 13) % 24) * 0.09;
          const inc = ((i % 7) - 3) * 0.16;
          const a = (i / orbCount) * Math.PI * 2 + t * fast * (1.8 / r);
          dummy.position.set(Math.cos(a) * r, Math.sin(a) * r * Math.sin(inc), Math.sin(a) * r * Math.cos(inc));
          dummy.scale.setScalar(i === 0 && kind === 'exoplanets' ? 3.2 : 1.0);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
          col.setHex(kind === 'kessler' && i % 2 === 0 ? 0xef4444 : kind === 'alcubierre' ? 0xc084fc : 0x00e5ff);
          inst.setColorAt(i, col);
        }
        inst.instanceMatrix.needsUpdate = true;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      };
    }

    const domEl = renderer.domElement;
    const onDown = (e: PointerEvent) => {
      camRef.current.isDragging = true;
      camRef.current.lastX = e.clientX;
      camRef.current.lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!camRef.current.isDragging) return;
      camRef.current.azimuth -= (e.clientX - camRef.current.lastX) * 0.008;
      camRef.current.elevation = Math.max(-0.9, Math.min(1.4, camRef.current.elevation + (e.clientY - camRef.current.lastY) * 0.008));
      camRef.current.lastX = e.clientX;
      camRef.current.lastY = e.clientY;
    };
    const onUp = () => {
      camRef.current.isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camRef.current.distance = Math.max(4.5, Math.min(16, camRef.current.distance + e.deltaY * 0.006));
    };

    domEl.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 360;
      renderer.setSize(nw, nh);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      bloom.resize(nw, nh);
    });
    ro.observe(container);

    let animId = 0;
    let elapsed = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;
      const dt = Math.min(0.05, clock.getDelta());
      if (!reduceRef.current) {
        elapsed += dt;
        if (!camRef.current.isDragging) {
          camRef.current.azimuth += 0.0032;
        }
      }
      const c = camRef.current;
      const effectiveDist =
        kind === 'rocket'
          ? Math.max(c.distance, 11.4 + explodeRef.current * 3.8)
          : kind === 'reentry'
          ? Math.max(c.distance, 8.6 + explodeRef.current * 2.6)
          : c.distance;
      camera.position.set(
        effectiveDist * Math.cos(c.elevation) * Math.sin(c.azimuth),
        effectiveDist * Math.sin(c.elevation),
        effectiveDist * Math.cos(c.elevation) * Math.cos(c.azimuth)
      );
      camera.lookAt(0, kind === 'rocket' ? 0.35 : 0, 0);

      updater?.(elapsed, dt);
      bloom.render();
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      stopVis();
      ro.disconnect();
      domEl.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      domEl.removeEventListener('wheel', onWheel);
      rigRef.current = null;
      bloom.dispose();
      disposeStudio();
    };
  }, [kind]);

  if (webglFailed) {
    return (
      <div className="w-full h-[340px] flex items-center justify-center bg-[#03060D] border-2 border-black font-mono text-xs text-text-muted p-4">
        WebGL 3D Studio unavailable in headless mode — switch back to 2D Analytical view.
      </div>
    );
  }

  const supportsExplode = kind === 'rocket' || kind === 'reentry';

  return (
    <div className="space-y-2">
      <div className="relative w-full h-[350px] bg-[#03060D] border-2 border-black overflow-hidden select-none">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none" />
        <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 bg-black/85 border border-cern-cyan text-[10px] font-mono font-bold text-cern-cyan pointer-events-none">
          3D WEBGL STUDIO (IBL + UNREAL BLOOM) // {label ?? kind.toUpperCase()}
        </div>
        <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 bg-black/80 border border-black text-[10px] font-mono text-text-muted flex items-center gap-1 pointer-events-none">
          <Rotate3D className="w-3.5 h-3.5 text-cern-cyan" />
          <span>Drag to Orbit 3D · Scroll to Zoom</span>
        </div>
      </div>

      {supportsExplode && (
        <div className="p-2.5 bg-canvas-sub border-2 border-black flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <Layers className="w-3.5 h-3.5 text-cern-cyan shrink-0" />
            <label htmlFor="space-explode" className="text-text-secondary whitespace-nowrap">
              Stage Explode ({explodePct}%)
            </label>
            <input
              id="space-explode"
              type="range"
              min={0}
              max={100}
              value={explodePct}
              onChange={(e) => setExplodePct(Number(e.target.value))}
              className="w-full accent-[#00E5FF] cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setXrayMode((x) => !x)}
              className={`px-2.5 py-1 border border-black cursor-pointer inline-flex items-center gap-1 ${
                xrayMode ? 'bg-cern-cyan text-black font-bold' : 'bg-canvas-surface text-white hover:bg-canvas-raised'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>X-Ray Shell</span>
            </button>
            <button
              type="button"
              onClick={() => setSectionCut((s) => !s)}
              className={`px-2.5 py-1 border border-black cursor-pointer inline-flex items-center gap-1 ${
                sectionCut ? 'bg-amber-300 text-black font-bold' : 'bg-canvas-surface text-white hover:bg-canvas-raised'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>Section Cut</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
