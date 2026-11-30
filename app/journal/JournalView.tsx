'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Flag } from 'lucide-react'
import { CTF_PROGRESS_KEY, SECRET_EVENT, readProgress } from '@/components/ui/KonamiCode'

interface Entry {
  id: string
  title: string
  body: string
  mood: string
  createdAt: string
}

const fmtDay = (iso: string) => new Date(iso).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

export default function JournalView() {
  const [state, setState] = useState<'loading' | 'locked' | 'error' | 'ready'>('loading')
  const [entries, setEntries] = useState<Entry[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      const { token } = readProgress()
      try {
        const res = await fetch('/api/journal', {
          headers: token ? { 'x-ctf-token': token } : {},
          credentials: 'include',
          cache: 'no-store',
        })
        const data = (await res.json()) as { ok: boolean; entries?: Entry[]; error?: string }
        if (res.status === 401) return setState('locked')
        if (!data.ok) {
          setError(data.error || 'Something went wrong.')
          return setState('error')
        }
        setEntries(data.entries || [])
        setState('ready')
      } catch {
        setError('Could not reach the journal.')
        setState('error')
      }
    }
    load()
    // re-check when the CTF is finished in the overlay on this page
    const onStorage = (e: StorageEvent) => e.key === CTF_PROGRESS_KEY && load()
    window.addEventListener('storage', onStorage)
    window.addEventListener('ctf-progress', load)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('ctf-progress', load)
    }
  }, [])

  if (state === 'loading') return <div className="min-h-[60vh]" />

  if (state === 'locked') {
    return (
      <div className="glass-card mx-auto max-w-xl p-8 text-center font-mono">
        <Flag className="mx-auto h-8 w-8 text-[#ff4655]" aria-hidden />
        <p className="mt-4 text-lg text-white">This journal is locked.</p>
        <p className="mt-2 text-sm text-white/60">Clear all three CTF levels to read it.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => window.dispatchEvent(new Event(SECRET_EVENT))}
            className="rounded-xl bg-[#ff4655] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(255,70,85,0.5)] hover:brightness-110"
          >
            Open the challenge
          </button>
          <Link href="/" className="rounded-xl px-5 py-3 text-sm text-white/70 ring-1 ring-white/20 hover:bg-white/10">
            Back home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
        <p className="font-mono text-[11px] uppercase tracking-[0.45em] text-[#ff8a94]">all flags captured · access level: friend</p>
        <p className="mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">Atharv’s journal</p>
        <p className="mt-3 max-w-lg text-white/60">You cracked all three locks, so you get the unfiltered version: what I’m up to, what I’m learning, what’s on my mind.</p>
      </motion.div>

      {state === 'error' && <p className="mt-8 text-sm text-[#ff6b77]">{error}</p>}

      {state === 'ready' && entries.length === 0 && (
        <div className="glass-card mt-10 p-8 text-center text-white/60">Nothing here yet. Check back soon. ✍️</div>
      )}

      <ol className="relative mt-10 space-y-6 border-l border-white/10 pl-6">
        {entries.map((entry, i) => (
          <motion.li
            key={entry.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + Math.min(i, 8) * 0.06, duration: 0.5 }}
            className="relative"
          >
            <span aria-hidden className="absolute -left-[31px] top-2 h-2.5 w-2.5 rounded-full bg-[#ff4655] shadow-[0_0_12px_rgba(255,70,85,0.8)]" />
            <article className="glass-card p-5 sm:p-6">
              <p className="text-xs text-white/45">
                <time dateTime={entry.createdAt}>{fmtDay(entry.createdAt)}</time>
              </p>
              {(entry.title || entry.mood) && (
                <h2 className="mt-1 font-display text-xl font-semibold text-white">
                  {entry.mood && <span className="mr-2">{entry.mood}</span>}
                  {entry.title}
                </h2>
              )}
              <p className="mt-3 whitespace-pre-line leading-7 text-white/80">{entry.body}</p>
            </article>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}
