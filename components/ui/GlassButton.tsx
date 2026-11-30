'use client'

import type { ReactNode } from 'react'
import { motion, useSpring } from 'framer-motion'
import LiquidGlass from './LiquidGlass'

/** Magnetic wrapper: the button leans toward the cursor (±10px) on a spring; mouse only. */
function Magnetic({ children }: { children: ReactNode }) {
  const x = useSpring(0, { stiffness: 220, damping: 15, mass: 0.4 })
  const y = useSpring(0, { stiffness: 220, damping: 15, mass: 0.4 })
  return (
    <motion.span
      className="inline-flex"
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        x.set(Math.max(-10, Math.min(10, (e.clientX - (r.left + r.width / 2)) * 0.25)))
        y.set(Math.max(-10, Math.min(10, (e.clientY - (r.top + r.height / 2)) * 0.35)))
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.span>
  )
}

type Props = {
  children: ReactNode
  href?: string
  download?: boolean
  external?: boolean
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
  /** 'clear' = pure glass, 'ember'/'sky' = tinted glass with a coloured glow */
  tone?: 'clear' | 'ember' | 'sky'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  sound?: 'click' | 'pop'
}

const TONES = {
  clear: { tint: 0.07, glow: '', text: 'text-white' },
  ember: {
    tint: 0.04,
    glow: 'before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-[radial-gradient(120%_120%_at_50%_120%,rgba(255,70,85,0.75),rgba(255,70,85,0.25)_60%,transparent)]',
    text: 'text-white',
  },
  sky: {
    tint: 0.04,
    glow: 'before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-[radial-gradient(120%_120%_at_50%_120%,rgba(127,167,255,0.6),rgba(127,167,255,0.18)_60%,transparent)]',
    text: 'text-white',
  },
}
const SIZES = { sm: 'h-9 px-4 text-sm', md: 'h-12 px-6 text-[15px]', lg: 'h-14 px-8 text-base' }

/** A single button that is itself a piece of liquid glass — refracts whatever is behind it. */
export default function GlassButton({
  children,
  href,
  download,
  external,
  onClick,
  type = 'button',
  disabled,
  tone = 'clear',
  size = 'md',
  className = '',
  sound,
}: Props) {
  const t = TONES[tone]
  const cls = `liquid-press inline-flex items-center justify-center gap-2 font-semibold tracking-tight ${SIZES[size]} ${t.text} ${t.glow} ${
    disabled ? 'pointer-events-none opacity-50' : ''
  } ${className}`
  const common = { radius: 999, tint: t.tint, strength: -70, className: cls, 'data-sound': sound }

  if (href) {
    return (
      <Magnetic>
      <LiquidGlass
        as="a"
        href={href}
        download={download}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        {...common}
      >
        {children}
      </LiquidGlass>
      </Magnetic>
    )
  }
  return (
    <Magnetic>
      <LiquidGlass as="button" type={type} onClick={onClick} disabled={disabled} {...common}>
        {children}
      </LiquidGlass>
    </Magnetic>
  )
}
