import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireObjectIdParam } from '../../middleware/objectIdParam';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import {
  addSeats,
  createEvent,
  deleteEvent,
  listUpcoming,
  searchEvents,
  updateEvent,
} from './events.controller';
import {
  addSeatsSchema,
  createEventSchema,
  searchEventsSchema,
  updateEventSchema,
} from './events.schemas';

export const eventsRouter = Router();
const adminOnly = requireRole('ADMIN');

eventsRouter.use(authenticate);

eventsRouter.get('/', listUpcoming);
eventsRouter.get('/search', validate(searchEventsSchema, 'query'), searchEvents);
eventsRouter.post('/', adminOnly, validate(createEventSchema), createEvent);
eventsRouter.put('/:id', adminOnly, requireObjectIdParam, validate(updateEventSchema), updateEvent);
eventsRouter.delete('/:id', adminOnly, requireObjectIdParam, deleteEvent);
eventsRouter.post(
  '/:id/add-seats',
  adminOnly,
  requireObjectIdParam,
  validate(addSeatsSchema),
  addSeats,
);
