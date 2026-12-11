import { z } from 'zod';

/** Route `:id` params arrive as strings; coerce and reject anything that is not a positive id. */
export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type IdParams = z.infer<typeof idParamsSchema>;

/** Reads the id previously validated by `validate(idParamsSchema, 'params')`. */
export const routeId = (params: unknown): number => (params as IdParams).id;
