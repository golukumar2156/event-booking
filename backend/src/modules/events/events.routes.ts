import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { createEvent, listUpcoming } from './events.controller';
import { createEventSchema } from './events.schemas';

export const eventsRouter = Router();
const adminOnly = requireRole('ADMIN');

eventsRouter.use(authenticate);

eventsRouter.get('/', listUpcoming);
eventsRouter.post('/', adminOnly, validate(createEventSchema), createEvent);
