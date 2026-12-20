import type { ReactNode } from "react";
import { useForm } from "@tanstack/react-form";
import type { EmployeeOption } from "@/apis/auth.api";
import type {
  CreateShiftPayload,
  ShiftAdminItem,
  UpdateShiftPayload,
} from "@/apis/shifts.api";
import { fieldError } from "@/components/form-field-error";
import type { FormModalForm } from "@/components/form-modal";
import { Input } from "@/components/input";
import { Select } from "@/components/select";
import {
  shiftFormSchema,
  type ShiftFormValues,
} from "@/components/shifts/schema/shift-form.schema";

function toDatetimeLocal(iso: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toIso(local: string) {
  return new Date(local).toISOString();
}

function defaultValues(shift: ShiftAdminItem | null): ShiftFormValues {
  return {
    userId: shift?.user_id ?? "",
    plannedStart: toDatetimeLocal(shift?.planned_start ?? null),
    plannedEnd: toDatetimeLocal(shift?.planned_end ?? null),
    location: shift?.location ?? "",
  };
}

/** Owns create/edit field state. The modal only supplies chrome and submit. */
export function useShiftForm({
  shift,
  onSubmit,
}: {
  shift: ShiftAdminItem | null;
  onSubmit: (
    payload: CreateShiftPayload | UpdateShiftPayload,
  ) => Promise<void>;
}) {
  const schema = shiftFormSchema(!shift);
  const form = useForm({
    defaultValues: defaultValues(shift),
    validators: {
      onChange: schema,
      onSubmit: schema,
    },
    onSubmit: async ({ value }) => {
      const location = value.location.trim();
      if (shift) {
        await onSubmit({
          plannedStart: toIso(value.plannedStart),
          plannedEnd: toIso(value.plannedEnd),
          ...(location ? { location } : {}),
        });
        return;
      }

      await onSubmit({
        userId: value.userId,
        plannedStart: toIso(value.plannedStart),
        plannedEnd: toIso(value.plannedEnd),
        ...(location ? { location } : {}),
      });
    },
  });

  const modalForm: FormModalForm = {
    handleSubmit: () => form.handleSubmit(),
    reset: () => form.reset(),
    Subscribe: ({ selector, children }) =>
      form.Subscribe({
        selector: (state) => {
          const next = {
            canSubmit: schema.safeParse(state.values).success,
            isSubmitting: state.isSubmitting,
          };
          return selector ? selector(next) : next;
        },
        children: (state) => children(state),
      }) as ReactNode,
  };

  return { form, modalForm };
}

export function ShiftForm({
  form,
  shift,
  employees,
  employeesLoading,
}: {
  form: ReturnType<typeof useShiftForm>["form"];
  shift: ShiftAdminItem | null;
  employees: EmployeeOption[];
  employeesLoading: boolean;
}) {
  return (
    <div className="grid gap-4">
      {shift ? (
        <p className="text-sm text-muted-foreground">
          Employee: {shift.employeeName}
        </p>
      ) : (
        <form.Field name="userId">
          {(field) => (
            <Select
              label="Employee"
              required
              value={field.state.value}
              disabled={employeesLoading || employees.length === 0}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              error={fieldError(field.state.meta)}
              options={[
                { value: "", label: "Select employee" },
                ...employees.map((employee) => ({
                  value: employee.id,
                  label: employee.name,
                })),
              ]}
            />
          )}
        </form.Field>
      )}
      <form.Field name="plannedStart">
        {(field) => (
          <Input
            label="Start"
            type="datetime-local"
            required
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.target.value)}
            error={fieldError(field.state.meta)}
          />
        )}
      </form.Field>
      <form.Field name="plannedEnd">
        {(field) => (
          <Input
            label="End"
            type="datetime-local"
            required
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.target.value)}
            error={fieldError(field.state.meta)}
          />
        )}
      </form.Field>
      <form.Field name="location">
        {(field) => (
          <Input
            label="Location"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.target.value)}
            error={fieldError(field.state.meta)}
            helper="Leave blank for Main branch."
          />
        )}
      </form.Field>
    </div>
  );
}
