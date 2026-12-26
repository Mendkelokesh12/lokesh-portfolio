export type HeaderBag = Record<string, string | string[] | undefined>

export interface ClientIpOptions {
  /**
   * Header set by a trusted edge you control (e.g. `x-vercel-forwarded-for`).
   * When present it wins; its leftmost entry is used. Only enable this when the
   * API is not reachable directly, otherwise clients could spoof it.
   */
  preferHeader?: string
  /**
   * Number of trusted proxies that append to `x-forwarded-for`. 1 (default)
   * means "use the rightmost entry". Vercel rewrite -> API host proxy is 2.
   */
  trustedHops?: number
}

function firstHeaderValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

/**
 * Extract the client IP from trusted proxy headers or the socket address.
 * Prefers `x-real-ip` (set by Traefik/reverse proxies) and falls back to the
 * rightmost `x-forwarded-for` entry (appended by the edge proxy) to resist
 * client-side leftmost `x-forwarded-for` spoofing.
 */
export function getClientIp(
  headers: HeaderBag | undefined,
  remoteAddress: string | undefined,
  options: ClientIpOptions = {},
): string {
  if (options.preferHeader) {
    const preferred = firstHeaderValue(headers?.[options.preferHeader.toLowerCase()])
    const first = preferred?.split(',').map((part) => part.trim()).find(Boolean)
    if (first) return first
  }

  const realIp = headers?.['x-real-ip']
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim()
  }

  const forwarded = headers?.['x-forwarded-for']
  const rawForwarded = Array.isArray(forwarded) ? forwarded.join(',') : forwarded
  if (typeof rawForwarded === 'string' && rawForwarded.trim()) {
    const parts = rawForwarded.split(',').map((part) => part.trim()).filter(Boolean)
    if (parts.length > 0) {
      const hops = Math.max(1, Math.floor(options.trustedHops ?? 1))
      return parts[Math.max(0, parts.length - hops)]
    }
  }

  return remoteAddress?.trim() || 'unknown'
}

export interface RateLimiterOptions {
  windowMs?: number
  maxRequests?: number
  maxEntries?: number
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterSec: number
}

export interface RateLimiter {
  check(key: string, now?: number): RateLimitResult
}

/** Create a bounded in-memory sliding-window rate limiter. */
export function createRateLimiter(options: RateLimiterOptions = {}): RateLimiter {
  const windowMs = options.windowMs ?? 60_000
  const maxRequests = options.maxRequests ?? 10
  const maxEntries = options.maxEntries ?? 5_000
  const buckets = new Map<string, number[]>()

  function pruneExpired(cutoff: number) {
    for (const [key, timestamps] of buckets) {
      const active = timestamps.filter((ts) => ts > cutoff)
      if (active.length === 0) {
        buckets.delete(key)
      } else {
        buckets.set(key, active)
      }
    }
  }

  function check(key: string, now = Date.now()): RateLimitResult {
    const cutoff = now - windowMs
    const existing = buckets.get(key)
    const active = existing ? existing.filter((ts) => ts > cutoff) : []

    if (active.length >= maxRequests) {
      buckets.set(key, active)
      const oldest = active[0]
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000))
      return { allowed: false, remaining: 0, retryAfterSec }
    }

    if (!existing && buckets.size >= maxEntries) {
      pruneExpired(cutoff)
      if (buckets.size >= maxEntries) {
        const oldestKey = buckets.keys().next().value
        if (oldestKey !== undefined) buckets.delete(oldestKey)
      }
    }

    active.push(now)
    buckets.set(key, active)
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - active.length),
      retryAfterSec: 0,
    }
  }

  return { check }
}
