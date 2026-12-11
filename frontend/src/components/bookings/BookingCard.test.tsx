import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeBooking, makeEvent, PAST } from '../../test/fixtures';
import { BookingCard } from './BookingCard';

describe('BookingCard', () => {
  it('offers cancel for a confirmed upcoming booking', async () => {
    const onCancel = vi.fn();
    const booking = makeBooking();
    render(<BookingCard booking={booking} onCancel={onCancel} />);
    expect(screen.getByText('Confirmed')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /cancel booking/i }));
    expect(onCancel).toHaveBeenCalledWith(booking);
  });

  it('hides cancel for cancelled bookings', () => {
    render(
      <BookingCard
        booking={makeBooking({ status: 'CANCELLED', cancelledAt: new Date().toISOString() })}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getAllByText('Cancelled').length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });

  it('hides cancel once the event has started', () => {
    render(
      <BookingCard
        booking={makeBooking({ event: makeEvent({ startsAt: PAST() }) })}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });
});
