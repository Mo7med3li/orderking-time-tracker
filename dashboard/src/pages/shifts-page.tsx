import { useMemo, useState } from "react";
import type { SortingState } from "@tanstack/react-table";
import type {
  CreateShiftPayload,
  ShiftAdminItem,
  UpdateShiftPayload,
} from "@/apis/shifts.api";
import { Button } from "@/components/button";
import { CancelShiftModal } from "@/components/shifts/modals/cancel-shift-modal";
import { ShiftFormModal } from "@/components/shifts/modals/shift-form-modal";
import { ShiftsSkeleton } from "@/components/shifts/skeletons/shifts-skeleton";
import {
  ShiftsFilters,
  utcWeekRange,
  type ShiftsFilterState,
} from "@/components/shifts/filters/shifts-filters";
import {
  SHIFTS_PAGE_SIZE,
  ShiftsTable,
} from "@/components/shifts/tables/shifts-table";
import { PageHeader } from "@/components/page-header";
import { useCancelShift, useUpdateShift } from "@/hooks/use-update-shift";
import { useCreateShift } from "@/hooks/use-create-shift";
import { useEmployees } from "@/hooks/use-employees";
import { useShifts } from "@/hooks/use-shifts";

const DEFAULT_FILTERS: ShiftsFilterState = {
  userId: "",
  weekOffset: 0,
};

function listErrorMessage() {
  return "The shifts request failed. Retry, or check that the API is running.";
}

export function ShiftsPage() {
  const [filters, setFilters] = useState<ShiftsFilterState>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ShiftAdminItem | null>(null);
  const [cancelTarget, setCancelTarget] = useState<ShiftAdminItem | null>(null);

  const week = useMemo(
    () => utcWeekRange(filters.weekOffset),
    [filters.weekOffset],
  );

  const query = useMemo(
    () => ({
      userId: filters.userId || undefined,
      from: week.from,
      to: week.to,
      page,
      limit: SHIFTS_PAGE_SIZE,
    }),
    [filters.userId, week.from, week.to, page],
  );

  const shiftsQuery = useShifts(query);
  const employeesQuery = useEmployees();
  const createMutation = useCreateShift();
  const updateMutation = useUpdateShift();
  const cancelMutation = useCancelShift();

  const filtered = Boolean(filters.userId) || filters.weekOffset !== 0;

  if (shiftsQuery.isLoading) {
    return <ShiftsSkeleton />;
  }

  async function submitForm(
    payload: CreateShiftPayload | UpdateShiftPayload,
  ) {
    if (editTarget) {
      await updateMutation.mutateAsync({
        id: editTarget.id,
        body: payload,
      });
    } else {
      await createMutation.mutateAsync(payload as CreateShiftPayload);
    }
    setFormOpen(false);
    setEditTarget(null);
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Shifts"
        description="Plan this week's shifts. Create, edit times, or cancel a planned row."
        primaryAction={
          <Button
            onClick={() => {
              setEditTarget(null);
              setFormOpen(true);
            }}
          >
            New shift
          </Button>
        }
      />
      <ShiftsFilters
        filters={filters}
        employees={employeesQuery.data ?? []}
        employeesLoading={employeesQuery.isLoading || employeesQuery.isError}
        onChange={(next) => {
          setFilters(next);
          setPage(1);
        }}
      />
      <ShiftsTable
        items={shiftsQuery.data?.items ?? []}
        total={shiftsQuery.data?.total ?? 0}
        page={page}
        sorting={sorting}
        loading={shiftsQuery.isFetching && !shiftsQuery.data}
        error={shiftsQuery.isError ? listErrorMessage() : undefined}
        filtered={filtered}
        onSortingChange={setSorting}
        onPageChange={setPage}
        onRetry={() => {
          void shiftsQuery.refetch();
        }}
        onEdit={(shift) => {
          if (shift.status === "cancelled") return;
          setEditTarget(shift);
          setFormOpen(true);
        }}
        onCancel={setCancelTarget}
      />
      <ShiftFormModal
        key={editTarget?.id ?? (formOpen ? "create-shift" : "shift-closed")}
        open={formOpen}
        shift={editTarget}
        employees={employeesQuery.data ?? []}
        employeesLoading={employeesQuery.isLoading || employeesQuery.isError}
        loading={createMutation.isPending || updateMutation.isPending}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditTarget(null);
        }}
        onSubmit={submitForm}
      />
      <CancelShiftModal
        shift={cancelTarget}
        loading={cancelMutation.isPending}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        onConfirm={() => {
          if (!cancelTarget) return;
          cancelMutation.mutate(cancelTarget.id, {
            onSuccess: () => setCancelTarget(null),
          });
        }}
      />
    </section>
  );
}
