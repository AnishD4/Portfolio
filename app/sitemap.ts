import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

// Only real, indexable URLs (fragments like /#projects are the same document to Google).
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: 'monthly', priority: 1, images: [`${SITE_URL}/atharv-dhore.webp`] },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ]
}
