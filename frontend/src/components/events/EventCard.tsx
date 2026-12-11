import type { Event } from '../../types';
import { formatCurrency, formatTime } from '../../utils/format';
import { Icon } from '../ui/Icon';
import { BookButton } from './BookButton';
import { CategoryBadge } from './CategoryBadge';
import { SeatsLeft } from './SeatsLeft';

interface EventCardProps {
  event: Event;
  onBook: (event: Event) => void;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const date = new Date(event.startsAt);
  const headingId = `event-${event.id}-name`;
  return (
    <article
      aria-labelledby={headingId}
      className="ticket flex flex-col transition-transform duration-200 hover:-translate-y-1"
    >
      <div className="flex flex-1 gap-4 p-5">
        <time
          dateTime={event.startsAt}
          className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-paper text-ink"
        >
          <span className="eyebrow tracking-widest text-violet">
            {date.toLocaleDateString('en-IN', { month: 'short' })}
          </span>
          <span className="font-display text-2xl font-extrabold leading-none">
            {date.getDate()}
          </span>
        </time>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CategoryBadge category={event.category} />
            <span className="font-mono text-[11px] text-paper/50">No. {event.code}</span>
          </div>
          <h3
            id={headingId}
            className="mt-2 text-xl font-extrabold leading-snug [overflow-wrap:anywhere]"
          >
            {event.name}
          </h3>
          <ul className="mt-3 space-y-1.5 text-sm text-paper/70">
            <li className="flex items-center gap-2">
              <Icon name="clock" className="h-4 w-4 shrink-0 text-paper/40" />
              {date.toLocaleDateString('en-IN', { weekday: 'long' })}, {formatTime(event.startsAt)}
            </li>
            <li className="flex items-center gap-2">
              <Icon name="pin" className="h-4 w-4 shrink-0 text-paper/40" />
              <span className="truncate">{event.venue}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="ticket-divider flex items-end justify-between gap-3 px-5 pb-5 pt-4">
        <div>
          <p className="eyebrow text-paper/60">Admit one</p>
          <p className="font-display text-2xl font-extrabold">{formatCurrency(event.price)}</p>
          <SeatsLeft event={event} />
        </div>
        <BookButton event={event} onBook={() => onBook(event)} />
      </div>
    </article>
  );
}

export function EventCardSkeleton() {
  return (
    <div className="ticket flex flex-col" aria-hidden="true">
      <div className="flex gap-4 p-5">
        <div className="skeleton h-16 w-14" />
        <div className="flex-1 space-y-3">
          <div className="skeleton h-4 w-20" />
          <div className="skeleton h-6 w-3/4" />
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-4 w-2/3" />
        </div>
      </div>
      <div className="ticket-divider flex items-end justify-between px-5 pb-5 pt-4">
        <div className="space-y-2">
          <div className="skeleton h-7 w-24" />
          <div className="skeleton h-4 w-20" />
        </div>
        <div className="skeleton h-10 w-24" />
      </div>
    </div>
  );
}
