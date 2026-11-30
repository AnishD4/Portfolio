'use client'

import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

/** Scroll-reveal: transform + opacity only (GPU-cheap; no filter animation). */
export default function Reveal({
  children,
  delay = 0,
  className = '',
  clip = false,
}: {
  children: ReactNode
  delay?: number
  className?: string
  /** clip-path reveal: the element is unmasked bottom-up like a sheet of glass sliding in */
  clip?: boolean
}) {
  return (
    <motion.div
      className={className}
      initial={clip ? { opacity: 0, y: 24, clipPath: 'inset(35% 0% 0% 0% round 24px)' } : { opacity: 0, y: 32 }}
      whileInView={
        clip
          ? { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 24px)', transitionEnd: { clipPath: 'none' } }
          : { opacity: 1, y: 0 }
      }
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: clip ? 0.85 : 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
