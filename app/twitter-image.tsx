import { ImageResponse } from 'next/og'
import { SITE } from '@/lib/site'

export const alt = `${SITE.name} — AI Researcher & Full-Stack Developer`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** Social preview card, generated at build time (no static file to keep in sync). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          color: '#eef0f6',
          backgroundColor: '#060a17',
          backgroundImage:
            'radial-gradient(60% 70% at 85% 15%, rgba(255,70,85,0.55), transparent 60%), radial-gradient(55% 60% at 10% 90%, rgba(30,58,138,0.6), transparent 60%), radial-gradient(40% 40% at 70% 90%, rgba(127,167,255,0.35), transparent 60%)',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 26, letterSpacing: 6, color: '#ff4655' }}>
          <div style={{ width: 54, height: 2, background: '#ff4655' }} />
          PORTFOLIO
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>{SITE.name}</div>
          <div style={{ marginTop: 24, fontSize: 40, color: 'rgba(236,234,228,0.8)' }}>
            AI Researcher · Hackathon Champion · Full-Stack Developer
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 26 }}>
          {['Machine Learning', 'Computational Biology', 'Cybersecurity'].map((t) => (
            <div
              key={t}
              style={{
                display: 'flex',
                padding: '10px 24px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.25)',
              }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  )
}
