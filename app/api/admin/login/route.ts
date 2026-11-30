import { NextRequest, NextResponse } from 'next/server'
import { SESSION_COOKIE, SESSION_MAX_AGE, checkPassword, cookieOptions, createSession } from '@/lib/adminAuth'

export const runtime = 'nodejs'

// brute-force brake: 10 attempts / IP / 15 min (per server instance)
const tries = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  const recent = (tries.get(ip) || []).filter((t) => now - t < 15 * 60 * 1000)
  recent.push(now)
  tries.set(ip, recent)
  if (tries.size > 5000) tries.clear()
  return recent.length > 10
}

export async function POST(request: NextRequest) {
  let password: unknown
  try {
    password = ((await request.json()) as { password?: unknown }).password
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 })
  }
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local'
  if (limited(ip)) return NextResponse.json({ success: false, error: 'Too many attempts — try again later' }, { status: 429 })
  if (!checkPassword(password)) return NextResponse.json({ success: false, error: 'Invalid password' }, { status: 401 })

  const response = NextResponse.json({ success: true })
  response.cookies.set(SESSION_COOKIE, createSession(), { ...cookieOptions, maxAge: SESSION_MAX_AGE })
  return response
}
