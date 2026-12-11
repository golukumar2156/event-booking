import { describe, expect, it } from 'vitest';
import { makeBooking, makeEvent, PAST } from '../test/fixtures';
import { bookingBlockReason, canCancel, hasStarted, isLowSeats, isSoldOut } from './eventStatus';

describe('event status helpers', () => {
  it('detects sold out and low seats', () => {
    expect(isSoldOut({ seatsAvailable: 0 })).toBe(true);
    expect(isSoldOut({ seatsAvailable: 1 })).toBe(false);
    expect(isLowSeats({ seatsAvailable: 3 })).toBe(true);
    expect(isLowSeats({ seatsAvailable: 0 })).toBe(false);
    expect(isLowSeats({ seatsAvailable: 200 })).toBe(false);
  });

  it('detects started events relative to now', () => {
    const now = Date.parse('2026-06-01T10:00:00Z');
    expect(hasStarted({ startsAt: '2026-06-01T09:59:00Z' }, now)).toBe(true);
    expect(hasStarted({ startsAt: '2026-06-01T10:00:00Z' }, now)).toBe(true);
    expect(hasStarted({ startsAt: '2026-06-01T10:01:00Z' }, now)).toBe(false);
  });

  it('gives a booking block reason, preferring "Event started"', () => {
    expect(bookingBlockReason(makeEvent())).toBeNull();
    expect(bookingBlockReason(makeEvent({ seatsAvailable: 0 }))).toBe('Sold out');
    expect(bookingBlockReason(makeEvent({ startsAt: PAST() }))).toBe('Event started');
    expect(bookingBlockReason(makeEvent({ startsAt: PAST(), seatsAvailable: 0 }))).toBe(
      'Event started',
    );
  });

  it('only allows cancelling confirmed bookings for events that have not started', () => {
    expect(canCancel(makeBooking())).toBe(true);
    expect(canCancel(makeBooking({ status: 'CANCELLED' }))).toBe(false);
    expect(canCancel(makeBooking({ event: makeEvent({ startsAt: PAST() }) }))).toBe(false);
  });
});
