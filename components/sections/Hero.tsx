'use client'

import Image from 'next/image'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowDown, ArrowUpRight, Download } from 'lucide-react'
import GlassButton from '@/components/ui/GlassButton'
import LiquidGlass from '@/components/ui/LiquidGlass'
import { play } from '@/lib/sound'
import WebGLSafe from '@/components/visuals/WebGLSafe'
import { LetterRise, Scramble } from '@/components/ui/KineticText'

const HeroScene = dynamic(() => import('@/components/visuals/HeroScene'), { ssr: false })

// Order matches the particle shapes in lib/particleShapes (neural, trophy, laptop, shield, dna, track, belt)
const ROLES = [
  'Machine-Learning Developer',
  'Hackathon Champion',
  'Competitive Programmer',
  'Chess Player',
  'Cybersecurity Learner',
  'Biology Researcher',
  'Track & Field Athlete',
  '2nd-Degree Black Belt',
]

const STATS = [
  { value: '4.0', label: 'GPA' },
  { value: '3×', label: '1st-place wins' },
  { value: 'Top 5%', label: 'National Cyber Skyline' },
  { value: '1', label: 'Research paper' },
]

const ease = [0.22, 1, 0.36, 1] as const

export default function Hero() {
  const [role, setRole] = useState(0)
  const running = useRef(false)
  // one particle-portrait canvas: beside the copy on desktop, above the name on phones
  const [desktop, setDesktop] = useState<boolean | null>(null)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const update = () => setDesktop(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => setRole((r) => (r + 1) % ROLES.length), 6000)
    return () => window.clearInterval(id)
  }, [])

  const celebrate = () => {
    if (running.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    running.current = true
    play('success')
    const end = Date.now() + 1800
    const frame = () => {
      confetti({
        particleCount: 18,
        angle: 60 + Math.random() * 60,
        spread: 60,
        origin: { x: Math.random() * 0.6 + 0.2, y: Math.random() * 0.2 + 0.05 },
        colors: ['#ff4655', '#e3e9f6', '#a9c1ff', '#7fa7ff'],
      })
      if (Date.now() < end) window.setTimeout(frame, 220)
      else running.current = false
    }
    frame()
  }

  return (
    <section id="hero" className="relative flex min-h-[100svh] items-center overflow-hidden px-4 pb-24 pt-28 sm:px-6">
      {/* 3D liquid glass — desktop only (keeps phones fast and the copy readable) */}
      {desktop && (
        <div className="pointer-events-none absolute inset-0 left-[38%] [mask-image:radial-gradient(closest-side,#000_70%,transparent)]">
          {/* calm navy halo behind the particle portrait so the background doesn't show through the face */}
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(closest-side,rgba(6,10,23,0.92)_45%,rgba(6,10,23,0.6)_70%,transparent)]" />
          <WebGLSafe>
            <HeroScene shape={role} />
          </WebGLSafe>
        </div>
      )}

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7" data-parallax="0.12">
          {desktop === false && (
            <div className="relative -mx-4 -mt-6 mb-2 h-[min(46vh,380px)] [mask-image:radial-gradient(closest-side,#000_72%,transparent)]">
              <div aria-hidden className="absolute inset-0 bg-[radial-gradient(closest-side,rgba(6,10,23,0.9)_45%,transparent)]" />
              <WebGLSafe>
                <HeroScene shape={role} />
              </WebGLSafe>
            </div>
          )}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
            className="flex items-center gap-5 lg:gap-7"
          >
            <LiquidGlass
              as="button"
              onClick={celebrate}
              radius={999}
              strength={-80}
              aria-label="Profile photo — click to celebrate"
              title="Click me"
              data-sound="off"
              className="liquid-press shrink-0 p-2"
            >
              <span className="block overflow-hidden rounded-full">
                <Image
                  src="/atharv-dhore.webp"
                  alt="Portrait of Atharv Dhore, AI researcher and developer from Northern Virginia"
                  width={300}
                  height={300}
                  priority
                  sizes="(min-width: 1024px) 150px, 112px"
                  className="h-[112px] w-[112px] object-cover object-top lg:h-[150px] lg:w-[150px]"
                />
              </span>
            </LiquidGlass>
            <div>
              <Scramble as="p" className="eyebrow" text="Hello, world — I'm" />
              <p className="mt-1 flex items-center gap-2 text-xs text-white/50">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#a9c1ff] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#a9c1ff]" />
                </span>
                Northern Virginia · Class of 2028
              </p>
            </div>
          </motion.div>

          <h1 className="mt-6 font-display text-[clamp(3.4rem,10vw,8rem)] font-semibold leading-[0.9] tracking-[-0.035em]">
            <LetterRise lines={['Atharv', 'Dhore']} letterClassName="text-chrome pb-[0.08em]" />
          </h1>

          <div className="relative mt-6 h-9 overflow-hidden font-display text-xl text-white/90 md:text-2xl" aria-live="polite">
            <AnimatePresence initial={false}>
              <motion.p
                key={ROLES[role]}
                className="absolute inset-x-0 top-0"
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '-100%', opacity: 0 }}
                transition={{ duration: 0.45, ease }}
              >
                <span className="gradient-text shimmer">{ROLES[role]}</span>
              </motion.p>
            </AnimatePresence>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-white/65"
          >
            High-school student building AI systems, publishing biomedical research, and winning competitions — while
            keeping a 4.0 GPA.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35, ease }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <GlassButton href="#projects" tone="ember" size="lg">
              View my work <ArrowUpRight className="h-4 w-4" />
            </GlassButton>
            <GlassButton href="/Atharv_Dhore_Resume.pdf" download size="lg">
              <Download className="h-4 w-4" /> Résumé
            </GlassButton>
          </motion.div>
        </div>
      </div>

      {/* Stat strip */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.5, ease }}
        className="absolute inset-x-4 bottom-6 mx-auto hidden max-w-6xl sm:block"
      >
        <div data-parallax="-0.06">
        <div className="glass-card grid grid-cols-4 divide-x divide-white/10 rounded-3xl py-4">
          {STATS.map((s) => (
            <div key={s.label} className="px-4 text-center">
              <p className="font-display text-2xl font-bold text-white">{s.value}</p>
              <p className="mt-0.5 text-xs text-white/50">{s.label}</p>
            </div>
          ))}
        </div>
        </div>
      </motion.div>

      <a href="#about" aria-label="Scroll to About" className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/50 sm:hidden">
        <ArrowDown className="h-5 w-5 animate-bounce" />
      </a>
    </section>
  )
}
