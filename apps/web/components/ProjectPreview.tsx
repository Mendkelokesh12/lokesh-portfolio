import type { CSSProperties } from 'react'
import styles from './ProjectPreview.module.css'

const VIEWS: Record<string, { title: string; rows: string[] }> = {
  'mossmed-ai': {
    title: 'mossmed-ai.com',
    rows: ['Store encrypted health records', 'Zoom video consultations', 'Easy booking, zero time waste'],
  },
  'moss-ai-mapper': {
    title: 'moss-ai-mapper.com',
    rows: ['AI-powered schema & column mapping', 'Interactive ER diagrams & validation', 'One-click SQL, PDF & Excel export'],
  },
  'dermatological-ai': {
    title: 'Dermatological-Detection-AI',
    rows: ['Instant skin photo upload & prediction', 'Classifies 9 skin-condition categories', 'Built-in skin-health information pages'],
  },
}

/** A small faux product surface per project: a few real strings, one motion. */
export default function ProjectPreview({ slug }: { slug: string }) {
  const view = VIEWS[slug] ?? { title: slug, rows: [] }

  return (
    <div
      className="pv w-full overflow-hidden border border-solid border-border-glass border-b-0 rounded-t-[10px] bg-bg [font:12px_var(--font-geist-mono)]"
      aria-hidden="true"
    >
      <div className="flex items-center gap-[6px] py-[10px] px-[12px] [border-bottom:var(--hairline)] text-text-muted">
        <i className="w-[7px] h-[7px] rounded-full bg-border-glass-mid" />
        <i className="w-[7px] h-[7px] rounded-full bg-border-glass-mid" />
        <i className="w-[7px] h-[7px] rounded-full bg-border-glass-mid" />
        <span className="ml-[6px] overflow-hidden whitespace-nowrap text-ellipsis">{view.title}</span>
      </div>
      <ul className="m-0 pt-[8px] px-[12px] pb-[16px] list-none">
        {view.rows.map((row, i) => (
          <li
            key={row}
            className="flex items-center gap-[10px] py-[7px] px-0 text-text-soft whitespace-nowrap"
            style={{ '--i': i } as CSSProperties}
          >
            <span className={`flex-none w-[8px] h-[8px] rounded-[2px] bg-accent opacity-30 ${styles.mark}`} />
            {row}
          </li>
        ))}
      </ul>
    </div>
  )
}
