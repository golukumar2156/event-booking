import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelBooking } from '../api/bookings';
import { BookingCard, BookingCardSkeleton } from '../components/bookings/BookingCard';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { useBookings } from '../hooks/useBookings';
import { useToast } from '../hooks/useToast';
import type { Booking } from '../types';
import { errorMessage } from '../utils/errors';
import { formatCurrency, formatDateTime, pluralize } from '../utils/format';

export function MyBookingsPage() {
  const { bookings, loading, error, reload } = useBookings();
  const toast = useToast();
  const [pending, setPending] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  async function confirmCancel() {
    if (!pending) return;
    setCancelling(true);
    try {
      await cancelBooking(pending.id);
      toast.success(`Booking for ${pending.event.name} cancelled.`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCancelling(false);
      setPending(null);
      reload();
    }
  }

  const confirmed = bookings.filter((b) => b.status === 'CONFIRMED').length;

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow text-violet">Your wallet</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">My bookings</h1>
        {!loading && !error && bookings.length > 0 && (
          <p className="mt-2 text-ink-soft">
            {pluralize(bookings.length, 'booking')} · {confirmed} confirmed
          </p>
        )}
      </header>

      {error ? (
        <ErrorBanner error={error} onRetry={reload} />
      ) : loading && bookings.length === 0 ? (
        <div className="grid gap-6 md:grid-cols-2" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <BookingCardSkeleton key={i} />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No tickets yet"
          message="When you book an event, your stubs will show up here."
          action={
            <Link
              to="/"
              className="inline-flex h-10 items-center rounded-lg bg-violet px-4 text-sm font-semibold text-white hover:bg-violet-dark"
            >
              Browse events
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {bookings.map((b) => (
            <BookingCard key={b.id} booking={b} onCancel={setPending} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={pending !== null}
        title="Cancel this booking?"
        message={
          pending && (
            <>
              <p>
                <strong className="text-ink">{pending.event.name}</strong> on{' '}
                {formatDateTime(pending.event.startsAt)}.
              </p>
              <p className="mt-2">
                {pluralize(pending.tickets, 'ticket')} · {formatCurrency(pending.totalPrice)}. Your
                seats go back on sale. This can’t be undone.
              </p>
            </>
          )
        }
        confirmLabel="Yes, cancel booking"
        busy={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}
