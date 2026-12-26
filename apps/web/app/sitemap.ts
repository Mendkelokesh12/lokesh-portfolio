import type { MetadataRoute } from 'next'
import { PROJECT_SLUGS, toAbsoluteUrl, WRITING_SLUGS } from '@portfolio/shared'

export const dynamic = 'force-static'

type ChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>

interface Entry {
  enPath: string
  frPath: string
  lastmod: string
  changefreq: ChangeFrequency
  priority: number
}

const LASTMOD = '2026-12-11'

const ENTRIES: Entry[] = [
  { enPath: '/', frPath: '/fr', lastmod: LASTMOD, changefreq: 'weekly', priority: 1.0 },
  { enPath: '/about', frPath: '/fr/about', lastmod: LASTMOD, changefreq: 'monthly', priority: 0.9 },
  { enPath: '/services', frPath: '/fr/services', lastmod: LASTMOD, changefreq: 'monthly', priority: 0.9 },
  { enPath: '/work', frPath: '/fr/work', lastmod: LASTMOD, changefreq: 'monthly', priority: 0.8 },
  ...PROJECT_SLUGS.map((slug): Entry => ({
    enPath: `/work/${slug}`,
    frPath: `/fr/work/${slug}`,
    lastmod: LASTMOD,
    changefreq: 'monthly',
    priority: 0.8,
  })),
  { enPath: '/writings', frPath: '/fr/writings', lastmod: LASTMOD, changefreq: 'monthly', priority: 0.7 },
  ...WRITING_SLUGS.map((slug): Entry => ({
    enPath: `/writings/${slug}`,
    frPath: `/fr/writings/${slug}`,
    lastmod: LASTMOD,
    changefreq: 'monthly',
    priority: 0.7,
  })),
  { enPath: '/audit', frPath: '/fr/audit', lastmod: LASTMOD, changefreq: 'monthly', priority: 0.7 },
]

/** Same 26 URLs with en/fr/x-default hreflang alternates as the old Nitro sitemap route. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ENTRIES.flatMap((entry) => {
    const languages = {
      en: toAbsoluteUrl(entry.enPath),
      fr: toAbsoluteUrl(entry.frPath),
      'x-default': toAbsoluteUrl(entry.enPath),
    }
    return [entry.enPath, entry.frPath].map((path) => ({
      url: toAbsoluteUrl(path),
      lastModified: entry.lastmod,
      changeFrequency: entry.changefreq,
      priority: entry.priority,
      alternates: { languages },
    }))
  })
}
