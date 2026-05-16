'use client'

import { motion } from 'framer-motion'

interface VoiceWaveProps {
  active: boolean
  color?: string
}

export default function VoiceWave({
  active,
  color = '#22d3ee',
}: VoiceWaveProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">

      <div className="flex items-end gap-1 h-32">

        {[...Array(40)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              height: active
                ? [
                    10,
                    Math.random() * 90 + 20,
                    15,
                    Math.random() * 70 + 10,
                  ]
                : [10, 14, 10],
              opacity: active ? [0.4, 1, 0.4] : 0.15,
            }}
            transition={{
              duration: 0.5 + Math.random() * 0.6,
              repeat: Infinity,
            }}
            className="w-[3px] rounded-full"
            style={{
              background: color,
              boxShadow: `0 0 12px ${color}`,
            }}
          />
        ))}

      </div>
    </div>
  )
}