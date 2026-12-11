import { prisma } from '../../src/lib/prisma';

/** A well-formed ObjectId that no document will ever have. */
export const MISSING_ID = '0123456789abcdef01234567';

/** Wipes all collections so every test starts from a known empty state. */
export async function resetDb(): Promise<void> {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

export { prisma };
