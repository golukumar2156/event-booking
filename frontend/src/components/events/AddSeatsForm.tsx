import { useState, type FormEvent } from 'react';
import { errorMessage } from '../../utils/errors';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface AddSeatsFormProps {
  currentSeats: number;
  onSubmit: (seats: number) => Promise<void>;
  onCancel: () => void;
}

export function AddSeatsForm({ currentSeats, onSubmit, onCancel }: AddSeatsFormProps) {
  const [raw, setRaw] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const seats = Number(raw);
    if (raw.trim() === '' || !Number.isInteger(seats) || seats < 1) {
      setError('Enter a whole number of at least 1.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(seats);
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  const preview =
    Number.isInteger(Number(raw)) && Number(raw) > 0 ? currentSeats + Number(raw) : null;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Input
        label="Seats to add"
        type="number"
        inputMode="numeric"
        min={1}
        step={1}
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        error={error ?? undefined}
        hint={preview !== null ? `New total: ${preview} seats` : `Currently ${currentSeats} seats`}
        data-autofocus
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          Add seats
        </Button>
      </div>
    </form>
  );
}
