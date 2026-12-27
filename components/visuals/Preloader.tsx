'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * First-visit intro: a counter runs to 100 while the name sets, then the sheet lifts away.
 * It's server-rendered so there's no flash of the page underneath; an inline script in the layout marks
 * <html> with `no-preload` (CSS hides this) on repeat visits, for reduced motion, and for crawlers.
 */
export const PRELOAD_SCRIPT = `try{var r=document.documentElement;if(sessionStorage.getItem('intro')||matchMedia('(prefers-reduced-motion: reduce)').matches||/bot|crawl|spider|lighthouse|preview/i.test(navigator.userAgent)){r.classList.add('no-preload')}else{r.classList.add('is-preloading','has-intro');sessionStorage.setItem('intro','1')}}catch(e){document.documentElement.classList.add('no-preload')}`

export default function Preloader() {
  const [gone, setGone] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const html = document.documentElement
    if (!html.classList.contains('is-preloading')) {
      setGone(true)
      return
    }
    const el = root.current!
    const t0 = performance.now()
    const DURATION = 750
    let raf = 0
    const ease = (t: number) => 1 - Math.pow(1 - t, 3)
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / DURATION)
      if (count.current) count.current.textContent = String(Math.round(ease(t) * 100)).padStart(3, '0')
      if (t < 1) raf = requestAnimationFrame(tick)
      else lift()
    }
    const lift = () => {
      el.style.transition = 'clip-path 0.75s cubic-bezier(0.76, 0, 0.24, 1)'
      el.style.clipPath = 'inset(0 0 100% 0)'
      window.setTimeout(() => html.classList.remove('is-preloading'), 150)
      window.setTimeout(() => setGone(true), 800)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  if (gone) return null
  return (
    <div
      id="preloader"
      ref={root}
      aria-hidden
      className="fixed inset-0 z-[90] flex flex-col justify-between bg-ink p-5 sm:p-8 lg:p-12"
      style={{ clipPath: 'inset(0 0 0% 0)' }}
    >
      <div className="meta flex justify-between">
        <span>Atharv Dhore</span>
        <span>Portfolio — 2026</span>
      </div>
      <div className="flex items-end justify-between">
        <p className="display -mr-[0.15em] overflow-hidden pb-[0.14em] pr-[0.15em] text-[clamp(3rem,9vw,8rem)] italic text-paper">
          <span className="inline-block animate-[preload-rise_0.7s_cubic-bezier(0.16,1,0.3,1)_both]">Loading the work</span>
        </p>
        <span ref={count} className="font-serif text-[clamp(3rem,9vw,8rem)] leading-none tabular-nums text-paper">
          000
        </span>
      </div>
    </div>
  )
}
