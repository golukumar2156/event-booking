import type { Event } from '../../types';
import { bookingBlockReason } from '../../utils/eventStatus';
import { Button } from '../ui/Button';

interface BookButtonProps {
  event: Pick<Event, 'name' | 'startsAt' | 'seatsAvailable'>;
  onBook: () => void;
  now?: number;
}

export function BookButton({ event, onBook, now }: BookButtonProps) {
  const reason = bookingBlockReason(event, now);
  return (
    <Button
      onClick={onBook}
      disabled={reason !== null}
      variant={reason ? 'stamp' : 'primary'}
      aria-label={reason ? `${event.name}: ${reason}` : `Book tickets for ${event.name}`}
      className="shrink-0"
    >
      {reason ?? 'Book now'}
    </Button>
  );
}
