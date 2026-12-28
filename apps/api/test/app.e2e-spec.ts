import type { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { AppModule } from '../src/app.module'
import { configureApp } from '../src/app.setup'
import type { AuditMail, MailTransport } from '../src/audit/mail/mail-transport'
import { MAIL_TRANSPORT } from '../src/audit/mail/mail-transport'
import { GithubService } from '../src/github/github.service'

class FakeTransport implements MailTransport {
  readonly name = 'fake'
  configured = true
  fail = false
  sent: AuditMail[] = []
  isConfigured() {
    return this.configured
  }
  async send(mail: AuditMail) {
    if (this.fail) throw new Error('boom')
    this.sent.push(mail)
  }
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
}

describe('API (e2e)', () => {
  let app: INestApplication
  let transport: FakeTransport
  let fetchMock: jest.SpyInstance
  let ipCounter = 0
  const nextIp = () => `10.0.0.${++ipCounter}`

  beforeAll(async () => {
    transport = new FakeTransport()
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MAIL_TRANSPORT)
      .useValue(transport)
      .compile()
    app = moduleRef.createNestApplication({ bodyParser: false, logger: false })
    configureApp(app)
    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  beforeEach(() => {
    fetchMock = jest.spyOn(globalThis, 'fetch')
    transport.sent = []
    transport.fail = false
    transport.configured = true
    const github = app.get(GithubService)
    github.statusCache.clear()
    github.contributionsCache.clear()
  })

  afterEach(() => {
    fetchMock.mockRestore()
  })

  describe('GET /api/health', () => {
    it('responds ok', async () => {
      const res = await request(app.getHttpServer()).get('/api/health').expect(200)
      expect(res.body.status).toBe('ok')
    })
  })

  describe('POST /api/chat', () => {
    const valid = { locale: 'en', messages: [{ role: 'user', content: 'Who is Lokesh?' }] }

    it('returns the Gemini reply', async () => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse({ steps: [{ type: 'model_output', content: [{ type: 'text', text: ' Hello ' }] }] }),
      )
      const res = await request(app.getHttpServer())
        .post('/api/chat')
        .set('x-real-ip', nextIp())
        .send(valid)
        .expect(200)
      expect(res.body).toEqual({ reply: 'Hello' })
      const [url, init] = fetchMock.mock.calls[0]
      expect(String(url)).toContain('/v1beta/interactions')
      expect(init.headers['x-goog-api-key']).toBe('test-key')
    })

    it.each([
      [{}, 'Invalid chat request'],
      [{ locale: 'de', messages: valid.messages }, 'Invalid chat request'],
      [{ locale: 'en', messages: [] }, 'Invalid chat request'],
      [{ locale: 'en', messages: Array.from({ length: 11 }, () => valid.messages[0]) }, 'Invalid chat request'],
      [{ locale: 'en', messages: [{ role: 'system', content: 'x' }] }, 'Invalid chat message'],
      [{ locale: 'en', messages: [{ role: 'user', content: '   ' }] }, 'Invalid chat message'],
      [{ locale: 'en', messages: [{ role: 'user', content: 'x'.repeat(1501) }] }, 'Invalid chat message'],
      [{ locale: 'en', messages: [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'yo' }] }, 'A user message is required'],
    ])('rejects %j with 400', async (body, statusMessage) => {
      const res = await request(app.getHttpServer())
        .post('/api/chat')
        .set('x-real-ip', nextIp())
        .send(body)
        .expect(400)
      expect(res.body.statusMessage).toBe(statusMessage)
      expect(fetchMock).not.toHaveBeenCalled()
    })

    it.each([
      [429, 429, 'Quota Gemini gratuit atteint. Réessayez plus tard.'],
      [403, 503, 'La clé Gemini ou l’accès au modèle n’est pas activé.'],
      [404, 503, 'Le modèle Gemini est indisponible.'],
      [500, 502, 'Gemini est temporairement indisponible. Réessayez plus tard.'],
    ])('maps upstream %i to %i', async (upstream, expected, message) => {
      fetchMock.mockResolvedValueOnce(jsonResponse({ error: 'x' }, upstream))
      const res = await request(app.getHttpServer())
        .post('/api/chat')
        .set('x-real-ip', nextIp())
        .send({ ...valid, locale: 'fr' })
        .expect(expected)
      expect(res.body.statusMessage).toBe(message)
    })

    it('rate limits to 10 requests per minute per IP with Retry-After', async () => {
      const ip = nextIp()
      fetchMock.mockImplementation(async () => jsonResponse({ candidates: [{ content: { parts: [{ text: 'ok' }] } }] }))
      for (let i = 0; i < 10; i++) {
        await request(app.getHttpServer()).post('/api/chat').set('x-real-ip', ip).send(valid).expect(200)
      }
      const res = await request(app.getHttpServer()).post('/api/chat').set('x-real-ip', ip).send(valid).expect(429)
      expect(res.body.statusMessage).toBe('Too many chat requests. Try again later.')
      expect(Number(res.headers['retry-after'])).toBeGreaterThan(0)
    })
  })

  describe('GET /api/gh-status', () => {
    it('returns the latest public push with cache headers', async () => {
      fetchMock
        .mockResolvedValueOnce(jsonResponse([{ name: 'portfolio', html_url: 'https://github.com/lokeshnix/portfolio' }]))
        .mockResolvedValueOnce(jsonResponse([{
          html_url: 'https://github.com/lokeshnix/portfolio/commit/abc',
          commit: { message: 'feat: ship it\n\nbody', committer: { date: '2026-12-01T10:00:00Z' } },
        }]))
      const res = await request(app.getHttpServer()).get('/api/gh-status').expect(200)
      expect(res.headers['cache-control']).toBe('public, s-maxage=300, stale-while-revalidate=600')
      expect(res.body).toEqual({
        repo: 'portfolio',
        message: 'feat: ship it',
        at: '2026-12-01T10:00:00.000Z',
        url: 'https://github.com/lokeshnix/portfolio/commit/abc',
      })
    })

    it('returns JSON null when GitHub fails and nothing is cached', async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse({}, 500))
      const res = await request(app.getHttpServer()).get('/api/gh-status').expect(200)
      expect(res.text).toBe('null')
    })
  })

  describe('GET /api/gh-contributions', () => {
    it('sends no-store when the graph is unavailable', async () => {
      fetchMock.mockResolvedValueOnce(new Response('nope', { status: 500 }))
      const res = await request(app.getHttpServer()).get('/api/gh-contributions').expect(200)
      expect(res.headers['cache-control']).toBe('no-store')
      expect(res.text).toBe('null')
    })

    it('parses the public contributions page', async () => {
      const cells = Array.from({ length: 365 }, (_, i) => {
        const date = new Date(Date.UTC(2026, 0, 1) + i * 86_400_000).toISOString().slice(0, 10)
        return `<td data-date="${date}" data-level="${i % 5}"></td>`
      }).join('')
      fetchMock.mockResolvedValueOnce(new Response(`<h2>1,234 contributions in the last year</h2>${cells}`, { status: 200 }))
      const res = await request(app.getHttpServer()).get('/api/gh-contributions').expect(200)
      expect(res.headers['cache-control']).toBe('public, s-maxage=3600, stale-while-revalidate=86400')
      expect(res.body.total).toBe(1234)
      expect(res.body.days).toHaveLength(365)
    })
  })

  describe('POST /api/audit', () => {
    const valid = {
      locale: 'en',
      name: 'Ada',
      email: 'ada@example.com',
      message: 'Please audit my site.',
      url: 'example.com',
      botcheck: false,
    }

    it('sends one mail and returns ok', async () => {
      const res = await request(app.getHttpServer()).post('/api/audit').set('x-real-ip', nextIp()).send(valid).expect(200)
      expect(res.body).toEqual({ ok: true })
      expect(transport.sent).toHaveLength(1)
      expect(transport.sent[0].replyTo).toBe('ada@example.com')
      expect(transport.sent[0].subject).toBe('New Portfolio Inquiry from Ada')
      expect(transport.sent[0].text).toContain('URL: https://example.com')
    })

    it('silently drops honeypot submissions', async () => {
      await request(app.getHttpServer())
        .post('/api/audit')
        .set('x-real-ip', nextIp())
        .send({ ...valid, botcheck: true })
        .expect(200, { ok: true })
      expect(transport.sent).toHaveLength(0)
    })

    it.each([
      [{ email: 'not-an-email' }],
      [{ url: 'javascript:alert(1)' }],
      [{ name: '  ' }],
      [{ message: '' }],
      [{ extra: 'field' }],
    ])('rejects %j with 400', async (patch) => {
      const res = await request(app.getHttpServer())
        .post('/api/audit')
        .set('x-real-ip', nextIp())
        .send({ ...valid, ...patch })
        .expect(400)
      expect(res.body.statusMessage).toMatch(/Invalid audit request/)
      expect(transport.sent).toHaveLength(0)
    })

    it('returns a localized 502 when the provider fails', async () => {
      transport.fail = true
      const res = await request(app.getHttpServer())
        .post('/api/audit')
        .set('x-real-ip', nextIp())
        .send({ ...valid, locale: 'fr' })
        .expect(502)
      expect(res.body.statusMessage).toMatch(/n’a pas pu être envoyé/)
    })

    it('returns 503 when no provider is configured', async () => {
      transport.configured = false
      await request(app.getHttpServer()).post('/api/audit').set('x-real-ip', nextIp()).send(valid).expect(503)
    })

    it('allows 3 submissions per 10 minutes per IP', async () => {
      const ip = nextIp()
      for (let i = 0; i < 3; i++) {
        await request(app.getHttpServer()).post('/api/audit').set('x-real-ip', ip).send(valid).expect(200)
      }
      const res = await request(app.getHttpServer()).post('/api/audit').set('x-real-ip', ip).send(valid).expect(429)
      expect(res.headers['retry-after']).toBeDefined()
    })
  })
})
