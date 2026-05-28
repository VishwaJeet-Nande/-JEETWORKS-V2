'use client'
/**
 * components/LoadingScreen.tsx
 * ─────────────────────────────────────────────────────────────
 * Cinematic AI boot sequence loader for INovexia portfolio.
 * Neural canvas · holographic globe · terminal · progress bar
 *
 * Dependencies: framer-motion
 * Architecture: see AI_PORTFOLIO_ARCHITECTURE.md
 * ─────────────────────────────────────────────────────────────
 */

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ── Types ─────────────────────────────────────────────────────
export interface LoadingScreenProps {
  onComplete: () => void
  minDuration?: number   // minimum visible ms (default 4800)
}
interface Particle {
  x: number; y: number; vx: number; vy: number
  r: number; op: number; ph: number; ps: number
}

// ── Boot sequence ─────────────────────────────────────────────
const BOOT_LINES: {
  text: string
  delay: number
  color: string
  bold?: boolean
}[] = [
  { text: 'INOVEXIA OS v4.2.1 — KERNEL BOOT',        delay: 0,    color: 'rgba(107,114,128,0.8)' },
  { text: 'Initializing quantum processing units...', delay: 300,  color: 'rgba(107,114,128,0.7)' },
  { text: '▸ Neural core [████████████████] 100%',    delay: 680,  color: '#a855f7' },
  { text: '▸ Holographic renderer loaded',            delay: 1020, color: '#a855f7' },
  { text: '▸ AI inference engine [ONLINE]',           delay: 1360, color: '#22d3ee' },
  { text: '▸ Biometric signature verified',           delay: 1700, color: '#22d3ee' },
  { text: '▸ Spatial mesh calibrated',                delay: 2060, color: 'rgba(107,114,128,0.7)' },
  { text: 'INITIALIZING INOVEXIA SYSTEMS...',         delay: 2500, color: '#c084fc', bold: true },
  { text: 'STATUS: ALL SYSTEMS OPERATIONAL',          delay: 3100, color: '#4ade80', bold: true },
]

// ── Globe node positions & edges ──────────────────────────────
const G_NODES: [number, number][] = [
  [130,42],[185,68],[218,115],[210,165],[175,210],
  [130,228],[85,210],[52,165],[45,115],[78,68],
  [155,105],[110,140],[155,168],[105,95],
]
const G_EDGES: [number, number][] = [
  [0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,0],
  [0,10],[1,10],[2,11],[3,12],[4,12],[10,11],[11,12],[10,13],[13,9],
]

// ── Sub-components ────────────────────────────────────────────

