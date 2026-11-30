import type { Metadata } from 'next'
import Hero from '@/components/sections/Hero'
import About from '@/components/sections/About'
import Education from '@/components/sections/Education'
import Skills from '@/components/sections/Skills'
import Experience from '@/components/sections/Experience'
import Projects from '@/components/sections/Projects'
import Research from '@/components/sections/Research'
import Activities from '@/components/sections/Activities'
import Honors from '@/components/sections/Honors'
import Contact from '@/components/sections/Contact'
import JsonLd from '@/components/seo/JsonLd'
import { SITE, breadcrumbJsonLd } from '@/lib/site'

export const metadata: Metadata = {
  title: { absolute: SITE.title },
  description: SITE.description,
  alternates: { canonical: '/' },
}

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Education />
      <Skills />
      <Experience />
      <Projects />
      <Research />
      <Activities />
      <Honors />
      <Contact />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }])} />
    </>
  )
}
