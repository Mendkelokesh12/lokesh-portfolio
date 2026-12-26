'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import type { Locale } from '@portfolio/shared'
import SiteDock from '@/components/SiteDock'

export interface NotFoundViewProps {
  statusCode: number
  onRetry?: () => void
}

export default function NotFoundView({ statusCode, onRetry }: NotFoundViewProps) {
  const pathname = usePathname() || '/'
  const router = useRouter()

  const locale: Locale = pathname === '/fr' || pathname.startsWith('/fr/') ? 'fr' : 'en'
  const homePath = locale === 'fr' ? '/fr' : '/'
  const isNotFound = statusCode === 404
  const code = isNotFound ? '404' : String(statusCode || 500)

  function returnHome() {
    if (pathname === homePath && onRetry) {
      onRetry()
    }
    router.push(homePath)
  }

  return (
    <div className="nf-root">
      <main className="min-h-dvh max-w-(--page-max) mx-auto pt-6 px-(--gutter) pb-(--dock-clearance) flex flex-col">
        <Link
          href={homePath}
          className="self-start inline-flex items-center min-h-[44px] text-text-primary font-display font-semibold no-underline"
        >
          Lokesh Mendake
        </Link>

        <section className="my-auto" aria-labelledby="nf-title">
          <p className="m-0 [font:12px_var(--font-geist-mono)] text-accent">
            {locale === 'fr' ? 'ERREUR DE NAVIGATION' : 'NAVIGATION ERROR'}
          </p>
          <p
            className="m-0 font-display text-[clamp(96px,24vw,240px)] font-semibold leading-none tracking-[-0.06em] text-border-subtle"
            aria-hidden="true"
          >
            {code}
          </p>
          <h1 id="nf-title" className="m-0 font-display text-[clamp(28px,5vw,48px)]">
            {isNotFound
              ? locale === 'fr'
                ? 'Cette page est introuvable.'
                : 'This page can’t be found.'
              : locale === 'fr'
                ? 'Un problème est survenu.'
                : 'Something went wrong.'}
          </h1>
          <p className="mt-3 mb-6">
            {isNotFound
              ? locale === 'fr'
                ? 'Cette page semble avoir quitté son orbite.'
                : 'Looks like this page drifted out of orbit.'
              : locale === 'fr'
                ? 'Réessayez ou retournez au portfolio.'
                : 'Try again or head back to the portfolio.'}
          </p>
          <button
            type="button"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 border-0 rounded-full bg-text-primary text-bg font-medium cursor-pointer [transition:transform_var(--duration-press)_var(--ease-out)] active:[transform:scale(var(--scale-press))]"
            onClick={returnHome}
          >
            {locale === 'fr' ? 'Retour au portfolio' : 'Back to the portfolio'}
            <span aria-hidden="true">↗</span>
          </button>
        </section>
      </main>

      <SiteDock locale={locale} activeTab="none" />
    </div>
  )
}
