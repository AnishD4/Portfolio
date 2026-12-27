import type { Metadata } from 'next'
import Hero from '@/components/sections/Hero'
import Ticker from '@/components/sections/Ticker'
import About from '@/components/sections/About'
import Research from '@/components/sections/Research'
import Projects from '@/components/sections/Projects'
import Experience from '@/components/sections/Experience'
import Honors from '@/components/sections/Honors'
import Skills from '@/components/sections/Skills'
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
      <Ticker />
      <About />
      <Research />
      <Projects />
      <Experience />
      <Honors />
      <Skills />
      <Contact />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }])} />
    </>
  )
}
