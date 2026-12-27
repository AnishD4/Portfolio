'use client'

import Image from 'next/image'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import Section from '@/components/ui/Section'
import { EASE, Rise, ScrubText } from '@/components/ui/Motion'
import { education } from '@/lib/content'

const FACTS = [
  { k: 'Based in', v: 'Aldie, Virginia' },
  { k: 'School', v: 'Lightridge High School · Academies of Loudoun (AET)' },
  { k: 'GPA', v: education.gpa },
  { k: 'Graduating', v: education.graduation },
  { k: 'Working on', v: 'Machine learning for biology & medicine' },
  { k: 'Away from the desk', v: 'Triple jump · Taekwondo · Chess' },
]

export default function About() {
  const fig = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: fig, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['-8%', '8%'])

  return (
    <Section id="about" number="01" label="Profile" title="A builder who reads the literature." aside="Six facts">
      <div className="grid grid-cols-12 gap-x-6 gap-y-14">
        <figure className="col-span-12 sm:col-span-6 md:col-span-4">
          <motion.div
            ref={fig}
            className="relative aspect-[4/5] overflow-hidden bg-ink-raised"
            initial={reduced ? false : { clipPath: 'inset(100% 0 0 0)' }}
            whileInView={{ clipPath: 'inset(0% 0 0 0)' }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 1.4, ease: EASE }}
          >
            <motion.div style={{ y }} className="absolute inset-[-8%]">
              <Image
                src="/atharv-dhore.webp"
                alt="Portrait of Atharv Dhore"
                fill
                sizes="(min-width: 768px) 30vw, 90vw"
                className="object-cover object-top grayscale contrast-[1.08]"
              />
            </motion.div>
            {/* warm duotone wash so the photo sits in the page's palette */}
            <div aria-hidden className="absolute inset-0 bg-[#e23a3f] mix-blend-multiply opacity-[0.12]" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#070a12]/70 via-transparent to-transparent" />
          </motion.div>
          <figcaption className="meta mt-3 flex justify-between">
            <span>Fig. 1</span>
            <span>Atharv Dhore, 2026</span>
          </figcaption>
        </figure>

        <div className="col-span-12 md:col-span-7 md:col-start-6">
          <ScrubText
            className="font-serif text-[clamp(1.7rem,3.1vw,3rem)] leading-[1.12] tracking-[-0.01em] text-paper"
            text="I’m Atharv — a high-school junior in Northern Virginia who likes problems that sit between fields. I train segmentation models on X-rays, write reviews on how viruses break blood vessels, harden Linux boxes against the clock, and run the programming contests I used to compete in."
          />

          <dl className="mt-16 grid grid-cols-1 border-t border-rule sm:grid-cols-2">
            {FACTS.map((f, i) => (
              <Rise key={f.k} delay={i * 0.05} className="border-b border-rule py-5 sm:odd:pr-6 sm:even:pl-6">
                <dt className="meta">{f.k}</dt>
                <dd className="mt-1.5 text-paper">{f.v}</dd>
              </Rise>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  )
}
