import { prisma } from '../../src/lib/prisma';

/** Wipes all tables so every test starts from a known empty state. */
export async function resetDb(): Promise<void> {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

export { prisma };
