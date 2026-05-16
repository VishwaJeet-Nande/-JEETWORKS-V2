'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'

const STATS = [
  { value: '12+', label: 'AI Systems Built' },
  { value: '3+', label: 'Hackathons Won' },
  { value: '50K+', label: 'Users Reached' },
  { value: '2024', label: 'Founded Inovexia' },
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
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">

        {/* LEFT */}
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9 }}
          viewport={{ once: true }}
        >
          <p className="font-mono text-purple-400 tracking-[0.3em] uppercase text-xs mb-6">
            About The Founder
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

          <div className="space-y-6 text-white/70 text-lg leading-relaxed">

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
          <div className="flex flex-wrap gap-3 mt-10">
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
                'linear-gradient(180deg, rgba(20,20,35,0.95), rgba(5,5,10,0.95))',
              border: '1px solid rgba(168,85,247,0.18)',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 0 60px rgba(168,85,247,0.15)',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent" />

            <div className="relative p-6">

              <div className="relative h-[520px] rounded-3xl overflow-hidden">
                <Image
                  src="/images/sidepose.jpg"
                  alt="Vishwajeet"
                  fill
                  className="object-cover object-center"
                />
              </div>

              <div className="mt-6">
                <h3 className="text-2xl font-bold text-white">
                  Vishwajeet Nande
                </h3>

                <p className="text-purple-300 font-mono text-sm tracking-[0.2em] mt-2">
                  FOUNDER • AI SYSTEMS ARCHITECT
                </p>
              </div>
            </div>
          </div>

          {/* FLOATING STATS */}
          <div className="grid grid-cols-2 gap-4 mt-8">

            {STATS.map((stat, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -6 }}
                className="rounded-2xl p-6"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(20,20,35,0.95), rgba(5,5,10,0.95))',
                  border: '1px solid rgba(168,85,247,0.15)',
                  boxShadow: '0 0 30px rgba(168,85,247,0.08)',
                }}
              >
                <h4 className="text-3xl font-black text-white mb-2">
                  {stat.value}
                </h4>

                <p className="text-white/50 text-sm uppercase tracking-[0.2em]">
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