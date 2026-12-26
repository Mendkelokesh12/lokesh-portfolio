import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AboutView from '@/components/AboutView'
import { aboutSeo, isLocale } from '@/lib/pageSeo'
import { buildMetadata, JsonLd } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return buildMetadata(aboutSeo(locale))
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return (
    <>
      <JsonLd schemas={aboutSeo(locale).schemas} />
      <AboutView locale={locale} />
    </>
  )
}
