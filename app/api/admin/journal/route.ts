import { NextRequest, NextResponse } from 'next/server'
import { isAdmin } from '@/lib/adminAuth'
import { StorageNotConfigured, addEntry, deleteEntry, listComments, listEntries, parseEntryInput, updateEntry } from '@/lib/journal'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const unauthorized = () => NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
const failed = (err: unknown) => {
  console.error('[journal]', err)
  const msg = err instanceof StorageNotConfigured ? err.message : 'Could not reach the journal storage — nothing was lost, try again.'
  return NextResponse.json({ ok: false, error: msg }, { status: 503 })
}

async function readBody(req: NextRequest) {
  try {
    return (await req.json()) as Record<string, unknown>
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized()
  try {
    const [entries, comments] = await Promise.all([listEntries(), listComments()])
    return NextResponse.json(
      { ok: true, entries: entries.map((e) => ({ ...e, comments: comments[e.id] || [] })) },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (err) {
    return failed(err)
  }
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized()
  const body = await readBody(req)
  if (!body) return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  const input = parseEntryInput(body)
  if (!input.body) return NextResponse.json({ ok: false, error: 'Write something first.' }, { status: 400 })
  try {
    return NextResponse.json({ ok: true, entry: await addEntry(input) })
  } catch (err) {
    return failed(err)
  }
}

export async function PUT(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized()
  const body = await readBody(req)
  if (!body || typeof body.id !== 'string') return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  const input = parseEntryInput(body)
  if (!input.body) return NextResponse.json({ ok: false, error: 'An entry can’t be empty.' }, { status: 400 })
  try {
    const entry = await updateEntry(body.id, input)
    return entry ? NextResponse.json({ ok: true, entry }) : NextResponse.json({ ok: false, error: 'Entry not found' }, { status: 404 })
  } catch (err) {
    return failed(err)
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized()
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ ok: false, error: 'Missing id' }, { status: 400 })
  try {
    return (await deleteEntry(id)) ? NextResponse.json({ ok: true }) : NextResponse.json({ ok: false, error: 'Entry not found' }, { status: 404 })
  } catch (err) {
    return failed(err)
  }
}
