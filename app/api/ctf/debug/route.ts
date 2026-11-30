import { NextResponse } from 'next/server'
import { LEVEL2_HEADER_FLAG } from '@/lib/ctf'

/**
 * CTF level 2 — "the intern's debug endpoint". The body is boring on purpose; the flag rides along in a
 * response header (find it with DevTools → Network, or `curl -i`).
 */

export const dynamic = 'force-dynamic'

export function GET() {
  return NextResponse.json(
    { status: 'ok', debug: false, message: 'Nothing to see here. Move along. 👀' },
    {
      headers: {
        'X-Powered-By': 'intern-debug/0.0.1',
        'X-Debug-Flag': LEVEL2_HEADER_FLAG,
        'Cache-Control': 'no-store',
      },
    }
  )
}
