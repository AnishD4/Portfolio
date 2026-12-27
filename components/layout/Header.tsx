'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { isSoundEnabled, play, setSoundEnabled, subscribeSound } from '@/lib/sound'
import { useTripleTap } from '@/components/ui/KonamiCode'
import { MUSIC_STATE, MUSIC_TOGGLE, type MusicState } from '@/components/ui/MusicPlayer'
import { EASE, EASE_OUT, useLocalTime } from '@/components/ui/Motion'
import { SITE } from '@/lib/site'

const NAV = [
  { href: '/#about', label: 'Profile', n: '01' },
  { href: '/#research', label: 'Research', n: '02' },
  { href: '/#work', label: 'Work', n: '03' },
  { href: '/#experience', label: 'Experience', n: '04' },
  { href: '/#honors', label: 'Recognition', n: '06' },
  { href: '/#contact', label: 'Contact', n: '08' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [sound, setSound] = useState(false)
  const [music, setMusic] = useState<MusicState>({ available: false, playing: false, open: false })
  const bar = useRef<HTMLSpanElement>(null)
  const time = useLocalTime(SITE.timezone)

  useEffect(() => {
    setSound(isSoundEnabled())
    return subscribeSound(setSound)
  }, [])

  useEffect(() => {
    if (window.__music) setMusic(window.__music)
    const on = (e: Event) => setMusic((e as CustomEvent<MusicState>).detail)
    window.addEventListener(MUSIC_STATE, on)
    return () => window.removeEventListener(MUSIC_STATE, on)
  }, [])

  // hide on the way down, return on the way up; thin progress line along the top
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 240)
        last = y
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.lock = open ? 'menu' : ''
    if (!open) delete document.documentElement.dataset.lock
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Easter egg: click the name or its red dot 3× quickly → the secret CTF (same as typing "hack")
  const onSecretTap = useTripleTap()

  const toggleSound = () => {
    if (sound) {
      play('toggle-off')
      setSoundEnabled(false)
    } else setSoundEnabled(true)
  }

  return (
    <>
      <span ref={bar} aria-hidden className="fixed inset-x-0 top-0 z-[70] h-px origin-left scale-x-0 bg-paper" />
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-700 [transition-timing-function:cubic-bezier(0.65,0,0.35,1)] ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#070a12] via-[#070a12]/70 to-transparent" />
        <div className="wrap flex items-center gap-6 py-5 xl:gap-10">
          <div className="group relative flex shrink-0 items-baseline">
            <Link href="/" onClick={onSecretTap} aria-label="Atharv Dhore — home" className="font-serif text-xl text-paper">
              Atharv Dhore
            </Link>
            {/* the red dot is its own button, so clicking it doesn't navigate */}
            <button
              type="button"
              onClick={onSecretTap}
              aria-label="Secret: click three times to open the CTF"
              data-sound="off"
              className="-mx-1 px-1 font-serif text-xl leading-none text-accent transition-transform hover:scale-125"
            >
              .
            </button>
            {/* hover hint (mouse only; on phones the 3 taps still work) */}
            <span
              role="tooltip"
              className="pointer-events-none absolute left-0 top-full mt-3 hidden translate-y-1 whitespace-nowrap rounded-full border border-rule bg-ink/95 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper-dim opacity-0 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:hover)]:block"
            >
              Psst — type <span className="text-paper">“hack”</span> or click the <span className="text-accent">red dot</span> 3× for the CTF
            </span>
          </div>
          <p className="meta hidden shrink-0 tabular-nums md:ml-[8vw] md:block lg:ml-0">
            <span className="lg:hidden xl:inline">Aldie, VA </span>
            <span className="ml-2 text-paper lg:ml-0 xl:ml-2">{time}</span>
          </p>
          <nav className="ml-auto hidden min-w-0 justify-end gap-6 lg:flex xl:gap-7" aria-label="Main">
            {NAV.map((l) => (
              <a key={l.href} href={l.href} className="ulink text-sm text-paper-dim transition-colors hover:text-paper">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center justify-end gap-5 lg:ml-2">
            <button
              onClick={toggleSound}
              aria-pressed={sound}
              aria-label={sound ? 'Turn sound effects off' : 'Turn sound effects on'}
              data-sound="off"
              className="meta flex items-center gap-2 hover:text-paper"
            >
              <span className="flex h-3 items-end gap-[2px]" aria-hidden>
                {[0.5, 1, 0.7, 0.35].map((h, i) => (
                  <span
                    key={i}
                    className={`w-[2px] bg-current ${sound ? 'animate-[eq_0.9s_ease-in-out_infinite_alternate]' : ''}`}
                    style={{ height: sound ? `${h * 100}%` : '2px', animationDelay: `${i * 0.12}s` }}
                  />
                ))}
              </span>
              <span className="hidden sm:inline">Sound</span>
            </button>
            {music.available && (
              <button
                onClick={() => window.dispatchEvent(new Event(MUSIC_TOGGLE))}
                aria-expanded={music.open}
                aria-label={music.playing ? `What I’m listening to: ${music.title} by ${music.artist} — show or hide the player` : 'Play what I’m listening to right now'}
                title={music.playing ? `${music.title} — ${music.artist}` : 'What I’m listening to right now'}
                data-sound="off"
                className={`meta flex items-center gap-2 hover:text-paper ${music.open || music.playing ? 'text-paper' : ''}`}
              >
                <span aria-hidden className="relative grid h-3 w-3 place-items-center">
                  <span className={`absolute inset-0 rounded-full border border-current ${music.playing ? 'animate-[spin_3s_linear_infinite] border-dashed !border-accent' : ''}`} />
                  <span className={`h-1 w-1 rounded-full ${music.playing ? 'bg-accent' : 'bg-current'}`} />
                </span>
                <span className="hidden whitespace-nowrap xl:inline">What I’m listening to</span>
                <span className="xl:hidden">Listening</span>
              </button>
            )}
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="menu"
              className="meta text-paper lg:hidden"
            >
              {open ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 flex flex-col bg-ink pt-24"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <nav className="wrap flex-1" aria-label="Mobile">
              <ul className="border-t border-rule">
                {NAV.map((l, i) => (
                  <li key={l.href} className="overflow-hidden border-b border-rule">
                    <motion.a
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline justify-between py-4"
                      initial={{ y: '100%' }}
                      animate={{ y: '0%' }}
                      transition={{ duration: 0.9, delay: 0.2 + i * 0.05, ease: EASE_OUT }}
                    >
                      <span className="display text-[13vw] text-paper sm:text-7xl">{l.label}</span>
                      <span className="meta">{l.n}</span>
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="wrap meta flex justify-between py-6">
              <span>{SITE.email}</span>
              <span className="tabular-nums">{time}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
