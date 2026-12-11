import { useCallback, useMemo } from 'react';
import { listEvents, searchEvents } from '../api/events';
import type { Category, EventSearchParams } from '../types';
import { dayBoundToIso } from '../utils/format';
import { useAsync } from './useAsync';
import { useDebounce } from './useDebounce';

export interface EventFilterValues {
  q: string;
  venue: string;
  category: Category | '';
  from: string;
  to: string;
  minPrice: string;
  maxPrice: string;
}

export const EMPTY_FILTERS: EventFilterValues = {
  q: '',
  venue: '',
  category: '',
  from: '',
  to: '',
  minPrice: '',
  maxPrice: '',
};

export const hasActiveFilters = (f: EventFilterValues): boolean =>
  Object.values(f).some((v) => v.trim() !== '');

/** Converts form values into API search params, dropping blanks. */
export function toSearchParams(f: EventFilterValues, now: number = Date.now()): EventSearchParams {
  const params: EventSearchParams = {};
  if (f.q.trim()) params.q = f.q.trim();
  if (f.venue.trim()) params.venue = f.venue.trim();
  if (f.category) params.category = f.category;
  // Search includes past events unless `from` is set; this page lists upcoming ones only.
  params.from = f.from ? dayBoundToIso(f.from, 'start') : new Date(now).toISOString();
  if (f.to) params.to = dayBoundToIso(f.to, 'end');
  if (f.minPrice.trim() !== '' && !Number.isNaN(Number(f.minPrice)))
    params.minPrice = Number(f.minPrice);
  if (f.maxPrice.trim() !== '' && !Number.isNaN(Number(f.maxPrice)))
    params.maxPrice = Number(f.maxPrice);
  return params;
}

/** Calls /events/search when any filter is set, else /events. Typed fields are debounced. */
export function useEvents(filters: EventFilterValues) {
  const q = useDebounce(filters.q);
  const venue = useDebounce(filters.venue);
  const minPrice = useDebounce(filters.minPrice);
  const maxPrice = useDebounce(filters.maxPrice);
  const { category, from, to } = filters;

  const effective = useMemo<EventFilterValues>(
    () => ({ q, venue, category, from, to, minPrice, maxPrice }),
    [q, venue, category, from, to, minPrice, maxPrice],
  );

  const fetcher = useCallback(
    () => (hasActiveFilters(effective) ? searchEvents(toSearchParams(effective)) : listEvents()),
    [effective],
  );

  const result = useAsync(fetcher);
  return { ...result, events: result.data ?? [], isFiltered: hasActiveFilters(effective) };
}
