import { NextResponse } from 'next/server'
import { LEVELS, checkFlag, issueToken, tokenLevel } from '@/lib/ctf'

export const runtime = 'nodejs'

// gentle brute-force brake: 40 guesses / IP / 10 min (per server instance)
const tries = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  const recent = (tries.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  recent.push(now)
  tries.set(ip, recent)
  if (tries.size > 5000) tries.clear()
  return recent.length > 40
}

export async function POST(req: Request) {
  let body: { level?: unknown; answer?: unknown; token?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
  }
  const level = Number(body.level)
  const answer = typeof body.answer === 'string' ? body.answer.slice(0, 160) : ''
  if (!Number.isInteger(level) || level < 1 || level > LEVELS) {
    return NextResponse.json({ ok: false, error: 'Unknown level.' }, { status: 400 })
  }
  // you can't skip ahead: level n needs proof of level n-1
  if (level > 1 && tokenLevel(body.token) < level - 1) {
    return NextResponse.json({ ok: false, error: `Solve level ${level - 1} first.` }, { status: 403 })
  }
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'local'
  if (limited(ip)) return NextResponse.json({ ok: false, error: 'Too many attempts — cool down for a few minutes.' }, { status: 429 })
  if (!answer.trim() || !checkFlag(level, answer)) {
    return NextResponse.json({ ok: false, error: 'ACCESS DENIED — wrong flag.' }, { status: 401 })
  }
  return NextResponse.json({ ok: true, level, done: level === LEVELS, token: issueToken(level) })
}
