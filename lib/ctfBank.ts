import { createHash, createHmac } from 'node:crypto'
import { serverSecret } from './serverSecret'

/**
 * The CTF question bank — 100 challenges (34 easy / 33 medium / 33 hard) built from classic CTF
 * techniques: encodings, web recon, and light cryptography. Every Monday a new set of three is drawn.
 *
 * Which challenge runs in which week is shuffled with a server secret, so reading this file doesn't tell
 * you this week's flags. Flags never leave the server; /api/ctf checks submissions against them.
 */

export const WEEK_MS = 7 * 24 * 60 * 60 * 1000
// weeks roll over Monday 00:00 US-Eastern (05:00 UTC)
const EPOCH = Date.UTC(2026, 0, 5, 5, 0, 0)

export const currentWeek = (now = Date.now()) => Math.floor((now - EPOCH) / WEEK_MS)
export const weekEndsAt = (week: number) => EPOCH + (week + 1) * WEEK_MS

/** Security phrases that become flag{...}. */
const PHRASES = [
  'trust_no_token', 'headers_tell_tales', 'climb_the_spiral', 'salt_your_hashes', 'least_privilege',
  'defense_in_depth', 'zero_trust_always', 'patch_on_tuesday', 'rotate_your_keys', 'never_roll_your_own',
  'sanitize_every_input', 'cookies_are_not_secrets', 'phishing_bait_bites', 'scan_before_you_leap', 'stack_smashing_fun',
  'race_condition_won', 'wireshark_sees_all', 'nmap_knows_your_ports', 'root_is_a_privilege', 'packet_whisperer',
  'firewall_up_shields_up', 'mfa_everywhere', 'obscurity_is_not_security', 'log_all_the_things', 'hash_it_out',
  'entropy_matters', 'side_channels_hum', 'honeypots_are_sweet', 'escape_the_sandbox', 'one_time_pad_only_once',
  'handshake_complete', 'replay_attacks_repeat', 'man_in_the_middle', 'buffer_overflowing', 'the_bits_are_flipped',
  'kernel_panic_at_noon', 'chmod_with_care', 'base64_is_not_crypto', 'segfault_city', 'grep_the_logs',
  'brute_force_is_slow', 'tokens_expire', 'privilege_escalated', 'reverse_the_binary', 'cipher_block_chaining',
  'spoofed_and_found', 'checksum_the_world', 'least_surprise', 'fuzz_it_till_it_breaks', 'commit_no_secrets',
]

export type Kind =
  | 'base64' | 'rot13' | 'hex' | 'binary' | 'b64rot13' | 'caesar' | 'atbash' | 'morse' | 'url' | 'decimal'
  | 'header' | 'cookie' | 'query' | 'reqheader' | 'options' | 'source' | 'b64header'
  | 'vigenere' | 'xor' | 'railfence' | 'hashpick' | 'affine'

const LEVEL_KINDS: Record<1 | 2 | 3, Kind[]> = {
  1: ['base64', 'rot13', 'hex', 'binary', 'b64rot13', 'caesar', 'atbash', 'morse', 'url', 'decimal'],
  2: ['header', 'cookie', 'query', 'reqheader', 'options', 'source', 'b64header'],
  3: ['vigenere', 'xor', 'railfence', 'hashpick', 'affine'],
}
const LEVEL_SIZE = { 1: 34, 2: 33, 3: 33 } as const

/** deterministic PRNG for building the bank (mulberry32) */
function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface BankItem {
  id: string // e.g. "2-17"
  level: 1 | 2 | 3
  kind: Kind
  phrase: string
  /** per-item parameter (shift, key, byte…) */
  param: number
}

/** The full bank — fixed by code, so the same 100 challenges exist everywhere. */
export const BANK: BankItem[] = (() => {
  const out: BankItem[] = []
  const r = rng(20261227)
  for (const level of [1, 2, 3] as const) {
    const kinds = LEVEL_KINDS[level]
    for (let i = 0; i < LEVEL_SIZE[level]; i++) {
      out.push({
        id: `${level}-${i + 1}`,
        level,
        kind: kinds[i % kinds.length],
        phrase: PHRASES[(i * 7 + level * 13) % PHRASES.length],
        param: Math.floor(r() * 1_000_000),
      })
    }
  }
  return out
})()

