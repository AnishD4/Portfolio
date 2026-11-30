'use client'

import { Bot, Brain, Code2, FlaskConical, Monitor, Shield, Sigma, Users, Wrench } from 'lucide-react'
import SectionHeading from '@/components/ui/SectionHeading'
import Reveal from '@/components/ui/Reveal'

const skillCategories = [
  { title: 'Programming Languages', icon: Code2, skills: ['Java', 'Python', 'JavaScript (React)', 'HTML', 'C++'] },
  { title: 'Technologies & Tools', icon: Wrench, skills: ['Arduinos', 'VEX', 'FRC', 'Cyber Security', 'CISCO'] },
  {
    title: 'Development Tools',
    icon: Monitor,
    skills: ['Eclipse', 'IntelliJ', 'Visual Studios', 'OnShape', 'Desmos', 'Scratch', 'Google Sheets', 'Canva'],
  },
  { title: 'Cybersecurity Tools', icon: Shield, skills: ['Wireshark', 'BurpSuite', 'Hashcat'] },
  { title: 'AI & Productivity', icon: Bot, skills: ['ChatGPT', 'Gemini', 'CoPilot', 'DeepSeek', 'Perplexity'] },
  { title: 'Math & Science', icon: Sigma, skills: ['Algebra 2/Trigonometry', 'Physics', 'Biology', 'Computer Science'] },
  { title: 'Lab Skills', icon: FlaskConical, skills: ['Microscopy', 'Data Recording & Analysis', 'Conclusions'] },
  { title: 'Operating Systems', icon: Brain, skills: ['Linux Mint', 'Ubuntu', 'Windows'] },
  { title: 'Soft Skills', icon: Users, skills: ['Public Speaking', 'Leadership', 'Communication', 'Team Organization'] },
]

const ACCENTS = ['#ff4655', '#7fa7ff', '#a9c1ff', '#e3e9f6', '#5d7cff']

export default function Skills() {
  return (
    <section id="skills" className="section-container">
      <SectionHeading index="03" eyebrow="Skills" title="Technical skills." />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {skillCategories.map((cat, i) => {
          const accent = ACCENTS[i % ACCENTS.length]
          const Icon = cat.icon
          return (
            <Reveal key={cat.title} clip delay={(i % 3) * 0.06} className="glass-card is-interactive p-6">
              <div className="mb-4 flex items-center gap-3">
                <span
                  className="grid h-9 w-9 place-items-center rounded-xl"
                  style={{ background: `${accent}22`, color: accent, boxShadow: `inset 1px 1px 0 ${accent}55` }}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <h3 className="font-semibold text-white">{cat.title}</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {cat.skills.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </div>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
