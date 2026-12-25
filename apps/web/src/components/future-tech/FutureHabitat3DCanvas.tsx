'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useGlobalStore } from '@/lib/store';
import { observeOffscreenVisibility } from '@/lib/cernVisuals';
import { Rotate3D } from 'lucide-react';

export type MegaViewMode = 'oneill' | 'stanford-torus' | 'kalpana' | 'bishop-ring' | 'dyson' | 'elevator';

interface FutureHabitat3DCanvasProps {
  mode: MegaViewMode;
  rpm: number;
  lengthRatio: number; // L / R visual ratio for cylinders
  structurallySafe: boolean;
  openAirRetained: boolean;
  dysonCoveragePct: number;
  dysonOrbitAu: number;
  elevatorFeasible: boolean;
}

export const FutureHabitat3DCanvas: React.FC<FutureHabitat3DCanvasProps> = ({
  mode,
  rpm,
  lengthRatio,
  structurallySafe,
  openAirRetained,
  dysonCoveragePct,
  dysonOrbitAu,
  elevatorFeasible,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useGlobalStore((s) => s.reduceMotion);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    mode,
    rpm,
    lengthRatio,
    structurallySafe,
    openAirRetained,
    dysonCoveragePct,
    dysonOrbitAu,
    elevatorFeasible,
    reduceMotion,
  });
  stateRef.current = {
    mode,
    rpm,
    lengthRatio,
    structurallySafe,
    openAirRetained,
    dysonCoveragePct,
    dysonOrbitAu,
    elevatorFeasible,
    reduceMotion,
  };

  const camRef = useRef({
    az: 0.62,
    el: 0.34,
    dist: 9.2,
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
    renderer.toneMappingExposure = 1.24;
    renderer.setClearColor(0x03060f, 1);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x03060f, 0.022);
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 140);

    // 3-point space lighting: cool Earthshine hemi, crisp sunlight key, subtle cyan rim
    scene.add(new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 0.9));
    const sunKey = new THREE.DirectionalLight(0xfff4d6, 2.2);
    sunKey.position.set(10, 8, 9);
    scene.add(sunKey);
    const rimLight = new THREE.DirectionalLight(0x00e5ff, 0.9);
    rimLight.position.set(-9, -4, -7);
    scene.add(rimLight);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    // Deep twinkling starfield background
    const starCount = 650;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 28 + Math.random() * 42;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      starPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      starPos[i * 3 + 2] = r * Math.cos(ph);
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = track(
      new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.13, transparent: true, opacity: 0.85 })
    );
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Shared procedural canvas texture for habitat hull alternating green land / glowing window strips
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
        // Land strip (titanium shell with lit agricultural green rim lines)
        hctx.fillStyle = '#334155';
        hctx.fillRect(x0, 0, segW, 128);
        hctx.fillStyle = '#10b981';
        hctx.fillRect(x0 + 8, 12, segW - 16, 104);
        hctx.fillStyle = '#065f46';
        hctx.fillRect(x0 + 18, 22, segW - 36, 84);
        // Window strip (luminous sunlit sky strip)
        hctx.fillStyle = '#38bdf8';
        hctx.fillRect(x0 + segW, 4, segW - 2, 120);
        hctx.fillStyle = '#e0f2fe';
        hctx.fillRect(x0 + segW + 14, 16, segW - 30, 96);
      }
      // Structural stiffening rings
      hctx.fillStyle = '#64748b';
      for (let y = 0; y < 128; y += 32) {
        hctx.fillRect(0, y, 512, 4);
      }
    }
    const hullTex = track(new THREE.CanvasTexture(hullCanvas));
    hullTex.wrapS = THREE.RepeatWrapping;
    hullTex.wrapT = THREE.RepeatWrapping;

    const hullMat = track(
      new THREE.MeshStandardMaterial({
        map: hullTex,
        metalness: 0.45,
        roughness: 0.35,
        side: THREE.DoubleSide,
      })
    );
    const frameMetalMat = track(
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.28 })
    );
    const mirrorMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.18,
        metalness: 0.92,
        roughness: 0.12,
        side: THREE.DoubleSide,
      })
    );
    const alertMat = track(
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.45 })
    );

    // 1. GROUP: O'NEILL CYLINDER (Twin Counter-Rotating + 45° Mirrors centered cleanly)
    const oneillGroup = new THREE.Group();
    const cylA = new THREE.Group();
    const cylB = new THREE.Group();
    const cylGeo = track(new THREE.CylinderGeometry(0.88, 0.88, 3.8, 36, 1, true));
    const capGeo = track(new THREE.CylinderGeometry(0.88, 0.88, 0.12, 32));
    const mirrorGeo = track(new THREE.PlaneGeometry(0.95, 2.85));

    [cylA, cylB].forEach((cg, idx) => {
      const shell = new THREE.Mesh(cylGeo, hullMat);
      shell.rotation.z = Math.PI / 2;
      cg.add(shell);
      const capL = new THREE.Mesh(capGeo, frameMetalMat);
      capL.rotation.z = Math.PI / 2;
      capL.position.x = -1.9;
      cg.add(capL);
      const capR = new THREE.Mesh(capGeo, frameMetalMat);
      capR.rotation.z = Math.PI / 2;
      capR.position.x = 1.9;
      cg.add(capR);
      // 3 hinged solar mirror petals angled cleanly around the sunlit endcap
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
    const trussL = new THREE.Mesh(trussBarGeo, frameMetalMat);
    trussL.rotation.x = Math.PI / 2;
    trussL.position.x = -1.9;
    oneillGroup.add(trussL);
    const trussR = new THREE.Mesh(trussBarGeo, frameMetalMat);
    trussR.rotation.x = Math.PI / 2;
    trussR.position.x = 1.9;
    oneillGroup.add(trussR);
    oneillGroup.position.x = -0.65;
    scene.add(oneillGroup);

    // 2. GROUP: STANFORD TORUS (Wheel + Spokes + Hub + Mirror Dome)
    const torusGroup = new THREE.Group();
    const torusSpin = new THREE.Group();
    const torusGeo = track(new THREE.TorusGeometry(2.6, 0.48, 22, 64));
    const torusMesh = new THREE.Mesh(torusGeo, hullMat);
    torusMesh.rotation.x = Math.PI / 2;
    torusSpin.add(torusMesh);
    const spokeGeo = track(new THREE.CylinderGeometry(0.07, 0.07, 5.2, 10));
    for (let s = 0; s < 3; s++) {
      const spoke = new THREE.Mesh(spokeGeo, frameMetalMat);
      spoke.rotation.z = Math.PI / 2;
      spoke.rotation.y = (s * Math.PI) / 3;
      torusSpin.add(spoke);
    }
    const hubGeo = track(new THREE.CylinderGeometry(0.42, 0.42, 1.4, 24));
    const hub = new THREE.Mesh(hubGeo, frameMetalMat);
    torusSpin.add(hub);
    torusGroup.add(torusSpin);
    const dishGeo = track(new THREE.CylinderGeometry(1.5, 0.45, 0.7, 24, 1, true));
    const dish = new THREE.Mesh(dishGeo, mirrorMat);
    dish.position.y = 1.65;
    torusGroup.add(dish);
    scene.add(torusGroup);

    // 3. GROUP: KALPANA ONE (Squat Wobble-Stable Cylinder)
    const kalpanaGroup = new THREE.Group();
    const kalpCylGeo = track(new THREE.CylinderGeometry(1.85, 1.85, 2.3, 40, 1, true));
    const kalpShell = new THREE.Mesh(kalpCylGeo, hullMat);
    kalpanaGroup.add(kalpShell);
    const kalpRimGeo = track(new THREE.TorusGeometry(1.85, 0.09, 12, 48));
    [-1.15, 1.15].forEach((y) => {
      const rim = new THREE.Mesh(kalpRimGeo, frameMetalMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = y;
      kalpanaGroup.add(rim);
    });
    const kalpAtmGeo = track(new THREE.CylinderGeometry(1.68, 1.68, 2.1, 32));
    const kalpAtmMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
      })
    );
    kalpanaGroup.add(new THREE.Mesh(kalpAtmGeo, kalpAtmMat));
    scene.add(kalpanaGroup);

    // 4. GROUP: BISHOP RING (Open-Air Massive Band + Atmospheric Rim)
    const bishopGroup = new THREE.Group();
    const bBandGeo = track(new THREE.CylinderGeometry(3.2, 3.2, 1.5, 64, 1, true));
    bishopGroup.add(new THREE.Mesh(bBandGeo, hullMat));
    const wallGeo = track(new THREE.RingGeometry(2.65, 3.22, 64));
    [-0.75, 0.75].forEach((y) => {
      const wall = new THREE.Mesh(wallGeo, frameMetalMat);
      wall.rotation.x = Math.PI / 2;
      wall.position.y = y;
      bishopGroup.add(wall);
    });
    const bAtmGeo = track(new THREE.CylinderGeometry(2.95, 2.95, 1.38, 48, 1, true));
    const bAtmMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
      })
    );
    bishopGroup.add(new THREE.Mesh(bAtmGeo, bAtmMat));
    scene.add(bishopGroup);

    // 5. GROUP: DYSON SWARM (Glowing Sun + Orbiting Collector Statites)
    const dysonGroup = new THREE.Group();
    const sunGeo = track(new THREE.SphereGeometry(1.15, 32, 32));
    const sunMat = track(
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    dysonGroup.add(new THREE.Mesh(sunGeo, sunMat));
    const coronaGeo = track(new THREE.SphereGeometry(1.48, 24, 24));
    const coronaMat = track(
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.25 })
    );
    dysonGroup.add(new THREE.Mesh(coronaGeo, coronaMat));

    const maxCollectors = 180;
    const colGeo = track(new THREE.PlaneGeometry(0.24, 0.16));
    const colMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x00e5ff,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        metalness: 0.85,
        roughness: 0.2,
        side: THREE.DoubleSide,
      })
    );
    const collectors: Array<{ mesh: THREE.Mesh; radius: number; inc: number; phase: number; speed: number }> = [];
    for (let i = 0; i < maxCollectors; i++) {
      const m = new THREE.Mesh(colGeo, colMat);
      const radius = 2.1 + (i % 5) * 0.28;
      const inc = ((i * 1.19) % Math.PI) - Math.PI / 2;
      const phase = (i / maxCollectors) * Math.PI * 2 * 5;
      const speed = 0.28 + (i % 4) * 0.08;
      dysonGroup.add(m);
      collectors.push({ mesh: m, radius, inc, phase, speed });
    }
    scene.add(dysonGroup);

    // 6. GROUP: SPACE ELEVATOR (Earth + Tapered Ribbon + Climber + Counterweight)
    const elevGroup = new THREE.Group();
    const earthGeo = track(new THREE.SphereGeometry(1.5, 36, 36));
    const earthMat = track(
      new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0c4a6e, emissiveIntensity: 0.35, roughness: 0.55 })
    );
    elevGroup.add(new THREE.Mesh(earthGeo, earthMat));
    const eAtmGeo = track(new THREE.SphereGeometry(1.62, 24, 24));
    const eAtmMat = track(
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.18 })
    );
    elevGroup.add(new THREE.Mesh(eAtmGeo, eAtmMat));
    const tetherGeo = track(new THREE.CylinderGeometry(0.06, 0.025, 3.8, 12));
    const tetherMat = track(
      new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 0.45 })
    );
    const tether = new THREE.Mesh(tetherGeo, tetherMat);
    tether.position.y = 3.4;
    elevGroup.add(tether);
    const cwGeo = track(new THREE.DodecahedronGeometry(0.32, 0));
    const cw = new THREE.Mesh(cwGeo, frameMetalMat);
    cw.position.y = 5.35;
    elevGroup.add(cw);
    const climberGeo = track(new THREE.BoxGeometry(0.18, 0.26, 0.18));
    const climberMat = track(new THREE.MeshStandardMaterial({ color: 0xffe600, emissive: 0xf59e0b, emissiveIntensity: 0.6 }));
    const climber = new THREE.Mesh(climberGeo, climberMat);
    elevGroup.add(climber);
    scene.add(elevGroup);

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
        }

        // Show only the selected megastructure group
        oneillGroup.visible = s.mode === 'oneill';
        torusGroup.visible = s.mode === 'stanford-torus';
        kalpanaGroup.visible = s.mode === 'kalpana';
        bishopGroup.visible = s.mode === 'bishop-ring';
        dysonGroup.visible = s.mode === 'dyson';
        elevGroup.visible = s.mode === 'elevator';

        const spinRate = Math.max(0.08, Math.min(2.6, s.rpm * 0.45));
        const structColor = s.structurallySafe ? 0x94a3b8 : 0xef4444;
        frameMetalMat.color.setHex(structColor);

        if (s.mode === 'oneill') {
          cylA.rotation.x = clock * spinRate;
          cylB.rotation.x = -clock * spinRate;
          const lenScale = Math.max(0.5, Math.min(1.45, s.lengthRatio / 8));
          cylA.scale.set(lenScale, 1, 1);
          cylB.scale.set(lenScale, 1, 1);
        } else if (s.mode === 'stanford-torus') {
          torusSpin.rotation.y = clock * spinRate;
        } else if (s.mode === 'kalpana') {
          kalpanaGroup.rotation.y = clock * spinRate;
          const hScale = Math.max(0.45, Math.min(1.9, s.lengthRatio / 1.3));
          kalpanaGroup.scale.set(1, hScale, 1);
          kalpAtmMat.color.setHex(s.structurallySafe ? 0x38bdf8 : 0xef4444);
        } else if (s.mode === 'bishop-ring') {
          bishopGroup.rotation.y = clock * Math.max(0.08, spinRate * 0.8);
          bAtmMat.color.setHex(s.openAirRetained ? 0x00e5ff : 0xf97316);
          bAtmMat.opacity = s.openAirRetained ? 0.25 : 0.1;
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
          tetherMat.color.setHex(s.elevatorFeasible ? 0x00e5ff : 0xef4444);
          tetherMat.emissive.setHex(s.elevatorFeasible ? 0x00e5ff : 0xef4444);
          const climbProg = (clock * 0.14) % 1;
          climber.position.y = 1.65 + climbProg * 3.45;
          climber.rotation.y = clock * 1.4;
        }

        // Camera positioning scaled nicely per structure
        const baseDist = s.mode === 'elevator' ? 11.2 : s.mode === 'oneill' ? 10.8 : 8.6;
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
      <div className="w-full h-[360px] flex items-center justify-center bg-[#03060f] border-2 border-zinc-800 text-xs font-mono text-zinc-400">
        WebGL context unavailable — use the HiDPI 2D structural physics canvas alongside for live telemetry.
      </div>
    );
  }

  return (
    <div className="relative w-full h-[360px] bg-[#03060f] border-2 border-black overflow-hidden">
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
        <span>DRAG TO ORBIT · 3D WEBGL (ACES FILMIC)</span>
      </div>
      {!structurallySafe && (mode === 'oneill' || mode === 'stanford-torus' || mode === 'kalpana' || mode === 'bishop-ring') && (
        <div className="pointer-events-none absolute top-2.5 right-2.5 px-2 py-1 bg-red-600/90 border border-black text-[10px] font-mono font-black text-white">
          HOOP STRESS EXCEEDED!
        </div>
      )}
    </div>
  );
};
