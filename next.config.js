/** @type {import('next').NextConfig} */

const LINKEDIN = 'https://www.linkedin.com/in/atharv-dhore/'
const GITHUB = 'https://github.com/AnishD4'
const RESUME = '/Atharv_Dhore_Resume.pdf'

// Permanent (301) redirects: friendly short links + legacy/common paths.
const redirects301 = [
  ['/home', '/'],
  ['/index', '/'],
  ['/index.html', '/'],
  ['/about', '/#about'],
  ['/projects', '/#work'],
  ['/work', '/#work'],
  ['/publications', '/#research'],
  ['/papers', '/#research'],
  ['/skills', '/#skills'],
  ['/education', '/#education'],
  ['/leadership', '/#leadership'],
  ['/llm.txt', '/llms.txt'],
  ['/research', '/#research'],
  ['/experience', '/#experience'],
  ['/achievements', '/#honors'],
  ['/honors', '/#honors'],
  ['/contact', '/#contact'],
  ['/resume', RESUME],
  ['/cv', RESUME],
  ['/anish.png', '/atharv-dhore.webp'],
  ['/profile.webp', '/atharv-dhore.webp'],
  ['/privacy-policy', '/privacy'],
  ['/gaang', '/journal'],
  ['/ctf', '/journal'],
  ['/linkedin', LINKEDIN],
  ['/github', GITHUB],
].map(([source, destination]) => ({ source, destination, statusCode: 301 }))

const nextConfig = {
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async redirects() {
    return redirects301
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        // long-lived caching for static media in /public
        source: '/:file(.*\.(?:webp|png|jpg|svg|pdf|docx))',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }],
      },
    ]
  },
}

module.exports = nextConfig
