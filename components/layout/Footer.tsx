import Link from 'next/link'
import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react'
import GlassButton from '@/components/ui/GlassButton'
import SecretButton from '@/components/ui/SecretButton'
import { SITE } from '@/lib/site'

const EXPLORE = [
  { href: '/#about', label: 'About' },
  { href: '/#education', label: 'Education' },
  { href: '/#skills', label: 'Skills' },
  { href: '/#experience', label: 'Experience' },
  { href: '/#projects', label: 'Projects' },
]
const MORE = [
  { href: '/#research', label: 'Research' },
  { href: '/#activities', label: 'Activities' },
  { href: '/#honors', label: 'Achievements' },
  { href: '/#contact', label: 'Contact' },
  { href: '/privacy', label: 'Privacy Policy' },
]

const SOCIAL = [
  { href: SITE.links.linkedin, label: 'LinkedIn', icon: Linkedin, external: true },
  { href: SITE.links.github, label: 'GitHub', icon: Github, external: true },
  { href: `mailto:${SITE.email}`, label: 'Email', icon: Mail, external: false },
]

export default function Footer() {
  return (
    <footer className="relative mt-10 px-4 pb-8">
      <div className="glass-card mx-auto max-w-6xl rounded-[2rem] px-6 py-10 md:px-10">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="font-display text-2xl font-bold text-white">{SITE.name}</p>
            <p className="mt-2 max-w-sm text-sm text-white/55">{SITE.shortDescription}</p>
            <div className="mt-5 flex items-center gap-2">
              {SOCIAL.map(({ href, label, icon: Icon, external }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer me' : undefined}
                  className="liquid-press grid h-10 w-10 place-items-center rounded-full bg-white/[0.06] text-white/70 shadow-[inset_1px_1px_0_rgba(255,255,255,0.15)] hover:bg-white/10 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          <nav aria-label="Footer — explore">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/40">Explore</p>
            <ul className="mt-3 space-y-2 text-sm">
              {EXPLORE.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-white/65 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Footer — more">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/40">More</p>
            <ul className="mt-3 space-y-2 text-sm">
              {MORE.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-white/65 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={SITE.resume} className="text-white/65 transition-colors hover:text-white">
                  Résumé (PDF)
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 md:flex-row">
          <p className="text-xs text-white/45">
            © {new Date().getFullYear()} {SITE.name} · Built with Next.js, React Three Fiber &amp; a lot of glass.
          </p>
          <GlassButton href="#main" size="sm" sound="pop">
            <ArrowUp className="h-4 w-4" /> Back to top
          </GlassButton>
        </div>
      </div>

      {/* Secret: opens the capture-the-flag overlay */}
      <SecretButton />
    </footer>
  )
}
