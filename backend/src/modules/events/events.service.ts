import type { Event } from '@prisma/client';
import { AppError } from '../../errors/AppError';
import { prisma } from '../../lib/prisma';
import type { CreateEventInput, UpdateEventInput } from './events.schemas';

async function findOrThrow(id: number): Promise<Event> {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) throw AppError.notFound('Event not found');
  return event;
}

/** Codes must be unique across events; `exceptId` lets an event keep its own code on update. */
async function assertCodeAvailable(code: string, exceptId?: number): Promise<void> {
  const clash = await prisma.event.findUnique({ where: { code }, select: { id: true } });
  if (clash && clash.id !== exceptId) {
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

  async update(id: number, input: UpdateEventInput): Promise<Event> {
    await findOrThrow(id);
    if (input.code !== undefined) await assertCodeAvailable(input.code, id);
    return prisma.event.update({ where: { id }, data: input });
  },

  /** Bookings are removed by the schema's cascade rule along with the event. */
  async remove(id: number): Promise<void> {
    await findOrThrow(id);
    await prisma.event.delete({ where: { id } });
  },
};
