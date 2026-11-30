import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { serverSecret } from './serverSecret'

/**
 * The secret 3-level CTF (opened from the easter egg). Server-only.
 *
 * Answers are stored as SHA-256 hashes so they never ship to the browser. Each solved level returns a
 * signed token; level n can only be submitted with level n-1's token, and level 3's token unlocks the
 * journal (/journal) for 30 days.
 */

export const LEVELS = 3

/** sha256 of each normalised answer (the inside of flag{...}) */
const ANSWERS: Record<number, string> = {
  1: '9c0d486fc648153f1c8355dbf01ad770b72486b55c5ae77d60bc9f3f607d457c',
  2: 'b4225f5eb485d552e96eb7fa9a3ace75c6a85c9a8831c45520e39d06fb05d15a',
  3: 'd63c10e0a05512db99c6c8db53d6fd71b858513dd5a6a1f30a17160701d445b3',
}

/** Level 2's flag is served (on purpose) in a response header by /api/ctf/debug */
export const LEVEL2_HEADER_FLAG = 'flag{headers_tell_tales}'

const DAY = 24 * 60 * 60 * 1000
const secret = () => process.env.CTF_SECRET || serverSecret('ctf')

export function normaliseFlag(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/^flag\{(.*)\}$/, '$1')
    .replace(/[\s-]+/g, '_')
}

export function checkFlag(level: number, input: string) {
  const expected = ANSWERS[level]
  if (!expected) return false
  const digest = createHash('sha256').update(normaliseFlag(input)).digest('hex')
  return timingSafeEqual(Buffer.from(digest), Buffer.from(expected))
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
