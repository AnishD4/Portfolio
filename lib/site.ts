/** Single source of truth for URLs, identity and links (used by metadata, JSON-LD, sitemap, UI). */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://portfolio-anishd4s-projects.vercel.app').replace(/\/$/, '')

export const SITE = {
  name: 'Atharv Dhore',
  title: 'Atharv Dhore — AI Researcher & Full-Stack Developer',
  description:
    'Atharv Dhore is a high-school AI researcher, hackathon champion and full-stack developer from Northern Virginia — building machine-learning systems, publishing biomedical research and competing in cybersecurity.',
  shortDescription: 'High-school AI researcher, hackathon champion & full-stack developer from Northern Virginia.',
  locale: 'en_US',
  email: 'anish.dhore@gmail.com',
  phone: '703-814-2433',
  location: 'Northern Virginia, USA',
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
