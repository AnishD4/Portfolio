import type { Metadata } from 'next'
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/ThemeProvider'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import SmoothScroll from '@/components/SmoothScroll'
import LoadingScreen from '@/components/ui/LoadingScreen'
import KonamiCode from '@/components/ui/KonamiCode'
import CustomCursor from '@/components/ui/CustomCursor'

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-display', display: 'swap' })
const inter = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL('https://portfolio-anishd4s-projects.vercel.app'),
  title: {
    default: 'Atharv Dhore | AI Researcher & Full-Stack Developer',
    template: '%s | Atharv Dhore',
  },
  description: 'High school AI researcher, hackathon champion, and full-stack developer from Northern Virginia. Specializing in machine learning, computational biology, and cybersecurity. 1st place hackathons, Top 5% National Cyber Skyline.',
  keywords: [
    'Atharv Dhore', 'AI researcher', 'machine learning', 'computational biology',
    'cybersecurity', 'full-stack developer', 'Northern Virginia', 'Lightridge High School',
    'hackathon', 'Next.js', 'React', 'hantavirus research', 'deep learning',
  ],
  authors: [{ name: 'Atharv Dhore', url: 'https://portfolio-anishd4s-projects.vercel.app' }],
  creator: 'Atharv Dhore',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://portfolio-anishd4s-projects.vercel.app',
    title: 'Atharv Dhore | AI Researcher & Developer',
    description: '4.0 GPA high school student building AI systems, winning hackathons, and publishing biomedical research.',
    siteName: 'Atharv Dhore Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Atharv Dhore | AI Researcher & Developer',
    description: 'High school AI researcher & hackathon champion from Northern Virginia.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: { google: 'your-google-verification-code' },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
        <ThemeProvider>
          <SmoothScroll>
            <LoadingScreen />
            <KonamiCode />
            <CustomCursor />
            <Header />
            <main className="min-h-screen">
              {children}
            </main>
            <Footer />
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  '@context': 'https://schema.org',
                  '@type': 'Person',
                  name: 'Atharv Dhore',
                  url: 'https://portfolio-anishd4s-projects.vercel.app',
                  jobTitle: 'AI Researcher & Full-Stack Developer',
                  description: 'High school student specializing in AI, cybersecurity, and computational biology',
                  alumniOf: { '@type': 'EducationalOrganization', name: 'Lightridge High School' },
                  knowsAbout: ['Machine Learning', 'Cybersecurity', 'Computational Biology', 'React', 'Next.js', 'Python'],
                  award: ['1st Place Spark Sphere Hackathon', '1st Place Magic Mind Hackathon', 'Top 5% National Cyber Skyline', '1st Place Virginia High School Cyber Cup'],
                }),
              }}
            />
          </SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  )
}

