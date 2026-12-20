import { z } from "zod";

/** Create requires an employee. Edit keeps userId on the form but does not send it. */
export function shiftFormSchema(requireEmployee: boolean) {
  return z
    .object({
      userId: requireEmployee
        ? z.string().min(1, "Employee is required")
        : z.string(),
      plannedStart: z.string().min(1, "Start is required"),
      plannedEnd: z.string().min(1, "End is required"),
      location: z
        .string()
        .max(200, "Location must be 200 characters or fewer"),
    })
    .refine(
      (value) => {
        if (!value.plannedStart || !value.plannedEnd) return true;
        return new Date(value.plannedEnd) > new Date(value.plannedStart);
      },
      {
        message: "End must be after start",
        path: ["plannedEnd"],
      },
    );
}

export type ShiftFormValues = z.infer<ReturnType<typeof shiftFormSchema>>;
