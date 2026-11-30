'use client'

import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Volume2, VolumeX, X } from 'lucide-react'
import LiquidGlass from '@/components/ui/LiquidGlass'
import WebGLSafe from '@/components/visuals/WebGLSafe'
import { isSoundEnabled, play, setSoundEnabled, subscribeSound } from '@/lib/sound'
import { SECRET_EVENT } from '@/components/ui/KonamiCode'

const LogoFallback = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/icon.svg" alt="" width={30} height={30} className="h-[30px] w-[30px] rounded-lg" />
)
const LiquidLogo = dynamic(() => import('@/components/visuals/LiquidLogo'), { ssr: false, loading: LogoFallback })

const navLinks = [
  { href: '/#about', label: 'About' },
  { href: '/#skills', label: 'Skills' },
  { href: '/#experience', label: 'Experience' },
  { href: '/#projects', label: 'Projects' },
  { href: '/#research', label: 'Research' },
  { href: '/#honors', label: 'Honors' },
  { href: '/#contact', label: 'Contact' },
]
const mobileExtra = [
  { href: '/#education', label: 'Education' },
  { href: '/#activities', label: 'Activities' },
]

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [sound, setSound] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const ids = useMemo(() => [...navLinks, ...mobileExtra].map((l) => l.href.slice(2)), [])

  useEffect(() => {
    setSound(isSoundEnabled())
    return subscribeSound(setSound)
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? window.scrollY / max : 0)
      setScrolled(window.scrollY > 24)
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveId(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
    }
  }, [ids])

  // Easter egg: click/tap the logo 3× quickly → the secret CTF (same as the Konami code)
  const taps = useRef<number[]>([])
  const onLogoTap = (e: React.MouseEvent) => {
    const now = Date.now()
    taps.current = [...taps.current.filter((t) => now - t < 1200), now]
    if (taps.current.length >= 3) {
      e.preventDefault()
      taps.current = []
      window.dispatchEvent(new Event(SECRET_EVENT))
    }
  }

  const toggleSound = () => {
    if (sound) {
      play('toggle-off')
      setSoundEnabled(false)
    } else {
      setSoundEnabled(true) // plays toggle-on once buffers are ready
    }
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-4">
      <LiquidGlass
        as="div"
        radius={999}
        strength={-70}
        tint={scrolled ? 0.1 : 0.06}
        className="pointer-events-auto flex w-full max-w-5xl items-center justify-between gap-2 py-2 pl-3 pr-2 transition-[background] sm:pl-4"
      >
        <Link href="/" onClick={onLogoTap} className="group flex items-center gap-2.5" aria-label="Atharv Dhore — home">
          <WebGLSafe fallback={<LogoFallback />}>
            <LiquidLogo size={30} />
          </WebGLSafe>
          <span className="font-display text-sm font-semibold tracking-tight text-white sm:text-base">Atharv Dhore</span>
          <kbd className="hidden rounded-md border border-white/15 px-1.5 py-0.5 font-mono text-[9px] text-white/50 xl:group-hover:inline">
            click 3× · or type &quot;hack&quot;
          </kbd>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active = activeId === link.href.slice(2)
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={active ? 'true' : undefined}
                className={`relative rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                  active ? 'text-white' : 'text-white/60 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-bubble"
                    className="absolute inset-0 -z-10 rounded-full bg-white/[0.12] shadow-[inset_1px_1px_0_rgba(255,255,255,0.35),inset_-1px_-1px_0_rgba(255,255,255,0.08)]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30, mass: 0.8 }}
                  />
                )}
                {link.label}
              </a>
            )
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label={sound ? 'Turn sound effects off' : 'Turn sound effects on'}
            data-sound="off"
            className="liquid-press grid h-9 w-9 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            {sound ? <Volume2 className="h-[18px] w-[18px]" /> : <VolumeX className="h-[18px] w-[18px]" />}
          </button>
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="liquid-press grid h-9 w-9 place-items-center rounded-full text-white/80 hover:bg-white/10 lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* scroll progress, riding the bottom rim of the glass */}
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-6 right-6 h-px origin-left bg-gradient-to-r from-[#e3e9f6] via-[#ff4655] to-[#7fa7ff]"
          style={{ transform: `scaleX(${progress})` }}
        />
      </LiquidGlass>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto absolute inset-x-3 top-[4.25rem] lg:hidden"
          >
            <LiquidGlass radius={28} tint={0.12} blur={6} className="p-2">
              <nav className="grid grid-cols-2 gap-1" aria-label="Mobile navigation">
                {[...navLinks, ...mobileExtra].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-2xl px-4 py-3 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            </LiquidGlass>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
