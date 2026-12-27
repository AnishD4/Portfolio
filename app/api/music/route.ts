import { NextResponse } from 'next/server'
import { getTracks } from '@/lib/music'

export const dynamic = 'force-dynamic' // cached by the CDN (below) and by fetch inside lib/music

/** The shuffle pool for the background player (see lib/music.ts). Empty when nothing is configured. */
export async function GET() {
  const tracks = await getTracks()
  return NextResponse.json(
    { tracks },
    { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } }
  )
}
