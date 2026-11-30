'use client'

import { GraduationCap } from 'lucide-react'
import SectionHeading from '@/components/ui/SectionHeading'
import Reveal from '@/components/ui/Reveal'

const COURSES = [
  'AP Computer Science',
  'AP Biology',
  'AP Pre-Calculus',
  'Robotics',
  'Computer Science 1',
  'Physics',
  'Algebra 2/Trigonometry/Pre-Calculus',
  'Research Biology',
]

export default function Education() {
  return (
    <section id="education" className="section-container">
      <SectionHeading index="02" eyebrow="Education" title="Education." />

      <Reveal clip className="glass-card overflow-hidden p-8 md:p-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-[#7fa7ff] shadow-[inset_1px_1px_0_rgba(255,255,255,0.3)]">
              <GraduationCap className="h-6 w-6" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-bold text-white">Lightridge High School</h3>
              <p className="text-white/55">Academies of Loudoun</p>
            </div>
          </div>
          <div className="md:text-right">
            <span className="chip !bg-[#a9c1ff]/15 !text-[#c9d7ff]">4.39 / 4.2 GPA</span>
            <p className="mt-2 text-sm text-white/45">Expected Graduation: 2028</p>
          </div>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div className="md:col-span-2">
            <h4 className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Relevant coursework</h4>
            <div className="flex flex-wrap gap-2">
              {COURSES.map((c) => (
                <span key={c} className="chip">
                  {c}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="mb-1 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Standardized tests</h4>
              <p className="text-white/70">
                PSAT (8/9): <strong className="text-white">1330/1440</strong> (720 Math, 610 Reading &amp; Writing)
              </p>
            </div>
            <div>
              <h4 className="mb-1 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Intended major</h4>
              <p className="text-white">Computer Science</p>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
