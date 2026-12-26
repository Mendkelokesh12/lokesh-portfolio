import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { WRITING_SLUGS } from '@portfolio/shared'
import WritingView from '@/components/WritingView'
import { isLocale, isWritingSlug, LOCALES, writingDetailSeo } from '@/lib/pageSeo'
import { buildMetadata, JsonLd } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => WRITING_SLUGS.map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale) || !isWritingSlug(locale, slug)) return {}
  return buildMetadata(writingDetailSeo(locale, slug))
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale) || !isWritingSlug(locale, slug)) notFound()
  return (
    <>
      <JsonLd schemas={writingDetailSeo(locale, slug).schemas} />
      <WritingView locale={locale} slug={slug} />
    </>
  )
}
