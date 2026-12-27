'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { CTF_PROGRESS_KEY, SECRET_EVENT, readProgress } from '@/components/ui/KonamiCode'
import { EASE_OUT } from '@/components/ui/Motion'

interface Comment {
  id: string
  name: string
  body: string
  createdAt: string
  author: boolean
}
interface Entry {
  id: string
  title: string
  body: string
  mood: string
  createdAt: string
  comments: Comment[]
}

const NAME_KEY = 'journal-comment-name'
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
const fmtShort = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

function Comments({ entry, admin, onChange }: { entry: Entry; admin: boolean; onChange: (comments: Comment[]) => void }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [body, setBody] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      setName(localStorage.getItem(NAME_KEY) || '')
    } catch {}
  }, [])

  const post = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy || body.trim().length < 2) return
    setBusy(true)
    setError('')
    try {
      localStorage.setItem(NAME_KEY, name)
    } catch {}
    try {
      const { token } = readProgress()
      const res = await fetch('/api/journal/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { 'x-ctf-token': token } : {}) },
        credentials: 'include',
        body: JSON.stringify({ entryId: entry.id, name, body, website: honeypot }),
      })
      const data = (await res.json()) as { ok: boolean; comment?: Comment; error?: string }
      if (!data.ok || !data.comment) throw new Error(data.error || 'Could not post.')
      onChange([...entry.comments, { ...data.comment, author: !!data.comment.author }])
      setBody('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not post.')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (c: Comment) => {
    if (!window.confirm(`Delete this comment from ${c.name}?`)) return
    const res = await fetch(`/api/journal/comments?id=${encodeURIComponent(c.id)}`, { method: 'DELETE', credentials: 'include' })
    if ((await res.json()).ok) onChange(entry.comments.filter((x) => x.id !== c.id))
  }

  const n = entry.comments.length
  return (
    <div className="mt-8">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="meta ulink text-paper">
        {n === 0 ? 'Leave a comment' : `${n} ${n === 1 ? 'comment' : 'comments'}`} {open ? '−' : '+'}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            {n > 0 && (
              <ol className="mt-6 border-t border-rule">
                {entry.comments.map((c) => (
                  <li key={c.id} className="group border-b border-rule py-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="text-sm text-paper">
                        {c.name}
                        {c.author && <span className="meta ml-2 text-accent">author</span>}
                      </p>
                      <div className="flex items-baseline gap-3">
                        <time className="meta" dateTime={c.createdAt}>
                          {fmtShort(c.createdAt)}
                        </time>
                        {admin && (
                          <button type="button" onClick={() => remove(c)} className="meta text-paper-faint hover:text-accent">
                            delete
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-[0.95rem] leading-relaxed text-paper/80">{c.body}</p>
                  </li>
                ))}
              </ol>
            )}
            <form onSubmit={post} className="mt-6 grid gap-4">
              {!admin && (
                <label className="block">
                  <span className="meta">Name</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Anonymous" className="line-field" autoComplete="nickname" />
                </label>
              )}
              <label className="block">
                <span className="meta">{admin ? 'Reply as Atharv' : 'Comment'}</span>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  maxLength={1000}
                  rows={3}
                  required
                  placeholder="Say something kind…"
                  className="line-field resize-none"
                />
              </label>
              <input type="text" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
              <div className="flex items-center justify-between gap-4">
                <p role="status" aria-live="polite" className="text-sm text-accent">
                  {error}
                </p>
                <button
                  type="submit"
                  disabled={busy || body.trim().length < 2}
                  className="rounded-full border border-rule-strong px-6 py-2.5 text-sm text-paper transition-colors duration-500 hover:border-paper hover:bg-paper hover:text-ink disabled:opacity-40"
                >
                  {busy ? 'Posting…' : 'Post comment'}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function JournalView() {
  const [state, setState] = useState<'loading' | 'locked' | 'error' | 'ready'>('loading')
  const [entries, setEntries] = useState<Entry[]>([])
  const [admin, setAdmin] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { token } = readProgress()
    try {
      const res = await fetch('/api/journal', {
        headers: token ? { 'x-ctf-token': token } : {},
        credentials: 'include',
        cache: 'no-store',
      })
      if (res.status === 401) return setState('locked')
      const data = (await res.json()) as { ok: boolean; entries?: Entry[]; admin?: boolean; error?: string }
      if (!data.ok) {
        setError(data.error || 'Something went wrong.')
        return setState('error')
      }
      setEntries(data.entries || [])
      setAdmin(!!data.admin)
      setState('ready')
    } catch {
      setError('Could not reach the journal.')
      setState('error')
    }
  }, [])

  useEffect(() => {
    load()
    // re-check when the CTF is finished in the overlay on this page
    const onStorage = (e: StorageEvent) => e.key === CTF_PROGRESS_KEY && load()
    window.addEventListener('storage', onStorage)
    window.addEventListener('ctf-progress', load)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('ctf-progress', load)
    }
  }, [load])

  if (state === 'loading') return <div className="min-h-[60vh]" />

  if (state === 'locked') {
    return (
      <div className="flex min-h-[70vh] flex-col justify-end">
        <p className="meta">Restricted</p>
        <p className="display mt-6 text-[clamp(3.5rem,10vw,9rem)] text-paper">
          The journal is <span className="italic">locked</span>
          <span className="text-accent">.</span>
        </p>
        <p className="mt-6 max-w-[46ch] text-lg text-paper/80">Capture all three flags in this week’s challenge to read it — and to leave a comment.</p>
        <div className="mt-10 flex flex-wrap items-center gap-8">
          <button
            onClick={() => window.dispatchEvent(new Event(SECRET_EVENT))}
            className="rounded-full border border-paper bg-paper px-7 py-3.5 text-ink transition-colors duration-500 hover:bg-transparent hover:text-paper"
          >
            Open the challenge →
          </button>
          <Link href="/" className="ulink text-paper-dim hover:text-paper">
            Back home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-12 gap-x-6">
      <motion.header
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: EASE_OUT }}
        className="col-span-12 md:col-span-10"
      >
        <p className="meta">All flags captured · access: friend</p>
        <p className="display mt-6 text-[clamp(3.5rem,10vw,9rem)] text-paper">
          Atharv’s <span className="italic">journal</span>
        </p>
        <p className="mt-6 max-w-[52ch] text-lg text-paper/80">
          You cracked the locks, so you get the unfiltered version: what I’m up to, what I’m learning, what’s on my mind. Comments are open.
        </p>
      </motion.header>

      <div className="col-span-12 mt-20 md:col-span-8 md:col-start-3">
        {state === 'error' && <p className="text-accent">{error}</p>}
        {state === 'ready' && entries.length === 0 && <p className="border-t border-rule pt-8 text-paper-dim">Nothing here yet. Check back soon.</p>}

        <ol className="border-t border-rule-strong">
          {entries.map((entry, i) => (
            <motion.li
              key={entry.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + Math.min(i, 8) * 0.06, duration: 0.8, ease: EASE_OUT }}
              className="border-b border-rule py-14"
            >
              <article>
                <div className="flex items-baseline justify-between gap-4">
                  <time className="meta" dateTime={entry.createdAt}>
                    {fmtDay(entry.createdAt)}
                  </time>
                  {entry.mood && <span aria-label="mood">{entry.mood}</span>}
                </div>
                {entry.title && <h2 className="mt-4 font-serif text-[clamp(2rem,3.4vw,3rem)] leading-[1.05] text-paper">{entry.title}</h2>}
                <p className="mt-6 whitespace-pre-line text-[1.05rem] leading-[1.8] text-paper/85">{entry.body}</p>
                <Comments entry={entry} admin={admin} onChange={(comments) => setEntries((all) => all.map((e) => (e.id === entry.id ? { ...e, comments } : e)))} />
              </article>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  )
}
