import type { User } from '@prisma/client';
import { prisma } from '../../src/lib/prisma';
import { type Role, signToken } from '../../src/lib/token';

let sequence = 0;

export interface AuthedUser {
  user: User;
  token: string;
  auth: { Authorization: string };
}

/** Inserts a user directly and returns a ready-to-use bearer token for it. */
export async function createUser(role: Role = 'USER'): Promise<AuthedUser> {
  sequence += 1;
  const user = await prisma.user.create({
    data: {
      name: `${role === 'ADMIN' ? 'Admin' : 'User'} ${sequence}`,
      email: `${role.toLowerCase()}${sequence}@example.com`,
      passwordHash: 'not-a-real-hash',
      role,
    },
  });
  const token = signToken({ userId: user.id, role });
  return { user, token, auth: { Authorization: `Bearer ${token}` } };
}

export const createAdmin = (): Promise<AuthedUser> => createUser('ADMIN');
