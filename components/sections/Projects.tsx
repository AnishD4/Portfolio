'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion'
import CountUp from 'react-countup'
import { ArrowUpRight } from 'lucide-react'
import SectionHeading from '@/components/ui/SectionHeading'
import Reveal from '@/components/ui/Reveal'
import Modal from '@/components/ui/Modal'
import LiquidGlass from '@/components/ui/LiquidGlass'
import GlassButton from '@/components/ui/GlassButton'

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

const ACCENT: Record<Project['category'], string> = {
  'AI/ML': '#ff4655',
  Web: '#7fa7ff',
  Cybersecurity: '#a9c1ff',
  Biology: '#a9c1ff',
  'Computer Vision': '#5d7cff',
}

// Only show filters that actually have projects
const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))]

function ProjectCard({ project, index, onOpen }: { project: Project; index: number; onOpen: () => void }) {
  const accent = ACCENT[project.category]
  return (
    <button
      onClick={onOpen}
      className="glass-card spotlight is-interactive group flex h-full w-full flex-col overflow-hidden text-left"
    >
      {/* generative cover */}
      <div
        className="relative h-40 overflow-hidden rounded-t-[1.5rem]"
        style={{
          background: `radial-gradient(120% 120% at ${20 + ((index * 23) % 60)}% 0%, ${accent}66, transparent 60%), radial-gradient(80% 80% at 100% 100%, #1e3a8a88, transparent 70%)`,
        }}
      >
        <span className="absolute bottom-3 left-5 font-mono text-[11px] uppercase tracking-[0.25em] text-white/70">
          {project.category}
        </span>
        <span className="absolute -bottom-6 right-3 font-display text-8xl font-semibold text-white/[0.08] transition-transform duration-700 group-hover:-translate-y-2">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="flex items-start justify-between gap-3 font-display text-xl font-semibold text-white">
          {project.title}
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-white/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-white/60">{project.description}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {project.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="chip">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </button>
  )
}

