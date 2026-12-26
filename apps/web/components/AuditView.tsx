import type { Locale } from '@portfolio/shared'
import ClientOnly from '@/components/ClientOnly'
import FreeAuditForm from '@/components/FreeAuditForm'
import SiteDock from '@/components/SiteDock'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'
import ThreeAmbientGrid from '@/components/three/AmbientGrid'

export default function AuditView({ locale }: { locale: Locale }) {
  return (
    <div className="app-root">
      <SiteHeader locale={locale} />
      <main className="page">
        <div className="relative">
          <div
            className="pointer-events-none absolute top-0 bottom-0 left-[calc(50%-50vw)] w-screen"
            aria-hidden="true"
          >
            <ClientOnly>
              <ThreeAmbientGrid />
            </ClientOnly>
          </div>
          <FreeAuditForm locale={locale} />
        </div>
        <SiteFooter locale={locale} />
      </main>

      <SiteDock locale={locale} activeTab="contact" />
    </div>
  )
}
