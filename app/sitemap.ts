import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://portfolio-anishd4s-projects.vercel.app',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: 'https://portfolio-anishd4s-projects.vercel.app/#projects',
      lastModified: new Date(),
      priority: 0.9,
    },
    {
      url: 'https://portfolio-anishd4s-projects.vercel.app/#research',
      lastModified: new Date(),
      priority: 0.8,
    },
    {
      url: 'https://portfolio-anishd4s-projects.vercel.app/#achievements',
      lastModified: new Date(),
      priority: 0.8,
    },
  ]
}

