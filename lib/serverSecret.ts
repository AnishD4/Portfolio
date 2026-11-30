import { randomBytes } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

/**
 * Key for signing admin sessions / CTF tokens. Never a value from the repo (that would let anyone forge
 * a login). In order: an explicit env secret → the (secret) database token → locally, a random key kept
 * in data/.server-secret (gitignored) so restarts don't log you out → otherwise a per-process random key.
 */
let cached = ''

function fallback() {
  if (cached) return cached
  if (!process.env.VERCEL) {
    const file = path.join(process.cwd(), 'data', '.server-secret')
    try {
      cached = readFileSync(file, 'utf8').trim()
    } catch {
      cached = randomBytes(32).toString('hex')
      try {
        mkdirSync(path.dirname(file), { recursive: true })
        writeFileSync(file, cached, { encoding: 'utf8', mode: 0o600 })
      } catch {
        /* read-only disk — keep the in-memory key */
      }
    }
  }
  return (cached ||= randomBytes(32).toString('hex'))
}

export function serverSecret(purpose: string) {
  const base = process.env.ADMIN_SESSION_SECRET || process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || process.env.REDIS_URL || fallback()
  return `${purpose}:${base}`
}
