'use client'

/**
 * Secret: SYSTEM BREACH → a 3-level CTF → Atharv's journal.
 *
 * Ways in (any one):  ↑ ↑ ↓ ↓ ← → ← → B A  ·  type "hack" or "ctf" anywhere  ·  click the nav logo 3×
 *                     ·  the ⚑ ctf? button in the footer
 *
 *  • red breach flash + shake; the background staircase spins up and the light streak flares
 *  • a lock in fast counter-rotating rings springs open, "ACCESS GRANTED" scrambles in
 *  • level 1 (easy, crypto): Base64 → ROT13
 *    level 2 (medium, web): the flag hides in a response header of /api/ctf/debug
 *    level 3 (hard, auth): decode a JWT; field "vig" holds a Vigenère cipher, field "nere" its key
 *  Flags are checked on the server (/api/ctf) and each level needs the previous level's signed token.
 *  Progress is kept in localStorage; finishing level 3 unlocks /journal.
 * Esc / ✕ closes. Reduced motion: no flash, shake, spin or confetti.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Check, Copy, Lightbulb, X } from 'lucide-react'
import { play } from '@/lib/sound'
import { scrollState } from '@/lib/scroll'
import { Scramble } from '@/components/ui/KineticText'

const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']
const WORDS = ['hack', 'ctf']
export const SECRET_EVENT = 'secret-breach'
export const CTF_PROGRESS_KEY = 'ctf-progress'

/** CTF progress lives in localStorage: { level: highest solved (0–3), token: proof from the server } */
export function readProgress(): { level: number; token: string } {
  try {
    const p = JSON.parse(localStorage.getItem(CTF_PROGRESS_KEY) || '{}') as { level?: number; token?: string }
    const exp = Number(String(p.token || '').split('.')[1])
    if (p.token && exp > Date.now()) return { level: Number(p.level) || 0, token: p.token }
  } catch {}
  return { level: 0, token: '' }
}

function saveProgress(level: number, token: string) {
  try {
    localStorage.setItem(CTF_PROGRESS_KEY, JSON.stringify({ level, token }))
  } catch {}
  window.dispatchEvent(new Event('ctf-progress'))
}

const JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsIm5lcmUiOiJTVEFJUlMifQ.eyJzdWIiOiJndWVzdCIsInJvbGUiOiJpbnRlcm4iLCJub3RlIjoidGhlIHZhdWx0IGlzIGluIHZpZy4gbm8gcGVla2luZyBhdCBteSBuZXJlLiIsInZpZyI6InhlYW97a2ptbHRfdmZfbGdkZXZ9In0.SjeeJo29Zq0yiEmYeN-vcYsrWgiTWt1qldy5pt_p7DM'

type Level = {
  name: string
  difficulty: string
  intro: string
  file?: { prompt: string; text: string }
  request?: boolean
  hints: string[]
}

const LEVELS: Level[] = [
  {
    name: 'intercepted',
    difficulty: 'easy · crypto',
    intro: 'We caught this leaving the server. Decode it and find the flag.',
    file: { prompt: '$ cat transmission.txt', text: 'c3ludHtweXZ6b19ndXJfZmN2ZW55fQ==' },
    hints: [
      'That trailing "==" is padding, a classic sign of Base64. Decode it first (CyberChef or base64decode.org).',
      'Still scrambled? Caesar would shift every letter halfway round the alphabet: ROT13.',
      'Flags look like flag{...}. Paste the whole thing, or just what is inside the braces.',
    ],
  },
  {
    name: 'recon',
    difficulty: 'medium · web',
    intro: 'An intern left a debug endpoint online at /api/ctf/debug. It swears there is nothing there… but servers say more than they show.',
    request: true,
    hints: [
      'The body is a decoy. Every HTTP response also carries headers.',
      'Open DevTools (F12) → Network, press “Send request”, click the “debug” request → Headers. Or run: curl -i <this site>/api/ctf/debug',
      'Look for a response header that starts with X-.',
    ],
  },
  {
    name: 'forged badge',
    difficulty: 'hard · auth',
    intro: 'We lifted an intern’s session token. They locked a vault inside it, and left the key somewhere obvious.',
    file: { prompt: '$ echo $SESSION_TOKEN', text: JWT },
    hints: [
      'That is a JSON Web Token: header.payload.signature, each part Base64URL-encoded. Paste it into jwt.io to read it.',
      'Read the two odd field names together: “vig” + “nere”. The vault (vig) is that cipher, and nere holds its key.',
      'Decrypt vig with the key in nere, STAIRS (e.g. dcode.fr → Vigenère). Letters only: keep { } and _ where they are.',
    ],
  },
]

