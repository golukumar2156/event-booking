import { asyncHandler } from '../../lib/asyncHandler';
import { routeId } from '../../middleware/objectIdParam';
import type { SearchEventsQuery } from './events.schemas';
import { eventsService } from './events.service';

export const listUpcoming = asyncHandler(async (_req, res) => {
  res.json(await eventsService.listUpcoming());
});

export const createEvent = asyncHandler(async (req, res) => {
  res.status(201).json(await eventsService.create(req.body));
});

export const updateEvent = asyncHandler(async (req, res) => {
  res.json(await eventsService.update(routeId(req), req.body));
});

export const deleteEvent = asyncHandler(async (req, res) => {
  await eventsService.remove(routeId(req));
  res.status(204).end();
});

export const searchEvents = asyncHandler(async (req, res) => {
  res.json(await eventsService.search(req.query as SearchEventsQuery));
});

export const addSeats = asyncHandler(async (req, res) => {
  res.json(await eventsService.addSeats(routeId(req), req.body));
});
