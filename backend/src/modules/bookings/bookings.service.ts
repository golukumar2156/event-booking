import type { Booking, Event } from '@prisma/client';
import { AppError } from '../../errors/AppError';
import { prisma } from '../../lib/prisma';
import { withWriteConflictRetry } from '../../lib/withWriteConflictRetry';

export type BookingWithEvent = Booking & { event: Event };

const roundMoney = (amount: number): number => Math.round(amount * 100) / 100;

const hasStarted = (event: Event): boolean => event.startsAt.getTime() <= Date.now();

/** Ticket reservations. Every seat change happens inside a transaction with its booking row. */
export const bookingsService = {
  /**
   * Seats are decremented with a conditional `updateMany` (only if enough remain), so two
   * concurrent requests can never both take the last seats even without row locks.
   */
  book(userId: string, eventId: string, tickets: number): Promise<BookingWithEvent> {
    return withWriteConflictRetry(() =>
      prisma.$transaction(async (tx) => {
        const event = await tx.event.findUnique({ where: { id: eventId } });
        if (!event) throw AppError.notFound('Event not found');
        if (hasStarted(event)) {
          throw AppError.badRequest('EVENT_ALREADY_STARTED', 'This event has already started');
        }

        const { count } = await tx.event.updateMany({
          where: { id: eventId, seatsAvailable: { gte: tickets } },
          data: { seatsAvailable: { decrement: tickets } },
        });
        if (count === 0) {
          throw AppError.conflict('INSUFFICIENT_SEATS', 'Not enough seats available');
        }

        return tx.booking.create({
          data: { userId, eventId, tickets, totalPrice: roundMoney(event.price * tickets) },
          include: { event: true },
        });
      }),
    );
  },

  listForUser(userId: string): Promise<BookingWithEvent[]> {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
    });
  },
};
