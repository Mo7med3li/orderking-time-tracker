import { z } from "zod";

const isoDateTime = z.string().datetime({
  offset: true,
  message: "Must be a valid ISO date-time",
});

const shiftStatus = z.enum(["planned", "cancelled"]);

export const myShiftsQuerySchema = {
  query: z.object({
    from: isoDateTime.optional(),
    to: isoDateTime.optional(),
  }),
};

export const adminShiftsQuerySchema = {
  query: z.object({
    userId: z.string().uuid("userId must be a valid UUID").optional(),
    from: isoDateTime.optional(),
    to: isoDateTime.optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
};

export const createShiftSchema = {
  body: z
    .object({
      userId: z.string().uuid("userId must be a valid UUID"),
      plannedStart: isoDateTime,
      plannedEnd: isoDateTime,
      location: z.string().min(1).max(200).optional(),
      status: shiftStatus.optional(),
    })
    .refine((body) => new Date(body.plannedEnd) > new Date(body.plannedStart), {
      message: "plannedEnd must be after plannedStart",
      path: ["plannedEnd"],
    }),
};

export const updateShiftSchema = {
  params: z.object({
    id: z.string().uuid("Shift id must be a valid UUID"),
  }),
  body: z
    .object({
      plannedStart: isoDateTime.optional(),
      plannedEnd: isoDateTime.optional(),
      location: z.string().min(1).max(200).optional(),
      status: shiftStatus.optional(),
    })
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field is required",
    })
    .refine(
      (body) => {
        if (!body.plannedStart || !body.plannedEnd) {
          return true;
        }
        return new Date(body.plannedEnd) > new Date(body.plannedStart);
      },
      {
        message: "plannedEnd must be after plannedStart",
        path: ["plannedEnd"],
      },
    ),
};

export const shiftIdParamsSchema = {
  params: z.object({
    id: z.string().uuid("Shift id must be a valid UUID"),
  }),
};

export type MyShiftsQuery = z.infer<typeof myShiftsQuerySchema.query>;
export type AdminShiftsQuery = z.infer<typeof adminShiftsQuerySchema.query>;
export type CreateShiftBody = z.infer<typeof createShiftSchema.body>;
export type UpdateShiftBody = z.infer<typeof updateShiftSchema.body>;
export type ShiftIdParams = z.infer<typeof shiftIdParamsSchema.params>;
