"use client";

/**
 * WebGL layer of the opening. Loaded lazily.
 * Renders on demand: ~60 fps while the intro plays, ~30 fps at rest,
 * and not at all when the hero is off screen, the tab is hidden, or motion is reduced.
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import GatewayCore, { seeded } from "./gateway-core";
import Fragments from "./gateway-fragments";
import type { Signal } from "./signal";

function Driver({ signal, active, still }: { signal: Signal; active: boolean; still: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  const size = useThree((s) => s.size);

  useEffect(() => {
    if (!active) return;
    if (still) {
      // a few frames so instanced matrices and text textures settle, then stop
      let n = 0;
      const id = window.setInterval(() => { invalidate(); if (++n > 6) window.clearInterval(id); }, 120);
      return () => window.clearInterval(id);
    }
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      if (now - last < (signal.playing ? 15 : 32)) return;
      last = now;
      invalidate();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, still, invalidate, signal, size]);

  return null;
}

/** Keeps the gateway centred on the portrait, whatever the viewport does. */
function Rig({ signal }: { signal: Signal }) {
  const group = useRef<THREE.Group>(null);
  const smooth = useRef({ x: 0, y: 0 });
  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const { width: w, height: h } = state.size;
    const cam = state.camera as THREE.PerspectiveCamera;
    const unit = (2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))) / h;
    smooth.current.x += (signal.pointerX - smooth.current.x) * 0.06;
    smooth.current.y += (signal.pointerY - smooth.current.y) * 0.06;
    g.position.set((signal.anchorX - w / 2) * unit, (h / 2 - signal.anchorY) * unit + signal.scroll * 0.8, signal.scroll * 2.5);
    g.scale.setScalar(Math.max(0.001, signal.radius * unit * (1 + signal.scroll * 0.35)));
    // the gateway swings in at an angle and squares up as it locks
    const swing = 1 - signal.portal;
    g.rotation.set(swing * -0.5 - smooth.current.y * 0.07, swing * 0.75 + smooth.current.x * 0.1, swing * 0.3);
  });
  return (
    <group ref={group}>
      <GatewayCore signal={signal} />
    </group>
  );
}

const dustVertex = /* glsl */ `
  attribute float aSeed;
  uniform float uTime, uConverge, uDpr;
  uniform vec3 uCenter;
  varying float vA;
  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.12 + aSeed * 40.0) * 0.25;
    p.x += cos(uTime * 0.09 + aSeed * 70.0) * 0.2;
    // during convergence, particles spiral into the gateway and drift back out
    float pull = sin(clamp(uConverge, 0.0, 1.0) * 3.14159) * (0.35 + aSeed * 0.55);
    vec3 d = p - uCenter;
    float a = pull * 1.6;
    d.xy = mat2(cos(a), -sin(a), sin(a), cos(a)) * d.xy;
    p = uCenter + d * (1.0 - pull);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.0 + aSeed * 2.4) * uDpr * (10.0 / -mv.z);
    vA = 0.2 + 0.6 * fract(aSeed * 13.0);
  }
`;
const dustFragment = /* glsl */ `
  uniform float uOpacity;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vA * uOpacity;
    gl_FragColor = vec4(vec3(0.66, 0.52, 1.0), a);
  }
`;

function Dust({ signal, count }: { signal: Signal; count: number }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const r = seeded(1234);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos.set([(r() - 0.5) * 18, (r() - 0.5) * 11, -r() * 9 + 2], i * 3);
      seed[i] = r();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uConverge: { value: 0 }, uDpr: { value: 1 }, uOpacity: { value: 0 }, uCenter: { value: new THREE.Vector3() } }),
    [],
  );
  useFrame((state) => {
    const u = material.current?.uniforms;
    if (!u) return;
    const cam = state.camera as THREE.PerspectiveCamera;
    const unit = (2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))) / state.size.height;
    u.uTime.value = state.clock.elapsedTime;
    u.uConverge.value = signal.converge;
    u.uDpr.value = state.viewport.dpr;
    u.uOpacity.value = signal.spark * (1 - signal.settle * 0.35);
    u.uCenter.value.set((signal.anchorX - state.size.width / 2) * unit, (state.size.height / 2 - signal.anchorY) * unit, 0);
  });
  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material} uniforms={uniforms} vertexShader={dustVertex} fragmentShader={dustFragment}
        transparent depthWrite={false} blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export type GatewaySceneProps = {
  signal: Signal;
  active: boolean;
  still: boolean;
  onLost: () => void;
};

export default function GatewayScene({ signal, active, still, onLost }: GatewaySceneProps) {
  // Cap resolution harder on small or low-memory machines.
  const [maxDpr, dust] = useMemo(() => {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const modest = window.innerWidth < 900 || (nav.deviceMemory ?? 8) < 8;
    return modest ? [1.25, 420] : [1.5, 900];
  }, []);

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, maxDpr]}
      camera={{ position: [0, 0, 10], fov: 40, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", stencil: false }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onLost(); }, { once: true });
      }}
      // the canvas is decorative; pointer input is read by the hero itself
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[2, 4, 6]} intensity={1.3} color="#ecd9ff" />
      <pointLight position={[-5, 1, 2]} intensity={55} color="#9333ea" />
      <pointLight position={[5, -2, 3]} intensity={45} color="#c062f7" />
      <Driver signal={signal} active={active} still={still} />
      <Dust signal={signal} count={dust} />
      <Rig signal={signal} />
      <Fragments signal={signal} />
    </Canvas>
  );
}
