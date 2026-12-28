"use client";

/** The gateway itself. Authored with an outer radius of 1; the parent scales it to the portrait. */

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Signal } from "./signal";

const clamp = THREE.MathUtils.clamp;
const ease = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

/** Deterministic pseudo-random, so the structure is identical on every visit. */
export const seeded = (seed: number) => {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

/* ───────── Segmented architectural ring: one instanced draw call per ring ───────── */

function SegmentRing({
  signal, count, radius, size, z, speed, delay, color, emissive,
}: {
  signal: Signal; count: number; radius: number; size: [number, number, number];
  z: number; speed: number; delay: number; color: string; emissive: string;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const origins = useMemo(() => {
    const r = seeded(count * 31 + 7);
    return Array.from({ length: count }, () => ({
      x: (r() - 0.5) * 6, y: (r() - 0.5) * 5, z: (r() - 0.5) * 6, spin: r() * 6, lag: r() * 0.35,
    }));
  }, [count]);

  useFrame((state) => {
    const m = mesh.current;
    if (!m) return;
    const turn = state.clock.elapsedTime * speed;
    for (let i = 0; i < count; i++) {
      const o = origins[i];
      const t = ease((signal.portal - delay - o.lag * 0.5) / (1 - delay - 0.18));
      const a = (i / count) * Math.PI * 2 + turn;
      const k = 1 - t;
      dummy.position.set(Math.cos(a) * radius + o.x * k, Math.sin(a) * radius + o.y * k, z + o.z * k);
      dummy.rotation.set(k * o.spin, k * o.spin * 0.6, a + Math.PI / 2);
      // Every sixth block sits proud of the ring, which reads as machined architecture.
      const proud = i % 6 === 0 ? 1.9 : 1;
      dummy.scale.set(t, t * proud, t * proud);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} emissive={emissive} metalness={0.85} roughness={0.28} />
    </instancedMesh>
  );
}

/* ───────── Orbital rings that draw themselves, each carrying a bright node ───────── */

function Orbit({
  signal, radius, tilt, speed, delay, color, opacity,
}: {
  signal: Signal; radius: number; tilt: [number, number, number];
  speed: number; delay: number; color: string; opacity: number;
}) {
  const node = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => new THREE.TorusGeometry(radius, 0.0032, 4, 180), [radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const t = ease((signal.portal - delay) / (1 - delay));
    geometry.setDrawRange(0, Math.floor((geometry.index!.count * t) / 24) * 24);
    if (node.current) {
      const a = state.clock.elapsedTime * speed + radius * 4;
      node.current.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      node.current.scale.setScalar(t * (1 + signal.pulse));
    }
  });

  return (
    <group rotation={tilt}>
      <mesh geometry={geometry}>
        <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={node}>
        <sphereGeometry args={[0.016, 10, 10]} />
        <meshBasicMaterial color="#efe6ff" toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ───────── Receding hexagonal frames: the depth behind the doorway ───────── */

function Tunnel({ signal }: { signal: Signal }) {
  const group = useRef<THREE.Group>(null);
  const frames = useMemo(
    () => Array.from({ length: 7 }, (_, i) => {
      const pts = Array.from({ length: 7 }, (_, j) => {
        const a = (j / 6) * Math.PI * 2 + i * 0.13;
        const r = 1.02 - i * 0.045;
        return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, -0.45 - i * 0.55);
      });
      const material = new THREE.LineBasicMaterial({
        color: "#8b5cf6", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), material);
    }),
    [],
  );
  useEffect(() => () => frames.forEach((f) => { f.geometry.dispose(); (f.material as THREE.Material).dispose(); }), [frames]);

  useFrame((state) => {
    frames.forEach((frame, i) => {
      const t = ease((signal.portal - i * 0.07) / 0.5);
      const travel = Math.sin(state.clock.elapsedTime * 1.3 - i * 0.8) * 0.5 + 0.5;
      (frame.material as THREE.LineBasicMaterial).opacity = t * (0.34 - i * 0.032) * (0.55 + travel * 0.45);
      frame.scale.setScalar(0.6 + t * 0.4);
    });
  });

  return <group ref={group}>{frames.map((f, i) => <primitive key={i} object={f} />)}</group>;
}

/* ───────── Energy membrane and shockwave (one cheap shader, replaces post-processing) ───────── */

const discVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const discFragment = /* glsl */ `
  uniform float uTime, uPortal, uPulse, uSpark, uDim;
  varying vec2 vUv;
  void main() {
    float d = length(vUv) * 1.9;                 // 1.0 == gateway radius
    float a = atan(vUv.y, vUv.x);
    float swirl = sin(a * 3.0 + d * 9.0 - uTime * 0.9) * sin(a * 5.0 - d * 6.0 + uTime * 0.6);
    float membrane = smoothstep(1.0, 0.15, d) * (0.13 + 0.07 * swirl) * uPortal;
    float waves = pow(0.5 + 0.5 * sin(d * 26.0 - uTime * 3.2), 9.0) * smoothstep(1.0, 0.3, d) * 0.12 * uPortal;
    float rim = exp(-abs(d - 0.93) * 15.0) * 0.38 * uPortal;
    float shockR = 0.15 + (1.0 - uPulse) * 1.7;
    float shock = exp(-abs(d - shockR) * 20.0) * uPulse;
    // the first signal in the void: a hot point with a thin horizontal flare
    float point = exp(-d * 24.0) * 1.5 + exp(-abs(vUv.y) * 190.0) * exp(-abs(vUv.x) * 4.5) * 0.8;
    point *= uSpark * (1.0 - smoothstep(0.1, 0.6, uPortal)) * (0.82 + 0.18 * sin(uTime * 9.0));
    float e = (membrane + waves + rim) * uDim + shock + point;
    e *= smoothstep(1.0, 0.8, length(vUv));      // never show the plane's edge
    vec3 col = mix(vec3(0.36, 0.12, 0.92), vec3(0.86, 0.76, 1.0), clamp(e * 0.9 - 0.2, 0.0, 1.0));
    gl_FragColor = vec4(col * e, e);
  }
`;

function Membrane({ signal }: { signal: Signal }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPortal: { value: 0 }, uPulse: { value: 0 }, uSpark: { value: 0 }, uDim: { value: 1 } }),
    [],
  );
  useFrame((state) => {
    const u = material.current?.uniforms;
    if (!u) return;
    u.uTime.value = state.clock.elapsedTime;
    u.uPortal.value = signal.portal;
    u.uPulse.value = signal.pulse;
    u.uSpark.value = signal.spark;
    u.uDim.value = 1 - signal.settle * 0.3;
  });
  return (
    <mesh position={[0, 0, -0.3]}>
      <planeGeometry args={[3.8, 3.8]} />
      <shaderMaterial
        ref={material} uniforms={uniforms} vertexShader={discVertex} fragmentShader={discFragment}
        transparent depthWrite={false} blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

/* ───────── Neural connections around the gateway, with signals travelling on them ───────── */

function NeuralWeb({ signal }: { signal: Signal }) {
  const { lines, pulses, nodes, edges } = useMemo(() => {
    const r = seeded(4211);
    const nodes = Array.from({ length: 56 }, (_, i) => {
      const a = (i / 56) * Math.PI * 2 + r() * 0.2;
      const d = 1.2 + r() * 0.75;
      return new THREE.Vector3(Math.cos(a) * d, Math.sin(a) * d, -0.2 - r() * 1.2);
    });
    const edges: [number, number][] = [];
    for (let i = 0; i < nodes.length; i++)
      for (let j = i + 1; j < nodes.length; j++)
        if (nodes[i].distanceTo(nodes[j]) < 0.62) edges.push([i, j]);
    const lines = new THREE.BufferGeometry().setFromPoints(edges.flatMap(([a, b]) => [nodes[a], nodes[b]]));
    const pulses = new THREE.BufferGeometry();
    pulses.setAttribute("position", new THREE.BufferAttribute(new Float32Array(18 * 3), 3));
    return { lines, pulses, nodes, edges };
  }, []);
  const nodeGeometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(nodes), [nodes]);
  useEffect(() => () => { lines.dispose(); pulses.dispose(); nodeGeometry.dispose(); }, [lines, pulses, nodeGeometry]);

  const lineMat = useRef<THREE.LineBasicMaterial>(null);
  const nodeMat = useRef<THREE.PointsMaterial>(null);
  const pulseMat = useRef<THREE.PointsMaterial>(null);
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = ease((signal.portal - 0.35) / 0.65);
    const calm = 1 - signal.settle * 0.45;
    lines.setDrawRange(0, Math.floor(edges.length * t) * 2);
    if (lineMat.current) lineMat.current.opacity = 0.2 * calm + signal.pulse * 0.4;
    if (nodeMat.current) nodeMat.current.opacity = t * 0.8 * calm;
    if (pulseMat.current) pulseMat.current.opacity = t * calm;
    const pos = pulses.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const [a, b] = edges[(i * 13) % edges.length];
      v.lerpVectors(nodes[a], nodes[b], (state.clock.elapsedTime * (0.35 + (i % 4) * 0.12) + i * 0.37) % 1);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true;
  });

  return (
    <group>
      <lineSegments geometry={lines}>
        <lineBasicMaterial ref={lineMat} color="#7c4ee8" transparent opacity={0} depthWrite={false} />
      </lineSegments>
      <points geometry={nodeGeometry}>
        <pointsMaterial ref={nodeMat} color="#a98bff" size={2.6} sizeAttenuation={false} transparent opacity={0} depthWrite={false} />
      </points>
      <points geometry={pulses} frustumCulled={false}>
        <pointsMaterial ref={pulseMat} color="#f1e9ff" size={3.2} sizeAttenuation={false} transparent opacity={0} depthWrite={false} />
      </points>
    </group>
  );
}

