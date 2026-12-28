import { createHmac, timingSafeEqual } from 'node:crypto'
import { serverSecret } from './serverSecret'
import { currentWeek, flagOf, itemFor } from './ctfBank'

/**
 * The secret 3-level CTF (opened from the easter egg). Server-only.
 *
 * Challenges come from the weekly-rotating bank in lib/ctfBank. Each solved level returns a signed
 * token; level n can only be submitted with level n-1's token, and level 3's token unlocks the journal
 * (/journal) for 30 days. Tokens don't depend on the week, so progress carries over a rollover.
 */

export const LEVELS = 3

const DAY = 24 * 60 * 60 * 1000
const secret = () => process.env.CTF_SECRET || serverSecret('ctf')

export function normaliseFlag(input: string) {
  let s = input.trim()
  // the cookie challenge stores the flag URL-encoded (flag%7B…%7D) — accept it pasted either way
  if (/%[0-9a-f]{2}/i.test(s)) {
    try {
      s = decodeURIComponent(s)
    } catch {
      /* not valid percent-encoding — leave as typed */
    }
  }
  return s
    .trim()
    .toLowerCase()
    .replace(/^flag\{(.*)\}$/, '$1')
    .replace(/[\s-]+/g, '_')
}

const same = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

/**
 * Check a flag for `level`. Accepts this week's challenge, and last week's for anyone who loaded it just
 * before Monday's rollover (`week` is the week the player's challenge came from).
 */
export function checkFlag(level: number, input: string, week?: number) {
  if (level < 1 || level > LEVELS) return false
  const now = currentWeek()
  const weeks = week === now - 1 ? [now, now - 1] : [now]
  const given = normaliseFlag(input)
  return weeks.some((w) => same(given, normaliseFlag(flagOf(itemFor(level as 1 | 2 | 3, w)))))
}

const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('base64url')

/** token proving `level` was solved: "<level>.<exp>.<sig>" */
export function issueToken(level: number) {
  const exp = String(Date.now() + (level >= LEVELS ? 30 * DAY : 2 * DAY))
  return `${level}.${exp}.${sign(`ctf:${level}:${exp}`)}`
}

/** the highest level this token proves (0 if invalid/expired) */
export function tokenLevel(token: unknown) {
  if (typeof token !== 'string' || token.length > 200) return 0
  const [level, exp, sig] = token.split('.')
  if (!/^\d$/.test(level || '') || !/^\d+$/.test(exp || '') || !sig || Number(exp) < Date.now()) return 0
  const expected = Buffer.from(sign(`ctf:${level}:${exp}`))
  const given = Buffer.from(sig)
  return expected.length === given.length && timingSafeEqual(expected, given) ? Number(level) : 0
}
