'use client'

import { useEffect, useRef } from 'react'

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const isTouch = useRef(false)

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) {
      isTouch.current = true
      return
    }

    let mouseX = 0
    let mouseY = 0
    let dotX = 0
    let dotY = 0
    let ringX = 0
    let ringY = 0

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
    }

    const animate = () => {
      dotX += (mouseX - dotX) * 0.2
      dotY += (mouseY - dotY) * 0.2
      ringX += (mouseX - ringX) * 0.1
      ringY += (mouseY - ringY) * 0.1

      if (dotRef.current) {
        dotRef.current.style.left = dotX + 'px'
        dotRef.current.style.top = dotY + 'px'
      }

      if (ringRef.current) {
        ringRef.current.style.left = ringX + 'px'
        ringRef.current.style.top = ringY + 'px'
      }

      requestAnimationFrame(animate)
    }

    window.addEventListener('mousemove', handleMouseMove)
    requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  if (isTouch.current) return null

  return (
    <>
      <div
        ref={dotRef}
        className="fixed pointer-events-none w-3 h-3 bg-white rounded-full mix-blend-screen z-[9999] shadow-lg"
        style={{ transform: 'translate(-6px, -6px)' }}
      />
      <div
        ref={ringRef}
        className="fixed pointer-events-none w-8 h-8 border border-white rounded-full mix-blend-screen z-[9999]"
        style={{ transform: 'translate(-16px, -16px)' }}
      />
    </>
  )
}

