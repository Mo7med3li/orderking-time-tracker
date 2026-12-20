import type { ShiftAdminItem } from "@/apis/shifts.api";
import { ConfirmModal } from "@/components/confirm-modal";

export function CancelShiftModal({
  shift,
  loading,
  onOpenChange,
  onConfirm,
}: {
  shift: ShiftAdminItem | null;
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  return (
    <ConfirmModal
      open={Boolean(shift)}
      onOpenChange={onOpenChange}
      title={
        shift
          ? `Cancel ${shift.employeeName}'s shift?`
          : "Cancel shift?"
      }
      confirmLabel="Cancel shift"
      cancelLabel="Keep shift"
      tone="danger"
      loading={loading}
      onConfirm={onConfirm}
    >
      The employee will no longer see this as a planned shift. You can still
      edit the row later.
    </ConfirmModal>
  );
}
