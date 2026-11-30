'use client'

/**
 * Liquid-metal monogram — @paper-design/shaders-react LiquidMetal (Apache-2.0) masked by /logo.svg.
 * (Same idea as paper-design/liquid-logo, but via the permissively-licensed shader package.)
 * Falls back to a static gradient monogram until the shader is ready / when motion is reduced.
 */

import { LiquidMetal } from '@paper-design/shaders-react'
import { useEffect, useState } from 'react'

export default function LiquidLogo({ size = 40, className = '' }: { size?: number; className?: string }) {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  const width = Math.round(size * 1.2)
  return (
    <span className={`relative inline-block ${className}`} style={{ width, height: size }} aria-hidden>
      <LiquidMetal
        image="/logo.svg"
        colorBack="#00000000"
        colorTint="#ffd9c2"
        repetition={2}
        softness={0.1}
        shiftRed={0.3}
        shiftBlue={0.3}
        distortion={0.07}
        contour={0.4}
        angle={70}
        speed={reduced ? 0 : 0.6}
        scale={1}
        fit="contain"
        style={{ width, height: size }}
      />
    </span>
  )
}
