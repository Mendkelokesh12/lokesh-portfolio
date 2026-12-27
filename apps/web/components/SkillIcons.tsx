import type { ReactNode } from 'react'

export interface SkillVisual {
  color: string
  icon: ReactNode
}

const S = { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true as const }

/** Lightweight inline SVG marks + brand accent colors for every skill pill. */
export const SKILL_VISUALS: Record<string, SkillVisual> = {
  Python: {
    color: '#3776ab',
    icon: (
      <svg {...S}>
        <path d="M12 2c-3.3 0-3 1.4-3 1.4V5h6v1H7.5S4 5.6 4 9.5s3 3.8 3 3.8h1.8v-2.1s-.1-2.7 2.7-2.7h4.3s2.5 0 2.5-2.4V3.9S18.7 2 12 2Zm-1.8 1.5a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z" fill="#3776ab" />
        <path d="M12 22c3.3 0 3-1.4 3-1.4V19H9v-1h7.5s3.5.4 3.5-3.5-3-3.8-3-3.8h-1.8v2.1s.1 2.7-2.7 2.7H8.2s-2.5 0-2.5 2.4v2.2S5.3 22 12 22Zm1.8-1.5a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z" fill="#ffd43b" />
      </svg>
    ),
  },
  TypeScript: {
    color: '#3178c6',
    icon: (
      <svg {...S}>
        <rect x="2" y="2" width="20" height="20" rx="3" fill="#3178c6" />
        <path d="M6.5 11.2h5.2v1.6H9.9v6.2H8.2v-6.2H6.5v-1.6Zm6.6 5.9c.5.4 1.2.6 2 .6.9 0 1.4-.3 1.4-.9 0-.5-.4-.8-1.5-1.1-1.5-.4-2.3-1-2.3-2.2 0-1.3 1.1-2.3 2.8-2.3 1 0 1.8.2 2.4.6l-.5 1.4c-.5-.3-1.1-.5-1.8-.5-.8 0-1.2.3-1.2.8 0 .5.4.7 1.6 1.1 1.5.4 2.2 1.1 2.2 2.2 0 1.4-1.1 2.4-3.1 2.4-1.1 0-2.1-.3-2.7-.8l.7-1.3Z" fill="#fff" />
      </svg>
    ),
  },
  JavaScript: {
    color: '#f7df1e',
    icon: (
      <svg {...S}>
        <rect x="2" y="2" width="20" height="20" rx="3" fill="#f7df1e" />
        <path d="M11.6 16.5c0 1.7-1 2.6-2.6 2.6-.9 0-1.6-.3-2.1-.8l.9-1.3c.3.3.7.5 1.1.5.6 0 .9-.3.9-1.1v-5.2h1.8v5.3Zm2.2.7c.5.4 1.3.7 2.2.7.9 0 1.4-.3 1.4-.9 0-.5-.4-.8-1.5-1.1-1.5-.4-2.3-1-2.3-2.2 0-1.4 1.1-2.4 2.9-2.4 1 0 1.8.2 2.4.6l-.5 1.4c-.5-.3-1.1-.5-1.8-.5-.8 0-1.2.3-1.2.8 0 .5.4.7 1.6 1.1 1.5.4 2.2 1.1 2.2 2.2 0 1.4-1.1 2.4-3.1 2.4-1.1 0-2.1-.3-2.8-.8l.5-1.3Z" fill="#111" />
      </svg>
    ),
  },
  React: {
    color: '#61dafb',
    icon: (
      <svg {...S}>
        <circle cx="12" cy="12" r="2.2" fill="#61dafb" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61dafb" strokeWidth="1.5" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61dafb" strokeWidth="1.5" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61dafb" strokeWidth="1.5" transform="rotate(120 12 12)" />
      </svg>
    ),
  },
  'Next.js': {
    color: '#ffffff',
    icon: (
      <svg {...S}>
        <circle cx="12" cy="12" r="9.5" stroke="#fafafa" strokeWidth="1.6" />
        <path d="M8.5 16V8.5l8.3 10.6M15.5 8.5v5" stroke="#fafafa" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  'Node.js': {
    color: '#5fa04e',
    icon: (
      <svg {...S}>
        <path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z" stroke="#5fa04e" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M9.5 15V9.5l5 5.5V9.5" stroke="#5fa04e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  'Express.js': {
    color: '#d4d4d4',
    icon: (
      <svg {...S}>
        <path d="M3.5 12h7M3.5 8h7M3.5 16h7M14 8l6.5 8M20.5 8L14 16" stroke="#d4d4d4" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  FastAPI: {
    color: '#009688',
    icon: (
      <svg {...S}>
        <circle cx="12" cy="12" r="9.5" fill="#009688" fillOpacity="0.18" stroke="#009688" strokeWidth="1.6" />
        <path d="M13 6.5 8.5 13h3.5l-1 4.5 4.5-6.5H12l1-4.5Z" fill="#009688" />
      </svg>
    ),
  },
  PostgreSQL: {
    color: '#4169e1',
    icon: (
      <svg {...S}>
        <ellipse cx="12" cy="6.5" rx="7.5" ry="3" stroke="#60a5fa" strokeWidth="1.6" />
        <path d="M4.5 6.5v11c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-11" stroke="#60a5fa" strokeWidth="1.6" />
        <path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" stroke="#60a5fa" strokeWidth="1.4" />
      </svg>
    ),
  },
  MySQL: {
    color: '#00758f',
    icon: (
      <svg {...S}>
        <path d="M4 17.5c2-5.5 5.5-9.5 10.5-11 1.5-.4 3 0 4 1.2-1.8.8-3 2.3-3.5 4.3 1.5.5 2.7 1.4 3.5 2.7-2.2-.3-4.2.2-5.8 1.5-2.5 2-5.5 2.2-8.7 1.3Z" stroke="#38bdf8" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="15" cy="9" r="1" fill="#f59e0b" />
      </svg>
    ),
  },
  Redis: {
    color: '#dc382d',
    icon: (
      <svg {...S}>
        <path d="M12 4 21 8.2 12 12.4 3 8.2 12 4Z" fill="#dc382d" fillOpacity="0.28" stroke="#f87171" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="m3 12 9 4.2 9-4.2M3 15.8 12 20l9-4.2" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  DynamoDB: {
    color: '#527fff',
    icon: (
      <svg {...S}>
        <path d="M5 7.5C5 5.6 8.1 4 12 4s7 1.6 7 3.5-3.1 3.5-7 3.5-7-1.6-7-3.5Z" stroke="#60a5fa" strokeWidth="1.5" />
        <path d="M5 7.5v9C5 18.4 8.1 20 12 20c.8 0 1.6-.1 2.3-.2" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round" />
        <path d="m17 11-3 4.5h2.5L15 20l4.5-5.5H17V11Z" fill="#93c5fd" />
      </svg>
    ),
  },
  Prisma: {
    color: '#5a67d8',
    icon: (
      <svg {...S}>
        <path d="M12.2 3.2 4.5 16.4l4.8 4.4 10.2-3.2-7.3-14.4Z" stroke="#818cf8" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12.2 3.2 9.3 20.8" stroke="#818cf8" strokeWidth="1.5" />
      </svg>
    ),
  },
  AWS: {
    color: '#ff9900',
    icon: (
      <svg {...S}>
        <path d="M6.5 14.5h11a3.5 3.5 0 0 0 .5-6.95A5.5 5.5 0 0 0 7.2 6.8 3.8 3.8 0 0 0 6.5 14.5Z" stroke="#ff9900" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M5 17.5c4 2.5 10 2.5 14 0m0 0-2.5-.5m2.5.5-.8 2.2" stroke="#ff9900" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  Docker: {
    color: '#2496ed',
    icon: (
      <svg {...S}>
        <path d="M6 10h2.5v2.5H6V10Zm3.5 0H12v2.5H9.5V10Zm3.5 0h2.5v2.5H13V10Zm-3.5-3H12v2.5H9.5V7Z" fill="#2496ed" />
        <path d="M3 13.5h15.5c1.2 0 2.2-.8 2.5-1.8-.9-.4-1.8-.3-2.5.2-.3-1.2-1.2-2-2.2-2.4-.5 1.1-.4 2.3.1 3.2H3c0 4 2.8 6.8 7.5 6.8 4.8 0 8.2-2.4 9.5-6" stroke="#2496ed" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  Git: {
    color: '#f05032',
    icon: (
      <svg {...S}>
        <circle cx="7" cy="6" r="2.2" stroke="#f05032" strokeWidth="1.7" />
        <circle cx="17" cy="8" r="2.2" stroke="#f05032" strokeWidth="1.7" />
        <circle cx="7" cy="18" r="2.2" stroke="#f05032" strokeWidth="1.7" />
        <path d="M7 8.2v7.6M17 10.2c0 3.5-3 4.8-10 4.8" stroke="#f05032" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  'GitHub Actions': {
    color: '#2088ff',
    icon: (
      <svg {...S}>
        <circle cx="12" cy="12" r="8.5" stroke="#60a5fa" strokeWidth="1.6" />
        <path d="m10 8.8 5.5 3.2-5.5 3.2V8.8Z" fill="#60a5fa" />
      </svg>
    ),
  },
  S3: {
    color: '#569a31',
    icon: (
      <svg {...S}>
        <path d="M5 7.5 7 19c.2 1.1 2.3 2 5 2s4.8-.9 5-2l2-11.5" stroke="#4ade80" strokeWidth="1.6" strokeLinejoin="round" />
        <ellipse cx="12" cy="7.5" rx="7" ry="2.8" stroke="#4ade80" strokeWidth="1.6" />
      </svg>
    ),
  },
  Terraform: {
    color: '#7b42bc',
    icon: (
      <svg {...S}>
        <path d="M3.5 4.5 9 7.7v6.2L3.5 10.7V4.5Zm6.5 3.8 5.5 3.2v6.2L10 14.5V8.3Zm6.5 3.2L22 8.3v6.2l-5.5 3.2v-6.2ZM10 15.8l5.5 3.2v3.5L10 19.3v-3.5Z" fill="#a78bfa" />
      </svg>
    ),
  },
  'CI/CD': {
    color: '#38bdf8',
    icon: (
      <svg {...S}>
        <path d="M4.5 12a7.5 7.5 0 0 1 12.8-5.3M19.5 12a7.5 7.5 0 0 1-12.8 5.3" stroke="#38bdf8" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M17.5 3.8v3.4h-3.4M6.5 20.2v-3.4h3.4" stroke="#38bdf8" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  Jenkins: {
    color: '#d33833',
    icon: (
      <svg {...S}>
        <circle cx="12" cy="11" r="6.5" stroke="#f87171" strokeWidth="1.6" />
        <path d="M9.5 10h.01M14.5 10h.01M9.5 13.5c1.5 1.2 3.5 1.2 5 0M9 17.5l3 2.5 3-2.5" stroke="#f87171" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  'LLM APIs': {
    color: '#78beff',
    icon: (
      <svg {...S}>
        <path d="M12 3v3m0 12v3M3 12h3m12 0h3M6.2 6.2l2.1 2.1m7.4 7.4 2.1 2.1m0-11.6-2.1 2.1m-7.4 7.4-2.1 2.1" stroke="#78beff" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="12" cy="12" r="3" fill="#78beff" />
      </svg>
    ),
  },
  LangGraph: {
    color: '#34d399',
    icon: (
      <svg {...S}>
        <circle cx="6" cy="7" r="2.2" stroke="#34d399" strokeWidth="1.6" />
        <circle cx="18" cy="7" r="2.2" stroke="#34d399" strokeWidth="1.6" />
        <circle cx="12" cy="17.5" r="2.2" stroke="#34d399" strokeWidth="1.6" />
        <path d="M8.2 7h7.6M7.2 9l3.6 6.6M16.8 9l-3.6 6.6" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  'Agentic AI': {
    color: '#c084fc',
    icon: (
      <svg {...S}>
        <rect x="5" y="7" width="14" height="11" rx="3" stroke="#c084fc" strokeWidth="1.6" />
        <path d="M12 3.5V7M9.5 12h.01M14.5 12h.01M9.5 15h5" stroke="#c084fc" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  'Gen AI': {
    color: '#f472b6',
    icon: (
      <svg {...S}>
        <path d="M12 3l2 5.5L19.5 10.5 14 12.5 12 18l-2-5.5L4.5 10.5 10 8.5 12 3Z" stroke="#f472b6" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M18.5 16l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" fill="#f472b6" />
      </svg>
    ),
  },
  'RAG pipelines': {
    color: '#38bdf8',
    icon: (
      <svg {...S}>
        <rect x="3.5" y="4.5" width="6.5" height="15" rx="1.5" stroke="#38bdf8" strokeWidth="1.5" />
        <rect x="14" y="4.5" width="6.5" height="6.5" rx="1.5" stroke="#38bdf8" strokeWidth="1.5" />
        <rect x="14" y="13" width="6.5" height="6.5" rx="1.5" stroke="#38bdf8" strokeWidth="1.5" />
        <path d="M10 9h4m-4 6h4" stroke="#38bdf8" strokeWidth="1.5" />
      </svg>
    ),
  },
  'Vector embeddings': {
    color: '#fbbf24',
    icon: (
      <svg {...S}>
        <circle cx="6" cy="17" r="1.8" fill="#fbbf24" />
        <circle cx="11" cy="8" r="1.8" fill="#fbbf24" />
        <circle cx="18" cy="14" r="1.8" fill="#fbbf24" />
        <circle cx="17" cy="6" r="1.8" fill="#fbbf24" />
        <path d="M6 17 11 8l6-2M11 8l7 6-12 3" stroke="#fbbf24" strokeWidth="1.3" strokeOpacity="0.65" />
      </svg>
    ),
  },
  'Semantic search': {
    color: '#60a5fa',
    icon: (
      <svg {...S}>
        <circle cx="10.5" cy="10.5" r="6" stroke="#60a5fa" strokeWidth="1.7" />
        <path d="m15.2 15.2 4.8 4.8" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M10.5 7.5v6M7.5 10.5h6" stroke="#60a5fa" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
}
