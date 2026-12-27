'use client'

import { useState } from 'react'
import Section from '@/components/ui/Section'
import { Magnetic, Rise } from '@/components/ui/Motion'
import { play } from '@/lib/sound'
import { SITE } from '@/lib/site'

const SUBJECTS = ['General Inquiry', 'Research Discussion', 'Collaboration', 'Hackathon Team', 'Hire Me']
const EMPTY = { name: '', email: '', company: '', subject: SUBJECTS[0], message: '' }

const ELSEWHERE = [
  { label: 'LinkedIn', href: SITE.links.linkedin },
  { label: 'GitHub', href: SITE.links.github },
  { label: 'Résumé (PDF)', href: SITE.resume },
  { label: 'Résumé (DOCX)', href: '/Atharv_Dhore_Resume.docx' },
]

export default function Contact() {
  const [form, setForm] = useState(EMPTY)
  const [honeypot, setHoneypot] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email)
      setCopied(true)
      play('pop')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${SITE.email}`
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, website: honeypot }),
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) throw new Error(data.error || 'Something went wrong — please try again.')
      setStatus('sent')
      play('success')
      setForm(EMPTY)
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error && err.message !== 'Failed to fetch' ? err.message : `Network error — please email ${SITE.email} directly.`)
      play('error')
    }
  }

  return (
    <Section id="contact" number="08" label="Contact" title="Say hello." aside="Inbox open">
      <div className="grid grid-cols-12 gap-x-6 gap-y-16">
        <div className="col-span-12 lg:col-span-6">
          <p className="max-w-[40ch] text-lg leading-snug text-paper/80">
            Research questions, hackathon teams, internships, or a good CTF — write and I’ll get back to you.
          </p>
          <div className="mt-10">
            <Magnetic strength={0.15}>
              <button
                type="button"
                onClick={copy}
                data-cursor={copied ? 'Copied' : 'Copy'}
                data-sound="off"
                className="ulink break-all text-left font-serif text-[clamp(1.9rem,4.4vw,4.2rem)] leading-tight text-paper"
              >
                {SITE.email}
              </button>
            </Magnetic>
            <p className="meta mt-3 h-4" aria-live="polite">
              {copied ? 'Copied to clipboard' : 'Click to copy'}
            </p>
          </div>
          <ul className="mt-14 border-t border-rule">
            {ELSEWHERE.map((l) => (
              <li key={l.label} className="border-b border-rule">
                <a
                  href={l.href}
                  target={l.href.startsWith('http') ? '_blank' : undefined}
                  rel={l.href.startsWith('http') ? 'noopener noreferrer me' : undefined}
                  className="group flex items-center justify-between py-4 text-paper transition-[padding] duration-500 hover:pl-3"
                >
                  {l.label}
                  <span className="text-paper-dim transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <Rise className="col-span-12 lg:col-span-5 lg:col-start-8">
          <form onSubmit={submit} className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <label className="block">
              <span className="meta">Name</span>
              <input required name="name" autoComplete="name" maxLength={80} value={form.name} onChange={set('name')} className="line-field" placeholder="Your name" />
            </label>
            <label className="block">
              <span className="meta">Email</span>
              <input required type="email" name="email" autoComplete="email" maxLength={160} value={form.email} onChange={set('email')} className="line-field" placeholder="you@domain.com" />
            </label>
            <label className="block">
              <span className="meta">Organisation (optional)</span>
              <input name="company" autoComplete="organization" maxLength={120} value={form.company} onChange={set('company')} className="line-field" placeholder="School, lab or company" />
            </label>
            <label className="block">
              <span className="meta">About</span>
              <select value={form.subject} onChange={set('subject')} className="line-field appearance-none">
                {SUBJECTS.map((o) => (
                  <option key={o} className="bg-ink">
                    {o}
                  </option>
                ))}
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="meta">Message</span>
              <textarea required minLength={10} maxLength={4000} name="message" rows={4} value={form.message} onChange={set('message')} className="line-field resize-none" placeholder="What’s on your mind?" />
            </label>
            <input type="text" name="website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
            <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
              <p role="status" aria-live="polite" className="text-sm">
                {status === 'sent' && <span className="text-paper">Sent — thank you.</span>}
                {status === 'error' && <span className="text-accent">{error}</span>}
              </p>
              <Magnetic>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="group inline-flex items-center gap-3 rounded-full border border-rule-strong px-7 py-3.5 text-paper transition-colors duration-500 hover:border-paper hover:bg-paper hover:text-ink disabled:opacity-50"
                >
                  {status === 'sending' ? 'Sending…' : 'Send message'}
                  <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
                </button>
              </Magnetic>
            </div>
          </form>
        </Rise>
      </div>
    </Section>
  )
}
