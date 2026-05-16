'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import ProjectModal from '@/components/ui/ProjectModal'

const PROJECTS = [
  {
    title: 'Academic Communication System',
    short: 'ACS',
    desc: 'Smart communication platform connecting schools, teachers, parents, and students.',
    tech: ['React', 'Node.js', 'MongoDB', 'AI'],
    image: '/images/projects/acs.jpg',
    tags: ['AI', 'Education', 'Communication'],
    description:
      'ACS is a centralized academic communication ecosystem designed to improve transparency and engagement between institutions, teachers, students, and parents through intelligent workflows and real-time notifications.',
    features: [
      'Real-time communication',
      'Attendance tracking',
      'Centralized announcements',
      'Parent-teacher engagement',
      'Student activity management',
    ],
    vision:
      'To modernize educational communication through scalable intelligent systems.',
  },

  {
    title: 'LifeLink',
    short: 'LL',
    desc: 'AI-powered emergency response and ambulance coordination platform.',
    tech: ['Next.js', 'Firebase', 'Maps API'],
    image: '/images/projects/lifelink.jpg',
    tags: ['Healthcare', 'AI', 'Emergency'],
    description:
      'LifeLink is an intelligent emergency coordination system enabling fast ambulance dispatching, live tracking, and optimized emergency response workflows.',
    features: [
      'Real-time ambulance tracking',
      'Emergency dispatch optimization',
      'AI-assisted coordination',
      'Location intelligence',
      'Driver communication system',
    ],
    vision:
      'To reduce emergency response delays using intelligent infrastructure.',
  },

  {
    title: 'RIGEL',
    short: 'RG',
    desc: 'Graph-native hybrid memory engine for intelligent AI systems.',
    tech: ['Python', 'AI/ML', 'Graph Systems'],
    image: '/images/projects/rigel.jpg',
    tags: ['AI', 'Memory Systems', 'Graphs'],
    description:
      'RIGEL transforms user interactions into connected knowledge graphs enabling explainable and long-term AI memory architectures.',
    features: [
      'Knowledge graph memory',
      'Semantic retrieval',
      'Multi-user isolation',
      'Explainable reasoning',
      'AI reinforcement workflows',
    ],
    vision:
      'To build transparent and scalable memory architectures for next-generation AI.',
  },

  {
    title: 'UrbanMind X',
    short: 'UX',
    desc: 'AI-powered digital twin platform for intelligent campuses.',
    tech: ['Simulation', 'AI', 'Analytics'],
    image: '/images/projects/urbanmind.jpg',
    tags: ['Smart Cities', 'AI', 'Simulation'],
    description:
      'UrbanMind X simulates infrastructure behavior, energy systems, and traffic patterns using predictive AI-driven digital twins.',
    features: [
      'Traffic flow simulation',
      'Energy optimization',
      'Infrastructure prediction',
      'Decision intelligence',
      'Digital twin architecture',
    ],
    vision:
      'To transform campuses into intelligent micro-cities.',
  },

  {
    title: 'CivicMind AI',
    short: 'CM',
    desc: 'Governance intelligence platform powered by artificial intelligence.',
    tech: ['NLP', 'AI', 'Dashboards'],
    image: '/images/projects/civicmind.jpg',
    tags: ['Governance', 'AI', 'Analytics'],
    description:
      'CivicMind AI converts fragmented civic data into actionable governance intelligence using predictive AI workflows.',
    features: [
      'Complaint analysis',
      'Citizen feedback intelligence',
      'Predictive governance',
      'AI dashboards',
      'Decision optimization',
    ],
    vision:
      'To enable faster and smarter governance through AI systems.',
  },
]

export default function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<any>(null)

  return (
    <section
      id="work"
      className="relative py-32 px-8 md:px-12 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mb-20"
        >
          <p className="font-mono text-purple-400 tracking-[0.3em] uppercase text-xs mb-4">
            Selected Projects
          </p>

          <h2
            className="text-5xl md:text-7xl font-black leading-none"
            style={{
              background:
                'linear-gradient(135deg,#ffffff 0%,#c084fc 50%,#7c3aed 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Building
            <br />
            Future Systems
          </h2>
        </motion.div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">

          {PROJECTS.map((project, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: index * 0.08 }}
              viewport={{ once: true }}
              whileHover={{
                y: -10,
                scale: 1.02,
              }}
              className="group relative rounded-3xl overflow-hidden"
              style={{
                background:
                  'linear-gradient(180deg, rgba(20,20,35,0.95), rgba(5,5,10,0.95))',
                border: '1px solid rgba(168,85,247,0.18)',
                backdropFilter: 'blur(12px)',
                boxShadow: '0 0 40px rgba(168,85,247,0.08)',
              }}
            >
              {/* Glow */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500"
                style={{
                  background:
                    'radial-gradient(circle at top, rgba(168,85,247,0.18), transparent 70%)',
                }}
              />

              <div className="relative p-8 flex flex-col h-full">

                {/* Short badge */}
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold mb-8"
                  style={{
                    background:
                      'linear-gradient(135deg,#a855f7,#7c3aed)',
                    color: '#fff',
                    boxShadow: '0 0 30px rgba(168,85,247,0.4)',
                  }}
                >
                  {project.short}
                </div>

                {/* Title */}
                <h3 className="text-2xl font-bold text-white mb-4">
                  {project.title}
                </h3>

                {/* Description */}
                <p className="text-white/60 leading-relaxed mb-8">
                  {project.desc}
                </p>

                {/* Tech stack */}
                <div className="flex flex-wrap gap-2 mt-auto mb-8">
                  {project.tech.map((tech, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-full text-xs font-mono"
                      style={{
                        background: 'rgba(168,85,247,0.12)',
                        border: '1px solid rgba(168,85,247,0.2)',
                        color: 'rgba(220,200,255,0.85)',
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Button */}
                <button
                  onClick={() => setSelectedProject(project)}
                  className="w-full py-3 rounded-xl font-mono tracking-[0.2em] uppercase text-xs transition hover:scale-[1.02]"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(168,85,247,0.18), rgba(124,58,237,0.1))',
                    border: '1px solid rgba(168,85,247,0.25)',
                    color: '#d8b4fe',
                  }}
                >
                  View Project
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        isOpen={!!selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  )
}