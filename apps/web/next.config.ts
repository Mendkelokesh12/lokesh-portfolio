import type { NextConfig } from 'next'

const htmlHeaders = [
  { key: 'cache-control', value: 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400' },
  { key: 'x-content-type-options', value: 'nosniff' },
  { key: 'x-frame-options', value: 'SAMEORIGIN' },
  { key: 'referrer-policy', value: 'strict-origin-when-cross-origin' },
  { key: 'cross-origin-opener-policy', value: 'same-origin' },
]

const HTML_ROUTES = [
  '/',
  '/fr',
  '/about',
  '/fr/about',
  '/services',
  '/fr/services',
  '/work',
  '/work/:slug',
  '/fr/work',
  '/fr/work/:slug',
  '/audit',
  '/fr/audit',
  '/writings',
  '/writings/:slug',
  '/fr/writings',
  '/fr/writings/:slug',
]

// Where the NestJS API lives. The browser always calls same-origin /api/*;
// Next.js proxies it here (dev: local Nest on :4000, prod: the separate API host).
const API_URL = (process.env.API_URL || 'http://localhost:4000').replace(/\/+$/, '')

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  compress: true,
  transpilePackages: ['@portfolio/shared'],
  experimental: {
    optimizePackageImports: ['gsap', 'three'],
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }]
  },
  async headers() {
    return [
      ...HTML_ROUTES.map((source) => ({ source, headers: htmlHeaders })),
      {
        source: '/artwork/:file*',
        headers: [{ key: 'cache-control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/llms.txt',
        headers: [
          { key: 'cache-control', value: 'public, max-age=3600' },
          { key: 'content-type', value: 'text/plain; charset=utf-8' },
        ],
      },
      {
        source: '/robots.txt',
        headers: [
          { key: 'cache-control', value: 'public, max-age=3600' },
          { key: 'content-type', value: 'text/plain; charset=utf-8' },
        ],
      },
      {
        source: '/sitemap.xml',
        headers: [{ key: 'cache-control', value: 'public, max-age=3600' }],
      },
      { source: '/og-image.png', headers: [{ key: 'cache-control', value: 'public, max-age=86400' }] },
      { source: '/favicon.ico', headers: [{ key: 'cache-control', value: 'public, max-age=86400' }] },
    ]
  },
}

export default nextConfig
