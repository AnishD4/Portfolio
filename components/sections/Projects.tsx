'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import CountUp from 'react-countup'
import { useInView } from 'react-intersection-observer'

interface Project {
  title: string
  description: string
  tags: string[]
  category: 'AI/ML' | 'Web' | 'Cybersecurity' | 'Biology' | 'Computer Vision'
  details: string
  features?: string[]
  stats?: { label: string; value: string | number }[]
  links?: { label: string; url: string }[]
}

const projects: Project[] = [
  {
    title: 'Cancer Protein Inhibitor Predictor',
    description: 'Deep learning model (526K+ parameters) predicting chemical molecules that inhibit cancer-related proteins.',
    tags: ['Deep Learning', 'Python', 'CNNs', 'Computational Biology'],
    category: 'AI/ML',
    details: 'Achieves ~95–98% test accuracy, enabling rapid virtual screening that slashes experimental search space.',
    features: ['526K+ parameters', '95-98% accuracy', 'Virtual screening', 'Molecular prediction'],
    stats: [
      { label: 'Parameters', value: '526K+' },
      { label: 'Accuracy', value: '97%' },
      { label: 'Dev Time', value: '3 mo' }
    ]
  },
  {
    title: 'Minesweeper AI',
    description: 'AI using logic and constraint propagation to identify safe cells and predict mines.',
    tags: ['Python', 'Logic', 'Algorithms'],
    category: 'AI/ML',
    details: 'Logical inference and knowledge-based reasoning to solve Minesweeper without guessing.',
    features: ['Logic inference', 'Knowledge base', 'Constraint propagation', 'Edge cases'],
    links: [{ label: 'CS50', url: 'https://cs50.harvard.edu/ai/' }]
  },
  {
    title: 'Snake RL Agent',
    description: 'Reinforcement learning agent trained to play Snake using reward feedback.',
    tags: ['RL', 'Python', 'Pygame'],
    category: 'AI/ML',
    details: 'Continuously improved over 10,000+ episodes using Q-learning.',
    stats: [
      { label: 'Episodes', value: '10000+' },
      { label: 'Max Score', value: '247' },
      { label: 'Improvement', value: '+340%' }
    ]
  },
  {
    title: 'A* Maze Solver',
    description: 'A* pathfinding with heuristic evaluation for optimal maze solutions.',
    tags: ['Algorithms', 'Python', 'Pathfinding'],
    category: 'AI/ML',
    details: 'A* search with Manhattan distance heuristic and visualization.',
    features: ['A* algorithm', 'Heuristic search', 'Visualization', 'Comparisons']
  },
  {
    title: 'Clash Royale Emote Recognizer',
    description: 'Computer vision system identifying in-game emotes using image extraction.',
    tags: ['Computer Vision', 'Python', 'OpenCV'],
    category: 'Computer Vision',
    details: 'Facial landmark detection and custom preprocessing pipelines.',
    features: ['Face detection', 'Landmarks', 'Pattern matching', 'Classification']
  },
  {
    title: 'ACL Programming Hub',
    description: 'Competition platform for tournament with 100+ attendees.',
    tags: ['React', 'Web Dev', 'Responsive'],
    category: 'Web',
    details: 'Used by 1,200+ students globally with modern React design.',
    stats: [
      { label: 'Attendees', value: '100+' },
      { label: 'Users', value: '1,200+' },
      { label: 'Budget', value: '$3.9K' }
    ]
  },
  {
    title: 'AKKA Website',
    description: 'Production website developed during internship.',
    tags: ['React', 'Design', 'UX'],
    category: 'Web',
    details: 'Responsive design with stakeholder collaboration.',
    features: ['Responsive', 'Optimized', 'Collaborative', 'Modern']
  }
]

const categories = ['All', 'AI/ML', 'Web', 'Cybersecurity', 'Biology', 'Computer Vision']

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [activeCategory, setActiveCategory] = useState('All')
  const { ref: titleRef, inView: titleInView } = useInView({ triggerOnce: true, threshold: 0.3 })

  const filteredProjects = activeCategory === 'All'
    ? projects
    : projects.filter(p => p.category === activeCategory)

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null)
    }
    if (selectedProject) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [selectedProject])

  return (
    <section id="projects" className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          ref={titleRef}
          initial={{ opacity: 0, y: 20 }}
          animate={titleInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white font-display">
            What I&apos;ve Built
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-[#FF6B35] to-[#4FC3F7] mx-auto mt-4" />
        </motion.div>

        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map(cat => (
            <motion.button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2 rounded-full font-semibold transition-all ${
                activeCategory === cat
                  ? 'bg-[#FF6B35] text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {cat}
            </motion.button>
          ))}
        </div>

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredProjects.map((project, idx) => (
              <motion.button
                key={project.title}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => setSelectedProject(project)}
                className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all hover:border-[#FF6B35]/50 hover:-translate-y-2 text-left"
              >
                <div className="h-1 w-12 bg-[#FF6B35] rounded mb-4 group-hover:w-full transition-all" />
                <h3 className="text-lg font-semibold text-white mb-2">
                  {project.title}
                </h3>
                <p className="text-gray-300 text-sm mb-4">
                  {project.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.tags.slice(0, 3).map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-[#4FC3F7]/20 text-[#4FC3F7] rounded-full text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-900 border border-white/10 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-gray-900 border-b border-white/10 px-6 py-4 flex justify-between items-center">
                <h3 className="text-xl font-bold text-white">
                  {selectedProject.title}
                </h3>
                <button
                  onClick={() => setSelectedProject(null)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                  aria-label="Close"
                >
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="px-6 py-4 space-y-6">
                <div className="flex flex-wrap gap-2">
                  {selectedProject.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-[#FF6B35]/20 text-[#FF6B35] rounded-full text-sm font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div>
                  <h4 className="font-semibold text-white mb-2">Overview</h4>
                  <p className="text-gray-300">{selectedProject.details}</p>
                </div>

                {selectedProject.stats && (
                  <div className="grid grid-cols-3 gap-4">
                    {selectedProject.stats.map((stat, idx) => (
                      <div key={idx} className="bg-white/5 rounded-lg p-3 text-center">
                        <p className="text-[#4FC3F7] font-bold text-lg">
                          {typeof stat.value === 'string' ? stat.value : <CountUp end={stat.value as number} />}
                        </p>
                        <p className="text-gray-400 text-xs">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                )}

                {selectedProject.features && (
                  <div>
                    <h4 className="font-semibold text-white mb-2">Features</h4>
                    <ul className="space-y-2">
                      {selectedProject.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start text-gray-300 text-sm">
                          <span className="text-[#FF6B35] mr-2">+</span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedProject.links && selectedProject.links.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {selectedProject.links.map(link => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-4 py-2 bg-[#FF6B35] hover:bg-[#E85A2D] text-white rounded-lg text-sm font-semibold transition-colors"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

