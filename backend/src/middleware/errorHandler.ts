import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/AppError';

function isMalformedJson(err: unknown): boolean {
  return (err as { type?: string })?.type === 'entity.parse.failed';
}

/**
 * Translates every thrown error into `{ error: { code, message } }`.
 * Unknown errors become a generic 500 so internals never leak to clients.
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const appError =
    err instanceof AppError
      ? err
      : isMalformedJson(err)
        ? AppError.validation('Request body is not valid JSON')
        : null;

  if (!appError) {
    console.error(err);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } });
    return;
  }

  res.status(appError.status).json({ error: { code: appError.code, message: appError.message } });
};
