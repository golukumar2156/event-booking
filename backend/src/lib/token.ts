import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export type Role = 'USER' | 'ADMIN';

export interface TokenPayload {
  userId: number;
  role: Role;
}

/** Signs a short-lived JWT carrying only the user id and role needed for authorization. */
export function signToken({ userId, role }: TokenPayload): string {
  return jwt.sign({ sub: String(userId), role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

/** Returns the payload of a valid token, or null for anything expired, tampered or malformed. */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded === 'string') return null;
    const userId = Number(decoded.sub);
    if (!Number.isInteger(userId)) return null;
    return { userId, role: decoded.role as Role };
  } catch {
    return null;
  }
}
