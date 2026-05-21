'use client'

import { useEffect, useState } from 'react'

export default function LoadingScreen() {
  const [visible, setVisible] = useState(false)
  const [phase, setPhase] = useState<'ring' | 'text'>('ring')

  useEffect(() => {
    const hasVisited = sessionStorage.getItem('visited')
    if (hasVisited) return

    setVisible(true)
    const ringTimer = window.setTimeout(() => setPhase('text'), 1200)
    const hideTimer = window.setTimeout(() => {
      setVisible(false)
      sessionStorage.setItem('visited', 'true')
    }, 2500)

    return () => {
      window.clearTimeout(ringTimer)
      window.clearTimeout(hideTimer)
    }
  }, [])

  if (!visible) return null

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black">
      <div className="flex flex-col items-center gap-4 text-white">
        <div className="relative h-24 w-24">
          <svg className="h-full w-full" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeDasharray="180"
              strokeDashoffset="20"
              className="origin-center animate-[spin-chi_1.4s_cubic-bezier(0.22,1,0.36,1)_infinite]"
            />
          </svg>
        </div>
        {phase === 'text' && (
          <p className="text-xs uppercase tracking-[0.2em] font-mono">&gt; initializing atharv.exe...</p>
        )}
      </div>
      <style jsx>{`
        @keyframes spin-chi {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