/** Card wrapper that tilts in 3D according to its distance from the viewport centre while the track slides. */
function TiltSlot({ x, children }: { x: MotionValue<number>; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [center, setCenter] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setCenter(el.offsetLeft + el.offsetWidth / 2)
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const d = (v: number) => {
    const vw = typeof window === 'undefined' ? 1440 : window.innerWidth
    return Math.max(-1, Math.min(1, (center + v - vw / 2) / (vw / 2)))
  }
  const rotateY = useTransform(x, (v) => d(v) * -16)
  const scale = useTransform(x, (v) => 1 - Math.abs(d(v)) * 0.08)
  const opacity = useTransform(x, (v) => 1 - Math.abs(d(v)) * 0.35)
  return (
    <motion.div ref={ref} style={{ rotateY, scale, opacity }} className="h-[440px] w-[min(82vw,400px)] shrink-0">
      {children}
    </motion.div>
  )
}

export default function Projects() {
  const [selected, setSelected] = useState<Project | null>(null)
  const [active, setActive] = useState('All')
  const [pinned, setPinned] = useState(true)
  const [distance, setDistance] = useState(0)
  const sectionRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  const filtered = active === 'All' ? projects : projects.filter((p) => p.category === active)

  // Pinned horizontal scroll on desktop; native swipe carousel on small screens / reduced motion
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)')
    const update = () => setPinned(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track || !pinned) return
    const measure = () => setDistance(Math.max(0, track.scrollWidth - window.innerWidth))
    const ro = new ResizeObserver(measure)
    ro.observe(track)
    window.addEventListener('resize', measure)
    measure()
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [pinned, active])

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance])
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  const [count, setCount] = useState(1)
  useMotionValueEvent(scrollYProgress, 'change', (v) =>
    setCount(Math.min(filtered.length, Math.max(1, Math.round(v * (filtered.length - 1)) + 1)))
  )

  const tabs = (
    <div role="tablist" aria-label="Filter projects" className="glass-card flex flex-wrap justify-center gap-1 rounded-full p-1.5">
      {categories.map((cat) => {
        const on = active === cat
        return (
          <button
            key={cat}
            role="tab"
            aria-selected={on}
            onClick={() => setActive(cat)}
            className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${on ? 'text-white' : 'text-white/55 hover:text-white'}`}
          >
            <span className="relative">{cat}</span>
            {on && (
              <motion.span layoutId="project-lens" className="pointer-events-none absolute inset-0" transition={{ type: 'spring', stiffness: 400, damping: 32 }}>
                <LiquidGlass radius={999} strength={-45} tint={0.1} blur={0.5} glint={false} className="h-full w-full" />
              </motion.span>
            )}
          </button>
        )
      })}
    </div>
  )

  const cards = filtered.map((project) => (
    <ProjectCard key={project.title} project={project} index={projects.indexOf(project)} onOpen={() => setSelected(project)} />
  ))

  return (
    <section id="projects" className="relative">
      <div className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 md:pt-28 lg:px-8">
        <SectionHeading index="05" eyebrow="Projects" title="What I've built." />
        <Reveal className="flex flex-wrap items-center justify-between gap-4">
          {tabs}
          <p className="hidden font-mono text-xs text-white/45 md:block">Scroll to explore →</p>
        </Reveal>
      </div>

      {pinned ? (
        <div ref={sectionRef} style={{ height: `calc(100vh + ${distance}px)` }} className="relative">
          <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
            <motion.div
              ref={trackRef}
              style={{ x, perspective: 1200 }}
              className="flex w-max gap-6 pl-[max(1.5rem,calc((100vw-72rem)/2+2rem))] pr-[12vw]"
            >
              {filtered.map((project, i) => (
                <TiltSlot key={project.title} x={x}>
                  {cards[i]}
                </TiltSlot>
              ))}
            </motion.div>
            <div className="mx-auto mt-10 flex w-full max-w-6xl items-center gap-4 px-8">
              <span className="font-mono text-xs tabular-nums text-white/60">
                {String(count).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}
              </span>
              <div className="h-px flex-1 overflow-hidden bg-white/10">
                <motion.div style={{ width: bar }} className="h-full bg-gradient-to-r from-[#ff4655] via-[#e3e9f6] to-[#7fa7ff]" />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-6 [scrollbar-width:none]" data-lenis-prevent>
          {cards.map((card, i) => (
            <div key={filtered[i].title} className="h-[440px] w-[82vw] max-w-[400px] shrink-0 snap-center">
              {card}
            </div>
          ))}
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-white/55">
          The science behind the cancer-inhibitor model is in my{' '}
          <a href="#research" className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
            published research
          </a>
          , and the competitions these projects came from are under{' '}
          <a href="#honors" className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
            achievements
          </a>
          .
        </p>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.title ?? ''} subtitle={selected?.category}>
        {selected && (
          <div className="space-y-7">
            <div className="flex flex-wrap gap-2">
              {selected.tags.map((tag) => (
                <span key={tag} className="chip">
                  {tag}
                </span>
              ))}
            </div>
            <div>
              <h4 className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Overview</h4>
              <p className="leading-relaxed text-white/75">{selected.description}</p>
              <p className="mt-2 leading-relaxed text-white/75">{selected.details}</p>
            </div>
            {selected.stats && (
              <div className="grid grid-cols-3 gap-3">
                {selected.stats.map((stat) => (
                  <div key={stat.label} className="rounded-2xl bg-white/[0.06] p-4 text-center shadow-[inset_1px_1px_0_rgba(255,255,255,0.15)]">
                    <p className="font-display text-xl font-semibold text-[#7fa7ff]">
                      {typeof stat.value === 'number' ? <CountUp end={stat.value} /> : stat.value}
                    </p>
                    <p className="mt-1 text-xs text-white/50">{stat.label}</p>
                  </div>
                ))}
              </div>
            )}
            {selected.features && (
              <div>
                <h4 className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Features</h4>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selected.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-white/75">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#ff4655]" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {selected.links && selected.links.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {selected.links.map((link) => (
                  <GlassButton key={link.url} href={link.url} external tone="ember" size="sm">
                    {link.label} <ArrowUpRight className="h-3.5 w-3.5" />
                  </GlassButton>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </section>
  )
}
