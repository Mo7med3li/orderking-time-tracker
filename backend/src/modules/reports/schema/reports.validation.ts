import { z } from "zod";

const isoDateTime = z.string().datetime({
  offset: true,
  message: "Must be a valid ISO date-time",
});

export const reportsQuerySchema = {
  query: z
    .object({
      from: isoDateTime.optional(),
      to: isoDateTime.optional(),
    })
    .refine(
      (query) => {
        if (!query.from || !query.to) {
          return true;
        }
        return new Date(query.to) >= new Date(query.from);
      },
      {
        message: "to must be on or after from",
        path: ["to"],
      },
    ),
};

export type ReportsQuery = z.infer<typeof reportsQuerySchema.query>;
