'use client'

import { motion } from 'framer-motion'
import AetherCore from './AetherCore'
import VoiceWave from './VoiceWave'
import NeuralParticles from './NeuralParticles'
interface AetherOrbProps {
  isSpeaking: boolean
  isListening: boolean
  isProcessing: boolean
}

export default function AetherOrb({
  isSpeaking,
  isListening,
  isProcessing,
}: AetherOrbProps) {
  return (
    <div className="relative flex items-center justify-center">

      {/* OUTER PULSE */}
      <motion.div
        animate={{
          scale: isSpeaking
            ? [1, 1.4, 1]
            : isListening
            ? [1, 1.25, 1]
            : [1, 1.1, 1],
          opacity: [0.2, 0.7, 0.2],
        }}
        transition={{
          duration: isSpeaking ? 1 : 2.5,
          repeat: Infinity,
        }}
        className="absolute w-[420px] h-[420px] rounded-full border"
        style={{
          borderColor: isSpeaking
            ? 'rgba(34,211,238,0.8)'
            : isListening
            ? 'rgba(168,85,247,0.8)'
            : 'rgba(255,255,255,0.08)',
          boxShadow: isSpeaking
            ? '0 0 120px rgba(34,211,238,0.7)'
            : '0 0 90px rgba(168,85,247,0.35)',
        }}
      />

      {/* ROTATING RING */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="absolute w-[340px] h-[340px] rounded-full border border-cyan-400/20"
      />

      {/* INNER RING */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="absolute w-[260px] h-[260px] rounded-full border border-purple-400/20"
      />

      <VoiceWave
        active={isSpeaking || isListening}
        color={
          isSpeaking
            ? '#22d3ee'
            : isListening
            ? '#a855f7'
            : '#ffffff'
        }
      />
      <NeuralParticles
        active={isSpeaking || isProcessing}
      />

      {/* CORE */}
      <motion.div
        animate={{
          scale: isSpeaking
            ? [1, 1.18, 1]
            : isListening
            ? [1, 1.12, 1]
            : isProcessing
            ? [1, 1.08, 1]
            : [1, 1.03, 1],
        }}
        transition={{
          duration: 1.6,
          repeat: Infinity,
        }}
        className="relative w-52 h-52 rounded-full flex items-center justify-center"
        style={{
          background: isSpeaking
            ? 'radial-gradient(circle, rgba(34,211,238,0.95), rgba(34,211,238,0.1), transparent)'
            : isListening
            ? 'radial-gradient(circle, rgba(168,85,247,0.95), rgba(168,85,247,0.1), transparent)'
            : isProcessing
            ? 'radial-gradient(circle, rgba(250,204,21,0.95), rgba(250,204,21,0.1), transparent)'
            : 'radial-gradient(circle, rgba(168,85,247,0.95), rgba(91,33,182,0.15), transparent)',
          boxShadow: isSpeaking
            ? '0 0 180px rgba(34,211,238,0.8)'
            : isListening
            ? '0 0 160px rgba(168,85,247,0.8)'
            : isProcessing
            ? '0 0 180px rgba(250,204,21,0.8)'
            : '0 0 120px rgba(168,85,247,0.65)',
        }}
      >
        <AetherCore />

        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute w-36 h-36 rounded-full border border-white/10"
        />

        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
          className="w-20 h-20 rounded-full bg-white/90"
          style={{
            boxShadow: '0 0 80px rgba(255,255,255,0.9)',
          }}
        />
      </motion.div>
    </div>
  )
}