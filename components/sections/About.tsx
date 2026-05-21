'use client'

import { useEffect, useRef, useState } from 'react'

export default function About() {
  const [showTooltip, setShowTooltip] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current)
  }, [])

  const handleGpaEnter = () => {
    timerRef.current = window.setTimeout(() => setShowTooltip(true), 3000)
  }

  const handleGpaLeave = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current)
    setShowTooltip(false)
  }

  return (
    <section id="about" className="py-16 bg-white dark:bg-gray-800">
      <div className="max-w-5xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-8">About</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-6 bg-white dark:bg-gray-900/50">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">GPA</p>
            <div className="relative">
              <p
                className="mt-3 text-2xl font-semibold text-gray-900 dark:text-white"
                onMouseEnter={handleGpaEnter}
                onMouseLeave={handleGpaLeave}
              >
                4.0 GPA
              </p>
              {showTooltip && (
                <span className="absolute left-0 top-full mt-2 text-xs text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md px-2 py-1 shadow">
                  That is rough, buddy.
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Lightridge High School</p>
          </div>
          <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-6 bg-white dark:bg-gray-900/50">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Experience</p>
            <p className="mt-3 text-2xl font-semibold text-gray-900 dark:text-white">4+ Years</p>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Hands-on CS and AI work</p>
          </div>
          <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-6 bg-white dark:bg-gray-900/50">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Graduation</p>
            <p className="mt-3 text-2xl font-semibold text-gray-900 dark:text-white">2028</p>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Expected graduation</p>
          </div>
        </div>

        <div className="mt-8 text-gray-700 dark:text-gray-300 leading-relaxed">
          <p>
            Atharv Dhore is a high school student in Northern Virginia focused on AI research, cybersecurity,
            and computational biology. He builds systems that move from experimentation to practical outcomes,
            while maintaining a 4.0 GPA and leading academic and competitive teams.
          </p>
          <p className="mt-4">
            When he is not debugging models, he is training for track and field or advancing martial arts training.
          </p>
        </div>
      </div>
    </section>
  )
}
