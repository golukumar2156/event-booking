import type { Event, Prisma } from '@prisma/client';
import { prisma } from '../../src/lib/prisma';

let sequence = 0;

const DAY_MS = 24 * 60 * 60 * 1000;

export const daysFromNow = (days: number): Date => new Date(Date.now() + days * DAY_MS);

/** Inserts an upcoming event with sensible defaults; override any field per test. */
export function createEvent(overrides: Partial<Prisma.EventCreateInput> = {}): Promise<Event> {
  sequence += 1;
  return prisma.event.create({
    data: {
      code: `EVT-${sequence}`,
      name: `Sample Event ${sequence}`,
      venue: 'Town Hall',
      category: 'CONCERT',
      startsAt: daysFromNow(10),
      price: 50,
      seatsAvailable: 100,
      ...overrides,
    },
  });
}
