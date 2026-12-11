import { Prisma } from '@prisma/client';
import { prisma } from './prisma';

const MAX_ATTEMPTS = 8;
const BASE_DELAY_MS = 10;

const isWriteConflict = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Runs `work` in a Prisma interactive transaction. MongoDB aborts one of two transactions
 * that write the same document (surfaced as P2034), so the loser is retried with jittered
 * backoff against fresh data, where its conditional updates succeed or fail cleanly.
 */
export async function transaction<T>(
  work: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await prisma.$transaction(work);
    } catch (error) {
      if (!isWriteConflict(error) || attempt >= MAX_ATTEMPTS) throw error;
      await pause(BASE_DELAY_MS * attempt + Math.random() * BASE_DELAY_MS);
    }
  }
}
