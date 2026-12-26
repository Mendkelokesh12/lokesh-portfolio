// Audit / contact form validation shared by the React form (apps/web FreeAuditForm)
// and the NestJS DTO (apps/api/src/audit). One implementation, two callers.

export type AuditLocale = 'en' | 'fr'

export interface AuditPayload {
  name: string
  email: string
  message: string
  url?: string
}

export interface AuditRequest extends AuditPayload {
  locale: AuditLocale
  botcheck?: boolean
}

export const AUDIT_LIMITS = {
  nameMax: 100,
  emailMax: 254,
  messageMax: 5000,
  urlMax: 2048,
} as const

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Prefix bare hosts with https:// so "example.com" becomes a real URL. */
export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed)) {
    return trimmed
  }
  return `https://${trimmed}`
}

/** Empty is valid (the field is optional); otherwise http(s) with a dotted host. */
export function isValidUrl(raw: string): boolean {
  const normalized = normalizeUrl(raw)
  if (!normalized) return true
  try {
    const parsed = new URL(normalized)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false
    return parsed.hostname.includes('.')
  } catch {
    return false
  }
}

export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim()
  return trimmed.length > 0 && trimmed.length <= AUDIT_LIMITS.emailMax && EMAIL_RE.test(trimmed)
}

export type AuditFieldError = 'name' | 'emailRequired' | 'emailInvalid' | 'message' | 'url'

/** Field-level validation. Returns the failing keys (empty array when valid). */
export function validateAuditPayload(payload: Partial<AuditPayload>): AuditFieldError[] {
  const errors: AuditFieldError[] = []
  const name = (payload.name ?? '').trim()
  const email = (payload.email ?? '').trim()
  const message = (payload.message ?? '').trim()
  const url = (payload.url ?? '').trim()

  if (!name || name.length > AUDIT_LIMITS.nameMax) errors.push('name')
  if (!email) errors.push('emailRequired')
  else if (!isValidEmail(email)) errors.push('emailInvalid')
  if (!message || message.length > AUDIT_LIMITS.messageMax) errors.push('message')
  if (url && (url.length > AUDIT_LIMITS.urlMax || !isValidUrl(url))) errors.push('url')

  return errors
}

export function buildAuditSubject(name: string): string {
  return `New Portfolio Inquiry from ${name.trim()}`
}
