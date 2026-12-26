import Link from 'next/link'
import { getWritings, type Locale } from '@portfolio/shared'

export default function WritingsIndex({
  locale,
  heading = 'h2',
}: {
  locale: Locale
  heading?: 'h2' | 'h3'
}) {
  const list = Object.values(getWritings(locale))
  const Heading = heading

  return (
    <ul className="m-0 p-0 list-none">
      {list.map((item, i) => (
        <li key={item.slug} className={i > 0 ? '[border-top:var(--hairline)]' : undefined}>
          <Link
            href={`${locale === 'fr' ? '/fr' : ''}/writings/${item.slug}`}
            className="group grid grid-cols-[64px_minmax(0,1fr)] gap-[16px] py-[24px] px-0 text-inherit no-underline"
          >
            <span className="mono">{item.date}</span>
            <span className="block min-w-0">
              <Heading className="m-0 font-display text-[22px] font-semibold tracking-[-0.02em] [transition:color_var(--duration-quick)_ease] group-hover:text-accent">
                {item.title}
              </Heading>
              <span className="mt-[8px] text-[14px] line-clamp-2">{item.intro[0]}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
