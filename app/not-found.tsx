import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumbs from '@/components/seo/Breadcrumbs'

export const metadata: Metadata = {
  title: 'Page not found (404)',
  description: 'This page drifted out of orbit. Head back to Atharv Dhore’s portfolio to explore projects, research and achievements.',
  robots: { index: false, follow: true },
}

const SUGGESTIONS = [
  { href: '/#research', label: 'Research', n: '02' },
  { href: '/#work', label: 'Work', n: '03' },
  { href: '/#experience', label: 'Experience', n: '04' },
  { href: '/#contact', label: 'Contact', n: '08' },
]

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[90vh] flex-col justify-end pb-20 pt-36">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: '404', path: '/404' }]} />
      <p className="meta">Error 404</p>
      <h1 className="display mt-6 text-[clamp(4rem,14vw,13rem)] text-paper">
        Off the <span className="italic">map</span>
        <span className="text-accent">.</span>
      </h1>
      <p className="mt-8 max-w-[44ch] text-lg text-paper/80">This page doesn&apos;t exist or has moved. Try one of these instead.</p>
      <ul className="mt-12 grid grid-cols-1 border-t border-rule sm:grid-cols-2 lg:grid-cols-4">
        {SUGGESTIONS.map((s) => (
          <li key={s.href} className="border-b border-rule">
            <Link href={s.href} className="group flex items-baseline justify-between py-5 pr-6 transition-[padding] duration-500 hover:pl-3">
              <span className="font-serif text-3xl text-paper">{s.label}</span>
              <span className="meta">{s.n}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/" className="ulink meta mt-12 w-fit text-paper">
        ← Back to the homepage
      </Link>
    </div>
  )
}
