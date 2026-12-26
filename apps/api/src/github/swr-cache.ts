export interface SwrCacheOptions {
  /** How long a fresh value is served without touching upstream. */
  ttlMs: number
  /** After a failed refresh, wait this long before trying upstream again. */
  retryMs: number
  /** How old a value may be and still be served when upstream fails. Infinity = always keep the last good value. */
  staleOkMs: number
  /** Clock, injectable for tests. */
  now?: () => number
}

/**
 * Tiny stale-while-revalidate cache with in-flight dedupe, ported from the Nitro
 * gh-status / gh-contributions handlers. Values are `T | null`; null means
 * "nothing to show" and is cached too.
 */
export class SwrCache<T> {
  private entry: { at: number; data: T | null; good: number | null } | null = null
  private inflight: Promise<T | null> | null = null
  private readonly now: () => number

  constructor(
    private readonly loader: () => Promise<T | null>,
    private readonly options: SwrCacheOptions,
  ) {
    this.now = options.now ?? Date.now
  }

  async get(): Promise<T | null> {
    const started = this.now()
    if (this.entry && started - this.entry.at < this.options.ttlMs) return this.entry.data

    this.inflight ??= this.loader().finally(() => {
      this.inflight = null
    })

    try {
      const data = await this.inflight
      const at = this.now()
      this.entry = { at, data, good: at }
      return data
    } catch {
      const previous = this.entry
      const stale = previous && previous.good !== null && started - previous.good < this.options.staleOkMs
        ? previous.data
        : null
      // Pretend the entry is (ttl - retry) old so the next refresh happens after retryMs.
      this.entry = {
        at: this.now() - this.options.ttlMs + this.options.retryMs,
        data: stale,
        good: stale === null ? null : previous!.good,
      }
      return stale
    }
  }

  /** Test helper. */
  clear() {
    this.entry = null
    this.inflight = null
  }
}
