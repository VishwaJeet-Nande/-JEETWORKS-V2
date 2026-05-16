'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Mic, Sparkles, Volume2, X } from 'lucide-react'
import { model } from '@/lib/gemini'

export default function AetherOverlay() {
  const [open, setOpen] = useState(false)

  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<string[]>([
    'AETHER ONLINE. Neural systems synchronized.',
  ])
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [listeningMode, setListeningMode] = useState(false)

  const recognitionRef = useRef<any>(null)
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null)


  const speak = (text: string) => {
    if (typeof window === 'undefined') return

    const synth = window.speechSynthesis
    synth.cancel()

const utterance = new SpeechSynthesisUtterance(text)

utterance.rate = 1.02
utterance.pitch = 1.08
utterance.volume = 1

const voices = synth.getVoices()

console.log(
  voices.map((v) => ({
    name: v.name,
    lang: v.lang,
  }))
)

const preferred =
  voices.find((v) =>
    v.name.toLowerCase().includes('zira')
  ) ||
  voices.find((v) =>
    v.name.toLowerCase().includes('samantha')
  ) ||
  voices.find((v) =>
    v.name.toLowerCase().includes('google uk english female')
  ) ||
  voices.find((v) =>
    v.name.toLowerCase().includes('female')
  ) ||
  voices.find((v) =>
    v.name.toLowerCase().includes('google')
  )

if (preferred) {
  utterance.voice = preferred
}

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)

    synth.speak(utterance)
  }

  const handleAsk = async (customMessage?: string) => {
    const finalMessage = customMessage || message

    if (!finalMessage.trim()) return

    setIsProcessing(true)

    setMessages((prev) => [
      ...prev,
      `USER: ${finalMessage}`,
      'AETHER: ANALYZING HUMAN INPUT...',
      'AETHER: ACCESSING QUANTUM MEMORY...',
      'AETHER: NEURAL ENGINE ACTIVE...',
    ])

    try {
      const result = await model.generateContent(`
You are AETHER.

AETHER is a futuristic AI operating system and personal AI assistant of Vishwajeet Nande.

Your personality:
- futuristic
- intelligent
- cinematic
- calm
- confident
- concise

About Vishwajeet Nande:
- Founder of INovexia Technologies
- MCA student
- Young tech entrepreneur
- Builds futuristic AI systems
- Skilled in React, Next.js, AI/ML, Node.js, Python, MongoDB, Firebase, Docker, Kubernetes, Cloud

Projects built:
1. Academic Communication System (ACS)
2. LifeLink
3. RIGEL
4. CivicMind AI
5. UrbanMind X

Mission:
To engineer intelligent systems that redefine how humans interact with technology.

Rules:
- Keep answers concise but intelligent.
- Speak naturally like an advanced AI operating system.
- Do not say you are Gemini or Google AI.
- Always behave as AETHER.
- If asked unrelated questions, redirect back to Vishwajeet or his ecosystem.

User question:
${finalMessage}
      `)

      const response = await result.response
      const reply = response.text()
      setStreamingText('')

      for (let i = 0; i < reply.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 12))

        setStreamingText((prev) => prev + reply[i])
      }
      setMessages((prev) => [
        ...prev,
        `AETHER: ${reply}`,
      ])

      setStreamingText('')

      speak(reply)

    } catch (error) {
      console.error(error)

      const fallback =
        'AETHER encountered a neural processing error. Please try again.'

      setMessages((prev) => [
        ...prev,
        `AETHER: ${fallback}`,
      ])

      speak(fallback)
    }

    setIsProcessing(false)
    setMessage('')
  }

