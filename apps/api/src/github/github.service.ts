import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import {
  type Contributions,
  fromGraphql,
  fromHtml,
  GH_USER,
  type GhStatus,
  pickRepo,
  shapeStatus,
} from '@portfolio/shared'
import type { AppEnv } from '../config/env.validation'
import { SwrCache } from './swr-cache'

const USER_AGENT = 'lokeshnix-portfolio'

const CONTRIBUTIONS_QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionLevel } } }
    }
  }
}`

@Injectable()
export class GithubService {
  readonly statusCache: SwrCache<GhStatus>
  readonly contributionsCache: SwrCache<Contributions>

  constructor(private readonly config: ConfigService<AppEnv, true>) {
    // 5 min fresh, retry upstream after 60 s, keep the last good value for up to an hour.
    this.statusCache = new SwrCache(() => this.loadStatus(), {
      ttlMs: 5 * 60_000,
      retryMs: 60_000,
      staleOkMs: 60 * 60_000,
    })
    // 1 h fresh, retry after 60 s, never drop the last good graph.
    this.contributionsCache = new SwrCache(() => this.loadContributions(), {
      ttlMs: 60 * 60_000,
      retryMs: 60_000,
      staleOkMs: Number.POSITIVE_INFINITY,
    })
  }

  status(): Promise<GhStatus | null> {
    return this.statusCache.get()
  }

  contributions(): Promise<Contributions | null> {
    return this.contributionsCache.get()
  }

  private get token(): string {
    return this.config.get('GITHUB_TOKEN', { infer: true })
  }

  private async github<T>(path: string): Promise<T> {
    const headers: Record<string, string> = {
      accept: 'application/vnd.github+json',
      'user-agent': USER_AGENT,
      'x-github-api-version': '2022-11-28',
    }
    // Optional. Public repos work without it; a token only raises the rate limit.
    if (this.token) headers.authorization = `Bearer ${this.token}`
    const response = await fetch(`https://api.github.com${path}`, {
      headers,
      signal: AbortSignal.timeout(4000),
    })
    if (!response.ok) throw new Error(`GitHub ${path} responded ${response.status}`)
    return (await response.json()) as T
  }

  private async loadStatus(): Promise<GhStatus | null> {
    // /users/{user}/repos lists public repositories only.
    const repos = await this.github<unknown>(
      `/users/${GH_USER}/repos?type=owner&sort=pushed&direction=desc&per_page=10`,
    )
    const repo = pickRepo(repos)
    if (!repo) return null
    const commits = await this.github<unknown[]>(`/repos/${GH_USER}/${repo.name}/commits?per_page=1`)
    return shapeStatus(repo, Array.isArray(commits) ? commits[0] : null)
  }

  private async loadContributions(): Promise<Contributions> {
    if (this.token) {
      try {
        const to = new Date()
        const from = new Date(to)
        from.setUTCMonth(from.getUTCMonth() - 6)
        const response = await fetch('https://api.github.com/graphql', {
          method: 'POST',
          headers: {
            authorization: `Bearer ${this.token}`,
            'user-agent': USER_AGENT,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            query: CONTRIBUTIONS_QUERY,
            variables: { login: GH_USER, from: from.toISOString(), to: to.toISOString() },
          }),
          signal: AbortSignal.timeout(4000),
        })
        if (response.ok) {
          const data = fromGraphql(await response.json())
          if (data) return data
        }
      } catch {
        // A bad or expired token should not hide the graph; fall through to the public page.
      }
    }

    const response = await fetch(`https://github.com/users/${GH_USER}/contributions`, {
      headers: { 'user-agent': USER_AGENT, 'x-requested-with': 'XMLHttpRequest', 'accept-language': 'en' },
      signal: AbortSignal.timeout(6000),
    })
    if (!response.ok) throw new Error(`GitHub contributions page responded ${response.status}`)
    const data = fromHtml(await response.text())
    // Treat "could not parse" as a failure so the cache keeps the previous graph.
    if (!data) throw new Error('Could not parse GitHub contributions')
    return data
  }
}
