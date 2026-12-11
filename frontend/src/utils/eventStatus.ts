import type { Booking, Event } from '../types';

export const LOW_SEAT_THRESHOLD = 10;

export const isSoldOut = (event: Pick<Event, 'seatsAvailable'>): boolean =>
  event.seatsAvailable <= 0;

export const hasStarted = (event: Pick<Event, 'startsAt'>, now: number = Date.now()): boolean =>
  new Date(event.startsAt).getTime() <= now;

export const isLowSeats = (event: Pick<Event, 'seatsAvailable'>): boolean =>
  event.seatsAvailable > 0 && event.seatsAvailable <= LOW_SEAT_THRESHOLD;

/** Why an event can't be booked, or null when it can. Started wins over sold out. */
export function bookingBlockReason(
  event: Pick<Event, 'startsAt' | 'seatsAvailable'>,
  now: number = Date.now(),
): 'Event started' | 'Sold out' | null {
  if (hasStarted(event, now)) return 'Event started';
  if (isSoldOut(event)) return 'Sold out';
  return null;
}

export const canCancel = (booking: Pick<Booking, 'status' | 'event'>, now: number = Date.now()) =>
  booking.status === 'CONFIRMED' && !hasStarted(booking.event, now);
