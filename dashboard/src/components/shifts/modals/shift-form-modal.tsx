import type { EmployeeOption } from "@/apis/auth.api";
import type {
  CreateShiftPayload,
  ShiftAdminItem,
  UpdateShiftPayload,
} from "@/apis/shifts.api";
import { FormModal } from "@/components/form-modal";
import { ShiftForm, useShiftForm } from "@/components/shifts/forms/shift-form";

export function ShiftFormModal({
  open,
  shift,
  employees,
  employeesLoading,
  loading,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  shift: ShiftAdminItem | null;
  employees: EmployeeOption[];
  employeesLoading: boolean;
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: CreateShiftPayload | UpdateShiftPayload) => Promise<void>;
}) {
  const { form, modalForm } = useShiftForm({ shift, onSubmit });
  const editing = Boolean(shift);

  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? `Edit ${shift?.employeeName}'s shift` : "New shift"}
      description={
        editing
          ? "The employee stays the same. Change the times or location."
          : "Pick an employee and the planned start and end."
      }
      form={modalForm}
      loading={loading}
      confirmLabel={editing ? "Save shift" : "Create shift"}
    >
      <ShiftForm
        form={form}
        shift={shift}
        employees={employees}
        employeesLoading={employeesLoading}
      />
    </FormModal>
  );
}
