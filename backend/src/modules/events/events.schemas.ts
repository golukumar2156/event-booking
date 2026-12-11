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

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const LAST_MS_OF_DAY = 'T23:59:59.999Z';

/** An upper bound given as a bare date (e.g. from a date picker) should include that whole day. */
const endOfDayIfDateOnly = z
  .string()
  .transform((value) => (DATE_ONLY.test(value) ? value + LAST_MS_OF_DAY : value))
  .pipe(z.coerce.date());

/** Query strings arrive as text and blank inputs as ""; treat blanks as "filter not set". */
const optionalQuery = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

export const searchEventsSchema = z
  .object({
    q: optionalQuery(z.string().trim()),
    venue: optionalQuery(z.string().trim()),
    category: optionalQuery(z.enum(EVENT_CATEGORIES)),
    from: optionalQuery(isoDate),
    to: optionalQuery(endOfDayIfDateOnly),
    minPrice: optionalQuery(z.coerce.number().nonnegative()),
    maxPrice: optionalQuery(z.coerce.number().nonnegative()),
  })
  .refine((f) => f.minPrice === undefined || f.maxPrice === undefined || f.minPrice <= f.maxPrice, {
    message: 'minPrice must not exceed maxPrice',
    path: ['minPrice'],
  });

export type SearchEventsQuery = z.infer<typeof searchEventsSchema>;
