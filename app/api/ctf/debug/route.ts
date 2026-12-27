import { level2Response } from '@/lib/ctfBank'

/**
 * CTF level 2 — "the intern's debug endpoint". What it leaks, and how, changes with the weekly challenge
 * (a header, a cookie, a query flag, a request header, the OPTIONS verb, an HTML comment…).
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const handle = (req: Request) => level2Response(req.method, new URL(req.url), req.headers)

export const GET = handle
export const HEAD = handle
export const OPTIONS = handle
