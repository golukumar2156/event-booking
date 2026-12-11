import { Prisma } from '@prisma/client';

const MAX_ATTEMPTS = 8;
const BASE_DELAY_MS = 10;

const isWriteConflict = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * MongoDB aborts one of two transactions that write the same document (write conflict,
 * surfaced by Prisma as P2034). Retrying with jittered backoff lets the loser re-run
 * against fresh data, where its conditional update then succeeds or fails cleanly.
 */
export async function withWriteConflictRetry<T>(work: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await work();
    } catch (error) {
      if (!isWriteConflict(error) || attempt >= MAX_ATTEMPTS) throw error;
      await pause(BASE_DELAY_MS * attempt + Math.random() * BASE_DELAY_MS);
    }
  }
}
