import { NextRequest, NextResponse } from 'next/server'
import { isAdmin } from '@/lib/adminAuth'
import { LEVELS, tokenLevel } from '@/lib/ctf'
import { StorageNotConfigured, addComment, deleteComment, parseCommentInput } from '@/lib/journal'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Comments on journal stories. Anyone who unlocked the journal (level-3 CTF token in x-ctf-token) can
 * post; the admin posts as "Atharv" and can delete any comment.
 */

// 6 comments / IP / 10 minutes (per server instance)
const recent = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  const list = (recent.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  list.push(now)
  recent.set(ip, list)
  if (recent.size > 5000) recent.clear()
  return list.length > 6
}

const failed = (err: unknown) => {
  console.error('[journal comments]', err)
  const msg = err instanceof StorageNotConfigured ? err.message : 'Could not save right now — try again.'
  return NextResponse.json({ ok: false, error: msg }, { status: 503 })
}

export async function POST(req: NextRequest) {
  const admin = isAdmin(req)
  if (!admin && tokenLevel(req.headers.get('x-ctf-token')) < LEVELS) {
    return NextResponse.json({ ok: false, error: 'Unlock the journal first.' }, { status: 401 })
  }
  let raw: Record<string, unknown>
  try {
    raw = (await req.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 })
  }
  if (typeof raw.website === 'string' && raw.website) return NextResponse.json({ ok: true }) // honeypot
  const input = parseCommentInput(raw)
  if (!input.entryId) return NextResponse.json({ ok: false, error: 'Missing story.' }, { status: 400 })
  if (input.body.length < 2) return NextResponse.json({ ok: false, error: 'Write a little more.' }, { status: 400 })
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'local'
  if (!admin && limited(ip)) return NextResponse.json({ ok: false, error: 'Slow down — try again in a few minutes.' }, { status: 429 })
  try {
    const comment = await addComment(input, admin)
    return comment
      ? NextResponse.json({ ok: true, comment })
      : NextResponse.json({ ok: false, error: 'That story no longer exists.' }, { status: 404 })
  } catch (err) {
    return failed(err)
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ ok: false, error: 'Missing id' }, { status: 400 })
  try {
    return (await deleteComment(id)) ? NextResponse.json({ ok: true }) : NextResponse.json({ ok: false, error: 'Not found' }, { status: 404 })
  } catch (err) {
    return failed(err)
  }
}
