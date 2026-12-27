'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import WebGLSafe from './WebGLSafe'
import { useAfterLoad } from '@/lib/useAfterLoad'

// WebGL layers are client-only and code-split so they never block first paint.
const StaircaseBackground = dynamic(() => import('./StaircaseBackground'), { ssr: false })
const ScrollEffects = dynamic(() => import('@/components/effects/ScrollEffects'), { ssr: false })
const Cursor = dynamic(() => import('./Cursor'), { ssr: false })

export default function ClientVisuals() {
  // the full-screen staircase is desktop-only (phones get the hero particles alone) and waits for the page to load
  const [wide, setWide] = useState(false)
  useEffect(() => setWide(window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches), [])
  const ready = useAfterLoad(150)
  return (
    <>
      {wide && ready && (
        <WebGLSafe>
          <StaircaseBackground />
        </WebGLSafe>
      )}
      <ScrollEffects />
      <Cursor />
      <div aria-hidden className="grain" />
    </>
  )
}
