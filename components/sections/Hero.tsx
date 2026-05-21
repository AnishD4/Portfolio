'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import Typewriter from 'typewriter-effect'

export default function Hero() {
  const [running, setRunning] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    setPrefersReducedMotion(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    )
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const triggerConfetti = () => {
    if (prefersReducedMotion || running) return
    setRunning(true)

    const end = Date.now() + 2500

    ;(function frame() {
      confetti({
        particleCount: 20,
        angle: 60 + Math.random() * 60,
        spread: 55,
        origin: { x: Math.random() * 0.6 + 0.2, y: Math.random() * 0.2 + 0.05 },
        colors: ['#FF6B35', '#FFD54F', '#81C784', '#4FC3F7'],
      })
      if (Date.now() < end) {
        timeoutRef.current = window.setTimeout(frame, 250)
      } else {
        setRunning(false)
      }
    })()
  }

  return (
    <section
      id="hero"
      className="min-h-screen flex items-center justify-center py-20 px-4"
    >
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-5 gap-12 items-center">
        {/* Left Side - Text */}
        <div className="lg:col-span-3 space-y-6">
          <button
            onClick={triggerConfetti}
            aria-label="Profile photo"
            className="inline-flex rounded-full overflow-hidden ring-2 ring-[#4FC3F7] hover:scale-105 transition-transform"
            title="Click for fireworks"
            style={{ transform: 'rotate(90deg)' }}
          >
            <Image
              src="/anish.png"
              alt="Atharv Dhore profile photo"
              width={180}
              height={180}
              priority
              className="rounded-full object-cover"
            />
          </button>

          <div>
            <p className="text-sm font-mono text-[#FF6B35] tracking-wider uppercase">
              Hello, World. I&apos;m
            </p>
            <h1 className="text-5xl md:text-6xl font-bold text-white mt-2 font-display">
              Atharv Dhore
            </h1>
          </div>

          <div className="text-xl md:text-2xl text-[#4FC3F7] font-display min-h-[60px]">
            <Typewriter
              onInit={(typewriter) => {
                typewriter
                  .typeString('Machine-Learning Developer')
                  .pauseFor(1000)
                  .deleteAll()
                  .typeString('Hackathon Champion')
                  .pauseFor(1000)
                  .deleteAll()
                  .typeString('Competitive Programmer')
                  .pauseFor(1000)
                  .deleteAll()
                  .typeString('Cybersecurity Learner')
                  .pauseFor(1000)
                  .deleteAll()
                  .typeString('Biology Researcher')
                  .pauseFor(1000)
                  .deleteAll()
                  .typeString('Black Belt')
                  .pauseFor(1000)
                  .start()
              }}
              options={{
                loop: true,
                delay: 50,
              }}
            />
          </div>

          <p className="text-gray-300 text-lg leading-relaxed max-w-2xl">
            High school student from Northern Virginia building AI systems, publishing biomedical research, and winning competitions — while maintaining a 4.0 GPA.
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <a
              href="#projects"
              className="px-8 py-3 rounded-lg bg-[#FF6B35] text-white font-semibold hover:bg-[#E85A2D] transition-colors"
            >
              View My Projects
            </a>
            <a
              href="/Atharv_Dhore_Resume.pdf"
              download
              className="px-8 py-3 rounded-lg border-2 border-[#4FC3F7] text-[#4FC3F7] font-semibold hover:bg-[#4FC3F7]/10 transition-colors"
            >
              Download Resume
            </a>
          </div>
        </div>

        {/* Right Side - Avatar Image */}
        <div className="lg:col-span-2 hidden lg:block relative">
          <button
            onClick={triggerConfetti}
            aria-label="Click for celebration"
            className="relative group w-full h-full"
            title="Click for fireworks"
          >
            <Image
              src="/avatar-the-last-airbender-flying.jpg"
              alt="Avatar: The Last Airbender"
              width={400}
              height={500}
              priority
              className="w-full h-auto rounded-2xl shadow-2xl hover:shadow-3xl transition-shadow"
            />
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
              <span className="text-white text-sm font-semibold">Click for celebration</span>
            </div>
          </button>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>
  )
}

