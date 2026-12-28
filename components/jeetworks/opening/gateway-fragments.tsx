"use client";

/**
 * Seven working structures that orbit the gateway. Each one behaves like the thing it names:
 * attention weights shift, retrieval links a query to its nearest vectors, tokens stream, etc.
 */

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { seeded } from "./gateway-core";
import type { Signal } from "./signal";

const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const ease = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const FONT = '"Archivo Variable", Arial, sans-serif';

/* ───────── text is painted to a texture so it has depth and needs no font download at runtime ───────── */

function useCanvasTexture(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const [texture] = useState(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let alive = true;
    const paint = () => {
      if (!alive) return;
      const c = (texture.image as HTMLCanvasElement).getContext("2d")!;
      c.clearRect(0, 0, width, height);
      draw(c);
      texture.needsUpdate = true;
      invalidate();
    };
    paint();
    document.fonts?.load(`600 40px ${FONT}`).then(paint).catch(() => {});
    return () => { alive = false; };
  }, [texture, width, height, draw, invalidate]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Label({ title, detail, y }: { title: string; detail: string; y: number }) {
  const draw = useMemo(() => (c: CanvasRenderingContext2D) => {
    c.textAlign = "center";
    c.fillStyle = "#f4f1fa";
    c.font = `600 46px ${FONT}`;
    c.fillText(title, 320, 58);
    c.fillStyle = "#a996d8";
    c.font = `400 31px ${FONT}`;
    c.fillText(detail, 320, 108);
  }, [title, detail]);
  const map = useCanvasTexture(640, 140, draw);
  return (
    <mesh position={[0, y, 0]} name="label">
      <planeGeometry args={[2.1, 0.46]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} />
    </mesh>
  );
}

const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;

/* ───────── LLM: an attention matrix whose weights keep re-distributing ───────── */
function Attention() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colour = useMemo(() => new THREE.Color(), []);
  useFrame((s) => {
    const m = mesh.current;
    if (!m) return;
    const head = (s.clock.elapsedTime * 2.2) % 8;
    for (let i = 0; i < 64; i++) {
      const x = i % 8, y = Math.floor(i / 8);
      const causal = x <= y;
      const w = causal ? Math.pow(0.5 + 0.5 * Math.sin(x * 2.1 + y * 1.3 + s.clock.elapsedTime * 1.7), 2) : 0;
      dummy.position.set((x - 3.5) * 0.135, (3.5 - y) * 0.135, w * 0.12);
      dummy.scale.set(1, 1, 0.3 + w * 4);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      colour.setRGB(0.09, 0.04, 0.2).lerp(new THREE.Color("#c4a1ff"), causal ? w * (Math.abs(y - head) < 1 ? 1 : 0.6) : 0);
      m.setColorAt(i, colour);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, 64]} frustumCulled={false}>
      <boxGeometry args={[0.1, 0.1, 0.045]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

/* ───────── Vector database: an embedding cloud; a query lights its nearest neighbours ───────── */
function VectorStore() {
  const { cloud, links, points } = useMemo(() => {
    const r = seeded(99);
    const points = Array.from({ length: 150 }, () => {
      const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(0.25 + r() * 0.38);
      return v;
    });
    const links = new THREE.BufferGeometry();
    links.setAttribute("position", new THREE.BufferAttribute(new Float32Array(5 * 2 * 3), 3));
    return { cloud: new THREE.BufferGeometry().setFromPoints(points), links, points };
  }, []);
  useEffect(() => () => { cloud.dispose(); links.dispose(); }, [cloud, links]);
  const query = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);
  const last = useRef(-1);
  useFrame((s) => {
    if (group.current) group.current.rotation.y = s.clock.elapsedTime * 0.25;
    const step = Math.floor(s.clock.elapsedTime / 1.4);
    if (step === last.current) return;
    last.current = step;
    const q = points[(step * 37) % points.length];
    query.current?.position.copy(q);
    const near = [...points].sort((a, b) => a.distanceToSquared(q) - b.distanceToSquared(q)).slice(1, 6);
    const pos = links.attributes.position as THREE.BufferAttribute;
    near.forEach((n, i) => { pos.setXYZ(i * 2, q.x, q.y, q.z); pos.setXYZ(i * 2 + 1, n.x, n.y, n.z); });
    pos.needsUpdate = true;
  });
  return (
    <group ref={group}>
      <points geometry={cloud}>
        <pointsMaterial color="#9b7cf0" size={2.4} sizeAttenuation={false} {...additive} />
      </points>
      <lineSegments geometry={links} frustumCulled={false}>
        <lineBasicMaterial color="#e3d4ff" {...additive} />
      </lineSegments>
      <mesh ref={query}>
        <sphereGeometry args={[0.04, 10, 10]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh>
        <boxGeometry args={[1.1, 1.1, 1.1]} />
        <meshBasicMaterial color="#6d46d6" wireframe opacity={0.09} {...additive} />
      </mesh>
    </group>
  );
}

/* ───────── RAG: document pages in an index; retrieved passages slide out toward the model ───────── */
function Retrieval() {
  const pages = useRef<THREE.Group>(null);
  useFrame((s) => {
    pages.current?.children.forEach((page, i) => {
      const t = (s.clock.elapsedTime * 0.45 + i * 0.2) % 1;
      const out = i === 1 || i === 3 ? Math.sin(t * Math.PI) : 0;
      page.position.x = -0.18 + i * 0.075 + out * 0.42;
    });
  });
  return (
    <group rotation={[0.1, -0.55, 0]}>
      <group ref={pages}>
        {Array.from({ length: 5 }, (_, i) => (
          <group key={i} position={[0, 0.16 - i * 0.08, -i * 0.13]}>
            <mesh>
              <planeGeometry args={[0.62, 0.8]} />
              <meshStandardMaterial color="#44245f" emissive="#24083f" metalness={0.4} roughness={0.2} transparent opacity={0.55} side={THREE.DoubleSide} />
            </mesh>
            {Array.from({ length: 6 }, (_, l) => (
              <mesh key={l} position={[-0.03 - ((l * 7 + i) % 3) * 0.025, 0.27 - l * 0.105, 0.004]}>
                <planeGeometry args={[0.44 - ((l * 7 + i) % 3) * 0.05, 0.022]} />
                <meshBasicMaterial color={l === 2 && (i === 1 || i === 3) ? "#e9dcff" : "#7256bd"} transparent opacity={0.8} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

/* ───────── AI agents: a planner delegating to tool nodes and collecting results ───────── */
function Agents() {
  const nodes = useMemo(
    () => [0, 1, 2].map((i) => {
      const a = Math.PI / 2 + (i * Math.PI * 2) / 3;
      return new THREE.Vector3(Math.cos(a) * 0.55, Math.sin(a) * 0.5, 0);
    }),
    [],
  );
  const lines = useMemo(
    () => new THREE.BufferGeometry().setFromPoints(
      nodes.flatMap((n, i) => [new THREE.Vector3(), n, n, nodes[(i + 1) % 3]]),
    ),
    [nodes],
  );
  useEffect(() => () => lines.dispose(), [lines]);
  const core = useRef<THREE.Mesh>(null);
  const messages = useRef<THREE.Group>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (core.current) core.current.rotation.set(t * 0.5, t * 0.7, 0);
    messages.current?.children.forEach((m, i) => {
      const k = (t * 0.55 + i / 3) % 1;
      m.position.copy(nodes[i]).multiplyScalar(k < 0.5 ? k * 2 : 2 - k * 2);
    });
  });
  return (
    <group>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color="#7c4ee8" opacity={0.6} {...additive} />
      </lineSegments>
      <mesh ref={core}>
        <octahedronGeometry args={[0.19]} />
        <meshStandardMaterial color="#c4a1ff" emissive="#5b21b6" metalness={0.6} roughness={0.2} flatShading />
      </mesh>
      {nodes.map((n, i) => (
        <mesh key={i} position={n} rotation={[0.5, 0.6, 0]}>
          <tetrahedronGeometry args={[0.13]} />
          <meshStandardMaterial color="#8b6ad8" emissive="#35136f" metalness={0.7} roughness={0.25} flatShading />
        </mesh>
      ))}
      <group ref={messages}>
        {nodes.map((_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ───────── Neural network: layered forward pass ───────── */
function Network() {
  const LAYERS = [3, 5, 5, 2];
  const { nodes, wires, layerOf } = useMemo(() => {
    const nodes: THREE.Vector3[] = [];
    const layerOf: number[] = [];
    const byLayer = LAYERS.map((n, l) =>
      Array.from({ length: n }, (_, i) => {
        const v = new THREE.Vector3((l - 1.5) * 0.38, (i - (n - 1) / 2) * 0.23, 0);
        nodes.push(v);
        layerOf.push(l);
        return v;
      }),
    );
    const segs = byLayer.slice(0, -1).flatMap((layer, l) => layer.flatMap((a) => byLayer[l + 1].flatMap((b) => [a, b])));
    return { nodes, layerOf, wires: new THREE.BufferGeometry().setFromPoints(segs) };
  }, []);
  useEffect(() => () => wires.dispose(), [wires]);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((s) => {
    const m = mesh.current;
    if (!m) return;
    const wave = (s.clock.elapsedTime * 2.4) % 5;
    nodes.forEach((n, i) => {
      dummy.position.copy(n);
      dummy.scale.setScalar(1 + Math.max(0, 1 - Math.abs(layerOf[i] - wave)) * 1.1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <group rotation={[0, 0.3, 0]}>
      <lineSegments geometry={wires}>
        <lineBasicMaterial color="#6d46d6" opacity={0.38} {...additive} />
      </lineSegments>
      <instancedMesh ref={mesh} args={[undefined, undefined, nodes.length]} frustumCulled={false}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshBasicMaterial color="#e6d9ff" toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/* ───────── Inference: tokens generated one after another through a model slab ───────── */
function Inference() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((s) => {
    const m = mesh.current;
    if (!m) return;
    for (let i = 0; i < 14; i++) {
      const k = (s.clock.elapsedTime * 0.22 + i / 14) % 1;
      const out = k > 0.5;
      dummy.position.set((k - 0.5) * 1.6, Math.sin(k * Math.PI * 2) * 0.09, 0);
      dummy.scale.set(out ? 0.6 + (i % 4) * 0.28 : 0.4, out ? 1 : 0.5, 1);
      dummy.scale.multiplyScalar(Math.min(1, Math.sin(k * Math.PI) * 3));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <group rotation={[0.15, -0.35, 0]}>
      <instancedMesh ref={mesh} args={[undefined, undefined, 14]} frustumCulled={false}>
        <boxGeometry args={[0.09, 0.07, 0.07]} />
        <meshBasicMaterial color="#c9adff" toneMapped={false} />
      </instancedMesh>
      <mesh>
        <boxGeometry args={[0.16, 0.66, 0.5]} />
        <meshStandardMaterial color="#3b2580" emissive="#22095c" metalness={0.5} roughness={0.12} transparent opacity={0.55} />
      </mesh>
      {[0.3, -0.3].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[0.19, 0.012, 0.53]} />
          <meshBasicMaterial color="#a855f7" />
        </mesh>
      ))}
    </group>
  );
}

/* ───────── Python: a glass slab etched with a retrieval function ───────── */
function PythonSlab() {
  const draw = useMemo(() => (c: CanvasRenderingContext2D) => {
    c.font = '30px ui-monospace, Menlo, Consolas, monospace';
    const rows: [string, string][][] = [
      [["def ", "#b388ff"], ["retrieve", "#ffffff"], ["(query, k=4):", "#d8ccf5"]],
      [["    vector = ", "#d8ccf5"], ["embed", "#ffffff"], ["(query)", "#d8ccf5"]],
      [["    return ", "#b388ff"], ["index.search(vector, k)", "#d8ccf5"]],
    ];
    rows.forEach((row, i) => {
      let x = 26;
      row.forEach(([text, fill]) => { c.fillStyle = fill; c.fillText(text, x, 58 + i * 52); x += c.measureText(text).width; });
    });
  }, []);
  const map = useCanvasTexture(640, 200, draw);
  return (
    <group rotation={[0.05, 0.3, 0]}>
      <mesh>
        <boxGeometry args={[1.62, 0.56, 0.05]} />
        <meshStandardMaterial color="#1b1038" emissive="#24105a" metalness={0.6} roughness={0.15} transparent opacity={0.75} />
      </mesh>
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[1.56, 0.4875]} />
        <meshBasicMaterial map={map} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ───────── layout: positions are fractions of the hero, so composition holds at any size ───────── */

type Place = [x: number, y: number];
type Fragment = {
  key: string; title: string; detail: string; Body: () => React.JSX.Element;
  wide: [Place, Place]; // [during intro, resting in hero]
  tall: [Place, Place];
  z: number; hideTall?: boolean;
};

const FRAGMENTS: Fragment[] = [
  { key: "llm", title: "LLMs", detail: "attention over context", Body: Attention, wide: [[0.17, 0.26], [0.485, 0.19]], tall: [[0.2, 0.17], [0.11, 0.17]], z: -0.4 },
  { key: "rag", title: "RAG", detail: "retrieve, then generate", Body: Retrieval, wide: [[0.14, 0.63], [0.94, 0.49]], tall: [[0.18, 0.72], [0.1, 0.4]], z: 0.3 },
  { key: "agents", title: "AI agents", detail: "plan, act, observe", Body: Agents, wide: [[0.33, 0.83], [0.43, 0.8]], tall: [[0.3, 0.87], [0.9, 0.4]], z: -0.8, hideTall: true },
  { key: "nn", title: "Neural networks", detail: "forward pass", Body: Network, wide: [[0.83, 0.25], [0.915, 0.22]], tall: [[0.78, 0.15], [0.88, 0.17]], z: -0.2 },
  { key: "vdb", title: "Vector database", detail: "nearest neighbours", Body: VectorStore, wide: [[0.86, 0.66], [0.13, 0.19]], tall: [[0.82, 0.7], [0.9, 0.3]], z: 0.2, hideTall: true },
  { key: "inf", title: "Inference", detail: "token by token", Body: Inference, wide: [[0.66, 0.85], [0.31, 0.19]], tall: [[0.73, 0.86], [0.5, 0.08]], z: -0.6, hideTall: true },
  { key: "py", title: "Python", detail: "the working language", Body: PythonSlab, wide: [[0.5, 0.13], [0.36, 0.92]], tall: [[0.5, 0.57], [0.5, 0.5]], z: -0.5, hideTall: true },
];

export default function Fragments({ signal }: { signal: Signal }) {
  const groups = useRef<(THREE.Group | null)[]>([]);

  /* during convergence every structure sends a beam, with a packet on it, into the core */
  const { beams, packets } = useMemo(() => {
    const make = (vertices: number) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(vertices * 3), 3));
      return g;
    };
    return { beams: make(FRAGMENTS.length * 2), packets: make(FRAGMENTS.length) };
  }, []);
  useEffect(() => () => { beams.dispose(); packets.dispose(); }, [beams, packets]);
  const beamMaterial = useRef<THREE.LineBasicMaterial>(null);
  const packetMaterial = useRef<THREE.PointsMaterial>(null);
  const core = useMemo(() => new THREE.Vector3(), []);
  const point = useMemo(() => new THREE.Vector3(), []);
  useFrame((state) => {
    const { width: w, height: h } = state.size;
    const camZ = state.camera.position.z;
    const unit = (2 * camZ * Math.tan(THREE.MathUtils.degToRad((state.camera as THREE.PerspectiveCamera).fov / 2))) / h;
    const tall = w < 900;
    const size = (tall ? Math.min(w / 5.6, h / 10) : Math.min(w / 12.5, h / 7)) * unit;
    FRAGMENTS.forEach((f, i) => {
      const g = groups.current[i];
      if (!g) return;
      const [from, to] = tall ? f.tall : f.wide;
      const born = ease((signal.fragments - i * 0.07) / 0.5);
      const pull = Math.sin(clamp(signal.converge, 0, 1) * Math.PI); // lean into the core and back out
      let x = lerp(from[0], to[0], signal.settle) * w;
      let y = lerp(from[1], to[1], signal.settle) * h;
      x = lerp(x, signal.anchorX, pull * 0.22);
      y = lerp(y, signal.anchorY, pull * 0.22);
      const z = lerp(-9, lerp(f.z, 0.5, signal.settle), born); // at rest, always in front of the rings
      const k = (camZ - z) / camZ; // keep the on-screen position correct at any depth
      const t = state.clock.elapsedTime;
      g.position.set(
        (x - w / 2) * unit * k + Math.sin(t * 0.4 + i * 2) * 0.04 + signal.pointerX * 0.07 * (1 + f.z),
        (h / 2 - y) * unit * k + Math.cos(t * 0.5 + i) * 0.05 + signal.pointerY * 0.05 * (1 + f.z) + signal.scroll * 2,
        z,
      );
      const rest = 1 - signal.settle * (tall ? 0.42 : 0.24);
      // short landscape screens have no clear band above the name
      const squeezed = !tall && h < 760 && (f.key === "vdb" || f.key === "inf");
      const hidden = (tall && f.hideTall) || squeezed ? 1 - signal.settle : 1;
      // at rest, only the structures with clear space keep their captions
      const caption = g.getObjectByName("label");
      if (caption) caption.visible = born > 0.6 && !(tall && signal.settle > 0.3) && !(f.key === "py" && signal.settle > 0.5);
      const crowd = f.key === "py" && !tall ? 1 - signal.settle : 1;
      g.scale.setScalar(Math.max(0.0001, born * size * rest * hidden * crowd));
      g.visible = born > 0.001 && hidden * crowd > 0.02;

      core.set((signal.anchorX - w / 2) * unit, (h / 2 - signal.anchorY) * unit, 0);
      const from3 = g.visible ? g.position : core;
      (beams.attributes.position as THREE.BufferAttribute).setXYZ(i * 2, from3.x, from3.y, from3.z);
      (beams.attributes.position as THREE.BufferAttribute).setXYZ(i * 2 + 1, core.x, core.y, core.z);
      point.lerpVectors(from3, core, (t * 0.9 + i * 0.29) % 1);
      (packets.attributes.position as THREE.BufferAttribute).setXYZ(i, point.x, point.y, point.z);
    });
    beams.attributes.position.needsUpdate = true;
    packets.attributes.position.needsUpdate = true;
    const feed = Math.min(1, signal.converge * 2.5) * (1 - signal.reveal);
    if (beamMaterial.current) beamMaterial.current.opacity = feed * 0.4;
    if (packetMaterial.current) packetMaterial.current.opacity = feed;
  });

  return (
    <>
      <lineSegments geometry={beams} frustumCulled={false}>
        <lineBasicMaterial ref={beamMaterial} color="#8b5cf6" opacity={0} {...additive} />
      </lineSegments>
      <points geometry={packets} frustumCulled={false}>
        <pointsMaterial ref={packetMaterial} color="#f1e9ff" size={5} sizeAttenuation={false} opacity={0} {...additive} />
      </points>
      {FRAGMENTS.map((f, i) => (
        <group key={f.key} ref={(el) => { groups.current[i] = el; }} visible={false}>
          <f.Body />
          <Label title={f.title} detail={f.detail} y={f.key === "py" ? -0.55 : -0.82} />
        </group>
      ))}
    </>
  );
}
