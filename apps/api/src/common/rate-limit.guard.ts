import {
  type CanActivate,
  type ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  SetMetadata,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { createRateLimiter, type RateLimiter } from '@portfolio/shared'
import type { Request, Response } from 'express'
import { ClientIpService } from './client-ip.service'

export interface RateLimitPolicy {
  /** Bucket name; routes sharing a name share counters. */
  name: string
  windowMs: number
  maxRequests: number
  maxEntries?: number
  /** Message for 429 responses, optionally per locale (read from body.locale). */
  message: string | { en: string; fr: string }
}

export const RATE_LIMIT_POLICY = 'rate-limit-policy'

/** Attach a sliding-window per-IP limit to a route. Use together with `RateLimitGuard`. */
export const RateLimit = (policy: RateLimitPolicy) => SetMetadata(RATE_LIMIT_POLICY, policy)

/**
 * Port of the Nitro in-memory limiter (packages/shared/rateLimit.ts). In-memory
 * means per instance: fine for one container, move to Redis when scaling out.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly limiters = new Map<string, RateLimiter>()

  constructor(
    private readonly reflector: Reflector,
    private readonly clientIp: ClientIpService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const policy = this.reflector.getAllAndOverride<RateLimitPolicy | undefined>(RATE_LIMIT_POLICY, [
      context.getHandler(),
      context.getClass(),
    ])
    if (!policy) return true

    let limiter = this.limiters.get(policy.name)
    if (!limiter) {
      limiter = createRateLimiter({
        windowMs: policy.windowMs,
        maxRequests: policy.maxRequests,
        maxEntries: policy.maxEntries ?? 5_000,
      })
      this.limiters.set(policy.name, limiter)
    }

    const http = context.switchToHttp()
    const req = http.getRequest<Request>()
    const res = http.getResponse<Response>()
    const result = limiter.check(this.clientIp.resolve(req))
    if (result.allowed) return true

    res.setHeader('Retry-After', String(result.retryAfterSec))
    const message = typeof policy.message === 'string'
      ? policy.message
      : (req.body as { locale?: string } | undefined)?.locale === 'fr'
        ? policy.message.fr
        : policy.message.en
    throw new HttpException(message, HttpStatus.TOO_MANY_REQUESTS)
  }

  /** Test helper: forget all counters. */
  reset() {
    this.limiters.clear()
  }
}
