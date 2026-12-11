import { asyncHandler } from '../../lib/asyncHandler';
import type { IdParams, SearchEventsQuery } from './events.schemas';
import { eventsService } from './events.service';

const eventId = (params: unknown): number => (params as IdParams).id;

export const listUpcoming = asyncHandler(async (_req, res) => {
  res.json(await eventsService.listUpcoming());
});

export const createEvent = asyncHandler(async (req, res) => {
  res.status(201).json(await eventsService.create(req.body));
});

export const updateEvent = asyncHandler(async (req, res) => {
  res.json(await eventsService.update(eventId(req.params), req.body));
});

export const deleteEvent = asyncHandler(async (req, res) => {
  await eventsService.remove(eventId(req.params));
  res.status(204).end();
});

export const searchEvents = asyncHandler(async (req, res) => {
  res.json(await eventsService.search(req.query as SearchEventsQuery));
});
