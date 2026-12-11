import { useState, type FormEvent } from 'react';
import { bookEvent } from '../../api/events';
import { useToast } from '../../hooks/useToast';
import type { Booking, Event } from '../../types';
import { errorMessage } from '../../utils/errors';
import { formatCurrency, formatDateTime, pluralize } from '../../utils/format';
import { validateTickets } from '../../utils/validation';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Modal } from '../ui/Modal';

interface BookingModalProps {
  event: Event;
  onClose: () => void;
  onBooked: (booking: Booking) => void;
}

/** Mount with `key={event.id}` so state resets per event. */
export function BookingModal({ event, onClose, onBooked }: BookingModalProps) {
  const max = event.seatsAvailable;
  const [raw, setRaw] = useState('1');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const toast = useToast();

  const error = validateTickets(raw, max);
  const count = error ? null : Number(raw);
  const current = Number.isFinite(Number(raw)) ? Number(raw) : 1;
  const step = (delta: number) => {
    setTouched(true);
    setRaw(String(Math.min(max, Math.max(1, Math.round(current) + delta))));
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (count === null) return;
    setSubmitting(true);
    setServerError(null);
    try {
      const booking = await bookEvent(event.id, count);
      toast.success(`Booked ${pluralize(count, 'ticket')} for ${event.name}.`);
      onBooked(booking);
    } catch (err) {
      setServerError(errorMessage(err));
      setSubmitting(false);
    }
  }

  const showError = touched && error;

  return (
    <Modal
      open
      onClose={submitting ? () => undefined : onClose}
      title={event.name}
      description={
        <>
          {formatDateTime(event.startsAt)} · {event.venue}
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="ticket-count" className="eyebrow text-ink-soft">
          Tickets
        </label>
        <div className="mt-2 flex items-center gap-3">
          <Button
            variant="ghost"
            size="lg"
            aria-label="Remove one ticket"
            onClick={() => step(-1)}
            disabled={current <= 1}
            className="w-12 px-0"
          >
            <Icon name="minus" />
          </Button>
          <input
            id="ticket-count"
            type="number"
            inputMode="numeric"
            min={1}
            max={max}
            value={raw}
            onChange={(e) => {
              setTouched(true);
              setRaw(e.target.value);
            }}
            aria-invalid={showError ? true : undefined}
            aria-describedby="ticket-count-help"
            className="field-input h-12 w-20 text-center font-display text-xl font-bold [appearance:textfield]"
          />
          <Button
            variant="ghost"
            size="lg"
            aria-label="Add one ticket"
            onClick={() => step(1)}
            disabled={current >= max}
            className="w-12 px-0"
          >
            <Icon name="plus" />
          </Button>
        </div>
        <p
          id="ticket-count-help"
          className={`mt-2 text-sm ${showError ? 'font-medium text-stamp-dark' : 'text-ink-faint'}`}
        >
          {showError ? error : `${formatCurrency(event.price)} each · ${max} available`}
        </p>

        <div className="mt-6 flex items-end justify-between rounded-xl bg-ink px-4 py-3 text-paper">
          <span className="eyebrow text-paper/60">Total</span>
          <output aria-live="polite" className="font-display text-3xl font-extrabold">
            {formatCurrency((count ?? 0) * event.price)}
          </output>
        </div>

        {serverError && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-stamp-light px-3 py-2 text-sm text-stamp-dark"
          >
            {serverError}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting} disabled={count === null}>
            Confirm booking
          </Button>
        </div>
      </form>
    </Modal>
  );
}
