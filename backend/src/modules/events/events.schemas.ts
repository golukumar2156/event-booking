import { z } from 'zod';

export const EVENT_CATEGORIES = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'] as const;

const isoDate = z.string().pipe(z.coerce.date());

export const createEventSchema = z.object({
  code: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(200),
  venue: z.string().trim().min(1).max(200),
  category: z.enum(EVENT_CATEGORIES),
  startsAt: isoDate,
  price: z.number().finite().nonnegative(),
  seatsAvailable: z.number().int().nonnegative(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

export const updateEventSchema = createEventSchema.partial();

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type IdParams = z.infer<typeof idParamsSchema>;
