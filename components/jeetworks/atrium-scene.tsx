"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Stars, Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

function OrbitalStructure() {
  const group = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.045;
      group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.12) * 0.08;
    }
    if (ringA.current) ringA.current.rotation.z += delta * 0.08;
    if (ringB.current) ringB.current.rotation.x -= delta * 0.055;
  });

  return (
    <group ref={group} position={[1.45, 0.05, -1.8]}>
      <mesh>
        <icosahedronGeometry args={[1.28, 2]} />
        <meshStandardMaterial color="#181326" metalness={0.82} roughness={0.28} wireframe />
      </mesh>
      <mesh scale={0.72}>
        <icosahedronGeometry args={[1.28, 2]} />
        <meshStandardMaterial color="#8f66d9" emissive="#3a1c67" emissiveIntensity={0.65} metalness={0.7} roughness={0.24} />
      </mesh>
      <mesh ref={ringA} rotation={[0.9, 0.2, 0.2]}>
        <torusGeometry args={[1.85, 0.008, 8, 180]} />
        <meshBasicMaterial color="#b89aff" transparent opacity={0.8} />
      </mesh>
      <mesh ref={ringB} rotation={[1.2, 0.8, 0.8]}>
        <torusGeometry args={[2.08, 0.005, 8, 180]} />
        <meshBasicMaterial color="#6b7ce8" transparent opacity={0.65} />
      </mesh>
      <mesh position={[0, 0, 0]} scale={2.35}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial color="#8f66d9" wireframe transparent opacity={0.055} />
      </mesh>
    </group>
  );
}

function AtriumColumns() {
  const columns = useMemo(() => Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2;
    return [Math.cos(angle) * 4.2, -0.15, Math.sin(angle) * 3.3] as [number, number, number];
  }), []);

  return (
    <group>
      {columns.map((position, i) => (
        <group position={position} key={i}>
          <mesh position={[0, 1.25, 0]}>
            <cylinderGeometry args={[0.045, 0.075, 2.5, 8]} />
            <meshStandardMaterial color="#75628f" metalness={0.7} roughness={0.35} emissive="#24143c" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, 2.52, 0]}>
            <torusGeometry args={[0.12, 0.012, 6, 24]} />
            <meshBasicMaterial color={i % 2 ? "#8b75cb" : "#6685c7"} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SceneContent() {
  const floor = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (floor.current) {
      const material = floor.current.material as THREE.MeshStandardMaterial;
      material.opacity = 0.28 + Math.sin(state.clock.elapsedTime * 0.35) * 0.025;
    }
  });

  return (
    <>
      <color attach="background" args={["#08070d"]} />
      <fog attach="fog" args={["#08070d", 7, 19]} />
      <ambientLight intensity={0.8} />
      <pointLight position={[1.5, 3, 2]} color="#9c70e8" intensity={22} distance={12} />
      <pointLight position={[-4, 1, -2]} color="#4968c7" intensity={13} distance={10} />
      <spotLight position={[0, 7, 0]} angle={0.55} penumbra={0.8} intensity={18} color="#c1a5ff" />
      <mesh ref={floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]}>
        <circleGeometry args={[8, 64]} />
        <meshStandardMaterial color="#11101a" metalness={0.8} roughness={0.42} transparent opacity={0.28} />
      </mesh>
      <gridHelper args={[16, 32, "#47385f", "#211a2d"]} position={[0, -0.13, 0]} />
      <AtriumColumns />
      <Float speed={0.6} rotationIntensity={0.08} floatIntensity={0.16}>
        <OrbitalStructure />
      </Float>
      <Stars radius={18} depth={8} count={850} factor={2.1} saturation={0.15} fade speed={0.22} />
      <Sparkles count={55} scale={[10, 5, 8]} size={1.4} speed={0.18} opacity={0.45} color="#b6a0ff" />
    </>
  );
}

/** Restarts the render loop when the scene comes back into view. */
function Resume({ paused }: { paused: boolean }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => { if (!paused) invalidate(); }, [paused, invalidate]);
  return null;
}

export default function AtriumScene({ paused = false }: { paused?: boolean }) {
  return (
    <div className="atrium-canvas">
      <Canvas
        dpr={[1, 1.35]}
        camera={{ position: [0, 1.1, 8.8], fov: 43 }}
        gl={{ antialias: false, alpha: false, powerPreference: "low-power" }}
        frameloop={paused ? "demand" : "always"}
        onCreated={({ gl }) => {
          gl.setClearColor("#08070d", 1);
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        <Resume paused={paused} />
        <SceneContent />
      </Canvas>
    </div>
  );
}
