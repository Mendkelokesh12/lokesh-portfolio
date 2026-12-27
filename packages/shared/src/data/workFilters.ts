export const WORK_FILTERS = [
  { id: 'all', en: 'All', fr: 'Tous' },
  { id: 'fullstack', en: 'Full-Stack', fr: 'Full-Stack' },
  { id: 'ai', en: 'AI', fr: 'IA' },
  { id: 'devops', en: 'DevOps', fr: 'DevOps' },
] as const

export type WorkFilter = (typeof WORK_FILTERS)[number]['id']

export const PROJECT_CATEGORIES: Record<string, WorkFilter[]> = {
  'mossmed-ai': ['fullstack', 'devops', 'ai'],
  'moss-ai-mapper': ['fullstack', 'ai'],
  'dermatological-ai': ['fullstack', 'ai'],
}
