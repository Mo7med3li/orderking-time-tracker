import { z } from "zod";

const isoDateTime = z.string().datetime({
  offset: true,
  message: "Must be a valid ISO date-time",
});

const timeEntryStatus = z.enum(["pending", "approved", "corrected"]);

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

export const adminEntriesQuerySchema = {
  query: z.object({
    userId: z.string().uuid("userId must be a valid UUID").optional(),
    status: timeEntryStatus.optional(),
    from: isoDateTime.optional(),
    to: isoDateTime.optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
};

export const correctTimeEntrySchema = {
  params: z.object({
    id: z.string().uuid("Time entry id must be a valid UUID"),
  }),
  body: z
    .object({
      correctionNote: z
        .string()
        .trim()
        .min(1, "correctionNote is required"),
      clockIn: isoDateTime.optional(),
      clockOut: isoDateTime.optional(),
    })
    .refine(
      (body) => {
        if (!body.clockIn || !body.clockOut) {
          return true;
        }
        return new Date(body.clockOut) > new Date(body.clockIn);
      },
      {
        message: "clockOut must be after clockIn",
        path: ["clockOut"],
      },
    ),
};

export type TimeEntryIdParams = z.infer<typeof timeEntryIdParamsSchema.params>;
export type BreakIdParams = z.infer<typeof breakIdParamsSchema.params>;
export type MyEntriesQuery = z.infer<typeof myEntriesQuerySchema.query>;
export type AdminEntriesQuery = z.infer<typeof adminEntriesQuerySchema.query>;
export type CorrectTimeEntryBody = z.infer<typeof correctTimeEntrySchema.body>;
