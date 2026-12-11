import { z } from 'zod';

export const bookTicketsSchema = z.object({
  tickets: z.number('tickets must be a whole number of at least 1').int().min(1),
});

export type BookTicketsInput = z.infer<typeof bookTicketsSchema>;
