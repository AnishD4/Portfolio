'use client'

import dynamic from 'next/dynamic'
import WebGLSafe from './WebGLSafe'

// WebGL layers are client-only and code-split so they never block first paint.
const StaircaseBackground = dynamic(() => import('./StaircaseBackground'), { ssr: false })
const ScrollEffects = dynamic(() => import('@/components/effects/ScrollEffects'), { ssr: false })
const Cursor = dynamic(() => import('./Cursor'), { ssr: false })

export default function ClientVisuals() {
  return (
    <>
      <WebGLSafe>
        <StaircaseBackground />
      </WebGLSafe>
      <ScrollEffects />
      <Cursor />
      <div aria-hidden className="grain" />
    </>
  )
}
