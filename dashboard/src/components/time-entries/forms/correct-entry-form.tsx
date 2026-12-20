import type { ReactNode } from "react";
import { useForm } from "@tanstack/react-form";
import type {
  CorrectTimeEntryPayload,
  TimeEntryAdminItem,
} from "@/apis/time-entries.api";
import { fieldError } from "@/components/form-field-error";
import type { FormModalForm } from "@/components/form-modal";
import { Input } from "@/components/input";
import { Textarea } from "@/components/textarea";
import {
  correctEntryFormSchema,
  type CorrectEntryFormValues,
} from "@/components/time-entries/schema/correct-entry.schema";

function toDatetimeLocal(iso: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toIso(local: string) {
  if (!local) return undefined;
  return new Date(local).toISOString();
}

function defaultValues(entry: TimeEntryAdminItem | null): CorrectEntryFormValues {
  return {
    correctionNote: "",
    clockIn: toDatetimeLocal(entry?.clock_in ?? null),
    clockOut: toDatetimeLocal(entry?.clock_out ?? null),
  };
}

/** Owns correct-entry field state. The modal only supplies chrome and submit. */
export function useCorrectEntryForm({
  entry,
  onSubmit,
}: {
  entry: TimeEntryAdminItem | null;
  onSubmit: (payload: CorrectTimeEntryPayload) => Promise<void>;
}) {
  const form = useForm({
    defaultValues: defaultValues(entry),
    validators: {
      onChange: correctEntryFormSchema,
      onSubmit: correctEntryFormSchema,
    },
    onSubmit: async ({ value }) => {
      await onSubmit({
        correctionNote: value.correctionNote.trim(),
        clockIn: toIso(value.clockIn),
        clockOut: toIso(value.clockOut),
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
            canSubmit: correctEntryFormSchema.safeParse(state.values).success,
            isSubmitting: state.isSubmitting,
          };
          return selector ? selector(next) : next;
        },
        children: (state) => children(state),
      }) as ReactNode,
  };

  return { form, modalForm };
}

export function CorrectEntryForm({
  form,
}: {
  form: ReturnType<typeof useCorrectEntryForm>["form"];
}) {
  return (
    <div className="grid gap-4">
      <form.Field name="clockIn">
        {(field) => (
          <Input
            label="Clock in"
            type="datetime-local"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.target.value)}
            error={fieldError(field.state.meta)}
          />
        )}
      </form.Field>
      <form.Field name="clockOut">
        {(field) => (
          <Input
            label="Clock out"
            type="datetime-local"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.target.value)}
            error={fieldError(field.state.meta)}
          />
        )}
      </form.Field>
      <form.Field name="correctionNote">
        {(field) => (
          <Textarea
            label="Correction note"
            required
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.target.value)}
            error={fieldError(field.state.meta)}
          />
        )}
      </form.Field>
    </div>
  );
}
