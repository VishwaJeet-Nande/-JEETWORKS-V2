'use client'
/**
 * components/sections/Hero/HeroSection.tsx
 * ─────────────────────────────────────────────────────────────
 * Fullscreen cinematic founder hero section.
 *
 * Left  — Animated typography, rotating roles, 4 CTA buttons, stats
 * Right — Portrait card with holographic rings, aura, floating particles
 * BG    — Neural grid SVG, moving gradients, parallax layers
 *
 * Animation stack:
 * - Framer Motion: entrance stagger, hover interactions, layout
 * - CSS: ambient glow pulse, orbit rings, floating particles
 * - Custom: typewriter role cycling, 3D portrait tilt on hover
 *
 * Dependencies: framer-motion, react
 * ─────────────────────────────────────────────────────────────
 */

import {
  useEffect, useRef, useState, useCallback, useMemo
} from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

// ── Content ───────────────────────────────────────────────────
const ROLES = [
  'AI Engineer',
  'AI Product Engineer',
  'AI Systems Architect',
  'RAG & Agentic AI Builder',
  'Deep Learning Engineer',
] as const

const BUTTONS = [
  { label: '▸ Explore Projects', variant: 'glass' as const },
  { label: '◈ View Vision', variant: 'glass' as const },
  { label: '↓ View Resume', variant: 'glass' as const },
{ label: '⬡ Research Papers', variant: 'ai' as const },
] as const

const STATS = [
  { num: '12', suffix: '+', label: 'Systems Built' },
  { num: '2', suffix: '+', label: 'Years Building' },
  { num: '5', suffix: '+', label: 'Domains Explored' },
] as const

const NAV_LINKS = ['Projects', 'About', 'Research', 'Contact'] as const

// ── Animation variants ────────────────────────────────────────
const CONTAINER_VARIANTS = {
  hidden: {},
  show: { transition: { staggerChildren: 0.13, delayChildren: 0.4 } },
}
const ITEM_VARIANTS = {

  hidden: {

    opacity: 0,

    y: 36,

    filter: 'blur(6px)',

  },

  show: {

    opacity: 1,

    y: 0,

    filter: 'blur(0px)',

    transition: {

      duration: 0.9,

    },

  },

}

// ── Typewriter hook ───────────────────────────────────────────
function useTypewriter(items: readonly string[], typingSpeed = 70, deleteSpeed = 35) {
  const [text, setText] = useState('')
  const [idx, setIdx] = useState(0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = items[idx]
    const delay = deleting
      ? deleteSpeed
      : text.length === current.length ? 2600 : typingSpeed

    const t = setTimeout(() => {
      if (!deleting) {
        if (text.length < current.length) {
          setText(current.slice(0, text.length + 1))
        } else {
          setDeleting(true)
        }
      } else {
        if (text.length > 0) {
          setText(current.slice(0, text.length - 1))
        } else {
          setDeleting(false)
          setIdx(i => (i + 1) % items.length)
        }
      }
    }, delay)

    return () => clearTimeout(t)
  }, [text, deleting, idx, items, typingSpeed, deleteSpeed])

  return text
}

// ── Neural grid background ────────────────────────────────────
function NeuralGrid() {
  const lines = useMemo(() => {
    const result: { x1: number; y1: number; x2: number; y2: number }[] = []
    const cols = 24, rows = 14, W = 1440, H = 900
    const cw = W / cols, ch = H / rows
    for (let r = 0; r <= rows; r++)
      result.push({ x1: 0, y1: r * ch, x2: W, y2: r * ch })
    for (let c = 0; c <= cols; c++)
      result.push({ x1: c * cw, y1: 0, x2: c * cw, y2: H })
    return result
  }, [])

  const dots = useMemo(() => {
    const result: { cx: number; cy: number }[] = []
    const cols = 24, rows = 14, W = 1440, H = 900
    const cw = W / cols, ch = H / rows
    for (let r = 0; r <= rows; r += 2)
      for (let c = 0; c <= cols; c += 2)
        result.push({ cx: c * cw, cy: r * ch })
    return result
  }, [])

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      style={{ opacity: 0.04 }}
    >
      {lines.map((l, i) => (
        <line key={i} {...l} stroke="rgba(168,85,247,1)" strokeWidth="0.5" />
      ))}
      {dots.map((d, i) => (
        <circle key={i} {...d} r={1.5} fill="rgba(168,85,247,0.8)" />
      ))}
    </svg>
  )
}

