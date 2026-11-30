'use client'

/**
 * Tiny shared scroll state (no React re-renders). SmoothScroll (Lenis) or a native listener writes it;
 * WebGL layers and parallax effects read it inside their own rAF loops.
 */
export const scrollState = {
  y: 0,
  /** 0 → 1 over the whole page */
  progress: 0,
  /** px/frame, signed; smoothed */
  velocity: 0,
  /** 0→1 "power" pulse (Konami / secret breach) — WebGL layers spin & flare while it decays */
  boost: 0,
}

const subs = new Set<() => void>()
export const onScroll = (fn: () => void) => {
  subs.add(fn)
  return () => {
    subs.delete(fn)
  }
}

export function writeScroll(y: number, velocity?: number) {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  const v = velocity ?? y - scrollState.y
  scrollState.velocity += (v - scrollState.velocity) * 0.25
  scrollState.y = y
  scrollState.progress = Math.min(1, Math.max(0, y / max))
  markScrolling()
  subs.forEach((fn) => fn())
}

// <html class="is-scrolling"> while the page moves — lets expensive effects drop to a cheap mode
let scrollTimer = 0
function markScrolling() {
  const root = document.documentElement
  if (!root.classList.contains('is-scrolling')) root.classList.add('is-scrolling')
  window.clearTimeout(scrollTimer)
  scrollTimer = window.setTimeout(() => root.classList.remove('is-scrolling'), 160)
}
