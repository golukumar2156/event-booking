import { ApiError } from '../api/client';

const FRIENDLY: Record<string, string> = {
  NETWORK_ERROR: 'Could not reach the server. Check that the API is running.',
  INVALID_CREDENTIALS: 'That email and password combination did not work.',
  EMAIL_TAKEN: 'An account with this email already exists.',
  DUPLICATE_EVENT_CODE: 'Another event already uses this code. Pick a unique one.',
  INSUFFICIENT_SEATS: 'Not enough seats left for that many tickets.',
  EVENT_ALREADY_STARTED: 'This event has already started.',
  BOOKING_ALREADY_CANCELLED: 'This booking was already cancelled.',
  INVALID_TICKET_COUNT: 'That ticket count is not valid.',
  FORBIDDEN: 'You do not have permission to do that.',
  NOT_FOUND: 'That item no longer exists.',
  UNAUTHORIZED: 'Your session has expired. Please log in again.',
};

/** Human-readable message for any thrown value. Validation errors keep the server's detail. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.code === 'VALIDATION_ERROR') return err.message;
    return FRIENDLY[err.code] ?? err.message;
  }
  if (err instanceof Error) return err.message;
  return 'Something went wrong.';
}

export const isApiError = (err: unknown, code?: string): err is ApiError =>
  err instanceof ApiError && (code === undefined || err.code === code);
