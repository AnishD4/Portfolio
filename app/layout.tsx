import type { Metadata, Viewport } from 'next'
import { Instrument_Serif, JetBrains_Mono } from 'next/font/google'
import localFont from 'next/font/local'
import './globals.css'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import SmoothScroll from '@/components/SmoothScroll'
import KonamiCode from '@/components/ui/KonamiCode'
import MusicPlayer from '@/components/ui/MusicPlayer'
import ClientVisuals from '@/components/visuals/ClientVisuals'
import Preloader, { PRELOAD_SCRIPT } from '@/components/visuals/Preloader'
import SoundLayer from '@/components/effects/SoundLayer'
import Analytics from '@/components/Analytics'
import JsonLd from '@/components/seo/JsonLd'
import { SITE, SITE_URL, absoluteUrl } from '@/lib/site'
import { honors, publications } from '@/lib/content'

// Instrument Serif (OFL) for display, Satoshi (Fontshare, self-hosted — see scripts/fetch-fonts.mjs) for text
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' })
const satoshi = localFont({ src: './fonts/Satoshi-Variable.woff2', weight: '300 900', variable: '--font-body', display: 'swap' })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: `${SITE.name} Portfolio`,
  keywords: [
    'Atharv Dhore', 'Anish Dhore', 'Atharv Dhore portfolio', 'machine learning', 'medical imaging', 'U-Net',
    'computational biology', 'cybersecurity', 'CyberPatriot', 'Aldie Virginia', 'Lightridge High School',
    'Academies of Loudoun', 'hantavirus research', 'Ang-1 Tie2', 'Virginia Tech Governor\'s School', 'hackathon',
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
  themeColor: '#070a12',
  colorScheme: 'dark',
}

const person = {
  '@type': 'Person',
  '@id': absoluteUrl('/#person'),
  name: SITE.name,
  alternateName: SITE.alternateName,
  givenName: 'Atharv',
  familyName: 'Dhore',
  url: SITE_URL,
  image: absoluteUrl(SITE.image),
  email: `mailto:${SITE.email}`,
  jobTitle: 'Student Researcher & Developer',
  description: SITE.shortDescription,
  address: { '@type': 'PostalAddress', addressLocality: 'Aldie', addressRegion: 'VA', addressCountry: 'US' },
  affiliation: [
    { '@type': 'HighSchool', name: SITE.school, address: { '@type': 'PostalAddress', addressLocality: 'Aldie', addressRegion: 'VA' } },
    { '@type': 'EducationalOrganization', name: 'Academies of Loudoun' },
  ],
  knowsAbout: ['Machine Learning', 'Medical Image Segmentation', 'Computational Biology', 'Cybersecurity', 'Virology', 'Python', 'React'],
  award: honors.flatMap((g) => g.items.map((h) => `${h.rank} — ${h.title}`)),
  sameAs: [SITE.links.linkedin, SITE.links.github],
}

const articles = publications.map((p, i) => ({
  '@type': 'ScholarlyArticle',
  '@id': absoluteUrl(`/#publication-${i + 1}`),
  headline: p.title.length > 110 ? `${p.title.slice(0, 107)}…` : p.title,
  name: p.title,
  abstract: p.summary,
  datePublished: p.year,
  author: { '@id': absoluteUrl('/#person') },
  publisher: { '@type': 'Organization', name: p.venue.split(' · ')[0].replace(/,.*$/, '') },
  url: p.link.href,
  sameAs: p.link.href,
}))

const profilePage = {
  '@type': 'ProfilePage',
  '@id': absoluteUrl('/#profile'),
  url: SITE_URL,
  name: SITE.title,
  mainEntity: { '@id': absoluteUrl('/#person') },
  dateModified: '2026-12-27',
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
    <html lang="en" suppressHydrationWarning className={`dark ${serif.variable} ${satoshi.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen font-body text-paper">
        <script dangerouslySetInnerHTML={{ __html: PRELOAD_SCRIPT }} />
        <Preloader />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-black"
        >
          Skip to content
        </a>
        <SmoothScroll>
          <ClientVisuals />
          <KonamiCode />
          <MusicPlayer />
          <SoundLayer />
          <Header />
          <main id="main" className="relative min-h-screen">
            {children}
          </main>
          <Footer />
        </SmoothScroll>
        <JsonLd data={{ '@context': 'https://schema.org', '@graph': [profilePage, person, organization, website, ...articles] }} />
        <Analytics />
      </body>
    </html>
  )
}
