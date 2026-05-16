'use client'
/**
 * components/three/scenes/NeuralNetworkScene.tsx
 * ─────────────────────────────────────────────────────────────
 * Full-screen React Three Fiber neural network scene.
 * Fixed behind all content, pointer-events: none.
 *
 * Features:
 * - 200 instanced particle nodes with pulsing glow
 * - Animated graph edges (line segments)
 * - Mouse parallax camera drift
 * - Cinematic depth + bloom post-processing
 * - Adaptive quality (device pixel ratio capped at 1.5)
 * - Cleanup on unmount
 *
 * Dependencies:
 *   @react-three/fiber
 *   @react-three/drei
 *   @react-three/postprocessing
 *   three
 *
 * Lazy-loaded from parent:
 *   const Scene = dynamic(() => import('./NeuralNetworkScene'), { ssr: false })
 * ─────────────────────────────────────────────────────────────
 */

import { useRef, useMemo, useEffect, useCallback } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PointMaterial, Points } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'

// ── Constants ─────────────────────────────────────────────────
const NODE_COUNT    = 200
const FIELD_SIZE    = 14           // bounding box half-extent
const EDGE_DISTANCE = 3.2          // max edge length
const MAX_EDGES     = 400          // performance cap
const ROTATION_SPD  = 0.00012      // slow auto-rotate

// ── Colours ───────────────────────────────────────────────────
const COLOR_NODE_A = new THREE.Color('#A855F7')   // purple
const COLOR_NODE_B = new THREE.Color('#22D3EE')   // cyan
const COLOR_EDGE   = new THREE.Color('#7C3AED')   // dark purple

// ── Particle field ────────────────────────────────────────────
function ParticleField() {
  const pointsRef = useRef<THREE.Points>(null!)

  // Generate random positions in a sphere-ish volume
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(NODE_COUNT * 3)
    const col = new Float32Array(NODE_COUNT * 3)
    for (let i = 0; i < NODE_COUNT; i++) {
      // Distribute along gaussian-ish sphere
      const theta = Math.random() * Math.PI * 2
      const phi   = Math.acos(2 * Math.random() - 1)
      const r     = Math.cbrt(Math.random()) * FIELD_SIZE   // cube root for uniform sphere

      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)

      // Interpolate between purple and cyan based on Y position
      const t = (pos[i * 3 + 1] / FIELD_SIZE + 1) * 0.5
      const c = COLOR_NODE_A.clone().lerp(COLOR_NODE_B, t)
      col[i * 3]     = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    return { positions: pos, colors: col }
  }, [])

  useFrame(({ clock }) => {
    if (!pointsRef.current) return
    const t = clock.getElapsedTime()
    // Subtle breathing scale
    const scale = 1 + Math.sin(t * 0.4) * 0.015
    pointsRef.current.scale.setScalar(scale)
    pointsRef.current.rotation.y += ROTATION_SPD
    pointsRef.current.rotation.x = Math.sin(t * 0.08) * 0.04
  })

  return (
    <Points ref={pointsRef} positions={positions} colors={colors}>
      <PointMaterial
        vertexColors
        size={0.06}
        sizeAttenuation
        transparent
        opacity={0.85}
        depthWrite={false}
      />
    </Points>
  )
}

// ── Neural edges ──────────────────────────────────────────────
function NeuralEdges({ nodePositions }: { nodePositions: Float32Array }) {
  const linesRef = useRef<THREE.LineSegments>(null!)

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const verts: number[] = []
    const cols: number[] = []
    let edgeCount = 0

    // Build edges between nearby nodes
    for (let i = 0; i < NODE_COUNT && edgeCount < MAX_EDGES; i++) {
      const ax = nodePositions[i * 3], ay = nodePositions[i * 3 + 1], az = nodePositions[i * 3 + 2]
      for (let j = i + 1; j < NODE_COUNT && edgeCount < MAX_EDGES; j++) {
        const bx = nodePositions[j * 3], by = nodePositions[j * 3 + 1], bz = nodePositions[j * 3 + 2]
        const d = Math.sqrt((ax-bx)**2 + (ay-by)**2 + (az-bz)**2)
        if (d < EDGE_DISTANCE) {
          verts.push(ax, ay, az, bx, by, bz)
          const alpha = 1 - d / EDGE_DISTANCE
          // Purple → cyan gradient along edge
          cols.push(
            COLOR_EDGE.r, COLOR_EDGE.g, COLOR_EDGE.b,
            COLOR_EDGE.r * 0.5 + 0.13 * alpha, COLOR_EDGE.g * 0.5 + 0.83 * alpha, COLOR_EDGE.b * 0.5 + 0.93 * alpha,
          )
          edgeCount++
        }
      }
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
    geo.setAttribute('color',    new THREE.Float32BufferAttribute(cols, 3))
    return geo
  }, [nodePositions])

  useFrame(({ clock }) => {
    if (!linesRef.current) return
    const t = clock.getElapsedTime()
    // Synchronise with particle field rotation
    linesRef.current.rotation.y += ROTATION_SPD
    linesRef.current.rotation.x = Math.sin(t * 0.08) * 0.04
    // Animate opacity for pulse effect
    const mat = linesRef.current.material as THREE.LineBasicMaterial
    mat.opacity = 0.15 + Math.sin(t * 0.6) * 0.05
  })

  return (
    <lineSegments ref={linesRef} geometry={geometry}>
      <lineBasicMaterial vertexColors transparent opacity={0.2} depthWrite={false} />
    </lineSegments>
  )
}