/** GPU-accelerated neural particle field on a 2D canvas */
function NeuralCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    let raf: number, W = 0, H = 0, particles: Particle[] = []

    const init = () => {
      W = canvas.width = window.innerWidth
      H = canvas.height = window.innerHeight
      const n = Math.min(75, Math.floor(W * H / 13000))
      particles = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.38, vy: (Math.random() - 0.5) * 0.38,
        r: Math.random() * 1.8 + 0.8, op: Math.random() * 0.5 + 0.2,
        ph: Math.random() * Math.PI * 2, ps: Math.random() * 0.02 + 0.01,
      }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      // connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < 155) {
            const t = 1 - d / 155
            const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y)
            g.addColorStop(0,   `rgba(168,85,247,${t * 0.28})`)
            g.addColorStop(0.5, `rgba(34,211,238,${t * 0.12})`)
            g.addColorStop(1,   `rgba(168,85,247,${t * 0.28})`)
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
            ctx.strokeStyle = g; ctx.lineWidth = t * 0.7; ctx.stroke()
          }
        }
      }
      // nodes with glow
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.ph += p.ps
        if (p.x < 0 || p.x > W) p.vx *= -1
        if (p.y < 0 || p.y > H) p.vy *= -1
        const pulse = Math.sin(p.ph) * 0.5 + 0.5
        const r = p.r * (1 + pulse * 0.5)
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 7)
        grd.addColorStop(0, `rgba(168,85,247,${p.op * pulse * 0.7})`)
        grd.addColorStop(1, 'rgba(168,85,247,0)')
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 7, 0, Math.PI * 2)
        ctx.fillStyle = grd; ctx.fill()
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(200,130,255,${p.op})`; ctx.fill()
      })
      raf = requestAnimationFrame(draw)
    }

    init(); window.addEventListener('resize', init); draw()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', init) }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
}

/** Wireframe holographic globe with animated network nodes */
function HolographicGlobe({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.3, filter: 'blur(24px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 1.8, ease: 'easeOut' }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ top: '-8%' }}
        >
          {/* Radial bloom */}
          <div className="absolute w-96 h-96 rounded-full" style={{
            background: 'radial-gradient(circle, rgba(168,85,247,0.13) 0%, transparent 70%)'
          }} />
          {/* Orbit rings */}
          {[
            { s: 380, d: 30, rev: false, op: 0.6 },
            { s: 300, d: 20, rev: true,  op: 0.4 },
            { s: 200, d: 14, rev: false, op: 0.3 },
          ].map((ring, i) => (
            <motion.div key={i} className="absolute rounded-full border border-purple-500/20"
              style={{ width: ring.s, height: ring.s, opacity: ring.op }}
              animate={{ rotate: ring.rev ? -360 : 360 }}
              transition={{ duration: ring.d, repeat: Infinity, ease: 'linear' }}
            />
          ))}
          {/* Globe */}
          <motion.svg width={260} height={260} viewBox="0 0 260 260" className="relative z-10"
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}>
            <defs>
              <radialGradient id="gGrad" cx="38%" cy="32%">
                <stop offset="0%"   stopColor="#C084FC" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#030304" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx={130} cy={130} r={118} fill="none" stroke="rgba(168,85,247,0.35)" strokeWidth="1" />
            <circle cx={130} cy={130} r={118} fill="url(#gGrad)" />
            {[80,105,130,155,180].map((cy, i) => (
              <ellipse key={i} cx={130} cy={cy} rx={118} ry={Math.abs(cy-130)*0.16+18}
                fill="none" stroke={i===2?'rgba(34,211,238,0.2)':'rgba(168,85,247,0.15)'} strokeWidth="0.7" />
            ))}
            {[20,70,118].map((rx, i) => (
              <ellipse key={i} cx={130} cy={130} rx={rx} ry={118}
                fill="none" stroke="rgba(168,85,247,0.12)" strokeWidth="0.7" />
            ))}
            {G_EDGES.map(([a, b], i) => (
              <line key={i}
                x1={G_NODES[a][0]} y1={G_NODES[a][1]}
                x2={G_NODES[b][0]} y2={G_NODES[b][1]}
                stroke="rgba(168,85,247,0.3)" strokeWidth="0.7">
                <animate attributeName="opacity" values="0.15;0.55;0.15"
                  dur={`${2.5+i*0.18}s`} repeatCount="indefinite" />
              </line>
            ))}
            {G_NODES.map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={8} fill="rgba(168,85,247,0.1)" />
                <circle cx={x} cy={y} r={3.5} fill="rgba(200,130,255,0.95)"
                  style={{ filter: 'drop-shadow(0 0 4px rgba(168,85,247,1))' }}>
                  <animate attributeName="opacity" values="0.4;1;0.4"
                    dur={`${1.8+i*0.22}s`} repeatCount="indefinite" />
                </circle>
              </g>
            ))}
          </motion.svg>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Animated terminal boot log */
function Terminal({ visibleLines }: { visibleLines: number[] }) {
  return (
    <div className="w-full max-w-lg font-mono text-[11px] leading-loose max-h-28 overflow-hidden">
      {BOOT_LINES.map((line, i) => (
        <AnimatePresence key={i}>
          {visibleLines.includes(i) && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              style={{ color: line.color, fontWeight: 'bold' in line && line.bold ? 700 : 400 }}
            >
              <span style={{ color: 'rgba(168,85,247,0.35)', marginRight: 8 }}>›</span>
              {line.text}
            </motion.div>
          )}
        </AnimatePresence>
      ))}
    </div>
  )
}

/** Gradient progress bar with glowing dot */
function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="w-full max-w-lg">
      <div className="flex justify-between mb-2 font-mono text-[10px] tracking-widest"
        style={{ color: 'rgba(168,85,247,0.45)' }}>
        <span>SYSTEM LOAD</span>
        <span>{Math.round(progress)}%</span>
      </div>
      <div className="relative h-px rounded-full overflow-visible"
        style={{ background: 'rgba(168,85,247,0.15)' }}>
        <div className="h-full rounded-full relative transition-all duration-100 ease-out"
          style={{
            width: `${progress}%`,
            background: 'linear-gradient(90deg,#7c3aed,#a855f7,#22d3ee)',
            boxShadow: '0 0 12px rgba(168,85,247,0.8)',
          }}>
          <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-cyan-400"
            style={{ boxShadow: '0 0 8px #22d3ee' }} />
        </div>
      </div>
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────
export default function LoadingScreen({ onComplete, minDuration = 4800 }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0)
  const [visibleLines, setVisibleLines] = useState<number[]>([])
  const [showGlobe, setShowGlobe] = useState(false)
  const [showVoice, setShowVoice] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [exiting, setExiting] = useState(false)
  const startRef = useRef(Date.now())

  // Boot sequence timers
  useEffect(() => {
    BOOT_LINES.forEach((line, i) => {
      const t = setTimeout(() => setVisibleLines(prev => [...prev, i]), line.delay)
      return () => clearTimeout(t)
    })
    const g = setTimeout(() => setShowGlobe(true), 2200)
    const v = setTimeout(() => setShowVoice(true), 3150)
    return () => { clearTimeout(g); clearTimeout(v) }
  }, [])

  // Progress ticker (ease: fast→slow)
  useEffect(() => {
    const id = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) { clearInterval(id); return 100 }
        const inc = prev < 70 ? 1.8 : prev < 90 ? 0.75 : 0.28
        return Math.min(100, prev + inc)
      })
    }, 40)
    return () => clearInterval(id)
  }, [])

  // Exit when done
  useEffect(() => {
    if (progress < 100) return
    const elapsed = Date.now() - startRef.current
    const wait = Math.max(0, minDuration - elapsed) + 200
    const t = setTimeout(() => { setExiting(true); setTimeout(onComplete, 1100) }, wait)
    return () => clearTimeout(t)
  }, [progress, minDuration, onComplete])

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div key="loader"
          exit={{ opacity: 0, scale: 1.06, filter: 'blur(16px)' }}
          transition={{ duration: 1.1, ease: [0.77, 0, 0.175, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center overflow-hidden select-none"
          style={{ background: '#030304', padding: '28px 32px 32px' }}
        >
          <NeuralCanvas />

          {/* Vignette overlay */}
          <div className="absolute inset-0 pointer-events-none" style={{
            background: 'radial-gradient(ellipse at center, transparent 30%, rgba(3,3,4,0.93) 100%)'
          }} />

          {/* Animated scan line */}
          <motion.div className="absolute inset-x-0 h-px pointer-events-none z-10"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(168,85,247,0.5), transparent)' }}
            animate={{ top: ['-1px', '100%'] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
          />

          {/* ── Top bar ── */}
          <div className="relative z-10 w-full flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <motion.div className="w-2 h-2 rounded-full bg-purple-500"
                animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }} />
              <span className="font-mono text-[11px] tracking-[0.35em] text-purple-400/55 uppercase">
                INovexia OS
              </span>
            </div>
            <div className="flex items-center gap-5">
              <button onClick={() => setSoundOn(s => !s)}
                className="font-mono text-[10px] tracking-widest text-purple-400/40 hover:text-purple-400/80 transition-colors border border-purple-500/20 hover:border-purple-500/40 px-3 py-1.5 rounded-sm">
                {soundOn ? '◈ AUDIO ON' : '◈ AUDIO OFF'}
              </button>
              <span
                suppressHydrationWarning
                className="font-mono text-[10px] text-purple-400/30 tracking-wider tabular-nums"
              >
                {typeof window !== 'undefined'
                  ? new Date().toLocaleTimeString('en-US', { hour12: false })
                  : '00:00:00'}
              </span>
            </div>
          </div>

          {/* ── Globe + voice ── */}
          <div className="relative flex-1 w-full flex items-center justify-center">
            <HolographicGlobe visible={showGlobe} />
            <AnimatePresence>
              {showVoice && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center z-20 whitespace-nowrap"
                >
                  <div className="flex items-center justify-center gap-1.5 mb-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <motion.div key={i} className="w-0.5 rounded-full bg-cyan-400"
                        animate={{ height: [4, 16, 4] }}
                        transition={{ duration: 0.6 + i * 0.08, repeat: Infinity, delay: i * 0.09, ease: 'easeInOut' }}
                      />
                    ))}
                    <span className="font-mono text-[9px] tracking-[0.3em] text-cyan-400/50 uppercase ml-2">
                      AI VOICE ACTIVE
                    </span>
                  </div>
                  <p className="font-mono text-[13px] text-purple-200/80"
                    style={{ textShadow: '0 0 20px rgba(168,85,247,0.5)' }}>
                    "Welcome to the digital ecosystem of{' '}
                    <span className="text-cyan-300">Vishwajeet Nande</span>."
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Bottom: terminal + progress ── */}
          <div className="relative z-10 w-full flex flex-col items-center gap-5">
            <Terminal visibleLines={visibleLines} />
            <ProgressBar progress={progress} />
            <div className="flex items-center gap-2 mt-1">
              <div className="w-1 h-1 rounded-full bg-purple-500/35" />
              <span className="font-mono text-[9px] tracking-[0.5em] text-purple-500/25 uppercase">
                Powered by INovexia AI
              </span>
              <div className="w-1 h-1 rounded-full bg-purple-500/35" />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
