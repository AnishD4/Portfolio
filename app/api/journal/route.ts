import { NextRequest, NextResponse } from 'next/server'
import { isAdmin } from '@/lib/adminAuth'
import { LEVELS, tokenLevel } from '@/lib/ctf'
import { listComments, listEntries } from '@/lib/journal'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Read-only journal for whoever finished the CTF (token in x-ctf-token) — or the admin. */
export async function GET(req: NextRequest) {
  const solved = tokenLevel(req.headers.get('x-ctf-token')) >= LEVELS
  if (!solved && !isAdmin(req)) {
    return NextResponse.json({ ok: false, error: 'Locked — finish all three CTF levels first.' }, { status: 401 })
  }
  try {
    const [list, comments] = await Promise.all([listEntries(), listComments()])
    const entries = list.map(({ id, title, body, mood, createdAt }) => ({
      id,
      title,
      body,
      mood,
      createdAt,
      comments: (comments[id] || []).map(({ id, name, body, createdAt, author }) => ({ id, name, body, createdAt, author: !!author })),
    }))
    return NextResponse.json({ ok: true, entries, admin: isAdmin(req) }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error('[journal]', err)
    return NextResponse.json({ ok: false, error: 'The journal is unreachable right now — try again soon.' }, { status: 503 })
  }
}