// ── Floating large orbs ───────────────────────────────────────
function FloatingOrbs() {
  const group = useRef<THREE.Group>(null!)

  const orbs = useMemo(() => Array.from({ length: 6 }, (_, i) => ({
    pos: new THREE.Vector3(
      (Math.random() - 0.5) * FIELD_SIZE * 1.4,
      (Math.random() - 0.5) * FIELD_SIZE * 1.4,
      (Math.random() - 0.5) * FIELD_SIZE * 0.6,
    ),
    scale: 0.08 + Math.random() * 0.18,
    speed: 0.3 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
    color: i % 3 === 0 ? '#A855F7' : i % 3 === 1 ? '#22D3EE' : '#7C3AED',
  })), [])

  useFrame(({ clock }) => {
    if (!group.current) return
    const t = clock.getElapsedTime()
    group.current.children.forEach((child, i) => {
      const orb = orbs[i]
      child.position.y = orb.pos.y + Math.sin(t * orb.speed + orb.phase) * 0.6
      child.position.x = orb.pos.x + Math.cos(t * orb.speed * 0.7 + orb.phase) * 0.3
    })
  })

  return (
    <group ref={group}>
      {orbs.map((orb, i) => (
        <mesh key={i} position={orb.pos}>
          <sphereGeometry args={[orb.scale, 8, 8]} />
          <meshBasicMaterial color={orb.color} transparent opacity={0.25} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

// ── Mouse-driven camera parallax ──────────────────────────────
function CameraController() {
  const { camera, gl } = useThree()
  const mouse = useRef({ x: 0, y: 0 })
  const target = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = gl.domElement.parentElement!
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth  - 0.5) * 2
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    canvas.addEventListener('mousemove', onMove, { passive: true })
    return () => canvas.removeEventListener('mousemove', onMove)
  }, [gl])

  useFrame(() => {
    // Smooth lerp toward mouse position
    target.current.x += (mouse.current.x - target.current.x) * 0.04
    target.current.y += (mouse.current.y - target.current.y) * 0.04
    camera.position.x = target.current.x * 1.5
    camera.position.y = -target.current.y * 0.8
    camera.lookAt(0, 0, 0)
  })

  return null
}

// ── Shared node positions (passed to edges) ───────────────────
function SceneContents() {
  const positions = useMemo(() => {
    const pos = new Float32Array(NODE_COUNT * 3)
    for (let i = 0; i < NODE_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi   = Math.acos(2 * Math.random() - 1)
      const r     = Math.cbrt(Math.random()) * FIELD_SIZE
      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)
    }
    return pos
  }, [])

  return (
    <>
      <CameraController />
      <ParticleField />
      <NeuralEdges nodePositions={positions} />
      <FloatingOrbs />
      <EffectComposer>
        <Bloom
          intensity={0.6}
          luminanceThreshold={0.3}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
      </EffectComposer>
    </>
  )
}

// ── Canvas wrapper — exported as default ──────────────────────
export default function NeuralNetworkScene() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      <Canvas
        dpr={[1, 1.5]}                 // Cap DPR for performance
        camera={{ position: [0, 0, 22], fov: 60, near: 0.1, far: 100 }}
        gl={{
          antialias: false,            // Off for perf; bloom hides aliasing
          alpha: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
        }}
        style={{ background: 'transparent' }}
      >
        <SceneContents />
      </Canvas>
    </div>
  )
}

/**
 * USAGE in page.tsx:
 * ─────────────────────────────────────────────────────────────
 * import dynamic from 'next/dynamic'
 *
 * const NeuralNetworkScene = dynamic(
 *   () => import('@/components/three/scenes/NeuralNetworkScene'),
 *   { ssr: false }
 * )
 *
 * export default function Page() {
 *   return (
 *     <>
 *       <NeuralNetworkScene />
 *       <HeroSection />
 *     </>
 *   )
 * }
 */
