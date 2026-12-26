import type { Locale } from '@portfolio/shared'
import ClientOnly from '../ClientOnly'
import CdnFlow3D from '../three/cases/CdnFlow3D'

const TILES: ReadonlyArray<readonly [string, string, string]> = [
  ['#25344a', '#0f141d', 'R2'],
  ['#3a3044', '#141017', 'R2'],
  ['#1f3b3a', '#0d1514', 'CDN'],
  ['#45382c', '#17120e', 'R2'],
  ['#2c3a2a', '#10150f', 'CDN'],
  ['#233a52', '#0c141d', 'R2'],
  ['#42303a', '#160f13', 'CDN'],
  ['#303640', '#101216', 'R2'],
]

/** Gallery and cache panel are illustrative: no client photos or measured traffic figures. */
export default function PhotoPreview({ locale }: { locale: Locale }) {
  const fr = locale === 'fr'
  const rows = fr
    ? [
        ['Métadonnées', 'Cloud Firestore'],
        ['Fichiers', 'Cloudflare R2'],
        ['Diffusion', 'Cache CDN'],
        ['Images', 'Responsives'],
      ]
    : [
        ['Metadata', 'Cloud Firestore'],
        ['Files', 'Cloudflare R2'],
        ['Delivery', 'CDN cache'],
        ['Images', 'Responsive'],
      ]

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] gap-[14px] p-[16px] max-[800px]:grid-cols-[minmax(0,1fr)]">
        <div className="grid grid-cols-4 gap-[8px]" aria-hidden="true">
          {TILES.map((tile, i) => (
            <span
              key={i}
              className="relative min-h-[96px] max-[800px]:min-h-[64px] overflow-hidden border border-solid border-border-glass rounded-[8px]"
              style={{ background: `radial-gradient(circle at 30% 25%, ${tile[0]}, ${tile[1]} 75%)` }}
            >
              <b className="absolute top-[6px] left-[6px] py-[1px] px-[6px] rounded-[4px] bg-[#0b0b0bb3] [font:10px_var(--font-geist-mono,monospace)]">
                {tile[2]}
              </b>
            </span>
          ))}
        </div>
        <section className="min-w-0 p-[14px] border border-solid border-accent rounded-[12px] bg-surface-card [font:11px_var(--font-geist-mono,monospace)]">
          <h3 className="m-0 mb-[8px] text-accent [font:600_11px_var(--font-geist-mono,monospace)] tracking-[0.08em] uppercase">
            {fr ? 'Télémétrie du cache CDN' : 'CDN Edge Cache Telemetry'}
          </h3>
          <svg
            className="block w-full h-[56px] mb-[8px]"
            viewBox="0 0 240 70"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polyline
              className="fill-none stroke-accent stroke-[1.5]"
              vectorEffect="non-scaling-stroke"
              points="0,56 30,44 60,50 90,34 120,42 150,24 180,32 210,16 240,10"
            />
          </svg>
          <dl className="m-0">
            {rows.map((row) => (
              <div
                key={row[0]}
                className="flex justify-between gap-[8px] py-[5px] px-0 border-t border-solid border-[#ffffff0a]"
              >
                <dt>{row[0]}</dt>
                <dd className="m-0 text-text-primary text-right">{row[1]}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-[8px] mb-0 mx-0 text-text-dim text-[10px]">
            {fr
              ? 'Aperçu illustratif, pas des mesures réelles'
              : 'Illustrative preview, not live measurements'}
          </p>
        </section>
      </div>
      <div className="h-[170px] border-t border-solid border-border-glass">
        <ClientOnly>
          <CdnFlow3D locale={locale} />
        </ClientOnly>
      </div>
    </div>
  )
}
