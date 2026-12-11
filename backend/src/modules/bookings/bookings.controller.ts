import { asyncHandler } from '../../lib/asyncHandler';
import { routeId } from '../../middleware/objectIdParam';
import { currentUser } from '../../middleware/authenticate';
import { bookingsService } from './bookings.service';

export const bookTickets = asyncHandler(async (req, res) => {
  const booking = await bookingsService.book(currentUser(req).id, routeId(req), req.body.tickets);
  res.status(201).json(booking);
});

export const listMyBookings = asyncHandler(async (req, res) => {
  res.json(await bookingsService.listForUser(currentUser(req).id));
});

export const cancelBooking = asyncHandler(async (req, res) => {
  res.json(await bookingsService.cancel(currentUser(req).id, routeId(req)));
});
