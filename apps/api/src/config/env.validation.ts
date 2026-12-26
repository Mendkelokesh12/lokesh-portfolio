import * as Joi from 'joi'

/**
 * Every key is optional so the API boots without secrets; the affected endpoint
 * answers 503 instead (same behaviour as the old Nitro handlers).
 */
export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().port().default(4000),
  HOST: Joi.string().default('0.0.0.0'),

  // Comma separated list of browser origins allowed to call the API directly.
  // Not needed when the web app proxies /api/* through Next.js rewrites (same origin).
  WEB_ORIGIN: Joi.string().allow('').default(''),

  // Express "trust proxy" setting: a hop count, "true", or a list of subnets.
  TRUST_PROXY: Joi.string().allow('').default('1'),
  // Number of proxies appending to x-forwarded-for (Vercel rewrite + host proxy = 2).
  TRUSTED_PROXY_HOPS: Joi.number().integer().min(1).default(1),
  // Optional header written by a trusted edge, e.g. x-vercel-forwarded-for.
  CLIENT_IP_HEADER: Joi.string().allow('').default(''),

  GEMINI_API: Joi.string().allow('').default(''),
  GEMINI_MODEL: Joi.string().default('gemini-3.5-flash-lite'),

  GITHUB_TOKEN: Joi.string().allow('').default(''),

  AUDIT_RECIPIENT: Joi.string().email().default('lokeshmendke2003@gmail.com'),
  RESEND_API_KEY: Joi.string().allow('').default(''),
  RESEND_FROM: Joi.string().allow('').default('Portfolio Contact Form <audit@abhay.runs-on.dev>'),
})

export interface AppEnv {
  NODE_ENV: 'development' | 'production' | 'test'
  PORT: number
  HOST: string
  WEB_ORIGIN: string
  TRUST_PROXY: string
  TRUSTED_PROXY_HOPS: number
  CLIENT_IP_HEADER: string
  GEMINI_API: string
  GEMINI_MODEL: string
  GITHUB_TOKEN: string
  AUDIT_RECIPIENT: string
  RESEND_API_KEY: string
  RESEND_FROM: string
}
