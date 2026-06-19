'use client'
/**
 * app/page.tsx
 * ─────────────────────────────────────────────────────────────
 * Root page — wires LoadingScreen → NeuralNetworkScene → HeroSection.
 *
 * Lazy-loads Three.js scene (ssr: false) to avoid SSR issues.
 * Loading screen gates the hero reveal with a cinematic transition.
 * ─────────────────────────────────────────────────────────────
 */
import Navbar from '@/components/layout/Navbar'
import ProjectModal from '@/components/ui/ProjectModal'
import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence, motion } from 'framer-motion'

import LoadingScreen from '@/components/LoadingScreen'
import HeroSection   from '@/components/sections/Hero/HeroSection'
import ProjectsSection from '@/components/sections/Projects/ProjectsSection'
import AboutSection from '@/components/sections/About/AboutSection'
import AetherAssistant from '@/components/ai/AetherAssistant'
import AetherOverlay from '@/components/ai/AetherOverlay'
import ContactSection from '@/components/sections/Contact/ContactSection'
import ResearchSection from '@/components/sections/Research/ResearchSection'

// Three.js scene — lazy, no SSR
const NeuralNetworkScene = dynamic(
  () => import('@/components/three/scenes/NeuralNetworkScene'),
  { ssr: false, loading: () => null }
)

export default function HomePage() {
  const [loaded, setLoaded] = useState(false)

  const handleLoaded = useCallback(() => setLoaded(true), [])

  return (
    <main style={{ background: '#030304', minHeight: '100vh', position: 'relative' }}>

      {/* Three.js neural field — always mounted, z=0 */}
      {loaded && <NeuralNetworkScene />}

      {/* Loading screen */}
      <AnimatePresence mode="wait">
        {!loaded && (
          <LoadingScreen key="loader" onComplete={handleLoaded} minDuration={4800} />
        )}
      </AnimatePresence>

      {/* Hero section — fades in after load */}
      <AnimatePresence>
        {loaded && (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <Navbar />
            <HeroSection />
            <ProjectsSection />
            <AboutSection />
            <ResearchSection />
            <AetherOverlay />
            <ContactSection />
            {/* Future sections go here:
            <AboutSection />
            <WorkSection />
            <SkillsSection />
            <TestimonialsSection />
            <ContactSection />
            
            */}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
