'use client'

import { useState } from 'react'
import { ArrowUpRight, Download, Github, Linkedin, Mail, Phone, Send } from 'lucide-react'
import SectionHeading from '@/components/ui/SectionHeading'
import Reveal from '@/components/ui/Reveal'
import GlassButton from '@/components/ui/GlassButton'
import { play } from '@/lib/sound'
import { SITE } from '@/lib/site'

const LINKS = [
  { icon: Linkedin, label: 'linkedin.com/in/atharv-dhore', href: SITE.links.linkedin, external: true },
  { icon: Mail, label: SITE.email, href: `mailto:${SITE.email}` },
  { icon: Phone, label: SITE.phone, href: `tel:${SITE.phone}` },
  { icon: Github, label: 'github.com/AnishD4', href: SITE.links.github, external: true },
]

const EMPTY = { name: '', company: '', email: '', subject: 'General Inquiry', message: '' }

export default function Contact() {
  const [formData, setFormData] = useState(EMPTY)
  const [honeypot, setHoneypot] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setFormData((f) => ({ ...f, [k]: e.target.value }))

  const fail = (msg: string) => {
    setStatus('error')
    setErrorMessage(msg)
    play('error')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setErrorMessage('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, website: honeypot }),
      })
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) return fail(data.error || 'Something went wrong. Please try again.')
      setStatus('success')
      play('success')
      setFormData(EMPTY)
    } catch {
      fail(`Network error — please email ${SITE.email} directly.`)
    }
  }

  return (
    <section id="contact" className="section-container">
      <SectionHeading index="09" eyebrow="Contact" title="Let's build something." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <Reveal className="glass-card flex flex-col p-8 lg:col-span-2">
          <h3 className="font-display text-2xl font-bold text-white">Get in touch</h3>
          <p className="mt-2 text-white/55">Hackathon teams, research, collaborations — my inbox is open.</p>
          <ul className="mt-8 space-y-2">
            {LINKS.map(({ icon: Icon, label, href, external }) => (
              <li key={href}>
                <a
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  className="group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-white/75 transition-colors hover:bg-white/[0.07] hover:text-white"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.07] shadow-[inset_1px_1px_0_rgba(255,255,255,0.15)]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="truncate text-sm">{label}</span>
                  <ArrowUpRight className="ml-auto h-4 w-4 opacity-0 transition-opacity group-hover:opacity-60" />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <GlassButton href="/Atharv_Dhore_Resume.docx" download size="sm">
              <Download className="h-4 w-4" /> Résumé (.docx)
            </GlassButton>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="glass-card p-8 lg:col-span-3">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-white/55">Name *</span>
              <input required name="name" autoComplete="name" maxLength={80} value={formData.name} onChange={set('name')} className="field" placeholder="Your name" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-white/55">Email *</span>
              <input type="email" required name="email" autoComplete="email" maxLength={160} value={formData.email} onChange={set('email')} className="field" placeholder="you@email.com" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-white/55">Company</span>
              <input name="company" autoComplete="organization" maxLength={120} value={formData.company} onChange={set('company')} className="field" placeholder="Company or organization" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-white/55">Subject</span>
              <select value={formData.subject} onChange={set('subject')} className="field appearance-none">
                {['General Inquiry', 'Collaboration', 'Hackathon Team', 'Research Discussion', 'Hire Me'].map((o) => (
                  <option key={o} className="bg-[#0b1226]">
                    {o}
                  </option>
                ))}
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-white/55">Message *</span>
              <textarea required minLength={10} maxLength={4000} name="message" rows={5} value={formData.message} onChange={set('message')} className="field resize-none" placeholder="Leave a message…" />
            </label>
            {/* Honeypot — hidden from people, filled by bots */}
            <input
              type="text"
              name="website"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
            />

            <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
              <GlassButton type="submit" tone="ember" disabled={status === 'loading'}>
                <Send className="h-4 w-4" />
                {status === 'loading' ? 'Sending…' : 'Send message'}
              </GlassButton>
              <p role="status" aria-live="polite" className="text-sm">
                {status === 'success' && <span className="text-[#a9c1ff]">Thanks! Your message has been sent.</span>}
                {status === 'error' && <span className="text-[#ff8a80]">{errorMessage || 'Something went wrong. Please try again.'}</span>}
              </p>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
