'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useGlobalStore } from '@/lib/store';
import { observeOffscreenVisibility } from '@/lib/cernVisuals';
import { Rotate3D } from 'lucide-react';
import { HabitatPresetId } from '@cern-x/sim-core';

interface FutureHabitat3DCleanProps {
  presetId: HabitatPresetId;
  rpm: number;
  lengthRatio: number;
  structurallySafe: boolean;
  passivelySpinStable: boolean;
  openAirRetained: boolean;
}

/**
 * Clean minimalist 3D WebGL habitat viewer — ONLY for Rotating Habitats.
 * No floating rectangular cardboard flaps: smooth cylindrical/toroidal shells,
 * warm interior valley emissive bands, endcap collars, and real Kalpana nutation wobble.
 */
export const FutureHabitat3DClean: React.FC<FutureHabitat3DCleanProps> = ({
  presetId,
  rpm,
  lengthRatio,
  structurallySafe,
  passivelySpinStable,
  openAirRetained,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    presetId,
    rpm,
    lengthRatio,
    structurallySafe,
    passivelySpinStable,
    openAirRetained,
    reduceMotion,
  });
  stateRef.current = {
    presetId,
    rpm,
    lengthRatio,
    structurallySafe,
    passivelySpinStable,
    openAirRetained,
    reduceMotion,
  };

  const camRef = useRef({ az: 0.65, el: 0.34, dragging: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    } catch {
      setWebglFailed(true);
      return;
    }

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 500;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.setClearColor(0x060b1a, 1);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 140);

    scene.add(new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 1.05));
    const key = new THREE.DirectionalLight(0xfffbeb, 2.1);
    key.position.set(10, 9, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.05);
    rim.position.set(-9, -4, -7);
    scene.add(rim);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(o: T): T => {
      disposables.push(o);
      return o;
    };

    // Subtle starfield
    const sPos = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i++) {
      const r = 24 + Math.random() * 34;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      sPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      sPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      sPos[i * 3 + 2] = r * Math.cos(ph);
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    scene.add(new THREE.Points(starGeo, track(new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.13, transparent: true, opacity: 0.8 }))));

    // Smooth procedural texture (emerald lands + blue rivers + sunlit sky strips)
    const texCanvas = document.createElement('canvas');
    texCanvas.width = 512;
    texCanvas.height = 128;
    const tctx = texCanvas.getContext('2d');
    if (tctx) {
      for (let i = 0; i < 3; i++) {
        const x0 = Math.floor((i * 512) / 3);
        const seg = Math.floor(512 / 6);
        tctx.fillStyle = '#059669';
        tctx.fillRect(x0, 0, seg, 128);
        tctx.strokeStyle = '#38bdf8';
        tctx.lineWidth = 4;
        tctx.beginPath();
        tctx.moveTo(x0 + seg * 0.5, 0);
        tctx.bezierCurveTo(x0 + seg * 0.25, 42, x0 + seg * 0.75, 86, x0 + seg * 0.5, 128);
        tctx.stroke();
        const wg = tctx.createLinearGradient(x0 + seg, 0, x0 + seg * 2, 0);
        wg.addColorStop(0, '#0284c7');
        wg.addColorStop(0.5, '#e0f2fe');
        wg.addColorStop(1, '#0284c7');
        tctx.fillStyle = wg;
        tctx.fillRect(x0 + seg, 0, seg, 128);
      }
      tctx.fillStyle = '#64748b';
      for (let y = 0; y < 128; y += 32) tctx.fillRect(0, y, 512, 4);
    }
    const hullTex = track(new THREE.CanvasTexture(texCanvas));
    const hullMat = track(
      new THREE.MeshStandardMaterial({
        map: hullTex,
        emissiveMap: hullTex,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.28,
        metalness: 0.42,
        roughness: 0.34,
        side: THREE.DoubleSide,
      })
    );
    const collarMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.22 }));

    // 1. O'Neill Twin Cylinders (NO ugly floating flaps!)
    const oneillGroup = new THREE.Group();
    const cylA = new THREE.Group();
    const cylB = new THREE.Group();
    const cylGeo = track(new THREE.CylinderGeometry(0.95, 0.95, 4.4, 48, 1, true));
    const ringCollarGeo = track(new THREE.TorusGeometry(0.96, 0.08, 16, 48));
    const domeGeo = track(new THREE.SphereGeometry(0.95, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2));

    [cylA, cylB].forEach((cg, idx) => {
      const shell = new THREE.Mesh(cylGeo, hullMat);
      shell.rotation.z = Math.PI / 2;
      cg.add(shell);
      [-2.2, -0.75, 0.75, 2.2].forEach((x) => {
        const ring = new THREE.Mesh(ringCollarGeo, collarMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.x = x;
        cg.add(ring);
      });
      // Smooth rounded endcap domes instead of flat discs/flaps
      const domeL = new THREE.Mesh(domeGeo, collarMat);
      domeL.rotation.z = Math.PI / 2;
      domeL.position.x = -2.2;
      cg.add(domeL);
      const domeR = new THREE.Mesh(domeGeo, collarMat);
      domeR.rotation.z = -Math.PI / 2;
      domeR.position.x = 2.2;
      cg.add(domeR);
      cg.position.z = idx === 0 ? -1.45 : 1.45;
      oneillGroup.add(cg);
    });
    const truss = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.08, 2.9, 12)), collarMat);
    truss.rotation.x = Math.PI / 2;
    [-2.5, 2.5].forEach((x) => {
      const tMesh = truss.clone();
      tMesh.position.x = x;
      oneillGroup.add(tMesh);
    });
    scene.add(oneillGroup);

    // 2. Stanford Torus
    const torusGroup = new THREE.Group();
    const torusSpin = new THREE.Group();
    const tMesh = new THREE.Mesh(track(new THREE.TorusGeometry(2.6, 0.5, 28, 72)), hullMat);
    tMesh.rotation.x = Math.PI / 2;
    torusSpin.add(tMesh);
    for (let s = 0; s < 3; s++) {
      const sp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.07, 5.2, 12)), collarMat);
      sp.rotation.z = Math.PI / 2;
      sp.rotation.y = (s * Math.PI) / 3;
      torusSpin.add(sp);
    }
    torusSpin.add(new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.45, 1.4, 24)), collarMat));
    torusGroup.add(torusSpin);
    scene.add(torusGroup);

    // 3. Kalpana One
    const kalpanaGroup = new THREE.Group();
    const kalpInner = new THREE.Group();
    kalpInner.add(new THREE.Mesh(track(new THREE.CylinderGeometry(1.9, 1.9, 2.4, 48, 1, true)), hullMat));
    [-1.2, 1.2].forEach((y) => {
      const r = new THREE.Mesh(track(new THREE.TorusGeometry(1.9, 0.1, 16, 48)), collarMat);
      r.rotation.x = Math.PI / 2;
      r.position.y = y;
      kalpInner.add(r);
    });
    kalpanaGroup.add(kalpInner);
    scene.add(kalpanaGroup);

    // 4. Bishop Ring
    const bishopGroup = new THREE.Group();
    bishopGroup.add(new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 3.2, 1.4, 72, 1, true)), hullMat));
    const bAtmMat = track(
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
    );
    bishopGroup.add(new THREE.Mesh(track(new THREE.CylinderGeometry(2.96, 2.96, 1.28, 64, 1, true)), bAtmMat));
    scene.add(bishopGroup);

    let visible = true;
    const stopVis = observeOffscreenVisibility(container, (v) => {
      visible = v;
    });
    let raf = 0;
    let clock = 0;

    const loop = () => {
      if (visible) {
        const s = stateRef.current;
        if (!s.reduceMotion) {
          clock += 0.016;
          if (!camRef.current.dragging) camRef.current.az += 0.003;
        }
        oneillGroup.visible = s.presetId === 'oneill' || s.presetId === 'custom';
        torusGroup.visible = s.presetId === 'stanford-torus';
        kalpanaGroup.visible = s.presetId === 'kalpana';
        bishopGroup.visible = s.presetId === 'bishop-ring';

        collarMat.color.setHex(s.structurallySafe ? 0x94a3b8 : 0xf87171);
        const spd = Math.max(0.08, Math.min(2.2, s.rpm * 0.45));

        if (oneillGroup.visible) {
          cylA.rotation.x = clock * spd;
          cylB.rotation.x = -clock * spd;
          const ls = Math.max(0.6, Math.min(1.3, s.lengthRatio / 8));
          cylA.scale.set(ls, 1, 1);
          cylB.scale.set(ls, 1, 1);
        } else if (torusGroup.visible) {
          torusSpin.rotation.y = clock * spd;
        } else if (kalpanaGroup.visible) {
          kalpInner.rotation.y = clock * spd;
          kalpanaGroup.rotation.z = s.passivelySpinStable ? 0 : Math.sin(clock * 2.5) * 0.25;
        } else if (bishopGroup.visible) {
          bishopGroup.rotation.y = clock * Math.max(0.08, spd * 0.8);
          bAtmMat.color.setHex(s.openAirRetained ? 0x38bdf8 : 0xfb923c);
          bAtmMat.opacity = s.openAirRetained ? 0.24 : 0.08;
        }

        const dist = 9.4;
        const { az, el } = camRef.current;
        camera.position.set(dist * Math.cos(el) * Math.sin(az), dist * Math.sin(el), dist * Math.cos(el) * Math.cos(az));
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      }
      if (!stateRef.current.reduceMotion) raf = requestAnimationFrame(loop);
    };
    loop();

    const onResize = () => {
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 500;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      stopVis();
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [reduceMotion]);

  if (webglFailed) {
    return (
      <div className="w-full h-[500px] rounded-lg flex items-center justify-center bg-slate-950 border border-white/10 text-xs font-mono text-zinc-400">
        WebGL unavailable — switch back to 2D Flat-Vector mode.
      </div>
    );
  }

  return (
    <div className="relative w-full h-[500px] rounded-lg overflow-hidden border border-white/10 bg-[#060b1a]">
      <div
        ref={containerRef}
        onPointerDown={(e) => {
          camRef.current.dragging = true;
          camRef.current.lastX = e.clientX;
          camRef.current.lastY = e.clientY;
        }}
        onPointerMove={(e) => {
          if (!camRef.current.dragging) return;
          camRef.current.az -= (e.clientX - camRef.current.lastX) * 0.009;
          camRef.current.el = Math.max(-1.05, Math.min(1.1, camRef.current.el + (e.clientY - camRef.current.lastY) * 0.009));
          camRef.current.lastX = e.clientX;
          camRef.current.lastY = e.clientY;
        }}
        onPointerUp={() => { camRef.current.dragging = false; }}
        onPointerLeave={() => { camRef.current.dragging = false; }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />
      <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 border border-cyan-400/50 text-[10px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
        <Rotate3D className="w-3.5 h-3.5" />
        <span>DRAG TO ORBIT · CLEAN 3D HABITAT</span>
      </div>
    </div>
  );
};
