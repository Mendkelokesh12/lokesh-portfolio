import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { AppEnv } from '../config/env.validation'
import { CHAT_ERRORS, SYSTEM_INSTRUCTIONS } from './chat.prompts'
import type { ChatRequestDto } from './dto/chat-request.dto'

interface InteractionContentPart {
  type?: string
  text?: string
}

interface InteractionStep {
  type?: string
  content?: InteractionContentPart[]
}

interface GeminiResponse {
  steps?: InteractionStep[]
  outputs?: InteractionContentPart[]
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
}

function extractReply(result: GeminiResponse): string {
  const fromSteps = result.steps
    ?.filter((step) => step.type === 'model_output')
    .flatMap((step) => step.content ?? [])
    .filter((part) => !part.type || part.type === 'text')
    .map((part) => part.text || '')
    .join('')
    .trim()
  if (fromSteps) return fromSteps

  const fromOutputs = result.outputs
    ?.filter((part) => !part.type || part.type === 'text')
    .map((part) => part.text || '')
    .join('')
    .trim()
  if (fromOutputs) return fromOutputs

  return (
    result.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || '')
      .join('')
      .trim() || ''
  )
}

function formatInput(messages: ChatRequestDto['messages']): string {
  if (messages.length === 1) return messages[0].content
  return messages
    .map((m) => `${m.role === 'assistant' ? 'Assistant' : 'User'}: ${m.content}`)
    .join('\n\n')
}

class UpstreamError extends Error {
  constructor(readonly status: number | undefined) {
    super(`Gemini request failed with status ${status ?? 'unknown'}`)
  }
}

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name)

  constructor(private readonly config: ConfigService<AppEnv, true>) {}

  isConfigured(): boolean {
    return Boolean(this.config.get('GEMINI_API', { infer: true }))
  }

  async reply(body: ChatRequestDto): Promise<{ reply: string }> {
    if (body.messages.at(-1)?.role !== 'user') {
      throw new HttpException('A user message is required', HttpStatus.BAD_REQUEST)
    }

    const locale = body.locale
    try {
      const result = await this.callGemini(body)
      const reply = extractReply(result)
      if (!reply) throw new UpstreamError(undefined)
      return { reply }
    } catch (error) {
      const status = error instanceof UpstreamError ? error.status : undefined
      if (status === 429) {
        throw new HttpException(CHAT_ERRORS.quota[locale], HttpStatus.TOO_MANY_REQUESTS)
      }
      if (status === 401 || status === 403) {
        this.logger.error('Gemini rejected the configured key or model access (401/403).')
        throw new HttpException(CHAT_ERRORS.auth[locale], HttpStatus.SERVICE_UNAVAILABLE)
      }
      if (status === 404) {
        this.logger.error('Configured Gemini model was not found (404).')
        throw new HttpException(CHAT_ERRORS.model[locale], HttpStatus.SERVICE_UNAVAILABLE)
      }
      this.logger.error(`Gemini request failed with status: ${status ?? 'unknown'}`)
      throw new HttpException(CHAT_ERRORS.upstream[locale], HttpStatus.BAD_GATEWAY)
    }
  }

  private async callGemini(body: ChatRequestDto): Promise<GeminiResponse> {
    const model = this.config.get('GEMINI_MODEL', { infer: true })
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-goog-api-key': this.config.get('GEMINI_API', { infer: true }),
      },
      body: JSON.stringify({
        model,
        system_instruction: SYSTEM_INSTRUCTIONS[body.locale],
        input: formatInput(body.messages),
        generation_config: {
          max_output_tokens: 512,
          temperature: 0.4,
        },
      }),
      signal: AbortSignal.timeout(30_000),
    }).catch(() => {
      throw new UpstreamError(undefined)
    })

    if (!response.ok) throw new UpstreamError(response.status)
    return (await response.json().catch(() => ({}))) as GeminiResponse
  }
}
