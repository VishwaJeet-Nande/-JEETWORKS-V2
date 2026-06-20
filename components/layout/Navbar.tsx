'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

const NAV_ITEMS = [
  {
    label: 'HOME',
    href: '#home',
  },
  {
    label: 'PROJECTS',
    href: '#projects',
  },
  {
    label: 'ABOUT',
    href: '#about',
  },

  {
    label: 'RESEARCH',
    href: '#research',
  },

  {
    label: 'AETHER',
    href: '#aether',
  },
  
  {
    label: 'CONTACT',
    href: '#contact',
  },
]

export default function Navbar() {
  const [active, setActive] = useState('HOME')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)

      const sections = NAV_ITEMS.map((item) => ({
        id: item.href.replace('#', ''),
        label: item.label,
      }))

      sections.forEach((section) => {
        const element = document.getElementById(section.id)

        if (!element) return

        const top = element.offsetTop - 200
        const bottom = top + element.offsetHeight

        if (window.scrollY >= top && window.scrollY < bottom) {
          setActive(section.label)
        }
      })
    }

    window.addEventListener('scroll', handleScroll)

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <motion.nav
      initial={{ opacity: 0, y: -40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999]"
    >
      <div
        className="relative flex items-center gap-2 px-4 py-3 rounded-full overflow-hidden"
        style={{
          background: scrolled
            ? 'linear-gradient(180deg, rgba(12,12,20,0.92), rgba(5,5,10,0.96))'
            : 'linear-gradient(180deg, rgba(15,15,25,0.72), rgba(5,5,10,0.78))',
          border: '1px solid rgba(168,85,247,0.18)',
          backdropFilter: 'blur(18px)',
          boxShadow: '0 0 60px rgba(168,85,247,0.12)',
        }}
      >
        {/* SCANLINES */}
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to bottom, transparent 50%, rgba(255,255,255,0.08) 50%)',
            backgroundSize: '100% 4px',
          }}
        />

        {/* AMBIENT GLOW */}
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.12, 0.22, 0.12],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
          }}
          className="absolute -top-10 left-1/2 -translate-x-1/2 w-[240px] h-[120px] blur-[80px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(168,85,247,0.35), transparent)',
          }}
        />

        {NAV_ITEMS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              if (item.label === 'AETHER') {
                window.dispatchEvent(new Event('open-aether'))
                setActive('AETHER')
                return
              }

              const targetId = item.href.replace('#', '')
              const target = document.getElementById(targetId)

              if (target) {
                target.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                })

                setActive(item.label)
              }
            }}
            className="relative"
          >
            <motion.div
              whileHover={{ y: -2 }}
              className="relative px-5 py-3 rounded-full overflow-hidden"
              style={{
                background:
                  active === item.label
                    ? 'linear-gradient(135deg, rgba(124,58,237,0.95), rgba(168,85,247,0.92))'
                    : 'transparent',
                boxShadow:
                  active === item.label
                    ? '0 0 30px rgba(168,85,247,0.35)'
                    : 'none',
              }}
            >
              {active === item.label && (
                <motion.div
                  layoutId="navbar-active"
                  className="absolute inset-0 rounded-full"
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 30,
                  }}
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(124,58,237,0.95), rgba(168,85,247,0.92))',
                  }}
                />
              )}

              <span
                className="relative z-10 text-[11px] font-mono tracking-[0.3em]"
                style={{
                  color:
                    active === item.label
                      ? '#ffffff'
                      : 'rgba(255,255,255,0.7)',
                }}
              >
                {item.label}
              </span>
            </motion.div>
          </button>
        ))}
      </div>
    </motion.nav>
  )
}