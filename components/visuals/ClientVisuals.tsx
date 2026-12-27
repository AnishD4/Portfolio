'use client'

import dynamic from 'next/dynamic'
import { useAfterLoad } from '@/lib/useAfterLoad'

// Client-only extras, code-split so they never block first paint.
const ScrollEffects = dynamic(() => import('@/components/effects/ScrollEffects'), { ssr: false })
const Cursor = dynamic(() => import('./Cursor'), { ssr: false })
const FlowField = dynamic(() => import('./FlowField'), { ssr: false })

export default function ClientVisuals() {
  // the contour field runs behind every section, on every device, once the page has loaded
  const ready = useAfterLoad(150)
  return (
    <>
      {ready && <FlowField />}
      <ScrollEffects />
      <Cursor />
      <div aria-hidden className="grain" />
    </>
  )
}
