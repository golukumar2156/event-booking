import { describe, expect, it } from 'vitest';
import { makeEvent } from '../test/fixtures';
import { diffEventInput } from './eventDiff';

describe('diffEventInput', () => {
  it('returns only changed fields', () => {
    const ev = makeEvent();
    const next = {
      code: ev.code,
      name: 'Renamed',
      venue: ev.venue,
      category: ev.category,
      startsAt: new Date(ev.startsAt).toISOString(),
      price: ev.price,
      seatsAvailable: 99,
    };
    expect(diffEventInput(ev, next)).toEqual({ name: 'Renamed', seatsAvailable: 99 });
  });
});
