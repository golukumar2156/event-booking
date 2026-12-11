import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as eventsApi from '../api/events';
import { makeEvent } from '../test/fixtures';
import { EMPTY_FILTERS, hasActiveFilters, toSearchParams, useEvents } from './useEvents';

vi.mock('../api/events');
const listEvents = vi.mocked(eventsApi.listEvents);
const searchEvents = vi.mocked(eventsApi.searchEvents);

describe('toSearchParams', () => {
  it('drops blanks, converts numbers and defaults `from` to now', () => {
    const now = Date.parse('2026-01-01T00:00:00Z');
    const params = toSearchParams({ ...EMPTY_FILTERS, q: ' jazz ', minPrice: '100' }, now);
    expect(params).toEqual({ q: 'jazz', minPrice: 100, from: '2026-01-01T00:00:00.000Z' });
  });

  it('knows when filters are active', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, category: 'SPORTS' })).toBe(true);
  });
});

describe('useEvents', () => {
  it('uses /events with no filters and /events/search otherwise', async () => {
    listEvents.mockResolvedValue([makeEvent()]);
    searchEvents.mockResolvedValue([]);

    const { result, rerender } = renderHook(({ f }) => useEvents(f), {
      initialProps: { f: EMPTY_FILTERS },
    });
    await waitFor(() => expect(result.current.events).toHaveLength(1));
    expect(listEvents).toHaveBeenCalledOnce();

    rerender({ f: { ...EMPTY_FILTERS, category: 'SPORTS' } });
    await waitFor(() => expect(searchEvents).toHaveBeenCalled());
    expect(searchEvents.mock.calls[0]?.[0]).toMatchObject({ category: 'SPORTS' });
    await waitFor(() => expect(result.current.events).toHaveLength(0));
  });
});
