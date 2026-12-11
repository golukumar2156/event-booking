import type { Booking, Event } from '../types';

const HOUR = 60 * 60 * 1000;

export function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: '64b7f0c2a1e4d3b2c1a09f01',
    code: 'ROCK-1',
    name: 'Indie Night',
    venue: 'Blue Frog, Mumbai',
    category: 'CONCERT',
    startsAt: new Date(Date.now() + 48 * HOUR).toISOString(),
    price: 499,
    seatsAvailable: 50,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

export function makeBooking(overrides: Partial<Booking> = {}): Booking {
  const event = overrides.event ?? makeEvent();
  return {
    id: '64b7f0c2a1e4d3b2c1a09f10',
    userId: '64b7f0c2a1e4d3b2c1a09fa1',
    eventId: event.id,
    tickets: 2,
    totalPrice: event.price * 2,
    status: 'CONFIRMED',
    bookedAt: new Date().toISOString(),
    cancelledAt: null,
    event,
    ...overrides,
  };
}

export const PAST = () => new Date(Date.now() - HOUR).toISOString();
