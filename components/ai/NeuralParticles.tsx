'use client'

import { motion } from 'framer-motion'

interface NeuralParticlesProps {
  active: boolean
}

export default function NeuralParticles({
  active,
}: NeuralParticlesProps) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">

      {[...Array(45)].map((_, i) => {
        const size = Math.random() * 5 + 2
        const duration = Math.random() * 10 + 8

        return (
          <motion.div
            key={i}
            animate={{
              y: [-400, 400],
              x: [
                Math.random() * 300 - 150,
                Math.random() * 300 - 150,
              ],
              opacity: active
                ? [0, 1, 0]
                : [0, 0.35, 0],
              scale: active
                ? [0.8, 1.8, 0.8]
                : [0.5, 1, 0.5],
            }}
            transition={{
              duration,
              repeat: Infinity,
              ease: 'linear',
              delay: Math.random() * 5,
            }}
            className="absolute rounded-full"
            style={{
              width: size,
              height: size,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: active
                ? 'rgba(34,211,238,0.9)'
                : 'rgba(168,85,247,0.5)',
              boxShadow: active
                ? '0 0 18px rgba(34,211,238,0.9)'
                : '0 0 12px rgba(168,85,247,0.6)',
            }}
          />
        )
      })}
    </div>
  )
}