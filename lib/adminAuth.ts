import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto'
import type { NextRequest } from 'next/server'
import { serverSecret } from './serverSecret'

/**
 * Admin auth for /admin (journal + guestbook).
 *  • password: checked against a salted scrypt hash (never stored in plain text). Setting ADMIN_PASSWORD
 *    in the environment adds that password as an alternative.
 *  • session: an HMAC-signed, httpOnly cookie "<exp>.<sig>" — nothing to forge, no server state needed.
 */

const SALT = '60e772411f0b6825c0d15d282cbae31e'
const HASH = 'b7a0ce7206a40676e82ef2c36a2b038d0b14967701a16921a7e64690fe40ad14'
export const SESSION_COOKIE = 'admin_session'
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

const secret = () => serverSecret('admin')

const same = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export function checkPassword(password: unknown) {
  if (typeof password !== 'string' || !password || password.length > 200) return false
  const ok = same(scryptSync(password, SALT, 32).toString('hex'), HASH)
  const env = process.env.ADMIN_PASSWORD
  return ok || (!!env && same(password, env))
}

const sign = (exp: string) => createHmac('sha256', secret()).update(`admin:${exp}`).digest('base64url')

export function createSession() {
  const exp = String(Date.now() + SESSION_MAX_AGE * 1000)
  return `${exp}.${sign(exp)}`
}

export function isAdmin(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value
  if (!token || token.length > 200) return false
  const [exp, sig] = token.split('.')
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false
  return same(sig, sign(exp))
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
}
