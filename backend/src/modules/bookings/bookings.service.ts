import type { Booking, Event } from '@prisma/client';
import { AppError } from '../../errors/AppError';
import { prisma } from '../../lib/prisma';
import { withWriteConflictRetry } from '../../lib/withWriteConflictRetry';

export type BookingWithEvent = Booking & { event: Event };

const roundMoney = (amount: number): number => Math.round(amount * 100) / 100;

const alreadyCancelled = () =>
  AppError.badRequest('BOOKING_ALREADY_CANCELLED', 'This booking is already cancelled');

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

  /**
   * The CONFIRMED -> CANCELLED flip is a conditional update, so concurrent cancels of the
   * same booking cannot both succeed and return its seats twice.
   */
  cancel(userId: string, bookingId: string): Promise<BookingWithEvent> {
    return withWriteConflictRetry(() =>
      prisma.$transaction(async (tx) => {
        const booking = await tx.booking.findUnique({
          where: { id: bookingId },
          include: { event: true },
        });
        if (!booking) throw AppError.notFound('Booking not found');
        if (booking.userId !== userId)
          throw AppError.forbidden('You can only cancel your own bookings');
        if (booking.status === 'CANCELLED') throw alreadyCancelled();
        if (hasStarted(booking.event)) {
          throw AppError.badRequest(
            'EVENT_ALREADY_STARTED',
            'Cannot cancel after the event has started',
          );
        }

        const { count } = await tx.booking.updateMany({
          where: { id: bookingId, status: 'CONFIRMED' },
          data: { status: 'CANCELLED', cancelledAt: new Date() },
        });
        if (count === 0) throw alreadyCancelled();

        await tx.event.update({
          where: { id: booking.eventId },
          data: { seatsAvailable: { increment: booking.tickets } },
        });
        return tx.booking.findUniqueOrThrow({ where: { id: bookingId }, include: { event: true } });
      }),
    );
  },
};