// ── Portrait particle field ───────────────────────────────────
interface PortParticle { x: number; y: number; size: number; dur: number; delay: number; color: string }
function PortraitParticles() {
  const particles: PortParticle[] = useMemo(() =>
    Array.from({ length: 20 }, () => ({
      x:     Math.random() * 120 - 10,
      y:     Math.random() * 120 - 10,
      size:  Math.random() * 3 + 1.2,
      dur:   3 + Math.random() * 4,
      delay: Math.random() * 3,
      color: Math.random() > 0.6 ? '#22d3ee' : '#a855f7',
    })), []
  )

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ margin: '-60px' }}>
      {particles.map((p, i) => (
        <motion.div key={i}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`, top: `${p.y}%`,
            width: p.size, height: p.size,
            background: p.color,
            boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
          }}
          animate={{ y: [0, -22, 0], opacity: [0.3, 0.9, 0.3], scale: [1, 1.6, 1] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

// ── Holographic ring ──────────────────────────────────────────
function HoloRing({
  size, color, duration, direction = 1, opacity = 1,
}: {
  size: number; color: string; duration: number; direction?: 1 | -1; opacity?: number
}) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        width: size, height: size,
        top: '50%', left: '50%',
        x: '-50%', y: '-50%',
        border: `1px solid ${color}`,
        opacity,
      }}
      animate={{ rotate: direction === 1 ? 360 : -360 }}
      transition={{ duration, repeat: Infinity, ease: 'linear' }}
    />
  )
}

// ── Portrait with 3D tilt ─────────────────────────────────────
function PortraitCard() {
  const cardRef = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotX = useSpring(useTransform(y, [-1, 1], [12, -12]), { stiffness: 200, damping: 30 })
  const rotY = useSpring(useTransform(x, [-1, 1], [-12, 12]),  { stiffness: 200, damping: 30 })

  const handleMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current!.getBoundingClientRect()
    x.set(((e.clientX - rect.left) / rect.width  - 0.5) * 2)
    y.set(((e.clientY - rect.top)  / rect.height - 0.5) * 2)
  }, [x, y])

  const handleLeave = useCallback(() => {
    x.set(0); y.set(0)
  }, [x, y])

  return (
    <motion.div
      ref={cardRef}
      className="relative w-full max-w-sm aspect-[3/4] cursor-default"
      style={{ perspective: '800px' }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {/* Purple aura bloom */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{ inset: '-20%', background: 'radial-gradient(circle, rgba(168,85,247,0.18) 0%, transparent 70%)' }}
        animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Holographic orbit rings */}
      <HoloRing size={420} color="rgba(168,85,247,0.14)" duration={18} />
      <HoloRing size={340} color="rgba(34,211,238,0.08)"  duration={12} direction={-1} />
      <HoloRing size={280} color="rgba(168,85,247,0.08)" duration={24} />

      {/* Floating particles */}
      <PortraitParticles />

      {/* 3D tilt card */}
      <motion.div
        className="absolute inset-0 rounded-3xl overflow-hidden"
        style={{
          rotateX: rotX, rotateY: rotY,
          transformStyle: 'preserve-3d',
          border: '1px solid rgba(168,85,247,0.22)',
          boxShadow: '0 0 60px rgba(168,85,247,0.14), 0 40px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.05)',
          backdropFilter: 'blur(4px)',
          background: 'linear-gradient(160deg, rgba(168,85,247,0.1) 0%, rgba(3,3,4,0.85) 50%, rgba(124,58,237,0.07) 100%)',
        }}
      >
        {/* Glass inner shimmer */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, transparent 50%)'
        }} />

        {/* Avatar + info */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          <motion.div
            className="relative rounded-full overflow-hidden"
            style={{
              width: 280,
              height: 280,
              border: '2px solid rgba(168,85,247,0.45)',
              boxShadow: '0 0 60px rgba(168,85,247,0.45)',
            }}
            animate={{
              boxShadow: [
                '0 0 35px rgba(168,85,247,0.35)',
                '0 0 75px rgba(168,85,247,0.65)',
                '0 0 35px rgba(168,85,247,0.35)',
              ],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <img
              src="/images/hero.png"
              alt="Vishwajeet Nande"
              className="w-full h-full object-cover object-top scale-105 translate-y-2"
            />

            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, rgba(0,0,0,0.45), rgba(168,85,247,0.08))',
              }}
            />
          </motion.div>

          <div className="text-center">
            <p className="font-mono text-[11px] tracking-[0.25em] text-purple-400/65 uppercase mb-1">
              Vishwajeet Nande
            </p>
            <div className="flex items-center justify-center gap-2">
              <motion.div className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }} />
              <span className="font-mono text-[9px] tracking-[0.2em] text-emerald-400/70 uppercase">
                Online · Building
              </span>
            </div>
          </div>
        </div>

        {/* Corner scan decoration */}
        {[
          'top-3 left-3 border-t border-l',
          'top-3 right-3 border-t border-r',
          'bottom-3 left-3 border-b border-l',
          'bottom-3 right-3 border-b border-r',
        ].map((cls, i) => (
          <div key={i} className={`absolute w-4 h-4 ${cls} border-purple-400/40`} />
        ))}
      </motion.div>

      {/* Floating data cards */}
      <motion.div
        className="absolute -top-6 -left-10 rounded-xl font-mono"
        style={{
          background: 'rgba(10,10,20,0.88)',
          border: '1px solid rgba(168,85,247,0.22)',
          backdropFilter: 'blur(12px)',
          padding: '10px 14px',
        }}
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="text-[9px] tracking-widest text-purple-500/55 uppercase mb-1">Neural Score</div>
        <div className="text-base font-bold text-white">
          <span className="text-purple-400">98.</span>6%
        </div>
      </motion.div>

      <motion.div
        className="absolute -bottom-6 -right-10 rounded-xl font-mono"
        style={{
          background: 'rgba(10,10,20,0.88)',
          border: '1px solid rgba(168,85,247,0.22)',
          backdropFilter: 'blur(12px)',
          padding: '10px 14px',
        }}
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5, delay: 2.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="text-[9px] tracking-widest text-purple-500/55 uppercase mb-1">AI Models Deployed</div>
        <div className="text-base font-bold text-white">
          12<span className="text-purple-400">+</span>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── CTA Button ────────────────────────────────────────────────
function CTAButton({
  label, variant, onClick,
}: {
  label: string; variant: 'glass' | 'ai'; onClick?: () => void
}) {
  const isAI = variant === 'ai'
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="relative overflow-hidden font-mono text-[10px] tracking-[0.2em] uppercase px-4 py-3.5 rounded transition-all duration-400"
      style={{
        background: isAI
          ? 'linear-gradient(135deg, rgba(34,211,238,0.12), rgba(168,85,247,0.08))'
          : 'linear-gradient(135deg, rgba(168,85,247,0.18), rgba(124,58,237,0.1))',
        border: `1px solid ${isAI ? 'rgba(34,211,238,0.28)' : 'rgba(168,85,247,0.32)'}`,
        color: isAI ? 'rgba(103,232,249,0.95)' : 'rgba(220,200,255,0.95)',
        backdropFilter: 'blur(10px)',
        boxShadow: 'none',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLButtonElement).style.boxShadow = isAI
          ? '0 0 22px rgba(34,211,238,0.22)'
          : '0 0 22px rgba(168,85,247,0.28)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'
      }}
    >
      {/* Shimmer layer */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 50%)' }}
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      />
      {label}
    </motion.button>
  )
}

// ── Navigation ────────────────────────────────────────────────
function HeroNav() {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
      className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-8 md:px-12 py-6"
      style={{ borderBottom: '1px solid rgba(168,85,247,0.07)' }}
    >
      <div className="flex items-center gap-2.5">
        <motion.div className="w-1.5 h-1.5 rounded-full bg-purple-500"
          style={{ boxShadow: '0 0 8px #a855f7' }}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }} />
        <span className="font-mono text-[13px] tracking-[0.25em] text-purple-400/90 uppercase">
          INovexia
        </span>
      </div>

      <div className="hidden md:flex items-center gap-9">
        {NAV_LINKS.map(link => (
          <a key={link} href={`#${link.toLowerCase()}`}
            className="font-mono text-[10px] tracking-[0.2em] text-white/30 hover:text-purple-400/90 uppercase transition-colors duration-300">
            {link}
          </a>
        ))}
      </div>

      <motion.button
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.97 }}
        className="font-mono text-[10px] tracking-[0.2em] uppercase px-4 py-2 rounded-sm transition-all duration-300"
        style={{
          background: 'rgba(168,85,247,0.1)',
          border: '1px solid rgba(168,85,247,0.28)',
          color: 'rgba(168,85,247,0.9)',
        }}
      >
        View Research ▸
      </motion.button>
    </motion.nav>
  )
}

