import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../api/client';
import * as eventsApi from '../../api/events';
import { makeBooking, makeEvent } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';
import { BookingModal } from './BookingModal';

vi.mock('../../api/events');
const bookEvent = vi.mocked(eventsApi.bookEvent);

// Intl output for INR uses non-breaking spaces in some runtimes; compare digits only.
const totalText = () => screen.getByRole('status', { hidden: true }).textContent ?? '';
const digits = (s: string) => s.replace(/[^\d]/g, '');

function setup(seats = 3) {
  const onBooked = vi.fn();
  const onClose = vi.fn();
  const event = makeEvent({ price: 250, seatsAvailable: seats });
  renderWithProviders(<BookingModal event={event} onClose={onClose} onBooked={onBooked} />);
  return { event, onBooked, onClose, input: screen.getByLabelText('Tickets') };
}

beforeEach(() => {
  bookEvent.mockReset();
});

describe('BookingModal', () => {
  it('is an accessible dialog labelled by the event name', () => {
    setup();
    expect(screen.getByRole('dialog', { name: 'Indie Night' })).toBeInTheDocument();
  });

  it('steps between 1 and seatsAvailable and updates the live total', async () => {
    const user = userEvent.setup();
    const { input } = setup(3);
    const minus = screen.getByRole('button', { name: /remove one ticket/i });
    const plus = screen.getByRole('button', { name: /add one ticket/i });

    expect(input).toHaveValue(1);
    expect(minus).toBeDisabled();
    expect(digits(totalText())).toBe('250');

    await user.click(plus);
    await user.click(plus);
    expect(input).toHaveValue(3);
    expect(plus).toBeDisabled();
    expect(digits(totalText())).toBe('750');
  });

  it('shows a validation error and blocks submit when exceeding available seats', async () => {
    const user = userEvent.setup();
    const { input } = setup(3);
    await user.clear(input);
    await user.type(input, '5');
    expect(screen.getByText('Only 3 seats left.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /confirm booking/i })).toBeDisabled();
    expect(bookEvent).not.toHaveBeenCalled();
  });

  it('books the chosen ticket count', async () => {
    const user = userEvent.setup();
    const { event, onBooked } = setup(5);
    const booking = makeBooking({ event, tickets: 2 });
    bookEvent.mockResolvedValue(booking);

    await user.click(screen.getByRole('button', { name: /add one ticket/i }));
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(bookEvent).toHaveBeenCalledWith(event.id, 2);
    await waitFor(() => expect(onBooked).toHaveBeenCalledWith(booking));
  });

  it('shows a friendly server error', async () => {
    const user = userEvent.setup();
    setup(5);
    bookEvent.mockRejectedValue(new ApiError(409, 'INSUFFICIENT_SEATS', 'Not enough seats'));
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/not enough seats left/i);
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    const { onClose } = setup();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });
});
