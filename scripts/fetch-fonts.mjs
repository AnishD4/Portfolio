/**
 * Downloads the self-hosted Fontshare fonts (Clash Display + Satoshi) into app/fonts/.
 *
 * Why a script instead of committing the files: the ITF Free Font License allows self-hosting on your
 * own site but forbids redistributing the font files (e.g. in a public git repo). So the .woff2 files
 * are gitignored and fetched from Fontshare at install/build time. Files are used exactly as shipped
 * (the license forbids subsetting/conversion).
 *
 * Runs automatically via the "prebuild"/"predev" npm hooks; skips fonts that already exist.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inflateRawSync } from 'node:zlib'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'app', 'fonts')

const FONTS = [
  { slug: 'clash-display', file: 'ClashDisplay-Variable.woff2' },
  { slug: 'satoshi', file: 'Satoshi-Variable.woff2' },
]

/** Minimal zip reader: finds one entry by file name and returns its bytes. */
function extract(zip, wanted) {
  const buf = Buffer.from(zip)
  let eocd = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i
      break
    }
  }
  if (eocd < 0) throw new Error('not a zip file')
  const entries = buf.readUInt16LE(eocd + 10)
  let p = buf.readUInt32LE(eocd + 16)
  for (let n = 0; n < entries; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('bad central directory')
    const method = buf.readUInt16LE(p + 10)
    const csize = buf.readUInt32LE(p + 20)
    const nameLen = buf.readUInt16LE(p + 28)
    const extraLen = buf.readUInt16LE(p + 30)
    const commentLen = buf.readUInt16LE(p + 32)
    const local = buf.readUInt32LE(p + 42)
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen)
    if (name.endsWith(`/${wanted}`) && name.includes('/WEB/')) {
      const lNameLen = buf.readUInt16LE(local + 26)
      const lExtraLen = buf.readUInt16LE(local + 28)
      const start = local + 30 + lNameLen + lExtraLen
      const data = buf.subarray(start, start + csize)
      return method === 8 ? inflateRawSync(data) : data
    }
    p += 46 + nameLen + extraLen + commentLen
  }
  throw new Error(`${wanted} not found in archive`)
}

mkdirSync(outDir, { recursive: true })
let failed = false
for (const { slug, file } of FONTS) {
  const dest = join(outDir, file)
  if (existsSync(dest)) continue
  try {
    const res = await fetch(`https://api.fontshare.com/v2/fonts/download/${slug}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    writeFileSync(dest, extract(await res.arrayBuffer(), file))
    console.log(`[fonts] ${file} ✓`)
  } catch (err) {
    failed = true
    console.error(`[fonts] could not fetch ${slug}: ${err.message}`)
  }
}
if (failed) {
  console.error('[fonts] Some fonts are missing — check your network and re-run `node scripts/fetch-fonts.mjs`.')
  process.exit(1)
}
