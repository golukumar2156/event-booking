import { CATEGORIES, type Category } from '../types';

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD = 6;

export function validateLogin(v: { email: string; password: string }) {
  const errors: FieldErrors<'email' | 'password'> = {};
  if (!v.email.trim()) errors.email = 'Email is required.';
  else if (!EMAIL_RE.test(v.email.trim())) errors.email = 'Enter a valid email address.';
  if (!v.password) errors.password = 'Password is required.';
  return errors;
}

export function validateRegister(v: {
  name: string;
  email: string;
  password: string;
  confirm: string;
}) {
  const errors: FieldErrors<'name' | 'email' | 'password' | 'confirm'> = validateLogin(v);
  if (!v.name.trim()) errors.name = 'Name is required.';
  if (v.password && v.password.length < MIN_PASSWORD)
    errors.password = `Password must be at least ${MIN_PASSWORD} characters.`;
  if (v.confirm !== v.password) errors.confirm = 'Passwords do not match.';
  return errors;
}

/** Returns an error message or null for a ticket count against available seats. */
export function validateTickets(raw: string, max: number): string | null {
  if (raw.trim() === '') return 'Enter how many tickets you want.';
  const n = Number(raw);
  if (!Number.isInteger(n)) return 'Tickets must be a whole number.';
  if (n < 1) return 'You need at least 1 ticket.';
  if (n > max) return `Only ${max} seat${max === 1 ? '' : 's'} left.`;
  return null;
}

export interface EventFormValues {
  code: string;
  name: string;
  venue: string;
  category: Category | '';
  startsAt: string;
  price: string;
  seatsAvailable: string;
}

export type EventFormField = keyof EventFormValues;

export function validateEventForm(v: EventFormValues, opts: { isEdit: boolean; now?: number }) {
  const errors: FieldErrors<EventFormField> = {};
  if (!v.code.trim()) errors.code = 'Code is required.';
  else if (!/^[A-Za-z0-9_-]+$/.test(v.code.trim()))
    errors.code = 'Use letters, numbers, dashes or underscores.';
  if (!v.name.trim()) errors.name = 'Name is required.';
  if (!v.venue.trim()) errors.venue = 'Venue is required.';
  if (!v.category || !CATEGORIES.includes(v.category)) errors.category = 'Pick a category.';

  if (!v.startsAt) errors.startsAt = 'Start date and time is required.';
  else if (Number.isNaN(new Date(v.startsAt).getTime())) errors.startsAt = 'Invalid date.';
  else if (!opts.isEdit && new Date(v.startsAt).getTime() <= (opts.now ?? Date.now()))
    errors.startsAt = 'New events must start in the future.';

  const price = Number(v.price);
  if (v.price.trim() === '') errors.price = 'Price is required.';
  else if (!Number.isFinite(price) || price < 0) errors.price = 'Price must be 0 or more.';

  const seats = Number(v.seatsAvailable);
  if (v.seatsAvailable.trim() === '') errors.seatsAvailable = 'Seats are required.';
  else if (!Number.isInteger(seats) || seats < 0)
    errors.seatsAvailable = 'Seats must be a whole number, 0 or more.';

  return errors;
}

export const hasErrors = (errors: object): boolean => Object.keys(errors).length > 0;
