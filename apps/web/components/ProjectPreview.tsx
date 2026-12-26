import type { CSSProperties } from 'react'
import styles from './ProjectPreview.module.css'

const VIEWS: Record<string, { title: string; rows: string[] }> = {
  ssnlc: { title: 'ssnlc.in/admin', rows: ['Admissions inquiry', 'Announcements', 'Important links'] },
  interviewiq: { title: 'InterviewIQ.AI', rows: ['resume.pdf', 'Job description', 'Interview questions'] },
  kisanpool: { title: 'KisanPool', rows: ['Produce pickup', 'Verified vehicle', 'Shared trip'] },
  photostudio: { title: 'Photo Studio', rows: ['Upload', 'Cloudflare R2', 'Cloud Firestore'] },
  'vps-infra': { title: '~/vps', rows: ['docker compose up -d', 'traefik: routes', 'TLS: Let’s Encrypt'] },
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
