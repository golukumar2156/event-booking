import type { Event } from '@prisma/client';
import { prisma } from '../../lib/prisma';

/** Event catalogue queries and admin maintenance. */
export const eventsService = {
  /** Only events that have not started yet are bookable, so only those are listed. */
  listUpcoming(): Promise<Event[]> {
    return prisma.event.findMany({
      where: { startsAt: { gt: new Date() } },
      orderBy: { startsAt: 'asc' },
    });
  },
};
