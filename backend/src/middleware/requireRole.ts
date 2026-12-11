import type { RequestHandler } from 'express';
import { AppError } from '../errors/AppError';
import type { Role } from '../lib/token';

/** Must run after `authenticate`; rejects authenticated users lacking one of the given roles. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) return next(AppError.unauthorized());
    if (!roles.includes(req.user.role)) return next(AppError.forbidden());
    next();
  };
}
