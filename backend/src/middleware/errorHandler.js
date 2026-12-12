// Global error handler. Converts ApiError to JSON, logs unexpected errors,
// and — crucially — never leaks stack traces or Prisma internals to the client.

import { ApiError } from '../utils/apiError.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

export function notFoundHandler(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // Known operational error
  if (err instanceof ApiError) {
    if (err.statusCode >= 500) {
      logger.error('api_error', { status: err.statusCode, msg: err.message, path: req.originalUrl });
    } else {
      logger.warn('api_warning', { status: err.statusCode, msg: err.message, path: req.originalUrl });
    }
    return res.status(err.statusCode).json({
      error: err.name,
      message: err.message,
      details: err.details || undefined,
    });
  }

  // Zod validation error surfaced by validate middleware
  if (err.name === 'ZodError') {
    return res.status(422).json({
      error: 'VALIDATION_ERROR',
      message: 'Validation failed',
      details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }

  // Prisma known errors
  if (err.code === 'P2002') {
    return res.status(409).json({
      error: 'CONFLICT',
      message: 'A record with that value already exists',
      details: { fields: err.meta?.target },
    });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Record not found' });
  }

  // Unknown / unexpected — log full stack, return generic message
  logger.error('unhandled_error', {
    msg: err.message,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method,
  });

  return res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: env.IS_PROD ? 'An unexpected error occurred' : err.message,
    stack: env.IS_PROD ? undefined : err.stack,
  });
}