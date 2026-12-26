import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common'
import { RateLimit, RateLimitGuard } from '../common/rate-limit.guard'
import { strictValidationPipe } from '../common/validation'
import { ChatConfiguredGuard } from './chat-configured.guard'
import { ChatService } from './chat.service'
import { chatValidationMessage, ChatRequestDto } from './dto/chat-request.dto'

@Controller('chat')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Post()
  @HttpCode(200)
  @UseGuards(ChatConfiguredGuard, RateLimitGuard)
  @RateLimit({
    name: 'chat',
    windowMs: 60_000,
    maxRequests: 10,
    message: 'Too many chat requests. Try again later.',
  })
  reply(@Body(strictValidationPipe(chatValidationMessage, { forbidUnknown: false })) body: ChatRequestDto) {
    return this.chat.reply(body)
  }
}