function Reactor() {
  return (
    <div className="relative h-36 w-36 sm:h-44 sm:w-44" aria-hidden>
      {/* outer tick ring */}
      <svg viewBox="0 0 200 200" className="absolute inset-0 animate-[spin_2.4s_linear_infinite]">
        <circle cx="100" cy="100" r="94" fill="none" stroke="#ff4655" strokeWidth="2" strokeDasharray="2 7" opacity="0.8" />
        <path d="M100 6 A94 94 0 0 1 188 70" fill="none" stroke="#ff4655" strokeWidth="4" strokeLinecap="round" />
      </svg>
      {/* middle arcs, counter-rotating */}
      <svg viewBox="0 0 200 200" className="absolute inset-0 animate-[spin_1.3s_linear_infinite_reverse]">
        <circle cx="100" cy="100" r="76" fill="none" stroke="#7fa7ff" strokeWidth="3" strokeDasharray="60 40 18 40" strokeLinecap="round" />
      </svg>
      {/* inner scanner */}
      <svg viewBox="0 0 200 200" className="absolute inset-0 animate-[spin_0.9s_linear_infinite]">
        <circle cx="100" cy="100" r="58" fill="none" stroke="#e3e9f6" strokeWidth="1.5" strokeDasharray="4 10" opacity="0.6" />
        <path d="M100 42 A58 58 0 0 1 150 71" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {/* core + lock that springs open */}
      <div className="absolute inset-[30%] grid place-items-center rounded-full bg-[radial-gradient(circle,rgba(255,70,85,0.45)_0%,rgba(6,10,23,0.9)_70%)] shadow-[0_0_60px_10px_rgba(255,70,85,0.35)]">
        <svg viewBox="0 0 24 24" className="h-10 w-10 overflow-visible text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]">
          <motion.path
            d="M8 11V8a4 4 0 0 1 8 0v3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ y: 0, rotate: 0 }}
            animate={{ y: -3, rotate: -18 }}
            style={{ originX: '16px', originY: '11px' }}
            transition={{ delay: 0.7, type: 'spring', stiffness: 260, damping: 12 }}
          />
          <rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" />
          <circle cx="12" cy="15.5" r="1.4" fill="#ff4655" />
        </svg>
      </div>
    </div>
  )
}

function Terminal({ prompt, text }: { prompt: string; text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      /* clipboard blocked — the text is selectable anyway */
    }
  }
  return (
    <div className="mt-4 rounded-xl border border-white/10 bg-black/50 p-3">
      <p className="text-[11px] text-[#7fa7ff]">{prompt}</p>
      <div className="mt-1 flex items-start justify-between gap-3">
        <code className="max-h-28 select-all overflow-y-auto break-all text-[13px] leading-5 text-white">{text}</code>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-lg p-2 text-white/60 ring-1 ring-white/15 transition hover:bg-white/10 hover:text-white"
          aria-label="Copy challenge text"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}

