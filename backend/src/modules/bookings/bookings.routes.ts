import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireObjectIdParam } from '../../middleware/objectIdParam';
import { validate } from '../../middleware/validate';
import { bookTickets, cancelBooking, listMyBookings } from './bookings.controller';
import { bookTicketsSchema } from './bookings.schemas';

/** Mounted under /api/events: booking is an action on an event. */
export const eventBookingsRouter = Router();

eventBookingsRouter.post(
  '/:id/book',
  authenticate,
  requireObjectIdParam,
  validate(bookTicketsSchema, 'body', 'INVALID_TICKET_COUNT'),
  bookTickets,
);

/** Mounted under /api/bookings: the caller's own reservations. */
export const bookingsRouter = Router();

bookingsRouter.use(authenticate);

bookingsRouter.get('/me', listMyBookings);
bookingsRouter.post('/:id/cancel', requireObjectIdParam, cancelBooking);
