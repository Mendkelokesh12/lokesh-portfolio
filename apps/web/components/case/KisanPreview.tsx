import type { Locale } from '@portfolio/shared'
import ClientOnly from '../ClientOnly'
import KisanPoolTopology3D from '../three/cases/KisanPoolTopology3D'

export default function KisanPreview({ locale }: { locale: Locale }) {
  const t =
    locale === 'fr'
      ? {
          illustrative: 'Réseau illustratif',
          route: 'Trajet partagé',
          pooled: 'Mutualisé',
          match: 'Véhicules vérifiés à proximité',
          live: 'En direct',
          split: 'Partage des coûts 60/40',
          payment: 'Paiement',
          vehicle: 'Véhicule',
          verified: 'Vérifié (KYC)',
          trip: 'Trajet',
          tracked: 'Suivi en direct',
          payout: 'Versement',
          onDelivery: 'À la livraison',
        }
      : {
          illustrative: 'Illustrative network',
          route: 'Shared route',
          pooled: 'Pooled',
          match: 'Nearby verified vehicles',
          live: 'Live',
          split: '60/40 cost split',
          payment: 'Payment',
          vehicle: 'Vehicle',
          verified: 'KYC verified',
          trip: 'Trip',
          tracked: 'Tracked live',
          payout: 'Payout',
          onDelivery: 'On delivery',
        }

  const rowClass =
    'flex justify-between gap-[8px] m-0 py-[6px] px-0 border-b border-solid border-[#ffffff0a]'

  return (
    <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] max-[800px]:grid-cols-[minmax(0,1fr)]">
      <div className="relative h-[420px] border-r border-solid border-border-glass max-[800px]:h-[280px] max-[800px]:border-r-0 max-[800px]:border-b max-[800px]:border-border-glass">
        <ClientOnly>
          <KisanPoolTopology3D locale={locale} />
        </ClientOnly>
        <p className="absolute z-[1] top-[14px] left-[14px] m-0 py-[8px] px-[12px] border border-solid border-border-glass rounded-[10px] bg-[rgb(11_11_11/0.86)] text-[12px] leading-[1.6] pointer-events-none">
          <b className="text-text-primary">{t.route}</b>{' '}
          <span className="text-status-success">● {t.pooled}</span>
        </p>
        <p className="absolute z-[1] bottom-[30px] left-[14px] m-0 py-[8px] px-[12px] border border-solid border-border-glass rounded-[10px] bg-[rgb(11_11_11/0.86)] text-[12px] leading-[1.6] pointer-events-none max-[480px]:hidden">
          <b className="block text-text-primary">Kopargaon</b>
          {t.match}
          <br />
          {t.split}
        </p>
        <span className="absolute bottom-[10px] left-[14px] [font:10px_var(--font-geist-mono,monospace)] text-text-dim">
          {t.illustrative}
        </span>
      </div>
      <div className="flex flex-col items-center justify-center gap-[14px] py-[20px] px-[16px]">
        <div className="w-[min(100%,250px)] pt-[16px] px-[12px] pb-[14px] border-[6px] border-solid border-[#1d1d1d] rounded-[32px] bg-[#0d1116] text-[11px]">
          <p className="flex justify-between mt-0 mx-[4px] mb-[10px] text-text-primary">
            <b>KisanPool</b>
            <span className="text-status-success">● {t.live}</span>
          </p>
          <div className="p-[12px] border border-solid border-border-glass rounded-[14px] bg-surface-card">
            <p className="m-0 mb-[10px] text-text-primary font-semibold">{t.split}</p>
            <div className="flex gap-[2px] h-[8px] overflow-hidden rounded-[999px]" aria-hidden="true">
              <i className="flex-[6] bg-accent" />
              <i className="flex-[4] bg-status-success" />
            </div>
            <p className={rowClass}>
              <span>60%</span>
              <span className="text-text-primary">40%</span>
            </p>
            <p className={rowClass}>
              <span>{t.payment}</span>
              <span className="text-text-primary">Razorpay</span>
            </p>
            <p className={rowClass}>
              <span>{t.vehicle}</span>
              <span className="text-text-primary">{t.verified}</span>
            </p>
            <p className={rowClass}>
              <span>{t.trip}</span>
              <span className="text-text-primary">{t.tracked}</span>
            </p>
            <p className={rowClass}>
              <span>{t.payout}</span>
              <span className="text-text-primary">{t.onDelivery}</span>
            </p>
          </div>
        </div>
        <p className="m-0 py-[6px] px-[10px] border border-solid border-[rgb(74_222_128/0.4)] rounded-[8px] text-status-success [font:10px_var(--font-geist-mono,monospace)] text-center">
          BEST SOLUTION · SMART KOPARGAON 2026
        </p>
      </div>
    </div>
  )
}
