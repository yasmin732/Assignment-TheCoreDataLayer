import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
} from '@nestjs/common';
import { MongoServerError } from 'mongodb';

@Catch()
export class MongoExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    if (
      exception instanceof MongoServerError &&
      exception.code === 11000
    ) {
      const response = host.switchToHttp().getResponse();
      const request = host.switchToHttp().getRequest();
      const conflict = new ConflictException(
        'A record with the same unique value already exists.',
      );
      response.status(conflict.getStatus()).json({
        statusCode: conflict.getStatus(),
        message: conflict.message,
        error: conflict.name,
        path: request.url,
      });
      return;
    }

    // Let Nest's standard exception handling process all other errors.
    const response = host.switchToHttp().getResponse();
    const status =
      typeof (exception as any)?.getStatus === 'function'
        ? (exception as any).getStatus()
        : 500;
    const body =
      typeof (exception as any)?.getResponse === 'function'
        ? (exception as any).getResponse()
        : { statusCode: 500, message: 'Internal server error' };
    response.status(status).json(body);
  }
}
