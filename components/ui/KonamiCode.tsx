'use client'

/**
 * Secret: SYSTEM BREACH → a 3-level CTF → Atharv's journal.
 *
 * Ways in (any one):  ↑ ↑ ↓ ↓ ← → ← → B A  ·  type "hack" or "ctf" anywhere  ·  click the nav logo 3×
 *                     ·  the ⚑ ctf? button in the footer
 *
 *  • an ink sheet wipes down over the page and "Access granted." rises in, in the site's own type
 *  • three levels — easy (encodings), medium (web recon on /api/ctf/debug), hard (light crypto) — drawn
 *    each Monday from a 100-challenge bank (lib/ctfBank). The client only ever sees the puzzle text.
 *  Flags are checked on the server (/api/ctf) and each level needs the previous level's signed token.
 *  Progress is kept in localStorage; finishing level 3 unlocks /journal.
 * Esc / ✕ closes. Reduced motion: no flash, shake, spin or confetti.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { play } from '@/lib/sound'
import { scrollState } from '@/lib/scroll'
import { EASE_OUT } from '@/components/ui/Motion'

const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']
const WORDS = ['hack', 'ctf']
export const SECRET_EVENT = 'secret-breach'
export const CTF_PROGRESS_KEY = 'ctf-progress'

/** Returns a click handler that opens the CTF on the third click within 1.2 s (the name, the red dots). */
export function useTripleTap() {
  const taps = useRef<number[]>([])
  return useCallback((e: { preventDefault: () => void }) => {
    const now = Date.now()
    taps.current = [...taps.current.filter((t) => now - t < 1200), now]
    if (taps.current.length >= 3) {
      e.preventDefault()
      taps.current = []
      window.dispatchEvent(new Event(SECRET_EVENT))
    }
  }, [])
}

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

type Spec = {
  id: string
  week: number
  endsAt: number
  level: number
  name: string
  difficulty: string
  intro: string
  file?: { prompt: string; text: string }
  request?: { path: string }
  hints: string[]
}

const LEVEL_LABELS = ['Easy', 'Medium', 'Hard']
const LEVEL_TOPICS = ['Encodings', 'Web recon', 'Crypto']

function untilReset(endsAt: number) {
  const ms = Math.max(0, endsAt - Date.now())
  const d = Math.floor(ms / 86_400_000)
  const h = Math.floor((ms % 86_400_000) / 3_600_000)
  return d > 0 ? `${d}d ${h}h` : `${h}h ${Math.floor((ms % 3_600_000) / 60_000)}m`
}

/** A bordered "plate" for the puzzle text: caption on the rule, the text set in mono below. */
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
    <div className="border border-rule bg-ink-raised/70">
      <div className="flex items-center justify-between gap-4 border-b border-rule px-4 py-2.5">
        <p className="meta truncate text-[10px]">{prompt}</p>
        <button type="button" onClick={copy} className="meta shrink-0 text-[10px] text-paper hover:text-accent" aria-label="Copy challenge text">
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
      <code className="block max-h-52 select-all overflow-y-auto whitespace-pre-wrap px-4 py-4 font-mono text-[13px] leading-6 text-paper [overflow-wrap:anywhere]">
        {text}
      </code>
    </div>
  )
}

