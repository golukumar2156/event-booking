import type { RequestHandler } from 'express';
import { AppError } from '../errors/AppError';

/** Catch-all for unmatched routes so clients always receive the standard error envelope. */
export const notFound: RequestHandler = (req, _res, next) => {
  next(AppError.notFound(`Route ${req.method} ${req.path} not found`));
};
