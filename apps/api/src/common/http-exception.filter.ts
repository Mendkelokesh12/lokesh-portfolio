import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common'
import type { Response } from 'express'

/**
 * Keeps the error body shape the old Nitro `createError({ statusCode, statusMessage })`
 * produced, so the web client can keep reading `body.statusMessage`.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>()

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR
    let statusMessage = 'Internal Server Error'

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus()
      const body = exception.getResponse()
      if (typeof body === 'string') {
        statusMessage = body
      } else if (body && typeof body === 'object') {
        const message = (body as { message?: unknown }).message
        if (typeof message === 'string') statusMessage = message
        else if (Array.isArray(message) && typeof message[0] === 'string') statusMessage = message[0]
        else statusMessage = exception.message
      }
    } else {
      this.logger.error(exception instanceof Error ? exception.stack || exception.message : String(exception))
    }

    if (!res.headersSent) {
      res.status(statusCode).json({ statusCode, statusMessage, message: statusMessage })
    }
  }
}
