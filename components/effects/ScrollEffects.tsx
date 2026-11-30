'use client'

/**
 * Scroll parallax in one rAF loop writing transforms directly (no React re-renders):
 * any element with data-parallax="0.15" drifts at that fraction of its distance from the viewport
 * centre; data-parallax-rotate="10" also tilts it (degrees across the viewport).
 */

import { useEffect } from 'react'
import { scrollState } from '@/lib/scroll'

export default function ScrollEffects() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    let parallax: { el: HTMLElement; speed: number; rot: number; last: number; next: string | null }[] = []
    let dirty = true
    const collect = () => {
      // keep each element's applied offset, or re-collecting would make it jump
      const prev = new Map(parallax.map((p) => [p.el, p.last]))
      parallax = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]')).map((el) => ({
        el,
        speed: parseFloat(el.dataset.parallax || '0'),
        rot: parseFloat(el.dataset.parallaxRotate || '0'),
        last: prev.get(el) ?? 0,
        next: null,
      }))
      dirty = true
    }
    collect()
    // sections mount lazily — re-collect, but debounced (text animations mutate the DOM constantly)
    let moTimer = 0
    const mo = new MutationObserver(() => {
      window.clearTimeout(moTimer)
      moTimer = window.setTimeout(collect, 250)
    })
    mo.observe(document.body, { childList: true, subtree: true })
    const onResize = () => (dirty = true)
    window.addEventListener('resize', onResize)

    let raf = 0
    let lastY = NaN
    let idle = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      // nothing scrolled → nothing to do (re-check now and then in case layout shifted)
      if (!dirty && scrollState.y === lastY && ++idle < 30) return
      idle = 0
      dirty = false
      lastY = scrollState.y
      const vh = window.innerHeight
      // 1) read every rect first …
      for (const p of parallax) {
        const r = p.el.getBoundingClientRect()
        const top = r.top - p.last // untransformed layout position (avoid feedback drift)
        p.next = null
        if (top + r.height < -300 || top > vh + 300) continue
        const d = top + r.height / 2 - vh / 2
        const y = -d * p.speed
        if (Math.abs(y - p.last) < 0.05) continue
        p.last = y
        p.next = `translate3d(0, ${y.toFixed(1)}px, 0)${p.rot ? ` rotate(${((d / vh) * p.rot).toFixed(2)}deg)` : ''}`
      }
      // 2) … then write every transform (no read-after-write layout thrash)
      for (const p of parallax) if (p.next) p.el.style.transform = p.next
    }
    raf = requestAnimationFrame(tick)

    const onVis = () => {
      cancelAnimationFrame(raf)
      if (document.visibilityState === 'visible') raf = requestAnimationFrame(tick)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(moTimer)
      mo.disconnect()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return null
}
