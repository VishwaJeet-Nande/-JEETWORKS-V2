'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Sparkles } from 'lucide-react'

const RESPONSES: Record<string, string> = {
  who: 'Vishwajeet Nande is the founder of INovexia Technologies and a young AI systems architect focused on building intelligent platforms for the future.',

  skills:
    'Vishwajeet specializes in React, Next.js, AI systems, Node.js, Python, MongoDB, cloud systems, and futuristic product architecture.',

  rigel:
    'RIGEL is a graph-native hybrid memory engine designed for explainable and long-term AI memory systems.',

  acs:
    'ACS is an intelligent academic communication ecosystem connecting institutions, teachers, students, and parents.',

  lifelink:
    'LifeLink is an AI-powered emergency response and ambulance coordination platform.',

  inovexia:
    'INovexia Technologies is a future-focused technology company building intelligent AI systems and scalable digital platforms.',

  vision:
    'The vision is to engineer intelligent systems that redefine how humans interact with technology.',

  contact:
    'You can contact Vishwajeet through LinkedIn, GitHub, Instagram, or email available in the contact section.',
}

export default function AetherAssistant() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: 'AETHER online. Ask me about Vishwajeet, INovexia, or his AI systems.',
    },
  ])

  const [input, setInput] = useState('')

  const generateResponse = (question: string) => {
    const q = question.toLowerCase()

    if (q.includes('who')) return RESPONSES.who
    if (q.includes('skill')) return RESPONSES.skills
    if (q.includes('rigel')) return RESPONSES.rigel
    if (q.includes('acs')) return RESPONSES.acs
    if (q.includes('lifelink')) return RESPONSES.lifelink
    if (q.includes('inovexia')) return RESPONSES.inovexia
    if (q.includes('vision')) return RESPONSES.vision
    if (q.includes('contact')) return RESPONSES.contact

    return 'AETHER could not fully process that request. Try asking about projects, technologies, vision, or the founder.'
  }

  const handleSend = () => {
    if (!input.trim()) return

    const userMessage = {
      role: 'user',
      text: input,
    }

    const aiMessage = {
      role: 'ai',
      text: generateResponse(input),
    }

    setMessages((prev: any) => [...prev, userMessage, aiMessage])
    setInput('')
  }

  return (
    <>
      {/* FLOATING BUTTON */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen(true)}
        className="fixed bottom-8 right-8 z-[9999] w-20 h-20 rounded-full flex items-center justify-center"
        style={{
          background:
            'radial-gradient(circle, rgba(168,85,247,0.95), rgba(91,33,182,0.95))',
          boxShadow: '0 0 60px rgba(168,85,247,0.55)',
        }}
      >
        <motion.div
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute inset-0 rounded-full border border-white/10"
        />

        <Sparkles className="w-8 h-8 text-white" />
      </motion.button>

      {/* PANEL */}
      <div id="aether">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{
              duration: 0.35,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="fixed bottom-32 right-8 z-[9999] w-[420px] max-w-[90vw] rounded-[2rem] overflow-hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(12,12,20,0.96), rgba(4,4,8,0.98))',
              border: '1px solid rgba(168,85,247,0.18)',
              boxShadow: '0 0 80px rgba(168,85,247,0.18)',
              backdropFilter: 'blur(20px)',
            }}
          >
            {/* HEADER */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between">

              <div className="flex items-center gap-4">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(168,85,247,0.95), rgba(91,33,182,0.95))',
                    boxShadow: '0 0 40px rgba(168,85,247,0.45)',
                  }}
                >
                  <Sparkles className="w-6 h-6 text-white" />
                </div>

                <div>
                  <h3 className="text-white font-bold text-lg">
                    AETHER
                  </h3>

                  <p className="text-purple-300 text-xs font-mono tracking-[0.2em]">
                    AI OPERATING SYSTEM
                  </p>
                </div>
              </div>

              <button
                onClick={() => setOpen(false)}
                className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 transition"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* CHAT */}
            <div className="h-[420px] overflow-y-auto p-6 space-y-5">

              {messages.map((msg: any, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${
                    msg.role === 'user'
                      ? 'justify-end'
                      : 'justify-start'
                  }`}
                >
                  <div
                    className="max-w-[80%] px-5 py-4 rounded-2xl text-sm leading-relaxed"
                    style={{
                      background:
                        msg.role === 'user'
                          ? 'linear-gradient(135deg,#7c3aed,#a855f7)'
                          : 'rgba(255,255,255,0.05)',
                      color:
                        msg.role === 'user'
                          ? '#fff'
                          : 'rgba(255,255,255,0.82)',
                      border:
                        msg.role === 'ai'
                          ? '1px solid rgba(168,85,247,0.12)'
                          : 'none',
                    }}
                  >
                    {msg.text}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* INPUT */}
            <div className="p-5 border-t border-white/5 flex gap-3">

              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask AETHER..."
                className="flex-1 rounded-2xl px-5 py-4 bg-white/5 border border-white/5 text-white outline-none"
              />

              <button
                onClick={handleSend}
                className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{
                  background:
                    'linear-gradient(135deg,#7c3aed,#a855f7)',
                }}
              >
                <MessageCircle className="w-5 h-5 text-white" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </>
  )
}