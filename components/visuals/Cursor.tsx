'use client'

import { useEffect, useRef } from 'react'

/**
 * A small cursor that trails the pointer, swells over links, and shows a word over anything marked
 * with data-cursor="…". Fine pointers only; the system cursor returns everywhere else.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = dot.current!
    const html = document.documentElement
    html.classList.add('has-cursor')

    const p = { x: -100, y: -100, cx: -100, cy: -100, s: 1, ts: 1 }
    let raf = 0
    let shown = false
    const loop = () => {
      p.cx += (p.x - p.cx) * 0.22
      p.cy += (p.y - p.cy) * 0.22
      p.s += (p.ts - p.s) * 0.18
      el.style.transform = `translate3d(${p.cx}px, ${p.cy}px, 0) translate(-50%, -50%) scale(${p.s})`
      raf = requestAnimationFrame(loop)
    }
    const move = (e: PointerEvent) => {
      p.x = e.clientX
      p.y = e.clientY
      if (!shown) {
        shown = true
        p.cx = p.x
        p.cy = p.y
        el.style.opacity = '1'
      }
    }
    const over = (e: PointerEvent) => {
      const t = e.target as Element
      const tagged = t.closest?.('[data-cursor]') as HTMLElement | null
      const link = t.closest?.('a, button, [role="button"], summary, label, select')
      const text = tagged?.dataset.cursor || ''
      if (label.current) label.current.textContent = text
      el.dataset.mode = text ? 'label' : link ? 'link' : ''
      p.ts = text ? 7 : link ? 3.2 : 1
    }
    const leave = () => {
      shown = false
      el.style.opacity = '0'
    }
    const down = () => (p.ts *= 0.8)
    const up = () => (p.ts /= 0.8)

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    document.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      html.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  }, [])

  return (
    <div
      ref={dot}
      aria-hidden
      className="cursor-dot pointer-events-none fixed left-0 top-0 z-[100] grid h-3 w-3 place-items-center rounded-full bg-paper opacity-0 mix-blend-difference transition-opacity duration-300"
    >
      <span ref={label} className="cursor-label whitespace-nowrap font-mono text-[2.6px] uppercase tracking-[0.12em] text-ink opacity-0 transition-opacity duration-300" />
    </div>
  )
}
