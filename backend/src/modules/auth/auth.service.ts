import type { User } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../errors/AppError';
import { prisma } from '../../lib/prisma';
import type { LoginInput, RegisterInput } from './auth.schemas';

const BCRYPT_ROUNDS = 10;

export type Role = 'USER' | 'ADMIN';

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}

function toPublicUser(user: User): PublicUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role as Role };
}

function signToken(user: PublicUser): string {
  return jwt.sign({ sub: String(user.id), role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

function issue(user: User): AuthResult {
  const publicUser = toPublicUser(user);
  return { token: signToken(publicUser), user: publicUser };
}

/**
 * Account creation and credential checks. Self-registration always yields a USER;
 * admins are provisioned via the seed.
 */
export const authService = {
  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing)
      throw AppError.conflict('EMAIL_TAKEN', 'An account with this email already exists');

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const user = await prisma.user.create({
      data: { name: input.name, email: input.email, passwordHash, role: 'USER' },
    });
    return issue(user);
  },

  /** Unknown email and wrong password fail identically so accounts cannot be enumerated. */
  async login(input: LoginInput): Promise<AuthResult> {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    const passwordMatches = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
    if (!user || !passwordMatches) {
      throw AppError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
    }
    return issue(user);
  },
};
