import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

// Only real, indexable URLs (fragments like /#projects are the same document to Google).
export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date('2026-12-27')
  return [
    { url: SITE_URL, lastModified: updated, changeFrequency: 'monthly', priority: 1, images: [`${SITE_URL}/atharv-dhore.webp`] },
    { url: `${SITE_URL}/Atharv_Dhore_Resume.pdf`, lastModified: updated, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/privacy`, lastModified: updated, changeFrequency: 'yearly', priority: 0.3 },
  ]
}
