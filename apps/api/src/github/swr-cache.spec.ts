import { SwrCache } from './swr-cache'

describe('SwrCache', () => {
  function setup(options: { ttlMs?: number; retryMs?: number; staleOkMs?: number } = {}) {
    let clock = 1_000_000
    const loader = jest.fn<Promise<string | null>, []>()
    const cache = new SwrCache(loader, {
      ttlMs: options.ttlMs ?? 1000,
      retryMs: options.retryMs ?? 100,
      staleOkMs: options.staleOkMs ?? 5000,
      now: () => clock,
    })
    return { cache, loader, advance: (ms: number) => { clock += ms } }
  }

  it('serves the cached value while fresh', async () => {
    const { cache, loader, advance } = setup()
    loader.mockResolvedValue('a')
    expect(await cache.get()).toBe('a')
    advance(999)
    expect(await cache.get()).toBe('a')
    expect(loader).toHaveBeenCalledTimes(1)
  })

  it('dedupes concurrent refreshes', async () => {
    const { cache, loader } = setup()
    loader.mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve('a'), 5)))
    const [x, y] = await Promise.all([cache.get(), cache.get()])
    expect(x).toBe('a')
    expect(y).toBe('a')
    expect(loader).toHaveBeenCalledTimes(1)
  })

  it('serves stale on failure and retries after retryMs', async () => {
    const { cache, loader, advance } = setup()
    loader.mockResolvedValueOnce('good')
    await cache.get()
    advance(1500)
    loader.mockRejectedValueOnce(new Error('down'))
    expect(await cache.get()).toBe('good')
    advance(50)
    expect(await cache.get()).toBe('good')
    expect(loader).toHaveBeenCalledTimes(2)
    advance(60)
    loader.mockResolvedValueOnce('fresh')
    expect(await cache.get()).toBe('fresh')
    expect(loader).toHaveBeenCalledTimes(3)
  })

  it('drops the stale value once it is older than staleOkMs', async () => {
    const { cache, loader, advance } = setup({ staleOkMs: 2000 })
    loader.mockResolvedValueOnce('good')
    await cache.get()
    advance(2500)
    loader.mockRejectedValueOnce(new Error('down'))
    expect(await cache.get()).toBeNull()
  })

  it('caches a legitimate null result', async () => {
    const { cache, loader } = setup()
    loader.mockResolvedValue(null)
    expect(await cache.get()).toBeNull()
    expect(await cache.get()).toBeNull()
    expect(loader).toHaveBeenCalledTimes(1)
  })
})