function DebugRequest() {
  const [out, setOut] = useState('')
  const [origin, setOrigin] = useState('')
  useEffect(() => setOrigin(window.location.origin), [])
  const send = async () => {
    setOut('…')
    try {
      const res = await fetch('/api/ctf/debug', { cache: 'no-store' })
      const body = JSON.stringify(await res.json(), null, 2)
      setOut(`HTTP ${res.status} ${res.statusText || 'OK'}\n\n${body}`)
    } catch {
      setOut('request failed')
    }
  }
  return (
    <div className="mt-4 rounded-xl border border-white/10 bg-black/50 p-3">
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 break-all text-[11px] text-[#7fa7ff]">$ curl {origin}/api/ctf/debug</p>
        <button type="button" onClick={send} className="shrink-0 rounded-lg px-3 py-1.5 text-xs text-white ring-1 ring-white/20 transition hover:bg-white/10">
          Send request
        </button>
      </div>
      {out && <pre className="mt-2 whitespace-pre-wrap text-[13px] leading-5 text-white/85">{out}</pre>}
    </div>
  )
}

function Challenge({ onSolved }: { onSolved: (level: number, done: boolean) => void }) {
  const [progress, setProgress] = useState<{ level: number; token: string }>({ level: 0, token: '' })
  const [answer, setAnswer] = useState('')
  const [hints, setHints] = useState(0)
  const [status, setStatus] = useState<'idle' | 'checking' | 'denied' | 'granted'>('idle')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(0)

  useEffect(() => setProgress(readProgress()), [])

  const allDone = progress.level >= LEVELS.length
  const index = Math.min(progress.level, LEVELS.length - 1) // level being played (0-based)
  const level = LEVELS[index]

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!answer.trim() || status === 'checking' || status === 'granted') return
    setStatus('checking')
    try {
      const res = await fetch('/api/ctf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level: index + 1, answer, token: progress.token }),
      })
      const data = (await res.json()) as { ok: boolean; token?: string; done?: boolean; error?: string }
      if (data.ok && data.token) {
        const token = data.token
        setStatus('granted')
        saveProgress(index + 1, token)
        onSolved(index + 1, !!data.done)
        if (!data.done) {
          window.setTimeout(() => {
            setProgress({ level: index + 1, token })
            setAnswer('')
            setHints(0)
            setStatus('idle')
          }, 1200)
        }
      } else {
        setStatus('denied')
        setError(data.error || 'ACCESS DENIED — wrong flag.')
        setShake((n) => n + 1)
        play('error')
      }
    } catch {
      setStatus('denied')
      setError('Connection lost — try again.')
    }
  }

  let message = ''
  if (status === 'denied') message = error
  else if (status === 'granted')
    message =
      index + 1 < LEVELS.length ? `FLAG ${index + 1}/${LEVELS.length} CAPTURED — loading level ${index + 2}…` : 'ALL FLAGS CAPTURED — opening the journal…'

  return (
    <motion.div
      key={shake}
      animate={shake ? { x: [0, -10, 9, -6, 4, 0] } : undefined}
      transition={{ duration: 0.4 }}
      className="w-full max-w-xl rounded-2xl border border-[#ff4655]/30 bg-[#060a17]/85 p-5 text-left font-mono shadow-[0_0_50px_-10px_rgba(255,70,85,0.45)] sm:p-6"
    >
      {/* progress */}
      <div className="flex items-start gap-2">
        {LEVELS.map((l, i) => (
          <div key={l.name} className="flex-1">
            <div
              className={`h-1.5 rounded-full transition-colors duration-500 ${
                i < progress.level ? 'bg-emerald-400' : i === index ? 'bg-[#ff4655]' : 'bg-white/15'
              }`}
            />
            <p className={`mt-1.5 text-[10px] uppercase tracking-[0.2em] ${i === index && !allDone ? 'text-white/80' : 'text-white/35'}`}>
              {i < progress.level ? '✓ ' : ''}
              {l.difficulty.split(' ')[0]}
            </p>
          </div>
        ))}
      </div>

      {allDone ? (
        <div className="py-6 text-center">
          <p className="text-lg text-white">All three flags captured. 🏁</p>
          <a href="/journal" className="mt-4 inline-block rounded-xl bg-[#ff4655] px-5 py-3 text-sm font-semibold text-white hover:brightness-110">
            Open the journal →
          </a>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div key={index} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35 }}>
            <div className="mt-4 flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.3em] text-[#ff8a94]">
              <span>
                level {index + 1} {'//'} {level.name}
              </span>
              <span className="shrink-0 text-white/40">{level.difficulty}</span>
            </div>
            <p className="mt-3 text-sm leading-6 text-white/70">{level.intro}</p>

            {level.file && <Terminal prompt={level.file.prompt} text={level.file.text} />}
            {level.request && <DebugRequest />}

            <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <label htmlFor="ctf-flag" className="sr-only">
                Flag
              </label>
              <input
                id="ctf-flag"
                value={answer}
                onChange={(e) => {
                  setAnswer(e.target.value)
                  if (status === 'denied') setStatus('idle')
                }}
                placeholder="flag{...}"
                autoComplete="off"
                spellCheck={false}
                autoFocus
                className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#ff4655]/70"
              />
              <button
                type="submit"
                disabled={status === 'checking' || status === 'granted'}
                className="rounded-xl bg-[#ff4655] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(255,70,85,0.5)] transition hover:brightness-110 disabled:opacity-60"
              >
                {status === 'checking' ? 'Checking…' : status === 'granted' ? 'Unlocked ✓' : 'Submit flag'}
              </button>
            </form>
            <p role="status" aria-live="polite" className={`mt-2 min-h-5 text-xs ${status === 'granted' ? 'text-emerald-400' : 'text-[#ff6b77]'}`}>
              {message}
            </p>

            <div className="mt-2 space-y-1.5">
              {level.hints.slice(0, hints).map((h, i) => (
                <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-xs leading-5 text-[#bcd3ff]">
                  <span className="text-white/40">hint {i + 1} › </span>
                  {h}
                </motion.p>
              ))}
              {hints < level.hints.length && (
                <button
                  type="button"
                  onClick={() => setHints((n) => n + 1)}
                  className="inline-flex items-center gap-1.5 text-xs text-white/50 underline-offset-4 hover:text-white hover:underline"
                >
                  <Lightbulb className="h-3.5 w-3.5" /> {hints ? 'Another hint' : 'Need a hint?'}
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </motion.div>
  )
}

export default function KonamiCode() {
  const [active, setActive] = useState(false)
  const router = useRouter()
  const reducedRef = useRef(false)

  const close = useCallback(() => setActive(false), [])

  const activate = useCallback(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    reducedRef.current = reduced
    setActive(true)
    play('success')
    if (reduced) return
    scrollState.boost = 1
    document.documentElement.classList.add('avatar-shake')
    window.setTimeout(() => document.documentElement.classList.remove('avatar-shake'), 700)
  }, [])

  const solved = useCallback(
    (_level: number, done: boolean) => {
      play('success')
      if (!reducedRef.current) {
        const colors = ['#ff4655', '#7fa7ff', '#ffffff']
        confetti({
          particleCount: done ? 180 : 60,
          spread: done ? 120 : 70,
          startVelocity: done ? 50 : 35,
          origin: { y: 0.65 },
          colors,
          zIndex: 120,
        })
        if (done) scrollState.boost = 1
      }
      if (done) {
        window.setTimeout(() => {
          setActive(false)
          router.push('/journal')
        }, 1300)
      }
    },
    [router]
  )

  // triggers: Konami code, typed words, custom event (logo / footer / journal lock screen)
  useEffect(() => {
    let keys: string[] = []
    let typed = ''
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(false)
      const target = event.target as HTMLElement | null
      const typing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      if (typing || event.metaKey || event.ctrlKey || event.altKey) return
      const key = event.key.toLowerCase()
      keys = [...keys, key].slice(-KONAMI.length)
      typed = (typed + (key.length === 1 ? key : ' ')).slice(-8)
      if (KONAMI.every((k, i) => k === keys[i]) || WORDS.some((w) => typed.endsWith(w))) {
        event.preventDefault() // don't let the last key land in the (autofocused) flag input
        keys = []
        typed = ''
        activate()
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener(SECRET_EVENT, activate)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(SECRET_EVENT, activate)
    }
  }, [activate])

  // freeze page scroll while open (SmoothScroll listens for data-lock)
  useEffect(() => {
    if (!active) return
    document.documentElement.dataset.lock = '1'
    return () => {
      delete document.documentElement.dataset.lock
    }
  }, [active])

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="breach"
          role="dialog"
          aria-modal="true"
          aria-label="Secret challenge"
          className="fixed inset-0 z-[110] overflow-y-auto overscroll-contain backdrop-blur-md"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
        >
          {/* red breach flash → deep navy, with scanlines */}
          <motion.div
            aria-hidden
            className="fixed inset-0"
            initial={{ background: 'radial-gradient(circle at 50% 40%, rgba(255,255,255,0.95) 0%, rgba(255,70,85,0.85) 35%, rgba(6,10,23,0.7) 100%)' }}
            animate={{ background: 'radial-gradient(circle at 50% 35%, rgba(255,70,85,0.18) 0%, rgba(10,18,48,0.9) 40%, rgba(6,10,23,0.97) 80%)' }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
          <div
            aria-hidden
            className="pointer-events-none fixed inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.035)_0px,rgba(255,255,255,0.035)_1px,transparent_1px,transparent_3px)]"
          />

          <button
            onClick={close}
            className="fixed right-4 top-4 z-10 rounded-full p-2.5 text-white/70 ring-1 ring-white/20 transition hover:bg-white/10 hover:text-white"
            aria-label="Close (Esc)"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="relative flex min-h-full flex-col items-center justify-center gap-5 px-4 py-14 text-center">
            <motion.div
              initial={{ scale: 0.3, opacity: 0, rotate: -90 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 140, damping: 14, delay: 0.1 }}
            >
              <Reactor />
            </motion.div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.5em] text-[#ff8a94]">system breach detected</p>
              <Scramble
                as="h2"
                text="ACCESS GRANTED"
                delay={350}
                className="mt-2 block font-display text-4xl font-semibold tracking-tight text-white drop-shadow-[0_0_24px_rgba(255,70,85,0.7)] sm:text-6xl"
              />
              <p className="mx-auto mt-3 max-w-md text-sm text-white/60">You found the back door. Three locks stand between you and my journal.</p>
            </div>

            <motion.div
              className="flex w-full justify-center"
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <Challenge onSolved={solved} />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
