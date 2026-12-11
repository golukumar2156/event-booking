import { Router } from 'express';
import { idParamsSchema } from '../../lib/schemas';
import { authenticate } from '../../middleware/authenticate';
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
const validId = validate(idParamsSchema, 'params');

eventsRouter.use(authenticate);

eventsRouter.get('/', listUpcoming);
eventsRouter.get('/search', validate(searchEventsSchema, 'query'), searchEvents);
eventsRouter.post('/', adminOnly, validate(createEventSchema), createEvent);
eventsRouter.put('/:id', adminOnly, validId, validate(updateEventSchema), updateEvent);
eventsRouter.delete('/:id', adminOnly, validId, deleteEvent);
eventsRouter.post('/:id/add-seats', adminOnly, validId, validate(addSeatsSchema), addSeats);
