/** Single source of truth for URLs, identity and links (used by metadata, JSON-LD, sitemap, llms.txt, UI). */

// The public production domain. (The old default was a password-protected Vercel deployment URL, which
// made every canonical tag point Google at a login page — so the site never got indexed.)
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://atharvdhore.vercel.app').replace(/\/$/, '')

export const SITE = {
  name: 'Atharv Dhore',
  alternateName: ['Anish Dhore', 'Atharv (Anish) Dhore'],
  title: 'Atharv Dhore — Machine Learning, Biomedical Research & Cybersecurity',
  description:
    'Atharv Dhore is a high-school researcher and developer from Aldie, Virginia (Academies of Loudoun, Class of 2028): published biomedical and agricultural research, a 94% IoU U-Net for medical imaging, 1st-place hackathon wins and a top national CyberPatriot ranking.',
  shortDescription: 'Researcher and developer from Aldie, Virginia — machine learning, biomedicine and cybersecurity.',
  locale: 'en_US',
  email: 'anish.dhore@gmail.com',
  phone: '703-814-2433',
  location: 'Aldie, Virginia',
  timezone: 'America/New_York',
  school: 'Lightridge High School',
  links: {
    linkedin: 'https://www.linkedin.com/in/atharv-dhore/',
    github: 'https://github.com/AnishD4',
  },
  resume: '/Atharv_Dhore_Resume.pdf',
  image: '/atharv-dhore.webp',
} as const

export const absoluteUrl = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`

export type Crumb = { name: string; path: string }

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  }
}
