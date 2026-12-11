import { PrismaClient } from '@prisma/client';

/** Single shared Prisma client so the app never opens more than one connection pool. */
export const prisma = new PrismaClient();