/** This week's item for a level: a secret-seeded shuffle, walked one step per week (no repeats for 33+ weeks). */
export function itemFor(level: 1 | 2 | 3, week: number) {
  const pool = BANK.filter((b) => b.level === level)
  const seed = createHmac('sha256', serverSecret('ctf-bank')).update(`level-${level}`).digest().readUInt32LE(0)
  const r = rng(seed)
  const order = pool.map((_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const n = ((week % pool.length) + pool.length) % pool.length
  return pool[order[n]]
}

export const flagOf = (item: BankItem) => `flag{${item.phrase}}`

/* ───────────────────────────── ciphers ───────────────────────────── */

const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64')
const b64url = (s: string) => Buffer.from(s, 'utf8').toString('base64url')
const shift = (s: string, k: number) =>
  s.replace(/[a-z]/gi, (c) => {
    const base = c <= 'Z' ? 65 : 97
    return String.fromCharCode(((c.charCodeAt(0) - base + k + 26) % 26) + base)
  })
const atbash = (s: string) =>
  s.replace(/[a-z]/gi, (c) => {
    const base = c <= 'Z' ? 65 : 97
    return String.fromCharCode(25 - (c.charCodeAt(0) - base) + base)
  })
const MORSE: Record<string, string> = {
  a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--',
  n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
}
const morse = (s: string) => s.split('_').map((w) => w.split('').map((c) => MORSE[c] || '').join(' ')).join(' / ')
/** Vigenère: the key only advances on letters (dcode.fr's default) */
const vigenere = (s: string, key: string) => {
  let j = 0
  return s.replace(/[a-z]/g, (c) => {
    const k = key.toLowerCase().charCodeAt(j++ % key.length) - 97
    return String.fromCharCode(((c.charCodeAt(0) - 97 + k) % 26) + 97)
  })
}
const affine = (s: string, a: number, b: number) =>
  s.replace(/[a-z]/g, (c) => String.fromCharCode(((a * (c.charCodeAt(0) - 97) + b) % 26) + 97))
const railfence = (s: string, rails: number) => {
  const rows: string[] = Array.from({ length: rails }, () => '')
  let r = 0
  let dir = 1
  for (const ch of s) {
    rows[r] += ch
    if (r === 0) dir = 1
    else if (r === rails - 1) dir = -1
    r += dir
  }
  return rows.join('')
}
const fakeJwt = (header: object, payload: object, seed: string) =>
  `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(payload))}.${createHash('sha256').update(seed).digest('base64url').slice(0, 43)}`

const VIG_KEYS = ['STAIRS', 'SPIRAL', 'CIPHER', 'LADDER', 'ORBIT', 'PRISM', 'KERNEL', 'VECTOR', 'BEACON', 'MATRIX']
const AFFINE_A = [3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25]

/* ─────────────────────────── public challenge ─────────────────────────── */

export interface ChallengeSpec {
  id: string
  week: number
  endsAt: number
  level: 1 | 2 | 3
  name: string
  difficulty: string
  intro: string
  /** text shown in the terminal box (absent for web challenges) */
  file?: { prompt: string; text: string }
  /** web challenges: the endpoint to poke */
  request?: { path: string }
  hints: string[]
}

export function buildChallenge(level: 1 | 2 | 3, week = currentWeek()): ChallengeSpec {
  const item = itemFor(level, week)
  const flag = flagOf(item)
  const p = item.param
  const base = { id: item.id, week, endsAt: weekEndsAt(week), level }
  const easy = { ...base, difficulty: 'easy · encoding' }
  const medium = { ...base, difficulty: 'medium · web', request: { path: '/api/ctf/debug' } }
  const hard = { ...base, difficulty: 'hard · crypto' }
  const flagHint = 'Flags look like flag{...}. Paste the whole thing, or just what is inside the braces.'

  switch (item.kind) {
    /* ── level 1 ── */
    case 'base64':
      return { ...easy, name: 'intercepted', intro: 'We caught this leaving the server. Decode it.', file: { prompt: '$ cat transmission.txt', text: b64(flag) },
        hints: ['Letters, digits, + and /, and maybe = padding at the end: that is Base64.', 'Decode it with CyberChef ("From Base64") or base64decode.org.', flagHint] }
    case 'rot13':
      return { ...easy, name: 'half turn', intro: 'Someone rotated this message. Halfway round, to be exact.', file: { prompt: '$ cat note.txt', text: shift(flag, 13) },
        hints: ['Each letter moved the same distance through the alphabet.', 'Halfway round a 26-letter alphabet is 13: ROT13. Applying it twice gives the original.', flagHint] }
    case 'hex':
      return { ...easy, name: 'memory dump', intro: 'A dump from a crashed process. One string matters.', file: { prompt: '$ xxd -p dump.bin', text: Buffer.from(flag).toString('hex').match(/../g)!.join(' ') },
        hints: ['Pairs of 0–9 / a–f characters: each pair is one byte in hexadecimal.', 'Convert hex to ASCII text (CyberChef "From Hex").', flagHint] }
    case 'binary':
      return { ...easy, name: 'on / off', intro: 'The lights in the server room were blinking in a pattern.', file: { prompt: '$ cat blinks.log', text: [...flag].map((c) => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ') },
        hints: ['Groups of eight 0s and 1s: bytes.', 'Each byte is one ASCII character. CyberChef "From Binary" does it in one step.', flagHint] }
    case 'b64rot13':
      return { ...easy, name: 'two locks', intro: 'Decoding it once is not enough.', file: { prompt: '$ cat transmission.txt', text: b64(shift(flag, 13)) },
        hints: ['Start with Base64 — note the character set and padding.', 'The result is still scrambled letters, but { } and _ survived. Try ROT13.', flagHint] }
    case 'caesar': {
      const k = 3 + (p % 20)
      return { ...easy, name: 'emperor’s mail', intro: 'An old trick: every letter shifted by the same secret amount.', file: { prompt: '$ cat letter.txt', text: shift(flag, k) },
        hints: ['It is a Caesar cipher with an unknown shift (1–25).', 'You know the plaintext starts with "flag" — how far is f from the first letter you see?', 'dcode.fr → Caesar cipher → "brute-force" shows all 25 shifts.'] }
    }
    case 'atbash':
      return { ...easy, name: 'mirror', intro: 'The alphabet was held up to a mirror.', file: { prompt: '$ cat reflection.txt', text: atbash(flag) },
        hints: ['a↔z, b↔y, c↔x… one of the oldest ciphers there is.', 'It is called Atbash. Applying it again decodes it.', flagHint] }
    case 'morse':
      return { ...easy, name: 'radio', intro: 'Picked up on a ham radio band. The words are separated by slashes; wrap the answer in flag{} with underscores between words.', file: { prompt: '$ cat cw.txt', text: morse(item.phrase) },
        hints: ['Dots and dashes: Morse code.', 'Decode each group of symbols to a letter; "/" separates words.', 'Join the words with underscores: flag{word_word_word}.'] }
    case 'url':
      return { ...easy, name: 'percent', intro: 'Found in a server access log, inside a URL.', file: { prompt: '$ tail -1 access.log', text: `GET /search?q=${[...flag].map((c) => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')).join('')} HTTP/1.1` },
        hints: ['%XX sequences are URL (percent) encoding — each is one byte in hex.', 'URL-decode the q parameter (CyberChef "URL Decode", or decodeURIComponent in the console).', flagHint] }
    case 'decimal':
      return { ...easy, name: 'by the numbers', intro: 'A list of numbers, all between 33 and 126. Suspicious.', file: { prompt: '$ cat numbers.txt', text: [...flag].map((c) => c.charCodeAt(0)).join(' ') },
        hints: ['33–126 is the printable ASCII range.', 'Turn each number into its character (CyberChef "From Decimal", or String.fromCharCode).', flagHint] }

    /* ── level 2: behaviour lives in /api/ctf/debug ── */
    case 'header':
      return { ...medium, name: 'recon', intro: 'An intern left a debug endpoint online. The body swears there is nothing there… but servers say more than they show.',
        hints: ['The body is a decoy. Every HTTP response also carries headers.', 'DevTools (F12) → Network → send the request → click it → Headers. Or: curl -i <site>/api/ctf/debug', 'Look for a response header that starts with X-.'] }
    case 'b64header':
      return { ...medium, name: 'trace', intro: 'The debug endpoint attaches a trace to every response. Tracing what?',
        hints: ['Look past the body at the response headers (DevTools → Network, or curl -i).', 'One header value looks like random letters with = at the end.', 'Base64-decode the X-Trace header.'] }
    case 'cookie':
      return { ...medium, name: 'crumbs', intro: 'The debug endpoint is friendly. Maybe too friendly — it leaves something behind every time you visit.',
        hints: ['Responses can ask the browser to store small values for later.', 'Look for a Set-Cookie response header, or DevTools → Application → Cookies after sending the request.', 'The cookie value is the flag (URL-decode it if needed).'] }
    case 'query':
      return { ...medium, name: 'debug mode', intro: 'The endpoint has a debug mode. It is switched off. Probably.',
        hints: ['Read the body carefully: it tells you what is disabled.', 'Many apps toggle features with a query string, like ?feature=true.', 'Request /api/ctf/debug?debug=true'] }
    case 'reqheader':
      return { ...medium, name: 'staff only', intro: 'The endpoint only talks to staff. It decides who is staff by trusting whatever the request says.',
        hints: ['The body names the header it is looking for.', 'You control request headers: curl -H "Name: value" …, or the header field below.', 'Send X-Debug: true'] }
    case 'options':
      return { ...medium, name: 'other verbs', intro: 'GET is not the only way to ask a server something.',
        hints: ['Check the Allow response header to see which methods are accepted.', 'Send the request with the OPTIONS method (pick it below, or curl -X OPTIONS -i …).', 'The flag is in a response header of the OPTIONS reply.'] }
    case 'source':
      return { ...medium, name: 'view source', intro: 'The endpoint has documentation. Developers leave notes in documentation.',
        hints: ['The JSON body links to a docs version of the endpoint.', 'Open /api/ctf/debug?format=html and view the page source (Ctrl+U), not just the rendered page.', 'Look for an HTML comment: <!-- … -->'] }

    /* ── level 3 ── */
    case 'vigenere': {
      const key = VIG_KEYS[p % VIG_KEYS.length]
      const jwt = fakeJwt({ alg: 'HS256', typ: 'JWT', nere: key }, { sub: 'guest', role: 'intern', note: 'the vault is in vig. no peeking at my nere.', vig: vigenere(flag, key) }, item.id)
      return { ...hard, name: 'forged badge', intro: 'We lifted an intern’s session token. They locked a vault inside it — and left the key somewhere obvious.', file: { prompt: '$ echo $SESSION_TOKEN', text: jwt },
        hints: ['A JSON Web Token: header.payload.signature, each Base64URL-encoded. Paste it into jwt.io.', 'Read the two odd field names together: “vig” + “nere”. vig is the vault, nere holds its key.', 'Vigenère-decrypt vig with the nere key (dcode.fr). Keep { } and _ where they are.'] }
    }
    case 'xor': {
      const k = 0x10 + (p % 0x6f)
      return { ...hard, name: 'one byte', intro: 'Encrypted with XOR. The developer was proud of their key: all of one byte long.', file: { prompt: '$ xxd -p secret.enc', text: Buffer.from([...flag].map((c) => c.charCodeAt(0) ^ k)).toString('hex') },
        hints: ['XOR with a single repeated byte. There are only 256 possible keys.', 'Known plaintext: the first byte must decrypt to "f" (0x66). key = first byte ⊕ 0x66.', 'CyberChef: From Hex → XOR (or "XOR Brute Force" and look for flag{).'] }
    }
    case 'railfence': {
      const rails = 3 + (p % 3)
      return { ...hard, name: 'zigzag', intro: `The letters are all here, just not in order. Written along ${rails} rails, read off row by row.`, file: { prompt: '$ cat fence.txt', text: railfence(flag, rails) },
        hints: ['Nothing was substituted — only rearranged. That is a transposition cipher.', `Rail fence: write in a zigzag over ${rails} rows, read each row left to right.`, `dcode.fr → Rail Fence → decrypt with ${rails} rails (no offset).`] }
    }
    case 'hashpick': {
      const decoys = [...new Set(Array.from({ length: 9 }, (_, i) => PHRASES[(p + i * 11 + 3) % PHRASES.length]))].filter((d) => d !== item.phrase)
      const list = [...decoys.slice(0, 6), item.phrase].sort((a, b) => (createHash('md5').update(a + p).digest('hex') < createHash('md5').update(b + p).digest('hex') ? -1 : 1))
      const digest = createHash('sha256').update(item.phrase).digest('hex')
      return { ...hard, name: 'cracked', intro: 'We dumped a password hash and a leaked wordlist. One word matches. The flag is flag{that_word}.', file: { prompt: '$ cat loot.txt', text: `sha256: ${digest}\n\nwordlist:\n${list.join('\n')}` },
        hints: ['Hashes are one-way — but you can hash each candidate and compare.', 'SHA-256 each word exactly as written (CyberChef "SHA2" with 256 bits, or `echo -n word | sha256sum`).', 'Wrap the matching word: flag{word}.'] }
    }
    case 'affine': {
      const a = AFFINE_A[p % AFFINE_A.length]
      const b = 1 + (p % 25)
      const jwt = fakeJwt({ alg: 'none', typ: 'JWT', a, b }, { sub: 'guest', hint: 'E(x) = (a·x + b) mod 26', data: affine(flag, a, b) }, item.id)
      return { ...hard, name: 'linear', intro: 'Another stolen token. This one carries its own maths homework.', file: { prompt: '$ echo $SESSION_TOKEN', text: jwt },
        hints: ['Decode the JWT (jwt.io). The header holds two numbers, the payload a formula and the data.', 'E(x) = (a·x + b) mod 26 is the affine cipher.', 'dcode.fr → Affine cipher → decrypt with the a and b from the header.'] }
    }
  }
}

/* ─────────────────────────── level-2 server behaviour ─────────────────────────── */

export function level2Response(method: string, url: URL, headers: Headers, week = currentWeek()) {
  const item = itemFor(2, week)
  const flag = flagOf(item)
  const json = (body: unknown, extra: Record<string, string> = {}, status = 200) =>
    new Response(method === 'HEAD' ? null : JSON.stringify(body, null, 2), {
      status,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Powered-By': 'intern-debug/0.0.2', ...extra },
    })
  const decoy = { status: 'ok', debug: false, message: 'Nothing to see here. Move along.' }

  switch (item.kind) {
    case 'header':
      return json(decoy, { 'X-Debug-Flag': flag })
    case 'b64header':
      return json(decoy, { 'X-Trace': b64(flag) })
    case 'cookie':
      return json({ ...decoy, message: 'Thanks for visiting! Have a cookie.' }, { 'Set-Cookie': `debug_flag=${encodeURIComponent(flag)}; Path=/api/ctf; Max-Age=600; SameSite=Lax` })
    case 'query':
      return url.searchParams.get('debug') === 'true'
        ? json({ status: 'ok', debug: true, flag })
        : json({ ...decoy, message: 'Debug mode is disabled. (debug=false)' })
    case 'reqheader':
      return /^(true|1|yes)$/i.test(headers.get('x-debug') || '')
        ? json({ status: 'ok', staff: true, flag })
        : json({ status: 'forbidden', message: 'Staff only. Staff send the X-Debug header.' }, {}, 403)
    case 'options':
      return method === 'OPTIONS'
        ? new Response(null, { status: 204, headers: { Allow: 'GET, HEAD, OPTIONS', 'X-Flag': flag, 'Cache-Control': 'no-store' } })
        : json(decoy, { Allow: 'GET, HEAD, OPTIONS' })
    case 'source':
      if (url.searchParams.get('format') === 'html') {
        return new Response(
          `<!doctype html><html><head><title>debug docs</title></head><body style="font-family:monospace;background:#070a12;color:#ece7dc;padding:2rem"><h1>/api/ctf/debug</h1><p>Returns service status. Nothing interesting.</p>\n<!-- TODO remove before launch: ${flag} -->\n</body></html>`,
          { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
        )
      }
      return json({ ...decoy, docs: '/api/ctf/debug?format=html' })
    default:
      return json(decoy)
  }
}
