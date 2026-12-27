'use client'

import { useEffect, useRef } from 'react'

/**
 * The pointer itself is an OS cursor drawn from SVG (see `html.has-cursor` in globals.css), so it never
 * lags, however busy the page is. This component only switches that on for fine pointers and shows a
 * small word ("View", "PDF") beside the pointer over anything marked data-cursor="…".
 */
export default function Cursor() {
  const root = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = root.current!
    const html = document.documentElement
    html.classList.add('has-cursor')

    let on = false
    const move = (e: PointerEvent) => {
      if (on) el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
    }
    const over = (e: PointerEvent) => {
      const tagged = (e.target as Element).closest?.('[data-cursor]') as HTMLElement | null
      const text = tagged?.dataset.cursor || ''
      if (text && label.current) label.current.textContent = text
      on = !!text
      if (on) el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      el.classList.toggle('is-on', on)
    }
    const leave = () => {
      on = false
      el.classList.remove('is-on')
    }

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    html.addEventListener('pointerleave', leave)
    return () => {
      html.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      html.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div ref={root} aria-hidden className="cursor pointer-events-none fixed left-0 top-0 z-[9999]">
      <span
        ref={label}
        className="cursor-label absolute left-4 top-4 block origin-top-left whitespace-nowrap rounded-full bg-paper px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink shadow-[0_6px_24px_rgba(0,0,0,0.35)]"
      />
    </div>
  )
}
