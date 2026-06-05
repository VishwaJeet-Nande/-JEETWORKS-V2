'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'

const STATS = [
  {
    value: "12+",
    label: "Systems Built",
  },
  {
    value: "2+",
    label: "Years Building",
  },
  {
    value: "5+",
    label: "Domains Explored",
  },
  {
    value: "2025",
    label: "Founded Inovexia",
  },
]

const TECH = [
  'React',
  'Next.js',
  'AI/ML',
  'Python',
  'Node.js',
  'MongoDB',
  'Firebase',
  'Docker',
  'Kubernetes',
  'Cloud',
]

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative py-32 px-8 md:px-12 overflow-hidden"
    >
      {/* AMBIENT BACKGROUND */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">

        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.15, 0.3, 0.15],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
          }}
          className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full blur-[140px]"
          style={{
            background:
              'radial-gradient(circle, rgba(168,85,247,0.25), transparent)',
          }}
        />

        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.1, 0.25, 0.1],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
          }}
          className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full blur-[140px]"
          style={{
            background:
              'radial-gradient(circle, rgba(34,211,238,0.2), transparent)',
          }}
        />

        {/* SCANLINES */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to bottom, transparent 50%, rgba(255,255,255,0.08) 50%)',
            backgroundSize: '100% 4px',
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto grid lg:grid-cols-2 gap-24 items-center z-10">

        {/* LEFT */}
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9 }}
          viewport={{ once: true }}
        >
          <p className="font-mono text-purple-400 tracking-[0.3em] uppercase text-xs mb-6">
            Founder Intelligence
          </p>

          <h2
            className="text-5xl md:text-7xl font-black leading-none mb-10"
            style={{
              background:
                'linear-gradient(135deg,#ffffff 0%,#c084fc 50%,#7c3aed 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Engineering
            <br />
            Intelligent
            <br />
            Futures
          </h2>

          <div className="space-y-6 text-white/72 text-lg leading-relaxed">

            <p>
              I’m Vishwajeet Nande — founder of Inovexia Technologies,
              AI systems architect, and technology entrepreneur focused on
              building intelligent platforms that solve real-world problems.
            </p>

            <p>
              My work combines artificial intelligence, scalable software
              systems, human-centered design, and futuristic digital
              experiences to shape the next generation of technology.
            </p>

            <p>
              From governance intelligence systems to AI memory engines and
              emergency response platforms, I build products designed to
              create measurable impact at scale.
            </p>
          </div>

          {/* TECH STACK */}
          <div className="flex flex-wrap gap-3 mt-12 mb-12">
            {TECH.map((tech, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.08 }}
                className="px-4 py-2 rounded-full text-sm font-mono"
                style={{
                  background: 'rgba(168,85,247,0.12)',
                  border: '1px solid rgba(168,85,247,0.2)',
                  color: 'rgba(220,200,255,0.9)',
                }}
              >
                {tech}
              </motion.div>
            ))}
          </div>

          {/* FOUNDER PHILOSOPHY */}
          <div
            className="rounded-[2rem] p-7 border border-purple-500/20 overflow-hidden relative"
            style={{
              background:
                'linear-gradient(180deg, rgba(18,18,30,0.96), rgba(6,6,12,0.98))',
              boxShadow: '0 0 50px rgba(168,85,247,0.08)',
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

            <div className="relative z-10">
              <p className="text-cyan-300 text-[10px] font-mono tracking-[0.35em] uppercase mb-5">
                Founder Philosophy
              </p>

              <p className="text-white/80 text-xl leading-relaxed italic">
                “Technology should not just function — it should feel intelligent,
                immersive, and transformative.”
              </p>
            </div>
          </div>

          {/* FOUNDER JOURNEY */}
          <div className="mt-12">

            <div className="mb-8">
              <p className="text-cyan-300 text-[10px] font-mono tracking-[0.35em] uppercase mb-4">
                Founder Journey
              </p>

              <h3 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                Building The Future
                <br />
                One System At A Time
              </h3>
            </div>

            <div className="space-y-6">

              {[
                {
                  year: '2024',
                  title: 'Founded Inovexia Technologies',
                  desc:
                    'Started building futuristic AI ecosystems focused on intelligent digital transformation.',
                },
                {
                  year: '2025',
                  title: 'Built AI System Architectures',
                  desc:
                    'Designed platforms across governance, emergency response, AI memory systems, and education.',
                },
                {
                  year: 'NEXT',
                  title: 'Scaling Intelligent Infrastructure',
                  desc:
                    'Focused on creating cinematic AI experiences and scalable intelligent products for the future.',
                },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  whileHover={{ x: 8 }}
                  className="relative rounded-[2rem] p-6 overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(18,18,30,0.96), rgba(5,5,10,0.98))',
                    border: '1px solid rgba(168,85,247,0.18)',
                    boxShadow: '0 0 40px rgba(168,85,247,0.08)',
                  }}
                >
                  <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-cyan-400 to-purple-500" />

                  <div className="pl-4">
                    <p className="text-cyan-300 text-[11px] font-mono tracking-[0.3em] uppercase mb-3">
                      {item.year}
                    </p>

                    <h4 className="text-white text-2xl font-black mb-3 tracking-tight">
                      {item.title}
                    </h4>

                    <p className="text-white/65 leading-relaxed text-[15px]">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* RIGHT */}
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9 }}
          viewport={{ once: true }}
          className="relative"
        >

          {/* IMAGE CARD */}
          <div
            className="relative rounded-[2rem] overflow-hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(15,15,28,0.98), rgba(4,4,10,0.98))',
              border: '1px solid rgba(168,85,247,0.22)',
              backdropFilter: 'blur(18px)',
              boxShadow: '0 0 100px rgba(168,85,247,0.16)',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent" />
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  'linear-gradient(to bottom, transparent 50%, rgba(255,255,255,0.08) 50%)',
                backgroundSize: '100% 4px',
              }}
            />

            <div className="relative p-6">

              <div className="relative h-[560px] rounded-[2rem] overflow-hidden border border-white/5">
                <Image
                  src="/images/sidepose.jpg"
                  alt="Vishwajeet"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-center scale-105 hover:scale-110 transition duration-700"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(5,5,10,0.95), rgba(5,5,10,0.15), transparent)',
                  }}
                />
              </div>

              <div className="mt-6">
                <h3 className="text-3xl font-black text-white tracking-tight">
                  Vishwajeet Nande
                </h3>

                <p className="text-purple-300 font-mono text-sm tracking-[0.2em] mt-2">
                  FOUNDER • INTELLIGENCE ARCHITECT
                </p>
              </div>
            </div>
          </div>

          {/* VISION SYSTEM PANEL */}
          <div
            className="relative rounded-[2rem] p-7 mb-8 overflow-hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(18,18,30,0.96), rgba(5,5,10,0.98))',
              border: '1px solid rgba(34,211,238,0.18)',
              boxShadow: '0 0 50px rgba(34,211,238,0.08)',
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

            <div className="relative z-10">
              <p className="text-cyan-300 text-[10px] font-mono tracking-[0.35em] uppercase mb-5">
                Vision Systems
              </p>

              <div className="grid grid-cols-2 gap-4">

                {[
                  'Artificial Intelligence',
                  'Immersive Interfaces',
                  'Scalable Architectures',
                  'Future Infrastructure',
                ].map((item, index) => (
                  <div
                    key={index}
                    className="rounded-2xl p-4 border border-white/10"
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                    }}
                  >
                    <p className="text-white/75 text-sm leading-relaxed">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* FLOATING STATS */}
          <div className="grid grid-cols-2 gap-4 mt-8">

            {STATS.map((stat, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -6 }}
                className="rounded-[1.8rem] p-7 overflow-hidden relative"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(18,18,30,0.96), rgba(5,5,10,0.98))',
                  border: '1px solid rgba(168,85,247,0.18)',
                  boxShadow: '0 0 50px rgba(168,85,247,0.1)',
                }}
              >
                <h4 className="text-4xl font-black text-white mb-3 tracking-tight">
                  {stat.value}
                </h4>

                <p className="text-cyan-300/80 text-[11px] uppercase tracking-[0.3em] font-mono">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}