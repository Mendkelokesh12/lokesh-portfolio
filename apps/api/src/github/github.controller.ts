import { Controller, Get, Header, Res } from '@nestjs/common'
import type { Response } from 'express'
import { GithubService } from './github.service'

@Controller()
export class GithubController {
  constructor(private readonly github: GithubService) {}

  /** Latest push to a public repo, for the /about "gh status" line. JSON `null` when unknown. */
  @Get('gh-status')
  @Header('cache-control', 'public, s-maxage=300, stale-while-revalidate=600')
  async status(@Res({ passthrough: true }) res: Response) {
    const data = await this.github.status()
    res.type('application/json')
    return JSON.stringify(data)
  }

  /** Contribution calendar for the home page graph. JSON `null` when unavailable. */
  @Get('gh-contributions')
  async contributions(@Res({ passthrough: true }) res: Response) {
    const data = await this.github.contributions()
    res.setHeader(
      'cache-control',
      data ? 'public, s-maxage=3600, stale-while-revalidate=86400' : 'no-store',
    )
    res.type('application/json')
    return JSON.stringify(data)
  }
}
