'use client';

import React, { useEffect, useRef } from 'react';
import { Renderer, Program, Mesh, Triangle } from 'ogl';
import './LightTunnel.css';

const hexToRgb = (hex: string): [number, number, number] => {
  let clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  const result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(clean);
  if (!result) return [1, 1, 1];
  return [
    parseInt(result[1], 16) / 255,
    parseInt(result[2], 16) / 255,
    parseInt(result[3], 16) / 255,
  ];
};

const vertex = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform float uSpeed;
uniform float uFlowDir;
uniform float uPulseSpeed;
uniform float uPulseLength;
uniform float uPulseBlend;
uniform float uPulseWidth;
uniform float uCableCount;
uniform float uThickness;
uniform float uRimWidth;
uniform float uWaviness;
uniform float uSway;
uniform float uSize;
uniform vec2 uCenter;
uniform vec2 uMouseOffset;
uniform float uGlow;
uniform float uFadeNear;
uniform float uFadeFar;
uniform float uBrightness;
uniform float uColorVariance;
uniform float uOpacity;
uniform vec3 uCableColor;
uniform vec3 uPulseColor;
uniform vec3 uTunnelColor;
uniform float uTunnelOpacity;
uniform float uGrain;
uniform float uGrainIntensity;
uniform float uLightMode;
out vec4 fragColor;

void mainImage(out vec4 o, in vec2 fragCoord) {
  float size = uSize * 2.0;
  float flowDir = uFlowDir;
  float speedBase = uSpeed * 4.0 * flowDir;
  float waviness = uWaviness * 0.15;
  float rotationOsc = uSway * 0.5;
  float baseThick = uThickness * 0.35 + 0.05;
  float borderWeight = uRimWidth * 0.15 + 0.01;
  float cablesCount = floor(uCableCount);

  vec2 res = iResolution.xy;
  vec2 uv = (fragCoord - 0.5 * res) / min(res.y, res.x);
  uv -= (uCenter + uMouseOffset);
  uv /= (size + 0.0001);

  float r = length(uv);
  float angle = atan(uv.y, uv.x);
  float depth = -log(r + 0.0001);

  float swing = sin(iTime * (uSpeed * 0.5 + 0.1)) * rotationOsc;
  float waveOffset = sin(depth * 1.2 + iTime * speedBase * 0.25) * waviness;

  float angleNormalized = (angle / 6.2831853) + 0.5;
  float finalAngle = fract(angleNormalized + waveOffset + swing);

  float cableID = floor(finalAngle * cablesCount);
  float gvX = (fract(finalAngle * cablesCount) - 0.5);

  float rand = fract(sin(cableID * 12.9898) * 43758.5453);
  float randSpeed = (0.4 + rand * 0.6) * speedBase * uPulseSpeed;
  float cableThick = baseThick * (0.6 + rand * 0.4);

  vec3 cableCol = uCableColor;
  cableCol *= 1.0 + (rand - 0.5) * 0.4 * uColorVariance;
  cableCol = mix(cableCol, uPulseColor, rand * 0.25 * uColorVariance);

  float scroll = depth + (iTime * randSpeed);
  float pulseFact = fract(scroll);

  float distToCore = abs(gvX);
  float wireMask = smoothstep(cableThick, cableThick - 0.05, distToCore);
  float rimGlow = smoothstep(borderWeight, 0.0, abs(distToCore - cableThick));

  float pulseThick = cableThick * uPulseWidth;
  float pulseMask = smoothstep(pulseThick, pulseThick - 0.05 * uPulseWidth, distToCore);

  float pulseDist = abs(pulseFact - 0.5);
  float pulseTotal = uPulseLength;
  float pulseCore = pulseTotal * (1.0 - uPulseBlend);
  float pulseLo = min(pulseCore, pulseTotal - max(fwidth(scroll), 1e-4));
  float dataPulse = 1.0 - smoothstep(pulseLo, pulseTotal, pulseDist);

  float aBody = wireMask * uTunnelOpacity;
  float aRim = rimGlow;
  float aPulse = clamp(dataPulse * pulseMask, 0.0, 1.0);

  vec3 fiberCol = uTunnelColor * aBody
    + cableCol * aRim * 1.3 * uGlow
    + uPulseColor * dataPulse * 3.0 * pulseMask;

  float distFade = smoothstep(0.0, uFadeNear, r) * smoothstep(uFadeFar, uFadeFar - 0.9, r);
  float centerCore = exp(-r * r * 14.0) * 0.42;
  float inten = clamp(aBody + aRim + aPulse + centerCore, 0.0, 1.0) * distFade;

  // Filmic exponential tone-mapping prevents harsh white clipping on high glow values
  vec3 mappedCol = vec3(1.0) - exp(-(fiberCol + uPulseColor * centerCore * 0.9) * uBrightness * 0.85);
  float alpha = clamp(inten, 0.0, 1.0) * uOpacity;
  vec3 outRgb = mappedCol * alpha;

  if (uGrain > 0.5) {
    float gv = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + iTime) * 43758.5453) - 0.5) * uGrainIntensity;
    outRgb = clamp(outRgb + gv, 0.0, 1.0);
    alpha = clamp(alpha + gv, 0.0, 1.0);
  }

  o = vec4(outRgb, alpha);
}

