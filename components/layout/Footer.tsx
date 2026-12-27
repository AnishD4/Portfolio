'use client'

import Link from 'next/link'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import SecretButton from '@/components/ui/SecretButton'
import { useLocalTime } from '@/components/ui/Motion'
import { SITE } from '@/lib/site'

const COLS = [
  {
    title: 'Index',
    links: [
      { href: '/#about', label: 'Profile' },
      { href: '/#research', label: 'Research' },
      { href: '/#work', label: 'Work' },
      { href: '/#experience', label: 'Experience' },
      { href: '/#honors', label: 'Recognition' },
      { href: '/#skills', label: 'Toolkit' },
    ],
  },
  {
    title: 'Elsewhere',
    links: [
      { href: SITE.links.linkedin, label: 'LinkedIn' },
      { href: SITE.links.github, label: 'GitHub' },
      { href: `mailto:${SITE.email}`, label: 'Email' },
      { href: SITE.resume, label: 'Résumé' },
    ],
  },
]

export default function Footer() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const time = useLocalTime(SITE.timezone)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['40%', '0%'])

  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-rule pt-20">
      <div className="wrap grid grid-cols-12 gap-x-6 gap-y-12">
        <div className="col-span-12 md:col-span-5">
          <p className="max-w-[30ch] font-serif text-3xl leading-tight text-paper">
            Researcher and developer, building at the edge of biology and code.
          </p>
          <p className="meta mt-6 tabular-nums">
            Aldie, Virginia — <span className="text-paper">{time}</span>
          </p>
        </div>
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title} className="col-span-6 md:col-span-2 md:col-start-auto">
            <p className="meta">{c.title}</p>
            <ul className="mt-3 space-y-1">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="ulink inline-block py-1 text-paper/80 hover:text-paper"
                    {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer me' } : {})}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="col-span-12 flex items-start justify-between md:col-span-3 md:flex-col md:items-end">
          <a href="#main" className="meta ulink text-paper" data-cursor="Top">
            Back to top ↑
          </a>
          <Link href="/privacy" className="meta ulink md:mt-4">
            Privacy
          </Link>
        </div>
      </div>

      {/* the name, set enormous, rising into place as the page ends */}
      <div className="mt-20 overflow-hidden" aria-hidden>
        <motion.p style={{ y }} className="display whitespace-nowrap text-center text-[19.5vw] leading-[0.78] text-paper">
          Atharv <span className="italic">Dhore</span>
        </motion.p>
      </div>

      <div className="wrap meta flex flex-wrap items-center justify-between gap-4 border-t border-rule py-5">
        <span>© {new Date().getFullYear()} {SITE.name}</span>
        <span className="hidden sm:inline">Built with Next.js · Three.js · GLSL</span>
        <SecretButton />
      </div>
    </footer>
  )
}
