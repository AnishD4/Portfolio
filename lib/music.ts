/**
 * Background music: a pool of Spotify tracks the site shuffles through.
 *
 * Two sources, in order of preference:
 *  1. Liked Songs — needs SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN
 *     (a one-time login; run `node scripts/spotify-token.mjs` to get the refresh token).
 *  2. A public playlist — SPOTIFY_PLAYLIST (a playlist link or id), defaulting to Danger DJ's
 *     "Portfolio" playlist. No keys: the track list is read from Spotify's public embed page
 *     (first 50–100 tracks), refreshed hourly.
 */

export type Track = { id: string; title: string; artist: string }

const HOUR = 3600
/** Danger DJ's "Portfolio" playlist — add songs to it in Spotify and they show up here within the hour */
const DEFAULT_PLAYLIST = '4TcjSsGaYZgomCHrbWrxAg'

function playlistId(v: string) {
  const m = v.match(/playlist[/:]([A-Za-z0-9]{22})/) || v.match(/^([A-Za-z0-9]{22})$/)
  return m?.[1] ?? null
}

async function likedSongs(): Promise<Track[] | null> {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: refresh } = process.env
  if (!id || !secret || !refresh) return null
  const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }),
    cache: 'no-store',
  })
  if (!tokenRes.ok) throw new Error(`spotify token ${tokenRes.status}`)
  const { access_token } = (await tokenRes.json()) as { access_token: string }

  const tracks: Track[] = []
  let url: string | null = 'https://api.spotify.com/v1/me/tracks?limit=50'
  // the most recent 300 likes is plenty to shuffle through
  for (let page = 0; url && page < 6; page++) {
    const res: Response = await fetch(url, { headers: { Authorization: `Bearer ${access_token}` }, next: { revalidate: HOUR } })
    if (!res.ok) throw new Error(`spotify liked ${res.status}`)
    const data = (await res.json()) as {
      next: string | null
      items: { track: { id: string | null; name: string; is_local?: boolean; artists: { name: string }[] } | null }[]
    }
    for (const { track } of data.items) {
      if (track?.id && !track.is_local) tracks.push({ id: track.id, title: track.name, artist: track.artists.map((a) => a.name).join(', ') })
    }
    url = data.next
  }
  return tracks
}

async function publicPlaylist(): Promise<Track[] | null> {
  const id = playlistId(process.env.SPOTIFY_PLAYLIST || DEFAULT_PLAYLIST)
  if (!id) return null
  const res = await fetch(`https://open.spotify.com/embed/playlist/${id}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (portfolio music player)' },
    next: { revalidate: HOUR },
  })
  if (!res.ok) throw new Error(`spotify embed ${res.status}`)
  const html = await res.text()
  const tracks: Track[] = []
  const seen = new Set<string>()
  const re = /"uri":"spotify:track:([A-Za-z0-9]{22})","uid":"[^"]*","title":"((?:[^"\\]|\\.)*)","subtitle":"((?:[^"\\]|\\.)*)"/g
  const unescape = (s: string) => {
    try {
      return JSON.parse(`"${s}"`) as string
    } catch {
      return s
    }
  }
  for (const m of html.matchAll(re)) {
    if (seen.has(m[1])) continue
    seen.add(m[1])
    tracks.push({ id: m[1], title: unescape(m[2]), artist: unescape(m[3]) })
  }
  return tracks
}

export async function getTracks(): Promise<Track[]> {
  for (const source of [likedSongs, publicPlaylist]) {
    try {
      const t = await source()
      if (t && t.length) return t
    } catch (e) {
      console.error('[music]', (e as Error).message)
    }
  }
  return []
}
