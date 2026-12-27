'use client'

/**
 * Small motion vocabulary used across the editorial sections. Everything keeps the real text in the DOM
 * (crawlers and screen readers read it normally) and collapses to static for prefers-reduced-motion.
 */

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react'

export const EASE = [0.65, 0, 0.35, 1] as const // in-out, for masks
export const EASE_OUT = [0.16, 1, 0.3, 1] as const // expo-out, for arrivals

/** Words rise out of a mask, line by line, when scrolled into view. */
export function MaskText({
  text,
  as: Tag = 'span',
  className = '',
  delay = 0,
  stagger = 0.035,
  once = true,
  immediate = false,
}: {
  text: string
  as?: ElementType
  className?: string
  delay?: number
  stagger?: number
  once?: boolean
  /** animate on mount instead of on scroll (hero) */
  immediate?: boolean
}) {
  const reduced = useReducedMotion()
  const words = text.split(' ')
  const anim = immediate ? { animate: 'show' } : { whileInView: 'show', viewport: { once, margin: '0px 0px -12% 0px' } }
  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden initial={reduced ? 'show' : 'hide'} {...anim} transition={{ staggerChildren: stagger, delayChildren: delay }}>
        {words.map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <motion.span
              className="inline-block will-change-transform"
              variants={{ hide: { y: '105%' }, show: { y: '0%' } }}
              transition={{ duration: 1, ease: EASE_OUT }}
            >
              {w}
              {i < words.length - 1 ? '\u00a0' : ''}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  )
}

/** Plain fade-and-lift for blocks. */
export function Rise({ children, className = '', delay = 0, y = 28 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.1, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  )
}

/** A hairline that draws itself across when it enters the viewport. */
export function Rule({ className = '', delay = 0 }: { className?: string; delay?: number }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      aria-hidden
      className={`h-px origin-left bg-[var(--rule-strong)] ${className}`}
      initial={reduced ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.4, delay, ease: EASE }}
    />
  )
}

/** Scroll-scrubbed reading: each word brightens as the paragraph moves through the viewport. */
export function ScrubText({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = text.split(' ')
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <ScrubWord key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} still={!!reduced} />
        ))}
      </span>
    </p>
  )
}
function ScrubWord({ word, progress, range, still }: { word: string; progress: MotionValue<number>; range: [number, number]; still: boolean }) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return (
    <motion.span style={{ opacity: still ? 1 : opacity }} className="transition-none">
      {word}{' '}
    </motion.span>
  )
}

/** Pulls its child a little toward the cursor while hovered. */
export function Magnetic({ children, strength = 0.3, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let raf = 0
    const pos = { x: 0, y: 0, tx: 0, ty: 0 }
    const loop = () => {
      pos.x += (pos.tx - pos.x) * 0.18
      pos.y += (pos.ty - pos.y) * 0.18
      el.style.transform = `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0)`
      if (Math.abs(pos.tx - pos.x) + Math.abs(pos.ty - pos.y) > 0.1) raf = requestAnimationFrame(loop)
      else raf = 0
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      pos.tx = (e.clientX - (r.left + r.width / 2)) * strength
      pos.ty = (e.clientY - (r.top + r.height / 2)) * strength
      kick()
    }
    const leave = () => {
      pos.tx = pos.ty = 0
      kick()
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [strength])
  return (
    <span ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </span>
  )
}

/** Live wall-clock time in Aldie, VA (renders a stable placeholder on the server). */
export function useLocalTime(timeZone = 'America/New_York') {
  const [time, setTime] = useState('--:--')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false, timeZoneName: 'short' })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = window.setInterval(tick, 15_000)
    return () => window.clearInterval(id)
  }, [timeZone])
  return time
}
