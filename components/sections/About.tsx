'use client'

import { useEffect, useRef, useState } from 'react'
import SectionHeading from '@/components/ui/SectionHeading'
import Reveal from '@/components/ui/Reveal'
import { ScrollWords } from '@/components/ui/KineticText'

export default function About() {
  const [showTooltip, setShowTooltip] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    },
    []
  )

  const cards = [
    { label: 'GPA', value: '4.0', note: 'Lightridge High School', gpa: true, accent: '#e3e9f6' },
    { label: 'Experience', value: '4+ yrs', note: 'Hands-on CS and AI work', accent: '#7fa7ff' },
    { label: 'Graduation', value: '2028', note: 'Expected graduation', accent: '#a9c1ff' },
  ]

  return (
    <section id="about" className="section-container">
      <SectionHeading index="01" eyebrow="About" title="About me." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Reveal className="glass-card p-8 lg:col-span-3">
          <ScrollWords
            className="font-display text-xl font-medium leading-snug text-white md:text-[1.7rem]"
            text="Atharv Dhore is a high school student in Northern Virginia focused on AI research, cybersecurity, and computational biology. He builds systems that move from experimentation to practical outcomes, while maintaining a 4.0 GPA and leading academic and competitive teams."
          />
          <p className="mt-5 text-white/55">
            When he is not debugging models, he is training for track and field or advancing martial arts training.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-2 lg:grid-cols-1">
          {cards.map((c, i) => (
            <Reveal key={c.label} delay={0.08 * i} className="glass-card relative flex items-center justify-between p-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">{c.label}</p>
                <p className="mt-1 text-sm text-white/55">{c.note}</p>
              </div>
              <p
                className="font-display text-4xl font-bold"
                style={{ color: c.accent }}
                onMouseEnter={c.gpa ? () => (timerRef.current = window.setTimeout(() => setShowTooltip(true), 3000)) : undefined}
                onMouseLeave={
                  c.gpa
                    ? () => {
                        if (timerRef.current) window.clearTimeout(timerRef.current)
                        setShowTooltip(false)
                      }
                    : undefined
                }
              >
                {c.value}
              </p>
              {c.gpa && showTooltip && (
                <span className="absolute -top-3 right-4 rounded-full bg-white/15 px-3 py-1 text-xs text-white backdrop-blur-md">
                  That is rough, buddy.
                </span>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
