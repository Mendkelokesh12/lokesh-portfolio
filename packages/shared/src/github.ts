// Pure GitHub helpers shared by the NestJS API (apps/api/src/github) and the web
// client (AboutView "gh status" line, ShowcaseTiles contribution graph).

export const GH_USER = 'Mendkelokesh12'

export interface GhStatus {
  repo: string
  message: string
  at: string
  url: string
}

export interface ContributionDay {
  date: string
  level: number
}

export interface Contributions {
  total: number
  days: ContributionDay[]
}

export interface GhRepo {
  name: string
  html_url?: string
  private?: boolean
  fork?: boolean
  archived?: boolean
  disabled?: boolean
}

const REPO_NAME = /^[\w.-]{1,100}$/
const GITHUB_URL = /^https:\/\/github\.com\//

/**
 * First line of a commit message, control characters removed, whitespace
 * collapsed, truncated. Commit messages are untrusted text.
 */
export function cleanMessage(message: unknown, max = 72): string {
  const firstLine = String(message ?? '').split('\n')[0]
  const text = firstLine
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!text) return ''
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

/**
 * Most recently pushed public, non-fork, non-archived repository.
 * Input is the array from GET /users/{user}/repos?sort=pushed.
 */
export function pickRepo(repos: unknown): GhRepo | null {
  if (!Array.isArray(repos)) return null
  const repo = (repos as GhRepo[]).find(
    (r) =>
      r &&
      typeof r.name === 'string' &&
      REPO_NAME.test(r.name) &&
      !r.private &&
      !r.fork &&
      !r.archived &&
      !r.disabled,
  )
  return repo || null
}

/**
 * Build the public payload from one repo and its latest commit.
 * Returns null when anything needed is missing, so the UI shows nothing.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function shapeStatus(repo: GhRepo | null, commit: any): GhStatus | null {
  if (!repo) return null
  const iso = commit?.commit?.committer?.date || commit?.commit?.author?.date
  const message = cleanMessage(commit?.commit?.message)
  if (!iso || !message || Number.isNaN(Date.parse(iso))) return null

  const candidate = typeof commit?.html_url === 'string' ? commit.html_url : repo.html_url
  const url = typeof candidate === 'string' && GITHUB_URL.test(candidate)
    ? candidate
    : `https://github.com/${GH_USER}`

  return { repo: repo.name, message, at: new Date(iso).toISOString(), url }
}

/**
 * Relative time. After 30 days it switches to a date, so a quiet repo reads
 * "on 12 Nov 2026" and not "47d ago".
 */
export function formatAgo(iso: string, nowMs: number, locale: 'en' | 'fr' = 'en'): string {
  const fr = locale === 'fr'
  const diff = Math.max(0, nowMs - Date.parse(iso))
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return fr ? 'à l’instant' : 'just now'
  if (minutes < 60) return fr ? `il y a ${minutes} min` : `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return fr ? `il y a ${hours} h` : `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return fr ? `il y a ${days} j` : `${days}d ago`
  const date = new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(iso))
  return fr ? `le ${date}` : `on ${date}`
}

// ---------------------------------------------------------------------------
// Contribution graph parsing
// ---------------------------------------------------------------------------

const DATE = /^\d{4}-\d{2}-\d{2}$/
const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE']

function shape(total: number, days: ContributionDay[]): Contributions | null {
  if (!Number.isInteger(total) || total < 0 || days.length < 300) return null
  days.sort((a, b) => a.date.localeCompare(b.date))
  return { total, days }
}

/** Response of the GraphQL `contributionsCollection.contributionCalendar` query. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function fromGraphql(response: any): Contributions | null {
  const calendar = response?.data?.user?.contributionsCollection?.contributionCalendar
  if (!Array.isArray(calendar?.weeks)) return null
  const days: ContributionDay[] = calendar.weeks
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .flatMap((week: any) => week?.contributionDays ?? [])
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .filter((day: any) => DATE.test(day?.date))
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((day: any) => ({ date: day.date, level: Math.max(0, LEVELS.indexOf(day.contributionLevel)) }))
  return shape(calendar.totalContributions, days)
}

/** HTML of https://github.com/users/{user}/contributions. Attribute order is not assumed. */
export function fromHtml(html: unknown): Contributions | null {
  const text = String(html ?? '')
  const heading = text.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i)
  if (!heading) return null
  const days: ContributionDay[] = []
  for (const [tag] of text.matchAll(/<(?:td|rect)\b[^>]*\bdata-date="[^"]*"[^>]*>/g)) {
    const date = tag.match(/\bdata-date="([^"]*)"/)?.[1]
    const level = tag.match(/\bdata-level="([0-4])"/)?.[1]
    if (date && DATE.test(date) && level) days.push({ date, level: Number(level) })
  }
  return shape(Number(heading[1].replace(/,/g, '')), days)
}
