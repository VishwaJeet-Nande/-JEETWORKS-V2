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
    github: 'https://github.com/VishwaJeet-Nande',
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
    github: 'https://github.com/VishwaJeet-Nande-lifelink-ai',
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
    github: 'https://github.com/VishwaJeet-Nande-rigel-ai',
  },

{
  title: 'UrbanMind X',
  short: 'UX',
  desc: 'Production-ready AI-powered digital twin platform for intelligent campuses and smart city infrastructure.',
  tech: [
    'Next.js',
    'FastAPI',
    'PostgreSQL',
    'OpenAI',
    'Leaflet',
    'TypeScript',
  ],
  image: '/images/projects/urbanmind.jpg',
  tags: ['Smart Cities', 'AI', 'Production'],
  description:
    'UrbanMind X is a production-ready AI platform that combines digital twins, real-time mapping, intelligent analytics, and AI-powered insights to help campuses and smart cities monitor infrastructure, visualize assets, and make data-driven decisions. The platform is fully deployed with a custom domain and modern cloud infrastructure.',
  features: [
    'Live Digital Twin Dashboard',
    'Interactive OpenStreetMap Integration',
    'AI-powered Infrastructure Insights',
    'Real-time Analytics',
    'Secure JWT Authentication',
    'Cloud Deployment on Vercel & Render',
  ],
  vision:
    'To build an AI Operating System for intelligent campuses and future smart cities.',
  github: 'https://github.com/VishwaJeet-Nande-UrbanMind-X',
  live: 'https://urbanmindx.inovexia.in',
  status: 'Production',
  metrics: [
    ['STATUS', 'PRODUCTION'],
    ['DEPLOYMENT', 'LIVE'],
    ['PLATFORM', 'WEB'],
    ['AI', 'ACTIVE'],
  ],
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
    github: 'https://github.com/VishwaJeet-Nande-civicmind-ai',
  },
]

export default function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<any>(null)

  return (
    <section
      id="projects"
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">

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
              className="group relative rounded-[2rem] overflow-hidden transition-all duration-500"
              style={{
                background:
                  'linear-gradient(180deg, rgba(10,10,18,0.98), rgba(3,3,8,0.98))',
                border: '1px solid rgba(168,85,247,0.22)',
                backdropFilter: 'blur(18px)',
                boxShadow: '0 0 80px rgba(168,85,247,0.12)',
              }}
            >
              {/* AMBIENT SYSTEM */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">

                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.18, 0.35, 0.18],
                  }}
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                  }}
                  className="absolute -top-20 -right-20 w-[220px] h-[220px] rounded-full blur-[90px]"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(168,85,247,0.4), transparent)',
                  }}
                />

                <div
                  className="absolute inset-0 opacity-[0.05]"
                  style={{
                    backgroundImage:
                      'linear-gradient(to bottom, transparent 50%, rgba(255,255,255,0.08) 50%)',
                    backgroundSize: '100% 4px',
                  }}
                />
              </div>

              <div className="relative p-9 flex flex-col h-full min-h-[520px]">

                {/* PROJECT IMAGE */}
                <div className="relative h-[220px] rounded-[1.5rem] overflow-hidden mb-8 border border-white/5">

                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover scale-105 group-hover:scale-110 transition duration-700"
                  />

                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(5,5,10,0.98), rgba(5,5,10,0.15), transparent)',
                    }}
                  />

                  <div className="absolute top-5 left-5 px-4 py-2 rounded-full bg-cyan-400/10 border border-cyan-400/20 backdrop-blur-xl shadow-[0_0_25px_rgba(34,211,238,0.25)]">
                    <p className="text-[10px] text-cyan-300 font-mono tracking-[0.3em] uppercase">
                      AI SYSTEM
                    </p>
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-3xl font-black text-white mb-5 tracking-tight leading-tight">
                  {project.title}
                </h3>

                {/* Description */}
                <p className="text-white/70 leading-relaxed mb-8 text-[15px]">
                  {project.desc}
                </p>

                {/* SYSTEM METRICS */}
                <div className="grid grid-cols-2 gap-3 mb-8">

                  {[
                    ['STATUS', 'ONLINE'],
                    ['LATENCY', '0.2s'],
                    ['AI LOAD', '98%'],
                    ['MODE', 'ACTIVE'],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-2xl p-4 border border-white/10"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                      }}
                    >
                      <p className="text-[9px] text-cyan-300 font-mono tracking-[0.25em] mb-2">
                        {label}
                      </p>

                      <h4 className="text-white text-sm font-bold">
                        {value}
                      </h4>
                    </div>
                  ))}
                </div>

                {/* Tech stack */}
                <div className="flex flex-wrap gap-3 mt-auto mb-8">
                  {project.tech.map((tech, i) => (
                    <span
                      key={i}
                      className="px-4 py-2 rounded-full text-xs font-mono transition duration-300 hover:scale-105"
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
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setSelectedProject(project)}
                    className="py-4 rounded-2xl font-mono tracking-[0.25em] uppercase text-xs transition duration-300 hover:scale-[1.02]"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(124,58,237,0.95), rgba(168,85,247,0.9))',
                      border: '1px solid rgba(168,85,247,0.3)',
                      color: '#ffffff',
                      boxShadow: '0 0 40px rgba(168,85,247,0.25)',
                    }}
                  >
                    View Project
                  </button>

                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center py-4 rounded-2xl font-mono tracking-[0.25em] uppercase text-xs transition duration-300 hover:scale-[1.02]"
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#ffffff',
                    }}
                  >
                    GitHub
                  </a>
                </div>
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