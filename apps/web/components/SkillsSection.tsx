'use client'

import type { CSSProperties, PointerEvent } from 'react'
import type { Locale } from '@portfolio/shared'
import { prefersReducedMotion } from '@/lib/motion'
import { SKILL_VISUALS } from './SkillIcons'
import styles from './SkillsSection.module.css'

interface SkillGroup {
  num: string
  en: string
  fr: string
  items: string[]
}

const SKILL_GROUPS: SkillGroup[] = [
  {
    num: '01',
    en: 'Languages',
    fr: 'Langages',
    items: ['Python', 'TypeScript', 'JavaScript'],
  },
  {
    num: '02',
    en: 'Frameworks',
    fr: 'Frameworks',
    items: ['React', 'Next.js', 'Node.js', 'Express.js', 'FastAPI'],
  },
  {
    num: '03',
    en: 'Databases',
    fr: 'Bases de données',
    items: ['PostgreSQL', 'MySQL', 'Redis', 'DynamoDB', 'Prisma'],
  },
  {
    num: '04',
    en: 'Cloud & DevOps',
    fr: 'Cloud & DevOps',
    items: ['AWS', 'Docker', 'Terraform', 'CI/CD', 'Jenkins', 'Git', 'GitHub Actions', 'S3'],
  },
  {
    num: '05',
    en: 'AI/ML',
    fr: 'IA / ML',
    items: ['LLM APIs', 'LangGraph', 'Agentic AI', 'Gen AI', 'RAG pipelines', 'Vector embeddings', 'Semantic search'],
  },
]

export default function SkillsSection({ locale }: { locale: Locale }) {
  const fr = locale === 'fr'

  function onCardMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  return (
    <div
      className="grid grid-cols-6 gap-4 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1"
      data-reveal-stagger
    >
      {SKILL_GROUPS.map((group, idx) => (
        <div
          key={group.en}
          onPointerMove={onCardMove}
          className={`glass ${styles.card} flex flex-col gap-4 p-6 ${
            idx < 3
              ? 'col-span-2 max-[900px]:col-span-1'
              : 'col-span-3 max-[900px]:col-span-1'
          }`}
        >
          <div className="relative z-[1] flex items-center justify-between gap-2 pb-3 [border-bottom:var(--hairline)]">
            <div className="flex items-center gap-2.5">
              <span className="inline-grid place-items-center w-6 h-6 rounded-[6px] border border-solid border-phosphor-outline bg-[#78beff12] font-geist-mono text-[11px] text-accent">
                {group.num}
              </span>
              <h3 className="m-0 font-display text-[19px] font-semibold tracking-[-0.02em] text-text-primary">
                {fr ? group.fr : group.en}
              </h3>
            </div>
            <span className="mono text-[11px] text-text-dim">
              {String(group.items.length).padStart(2, '0')}
            </span>
          </div>
          <ul className="relative z-[1] m-0 p-0 list-none flex flex-wrap gap-2">
            {group.items.map((skill) => {
              const visual = SKILL_VISUALS[skill]
              return (
                <li
                  key={skill}
                  className={styles.pill}
                  style={visual ? ({ '--pill-accent': visual.color } as CSSProperties) : undefined}
                >
                  {visual && <span className={styles.pillIcon}>{visual.icon}</span>}
                  <span>{skill}</span>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}
