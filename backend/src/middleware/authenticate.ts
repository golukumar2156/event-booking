import type { Request } from 'express';
import { AppError } from '../errors/AppError';
import { asyncHandler } from '../lib/asyncHandler';
import { prisma } from '../lib/prisma';
import { type Role, verifyToken } from '../lib/token';

export interface AuthUser {
  id: number;
  role: Role;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

function bearerToken(req: Request): string | null {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  return scheme === 'Bearer' && token ? token : null;
}

/**
 * Resolves the bearer token to a user that still exists. The role is read from the
 * database rather than the token so demotions and deletions take effect immediately.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = bearerToken(req);
  const payload = token ? verifyToken(token) : null;
  if (!payload) throw AppError.unauthorized();

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, role: true },
  });
  if (!user) throw AppError.unauthorized();

  req.user = { id: user.id, role: user.role as Role };
  next();
});

/** Narrows `req.user` for handlers mounted behind `authenticate`. */
export function currentUser(req: Request): AuthUser {
  if (!req.user) throw AppError.unauthorized();
  return req.user;
}
