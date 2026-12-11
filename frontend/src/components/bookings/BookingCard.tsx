import type { Booking } from '../../types';
import { canCancel, hasStarted } from '../../utils/eventStatus';
import { formatCurrency, formatDate, formatDateTime, pluralize } from '../../utils/format';
import { CategoryBadge } from '../events/CategoryBadge';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';

interface BookingCardProps {
  booking: Booking;
  onCancel: (booking: Booking) => void;
  now?: number;
}

export function BookingCard({ booking, onCancel, now }: BookingCardProps) {
  const { event } = booking;
  const cancelled = booking.status === 'CANCELLED';
  const past = hasStarted(event, now);
  const headingId = `booking-${booking.id}-name`;

  return (
    <article
      aria-labelledby={headingId}
      className={`ticket flex flex-col ${cancelled ? 'opacity-70' : ''}`}
    >
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={cancelled ? 'stamp' : 'mint'}>{cancelled ? 'Cancelled' : 'Confirmed'}</Badge>
          <CategoryBadge category={event.category} />
          {past && !cancelled && <Badge tone="muted">Past</Badge>}
          <span className="ml-auto font-mono text-[11px] text-paper/50">#{booking.id}</span>
        </div>
        <h3
          id={headingId}
          className={`mt-3 text-xl font-extrabold leading-snug [overflow-wrap:anywhere] ${cancelled ? 'line-through decoration-stamp decoration-2' : ''}`}
        >
          {event.name}
        </h3>
        <ul className="mt-3 space-y-1.5 text-sm text-paper/70">
          <li className="flex items-center gap-2">
            <Icon name="calendar" className="h-4 w-4 shrink-0 text-paper/40" />
            {formatDateTime(event.startsAt)}
          </li>
          <li className="flex items-center gap-2">
            <Icon name="pin" className="h-4 w-4 shrink-0 text-paper/40" />
            {event.venue}
          </li>
        </ul>
      </div>
      <div className="ticket-divider flex flex-wrap items-end justify-between gap-3 px-5 pb-5 pt-4">
        <div>
          <p className="eyebrow text-paper/60">Admit {pluralize(booking.tickets, 'guest')}</p>
          <p className="font-display text-2xl font-extrabold">
            {formatCurrency(booking.totalPrice)}
          </p>
          <p className="text-xs text-paper/50">
            Booked {formatDate(booking.bookedAt)}
            {booking.cancelledAt && ` · Cancelled ${formatDate(booking.cancelledAt)}`}
          </p>
        </div>
        {canCancel(booking, now) ? (
          <Button
            size="sm"
            onClick={() => onCancel(booking)}
            variant="dangerOnDark"
            aria-label={`Cancel booking for ${event.name}`}
          >
            Cancel booking
          </Button>
        ) : (
          <div aria-hidden="true" className="barcode h-8 w-24 text-paper/30" />
        )}
      </div>
    </article>
  );
}

export function BookingCardSkeleton() {
  return (
    <div aria-hidden="true" className="ticket">
      <div className="space-y-3 p-5">
        <div className="skeleton h-5 w-32" />
        <div className="skeleton h-6 w-2/3" />
        <div className="skeleton h-4 w-1/2" />
      </div>
      <div className="ticket-divider flex justify-between px-5 pb-5 pt-4">
        <div className="skeleton h-8 w-28" />
        <div className="skeleton h-8 w-24" />
      </div>
    </div>
  );
}
