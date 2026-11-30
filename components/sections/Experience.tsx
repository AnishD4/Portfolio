'use client'

import { useState } from 'react'
import { ArrowUpRight, Check } from 'lucide-react'
import SectionHeading from '@/components/ui/SectionHeading'
import Reveal from '@/components/ui/Reveal'
import Modal from '@/components/ui/Modal'

interface Experience {
  title: string
  company: string
  period: string
  description: string
  responsibilities: string[]
  skills: string[]
  details: string
  links?: { label: string; url: string }[]
}

const experiences: Experience[] = [
  {
    title: 'CS Tutor & Curriculum Developer',
    company: 'Code Ninjas',
    period: '2025 — Present',
    description: 'Designed and expanded cybersecurity curriculum; tutoring in JavaScript, data structures, and competitive programming.',
    responsibilities: [
      'Expanded cybersecurity curriculum from 2 hours to 12 hours of comprehensive instruction',
      'Currently developing advanced AI course for students',
      'Tutored students on JavaScript, 2D arrays, data structures, and debugging strategies',
      'Lead instructor for cybersecurity fundamentals program',
      'Mentored 20+ students in competitive programming strategies'
    ],
    skills: ['Teaching', 'Curriculum Development', 'Cybersecurity', 'JavaScript', 'Python', 'Mentoring'],
    details: 'At Code Ninjas, I work as both a tutor and course developer. My primary focus has been expanding the cybersecurity curriculum from a brief 2-hour introduction to a comprehensive 12-hour interactive course covering topics from basic security concepts to hands-on ethical hacking exercises. I also mentor students one-on-one, helping them understand complex programming concepts and debug their code.'
  },
  {
    title: 'Competitive Programming Lead',
    company: 'ACL (Academies of Loudoun)',
    period: 'Sept 2025 — Present',
    description: 'Tournament director and club founder; organized $3,900 competition with 100+ participants.',
    responsibilities: [
      'Founded and lead the Competitive Programming Club at school',
      'Organized statewide coding competition with 100+ high school attendees',
      'Managed $3,900 tournament budget and logistics',
      'Created and tested competition problems',
      'Coordinate with 1,200+ global platform users'
    ],
    skills: ['Leadership', 'Event Management', 'Problem Design', 'Budget Planning', 'Community Building'],
    details: 'As the Competitive Programming Lead, I established ACL\'s competitive programming initiative from the ground up. I designed and directed a statewide tournament that attracted over 100 participants and established a platform used by 1,200+ students and adults globally.'
  },
  {
    title: 'Website Developer',
    company: 'AKKA Internship',
    period: '2024 — 2025',
    description: 'Designed and developed production-ready website during internship.',
    responsibilities: [
      'Collaborated with stakeholders to understand business requirements',
      'Designed and implemented responsive UI/UX',
      'Optimized site performance for production deployment',
      'Integrated contact forms and analytics',
      'Ensured cross-browser and mobile compatibility'
    ],
    skills: ['React', 'Responsive Design', 'UX/UI Design', 'Performance Optimization', 'Stakeholder Communication'],
    details: 'During my internship at AKKA, I developed a professional website for the company. The project involved working with stakeholders to understand requirements, designing the UI/UX, and implementing a responsive, modern web application ready for production.'
  },
  {
    title: 'Founder & Chapter Leader',
    company: 'Hindu Swayamsevak Sangh',
    period: 'Sept 2024 — Present',
    description: 'Founder of county-wide chapter; managing community engagement and cultural outreach.',
    responsibilities: [
      'Founded and established HSS chapter at county level',
      'Organized monthly community meetings and cultural programs',
      'Coordinated with 12+ years of organizational leadership experience',
      'Built chapter membership and engagement',
      'Managed volunteer coordination and events'
    ],
    skills: ['Leadership', 'Community Building', 'Event Organization', 'Cultural Coordination', 'Team Management'],
    details: 'As founder and leader of the county-wide HSS chapter, I\'ve built a vibrant community focused on cultural preservation and social engagement. This role leverages 12 years of accumulated leadership experience from prior programs.'
  }
]

export default function Experience() {
  const [selected, setSelected] = useState<Experience | null>(null)

  return (
    <section id="experience" className="section-container">
      <SectionHeading index="04" eyebrow="Experience" title="Experience." />

      <ol className="relative space-y-4 before:absolute before:bottom-4 before:left-[11px] before:top-4 before:w-px before:bg-gradient-to-b before:from-[#ff4655]/70 before:via-white/15 before:to-transparent md:before:left-[15px]">
        {experiences.map((exp, i) => (
          <li key={exp.title} className="relative pl-10 md:pl-14">
            <span className="absolute left-[5px] top-8 h-[13px] w-[13px] rounded-full bg-[#060a17] ring-2 ring-[#ff4655] md:left-[9px]" />
            <Reveal delay={i * 0.05}>
              <button
                onClick={() => setSelected(exp)}
                className="glass-card is-interactive group block w-full p-6 text-left md:p-7"
              >
                <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between">
                  <h3 className="font-display text-xl font-bold text-white">{exp.title}</h3>
                  <p className="font-mono text-xs text-white/45">{exp.period}</p>
                </div>
                <p className="mt-0.5 font-medium text-[#ff8a95]">{exp.company}</p>
                <p className="mt-3 text-white/65">{exp.description}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {exp.skills.slice(0, 4).map((skill) => (
                    <span key={skill} className="chip">
                      {skill}
                    </span>
                  ))}
                  <span className="ml-auto inline-flex items-center gap-1 text-xs text-white/45 transition-colors group-hover:text-white">
                    Details <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            </Reveal>
          </li>
        ))}
      </ol>

      <p className="mt-8 text-sm text-white/55">
        See what came out of this work in{' '}
        <a href="#projects" className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
          projects
        </a>{' '}
        and{' '}
        <a href="#activities" className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
          activities &amp; leadership
        </a>
        .
      </p>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ''}
        subtitle={selected ? `${selected.company} · ${selected.period}` : undefined}
      >
        {selected && (
          <div className="space-y-7">
            <div>
              <h4 className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Overview</h4>
              <p className="leading-relaxed text-white/75">{selected.details}</p>
            </div>
            <div>
              <h4 className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Key responsibilities</h4>
              <ul className="space-y-2.5">
                {selected.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-white/75">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#a9c1ff]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Skills developed</h4>
              <div className="flex flex-wrap gap-2">
                {selected.skills.map((skill) => (
                  <span key={skill} className="chip">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            {selected.links && selected.links.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {selected.links.map((link) => (
                  <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="chip !py-2 hover:!bg-white/15">
                    {link.label} <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </section>
  )
}
