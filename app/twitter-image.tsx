import { ImageResponse } from 'next/og'
import { SITE, SITE_URL } from '@/lib/site'

export const alt = `${SITE.name} — machine learning, biomedical research and cybersecurity`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** Instrument Serif for the card, fetched at build time; falls back to the default face if offline. */
async function serif(italic: boolean) {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Instrument+Serif${italic ? ':ital@1' : ''}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534 (KHTML, like Gecko)' },
      })
    ).text()
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1]
    return url ? await (await fetch(url)).arrayBuffer() : null
  } catch {
    return null
  }
}

/** Social preview card in the site's editorial style. */
export default async function OpengraphImage() {
  const [regular, italic] = await Promise.all([serif(false), serif(true)])
  const fonts = [
    regular && { name: 'Serif', data: regular, style: 'normal' as const, weight: 400 as const },
    italic && { name: 'Serif', data: italic, style: 'italic' as const, weight: 400 as const },
  ].filter(Boolean) as { name: string; data: ArrayBuffer; style: 'normal' | 'italic'; weight: 400 }[]

  const meta = { fontSize: 20, letterSpacing: 3, color: '#9c9a94', textTransform: 'uppercase' as const }
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', padding: '56px 72px', background: '#070a12', color: '#ece7dc' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', ...meta }}>
          <span>Portfolio — 2026</span>
          <span>Aldie, Virginia</span>
        </div>
        <div style={{ display: 'flex', height: 1, background: 'rgba(236,231,220,0.28)', marginTop: 20 }} />
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 'auto', fontFamily: fonts.length ? 'Serif' : 'serif', lineHeight: 0.9 }}>
          <span style={{ fontSize: 190, letterSpacing: -6 }}>Atharv</span>
          <span style={{ fontSize: 190, letterSpacing: -6, fontStyle: 'italic', paddingLeft: 220, display: 'flex', alignItems: 'baseline' }}>
            Dhore
            <span style={{ width: 26, height: 26, borderRadius: 999, background: '#e23a3f', marginLeft: 10 }} />
          </span>
        </div>
        <div style={{ display: 'flex', height: 1, background: 'rgba(236,231,220,0.28)', marginTop: 40 }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20, ...meta }}>
          <span>Machine learning · Biomedical research · Cybersecurity</span>
          <span>{SITE_URL.replace(/^https?:\/\//, '')}</span>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined }
  )
}
