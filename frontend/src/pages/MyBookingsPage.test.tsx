import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import * as bookingsApi from '../api/bookings';
import { makeBooking } from '../test/fixtures';
import { renderWithProviders } from '../test/render';
import { MyBookingsPage } from './MyBookingsPage';

vi.mock('../api/bookings');
const myBookings = vi.mocked(bookingsApi.myBookings);
const cancelBooking = vi.mocked(bookingsApi.cancelBooking);

describe('MyBookingsPage', () => {
  it('confirms before cancelling, then refreshes the list', async () => {
    const user = userEvent.setup();
    const booking = makeBooking();
    myBookings
      .mockResolvedValueOnce([booking])
      .mockResolvedValueOnce([{ ...booking, status: 'CANCELLED' }]);
    cancelBooking.mockResolvedValue({ ...booking, status: 'CANCELLED' });

    renderWithProviders(<MyBookingsPage />);
    await user.click(await screen.findByRole('button', { name: /cancel booking for/i }));

    const dialog = screen.getByRole('dialog', { name: 'Cancel this booking?' });
    expect(cancelBooking).not.toHaveBeenCalled();
    await user.click(within(dialog).getByRole('button', { name: 'Yes, cancel booking' }));

    expect(cancelBooking).toHaveBeenCalledWith(booking.id);
    await waitFor(() => expect(myBookings).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /cancel booking for/i })).not.toBeInTheDocument(),
    );
  });

  it('shows an empty state', async () => {
    myBookings.mockResolvedValue([]);
    renderWithProviders(<MyBookingsPage />);
    expect(await screen.findByText('No tickets yet')).toBeInTheDocument();
  });
});
