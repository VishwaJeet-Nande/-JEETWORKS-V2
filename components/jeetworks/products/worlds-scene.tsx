"use client";

/**
 * One particle structure that travels through every product.
 * All six shapes are uploaded once; the GPU morphs between them, so scrolling costs
 * two draw calls and no per-frame work on the CPU.
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export type WorldSignal = {
  stage: number; // 0 = heading, 1..5 = products, fractional while travelling
  pointerX: number;
  pointerY: number;
  pulse: number; // click ripple, 1 -> 0
};

const ROWS = 20;
const COLS = 70;
const COUNT = ROWS * COLS;
const TAU = Math.PI * 2;

type Shape = (row: number, col: number, u: number, v: number) => [number, number, number];

/* Every shape keeps neighbours in a row next to each other, so the same line indices work for all. */
const SHAPES: Shape[] = [
  // heading: a corridor of rings receding into the dark
  (r, _c, u) => {
    const radius = 3.4 + (r % 3) * 0.25;
    return [Math.cos(u * TAU) * radius * 1.35, Math.sin(u * TAU) * radius * 0.82, 1.5 - r * 0.62];
  },
  // Curion AI: a sphere of reasoning
  (_r, _c, u, v) => {
    const phi = 0.12 + v * (Math.PI - 0.24);
    const theta = u * TAU + v * 2.4;
    const rad = 3.35 + Math.sin(theta * 3 + phi * 5) * 0.16;
    return [rad * Math.sin(phi) * Math.cos(theta), rad * Math.cos(phi), rad * Math.sin(phi) * Math.sin(theta)];
  },
  // Field Sales AI: stacked voice waveforms
  (r, _c, u, v) => {
    const x = (u - 0.5) * 13;
    const envelope = Math.exp(-Math.pow((u - 0.5) * 3.1, 2));
    const y = (v - 0.5) * 6.2 + Math.sin(u * 38 + r * 0.9) * Math.sin(u * 11 + r) * 1.35 * envelope;
    return [x, y, (v - 0.5) * 3.5];
  },
  // The Urban Pick: a gallery of floating frames
  (r, _c, u) => {
    const i = r % 5, layer = Math.floor(r / 5);
    const w = 0.78 - layer * 0.07, h = 1.22 - layer * 0.11;
    const p = u * 4;
    const x = p < 1 ? -w + p * 2 * w : p < 2 ? w : p < 3 ? w - (p - 2) * 2 * w : -w;
    const y = p < 1 ? h : p < 2 ? h - (p - 1) * 2 * h : p < 3 ? -h : -h + (p - 3) * 2 * h;
    return [(i - 2) * 2.15 + x, y + Math.sin(i * 1.7) * 0.55, -Math.abs(i - 2) * 0.7 - layer * 0.35];
  },
  // ACS: a woven campus lattice
  (r, _c, u) => {
    const lane = ((r % 10) - 4.5) * 0.74;
    const along = (u - 0.5) * 7.2;
    return r < 10
      ? [along * 1.35, lane, Math.sin(u * TAU + r) * 0.22]
      : [lane * 1.35, along * 0.95, Math.cos(u * TAU + r) * 0.22];
  },
  // LifeLink: terrain of a city map with response ridges
  (_r, _c, u, v) => {
    const x = (u - 0.5) * 11;
    const z = (v - 0.5) * 7;
    const hill = Math.sin(x * 0.9 + z * 0.7) * 0.22 + Math.cos(z * 1.6 - x * 0.4) * 0.16;
    const ridge = Math.exp(-Math.pow(z - Math.sin(x * 0.8) * 1.4, 2) * 5) * 0.75;
    return [x, -2.1 + hill + ridge + (v - 0.5) * -1.4, z - 0.5];
  },
];

const COLORS = ["#8b5cf6", "#b07cff", "#7f9dff", "#d9a9a0", "#72d6c9", "#ff6f9f"].map((c) => new THREE.Color(c));

const vertex = /* glsl */ `
  attribute vec3 s1, s2, s3, s4, s5;
  attribute float aSeed;
  uniform float uStage, uTime, uPulse, uSize, uDpr;
  varying float vGlow;

  vec3 shape(float i) {
    if (i < 0.5) return position;
    if (i < 1.5) return s1;
    if (i < 2.5) return s2;
    if (i < 3.5) return s3;
    if (i < 4.5) return s4;
    return s5;
  }

  void main() {
    float a = floor(uStage);
    float f = fract(uStage);
    // each particle leaves at its own moment and swirls on the way over
    float t = smoothstep(0.0, 1.0, clamp(f * 1.5 - aSeed * 0.5, 0.0, 1.0));
    vec3 p = mix(shape(a), shape(min(a + 1.0, 5.0)), t);
    float burst = sin(t * 3.14159);
    float ang = burst * (1.2 + aSeed);
    p.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p.xz;
    p += normalize(p + 0.001) * burst * aSeed * 0.9;
    p.y += sin(uTime * 0.7 + aSeed * 30.0) * 0.035;
    // click ripple
    float ring = exp(-pow(length(p.xy) - (1.0 - uPulse) * 7.0, 2.0) * 2.5) * uPulse;
    p.z += ring * 1.3;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uDpr * (0.6 + aSeed) * (9.0 / -mv.z);
    vGlow = 0.35 + 0.45 * aSeed + ring + burst * 0.3;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity, uRound;
  varying float vGlow;
  void main() {
    float a = uRound > 0.5 ? smoothstep(0.5, 0.05, length(gl_PointCoord - 0.5)) : 1.0;
    gl_FragColor = vec4(uColor * (0.7 + vGlow * 0.6), a * uOpacity * vGlow);
  }
`;

