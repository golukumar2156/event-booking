import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { isObjectId } from './objectId';

export type Role = 'USER' | 'ADMIN';

export interface TokenPayload {
  userId: string;
  role: Role;
}

/** Signs a short-lived JWT carrying only the user id and role needed for authorization. */
export function signToken({ userId, role }: TokenPayload): string {
  return jwt.sign({ sub: userId, role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

/** Returns the payload of a valid token, or null for anything expired, tampered or malformed. */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded === 'string') return null;
    if (!isObjectId(decoded.sub)) return null;
    return { userId: decoded.sub, role: decoded.role as Role };
  } catch {
    return null;
  }
}
