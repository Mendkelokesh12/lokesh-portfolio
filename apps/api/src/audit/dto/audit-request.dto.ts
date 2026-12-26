import {
  AUDIT_LIMITS,
  isValidEmail,
  isValidUrl,
} from '@portfolio/shared'
import { Transform } from 'class-transformer'
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  registerDecorator,
  type ValidationError,
  type ValidationOptions,
} from 'class-validator'

function SharedCheck(name: string, check: (value: string) => boolean, options?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name,
      target: object.constructor,
      propertyName,
      options,
      validator: {
        validate: (value: unknown) => typeof value === 'string' && check(value),
      },
    })
  }
}

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value)

export class AuditRequestDto {
  @IsIn(['en', 'fr'])
  locale!: 'en' | 'fr'

  @Transform(trim)
  @IsString()
  @Matches(/\S/)
  @MaxLength(AUDIT_LIMITS.nameMax)
  name!: string

  @Transform(trim)
  @IsString()
  @SharedCheck('isSharedEmail', isValidEmail)
  email!: string

  @Transform(trim)
  @IsString()
  @Matches(/\S/)
  @MaxLength(AUDIT_LIMITS.messageMax)
  message!: string

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(AUDIT_LIMITS.urlMax)
  @SharedCheck('isSharedUrl', isValidUrl)
  url?: string

  /** Honeypot checkbox. Humans never tick it. */
  @IsOptional()
  @IsBoolean()
  botcheck?: boolean
}

const INVALID = {
  en: 'Invalid audit request. Check the form fields and try again.',
  fr: 'Demande d’audit invalide. Vérifiez les champs du formulaire.',
} as const

export function auditValidationMessage(errors: ValidationError[]): string {
  const target = errors[0]?.target as { locale?: unknown } | undefined
  return target?.locale === 'fr' ? INVALID.fr : INVALID.en
}
