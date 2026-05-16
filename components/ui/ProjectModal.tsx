'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import Image from 'next/image'

interface ProjectModalProps {
  project: any
  isOpen: boolean
  onClose: () => void
}

export default function ProjectModal({
  project,
  isOpen,
  onClose,
}: ProjectModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* BACKDROP */}
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            onClick={onClose}
          />

          {/* MODAL */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 40 }}
            transition={{
              duration: 0.4,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 w-full max-w-6xl max-h-[90vh] overflow-y-auto rounded-[2rem]"
            style={{
              background:
                'linear-gradient(180deg, rgba(12,12,20,0.96), rgba(4,4,8,0.98))',
              border: '1px solid rgba(168,85,247,0.18)',
              boxShadow: '0 0 120px rgba(168,85,247,0.22)',
            }}
          >
            {/* AMBIENT GLOW */}
            <div className="absolute inset-0 overflow-hidden rounded-[2rem] pointer-events-none">

              <motion.div
                animate={{
                  scale: [1, 1.15, 1],
                  opacity: [0.18, 0.35, 0.18],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                }}
                className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full blur-[120px]"
                style={{
                  background:
                    'radial-gradient(circle, rgba(168,85,247,0.35), transparent)',
                }}
              />

              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.15, 0.3, 0.15],
                }}
                transition={{
                  duration: 10,
                  repeat: Infinity,
                }}
                className="absolute bottom-0 right-0 w-[460px] h-[460px] rounded-full blur-[120px]"
                style={{
                  background:
                    'radial-gradient(circle, rgba(34,211,238,0.22), transparent)',
                }}
              />

              {/* SCANLINES */}
              <div
                className="absolute inset-0 opacity-[0.05]"
                style={{
                  backgroundImage:
                    'linear-gradient(to bottom, transparent 50%, rgba(255,255,255,0.08) 50%)',
                  backgroundSize: '100% 5px',
                }}
              />
            </div>

            {/* CLOSE BUTTON */}
            <button
              onClick={onClose}
              className="absolute top-6 right-6 z-20 w-12 h-12 rounded-full flex items-center justify-center bg-white/5 border border-white/10 hover:bg-white/10 transition"
            >
              <X className="w-5 h-5 text-white" />
            </button>

            {/* HERO IMAGE */}
            <div className="relative h-[400px] overflow-hidden rounded-t-[2rem]">
              <Image
                src={project.image}
                alt={project.title}
                fill
                className="object-cover scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-black/30 to-transparent" />
            </div>

            {/* CONTENT */}
            <div className="p-10 md:p-14">

              <div className="flex flex-wrap gap-3 mb-6">
                {project.tags.map((tag: string, index: number) => (
                  <div
                    key={index}
                    className="px-4 py-2 rounded-full text-sm font-mono transition duration-300 hover:scale-105"
                    style={{
                      background: 'rgba(168,85,247,0.12)',
                      border: '1px solid rgba(168,85,247,0.2)',
                      color: 'rgba(220,200,255,0.9)',
                    }}
                  >
                    {tag}
                  </div>
                ))}
              </div>

              <h2 className="text-5xl font-black text-white mb-6">
                {project.title}
              </h2>

              <p className="text-white/70 text-lg leading-relaxed mb-10 max-w-4xl">
                {project.description}
              </p>

              {/* SYSTEM METRICS */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">

                {[
                  ['SYSTEM STATUS', 'ONLINE'],
                  ['AI RESPONSE', '0.2s'],
                  ['ARCHITECTURE', 'DISTRIBUTED'],
                  ['NEURAL LOAD', '98%'],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-2xl p-5 border border-white/10 backdrop-blur-xl"
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                    }}
                  >
                    <p className="text-[10px] tracking-[0.3em] text-cyan-300 font-mono mb-3">
                      {label}
                    </p>

                    <h4 className="text-white text-xl font-bold">
                      {value}
                    </h4>
                  </div>
                ))}
              </div>

              {/* GRID */}
              <div className="grid md:grid-cols-2 gap-8">

                {/* FEATURES */}
                <div
                  className="rounded-3xl p-8"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(20,20,35,0.95), rgba(5,5,10,0.95))',
                    border: '1px solid rgba(168,85,247,0.16)',
                    boxShadow: '0 0 40px rgba(168,85,247,0.08)',
                  }}
                >
                  <h3 className="text-2xl font-bold text-white mb-6">
                    Key Features
                  </h3>

                  <div className="space-y-4">
                    {project.features.map(
                      (feature: string, index: number) => (
                        <div
                          key={index}
                          className="flex items-start gap-4"
                        >
                          <div className="w-2 h-2 rounded-full bg-purple-400 mt-2" />

                          <p className="text-white/70">
                            {feature}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* ARCHITECTURE */}
                <div
                  className="rounded-3xl p-8"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(20,20,35,0.95), rgba(5,5,10,0.95))',
                    border: '1px solid rgba(168,85,247,0.16)',
                    boxShadow: '0 0 40px rgba(34,211,238,0.06)',
                  }}
                >
                  <h3 className="text-2xl font-bold text-white mb-6">
                    System Vision
                  </h3>

                  <p className="text-white/70 leading-relaxed">
                    {project.vision}
                  </p>
                </div>
              </div>

              {/* BUTTONS */}
              <div className="flex flex-wrap gap-5 mt-12">

                <button
                  className="px-8 py-4 rounded-2xl font-mono tracking-[0.2em] text-sm"
                  style={{
                    background:
                      'linear-gradient(135deg,#7c3aed,#a855f7)',
                    color: 'white',
                    boxShadow: '0 0 40px rgba(168,85,247,0.35)',
                  }}
                >
                  LIVE DEMO
                </button>

                <button
                  className="px-8 py-4 rounded-2xl font-mono tracking-[0.2em] text-sm border border-purple-500/30 text-purple-200"
                >
                  GITHUB
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}