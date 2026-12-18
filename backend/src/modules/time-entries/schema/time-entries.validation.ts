import { z } from "zod";

export const timeEntryIdParamsSchema = {
  params: z.object({
    id: z.string().uuid("Time entry id must be a valid UUID"),
  }),
};

export const breakIdParamsSchema = {
  params: z.object({
    id: z.string().uuid("Break id must be a valid UUID"),
  }),
};

export const myEntriesQuerySchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
};

export type TimeEntryIdParams = z.infer<typeof timeEntryIdParamsSchema.params>;
export type BreakIdParams = z.infer<typeof breakIdParamsSchema.params>;
export type MyEntriesQuery = z.infer<typeof myEntriesQuerySchema.query>;
