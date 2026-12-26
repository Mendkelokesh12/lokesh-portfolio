import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PROJECT_SLUGS } from '@portfolio/shared'
import WorkDetailView from '@/components/WorkDetailView'
import { isLocale, isProjectSlug, LOCALES, workDetailSeo } from '@/lib/pageSeo'
import { buildMetadata, JsonLd } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => PROJECT_SLUGS.map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale) || !isProjectSlug(slug)) return {}
  return buildMetadata(workDetailSeo(locale, slug))
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale) || !isProjectSlug(slug)) notFound()
  return (
    <>
      <JsonLd schemas={workDetailSeo(locale, slug).schemas} />
      <WorkDetailView locale={locale} slug={slug} />
    </>
  )
}
