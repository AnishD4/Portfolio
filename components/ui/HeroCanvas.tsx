'use client'

import { Suspense } from 'react'

export default function HeroCanvas() {
  return (
    <div className="w-full h-96 rounded-2xl overflow-hidden bg-gradient-to-br from-[#4FC3F7] via-[#81C784] to-[#FF6B35] flex items-center justify-center">
      <Suspense fallback={<div className="text-white">Loading...</div>}>
        <svg viewBox="0 0 200 200" className="w-full h-full opacity-80">
          {/* DNA Helix */}
          <g opacity="0.8">
            <line x1="50" y1="40" x2="150" y2="160" stroke="#81C784" strokeWidth="2" />
            <line x1="150" y1="40" x2="50" y2="160" stroke="#81C784" strokeWidth="2" />
            {[...Array(10)].map((_, i) => {
              const y = 40 + (i * 12)
              return <circle key={i} cx="100" cy={y} r="3" fill="#81C784" opacity={0.5} />
            })}
          </g>

          {/* Neural Network */}
          <g opacity="0.6">
            {[...Array(5)].map((_, i) => (
              <circle key={`node-${i}`} cx={50 + i * 30} cy="100" r="4" fill="#4FC3F7" />
            ))}
            {[...Array(4)].map((_, i) => (
              <line key={`line-${i}`} x1={50 + i * 30} y1="100" x2={80 + i * 30} y2="100" stroke="#4FC3F7" strokeWidth="1" opacity="0.3" />
            ))}
          </g>

          {/* Particles */}
          {[...Array(20)].map((_, i) => (
            <circle
              key={`particle-${i}`}
              cx={Math.random() * 200}
              cy={Math.random() * 200}
              r="1"
              fill="white"
              opacity={Math.random() * 0.5 + 0.2}
            />
          ))}
        </svg>
      </Suspense>
    </div>
  )
}