void main() {
  vec4 o = vec4(0.0);
  mainImage(o, gl_FragCoord.xy);
  if (uLightMode > 0.5) {
    float peak = max(o.r, max(o.g, o.b));
    vec3 chroma = pow(clamp(o.rgb / max(peak, 0.0001), 0.0, 1.0), vec3(1.16));
    fragColor = vec4(mix(vec3(1.0), chroma, o.a * 0.95), 1.0);
  } else {
    fragColor = o;
  }
}
`;

interface CtxItem {
  renderer: Renderer;
  program: Program;
  mesh: Mesh;
  gl: Renderer['gl'];
}

const ctxMap = new WeakMap<HTMLElement, CtxItem>();

export interface LightTunnelProps {
  cableColor?: string;
  pulseColor?: string;
  tunnelColor?: string;
  tunnelOpacity?: number;
  speed?: number;
  flowDirection?: 'inward' | 'outward';
  pulseSpeed?: number;
  pulseLength?: number;
  pulseBlend?: number;
  pulseWidth?: number;
  cableCount?: number;
  thickness?: number;
  rimWidth?: number;
  waviness?: number;
  sway?: number;
  size?: number;
  centerX?: number;
  centerY?: number;
  glow?: number;
  fadeNear?: number;
  fadeFar?: number;
  brightness?: number;
  colorVariance?: boolean;
  grain?: boolean;
  grainIntensity?: number;
  opacity?: number;
  mouseInteraction?: boolean;
  mouseStrength?: number;
  lightMode?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const LightTunnel: React.FC<LightTunnelProps> = ({
  cableColor = '#A855F7',
  pulseColor = '#A855F7',
  tunnelColor = '#5227FF',
  tunnelOpacity = 0,
  speed = 0.1,
  flowDirection = 'outward',
  pulseSpeed = 2,
  pulseLength = 0.28,
  pulseBlend = 1,
  pulseWidth = 1,
  cableCount = 20,
  thickness = 0.35,
  rimWidth = 0.15,
  waviness = 0.3,
  sway = 0.5,
  size = 1.0,
  centerX = 0.0,
  centerY = 0.0,
  glow = 1.0,
  fadeNear = 0.5,
  fadeFar = 2,
  brightness = 1.0,
  colorVariance = true,
  grain = true,
  grainIntensity = 0.05,
  opacity = 1.0,
  mouseInteraction = true,
  mouseStrength = 0.1,
  lightMode = false,
  className = '',
  style,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseEnabledRef = useRef<boolean>(mouseInteraction);
  const mouseStrengthRef = useRef<number>(mouseStrength);

  // Store latest prop values in refs so the initialization effect uses fresh values
  const propsRef = useRef({
    cableColor,
    pulseColor,
    tunnelColor,
    tunnelOpacity,
    speed,
    flowDirection,
    pulseSpeed,
    pulseLength,
    pulseBlend,
    pulseWidth,
    cableCount,
    thickness,
    rimWidth,
    waviness,
    sway,
    size,
    centerX,
    centerY,
    glow,
    fadeNear,
    fadeFar,
    brightness,
    colorVariance,
    grain,
    grainIntensity,
    opacity,
    lightMode,
  });

  propsRef.current = {
    cableColor,
    pulseColor,
    tunnelColor,
    tunnelOpacity,
    speed,
    flowDirection,
    pulseSpeed,
    pulseLength,
    pulseBlend,
    pulseWidth,
    cableCount,
    thickness,
    rimWidth,
    waviness,
    sway,
    size,
    centerX,
    centerY,
    glow,
    fadeNear,
    fadeFar,
    brightness,
    colorVariance,
    grain,
    grainIntensity,
    opacity,
    lightMode,
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const attach2DFallback = () => {
      const c2d = document.createElement('canvas');
      c2d.style.width = '100%';
      c2d.style.height = '100%';
      c2d.style.display = 'block';
      container.appendChild(c2d);
      const ctx2d = c2d.getContext('2d');
      if (!ctx2d) return () => {};
      let raf2 = 0;
      const tStart = performance.now();
      const resize2 = () => {
        const rect = container.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        c2d.width = Math.max(1, Math.floor(rect.width * dpr));
        c2d.height = Math.max(1, Math.floor(rect.height * dpr));
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      const ro2 = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize2) : null;
      if (ro2) ro2.observe(container);
      resize2();
      const draw2 = (now: number) => {
        const p = propsRef.current;
        const rect = container.getBoundingClientRect();
        const w = Math.max(1, rect.width);
        const h = Math.max(1, rect.height);
        const cx = w * 0.5;
        const cy = h * 0.5;
        const maxR = Math.hypot(cx, cy);
        const elapsed = (now - tStart) * 0.001;
        const dir = p.flowDirection === 'outward' ? 1 : -1;
        ctx2d.fillStyle = '#060a12';
        ctx2d.fillRect(0, 0, w, h);
        const grad = ctx2d.createRadialGradient(cx, cy, 4, cx, cy, maxR * 0.72);
        grad.addColorStop(0, `${p.cableColor}33`);
        grad.addColorStop(0.35, `${p.tunnelColor}44`);
        grad.addColorStop(1, '#060a1200');
        ctx2d.fillStyle = grad;
        ctx2d.fillRect(0, 0, w, h);
        const spokes = Math.max(12, Math.floor(p.cableCount));
        for (let i = 0; i < spokes; i++) {
          const ang = (i / spokes) * Math.PI * 2 + Math.sin(elapsed * 0.25) * p.sway * 0.12;
          ctx2d.strokeStyle = `${p.cableColor}2a`;
          ctx2d.lineWidth = 1.2;
          ctx2d.beginPath();
          ctx2d.moveTo(cx + Math.cos(ang) * 18, cy + Math.sin(ang) * 18);
          ctx2d.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
          ctx2d.stroke();
          const tPhase = (((elapsed * p.speed * p.pulseSpeed * 0.8 * dir + i * 0.17) % 1) + 1) % 1;
          const r0 = 18 + Math.pow(tPhase, 1.8) * (maxR - 18);
          const r1 = 18 + Math.pow(Math.min(1, tPhase + 0.11), 1.8) * (maxR - 18);
          ctx2d.strokeStyle = p.pulseColor;
          ctx2d.lineWidth = 1.8;
          ctx2d.beginPath();
          ctx2d.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
          ctx2d.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
          ctx2d.stroke();
        }
        raf2 = requestAnimationFrame(draw2);
      };
      raf2 = requestAnimationFrame(draw2);
      return () => {
        cancelAnimationFrame(raf2);
        if (ro2) ro2.disconnect();
        if (c2d.parentElement === container) container.removeChild(c2d);
      };
    };

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        webgl: 2,
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        dpr: Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2),
      });
    } catch (err) {
      console.warn('LightTunnel WebGL 2 unavailable; activating 2D canvas beamline fallback.', err);
      return attach2DFallback();
    }

    const gl = renderer.gl;
    if (!gl) return attach2DFallback();

    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const initP = propsRef.current;
    const initCable = hexToRgb(initP.cableColor);
    const initPulse = hexToRgb(initP.pulseColor);
    const initTunnel = hexToRgb(initP.tunnelColor);

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        iTime: { value: 0 },
        iResolution: { value: new Float32Array([1, 1]) },
        uSpeed: { value: initP.speed },
        uFlowDir: { value: initP.flowDirection === 'outward' ? -1.0 : 1.0 },
        uPulseSpeed: { value: initP.pulseSpeed },
        uPulseLength: { value: initP.pulseLength },
        uPulseBlend: { value: initP.pulseBlend },
        uPulseWidth: { value: initP.pulseWidth },
        uCableCount: { value: initP.cableCount },
        uThickness: { value: initP.thickness },
        uRimWidth: { value: initP.rimWidth },
        uWaviness: { value: initP.waviness },
        uSway: { value: initP.sway },
        uSize: { value: initP.size },
        uCenter: { value: new Float32Array([initP.centerX, initP.centerY]) },
        uMouseOffset: { value: new Float32Array([0, 0]) },
        uGlow: { value: initP.glow },
        uFadeNear: { value: initP.fadeNear },
        uFadeFar: { value: initP.fadeFar },
        uBrightness: { value: initP.brightness },
        uColorVariance: { value: initP.colorVariance ? 1.0 : 0.0 },
        uOpacity: { value: initP.opacity },
        uCableColor: { value: new Float32Array(initCable) },
        uPulseColor: { value: new Float32Array(initPulse) },
        uTunnelColor: { value: new Float32Array(initTunnel) },
        uTunnelOpacity: { value: initP.tunnelOpacity },
        uGrain: { value: initP.grain ? 1.0 : 0.0 },
        uGrainIntensity: { value: initP.grainIntensity },
        uLightMode: { value: initP.lightMode ? 1.0 : 0.0 },
      },
    });

    const mesh = new Mesh(gl, { geometry, program });
    ctxMap.set(container, { renderer, program, mesh, gl });

    const setSize = () => {
      if (!container || gl.isContextLost()) return;
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      renderer.setSize(w, h);
      const res = program.uniforms.iResolution.value as Float32Array;
      res[0] = gl.drawingBufferWidth;
      res[1] = gl.drawingBufferHeight;
      if (!gl.isContextLost()) {
        renderer.render({ scene: mesh });
      }
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(setSize);
      ro.observe(container);
    }
    setSize();

    let currentMouse = [0.5, 0.5];
    let targetMouse = [0.5, 0.5];

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      targetMouse = [
        Math.max(0, Math.min(1, (e.clientX - rect.left) / (rect.width || 1))),
        Math.max(0, Math.min(1, 1.0 - (e.clientY - rect.top) / (rect.height || 1))),
      ];
    };

    const handleMouseLeave = () => {
      targetMouse = [0.5, 0.5];
    };

    const mouseTargetEl = container.parentElement?.parentElement ?? container;
    mouseTargetEl.addEventListener('mousemove', handleMouseMove as EventListener);
    mouseTargetEl.addEventListener('mouseleave', handleMouseLeave);

    let raf = 0;
    let isVisible = true;
    let isPageVisible = typeof document !== 'undefined' ? !document.hidden : true;
    const t0 = performance.now();

    const loop = (t: number) => {
      if (gl.isContextLost()) return;

      program.uniforms.iTime.value = (t - t0) * 0.001;

      if (mouseEnabledRef.current) {
        currentMouse[0] += 0.05 * (targetMouse[0] - currentMouse[0]);
        currentMouse[1] += 0.05 * (targetMouse[1] - currentMouse[1]);
      } else {
        currentMouse[0] += 0.05 * (0.5 - currentMouse[0]);
        currentMouse[1] += 0.05 * (0.5 - currentMouse[1]);
      }
      const off = program.uniforms.uMouseOffset.value as Float32Array;
      off[0] = (currentMouse[0] - 0.5) * mouseStrengthRef.current;
      off[1] = (currentMouse[1] - 0.5) * mouseStrengthRef.current;

      renderer.render({ scene: mesh });
      raf = requestAnimationFrame(loop);
    };

    const tryStart = () => {
      if (isVisible && isPageVisible && raf === 0 && !gl.isContextLost()) {
        raf = requestAnimationFrame(loop);
      }
    };

    const tryStop = () => {
      if (raf !== 0) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      tryStop();
    };

    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
          if (isVisible) {
            tryStart();
          } else {
            tryStop();
          }
        },
        { threshold: 0 }
      );
      io.observe(container);
    }

    const onVisibility = () => {
      isPageVisible = typeof document !== 'undefined' ? !document.hidden : true;
      if (isPageVisible) {
        tryStart();
      } else {
        tryStop();
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibility);
    }

    tryStart();

    return () => {
      tryStop();
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibility);
      }
      mouseTargetEl.removeEventListener('mousemove', handleMouseMove as EventListener);
      mouseTargetEl.removeEventListener('mouseleave', handleMouseLeave);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      ctxMap.delete(container);
      try {
        if (canvas.parentElement === container) {
          container.removeChild(canvas);
        }
      } catch {}
      const loseExt = gl.getExtension('WEBGL_lose_context') as { loseContext: () => void } | null;
      if (loseExt) {
        loseExt.loseContext();
      }
    };
  }, []);

  useEffect(() => {
    mouseEnabledRef.current = mouseInteraction;
    mouseStrengthRef.current = mouseStrength;

    const container = containerRef.current;
    if (!container) return;
    const ctx = ctxMap.get(container);
    if (!ctx) return;
    const { program, renderer, mesh, gl } = ctx;
    if (gl.isContextLost()) return;

    const u = program.uniforms;

    u.uSpeed.value = speed;
    u.uFlowDir.value = flowDirection === 'outward' ? -1.0 : 1.0;
    u.uPulseSpeed.value = pulseSpeed;
    u.uPulseLength.value = pulseLength;
    u.uPulseBlend.value = pulseBlend;
    u.uPulseWidth.value = pulseWidth;
    u.uCableCount.value = cableCount;
    u.uThickness.value = thickness;
    u.uRimWidth.value = rimWidth;
    u.uWaviness.value = waviness;
    u.uSway.value = sway;
    u.uSize.value = size;
    const center = u.uCenter.value as Float32Array;
    center[0] = centerX;
    center[1] = centerY;
    u.uGlow.value = glow;
    u.uFadeNear.value = fadeNear;
    u.uFadeFar.value = fadeFar;
    u.uBrightness.value = brightness;
    u.uColorVariance.value = colorVariance ? 1.0 : 0.0;
    u.uGrain.value = grain ? 1.0 : 0.0;
    u.uGrainIntensity.value = grainIntensity;
    u.uOpacity.value = opacity;
    u.uLightMode.value = lightMode ? 1.0 : 0.0;
    const cable = hexToRgb(cableColor);
    const cableU = u.uCableColor.value as Float32Array;
    cableU[0] = cable[0];
    cableU[1] = cable[1];
    cableU[2] = cable[2];
    const pulse = hexToRgb(pulseColor);
    const pulseU = u.uPulseColor.value as Float32Array;
    pulseU[0] = pulse[0];
    pulseU[1] = pulse[1];
    pulseU[2] = pulse[2];
    const tunnel = hexToRgb(tunnelColor);
    const tunnelU = u.uTunnelColor.value as Float32Array;
    tunnelU[0] = tunnel[0];
    tunnelU[1] = tunnel[1];
    tunnelU[2] = tunnel[2];
    u.uTunnelOpacity.value = tunnelOpacity;

    // Render updated uniforms immediately if context is valid
    if (!gl.isContextLost()) {
      renderer.render({ scene: mesh });
    }
  }, [
    cableColor,
    pulseColor,
    tunnelColor,
    tunnelOpacity,
    speed,
    flowDirection,
    pulseSpeed,
    pulseLength,
    pulseBlend,
    pulseWidth,
    cableCount,
    thickness,
    rimWidth,
    waviness,
    sway,
    size,
    centerX,
    centerY,
    glow,
    fadeNear,
    fadeFar,
    brightness,
    colorVariance,
    grain,
    grainIntensity,
    opacity,
    mouseInteraction,
    mouseStrength,
    lightMode,
  ]);

  return (
    <div
      ref={containerRef}
      style={style}
      className={`light-tunnel-container ${className}`.trim()}
    />
  );
};

export default LightTunnel;
