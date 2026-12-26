import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import WorkListView from '@/components/WorkListView'
import { workListSeo, isLocale } from '@/lib/pageSeo'
import { buildMetadata, JsonLd } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return buildMetadata(workListSeo(locale))
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return (
    <>
      <JsonLd schemas={workListSeo(locale).schemas} />
      <WorkListView locale={locale} />
    </>
  )
}
