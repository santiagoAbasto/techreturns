import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: any = 'Internal server error';
    let error = 'Internal Server Error';
    let code: string | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse() as any;

      if (typeof res === 'string') {
        message = res;
      } else {
        message = res.message ?? res;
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
