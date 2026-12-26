import { Type } from 'class-transformer'
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsString,
  Matches,
  MaxLength,
  ValidateNested,
  type ValidationError,
} from 'class-validator'

export const CHAT_LOCALES = ['en', 'fr'] as const
export type ChatLocale = (typeof CHAT_LOCALES)[number]

export class ChatMessageDto {
  @IsIn(['user', 'assistant'])
  role!: 'user' | 'assistant'

  @IsString()
  @Matches(/\S/)
  @MaxLength(1500)
  content!: string
}

export class ChatRequestDto {
  @IsIn(CHAT_LOCALES)
  locale!: ChatLocale

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => ChatMessageDto)
  messages!: ChatMessageDto[]
}

/** Same 400 messages as the old Nitro handler. */
export function chatValidationMessage(errors: ValidationError[]): string {
  const requestLevel = errors.some((error) => {
    if (error.property !== 'messages') return true
    const constraints = Object.keys(error.constraints ?? {})
    return constraints.some((key) => key !== 'nestedValidation')
  })
  if (requestLevel) return 'Invalid chat request'
  return 'Invalid chat message'
}
