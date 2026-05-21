'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import CountUp from 'react-countup'
import { useInView } from 'react-intersection-observer'
import { motion } from 'framer-motion'

const achievements = [
  { place: '1st', title: 'Spark Sphere Hackathon', type: 'Hackathon' },
  { place: '1st', title: 'Magic Mind Hackathon', type: 'Hackathon' },
  { place: 'Best UI/UX', title: 'Academies of Loudoun Hackathon', type: 'Hackathon' },
  { place: '67/910', title: 'National Cyber Skyline (Team)', type: 'Cybersecurity' },
  { place: 'Top 5%', title: 'National Cyber Skyline (Individual)', type: 'Cybersecurity' },
  { place: '1st Place', title: 'Virginia High School Cyber Cup', type: 'Cybersecurity' },
  { place: '2nd', title: 'GoSTEM Chemistry (TJHSST-hosted)', type: 'STEM' },
  { place: '3rd', title: 'Science Olympiad Dynamic Planet', type: 'STEM' },
  { place: '3rd', title: 'Lockheed Martin Code Quest (Advanced)', type: 'Programming' },
  { place: 'Top 40', title: 'MIT CubeSat Course (Nationally)', type: 'Research' },
  { place: 'School Record', title: 'Triple Jump (Track & Field)', type: 'Athletics' },
  { place: '2nd Degree', title: 'Black Belt (Tae Kwon Do)', type: 'Martial Arts' },
  { place: 'Qualifier', title: 'Indoor & Outdoor Track Regional', type: 'Athletics' }
]

const statCards = [
  { label: 'First Place Wins', value: 3 },
  { label: 'Top 5% Rankings', value: 1 },
  { label: 'Tournament Budget Managed', value: 3900, prefix: '$' },
  { label: 'Global Platform Users', value: 1200, suffix: '+' }
]

function AchievementCard({ achievement }: { achievement: typeof achievements[0] }) {
  const colors: Record<string, string> = {
    'Hackathon': 'from-[#FF6B35] to-[#FFB366]',
    'Cybersecurity': 'from-[#4FC3F7] to-[#81D4FA]',
    'STEM': 'from-[#81C784] to-[#A5D6A7]',
    'Programming': 'from-[#FFD54F] to-[#FFE082]',
    'Research': 'from-[#CE93D8] to-[#E1BEE7]',
    'Athletics': 'from-[#FF6B6B] to-[#FF8A8A]',
    'Martial Arts': 'from-[#FF8A65] to-[#FFAB91]'
  }

  return (
    <div className={`
      flex-shrink-0 w-80 px-6 py-4 rounded-xl border border-white/10
      bg-gradient-to-br ${colors[achievement.type]} bg-opacity-10
      hover:bg-opacity-20 transition-all
    `}>
      <p className={`text-sm font-semibold bg-gradient-to-r ${colors[achievement.type]} bg-clip-text text-transparent`}>
        {achievement.place}
      </p>
      <p className="text-white font-semibold text-lg mt-1">{achievement.title}</p>
      <p className="text-gray-400 text-xs mt-2">{achievement.type}</p>
    </div>
  )
}

export default function Honors() {
  const marqueeRef = useRef<HTMLDivElement>(null)
  const { ref: statsRef, inView: statsInView } = useInView({ triggerOnce: true, threshold: 0.3 })

  useEffect(() => {
    if (!marqueeRef.current) return

    const marquee = marqueeRef.current
    const items = marquee.children
    
    // Clone items for seamless loop
    Array.from(items).forEach(item => {
      const clone = (item as HTMLElement).cloneNode(true) as HTMLElement
      marquee.appendChild(clone)
    })

    const width = marquee.scrollWidth / 2
    
    gsap.fromTo(
      marquee,
      { x: 0 },
      {
        x: -width,
        duration: 30,
        repeat: -1,
        ease: 'none'
      }
    )

    return () => {
      gsap.killTweensOf(marquee)
    }
  }, [])

  return (
    <section id="honors" className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-white font-display">
            Achievements
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-[#FFD54F] to-[#FF6B35] mx-auto mt-4" />
        </div>

        {/* Stats Counter */}
        <motion.div
          ref={statsRef}
          initial={{ opacity: 0, y: 20 }}
          animate={statsInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12"
        >
          {statCards.map((stat, idx) => (
            <div key={idx} className="bg-white/5 border border-white/10 rounded-xl p-4 text-center hover:bg-white/10 transition-all">
              <p className="text-2xl md:text-3xl font-bold text-[#FFD54F]">
                {stat.prefix}{statsInView ? <CountUp end={stat.value} /> : 0}{stat.suffix}
              </p>
              <p className="text-gray-400 text-sm mt-2">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Scrolling Marquee */}
        <div className="relative overflow-hidden mb-8">
          <div className="absolute top-0 bottom-0 left-0 w-12 bg-gradient-to-r from-gray-900 to-transparent z-10 pointer-events-none" />
          <div className="absolute top-0 bottom-0 right-0 w-12 bg-gradient-to-l from-gray-900 to-transparent z-10 pointer-events-none" />
          
          <div ref={marqueeRef} className="flex gap-6 py-4">
            {achievements.map((achievement, idx) => (
              <AchievementCard key={`${achievement.title}-${idx}`} achievement={achievement} />
            ))}
          </div>
        </div>

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
          {achievements.slice(0, 9).map((achievement, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all"
            >
              <p className="text-[#FFD54F] font-semibold text-sm mb-1">{achievement.place}</p>
              <p className="text-white font-semibold">{achievement.title}</p>
              <p className="text-gray-400 text-xs mt-2">{achievement.type}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

