import type {
  CorrectTimeEntryPayload,
  TimeEntryAdminItem,
} from "@/apis/time-entries.api";
import { FormModal } from "@/components/form-modal";
import {
  CorrectEntryForm,
  useCorrectEntryForm,
} from "@/components/time-entries/forms/correct-entry-form";

export function CorrectEntryModal({
  entry,
  loading,
  onOpenChange,
  onSubmit,
}: {
  entry: TimeEntryAdminItem | null;
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: CorrectTimeEntryPayload) => Promise<void>;
}) {
  const { form, modalForm } = useCorrectEntryForm({ entry, onSubmit });

  return (
    <FormModal
      open={Boolean(entry)}
      onOpenChange={onOpenChange}
      title={
        entry
          ? `Correct ${entry.employeeName}'s entry`
          : "Correct time entry"
      }
      description="A note is required. Leave the times unchanged if only the note should be saved."
      form={modalForm}
      loading={loading}
      confirmLabel="Save correction"
    >
      <CorrectEntryForm form={form} />
    </FormModal>
  );
}
