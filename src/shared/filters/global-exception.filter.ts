import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { DomainException } from '../exceptions/domain.exceptions';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: number;
    let message: string;
    let code: string;
    let details: any = null;

    // Handle different types of exceptions
    if (exception instanceof DomainException) {
      status = exception.statusCode;
      message = exception.message;
      code = exception.code;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      
      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        message = (exceptionResponse as any).message || exception.message;
        code = (exceptionResponse as any).error || 'HTTP_EXCEPTION';
        details = (exceptionResponse as any).details;
      } else {
        message = exception.message;
        code = 'HTTP_EXCEPTION';
      }
    } else if (exception instanceof QueryFailedError) {
      status = HttpStatus.BAD_REQUEST;
      code = 'DATABASE_ERROR';
      
      // Handle specific database errors
      const pgError = exception as any;
      
      if (pgError.code === '23502') { // NOT NULL constraint violation
        const column = pgError.column || 'unknown field';
        message = `Required field '${column}' is missing`;
      } else if (pgError.code === '23505') { // Unique constraint violation
        message = 'This record already exists (duplicate entry)';
      } else if (pgError.code === '23503') { // Foreign key constraint violation
        message = 'Referenced record does not exist';
      } else if (pgError.code === '22001') { // String data too long
        message = 'Input data is too long for the field';
      } else {
        message = 'Database operation failed';
        details = {
          constraint: pgError.constraint,
          table: pgError.table,
          column: pgError.column,
        };
      }
    } else if (exception instanceof Error) {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'An unexpected error occurred';
      code = 'INTERNAL_SERVER_ERROR';
      
      // In development, show the actual error
      if (process.env.NODE_ENV === 'development') {
        message = exception.message;
        details = {
          stack: exception.stack,
        };
      }
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'An unexpected error occurred';
      code = 'UNKNOWN_ERROR';
    }

    // Log the error
    const errorLog = {
      timestamp: new Date().toISOString(),
      method: request.method,
      url: request.url,
      status,
      code,
      message,
      userAgent: request.get('User-Agent'),
      ip: request.ip,
    };

    if (status >= 500) {
      this.logger.error('Internal Server Error', exception, errorLog);
    } else {
      this.logger.warn('Client Error', errorLog);
    }

    // Send error response
    const errorResponse = {
      success: false,
      error: {
        code,
        message,
        timestamp: new Date().toISOString(),
        path: request.url,
        method: request.method,
        ...(details && { details }),
      },
    };

    response.status(status).json(errorResponse);
  }
}