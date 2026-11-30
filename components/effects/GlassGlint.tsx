'use client'

import { useEffect } from 'react'

/** Feeds pointer position into --gx/--gy on whichever .glass-card is under the mouse (one listener for the page). */
export default function GlassGlint() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return
    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const card = (e.target as Element).closest?.('.glass-card') as HTMLElement | null
        if (!card) return
        const r = card.getBoundingClientRect()
        card.style.setProperty('--gx', `${e.clientX - r.left}px`)
        card.style.setProperty('--gy', `${e.clientY - r.top}px`)
      })
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', onMove)
    }
  }, [])
  return null
}
