import { asyncHandler } from '../../lib/asyncHandler';
import { eventsService } from './events.service';

export const listUpcoming = asyncHandler(async (_req, res) => {
  res.json(await eventsService.listUpcoming());
});
