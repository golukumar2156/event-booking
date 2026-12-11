import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../errors/AppError';

type RequestPart = 'body' | 'query' | 'params';

/**
 * Parses a request part with a zod schema and replaces it with the parsed value,
 * so controllers only ever see trusted, correctly typed input. `errorCode` lets a
 * route surface a more specific contract code than VALIDATION_ERROR.
 */
export function validate(
  schema: ZodType,
  part: RequestPart = 'body',
  errorCode = 'VALIDATION_ERROR',
): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const issue = result.error.issues[0];
      const where = issue.path.length ? `${issue.path.join('.')}: ` : '';
      next(AppError.badRequest(errorCode, `${where}${issue.message}`));
      return;
    }
    req[part] = result.data as never;
    next();
  };
}
