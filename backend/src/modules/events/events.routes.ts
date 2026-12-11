import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { createEvent, deleteEvent, listUpcoming, updateEvent } from './events.controller';
import { createEventSchema, idParamsSchema, updateEventSchema } from './events.schemas';

export const eventsRouter = Router();
const adminOnly = requireRole('ADMIN');
const validId = validate(idParamsSchema, 'params');

eventsRouter.use(authenticate);

eventsRouter.get('/', listUpcoming);
eventsRouter.post('/', adminOnly, validate(createEventSchema), createEvent);
eventsRouter.put('/:id', adminOnly, validId, validate(updateEventSchema), updateEvent);
eventsRouter.delete('/:id', adminOnly, validId, deleteEvent);