function DebugRequest({ path: initial }: { path: string }) {
  const [out, setOut] = useState('')
  const [origin, setOrigin] = useState('')
  const [method, setMethod] = useState('GET')
  const [path, setPath] = useState(initial)
  const [header, setHeader] = useState('')
  useEffect(() => setOrigin(window.location.origin), [])
  const send = async () => {
    setOut('…')
    const target = path.startsWith('/api/ctf/debug') ? path : initial
    const headers: Record<string, string> = {}
    const m = header.match(/^\s*([A-Za-z0-9-]+)\s*:\s*(.+)$/)
    if (m) headers[m[1]] = m[2].trim()
    try {
      const res = await fetch(target, { method, headers, cache: 'no-store', credentials: 'same-origin' })
      const body = method === 'GET' ? await res.text() : ''
      // only the status line and body are shown here, like a quick curl — headers and cookies are for DevTools
      setOut(`HTTP ${res.status} ${res.statusText || ''}\n\n${body || '(no body)'}`)
    } catch {
      setOut('request failed')
    }
  }
  const curl = `curl${method !== 'GET' ? ` -X ${method}` : ''}${header ? ` -H "${header}"` : ''} ${origin}${path}`
  const field = 'min-w-0 border-b border-rule-strong bg-transparent py-2 font-mono text-xs text-paper outline-none transition-colors placeholder:text-paper-faint focus:border-paper'
  return (
    <div className="border border-rule bg-ink-raised/70">
      <p className="meta border-b border-rule px-4 py-2.5 text-[10px] [overflow-wrap:anywhere]">$ {curl}</p>
      <div className="flex flex-wrap items-end gap-x-4 gap-y-2 px-4 pt-3">
        <select value={method} onChange={(e) => setMethod(e.target.value)} aria-label="HTTP method" className={`${field} pr-1`}>
          {['GET', 'HEAD', 'OPTIONS'].map((v) => (
            <option key={v} className="bg-ink">
              {v}
            </option>
          ))}
        </select>
        <input value={path} onChange={(e) => setPath(e.target.value)} aria-label="Request path" spellCheck={false} className={`${field} flex-1`} />
        <input
          value={header}
          onChange={(e) => setHeader(e.target.value)}
          aria-label="Optional request header"
          placeholder="Header: value (optional)"
          spellCheck={false}
          className={`${field} basis-full sm:basis-auto sm:flex-1`}
        />
        <button type="button" onClick={send} className="meta shrink-0 py-2 text-[10px] text-paper hover:text-accent">
          Send →
        </button>
      </div>
      <pre className="max-h-52 min-h-[3.5rem] overflow-auto whitespace-pre-wrap px-4 py-4 font-mono text-[12px] leading-5 text-paper/85 [overflow-wrap:anywhere]">
        {out || <span className="text-paper-faint">Response appears here.</span>}
      </pre>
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
  const [spec, setSpec] = useState<Spec | null>(null)
  const [loadError, setLoadError] = useState('')
  const [finished, setFinished] = useState(false)
  // focus the flag box as it appears, on desktop only — on phones it would pop the keyboard and scroll past the title
  const flagInput = useCallback((el: HTMLInputElement | null) => {
    if (el && window.matchMedia('(pointer: fine)').matches) el.focus({ preventScroll: true })
  }, [])

  useEffect(() => setProgress(readProgress()), [])

  const TOTAL = LEVEL_LABELS.length
  const allDone = progress.level >= TOTAL
  const index = Math.min(progress.level, TOTAL - 1) // level being played (0-based)

  // this week's puzzle for the current level, from the server
  useEffect(() => {
    if (allDone) return
    let live = true
    setSpec(null)
    setLoadError('')
    fetch(`/api/ctf?level=${index + 1}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { ok: boolean; challenge?: Spec }) => {
        if (!live) return
        if (d.ok && d.challenge) setSpec(d.challenge)
        else setLoadError('Could not load the challenge.')
      })
      .catch(() => live && setLoadError('Could not load the challenge — check your connection.'))
    return () => {
      live = false
    }
  }, [index, allDone])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!answer.trim() || status === 'checking' || status === 'granted') return
    setStatus('checking')
    try {
      const res = await fetch('/api/ctf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level: index + 1, answer, token: progress.token, week: spec?.week }),
      })
      const data = (await res.json()) as { ok: boolean; level?: number; token?: string; done?: boolean; error?: string }
      if (data.ok && data.token) {
        const token = data.token
        // the server says which level this unlocked (normally this one; more if it was a skeleton key)
        const reached = Math.max(index + 1, Number(data.level) || 0)
        setStatus('granted')
        setFinished(!!data.done)
        saveProgress(reached, token)
        onSolved(reached, !!data.done)
        if (!data.done) {
          window.setTimeout(() => {
            setProgress({ level: reached, token })
            setAnswer('')
            setHints(0)
            setStatus('idle')
          }, 1200)
        }
      } else {
        setStatus('denied')
        setError(data.error || 'Access denied — wrong flag.')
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
    message = finished ? 'All locks open — opening the journal…' : index + 1 < TOTAL ? `Flag ${index + 1} of ${TOTAL} captured — loading level ${index + 2}…` : 'All flags captured — opening the journal…'

  return (
    <div className="w-full">
      {/* the three locks, as a ledger */}
      <ol className="grid grid-cols-3 border-t border-rule">
        {LEVEL_LABELS.map((label, i) => {
          const solved = i < progress.level
          const current = i === index && !allDone
          return (
            <li key={label} className="relative border-r border-rule py-4 pr-3 last:border-r-0 [&:not(:first-child)]:pl-3 sm:py-5 sm:pr-5 sm:[&:not(:first-child)]:pl-5">
              <span
                aria-hidden
                className={`absolute -top-px left-0 h-px transition-all duration-700 ${solved ? 'w-full bg-accent' : current ? 'w-full bg-paper' : 'w-0'}`}
              />
              <div className="flex items-baseline justify-between gap-2">
                <span className={`font-serif text-2xl leading-none sm:text-4xl ${solved || current ? 'text-paper' : 'text-paper-faint'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className={`meta text-[10px] ${solved ? '!text-accent' : current ? '!text-paper' : ''}`}>
                  {solved ? 'Solved' : current ? 'Open' : 'Locked'}
                </span>
              </div>
              <p className="meta mt-2 text-[10px]">
                {label}
                <span className="hidden sm:inline"> · {LEVEL_TOPICS[i]}</span>
              </p>
            </li>
          )
        })}
      </ol>

      {allDone ? (
        <div className="border-t border-rule py-12 sm:py-16">
          <p className="display text-[clamp(2.4rem,6vw,4.5rem)] text-paper">
            All three locks <span className="italic">open.</span>
          </p>
          <p className="mt-3 text-paper-dim">A fresh set of challenges drops every Monday.</p>
          <a href="/journal" className="mt-8 inline-flex items-center gap-3 rounded-full bg-paper px-7 py-3.5 text-sm text-ink transition-colors hover:bg-accent hover:text-paper">
            Open the journal →
          </a>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={spec ? `${index}-${spec.id}` : `loading-${index}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="border-t border-rule pt-8 sm:pt-10"
          >
            {!spec ? (
              <p className="meta py-10">{loadError || 'Loading this week’s challenge…'}</p>
            ) : (
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-5">
                  <p className="meta">
                    Level {index + 1} <span className="text-paper-faint">— {spec.difficulty}</span>
                  </p>
                  <h3 className="display mt-3 text-[clamp(2.2rem,4.4vw,3.6rem)] text-paper">{spec.name}</h3>
                  <p className="mt-5 max-w-[46ch] leading-relaxed text-paper/80">{spec.intro}</p>

                  <div className="mt-8 space-y-3">
                    {spec.hints.slice(0, hints).map((h, i) => (
                      <motion.p
                        key={i}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="border-l border-accent pl-4 text-sm leading-relaxed text-paper/80"
                      >
                        <span className="meta mr-2 text-[10px]">Hint {i + 1}</span>
                        {h}
                      </motion.p>
                    ))}
                    {hints < spec.hints.length && (
                      <button type="button" onClick={() => setHints((n) => n + 1)} className="ulink text-sm text-paper-dim hover:text-paper">
                        {hints ? 'Another hint' : 'Need a hint?'}
                      </button>
                    )}
                  </div>
                  <p className="meta mt-10 text-[10px] text-paper-faint">
                    Challenge {spec.id} · new set in {untilReset(spec.endsAt)}
                  </p>
                </div>

                <div className="lg:col-span-7">
                  {spec.file && <Terminal prompt={spec.file.prompt} text={spec.file.text} />}
                  {spec.request && <DebugRequest path={spec.request.path} />}

                  <motion.form
                    key={shake}
                    animate={shake ? { x: [0, -10, 9, -6, 4, 0] } : undefined}
                    transition={{ duration: 0.4 }}
                    onSubmit={submit}
                    className="mt-8"
                  >
                    <label htmlFor="ctf-flag" className="meta block">
                      Flag
                    </label>
                    <div className="mt-1 flex items-end gap-4">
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
                        ref={flagInput}
                        className="line-field font-mono text-sm"
                      />
                      <button
                        type="submit"
                        disabled={status === 'checking' || status === 'granted'}
                        className="shrink-0 rounded-full border border-paper px-6 py-3 text-sm text-paper transition-colors hover:bg-paper hover:text-ink disabled:opacity-50"
                      >
                        {status === 'checking' ? 'Checking…' : status === 'granted' ? 'Unlocked ✓' : 'Submit →'}
                      </button>
                    </div>
                    <p role="status" aria-live="polite" className={`meta mt-3 min-h-5 text-[10px] ${status === 'granted' ? '!text-paper' : '!text-accent'}`}>
                      {message}
                    </p>
                  </motion.form>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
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
  }, [])

  const solved = useCallback(
    (_level: number, done: boolean) => {
      play('success')
      if (!reducedRef.current) {
        confetti({
          particleCount: done ? 160 : 50,
          spread: done ? 110 : 65,
          startVelocity: done ? 45 : 32,
          origin: { y: 0.7 },
          colors: ['#e23a3f', '#ece7dc', '#9c9a94'],
          shapes: ['square'],
          scalar: 0.8,
          zIndex: 120,
        })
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

  const rise = (d: number) => ({
    initial: { y: '105%' },
    animate: { y: '0%' },
    transition: { duration: 1.1, delay: d, ease: EASE_OUT },
  })

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="breach"
          role="dialog"
          aria-modal="true"
          aria-label="Secret challenge"
          className="fixed inset-0 z-[110] overflow-y-auto overscroll-contain bg-ink"
          data-lenis-prevent
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(100% 0 0 0)', transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        >
          {/* a faint red bloom where the "breach" came in */}
          <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 h-[60vh] bg-[radial-gradient(60%_80%_at_80%_0%,rgba(226,58,63,0.14),transparent_70%)]" />

          <div className="wrap relative flex min-h-full flex-col pb-16 pt-5 sm:pt-8">
            <div className="flex items-center justify-between">
              <p className="meta">
                <span className="mr-2 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-accent align-middle" />
                Restricted — the journal
              </p>
              <button onClick={close} className="meta ulink text-paper" aria-label="Close (Esc)">
                Close <span className="hidden text-paper-faint sm:inline">— Esc</span>
              </button>
            </div>

            <div className="mt-[9vh] grid grid-cols-1 items-end gap-6 pb-12 md:grid-cols-12 md:pb-16">
              <h2 className="display text-[clamp(3.6rem,11vw,10rem)] leading-[0.86] text-paper md:col-span-8">
                <span className="block overflow-hidden pb-[0.06em]">
                  <motion.span className="block" {...rise(0.45)}>
                    Access
                  </motion.span>
                </span>
                <span className="-mx-[0.15em] -mb-[0.12em] block overflow-hidden px-[0.15em] pb-[0.24em]">
                  <motion.span className="block italic" {...rise(0.55)}>
                    granted<span className="not-italic text-accent">.</span>
                  </motion.span>
                </span>
              </h2>
              <motion.p
                className="max-w-[34ch] text-lg leading-snug text-paper-dim md:col-span-4 md:pb-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.9, ease: EASE_OUT }}
              >
                You found the back door. Three locks stand between you and my journal — a new set every Monday.
              </motion.p>
            </div>

            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.9, ease: EASE_OUT }}>
              <Challenge onSolved={solved} />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
