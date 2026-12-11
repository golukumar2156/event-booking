import type { Event, Prisma } from '@prisma/client';
import { AppError } from '../../errors/AppError';
import { escapeRegex } from '../../lib/escapeRegex';
import { prisma } from '../../lib/prisma';
import type {
  AddSeatsInput,
  CreateEventInput,
  SearchEventsQuery,
  UpdateEventInput,
} from './events.schemas';

async function findOrThrow(id: string): Promise<Event> {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) throw AppError.notFound('Event not found');
  return event;
}

/** Codes must be unique across events; `exceptId` lets an event keep its own code on update. */
async function assertCodeAvailable(code: string, exceptId?: string): Promise<void> {
  const clash = await prisma.event.findUnique({ where: { code }, select: { id: true } });
  if (clash && clash.id !== exceptId) {
    throw AppError.conflict('DUPLICATE_EVENT_CODE', `Event code "${code}" is already in use`);
  }
}

const containsText = (text: string): Prisma.StringFilter => ({
  contains: escapeRegex(text),
  mode: 'insensitive',
});

function toSearchWhere(f: SearchEventsQuery): Prisma.EventWhereInput {
  return {
    name: f.q ? containsText(f.q) : undefined,
    venue: f.venue ? containsText(f.venue) : undefined,
    category: f.category,
    startsAt: { gte: f.from, lte: f.to },
    price: { gte: f.minPrice, lte: f.maxPrice },
  };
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

  /** Unlike the listing, search includes past events unless `from` narrows the range. */
  search(filters: SearchEventsQuery): Promise<Event[]> {
    return prisma.event.findMany({ where: toSearchWhere(filters), orderBy: { startsAt: 'asc' } });
  },

  async create(input: CreateEventInput): Promise<Event> {
    await assertCodeAvailable(input.code);
    return prisma.event.create({ data: input });
  },

  async update(id: string, input: UpdateEventInput): Promise<Event> {
    await findOrThrow(id);
    if (input.code !== undefined) await assertCodeAvailable(input.code, id);
    return prisma.event.update({ where: { id }, data: input });
  },

  /** Bookings are removed by the schema's cascade rule along with the event. */
  async remove(id: string): Promise<void> {
    await findOrThrow(id);
    await prisma.event.delete({ where: { id } });
  },

  /** Incremented atomically in the database so it cannot race with concurrent bookings. */
  async addSeats(id: string, { seats }: AddSeatsInput): Promise<Event> {
    await findOrThrow(id);
    return prisma.event.update({ where: { id }, data: { seatsAvailable: { increment: seats } } });
  },
};
