import { BadRequestException, ValidationPipe, type ValidationError } from '@nestjs/common'

export interface StrictValidationOptions {
  /** Reject unknown properties with a 400 (default true). When false they are silently stripped. */
  forbidUnknown?: boolean
}

/**
 * A ValidationPipe whose 400 carries one fixed, user-facing message (picked by the
 * failing property) instead of class-validator's per-constraint messages.
 */
export function strictValidationPipe(
  pickMessage: (errors: ValidationError[]) => string,
  options: StrictValidationOptions = {},
) {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: options.forbidUnknown ?? true,
    transform: true,
    stopAtFirstError: true,
    exceptionFactory: (errors) => new BadRequestException(pickMessage(errors)),
  })
}
