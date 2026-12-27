// One-time helper: gets a Spotify refresh token so the site can read your Liked Songs.
//
// 1. https://developer.spotify.com/dashboard → Create app. Redirect URI: http://127.0.0.1:8888/callback
//    (tick "Web API"). Copy the Client ID and Client secret.
// 2. Run:  SPOTIFY_CLIENT_ID=xxx SPOTIFY_CLIENT_SECRET=yyy node scripts/spotify-token.mjs
//    (PowerShell: $env:SPOTIFY_CLIENT_ID="xxx"; $env:SPOTIFY_CLIENT_SECRET="yyy"; node scripts/spotify-token.mjs)
// 3. Open the link it prints, log in as yourself, approve. The refresh token is printed here.
// 4. Put SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN in Vercel → Settings →
//    Environment Variables (and .env.local for local dev), then redeploy.
import http from 'node:http'
import crypto from 'node:crypto'

const id = process.env.SPOTIFY_CLIENT_ID
const secret = process.env.SPOTIFY_CLIENT_SECRET
if (!id || !secret) {
  console.error('Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET first (see the top of this file).')
  process.exit(1)
}
const PORT = 8888
const redirect = `http://127.0.0.1:${PORT}/callback`
const state = crypto.randomBytes(12).toString('hex')
const auth = new URL('https://accounts.spotify.com/authorize')
auth.search = new URLSearchParams({ client_id: id, response_type: 'code', redirect_uri: redirect, scope: 'user-library-read', state }).toString()

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, redirect)
  if (url.pathname !== '/callback') return res.writeHead(404).end()
  if (url.searchParams.get('state') !== state || !url.searchParams.get('code')) {
    res.writeHead(400).end('Login was cancelled or the state did not match. Run the script again.')
    return
  }
  const r = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'authorization_code', code: url.searchParams.get('code'), redirect_uri: redirect }),
  })
  const data = await r.json()
  if (!data.refresh_token) {
    res.writeHead(500).end('Spotify did not return a refresh token — see the terminal.')
    console.error(data)
  } else {
    res.writeHead(200, { 'Content-Type': 'text/plain' }).end('Done — you can close this tab and go back to the terminal.')
    console.log('\nSPOTIFY_REFRESH_TOKEN=' + data.refresh_token + '\n')
  }
  server.close()
})
server.listen(PORT, '127.0.0.1', () => console.log(`Open this link and approve:\n\n${auth}\n`))