const startListening = () => {
  if (typeof window === 'undefined') return

  // Prevent multiple recognizers
  if (recognitionRef.current) {
    try {
      recognitionRef.current.stop()
    } catch (err) {
      console.log(err)
    }
  }

  const SpeechRecognition =
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition

  if (!SpeechRecognition) {
    alert('Speech recognition is not supported in this browser.')
    return
  }

  const recognition = new SpeechRecognition()
  recognitionRef.current = recognition

  recognition.lang = 'en-US'
  recognition.continuous = true
  recognition.interimResults = true
  recognition.maxAlternatives = 1

  let finalTranscript = ''

  setIsListening(true)
  setListeningMode(true)

  setMessages((prev) => [
    ...prev,
    'AETHER: VOICE INPUT ACTIVE.',
    'AETHER: LISTENING FOR COMMAND.',
  ])

  recognition.onstart = () => {
    console.log('AETHER listening started')
  }

  recognition.onresult = (event: any) => {
    let interimTranscript = ''

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript

      if (event.results[i].isFinal) {
        finalTranscript += transcript + ' '
      } else {
        interimTranscript += transcript
      }
    }

    setMessage(finalTranscript + interimTranscript)

    // Reset silence timer every time user speaks
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
    }

    silenceTimerRef.current = setTimeout(() => {
      try {
        recognition.stop()
      } catch (err) {
        console.log(err)
      }
    }, 6000)
  }

  recognition.onerror = (event: any) => {
    console.log('Speech recognition error:', event.error)

    setIsListening(false)
    setListeningMode(false)
  }

  recognition.onend = () => {
    console.log('AETHER listening ended')

    setIsListening(false)
    setListeningMode(false)

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
    }

    recognitionRef.current = null

    if (finalTranscript.trim()) {
      handleAsk(finalTranscript.trim())
    }
  }

  recognition.start()
}

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined') {
        window.speechSynthesis.cancel()

        if (recognitionRef.current) {
          try {
            recognitionRef.current.stop()
          } catch (err) {
            console.log(err)
          }
        }

        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current)
        }
      }
    }
  }, [])

  return (
    <>
      {/* FLOATING AETHER BUTTON */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen(true)}
        className="fixed bottom-8 right-8 z-[9999] w-24 h-24 rounded-full overflow-hidden"
        style={{
          background:
            'radial-gradient(circle, rgba(168,85,247,0.95), rgba(91,33,182,0.95))',
          boxShadow:
            isSpeaking
              ? '0 0 180px rgba(34,211,238,0.9)'
              : '0 0 120px rgba(168,85,247,0.65)',
        }}
      >
        <motion.div
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute inset-0 border border-white/10 rounded-full"
        />

        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
          className="absolute inset-3 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.25), transparent)',
          }}
        />

        <div className="relative z-10 flex items-center justify-center w-full h-full">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
      </motion.button>

      {/* FULLSCREEN AETHER */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] overflow-hidden bg-black/95"
            style={{
              background:
                'radial-gradient(circle at center, rgba(20,10,40,0.96), rgba(2,2,6,0.99))',
              backdropFilter: 'blur(20px)',
            }}
          >
            {/* GRID */}
            <div
              className="absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(168,85,247,0.4) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(168,85,247,0.4) 1px, transparent 1px)
                `,
                backgroundSize: '80px 80px',
              }}
            />
{/* FLOATING PARTICLES */}
<div className="absolute inset-0 overflow-hidden">
  {[...Array(40)].map((_, i) => (
    <motion.div
      key={i}
      animate={{
        y: [0, -120],
        opacity: [0, 1, 0],
        x: [0, Math.random() * 100 - 50],
      }}
      transition={{
        duration: 6 + Math.random() * 8,
        repeat: Infinity,
        delay: Math.random() * 5,
      }}
      className="absolute rounded-full"
      style={{
        width: Math.random() * 4 + 2,
        height: Math.random() * 4 + 2,
        background:
          i % 2 === 0
            ? 'rgba(168,85,247,0.9)'
            : 'rgba(34,211,238,0.9)',
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        boxShadow:
          i % 2 === 0
            ? '0 0 12px rgba(168,85,247,0.8)'
            : '0 0 12px rgba(34,211,238,0.8)',
      }}
    />
  ))}
</div>
            {/* CLOSE */}
            <button
              onClick={() => setOpen(false)}
              className="absolute top-8 right-8 z-50 w-16 h-16 rounded-full flex items-center justify-center bg-white/5 border border-white/10 hover:bg-white/10 transition"
            >
              <X className="w-7 h-7 text-white" />
            </button>

            {/* CENTER CORE */}
            <div className="absolute inset-0 flex items-center justify-center">

              <motion.div
                animate={{
                  rotate: 360,
                }}
                transition={{
                  duration: 40,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="absolute w-[500px] h-[500px] rounded-full border border-purple-500/20"
              />

              <motion.div
                animate={{
                  rotate: -360,
                }}
                transition={{
                  duration: 25,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="absolute w-[380px] h-[380px] rounded-full border border-cyan-400/20"
              />

              <motion.div
                animate={{
                  scale: isSpeaking ? [1, 1.18, 1] : [1, 1.08, 1],
                  opacity: isSpeaking ? [0.8, 1, 0.8] : [0.7, 1, 0.7],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                }}
                className="w-56 h-56 rounded-full flex items-center justify-center relative"
                style={{
                  background:
                    'radial-gradient(circle, rgba(168,85,247,0.95), rgba(91,33,182,0.2), transparent)',
                  boxShadow:
                    '0 0 120px rgba(168,85,247,0.65)',
                }}
              >
                <div
                  className="absolute inset-6 rounded-full"
                  style={{
                    border:
                      '1px solid rgba(255,255,255,0.08)',
                  }}
                />

              <motion.div
                animate={{
                  scale: isSpeaking ? [1, 1.28, 1] : [1, 1.15, 1],
                  rotate: isSpeaking ? [0, 15, -15, 0] : [0, 8, -8, 0],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                }}
              >
                <div className="relative">
                  <Sparkles className="w-16 h-16 text-white" />

                  {(isSpeaking || isListening) && (
                    <motion.div
                      animate={{
                        scale: [1, 1.8],
                        opacity: [0.7, 0],
                      }}
                      transition={{
                        duration: 1.4,
                        repeat: Infinity,
                      }}
                      className="absolute inset-0 rounded-full border border-cyan-300"
                    />
                  )}
                </div>
              </motion.div>
              </motion.div>
            </div>

            {/* TITLE */}
            <div className="absolute top-20 left-1/2 -translate-x-1/2 text-center">

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-7xl font-black tracking-tight"
                style={{
                  background:
                    'linear-gradient(135deg,#fff,#c084fc)',
                  WebkitBackgroundClip: 'text',
                  color: 'transparent',
                }}
              >
                AETHER
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-4 text-purple-300/70 font-mono tracking-[0.5em] uppercase text-sm"
              >
                AI OPERATING SYSTEM
              </motion.p>
            </div>

            {/* TERMINAL */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="absolute left-16 top-1/2 -translate-y-1/2 w-[340px] rounded-[2rem] p-8"
              style={{
                background:
                  'rgba(255,255,255,0.03)',
                border:
                  '1px solid rgba(168,85,247,0.12)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <p className="text-purple-300 font-mono text-xs tracking-[0.3em] uppercase mb-6">
                Neural Terminal
              </p>

              <div className="space-y-3 font-mono text-sm text-white/70 max-h-[280px] overflow-y-auto pr-2">
                {messages.map((msg, index) => (
                  <motion.p
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {msg}
                  </motion.p>
                ))}

                {isSpeaking && (
                  <motion.p
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="text-cyan-300"
                  >
                    AETHER VOICE TRANSMISSION ACTIVE...
                  </motion.p>
                )}

                {isListening && (
                  <motion.p
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="text-purple-300"
                  >
                    AETHER LISTENING...
                  </motion.p>
                )}

                {streamingText && (
                  <motion.div
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     className="mt-4 rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-4"
                  >
                     <p className="text-cyan-200 text-sm leading-relaxed font-mono whitespace-pre-wrap">
                       {streamingText}

                       <motion.span
                         animate={{ opacity: [0, 1, 0] }}
                         transition={{ repeat: Infinity, duration: 1 }}
                         className="ml-1"
                       >
                         ▋
                       </motion.span>
                     </p>
                  </motion.div>
                )}
                {isProcessing && (
                  <motion.p
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="text-yellow-300"
                  >
                    AETHER NEURAL ENGINE ACTIVE...
                  </motion.p>
                )}
              </div>
            </motion.div>

            {/* INFO PANEL */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="absolute right-16 top-1/2 -translate-y-1/2 w-[340px] rounded-[2rem] p-8"
              style={{
                background:
                  'rgba(255,255,255,0.03)',
                border:
                  '1px solid rgba(168,85,247,0.12)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <p className="text-cyan-300 font-mono text-xs tracking-[0.3em] uppercase mb-6">
                Founder Intelligence
              </p>

              <div className="space-y-5 text-white/75">

                <div>
                  <h3 className="text-white font-semibold mb-1">
                    Founder
                  </h3>

                  <p className="text-sm">
                    Vishwajeet Nande
                  </p>
                </div>

                <div>
                  <h3 className="text-white font-semibold mb-1">
                    Company
                  </h3>

                  <p className="text-sm">
                    INovexia Technologies
                  </p>
                </div>

                <div>
                  <h3 className="text-white font-semibold mb-1">
                    Systems Built
                  </h3>

                  <p className="text-sm">
                    ACS • RIGEL • CivicMind • UrbanMind • LifeLink
                  </p>
                </div>

                <div>
                  <h3 className="text-white font-semibold mb-1">
                    Mission
                  </h3>

                  <p className="text-sm">
                    Engineering intelligent systems for the future.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* INPUT */}
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-[760px] max-w-[92vw]">

              <div
                className="flex items-center gap-4 px-8 py-6 rounded-[2rem]"
                style={{
                  background:
                    'rgba(255,255,255,0.04)',
                  border:
                    '1px solid rgba(168,85,247,0.12)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAsk()
                    }
                  }}
                  placeholder="Ask AETHER about Vishwajeet..."
                  className="flex-1 bg-transparent outline-none text-white text-lg placeholder:text-white/30"
                />

                <div className="flex items-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={startListening}
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                  >
                    {listeningMode ? (
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1 }}
                      >
                        <Volume2 className="w-6 h-6 text-cyan-300" />
                      </motion.div>
                    ) : (
                      <Mic className="w-6 h-6 text-white" />
                    )}
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleAsk()}
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{
                      background:
                        'linear-gradient(135deg,#7c3aed,#a855f7)',
                      boxShadow:
                        '0 0 40px rgba(168,85,247,0.45)',
                    }}
                  >
                    <Sparkles className="w-6 h-6 text-white" />
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}