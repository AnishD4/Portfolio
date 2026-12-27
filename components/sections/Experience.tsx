'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Section from '@/components/ui/Section'
import { EASE, EASE_OUT, Rise } from '@/components/ui/Motion'
import { experience, leadership } from '@/lib/content'

/** An index table: hover dims the other rows, click opens the detail beneath. */
export default function Experience() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <Section id="experience" number="04" label="Experience" title="Where the hours went." aside="2025 — 2026">
      <div className="meta hidden grid-cols-12 gap-x-6 pb-4 md:grid">
        <span className="col-span-2">Year</span>
        <span className="col-span-5">Role</span>
        <span className="col-span-3">Organisation</span>
        <span className="col-span-2 text-right">Where</span>
      </div>
      <ol className="group/list border-t border-rule">
        {experience.map((r, i) => {
          const isOpen = open === i
          return (
            <li key={r.role} className="border-b border-rule">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                data-cursor={isOpen ? 'Close' : 'Open'}
                className="grid w-full grid-cols-12 items-baseline gap-x-6 gap-y-1 py-6 text-left transition-opacity duration-500 group-hover/list:opacity-40 hover:!opacity-100 md:py-8"
              >
                <span className="meta col-span-12 md:col-span-2">{r.years}</span>
                <span className="col-span-11 font-serif text-2xl leading-tight text-paper md:col-span-5 md:text-[2rem]">{r.role}</span>
                <span className="col-span-1 text-right font-mono text-lg text-paper-dim md:hidden">{isOpen ? '−' : '+'}</span>
                <span className="col-span-12 text-paper-dim md:col-span-3">{r.org}</span>
                <span className="col-span-12 hidden text-right text-sm text-paper-dim md:col-span-2 md:block">
                  {r.place}
                  <span className="ml-3 inline-block w-3 font-mono text-paper">{isOpen ? '−' : '+'}</span>
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <ul className="grid grid-cols-12 gap-x-6 pb-10">
                      {r.points.map((p, j) => (
                        <motion.li
                          key={p}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.8, delay: 0.1 + j * 0.06, ease: EASE_OUT }}
                          className="col-span-12 flex gap-4 border-t border-rule py-4 text-paper/80 first:border-t-0 md:col-span-8 md:col-start-3"
                        >
                          <span className="meta mt-1 w-6 shrink-0 text-paper-faint">{String(j + 1).padStart(2, '0')}</span>
                          {p}
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          )
        })}
      </ol>

      {/* Leadership */}
      <div id="leadership" className="mt-32 md:mt-44">
        <p className="meta">
          <span className="text-paper">05</span>
          <span className="mx-2 text-paper-faint">/</span>Leadership
        </p>
        <div className="mt-10 grid grid-cols-1 gap-px bg-rule md:grid-cols-3">
          {leadership.map((l, i) => (
            <Rise key={l.title} delay={i * 0.08} className="flex flex-col bg-ink p-0 md:px-8 md:first:pl-0 md:last:pr-0">
              <div className="border-t border-rule py-10 md:border-t-0 md:py-4">
                <p className="display text-[clamp(3.6rem,6vw,6rem)] text-paper">{l.figure.value}</p>
                <p className="meta mt-3">{l.figure.label}</p>
                <h3 className="mt-10 font-serif text-2xl leading-tight text-paper">{l.title}</h3>
                <p className="mt-1 text-sm text-paper-dim">
                  {l.org} · {l.years}
                </p>
                <ul className="mt-6 space-y-3 text-[0.95rem] leading-relaxed text-paper/75">
                  {l.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </Rise>
          ))}
        </div>
      </div>
    </Section>
  )
}
