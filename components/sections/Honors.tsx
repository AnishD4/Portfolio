'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import CountUp from 'react-countup'
import { useInView } from 'react-intersection-observer'
import SectionHeading from '@/components/ui/SectionHeading'
import Reveal from '@/components/ui/Reveal'

const achievements = [
  { place: '1st', title: 'Spark Sphere Hackathon', type: 'Hackathon' },
  { place: '1st', title: 'Magic Mind Hackathon', type: 'Hackathon' },
  { place: 'Best UI/UX', title: 'Academies of Loudoun Hackathon', type: 'Hackathon' },
  { place: '67/910', title: 'National Cyber Skyline (Team)', type: 'Cybersecurity' },
  { place: 'Top 5%', title: 'National Cyber Skyline (Individual)', type: 'Cybersecurity' },
  { place: '1st Place', title: 'Virginia High School Cyber Cup', type: 'Cybersecurity' },
  { place: '2nd', title: 'GoSTEM Chemistry (TJHSST-hosted)', type: 'STEM' },
  { place: '3rd', title: 'Science Olympiad Dynamic Planet', type: 'STEM' },
  { place: '3rd', title: 'Lockheed Martin Code Quest (Advanced)', type: 'Programming' },
  { place: 'Top 40', title: 'MIT CubeSat Course (Nationally)', type: 'Research' },
  { place: 'School Record', title: 'Triple Jump (Track & Field)', type: 'Athletics' },
  { place: '2nd Degree', title: 'Black Belt (Tae Kwon Do)', type: 'Martial Arts' },
  { place: 'Qualifier', title: 'Indoor & Outdoor Track Regional', type: 'Athletics' },
]

const statCards = [
  { label: 'First-place wins', value: 3 },
  { label: 'Top 5% rankings', value: 1 },
  { label: 'Tournament budget managed', value: 3900, prefix: '$' },
  { label: 'Global platform users', value: 1200, suffix: '+' },
]

const TYPE_COLOR: Record<string, string> = {
  Hackathon: '#ff4655',
  Cybersecurity: '#7fa7ff',
  STEM: '#a9c1ff',
  Programming: '#e3e9f6',
  Research: '#ce93d8',
  Athletics: '#ff8a80',
  'Martial Arts': '#ffab91',
}

const N = achievements.length
const STEP = 360 / N

/** One face of the cylinder: dims + shrinks as it turns away from the viewer. */
function Face({ a, i, angle, radius, width }: { a: (typeof achievements)[number]; i: number; angle: MotionValue<number>; radius: number; width: number }) {
  const c = TYPE_COLOR[a.type]
  const facing = (v: number) => Math.cos(((i * STEP + v) * Math.PI) / 180) // 1 = front, -1 = back
  const opacity = useTransform(angle, (v) => 0.12 + Math.max(0, facing(v)) * 0.88)
  const scale = useTransform(angle, (v) => 0.86 + Math.max(0, facing(v)) * 0.14)
  return (
    <motion.div
      className="absolute left-1/2 top-1/2"
      style={{
        width,
        marginLeft: -width / 2,
        marginTop: -80,
        transform: `rotateY(${i * STEP}deg) translateZ(${radius}px)`,
        transformStyle: 'preserve-3d',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      }}
    >
      <motion.div style={{ opacity, scale, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }} className="glass-card flex h-40 flex-col justify-between p-5">
        <span
          className="w-fit rounded-full px-3 py-1 font-display text-sm font-semibold"
          style={{ background: `${c}22`, color: c, boxShadow: `inset 1px 1px 0 ${c}55` }}
        >
          {a.place}
        </span>
        <div>
          <p className="font-display text-lg font-semibold leading-tight text-white">{a.title}</p>
          <p className="mt-1 text-xs text-white/45">{a.type}</p>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Honors() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 })
  const ringRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [width, setWidth] = useState(260)
  useEffect(() => {
    const set = () => setWidth(window.innerWidth < 640 ? 200 : 260)
    set()
    window.addEventListener('resize', set)
    return () => window.removeEventListener('resize', set)
  }, [])
  const radius = Math.round((width / 2 + 10) / Math.tan(Math.PI / N))

  // Cylinder carousel: scrolling through the section turns the ring ~1¼ revolutions
  const { scrollYProgress } = useScroll({ target: ringRef, offset: ['start end', 'end start'] })
  const angle = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [40, -420])
  const ringRotate = useTransform(angle, (v) => `rotateX(-8deg) rotateY(${v}deg)`)

  return (
    <section id="honors" className="overflow-hidden py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading index="08" eyebrow="Honors" title="Achievements." />

        <div ref={ref} className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {statCards.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06} className="glass-card p-6 text-center">
              <p className="font-display text-3xl font-semibold tabular-nums text-[#e3e9f6] md:text-4xl">
                {s.prefix}
                {inView ? <CountUp end={s.value} duration={2.2} separator="," /> : 0}
                {s.suffix}
              </p>
              <p className="mt-2 text-xs text-white/50 md:text-sm">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Cylinder carousel — pure CSS 3D, rotated by scroll */}
      <div ref={ringRef} className="relative mt-16 h-[420px]" style={{ perspective: 1400 }} aria-label="All achievements" role="list">
        <motion.div className="absolute inset-0" style={{ transformStyle: 'preserve-3d', transform: ringRotate }}>
          {achievements.map((a, i) => (
            <div role="listitem" key={a.title} className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
              <Face a={a} i={i} angle={angle} radius={radius} width={width} />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
