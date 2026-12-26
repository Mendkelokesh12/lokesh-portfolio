import {
  type CanActivate,
  Injectable,
  HttpException,
  HttpStatus,
} from '@nestjs/common'
import { ChatService } from './chat.service'

/** 503 before anything else when GEMINI_API is missing (matches the old handler order). */
@Injectable()
export class ChatConfiguredGuard implements CanActivate {
  constructor(private readonly chat: ChatService) {}

  canActivate(): boolean {
    if (!this.chat.isConfigured()) {
      throw new HttpException('Chat is not configured', HttpStatus.SERVICE_UNAVAILABLE)
    }
    return true
  }
}
