'use client'

import dynamic from 'next/dynamic'
import WebGLSafe from './WebGLSafe'

// WebGL layers are client-only and code-split so they never block first paint.
const Aurora = () => <div aria-hidden className="bg-aurora pointer-events-none fixed inset-0 -z-10" />
const StaircaseBackground = dynamic(() => import('./StaircaseBackground'), { ssr: false, loading: Aurora })
const FluidCursor = dynamic(() => import('./FluidCursor'), { ssr: false })
const ScrollEffects = dynamic(() => import('@/components/effects/ScrollEffects'), { ssr: false })

export default function ClientVisuals() {
  return (
    <>
      <WebGLSafe fallback={<Aurora />}>
        <StaircaseBackground />
      </WebGLSafe>
      <ScrollEffects />
      <WebGLSafe>
        <FluidCursor />
      </WebGLSafe>
    </>
  )
}
