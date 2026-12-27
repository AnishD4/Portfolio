'use client'

import { useEffect, useRef } from 'react'

/**
 * A small cursor that sits exactly on the pointer (no easing, so it never lags the particle scatter or
 * hover states), swells over links, and shows a word over anything marked data-cursor="…".
 * Only the size animates. Fine pointers only; the system cursor returns everywhere else.
 */
export default function Cursor() {
  const root = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = root.current!
    const html = document.documentElement
    html.classList.add('has-cursor')

    let x = -100
    let y = -100
    let raf = 0
    const paint = () => {
      raf = 0
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      el.style.opacity = '1'
      // write straight away on the first event, then once per frame at most
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const over = (e: PointerEvent) => {
      const t = e.target as Element
      const tagged = t.closest?.('[data-cursor]') as HTMLElement | null
      const link = t.closest?.('a, button, [role="button"], summary, label, select')
      const text = tagged?.dataset.cursor || ''
      if (label.current) label.current.textContent = text
      el.dataset.mode = text ? 'label' : link ? 'link' : ''
    }
    const leave = () => (el.style.opacity = '0')
    const down = () => el.classList.add('is-down')
    const up = () => el.classList.remove('is-down')

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    return () => {
      cancelAnimationFrame(raf)
      html.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  }, [])

  return (
    <div ref={root} aria-hidden className="cursor pointer-events-none fixed left-0 top-0 z-[9999] opacity-0 mix-blend-difference">
      <div className="cursor-dot grid place-items-center rounded-full bg-paper">
        <span ref={label} className="cursor-label whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.12em] text-ink" />
      </div>
    </div>
  )
}
