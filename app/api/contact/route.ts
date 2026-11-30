import { NextResponse } from 'next/server'
import { SITE, SITE_URL } from '@/lib/site'

/**
 * Contact form endpoint.
 *
 * Delivery (first that is configured wins):
 *   1. Resend  — set RESEND_API_KEY (and optionally CONTACT_FROM, e.g. "Portfolio <hi@yourdomain.com>")
 *   2. FormSubmit.co — zero-config fallback. The FIRST message triggers a one-time activation email to
 *      CONTACT_TO; click it once and every later message is delivered.
 * CONTACT_TO defaults to the address shown on the site.
 */

export const runtime = 'nodejs'

const SUBJECTS = ['General Inquiry', 'Collaboration', 'Hackathon Team', 'Research Discussion', 'Hire Me']
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Best-effort in-memory rate limit (per server instance): 5 messages / IP / hour
const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > 5
}

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max) : '')

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
  }

  // Honeypot: bots fill hidden fields. Pretend success so they don't retry.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true })

  const name = clean(body.name, 80)
  const email = clean(body.email, 160)
  const company = clean(body.company, 120)
  const subject = SUBJECTS.includes(String(body.subject)) ? String(body.subject) : 'General Inquiry'
  const message = clean(body.message, 4000)

  if (!name) return NextResponse.json({ ok: false, error: 'Please enter your name.' }, { status: 400 })
  if (!EMAIL_RE.test(email)) return NextResponse.json({ ok: false, error: 'Please enter a valid email address.' }, { status: 400 })
  if (message.length < 10) return NextResponse.json({ ok: false, error: 'Please write a message (at least 10 characters).' }, { status: 400 })

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'local'
  if (limited(ip)) {
    return NextResponse.json({ ok: false, error: 'Too many messages — please try again in an hour.' }, { status: 429 })
  }

  const to = process.env.CONTACT_TO || SITE.email
  const title = `[Portfolio] ${subject} — ${name}`
  const text = [`Name: ${name}`, `Email: ${email}`, company && `Company: ${company}`, `Subject: ${subject}`, '', message]
    .filter(Boolean)
    .join('\n')

  try {
    if (process.env.RESEND_API_KEY) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
          to: [to],
          reply_to: email,
          subject: title,
          text,
        }),
      })
      if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`)
    } else {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Origin: SITE_URL, Referer: `${SITE_URL}/` },
        body: JSON.stringify({ name, email, company, subject, message, _subject: title, _replyto: email, _template: 'table', _captcha: 'false' }),
      })
      const data = (await res.json().catch(() => ({}))) as { success?: string | boolean; message?: string }
      if (!res.ok || String(data.success) !== 'true') {
        // FormSubmit answers "needs activation" until the owner confirms once — the message is still queued.
        if (data.message && /activat/i.test(data.message)) return NextResponse.json({ ok: true, pending: true })
        throw new Error(`FormSubmit ${res.status}: ${data.message || 'unknown error'}`)
      }
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[contact] delivery failed', err)
    return NextResponse.json(
      { ok: false, error: `Couldn't send right now — please email ${SITE.email} directly.` },
      { status: 502 }
    )
  }
}