/* ───────── the core that the technical structures feed, opening at the reveal ───────── */

function Core({ signal }: { signal: Signal }) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const born = ease((signal.converge - 0.1) / 0.9);
    const t = state.clock.elapsedTime;
    g.visible = born > 0.001 && signal.reveal < 0.999;
    g.scale.setScalar(Math.max(0.001, born * (1 + signal.reveal * 2.6)));
    g.rotation.set(t * 0.3, t * 0.45, 0);
    g.children.forEach((child) => {
      const material = (child as THREE.Mesh).material as THREE.Material & { opacity: number };
      material.opacity = (child.userData.alpha as number) * (1 - signal.reveal);
    });
    inner.current?.scale.setScalar(1 + Math.sin(t * 6) * 0.05);
  });
  return (
    <group ref={group} visible={false}>
      <mesh userData={{ alpha: 0.55 }}>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshBasicMaterial color="#b794ff" wireframe transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={inner} userData={{ alpha: 0.95 }}>
        <icosahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#d6c2ff" emissive="#6d28d9" emissiveIntensity={1.4} metalness={0.5} roughness={0.2} flatShading transparent />
      </mesh>
    </group>
  );
}

export default function GatewayCore({ signal }: { signal: Signal }) {
  return (
    <>
      <Membrane signal={signal} />
      <Core signal={signal} />
      <Tunnel signal={signal} />
      <SegmentRing signal={signal} count={84} radius={1} size={[0.052, 0.05, 0.09]} z={0} speed={0.035} delay={0} color="#6a3a9a" emissive="#2b0650" />
      <SegmentRing signal={signal} count={132} radius={1.13} size={[0.03, 0.014, 0.04]} z={-0.14} speed={-0.022} delay={0.14} color="#a879d8" emissive="#4a1280" />
      <SegmentRing signal={signal} count={42} radius={0.88} size={[0.085, 0.01, 0.03]} z={-0.2} speed={-0.06} delay={0.26} color="#b9a0ff" emissive="#4c1fb0" />
      <Orbit signal={signal} radius={1.065} tilt={[0, 0, 0]} speed={0.55} delay={0.05} color="#a855f7" opacity={0.95} />
      <Orbit signal={signal} radius={1.3} tilt={[1.08, 0.25, 0]} speed={-0.42} delay={0.3} color="#8b5cf6" opacity={0.55} />
      <Orbit signal={signal} radius={1.46} tilt={[1.22, -0.55, 0.4]} speed={0.3} delay={0.42} color="#7c3aed" opacity={0.45} />
      <NeuralWeb signal={signal} />
    </>
  );
}
