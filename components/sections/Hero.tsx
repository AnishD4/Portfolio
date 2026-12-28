'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import WebGLSafe from '@/components/visuals/WebGLSafe'
import { EASE_OUT, Magnetic } from '@/components/ui/Motion'
import { roles } from '@/lib/content'
import { useTripleTap } from '@/components/ui/KonamiCode'
import { useAfterLoad } from '@/lib/useAfterLoad'
import { SITE } from '@/lib/site'

const HeroScene = dynamic(() => import('@/components/visuals/HeroScene'), { ssr: false })

/** CSS delay for the intro (see .intro-* in globals.css): runs from first paint, no JavaScript needed. */
const at = (d: number) => ({ '--d': `${d.toFixed(3)}s` }) as CSSProperties

/** Per-letter rise out of a mask, after the preloader lifts. */
function Letters({ word, delay, className = '' }: { word: string; delay: number; className?: string }) {
  return (
    // the mask is padded (and pulled back with negative margins) so italic overhangs and descenders aren't clipped
    <span aria-hidden className={`-mx-[0.12em] -mb-[0.06em] inline-flex overflow-hidden px-[0.12em] pb-[0.12em] ${className}`}>
      {word.split('').map((ch, i) => (
        <span key={i} className="intro-letter inline-block" style={at(delay + i * 0.035)}>
          {ch}
        </span>
      ))}
    </span>
  )
}

const pad = (n: number) => String(n + 1).padStart(2, '0')

export default function Hero() {
  const [role, setRole] = useState(0)
  const [desktop, setDesktop] = useState<boolean | null>(null)
  const reduced = useReducedMotion()
  const sceneReady = useAfterLoad()
  const onSecretTap = useTripleTap()

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const update = () => setDesktop(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => setRole((r) => (r + 1) % roles.length), 9500)
    return () => window.clearInterval(id)
  }, [])

  // the name drifts apart slightly as you scroll away
  const { scrollY } = useScroll()
  const leftX = useTransform(scrollY, [0, 800], [0, reduced ? 0 : -120])
  const rightX = useTransform(scrollY, [0, 800], [0, reduced ? 0 : 120])
  const fade = useTransform(scrollY, [0, 600], [1, 0.15])

  // the intro is CSS (it starts at first paint, before hydration); the preloader pushes it back via html.has-intro
  const iv = (d: number) => at(d * 0.7)

  return (
    <section id="hero" className="relative flex min-h-[100svh] flex-col overflow-hidden pb-8 pt-28 md:pt-32">
      {/* particle portrait: morphs between the things Atharv does; scatters around the cursor */}
      {desktop !== null && sceneReady && (
        <div
          className={
            desktop
              ? 'pointer-events-none absolute right-[2%] top-[8%] h-[72vh] w-[46vw] animate-[fade-in_1.2s_ease_both] [mask-image:radial-gradient(closest-side,#000_68%,transparent)]'
              : 'pointer-events-none absolute inset-x-0 top-[12%] h-[44vh] animate-[fade-in-80_1.2s_ease_both] [mask-image:radial-gradient(closest-side,#000_68%,transparent)]'
          }
        >
          <WebGLSafe>
            <HeroScene shape={role} />
          </WebGLSafe>
        </div>
      )}

      <div className="wrap relative grid grid-cols-12 gap-x-6 gap-y-2">
        <motion.p style={iv(0)} className="intro-fade meta col-span-6 md:col-span-3">
          Portfolio — 2026
        </motion.p>
        <motion.p style={iv(0.05)} className="intro-fade meta col-span-6 text-right md:col-span-3 md:text-left">
          {SITE.location}
          <br className="hidden md:block" />
          <span className="hidden text-paper-faint md:inline">38.97° N, 77.64° W</span>
        </motion.p>
        <motion.p style={iv(0.1)} className="intro-fade meta hidden md:col-span-3 md:block">
          Academies of Loudoun
          <br />
          <span className="text-paper-faint">Class of 2028</span>
        </motion.p>
        <motion.p style={iv(0.15)} className="intro-fade meta hidden text-right md:col-span-3 md:block">
          Open to research
          <br />
          <span className="text-paper-faint">collaborations</span>
        </motion.p>
      </div>

      <h1 className="wrap relative mt-auto select-none pt-[36vh] md:pt-[2vh]">
        <span className="sr-only">Atharv Dhore — researcher and developer</span>
        <motion.span style={{ x: leftX, opacity: fade }} className="display block text-[25vw] text-paper md:text-[clamp(4.8rem,15.5vw,16rem)]">
          <Letters word="Atharv" delay={0} />
        </motion.span>
        <motion.span
          style={{ x: rightX, opacity: fade }}
          className="display -mt-[0.12em] block pl-[12vw] text-[25vw] italic md:text-[clamp(4.8rem,15.5vw,16rem)] text-paper md:pl-[24vw]"
        >
          <Letters word="Dhore" delay={0.12} />
          <span aria-hidden onClick={onSecretTap} data-cursor="" className="relative -top-[0.08em] ml-[0.06em] inline-block align-baseline">
            <span className="intro-pop block h-[0.13em] w-[0.13em] rounded-full bg-accent" style={at(0.5)} />
          </span>
        </motion.span>
      </h1>

      <div className="wrap relative mt-10 grid grid-cols-12 items-end gap-x-6 gap-y-8 md:mt-14">
        <motion.p style={iv(0.5)} className="intro-fade col-span-12 max-w-[34ch] text-lg leading-snug text-paper md:col-span-5 md:text-xl">
          I build machine-learning systems, publish biomedical research and compete in cybersecurity — currently a
          junior at the Academies of Loudoun.
        </motion.p>

        <motion.div style={iv(0.6)} className="intro-fade col-span-12 md:col-span-4 md:col-start-7">
          <p className="meta">
            Currently <span className="ml-2 tabular-nums text-paper-faint">{pad(role)} — {pad(roles.length - 1)}</span>
          </p>
          <div className="relative mt-2 h-[1.4em] overflow-hidden font-serif text-2xl italic text-paper md:text-[1.9rem]" aria-live="polite">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.p
                key={roles[role]}
                className="absolute inset-x-0 top-0 whitespace-nowrap"
                initial={{ y: '110%' }}
                animate={{ y: '0%' }}
                exit={{ y: '-110%' }}
                transition={{ duration: 0.9, ease: EASE_OUT }}
              >
                {roles[role]}
              </motion.p>
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div style={iv(0.7)} className="intro-fade col-span-12 flex flex-row gap-6 md:col-span-2 md:col-start-11 md:flex-col md:items-end md:gap-2 md:text-right">
          <Magnetic>
            <a href={SITE.resume} className="ulink text-sm text-paper" data-cursor="PDF">
              Résumé ↗
            </a>
          </Magnetic>
          <Magnetic>
            <a href="#work" className="ulink text-sm text-paper-dim hover:text-paper">
              Selected work ↓
            </a>
          </Magnetic>
        </motion.div>
      </div>
    </section>
  )
}
