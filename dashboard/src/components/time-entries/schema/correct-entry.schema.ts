import { z } from "zod";

/** Validates the correct-entry form before PATCH /time-entries/:id/correct. */
export const correctEntryFormSchema = z
  .object({
    correctionNote: z.string().trim().min(1, "Correction note is required"),
    clockIn: z.string(),
    clockOut: z.string(),
  })
  .refine(
    (value) => {
      if (!value.clockIn || !value.clockOut) return true;
      return new Date(value.clockOut) > new Date(value.clockIn);
    },
    {
      message: "Clock out must be after clock in",
      path: ["clockOut"],
    },
  );

export type CorrectEntryFormValues = z.infer<typeof correctEntryFormSchema>;
