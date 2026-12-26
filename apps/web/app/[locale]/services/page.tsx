import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ServicesView from '@/components/ServicesView'
import { servicesSeo, isLocale } from '@/lib/pageSeo'
import { buildMetadata, JsonLd } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return buildMetadata(servicesSeo(locale))
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return (
    <>
      <JsonLd schemas={servicesSeo(locale).schemas} />
      <ServicesView locale={locale} />
    </>
  )
}
