import type { Metadata } from 'next'
import {
  OG_IMAGE_URL,
  SITE_NAME,
  SITE_URL,
  type SeoHeadInput,
  toAbsoluteUrl,
} from '@portfolio/shared'

const OG_ALT = 'Lokesh Mendake — Full-Stack Developer & Computer Engineering Student'

/** Next.js Metadata equivalent of the Nuxt `buildSeoHead()` output. */
export function buildMetadata(input: SeoHeadInput): Metadata {
  const canonical = toAbsoluteUrl(input.path)
  const languages: Record<string, string> = {}
  if (input.alternateEnPath && input.alternateFrPath) {
    const en = toAbsoluteUrl(input.alternateEnPath)
    languages.en = en
    languages.fr = toAbsoluteUrl(input.alternateFrPath)
    languages['x-default'] = en
  }

  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: input.title },
    description: input.description,
    robots: input.robots || 'index, follow, max-image-preview:large',
    authors: [{ name: 'Lokesh Mendake' }],
    alternates: { canonical, languages },
    openGraph: {
      type: input.ogType || 'website',
      siteName: SITE_NAME,
      title: input.title,
      description: input.description,
      url: canonical,
      locale: input.locale === 'fr' ? 'fr_FR' : 'en_US',
      alternateLocale: input.locale === 'fr' ? 'en_US' : 'fr_FR',
      images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, type: 'image/png', alt: OG_ALT }],
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [{ url: OG_IMAGE_URL, alt: OG_ALT }],
    },
  }
}

/** One JSON-LD `@graph` script per page (same output as the Nuxt `ld-json` head script). */
export function JsonLd({ schemas }: { schemas?: SeoHeadInput['schemas'] }) {
  if (!schemas || schemas.length === 0) return null
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': schemas }).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
