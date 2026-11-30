import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono } from 'next/font/google'
import localFont from 'next/font/local'
import './globals.css'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import SmoothScroll from '@/components/SmoothScroll'
import KonamiCode from '@/components/ui/KonamiCode'
import ClientVisuals from '@/components/visuals/ClientVisuals'
import SoundLayer from '@/components/effects/SoundLayer'
import GlassGlint from '@/components/effects/GlassGlint'
import Analytics from '@/components/Analytics'
import JsonLd from '@/components/seo/JsonLd'
import { SITE, SITE_URL, absoluteUrl } from '@/lib/site'

// Fontshare (ITF Free Font License) — self-hosted, fetched by scripts/fetch-fonts.mjs
const clash = localFont({ src: './fonts/ClashDisplay-Variable.woff2', weight: '200 700', variable: '--font-display', display: 'swap' })
const satoshi = localFont({ src: './fonts/Satoshi-Variable.woff2', weight: '300 900', variable: '--font-body', display: 'swap' })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: `${SITE.name} Portfolio`,
  keywords: [
    'Atharv Dhore', 'AI researcher', 'machine learning', 'computational biology', 'cybersecurity',
    'full-stack developer', 'Northern Virginia', 'Lightridge High School', 'Academies of Loudoun',
    'hackathon', 'Next.js', 'React', 'hantavirus research', 'deep learning',
  ],
  authors: [{ name: SITE.name, url: SITE_URL }],
  creator: SITE.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: SITE.locale,
    url: SITE_URL,
    siteName: `${SITE.name} Portfolio`,
    title: SITE.title,
    description: SITE.shortDescription,
  },
  twitter: { card: 'summary_large_image', title: SITE.title, description: SITE.shortDescription },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  // Google Search Console: set NEXT_PUBLIC_GSC_VERIFICATION to the "HTML tag" content value
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
}

export const viewport: Viewport = {
  themeColor: '#060a17',
  colorScheme: 'dark',
}

const person = {
  '@type': 'Person',
  '@id': absoluteUrl('/#person'),
  name: SITE.name,
  url: SITE_URL,
  image: absoluteUrl(SITE.image),
  email: `mailto:${SITE.email}`,
  jobTitle: 'AI Researcher & Full-Stack Developer',
  description: SITE.shortDescription,
  address: { '@type': 'PostalAddress', addressRegion: 'VA', addressCountry: 'US' },
  alumniOf: { '@type': 'EducationalOrganization', name: SITE.school },
  knowsAbout: ['Machine Learning', 'Cybersecurity', 'Computational Biology', 'React', 'Next.js', 'Python'],
  award: [
    '1st Place Spark Sphere Hackathon',
    '1st Place Magic Mind Hackathon',
    'Top 5% National Cyber Skyline',
    '1st Place Virginia High School Cyber Cup',
  ],
  sameAs: [SITE.links.linkedin, SITE.links.github],
}

const organization = {
  '@type': 'Organization',
  '@id': absoluteUrl('/#organization'),
  name: `${SITE.name} Portfolio`,
  url: SITE_URL,
  logo: { '@type': 'ImageObject', url: absoluteUrl('/icon.svg') },
  founder: { '@id': absoluteUrl('/#person') },
  email: SITE.email,
  sameAs: [SITE.links.linkedin, SITE.links.github],
  contactPoint: { '@type': 'ContactPoint', contactType: 'general inquiries', email: SITE.email, url: absoluteUrl('/#contact') },
}

const website = {
  '@type': 'WebSite',
  '@id': absoluteUrl('/#website'),
  url: SITE_URL,
  name: `${SITE.name} Portfolio`,
  description: SITE.description,
  inLanguage: 'en-US',
  publisher: { '@id': absoluteUrl('/#organization') },
  author: { '@id': absoluteUrl('/#person') },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${clash.variable} ${satoshi.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen font-body text-[#eef0f6]">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-black"
        >
          Skip to content
        </a>
        <SmoothScroll>
          <ClientVisuals />
          <KonamiCode />
          <SoundLayer />
          <GlassGlint />
          <Header />
          <main id="main" className="relative min-h-screen">
            {children}
          </main>
          <Footer />
        </SmoothScroll>
        <JsonLd data={{ '@context': 'https://schema.org', '@graph': [person, organization, website] }} />
        <Analytics />
      </body>
    </html>
  )
}
