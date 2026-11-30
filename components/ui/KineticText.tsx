'use client'

/**
 * Kinetic typography (own implementations, patterns inspired by Spell UI — MIT — and the
 * "Animation Vocabulary" at animations.dev):
 *
 *  <LetterRise>   — per-character rise with a 3D tilt + blur, staggered (hero name)
 *  <Scramble>     — decode/scramble text that resolves left→right (mono eyebrows)
 *  <ScrollWords>  — scroll-scrubbed reading: each word lights up as you scroll past (About)
 *
 * All keep the real text available to screen readers & crawlers, and respect reduced motion.
 */

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useEffect, useRef, useState, type ElementType } from 'react'

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Particle scatter: letters ([data-scatter]) are pushed away from the cursor and spring back.
 * One rAF loop for all letters, running only while the cursor is near or letters are still moving.
 */
function useScatter(root: React.RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const el = root.current
    if (!el || !enabled || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const letters = Array.from(el.querySelectorAll<HTMLElement>('[data-scatter]'))
    const state = letters.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, cx: 0, cy: 0 }))
    const mouse = { x: -9999, y: -9999 }
    let raf = 0
    let running = false
    const RADIUS = 150
    const PUSH = 46

    const measure = () =>
      letters.forEach((l, i) => {
        const r = l.getBoundingClientRect()
        state[i].cx = r.left + r.width / 2 - state[i].x
        state[i].cy = r.top + r.height / 2 - state[i].y
      })

    const tick = () => {
      let moving = false
      for (let i = 0; i < letters.length; i++) {
        const s = state[i]
        const dx = s.cx + s.x - mouse.x
        const dy = s.cy + s.y - mouse.y
        const d = Math.hypot(dx, dy) || 1
        let tx = 0
        let ty = 0
        if (d < RADIUS) {
          const f = (1 - d / RADIUS) ** 2 * PUSH
          tx = (dx / d) * f
          ty = (dy / d) * f
        }
        // damped spring toward the target offset
        s.vx = (s.vx + (tx - s.x) * 0.16) * 0.74
        s.vy = (s.vy + (ty - s.y) * 0.16) * 0.74
        s.x += s.vx
        s.y += s.vy
        if (Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(tx - s.x) + Math.abs(ty - s.y) > 0.05) moving = true
        letters[i].style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${(s.x * 0.4).toFixed(2)}deg)`
      }
      if (moving) raf = requestAnimationFrame(tick)
      else running = false
    }
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      if (!running) {
        running = true
        measure()
        raf = requestAnimationFrame(tick)
      }
    }
    const onLeave = () => {
      mouse.x = mouse.y = -9999
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', measure, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', measure)
    }
  }, [root, enabled])
}

export function LetterRise({
  lines,
  className = '',
  letterClassName = '',
  delay = 0.1,
}: {
  lines: string[]
  className?: string
  /** applied per letter — use for background-clip:text gradients (they don't paint through transformed children) */
  letterClassName?: string
  delay?: number
}) {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLSpanElement>(null)
  useScatter(rootRef, !reduced)
  let i = 0
  return (
    <span ref={rootRef} className={className}>
      <span className="sr-only">{lines.join(' ')}</span>
      {lines.map((line, li) => (
        <span key={li} aria-hidden className="block whitespace-nowrap" style={{ perspective: 800 }}>
          {Array.from(line).map((ch) => {
            const idx = i++
            return (
              <span key={idx} data-scatter className="inline-block will-change-transform">
              <motion.span
                className={`inline-block ${letterClassName}`}
                style={{ transformOrigin: '50% 100%' }}
                initial={reduced ? false : { opacity: 0, y: '0.6em', rotateX: -70, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.9, delay: delay + idx * 0.045, ease: EASE }}
              >
                {ch === ' ' ? ' ' : ch}
              </motion.span>
              </span>
            )
          })}
        </span>
      ))}
    </span>
  )
}

const GLYPHS = '!<>-_\\/[]{}—=+*^?#ABCDEF0123456789'

export function Scramble({ text, className = '', as: Tag = 'span', delay = 200 }: { text: string; className?: string; as?: ElementType; delay?: number }) {
  const [out, setOut] = useState(text)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) return
    let progress = 0
    let id = 0
    const start = window.setTimeout(() => {
      id = window.setInterval(() => {
        progress += 0.45
        setOut(
          Array.from(text)
            .map((c, i) => (c === ' ' || i < progress ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
            .join('')
        )
        if (progress >= text.length) window.clearInterval(id)
      }, 32)
    }, delay)
    return () => {
      window.clearTimeout(start)
      window.clearInterval(id)
    }
  }, [text, reduced, delay])
  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{out}</span>
    </Tag>
  )
}

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {word}&nbsp;
    </motion.span>
  )
}

/** Words fade from ghost to full as the paragraph passes through the viewport (opacity only — cheap). */
export function ScrollWords({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = text.split(' ')
  if (reduced) return <p className={className}>{text}</p>
  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
        ))}
      </span>
    </p>
  )
}
