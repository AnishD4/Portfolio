import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import Breadcrumbs from '@/components/seo/Breadcrumbs'

export const metadata: Metadata = {
  title: 'Page not found (404)',
  description: 'This page drifted out of orbit. Head back to Atharv Dhore’s portfolio to explore projects, research and achievements.',
  robots: { index: false, follow: true },
}

const SUGGESTIONS = [
  { href: '/#projects', label: 'Projects', note: 'ML models, AI agents and web apps' },
  { href: '/#research', label: 'Research', note: 'Published biomedical research' },
  { href: '/#experience', label: 'Experience', note: 'Teaching, leadership and internships' },
  { href: '/#contact', label: 'Contact', note: 'Say hello' },
]

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[80vh] max-w-3xl flex-col justify-center px-4 pb-20 pt-32 sm:px-6">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: '404', path: '/404' }]} />
      <p className="eyebrow">Error 404</p>
      <h1 className="text-chrome mt-4 font-display text-6xl font-bold tracking-tight md:text-8xl">Lost in the spiral.</h1>
      <p className="mt-6 max-w-xl text-lg text-white/60">
        The page you were looking for doesn&apos;t exist or has moved. Here are some good places to land instead:
      </p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2">
        {SUGGESTIONS.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="glass-card is-interactive block p-5">
              <span className="font-display text-lg font-bold text-white">{s.label}</span>
              <span className="mt-1 block text-sm text-white/55">{s.note}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/" className="mt-10 inline-flex items-center gap-2 text-sm text-white/70 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to the homepage
      </Link>
    </div>
  )
}
