import type { User } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { AppError } from '../../errors/AppError';
import { prisma } from '../../lib/prisma';
import { type Role, signToken } from '../../lib/token';
import type { LoginInput, RegisterInput } from './auth.schemas';

const BCRYPT_ROUNDS = 10;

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

function issue(user: User): AuthResult {
  const role = user.role as Role;
  return {
    token: signToken({ userId: user.id, role }),
    user: { id: user.id, name: user.name, email: user.email, role },
  };
}

/**
 * Account creation and credential checks. Self-registration always yields a USER;
 * admins are provisioned via the seed.
 */
export const authService = {
  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw AppError.conflict('EMAIL_TAKEN', 'An account with this email already exists');
    }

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
