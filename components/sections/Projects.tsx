'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import Section from '@/components/ui/Section'
import { Rise } from '@/components/ui/Motion'
import ProjectArt from './ProjectArt'
import { projects, sketches, type Project } from '@/lib/content'

function Panel({ p, i }: { p: Project; i: number }) {
  return (
    <article className="grid h-full grid-cols-1 gap-8 border-t border-rule pt-6 md:grid-cols-[1fr_1fr] md:gap-12">
      <div className="flex flex-col">
        <div className="flex items-baseline justify-between gap-6">
          <p className="meta min-w-0">{p.kind}</p>
          <p className="meta shrink-0 whitespace-nowrap">{p.years}</p>
        </div>
        <p className="display mt-6 text-[clamp(3.6rem,8vw,8rem)] italic text-paper-faint md:mt-8">{p.index}</p>
        <h3 className="display mt-2 text-[clamp(2.4rem,4.2vw,4.4rem)] text-paper">{p.title}</h3>
        <p className="mt-6 max-w-[46ch] leading-relaxed text-paper/80">{p.summary}</p>
        <div className="mt-auto pt-10">
          {p.figures.length > 0 && (
            <dl className="flex gap-12">
              {p.figures.map((f) => (
                <div key={f.label}>
                  <dt className="sr-only">{f.label}</dt>
                  <dd className="font-serif text-4xl text-paper md:text-5xl">{f.value}</dd>
                  <dd className="meta mt-1">{f.label}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="meta mt-8">{p.stack.join('  ·  ')}</p>
        </div>
      </div>
      <div className="relative aspect-square border border-rule bg-ink-raised/60 md:aspect-auto">
        <span className="meta absolute left-4 top-4">Fig. {i + 2}</span>
        <div className="absolute inset-6 md:inset-10">
          <ProjectArt index={i} />
        </div>
      </div>
    </article>
  )
}

/** Desktop: the section pins and the panels slide past horizontally as you scroll down. */
function Gallery() {
  const outer = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [distance, setDistance] = useState(0)
  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })
  const x = useTransform(smooth, [0, 1], [0, -distance])
  const bar = useTransform(smooth, [0, 1], ['0%', '100%'])
  const [active, setActive] = useState(0)

  useEffect(() => {
    const measure = () => {
      if (track.current) setDistance(Math.max(0, track.current.offsetWidth - window.innerWidth))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  useEffect(() => smooth.on('change', (v) => setActive(Math.min(projects.length - 1, Math.round(v * (projects.length - 1))))), [smooth])

  return (
    <div ref={outer} style={{ height: `${projects.length * 85 + 15}vh` }} className="relative">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <motion.div ref={track} style={{ x }} className="flex w-max gap-[6vw] pl-[max(3rem,calc((100vw-1440px)/2+3rem))] pr-[8vw]">
          {projects.map((p, i) => (
            <div key={p.title} className="h-[72vh] w-[78vw] max-w-[1180px] shrink-0">
              <Panel p={p} i={i} />
            </div>
          ))}
        </motion.div>
        <div className="wrap mt-8 flex items-center gap-6">
          <span className="meta tabular-nums text-paper">
            {String(active + 1).padStart(2, '0')} <span className="text-paper-faint">/ {String(projects.length).padStart(2, '0')}</span>
          </span>
          <div className="relative h-px flex-1 bg-rule">
            <motion.span style={{ width: bar }} className="absolute inset-y-0 left-0 bg-paper" />
          </div>
          <span className="meta">Scroll</span>
        </div>
      </div>
    </div>
  )
}

export default function Projects() {
  const reduced = useReducedMotion()
  const [desktop, setDesktop] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const update = () => setDesktop(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  const pinned = desktop && !reduced

  return (
    <div id="work">
      <Section id="projects" number="03" label="Selected work" title="Things I’ve built." aside={`${projects.length} projects`} className="!pb-0">
        {!pinned && (
          <div className="space-y-20">
            {projects.map((p, i) => (
              <Rise key={p.title}>
                <Panel p={p} i={i} />
              </Rise>
            ))}
          </div>
        )}
      </Section>
      {pinned && <Gallery />}

      <div className="wrap pb-20 pt-16 md:pb-40 md:pt-20">
        <p className="meta">Also in the notebook</p>
        <ul className="mt-6 grid grid-cols-1 border-t border-rule sm:grid-cols-2 lg:grid-cols-4">
          {sketches.map((s, i) => (
            <li key={s.title} className="border-b border-rule py-6 lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0">
              <Rise delay={i * 0.06}>
                <p className="font-serif text-xl text-paper">{s.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-paper-dim">{s.note}</p>
              </Rise>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