function Field({ signal }: { signal: WorldSignal }) {
  const group = useRef<THREE.Group>(null);
  const smooth = useRef({ stage: 0, x: 0, y: 0 });

  const { points, lines } = useMemo(() => {
    const arrays = SHAPES.map(() => new Float32Array(COUNT * 3));
    const seeds = new Float32Array(COUNT);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        seeds[i] = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
        SHAPES.forEach((shape, s) => arrays[s].set(shape(r, c, c / (COLS - 1), r / (ROWS - 1)), i * 3));
      }
    }
    const points = new THREE.BufferGeometry();
    points.setAttribute("position", new THREE.BufferAttribute(arrays[0], 3));
    for (let s = 1; s < 6; s++) points.setAttribute(`s${s}`, new THREE.BufferAttribute(arrays[s], 3));
    points.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const lines = points.clone();
    const index: number[] = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS - 1; c++) index.push(r * COLS + c, r * COLS + c + 1);
    lines.setIndex(index);
    return { points, lines };
  }, []);
  useEffect(() => () => { points.dispose(); lines.dispose(); }, [points, lines]);

  const materials = useMemo(() => {
    const make = (opacity: number, size: number, round: number) =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uStage: { value: 0 }, uTime: { value: 0 }, uPulse: { value: 0 }, uSize: { value: size },
          uDpr: { value: 1 }, uColor: { value: new THREE.Color() }, uOpacity: { value: opacity }, uRound: { value: round },
        },
      });
    return { dots: make(1, 3.4, 1), strands: make(0.34, 1, 0) };
  }, []);
  useEffect(() => () => { materials.dots.dispose(); materials.strands.dispose(); }, [materials]);

  useFrame((state, delta) => {
    const s = smooth.current;
    const k = 1 - Math.exp(-delta * 7);
    s.stage += (signal.stage - s.stage) * k;
    s.x += (signal.pointerX - s.x) * k * 0.6;
    s.y += (signal.pointerY - s.y) * k * 0.6;
    signal.pulse = Math.max(0, signal.pulse - delta * 0.8);
    const a = Math.floor(s.stage);
    for (const m of [materials.dots, materials.strands]) {
      const u = m.uniforms;
      u.uStage.value = s.stage;
      u.uTime.value = state.clock.elapsedTime;
      u.uPulse.value = signal.pulse;
      u.uDpr.value = state.viewport.dpr;
      (u.uColor.value as THREE.Color).lerpColors(COLORS[Math.min(a, 5)], COLORS[Math.min(a + 1, 5)], s.stage - a);
    }
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    // sits behind the product visual (right of centre) once the heading has passed
    g.position.x = Math.min(1, s.stage) * Math.min(2.2, state.viewport.width * 0.16);
    const spin = Math.max(0, 1 - Math.abs(s.stage - 1)); // only the sphere turns continuously
    g.rotation.y = s.x * 0.22 + Math.sin(t * 0.16) * 0.14 + spin * t * 0.09;
    g.rotation.x = -s.y * 0.12 + Math.max(0, s.stage - 4) * 0.34;
  });

  return (
    <group ref={group}>
      <points geometry={points} material={materials.dots} frustumCulled={false} />
      <lineSegments geometry={lines} material={materials.strands} frustumCulled={false} />
    </group>
  );
}

/** Renders only while the section is on screen: ~60 fps while travelling, ~30 fps at rest. */
function Driver({ signal, active }: { signal: WorldSignal; active: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!active) return;
    let raf = 0, last = 0, previous = -1;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const moving = Math.abs(signal.stage - previous) > 0.001 || signal.pulse > 0;
      if (now - last < (moving ? 15 : 32)) return;
      last = now;
      previous = signal.stage;
      invalidate();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, invalidate, signal]);
  return null;
}

export default function WorldsScene({ signal, active }: { signal: WorldSignal; active: boolean }) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.35]}
      camera={{ position: [0, 0, 9], fov: 46 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance", stencil: false, depth: false }}
      style={{ pointerEvents: "none" }}
    >
      <Driver signal={signal} active={active} />
      <Field signal={signal} />
    </Canvas>
  );
}
