import { useState } from 'react';
import { BookingModal } from '../components/events/BookingModal';
import { EventCard, EventCardSkeleton } from '../components/events/EventCard';
import { EventFilters } from '../components/events/EventFilters';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { useAuth } from '../hooks/useAuth';
import { EMPTY_FILTERS, useEvents, type EventFilterValues } from '../hooks/useEvents';
import { CATEGORIES, type Event } from '../types';
import { CATEGORY_META } from '../utils/category';
import { pluralize } from '../utils/format';

export function EventsPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<EventFilterValues>(EMPTY_FILTERS);
  const [selected, setSelected] = useState<Event | null>(null);
  const { events, loading, error, reload, isFiltered } = useEvents(filters);

  const firstName = user?.name.split(' ')[0];

  return (
    <div className="space-y-10">
      <section className="grid items-end gap-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="eyebrow text-violet">Hey {firstName} · Upcoming events</p>
          <h1 className="mt-3 text-5xl font-extrabold leading-[0.95] sm:text-6xl lg:text-7xl">
            Find the show.
            <br />
            <span className="text-violet">Get your seats.</span>
          </h1>
        </div>
        <div className="space-y-4 md:pb-2">
          <p className="text-lg text-ink-soft">
            Concerts, conferences, matches and plays. Pick a date, grab a seat, keep the stub.
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Quick category filter">
            {CATEGORIES.map((c) => {
              const active = filters.category === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilters((f) => ({ ...f, category: active ? '' : c }))}
                  className={`rounded-full px-3 py-1 text-sm font-semibold ring-2 ring-inset transition-colors ${
                    active ? 'bg-ink text-paper ring-ink' : 'ring-ink/15 hover:ring-ink/40'
                  }`}
                >
                  {CATEGORY_META[c].label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <EventFilters
        values={filters}
        onChange={setFilters}
        onReset={() => setFilters(EMPTY_FILTERS)}
      />

      <section aria-labelledby="results-heading" aria-busy={loading}>
        <div className="mb-5 flex items-baseline justify-between">
          <h2 id="results-heading" className="text-2xl font-extrabold">
            {isFiltered ? 'Search results' : 'On sale now'}
          </h2>
          {!loading && !error && (
            <p className="eyebrow text-ink-faint" aria-live="polite">
              {pluralize(events.length, 'event')}
            </p>
          )}
        </div>

        {error ? (
          <ErrorBanner error={error} onRetry={reload} />
        ) : loading && events.length === 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <EventCardSkeleton key={i} />
            ))}
          </div>
        ) : events.length === 0 ? (
          <EmptyState
            title={isFiltered ? 'No matching events' : 'Nothing on sale yet'}
            message={
              isFiltered
                ? 'Try widening your dates, price range or search terms.'
                : 'Check back soon. New events are added all the time.'
            }
            action={
              isFiltered && (
                <Button variant="ghost" onClick={() => setFilters(EMPTY_FILTERS)}>
                  Clear filters
                </Button>
              )
            }
          />
        ) : (
          <div
            className={`grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${loading ? 'opacity-60' : ''}`}
          >
            {events.map((event) => (
              <EventCard key={event.id} event={event} onBook={setSelected} />
            ))}
          </div>
        )}
      </section>

      {selected && (
        <BookingModal
          key={selected.id}
          event={selected}
          onClose={() => setSelected(null)}
          onBooked={() => {
            setSelected(null);
            reload();
          }}
        />
      )}
    </div>
  );
}
