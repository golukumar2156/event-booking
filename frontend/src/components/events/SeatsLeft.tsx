import type { Event } from '../../types';
import { isLowSeats, isSoldOut } from '../../utils/eventStatus';
import { pluralize } from '../../utils/format';

/** Seat count line, styled for dark ticket cards. */
export function SeatsLeft({ event }: { event: Pick<Event, 'seatsAvailable'> }) {
  if (isSoldOut(event)) {
    return <p className="text-sm text-paper/50 line-through">No seats left</p>;
  }
  if (isLowSeats(event)) {
    return (
      <p className="flex items-center gap-1.5 text-sm font-semibold text-stamp">
        <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-stamp" />
        Only {pluralize(event.seatsAvailable, 'seat')} left
      </p>
    );
  }
  return <p className="text-sm text-paper/70">{pluralize(event.seatsAvailable, 'seat')} left</p>;
}
