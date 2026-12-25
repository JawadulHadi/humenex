import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';

@Catch()
/**
 * AllExceptionsFilter for the Humenex API.
 * Normalizes API error responses and logging.
 */
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const isHttp = exception instanceof HttpException;
    const status = isHttp ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const resBody = isHttp ? exception.getResponse() : null;

    if (status >= 500) {
      const err = exception instanceof Error ? exception : new Error(String(exception));
      this.logger.error(
        `Unhandled ${request.method} ${request.url} -> ${status}: ${err.message}`,
        err.stack,
      );
    }

    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';

    if (typeof resBody === 'string') {
      message = resBody;
    } else if (resBody && typeof resBody === 'object') {
      const r = resBody as Record<string, unknown>;
      message = (r.message as string | string[]) ?? message;
      error = (r.error as string) ?? error;
    } else if (exception instanceof Error && status !== HttpStatus.INTERNAL_SERVER_ERROR) {
      message = exception.message;
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      error,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