// ── Scroll hint ───────────────────────────────────────────────
function ScrollHint() {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 0.4 }}
      transition={{ delay: 2, duration: 1 }}
      className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none"
    >
      <div className="w-5 h-8 rounded-[10px] relative"
        style={{ border: '1px solid rgba(168,85,247,0.5)' }}>
        <motion.div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-0.5 h-1.5 rounded-full bg-purple-500"
          animate={{ y: [0, 14], opacity: [1, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
      </div>
      <span className="font-mono text-[9px] tracking-[0.3em] text-purple-400/70 uppercase">Scroll</span>
    </motion.div>
  )
}

// ── Main HeroSection ──────────────────────────────────────────
export default function HeroSection() {
  const role = useTypewriter(ROLES)

  return (
    <section
      id="home"
      className="relative min-h-screen w-full flex flex-col overflow-hidden"
      style={{ background: 'transparent' }}
    >
      {/* Background layers */}
      <NeuralGrid />

      {/* Moving gradient blobs */}
      <motion.div className="absolute pointer-events-none"
        style={{ left: '-15%', top: '20%', width: '55%', height: '55%',
          background: 'radial-gradient(circle, rgba(168,85,247,0.13) 0%, transparent 70%)' }}
        animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div className="absolute pointer-events-none"
        style={{ right: '-10%', top: '15%', width: '50%', height: '50%',
          background: 'radial-gradient(circle, rgba(34,211,238,0.055) 0%, transparent 70%)' }}
        animate={{ x: [0, -20, 0], y: [0, 15, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      />

      {/* Nav */}
      <HeroNav />

      {/* Content grid */}
      <div className="relative z-10 flex-1 grid grid-cols-1 md:grid-cols-2 items-center gap-8 px-8 md:px-12 pt-24 pb-20 max-w-[1400px] mx-auto w-full">

        {/* ── LEFT: Typography + CTAs ── */}
        <motion.div
          className="flex flex-col gap-6"
          variants={CONTAINER_VARIANTS}
          initial="hidden"
          animate="show"
        >
          {/* Eyebrow */}
          <motion.div variants={ITEM_VARIANTS}
            className="flex items-center gap-3 font-mono text-[10px] tracking-[0.4em] text-cyan-400/70 uppercase">
            <div className="h-px w-8 bg-cyan-400/50" />
            AI Engineer · AI Product Engineer
            <div className="h-px w-8 bg-cyan-400/50" />
          </motion.div>

          {/* Name */}
          <motion.div variants={ITEM_VARIANTS}>
            <div style={{
              fontSize: 'clamp(40px, 6.5vw, 76px)',
              fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em', color: '#fff',
              textShadow: '0 0 60px rgba(168,85,247,0.25)',
            }}>
              Vishwajeet
            </div>
            <div style={{
              fontSize: 'clamp(40px, 6.5vw, 76px)',
              fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em',
              background: 'linear-gradient(135deg, #c084fc 0%, #a855f7 45%, #7c3aed 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              display: 'block',
            }}>
              Nande
            </div>
          </motion.div>

          {/* Role typewriter */}
          <motion.div variants={ITEM_VARIANTS}
            className="flex items-center gap-2.5 h-7">
            <span className="font-mono text-[12px] text-white/30">▸</span>
            <span
              className="font-mono text-[13px] font-semibold"
              style={{
                color: 'rgba(168,85,247,0.9)',
                borderRight: '2px solid rgba(168,85,247,0.8)',
                paddingRight: 4,
                animation: 'roleBlink 0.8s step-end infinite',
              }}>
              {role}
            </span>
          </motion.div>

          {/* Tagline */}
          <motion.p variants={ITEM_VARIANTS}
            style={{ fontSize: 'clamp(14px, 1.8vw, 17px)', color: 'rgba(255,255,255,0.48)', lineHeight: 1.7, maxWidth: 480 }}>
            Building <span style={{ color: 'rgba(192,132,252,0.9)' }}>production-grade AI systems</span>,
            AI agents, RAG platforms, and intelligent software products.
            Passionate about transforming AI research into scalable real-world applications.
          </motion.p>

          {/* CTA buttons */}
          <motion.div variants={ITEM_VARIANTS}
            className="font-mono text-[11px] tracking-[0.18em] uppercase"
            style={{ color: 'rgba(34,211,238,0.75)' }}
          >
            Python • FastAPI • AI Agents • RAG • PostgreSQL • Docker • React • Next.js
          </motion.div>
          <motion.div
            variants={ITEM_VARIANTS}
            className="grid grid-cols-2 gap-2.5 max-w-[440px]"
          >
            {BUTTONS.map((btn, i) => (
              <CTAButton
                key={i}
                label={btn.label}
                variant={btn.variant}
                onClick={() => {
                  if (btn.label.includes('Projects')) {
                    document.getElementById('projects')?.scrollIntoView({
                      behavior: 'smooth',
                    })
                  }

                  if (btn.label.includes('Vision')) {
                    document.getElementById('about')?.scrollIntoView({
                      behavior: 'smooth',
                    })
                  }

                  if (btn.label.includes('Resume')) {
                    window.open(
                      '/resume/Vishwajeet-Nande-Resume.pdf',
                      '_blank'
                    )
                  }

                  if (btn.label.includes('Research')) {
                    document.getElementById('research')?.scrollIntoView({
                      behavior: 'smooth',
                    })
                  }
                }}
              />
            ))}
          </motion.div>

          {/* Stats row */}
          <motion.div variants={ITEM_VARIANTS} className="flex items-center gap-0">
            {STATS.map((stat, i) => (
              <div key={i} className="flex items-center">
                <div className="flex flex-col gap-0.5 px-6 first:pl-0">
                  <div style={{
                    fontSize: 24, fontWeight: 800, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1
                  }}>
                    {stat.num}<span style={{ color: '#a855f7', fontSize: 16 }}>{stat.suffix}</span>
                  </div>
                  <div className="font-mono text-[9px] tracking-[0.3em] uppercase"
                    style={{ color: 'rgba(255,255,255,0.28)' }}>
                    {stat.label}
                  </div>
                </div>
                {i < STATS.length - 1 && (
                  <div className="h-8 w-px" style={{ background: 'rgba(168,85,247,0.15)' }} />
                )}
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* ── RIGHT: Portrait ── */}
        <motion.div
          className="hidden md:flex items-center justify-center relative"
          initial={{ opacity: 0, x: 40, filter: 'blur(12px)' }}
          animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.2, delay: 0.6, ease: 'easeOut' }}
        >
          <PortraitCard />
        </motion.div>
      </div>

      {/* Scroll hint */}
      <ScrollHint />

      {/* Role blink keyframe */}
      <style>{`
        @keyframes roleBlink {
          0%, 100% { border-color: rgba(168,85,247,0.8); }
          50%       { border-color: transparent; }
        }
      `}</style>
    </section>
  )
}
