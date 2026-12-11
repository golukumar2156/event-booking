import type { Event } from '@prisma/client';
import { AppError } from '../../errors/AppError';
import { prisma } from '../../lib/prisma';
import type { CreateEventInput } from './events.schemas';

async function assertCodeAvailable(code: string): Promise<void> {
  const clash = await prisma.event.findUnique({ where: { code }, select: { id: true } });
  if (clash) {
    throw AppError.conflict('DUPLICATE_EVENT_CODE', `Event code "${code}" is already in use`);
  }
}

/** Event catalogue queries and admin maintenance. */
export const eventsService = {
  /** Only events that have not started yet are bookable, so only those are listed. */
  listUpcoming(): Promise<Event[]> {
    return prisma.event.findMany({
      where: { startsAt: { gt: new Date() } },
      orderBy: { startsAt: 'asc' },
    });
  },

  async create(input: CreateEventInput): Promise<Event> {
    await assertCodeAvailable(input.code);
    return prisma.event.create({ data: input });
  },
};
