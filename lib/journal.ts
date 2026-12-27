import { promises as fs } from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { createClient } from '@vercel/kv'
import { createClient as createRedis } from 'redis'

/**
 * Journal storage — server-side, so entries survive refreshes, cleared cookies and other computers.
 *
 *  • Production (Vercel): a Redis database. Either
 *      – Redis Cloud / any Redis: REDIS_URL = redis://default:<password>@<host>:<port>  (Vercel → Storage →
 *        Redis sets this automatically), or
 *      – Upstash REST: KV_REST_API_URL + KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_*).
 *  • Local (`npm run start` / `dev`): a JSON file at data/journal.json (gitignored — it's personal).
 * Vercel's filesystem is read-only, so without a database there it refuses to save rather than lose data.
 */

export interface JournalEntry {
  id: string
  title: string
  body: string
  mood: string
  createdAt: string
  updatedAt: string
}

const KEY = 'journal:entries'
const FILE = path.join(process.cwd(), 'data', 'journal.json')

export class StorageNotConfigured extends Error {
  constructor() {
    super('Journal storage is not configured — connect a Redis database to this project (REDIS_URL).')
  }
}

function kvClient() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? createClient({ url, token }) : null
}

// one shared TCP connection per server instance (REDIS_URL)
type Redis = ReturnType<typeof createRedis>
let redisPromise: Promise<Redis> | null = null
function redisClient() {
  const url = process.env.REDIS_URL
  if (!url) return null
  if (!redisPromise) {
    const client = createRedis({ url, socket: { connectTimeout: 8000, reconnectStrategy: (n) => Math.min(n * 200, 2000) } })
    client.on('error', (err) => console.error('[journal] redis', err))
    redisPromise = client.connect().then(() => client).catch((err) => {
      redisPromise = null
      throw err
    })
  }
  return redisPromise
}

/** Generic JSON value storage: Redis → Upstash REST → local file (dev). */
async function readKey<T>(key: string, file: string, fallback: T): Promise<T> {
  const redis = redisClient()
  if (redis) {
    const raw = await (await redis).get(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  }
  const kv = kvClient()
  if (kv) return (await kv.get<T>(key)) ?? fallback
  try {
    return JSON.parse(await fs.readFile(file, 'utf8')) as T
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return fallback
    throw err
  }
}

async function writeKey(key: string, file: string, value: unknown) {
  const redis = redisClient()
  if (redis) {
    await (await redis).set(key, JSON.stringify(value))
    return
  }
  const kv = kvClient()
  if (kv) {
    await kv.set(key, value)
    return
  }
  if (process.env.VERCEL) throw new StorageNotConfigured()
  await fs.mkdir(path.dirname(file), { recursive: true })
  // write-then-rename so a crash mid-write can't corrupt the file
  const tmp = `${file}.${process.pid}.tmp`
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), 'utf8')
  await fs.rename(tmp, file)
}

const readAll = () => readKey<JournalEntry[]>(KEY, FILE, [])
const writeAll = (entries: JournalEntry[]) => writeKey(KEY, FILE, entries)

const sortNewest = (e: JournalEntry[]) => [...e].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

export async function listEntries() {
  return sortNewest(await readAll())
}

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max) : '')

export function parseEntryInput(body: Record<string, unknown>) {
  const title = clean(body.title, 140)
  const text = clean(body.body, 20000)
  const mood = clean(body.mood, 8)
  let date = clean(body.date, 40)
  if (date && Number.isNaN(Date.parse(date))) date = ''
  return { title, body: text, mood, date }
}

export async function addEntry(input: ReturnType<typeof parseEntryInput>) {
  const entries = await readAll()
  const now = new Date().toISOString()
  const entry: JournalEntry = {
    id: randomUUID(),
    title: input.title,
    body: input.body,
    mood: input.mood,
    createdAt: input.date ? new Date(input.date).toISOString() : now,
    updatedAt: now,
  }
  await writeAll([entry, ...entries])
  return entry
}

export async function updateEntry(id: string, input: ReturnType<typeof parseEntryInput>) {
  const entries = await readAll()
  const i = entries.findIndex((e) => e.id === id)
  if (i < 0) return null
  entries[i] = {
    ...entries[i],
    title: input.title,
    body: input.body,
    mood: input.mood,
    createdAt: input.date ? new Date(input.date).toISOString() : entries[i].createdAt,
    updatedAt: new Date().toISOString(),
  }
  await writeAll(entries)
  return entries[i]
}

export async function deleteEntry(id: string) {
  const entries = await readAll()
  const next = entries.filter((e) => e.id !== id)
  if (next.length === entries.length) return false
  await writeAll(next)
  const comments = await readComments()
  if (comments[id]) {
    delete comments[id]
    await writeKey(COMMENTS_KEY, COMMENTS_FILE, comments)
  }
  return true
}

/* ───────────────────────────── comments ───────────────────────────── */

export interface JournalComment {
  id: string
  entryId: string
  name: string
  body: string
  createdAt: string
  /** written by Atharv from the admin session */
  author?: boolean
}

const COMMENTS_KEY = 'journal:comments'
const COMMENTS_FILE = path.join(process.cwd(), 'data', 'journal-comments.json')
const MAX_PER_ENTRY = 300

const readComments = () => readKey<Record<string, JournalComment[]>>(COMMENTS_KEY, COMMENTS_FILE, {})

/** All comments, grouped by entry id, oldest first. */
export async function listComments() {
  return readComments()
}

export function parseCommentInput(body: Record<string, unknown>) {
  return {
    entryId: clean(body.entryId, 80),
    name: clean(body.name, 40).replace(/\s+/g, ' '),
    body: clean(body.body, 1000),
  }
}

export async function addComment(input: ReturnType<typeof parseCommentInput>, author = false) {
  const entries = await readAll()
  if (!entries.some((e) => e.id === input.entryId)) return null
  const all = await readComments()
  const list = all[input.entryId] || []
  const comment: JournalComment = {
    id: randomUUID(),
    entryId: input.entryId,
    name: author ? 'Atharv' : input.name || 'Anonymous',
    body: input.body,
    createdAt: new Date().toISOString(),
    ...(author ? { author: true } : {}),
  }
  all[input.entryId] = [...list, comment].slice(-MAX_PER_ENTRY)
  await writeKey(COMMENTS_KEY, COMMENTS_FILE, all)
  return comment
}

export async function deleteComment(id: string) {
  const all = await readComments()
  for (const [entryId, list] of Object.entries(all)) {
    const next = list.filter((c) => c.id !== id)
    if (next.length !== list.length) {
      all[entryId] = next
      await writeKey(COMMENTS_KEY, COMMENTS_FILE, all)
      return true
    }
  }
  return false
}
