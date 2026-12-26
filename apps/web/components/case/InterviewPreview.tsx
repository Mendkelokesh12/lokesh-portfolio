import type { CSSProperties } from 'react'
import type { Locale } from '@portfolio/shared'
import styles from './InterviewPreview.module.css'

const BARS = Array.from({ length: 36 }, (_, i) =>
  (0.25 + Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37)) * 0.75).toFixed(2),
)

/** Session mockup. Limits and scoring criteria match interview.exdevx.in; the question is a sample. */
export default function InterviewPreview({ locale }: { locale: Locale }) {
  const t =
    locale === 'fr'
      ? {
          parser: 'Analyse du CV PDF',
          limit: 'PDF textuel, 5 Mo maximum',
          session: 'Session d’entretien IA',
          sample: 'Exemple :',
          question: 'Expliquez une décision technique prise dans l’un de vos projets.',
          answer: 'Réponse à la voix ou au clavier',
          generator: 'Générateur de questions',
          count: 'Cinq questions chronométrées, dont au moins deux sur vos projets.',
          rounds: 'Technique · Comportemental · System design',
          scores: ['Exactitude', 'Pertinence', 'Exhaustivité', 'Communication', 'Assurance'],
        }
      : {
          parser: 'Resume PDF Parser',
          limit: 'Text-based PDF, up to 5 MB',
          session: 'AI Interview Session',
          sample: 'Sample:',
          question: 'Walk me through a technical decision in one of your projects.',
          answer: 'Answer by voice or text',
          generator: 'Question Generator',
          count: 'Five timed questions, at least two about your own projects.',
          rounds: 'Technical · Behavioral · System design',
          scores: ['Accuracy', 'Relevance', 'Completeness', 'Communication', 'Confidence'],
        }

  return (
    <div>
      <div className="flex items-center gap-[6px] py-[10px] px-[14px] border-b border-solid border-border-glass bg-[#151515]">
        <i className="w-[9px] h-[9px] rounded-full bg-[#ffffff2e]" />
        <i className="w-[9px] h-[9px] rounded-full bg-[#ffffff2e]" />
        <i className="w-[9px] h-[9px] rounded-full bg-[#ffffff2e]" />
        <span className="ml-[8px] [font:11px_var(--font-geist-mono,monospace)]">interview.exdevx.in</span>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)] gap-[12px] p-[16px] max-[800px]:grid-cols-[minmax(0,1fr)]">
        <section className="min-w-0 p-[16px] border border-solid border-border-glass rounded-[12px] bg-surface-card text-[12px]">
          <h3 className="m-0 mb-[10px] text-text-primary text-[13px]">{t.parser}</h3>
          <p className="m-0 mb-[10px] [font:11px_var(--font-geist-mono,monospace)]">resume.pdf</p>
          <p className="m-0 mb-[10px]">{t.limit}</p>
          <ul className="flex flex-wrap gap-[6px] m-0 p-0 list-none">
            <li className="py-[2px] px-[9px] border border-solid border-border-glass rounded-[999px]">React</li>
            <li className="py-[2px] px-[9px] border border-solid border-border-glass rounded-[999px]">Node.js</li>
            <li className="py-[2px] px-[9px] border border-solid border-border-glass rounded-[999px]">MongoDB</li>
            <li className="py-[2px] px-[9px] border border-solid border-border-glass rounded-[999px]">Docker</li>
          </ul>
        </section>
        <section className="min-w-0 p-[16px] border border-solid border-border-glass rounded-[12px] bg-surface-card text-[12px] text-center max-[800px]:-order-1">
          <h3 className="m-0 mb-[10px] text-text-primary text-[13px]">{t.session}</h3>
          <div className="flex items-center justify-center gap-[3px] h-[72px] mb-[10px]" aria-hidden="true">
            {BARS.map((h, i) => (
              <i key={i} className={styles.waveBar} style={{ '--h': h, '--i': i } as CSSProperties} />
            ))}
          </div>
          <p className="m-0 mb-[10px]">
            <b className="text-accent">{t.sample}</b> “{t.question}”
          </p>
          <p className="m-0 mb-[10px] [font:11px_var(--font-geist-mono,monospace)]">{t.answer}</p>
        </section>
        <section className="min-w-0 p-[16px] border border-solid border-border-glass rounded-[12px] bg-surface-card text-[12px]">
          <h3 className="m-0 mb-[10px] text-text-primary text-[13px]">{t.generator}</h3>
          <p className="m-0 mb-[10px]">{t.count}</p>
          <p className="m-0 mb-[10px] [font:11px_var(--font-geist-mono,monospace)]">{t.rounds}</p>
          <ul className="m-0 p-0 list-none">
            {t.scores.map((s) => (
              <li
                key={s}
                className="flex justify-between gap-[8px] py-[3px] px-0 border-t border-solid border-[#ffffff0a]"
              >
                {s}
                <span>/10</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
