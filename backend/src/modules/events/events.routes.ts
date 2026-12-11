import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { listUpcoming } from './events.controller';

export const eventsRouter = Router();

eventsRouter.use(authenticate);

eventsRouter.get('/', listUpcoming);
