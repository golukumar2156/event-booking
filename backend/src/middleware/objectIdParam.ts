import type { Request, RequestHandler } from 'express';
import { AppError } from '../errors/AppError';
import { isObjectId } from '../lib/objectId';

/**
 * Route `:id` params are MongoDB ObjectIds. A malformed id can never match a document,
 * so it is reported as 404 instead of letting Prisma fail on the cast.
 */
export const requireObjectIdParam: RequestHandler = (req, _res, next) => {
  next(isObjectId(req.params.id) ? undefined : AppError.notFound());
};

/** Reads the `:id` param previously checked by `requireObjectIdParam`. */
export const routeId = (req: Request): string => req.params.id;
