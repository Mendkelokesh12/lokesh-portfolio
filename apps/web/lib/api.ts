/**
 * Same-origin client for the NestJS API. In the browser `/api/*` is proxied by
 * Next.js rewrites to API_URL, so components never need the API host.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    /** User-facing message from the API body (`statusMessage`), when present. */
    readonly statusMessage: string | undefined,
  ) {
    super(statusMessage || `Request failed with status ${status}`)
    this.name = 'ApiError'
  }
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/** GET/POST JSON. Empty bodies resolve to `null`. Non-2xx throws `ApiError`. */
export async function apiFetch<T>(
  path: string,
  init: Omit<RequestInit, 'body'> & { json?: unknown } = {},
): Promise<T> {
  const { json, headers, ...rest } = init
  const response = await fetch(path, {
    ...rest,
    method: rest.method ?? (json === undefined ? 'GET' : 'POST'),
    headers: {
      accept: 'application/json',
      ...(json === undefined ? {} : { 'content-type': 'application/json' }),
      ...headers,
    },
    body: json === undefined ? undefined : JSON.stringify(json),
  })
  const body = await readBody(response)
  if (!response.ok) {
    const message = body && typeof body === 'object' ? (body as { statusMessage?: unknown }).statusMessage : undefined
    throw new ApiError(response.status, typeof message === 'string' ? message : undefined)
  }
  return body as T
}
