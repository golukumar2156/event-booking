import type { Event, EventInput } from '../types';

/** Only the fields that changed, so PUT doesn't resend e.g. an unchanged unique code. */
export function diffEventInput(original: Event, next: EventInput): Partial<EventInput> {
  const changes: Partial<EventInput> = {};
  if (next.code !== original.code) changes.code = next.code;
  if (next.name !== original.name) changes.name = next.name;
  if (next.venue !== original.venue) changes.venue = next.venue;
  if (next.category !== original.category) changes.category = next.category;
  if (new Date(next.startsAt).getTime() !== new Date(original.startsAt).getTime())
    changes.startsAt = next.startsAt;
  if (next.price !== original.price) changes.price = next.price;
  if (next.seatsAvailable !== original.seatsAvailable) changes.seatsAvailable = next.seatsAvailable;
  return changes;
}
