'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { BookOpen, LogOut, Pencil, Trash2, Users } from 'lucide-react'

interface Entry {
  id: string
  title: string
  body: string
  mood: string
  createdAt: string
  updatedAt: string
  comments?: { id: string; name: string; body: string; createdAt: string; author?: boolean }[]
}

const MOODS = ['😊', '😌', '🔥', '💪', '🤔', '😴', '😤', '🎉', '💭', '❤️']
const DRAFT_KEY = 'journal-draft'
const empty = { id: '', title: '', body: '', mood: '', date: '' }

// <input type="datetime-local"> wants local time without a zone
const toLocalInput = (iso: string) => {
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
const fmt = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })

const field =
  'w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#7fa7ff]/70'

export default function AdminJournal() {
  const [state, setState] = useState<'checking' | 'login' | 'ready'>('checking')
  const [password, setPassword] = useState('')
  const [entries, setEntries] = useState<Entry[]>([])
  const [draft, setDraft] = useState(empty)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const editorRef = useRef<HTMLTextAreaElement>(null)

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/journal', { credentials: 'include', cache: 'no-store' })
    if (res.status === 401) return setState('login')
    const data = (await res.json()) as { ok: boolean; entries?: Entry[]; error?: string }
    if (data.ok) setEntries(data.entries || [])
    else setError(data.error || 'Could not load the journal.')
    setState('ready')
  }, [])

  useEffect(() => {
    load().catch(() => setState('login'))
    // restore an unsaved draft (per-browser convenience only — saved entries live on the server)
    try {
      const saved = localStorage.getItem(DRAFT_KEY)
      if (saved) setDraft({ ...empty, ...JSON.parse(saved), id: '' })
    } catch {}
  }, [load])

  useEffect(() => {
    if (draft.id) return
    try {
      if (draft.body || draft.title) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
      else localStorage.removeItem(DRAFT_KEY)
    } catch {}
  }, [draft])

  const flash = (msg: string) => {
    setNotice(msg)
    window.setTimeout(() => setNotice(''), 2500)
  }

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
        credentials: 'include',
      })
      const data = (await res.json()) as { success: boolean; error?: string }
      if (!data.success) throw new Error(data.error || 'Login failed')
      setPassword('')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' })
    setEntries([])
    setState('login')
  }

  const save = async () => {
    if (!draft.body.trim() || busy) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/admin/journal', {
        method: draft.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...draft, date: draft.date ? new Date(draft.date).toISOString() : '' }),
      })
      if (res.status === 401) return setState('login')
      const data = (await res.json()) as { ok: boolean; error?: string }
      if (!data.ok) throw new Error(data.error || 'Could not save.')
      const wasEdit = !!draft.id
      setDraft(empty)
      try {
        localStorage.removeItem(DRAFT_KEY)
      } catch {}
      await load()
      flash(wasEdit ? 'Entry updated ✓' : 'Saved to your journal ✓')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (entry: Entry) => {
    if (!window.confirm(`Delete “${entry.title || 'Untitled'}”? This can’t be undone.`)) return
    const res = await fetch(`/api/admin/journal?id=${encodeURIComponent(entry.id)}`, { method: 'DELETE', credentials: 'include' })
    const data = (await res.json()) as { ok: boolean; error?: string }
    if (!data.ok) return setError(data.error || 'Could not delete.')
    if (draft.id === entry.id) setDraft(empty)
    await load()
    flash('Entry deleted')
  }

  const removeComment = async (id: string, name: string) => {
    if (!window.confirm(`Delete this comment from ${name}?`)) return
    const res = await fetch(`/api/journal/comments?id=${encodeURIComponent(id)}`, { method: 'DELETE', credentials: 'include' })
    const data = (await res.json()) as { ok: boolean; error?: string }
    if (!data.ok) return setError(data.error || 'Could not delete the comment.')
    await load()
    flash('Comment deleted')
  }

  const edit = (entry: Entry) => {
    setDraft({ id: entry.id, title: entry.title, body: entry.body, mood: entry.mood, date: toLocalInput(entry.createdAt) })
    window.scrollTo({ top: 0, behavior: 'smooth' })
    window.setTimeout(() => editorRef.current?.focus(), 300)
  }

  if (state === 'checking') return <div className="min-h-[60vh]" />

  if (state === 'login') {
    return (
      <form onSubmit={login} className="glass-card mx-auto mt-10 max-w-sm space-y-4 p-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#7fa7ff]">admin</p>
          <p className="mt-2 font-display text-2xl font-semibold text-white">Your journal</p>
        </div>
        <label className="block">
          <span className="sr-only">Password</span>
          <input
            type="password"
            autoFocus
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={field}
          />
        </label>
        {error && <p className="text-sm text-[#ff6b77]">{error}</p>}
        <button
          type="submit"
          disabled={busy || !password}
          className="w-full rounded-xl bg-[#7fa7ff] px-5 py-3 text-sm font-semibold text-[#060a17] transition hover:brightness-110 disabled:opacity-50"
        >
          {busy ? 'Checking…' : 'Log in'}
        </button>
      </form>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#7fa7ff]">admin · journal</p>
          <p className="mt-1 font-display text-3xl font-semibold text-white">What’s going on?</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link href="/journal" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-white/70 ring-1 ring-white/15 hover:bg-white/10 hover:text-white">
            <BookOpen className="h-4 w-4" /> View journal
          </Link>
          <Link href="/admin/guestbook" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-white/70 ring-1 ring-white/15 hover:bg-white/10 hover:text-white">
            <Users className="h-4 w-4" /> Guestbook
          </Link>
          <button onClick={logout} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-white/70 ring-1 ring-white/15 hover:bg-white/10 hover:text-white">
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      </div>

      {/* editor */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
        className="glass-card mt-6 space-y-3 p-5 sm:p-6"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-white">{draft.id ? 'Editing entry' : 'New entry'}</p>
          {draft.id && (
            <button type="button" onClick={() => setDraft(empty)} className="text-xs text-white/50 hover:text-white">
              Cancel edit
            </button>
          )}
        </div>
        <input
          placeholder="Title (optional)"
          maxLength={140}
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          className={field}
        />
        <textarea
          ref={editorRef}
          placeholder="Write about your day, what you’re building, what’s on your mind…"
          rows={9}
          maxLength={20000}
          value={draft.body}
          onChange={(e) => setDraft({ ...draft, body: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) save()
          }}
          className={`${field} resize-y leading-7`}
        />
        <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Mood">
          {MOODS.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={draft.mood === m}
              onClick={() => setDraft({ ...draft, mood: draft.mood === m ? '' : m })}
              className={`grid h-9 w-9 place-items-center rounded-full text-lg transition ${
                draft.mood === m ? 'bg-white/20 ring-2 ring-[#7fa7ff]' : 'hover:bg-white/10'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs text-white/50">
            Date
            <input
              type="datetime-local"
              value={draft.date}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
              className="rounded-lg border border-white/15 bg-black/30 px-2 py-1.5 text-xs text-white [color-scheme:dark]"
            />
            {!draft.date && <span>(now)</span>}
          </label>
          <div className="flex items-center gap-3">
            <span role="status" aria-live="polite" className="text-xs text-emerald-400">
              {notice}
            </span>
            <button
              type="submit"
              disabled={busy || !draft.body.trim()}
              className="rounded-xl bg-[#7fa7ff] px-5 py-2.5 text-sm font-semibold text-[#060a17] transition hover:brightness-110 disabled:opacity-50"
            >
              {busy ? 'Saving…' : draft.id ? 'Update entry' : 'Save entry'}
            </button>
          </div>
        </div>
        {error && <p className="text-sm text-[#ff6b77]">{error}</p>}
        <p className="text-[11px] text-white/35">Ctrl/⌘ + Enter to save · entries are stored on the server, so they’re on every device.</p>
      </form>

      {/* entries */}
      <div className="mt-8 space-y-3">
        <p className="text-xs uppercase tracking-[0.25em] text-white/40">{entries.length} {entries.length === 1 ? 'entry' : 'entries'}</p>
        {entries.map((entry) => (
          <article key={entry.id} className="glass-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-white/45">{fmt(entry.createdAt)}</p>
                <p className="mt-1 truncate font-medium text-white">
                  {entry.mood && <span className="mr-2">{entry.mood}</span>}
                  {entry.title || 'Untitled'}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button onClick={() => edit(entry)} className="rounded-lg p-2 text-white/50 hover:bg-white/10 hover:text-white" aria-label="Edit entry">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => remove(entry)} className="rounded-lg p-2 text-white/50 hover:bg-[#ff4655]/20 hover:text-[#ff6b77]" aria-label="Delete entry">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-6 text-white/65">{entry.body}</p>
            {!!entry.comments?.length && (
              <details className="mt-3 border-t border-white/10 pt-3">
                <summary className="cursor-pointer text-xs text-white/50 hover:text-white">
                  {entry.comments.length} {entry.comments.length === 1 ? 'comment' : 'comments'}
                </summary>
                <ul className="mt-2 space-y-2">
                  {entry.comments.map((c) => (
                    <li key={c.id} className="flex items-start justify-between gap-3 rounded-lg bg-white/[0.04] px-3 py-2 text-sm">
                      <div className="min-w-0">
                        <p className="text-xs text-white/45">
                          {c.author ? 'You' : c.name} · {fmt(c.createdAt)}
                        </p>
                        <p className="mt-0.5 whitespace-pre-line text-white/75">{c.body}</p>
                      </div>
                      <button
                        onClick={() => removeComment(c.id, c.name)}
                        className="shrink-0 rounded-lg p-1.5 text-white/40 hover:bg-[#ff4655]/20 hover:text-[#ff6b77]"
                        aria-label="Delete comment"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
                <Link href="/journal" className="mt-2 inline-block text-xs text-white/50 underline-offset-4 hover:text-white hover:underline">
                  Reply on the journal page →
                </Link>
              </details>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
