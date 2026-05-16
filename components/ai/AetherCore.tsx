'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { Sphere, MeshDistortMaterial } from '@react-three/drei'
import { useRef } from 'react'
import * as THREE from 'three'

function CoreSphere() {
  const meshRef = useRef<THREE.Mesh>(null!)

  useFrame((state) => {
    if (!meshRef.current) return

    meshRef.current.rotation.y += 0.003
    meshRef.current.rotation.x += 0.001

    const time = state.clock.elapsedTime

    meshRef.current.position.y =
      Math.sin(time * 1.2) * 0.08
  })

  return (
    <Sphere ref={meshRef} args={[1, 128, 128]}>
      <MeshDistortMaterial
        color="#a855f7"
        attach="material"
        distort={0.35}
        speed={2.4}
        roughness={0}
      />
    </Sphere>
  )
}

export default function AetherCore() {
  return (
    <div className="absolute inset-0">
      <Canvas camera={{ position: [0, 0, 3] }}>
        <ambientLight intensity={1.4} />
        <pointLight position={[10, 10, 10]} intensity={4} />

        <CoreSphere />
      </Canvas>
    </div>
  )
}