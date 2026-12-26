import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import WritingsRows from '@/components/field/WritingsRows'
import { writingsListSeo, isLocale } from '@/lib/pageSeo'
import { buildMetadata, JsonLd } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return buildMetadata(writingsListSeo(locale))
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return (
    <>
      <JsonLd schemas={writingsListSeo(locale).schemas} />
      <WritingsRows locale={locale} />
    </>
  )
}
