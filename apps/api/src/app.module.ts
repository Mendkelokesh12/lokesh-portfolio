import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AuditModule } from './audit/audit.module'
import { ChatModule } from './chat/chat.module'
import { CommonModule } from './common/common.module'
import { envValidationSchema } from './config/env.validation'
import { GithubModule } from './github/github.module'
import { HealthModule } from './health/health.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['.env.local', '.env'],
      validationSchema: envValidationSchema,
      validationOptions: { allowUnknown: true, abortEarly: false },
    }),
    CommonModule,
    ChatModule,
    GithubModule,
    AuditModule,
    HealthModule,
  ],
})
export class AppModule {}
