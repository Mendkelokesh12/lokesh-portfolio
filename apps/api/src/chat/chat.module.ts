import { Module } from '@nestjs/common'
import { ChatConfiguredGuard } from './chat-configured.guard'
import { ChatController } from './chat.controller'
import { ChatService } from './chat.service'

@Module({
  controllers: [ChatController],
  providers: [ChatService, ChatConfiguredGuard],
})
export class ChatModule {}
