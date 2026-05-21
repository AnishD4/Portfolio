'use client'

import { useEffect, useState } from 'react'

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

export default function KonamiCode() {
  const [active, setActive] = useState(false)

  useEffect(() => {
    let buffer: string[] = []
    let timeoutId: number | undefined

    const handleKeyDown = (event: KeyboardEvent) => {
      buffer.push(event.key)
      buffer = buffer.slice(-KONAMI.length)

      if (KONAMI.every((key, index) => key.toLowerCase() === buffer[index]?.toLowerCase())) {
        setActive(true)
        window.clearTimeout(timeoutId)
        timeoutId = window.setTimeout(() => setActive(false), 2000)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.clearTimeout(timeoutId)
    }
  }, [])

  if (!active) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80">
      <div className="relative flex flex-col items-center gap-4 text-center">
        <div className="relative h-40 w-40">
          <div className="absolute inset-0 rounded-full border-2 border-white opacity-80 animate-[pulse-ring_1.2s_ease-out_infinite]" />
          <div className="absolute inset-4 rounded-full border-2 border-white opacity-60 animate-[pulse-ring_1.2s_ease-out_infinite]" />
          <div className="absolute inset-8 rounded-full border-2 border-white opacity-40 animate-[pulse-ring_1.2s_ease-out_infinite]" />
        </div>
        <p className="text-sm uppercase tracking-[0.2em] text-white">The Gaang would be proud.</p>
      </div>
      <style jsx>{`
        @keyframes pulse-ring {
          0% { transform: scale(0.9); opacity: 0.9; }
          100% { transform: scale(1.2); opacity: 0; }
        }
      `}</style>
    </div>
  )
}

