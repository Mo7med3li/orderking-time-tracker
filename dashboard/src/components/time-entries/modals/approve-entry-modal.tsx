import type { TimeEntryAdminItem } from "@/apis/time-entries.api";
import { ConfirmModal } from "@/components/confirm-modal";

export function ApproveEntryModal({
  entry,
  loading,
  onOpenChange,
  onConfirm,
}: {
  entry: TimeEntryAdminItem | null;
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  return (
    <ConfirmModal
      open={Boolean(entry)}
      onOpenChange={onOpenChange}
      title={
        entry
          ? `Approve ${entry.employeeName}'s entry?`
          : "Approve time entry?"
      }
      confirmLabel="Approve entry"
      tone="primary"
      loading={loading}
      onConfirm={onConfirm}
    >
      This marks the closed punch as approved. You can still correct it later
      if the times are wrong.
    </ConfirmModal>
  );
}
