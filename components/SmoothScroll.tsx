'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import { writeScroll } from '@/lib/scroll'

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const native = () => writeScroll(window.scrollY)

    // Reduced motion / touch: native scrolling, still feed the scroll store
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    ) {
      window.addEventListener('scroll', native, { passive: true })
      native()
      return () => window.removeEventListener('scroll', native)
    }

    // lerp (not duration) keeps the wheel responsive — it never "lags behind" a fast flick
    const lenis = new Lenis({ lerp: 0.14, smoothWheel: true, wheelMultiplier: 1.05, anchors: { offset: -80 } })
    lenis.on('scroll', (l: Lenis) => writeScroll(l.scroll, l.velocity))

    let frame = 0
    const raf = (time: number) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    // Pause scrolling while a modal is open (modals set data-lock on <html>)
    const mo = new MutationObserver(() => {
      if (document.documentElement.dataset.lock) lenis.stop()
      else lenis.start()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-lock'] })

    return () => {
      cancelAnimationFrame(frame)
      mo.disconnect()
      lenis.destroy()
    }
  }, [])

  return <>{children}</>
}
