import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);
  constructor(private readonly config: ConfigService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest();
    const response = http.getResponse();
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const production = this.config.getOrThrow('nodeEnv') === 'production';
    if (status >= 500)
      this.logger.error(
        `${request.method} ${request.url}: ${exception instanceof Error ? exception.message : String(exception)}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    const body =
      exception instanceof HttpException ? exception.getResponse() : undefined;
    const message =
      status >= 500 && production
        ? 'Internal Server Error'
        : typeof body === 'object' && body && 'message' in body
          ? body.message
          : exception instanceof Error
            ? exception.message
            : 'Internal Server Error';
    response.status(status).json({
      status: status >= 500 ? 'error' : 'fail',
      message,
      errors: status >= 500 && production ? null : undefined,
    });
  }
}
