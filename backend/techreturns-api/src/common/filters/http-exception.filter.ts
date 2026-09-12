import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

function isErrorResponse(value: unknown): value is {
  message?: string | string[];
  error?: string;
  code?: string;
} {
  return typeof value === 'object' && value !== null;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';
    let code: string | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
      } else if (isErrorResponse(res)) {
        message = res.message ?? error;
        error = res.error ?? error;
        code = res.code;
      }
    }

    if (Array.isArray(message)) {
      message = message.join(' | ');
    }

    response.status(status).json({
      statusCode: status,
      message,
      error,
      code,
      timestamp: new Date().toISOString(),
    });
  }
}
