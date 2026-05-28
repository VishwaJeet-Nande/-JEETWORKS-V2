'use client'
import { motion } from 'framer-motion'
import {
  Globe,
  Camera,
  Briefcase,
  Mail,
  ArrowUpRight,
} from 'lucide-react'
const CONTACTS = [
  {
    title: 'GitHub',
    username: '@VishwaJeet-Nande',
    href: 'https://github.com/VishwaJeet-Nande',
    icon: Globe,
    glow: 'rgba(168,85,247,0.35)',
    border: 'rgba(168,85,247,0.22)',
  },
  {
    title: 'LinkedIn',
    username: 'Vishwajeet Nande',
    href: 'https://www.linkedin.com/in/vishwajeet-nande-6a23993a6',
    icon: Briefcase,
    glow: 'rgba(34,211,238,0.35)',
    border: 'rgba(34,211,238,0.22)',
  },
  {
    title: 'Instagram',
    username: '@vishwajeet_nande',
    href: 'https://www.instagram.com/vishwajeet_nande',
    icon: Camera,
    glow: 'rgba(236,72,153,0.35)',
    border: 'rgba(236,72,153,0.22)',
  },
  {
    title: 'Email',
    username: 'jeetworkspace1@gmail.com',
    href: 'mailto:jeetworkspace1@gmail.com',
    icon: Mail,
    glow: 'rgba(250,204,21,0.35)',
    border: 'rgba(250,204,21,0.22)',
  },
]
export default function ContactSection() {
  return (
    <section
      id="contact"
      className="relative py-40 px-8 md:px-12 overflow-hidden"
    >
      {/* AMBIENT BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.12, 0.28, 0.12],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
          }}
          className="absolute top-0 left-0 w-[600px] h-[600px] rounded-full blur-[160px]"
          style={{
            background:
              'radial-gradient(circle, rgba(168,85,247,0.2), transparent)',
          }}
        />
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.1, 0.22, 0.1],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
          }}
          className="absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full blur-[160px]"
          style={{
            background:
              'radial-gradient(circle, rgba(34,211,238,0.2), transparent)',
          }}
        />
      </div>
      <div className="relative max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center z-10">
        {/* LEFT */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
          viewport={{ once: true }}
        >
          <p className="text-cyan-300 font-mono text-xs tracking-[0.35em] uppercase mb-6">
            Connect To The Network
          </p>
          <h2
            className="text-5xl md:text-7xl font-black leading-[0.95] mb-10"
            style={{
              background:
                'linear-gradient(135deg,#ffffff 0%,#c084fc 50%,#7c3aed 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Let’s Build
            <br />
            Intelligent
            <br />
            Futures
          </h2>
          <div className="space-y-6 text-white/70 text-lg leading-relaxed max-w-2xl">
            <p>
              Open to collaborations, startup ideas, AI innovation, futuristic
              product engineering, and building next-generation digital systems.
            </p>
            <p>
              Whether it’s artificial intelligence, scalable architecture,
              immersive interfaces, or cinematic product experiences — let’s
              create technology that feels alive.
            </p>
          </div>
          {/* STATUS PANEL */}
          <div
            className="relative mt-12 rounded-[2rem] p-7 overflow-hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(18,18,30,0.96), rgba(5,5,10,0.98))',
              border: '1px solid rgba(168,85,247,0.18)',
              boxShadow: '0 0 60px rgba(168,85,247,0.1)',
            }}
          >
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  'linear-gradient(to bottom, transparent 50%, rgba(255,255,255,0.08) 50%)',
                backgroundSize: '100% 4px',
              }}
            />
            <div className="relative z-10 grid grid-cols-2 gap-5">
              {[
                ['SYSTEM STATUS', 'ONLINE'],
                ['AI NETWORK', 'ACTIVE'],
                ['COLLAB MODE', 'OPEN'],
                ['RESPONSE TIME', '<24H'],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl p-5 border border-white/10"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                  }}
                >
                  <p className="text-cyan-300 text-[10px] font-mono tracking-[0.3em] uppercase mb-3">
                    {label}
                  </p>
                  <h4 className="text-white text-xl font-black tracking-tight">
                    {value}
                  </h4>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
        {/* RIGHT */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {CONTACTS.map((contact, index) => {
            const Icon = contact.icon
            return (
              <motion.a
                key={contact.title}
                href={contact.href}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: index * 0.08 }}
                viewport={{ once: true }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="group relative rounded-[2rem] p-7 overflow-hidden"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(15,15,25,0.96), rgba(5,5,10,0.98))',
                  border: `1px solid ${contact.border}`,
                  boxShadow: `0 0 60px ${contact.glow}`,
                }}
              >
                <div
                  className="absolute inset-0 opacity-[0.04]"
                  style={{
                    backgroundImage:
                      'linear-gradient(to bottom, transparent 50%, rgba(255,255,255,0.08) 50%)',
                    backgroundSize: '100% 4px',
                  }}
                />
                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.1, 0.25, 0.1],
                  }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                  }}
                  className="absolute -top-10 -right-10 w-[180px] h-[180px] rounded-full blur-[90px]"
                  style={{
                    background: `radial-gradient(circle, ${contact.glow}, transparent)`,
                  }}
                />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-10">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.08)',
                      }}
                    >
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-white/40 group-hover:text-white transition" />
                  </div>
                  <p className="text-cyan-300 text-[10px] font-mono tracking-[0.35em] uppercase mb-4">
                    {contact.title}
                  </p>
                  <h3 className="text-white text-2xl font-black tracking-tight leading-tight mb-3">
                    {contact.username}
                  </h3>
                  <p className="text-white/50 text-sm">
                    Connect to the intelligence network.
                  </p>
                </div>
              </motion.a>
            )
          })}
        </div>
      </div>

      {/* FUTURISTIC FOOTER */}
      <div className="relative mt-32 pt-10 border-t border-white/10 z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">

          <div>
            <h3
              className="text-2xl font-black tracking-tight"
              style={{
                background:
                  'linear-gradient(135deg,#ffffff 0%,#c084fc 50%,#7c3aed 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              AETHER NETWORK
            </h3>

            <p className="text-white/45 text-sm mt-2 leading-relaxed">
              Designed & Developed by Inovexia Technologies.
              <br />
              Building intelligent systems for the future.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-2">
            <p className="text-cyan-300 text-[10px] font-mono tracking-[0.35em] uppercase">
              All Rights Reserved
            </p>

            <p className="text-white/45 text-sm text-center md:text-right">
              © 2026 Vishwajeet Nande • Inovexia Technologies
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
