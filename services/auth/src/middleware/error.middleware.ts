import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { AppError } from '../utils/error.util.js';

export const notFoundHandler = (request: Request, response: Response): Response => {
  return response.status(404).json({
    success: false,
    message: `Route not found: ${request.method} ${request.originalUrl}`,
    error: {
      code: 'ROUTE_NOT_FOUND',
    },
    correlationId: request.correlationId,
  });
};

export const errorHandler = (
  error: unknown,
  request: Request,
  response: Response,
  _next: NextFunction,
): Response => {
  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      success: false,
      message: error.message,
      error: {
        code: error.code,
        details: error.details,
      },
      correlationId: request.correlationId,
    });
  }

  if (error instanceof ZodError) {
    return response.status(400).json({
      success: false,
      message: 'Request validation failed',
      error: {
        code: 'VALIDATION_ERROR',
        details: error.flatten(),
      },
      correlationId: request.correlationId,
    });
  }

  console.error(error);

  return response.status(500).json({
    success: false,
    message: 'An unexpected error occurred',
    error: {
      code: 'INTERNAL_SERVER_ERROR',
    },
    correlationId: request.correlationId,
  });
};
