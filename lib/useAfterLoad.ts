'use client'

import { useEffect, useState } from 'react'

/**
 * True once the page has finished loading and the browser has a spare moment (plus `delay` ms).
 * Heavy extras (the WebGL scenes) wait for this, so they never compete with the first paint.
 */
export function useAfterLoad(delay = 0) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let timer = 0
    let idle = 0
    const go = () => {
      const fire = () => (timer = window.setTimeout(() => setReady(true), delay))
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(fire, { timeout: 1200 })
      else fire()
    }
    if (document.readyState === 'complete') go()
    else window.addEventListener('load', go, { once: true })
    return () => {
      window.removeEventListener('load', go)
      window.clearTimeout(timer)
      if (idle && 'cancelIdleCallback' in window) window.cancelIdleCallback(idle)
    }
  }, [delay])
  return ready
}
