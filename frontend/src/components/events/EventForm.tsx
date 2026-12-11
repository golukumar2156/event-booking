import { useState, type FormEvent } from 'react';
import { CATEGORIES, type Event, type EventInput } from '../../types';
import { CATEGORY_META } from '../../utils/category';
import { errorMessage, isApiError } from '../../utils/errors';
import { fromDateTimeLocal, toDateTimeLocal } from '../../utils/format';
import {
  hasErrors,
  validateEventForm,
  type EventFormField,
  type EventFormValues,
  type FieldErrors,
} from '../../utils/validation';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

interface EventFormProps {
  initial?: Event;
  onSubmit: (input: EventInput) => Promise<void>;
  onCancel: () => void;
}

const toValues = (e?: Event): EventFormValues => ({
  code: e?.code ?? '',
  name: e?.name ?? '',
  venue: e?.venue ?? '',
  category: e?.category ?? '',
  startsAt: e ? toDateTimeLocal(e.startsAt) : '',
  price: e ? String(e.price) : '',
  seatsAvailable: e ? String(e.seatsAvailable) : '',
});

export function EventForm({ initial, onSubmit, onCancel }: EventFormProps) {
  const isEdit = Boolean(initial);
  const [values, setValues] = useState<EventFormValues>(() => toValues(initial));
  const [errors, setErrors] = useState<FieldErrors<EventFormField>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const field = (name: EventFormField) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      if (errors[name]) setErrors((errs) => ({ ...errs, [name]: undefined }));
    },
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validateEventForm(values, { isEdit });
    setErrors(found);
    setFormError(null);
    if (hasErrors(found)) return;

    setSubmitting(true);
    try {
      await onSubmit({
        code: values.code.trim(),
        name: values.name.trim(),
        venue: values.venue.trim(),
        category: values.category as EventInput['category'],
        startsAt: fromDateTimeLocal(values.startsAt),
        price: Number(values.price),
        seatsAvailable: Number(values.seatsAvailable),
      });
    } catch (err) {
      // Pin the duplicate-code conflict to the field it belongs to.
      if (isApiError(err, 'DUPLICATE_EVENT_CODE')) setErrors({ code: errorMessage(err) });
      else setFormError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Input
        label="Event code"
        placeholder="ROCK-2027"
        autoComplete="off"
        {...field('code')}
        hint="Unique, e.g. COLDPLAY-MUM-26"
      />
      <Select label="Category" {...field('category')}>
        <option value="" disabled>
          Choose…
        </option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {CATEGORY_META[c].label}
          </option>
        ))}
      </Select>
      <div className="sm:col-span-2">
        <Input label="Name" {...field('name')} />
      </div>
      <div className="sm:col-span-2">
        <Input label="Venue" {...field('venue')} />
      </div>
      <div className="sm:col-span-2">
        <Input label="Starts at" type="datetime-local" {...field('startsAt')} />
      </div>
      <Input
        label="Price (₹)"
        type="number"
        inputMode="decimal"
        min={0}
        step="0.01"
        {...field('price')}
      />
      <Input
        label="Seats available"
        type="number"
        inputMode="numeric"
        min={0}
        step={1}
        {...field('seatsAvailable')}
      />

      {formError && (
        <p
          role="alert"
          className="rounded-lg bg-stamp-light px-3 py-2 text-sm text-stamp-dark sm:col-span-2"
        >
          {formError}
        </p>
      )}

      <div className="mt-2 flex flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          {isEdit ? 'Save changes' : 'Create event'}
        </Button>
      </div>
    </form>
  );
}
