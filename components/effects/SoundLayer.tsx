'use client'

import { useEffect } from 'react'
import { initSound, play } from '@/lib/sound'

const INTERACTIVE = 'a, button, [role="button"], select, summary, [data-sound]'

/**
 * Wires UI sounds globally via event delegation, so every link/button gets a hover tick + click
 * without touching each component. Opt out with data-sound="off".
 */
export default function SoundLayer() {
  useEffect(() => {
    initSound()
    const canHover = window.matchMedia('(hover: hover)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let lastHovered: Element | null = null
    const onOver = (e: PointerEvent) => {
      if (!canHover || e.pointerType !== 'mouse') return
      const el = (e.target as Element).closest?.(INTERACTIVE)
      if (!el || el === lastHovered || el.getAttribute('data-sound') === 'off') {
        if (!el) lastHovered = null
        return
      }
      lastHovered = el
      play('hover')
    }
    const onDown = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.(INTERACTIVE)
      if (!el || el.getAttribute('data-sound') === 'off') return
      const custom = el.getAttribute('data-sound')
      play(custom === 'pop' ? 'pop' : 'click')
    }
    document.addEventListener('pointerover', onOver, { passive: true })
    document.addEventListener('pointerdown', onDown, { passive: true })

    // Gentle whoosh when a new section takes over the viewport (once per section, calmer w/ reduced motion)
    const seen = new Set<string>()
    const io = reduced
      ? null
      : new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const id = (entry.target as HTMLElement).id
              if (entry.isIntersecting && !seen.has(id)) {
                seen.add(id)
                if (seen.size > 1) play('whoosh', { volume: 0.8 })
              }
            }
          },
          { threshold: 0.35 }
        )
    document.querySelectorAll('main section[id]').forEach((s) => io?.observe(s))

    return () => {
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerdown', onDown)
      io?.disconnect()
    }
  }, [])

  return null
}
