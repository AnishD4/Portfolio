'use client'

import { ArrowUpRight, Award, Cpu, Dumbbell, HeartHandshake, Trophy } from 'lucide-react'
import SectionHeading from '@/components/ui/SectionHeading'
import Reveal from '@/components/ui/Reveal'

interface ActivityItem {
  text: string
  url?: string
}

interface ActivityGroup {
  category: string
  items: ActivityItem[]
}

const activities: ActivityGroup[] = [
  {
    category: 'Competitions & Cybersecurity',
    items: [
      { text: 'VT High School Programming Contest', url: 'https://icpc.cs.vt.edu/#/hscontest' },
      { text: 'MIT THINK Scholars Program', url: 'https://think.mit.edu/' },
      { text: 'UVA HSPC', url: 'https://www.cs.virginia.edu/~sherriff/hspc/' },
      { text: 'USACO - USA Computing Olympiad', url: 'http://www.usaco.org/' },
      { text: 'USABO - USA Biology Olympiad', url: 'https://www.usabo-trc.org/' },
      { text: 'Ranford Cyber Cup' },
      { text: 'Commonwealth Cyber Cup' },
      { text: 'PicoCTF Competitions', url: 'https://picoctf.org/' },
      { text: 'National Cyber Skyline - Placed 67/910', url: 'https://www.nationalcyberleague.org/' },
      { text: 'CyberPatriot', url: 'https://www.uscyberpatriot.org/' },
      { text: 'Coding for Wellbeing' },
    ],
  },
  {
    category: 'Hackathons & Awards',
    items: [
      { text: '1st Place, Spark Sphere Hackathon' },
      { text: '1st UI/UX, Academy of Loudoun Hackathon' },
      { text: '1st Place, Magic Mind Hackathon' },
      { text: 'MIT CubeSat Program - Top 40', url: 'https://www.cubesat.mit.edu/' },
    ],
  },
  {
    category: 'Robotics & STEM',
    items: [
      { text: 'BLAST Robotics Boot Camp', url: 'https://blast.spacegrant.org/' },
      { text: 'VT-ARC Robotics Camp', url: 'https://vtarc.org/' },
      { text: 'Science Olympiad - Build and test events', url: 'https://www.soinc.org/' },
      { text: 'STEM Club, AI Club, Neuroscience Club' },
      { text: 'Cyber Security Club, BioMedicine Club' },
      { text: 'Computer Science Honor Society' },
      { text: 'Leader of Competitive Programming Club' },
      { text: 'Organizer of Statewide Coding Competition at Academies of Loudoun', url: 'https://www.academies-it.org/' },
    ],
  },
  {
    category: 'Research & Outreach',
    items: [
      { text: 'Biomedicine Research: Paper on Postural Orthostatic Tachycardia Syndrome (POTS)' },
      { text: 'Led initiative to teach 20 middle school students coding' },
      { text: 'Encouraged ~10 students to join Robotics through showcases' },
      { text: 'Founder & Leader of County-Wide Hindu Swayamsevak Sangh chapter (12 years)', url: 'https://hssus.org/' },
      { text: 'Volunteered 50+ hours at car shows, CS Outreach, and Marathi Kala Mandal' },
    ],
  },
  {
    category: 'Athletics & Martial Arts',
    items: [
      { text: 'Varsity Track & Field: Indoor and Outdoor Seasons' },
      { text: 'Regionals qualifier, School Record holder for Triple Jump' },
      { text: 'Tae Kwon Do: 2nd-degree black belt' },
      { text: 'Taught forms and kicks; Demo Team member' },
    ],
  },
]

const ICONS = [Trophy, Award, Cpu, HeartHandshake, Dumbbell]
const ACCENTS = ['#7fa7ff', '#e3e9f6', '#a9c1ff', '#5d7cff', '#ff4655']

export default function Activities() {
  return (
    <section id="activities" className="section-container">
      <SectionHeading index="07" eyebrow="Activities" title="Activities & leadership." />

      <div className="columns-1 gap-5 md:columns-2 [&>*]:mb-5">
        {activities.map((group, gi) => {
          const Icon = ICONS[gi % ICONS.length]
          const accent = ACCENTS[gi % ACCENTS.length]
          return (
            <Reveal key={group.category} clip delay={(gi % 2) * 0.06} className="glass-card break-inside-avoid p-6">
              <h3 className="mb-4 flex items-center gap-3 font-semibold text-white">
                <span
                  className="grid h-9 w-9 place-items-center rounded-xl"
                  style={{ background: `${accent}22`, color: accent, boxShadow: `inset 1px 1px 0 ${accent}55` }}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                {group.category}
              </h3>
              <ul className="space-y-2.5">
                {group.items.map((item) => (
                  <li key={item.text} className="flex items-start gap-3 text-sm text-white/70">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full" style={{ background: accent }} />
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-white/60"
                      >
                        {item.text}
                        <ArrowUpRight className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <span>{item.text}</span>
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
