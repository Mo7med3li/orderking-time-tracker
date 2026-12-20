import { useMemo, useState } from "react";
import type { SortingState } from "@tanstack/react-table";
import type { TimeEntryAdminItem } from "@/apis/time-entries.api";
import { ApproveEntryModal } from "@/components/time-entries/modals/approve-entry-modal";
import { CorrectEntryModal } from "@/components/time-entries/modals/correct-entry-modal";
import { TimeEntriesSkeleton } from "@/components/time-entries/skeletons/time-entries-skeleton";
import {
  TimeEntriesFilters,
  type TimeEntriesFilterState,
} from "@/components/time-entries/filters/time-entries-filters";
import {
  TIME_ENTRIES_PAGE_SIZE,
  TimeEntriesTable,
} from "@/components/time-entries/tables/time-entries-table";
import { PageHeader } from "@/components/page-header";
import { useApproveTimeEntry } from "@/hooks/use-approve-time-entry";
import { useCorrectTimeEntry } from "@/hooks/use-correct-time-entry";
import { useEmployees } from "@/hooks/use-employees";
import { useTimeEntries } from "@/hooks/use-time-entries";

const DEFAULT_FILTERS: TimeEntriesFilterState = {
  status: "",
  userId: "",
  from: "",
  to: "",
};

function dateStartIso(date: string) {
  return date ? `${date}T00:00:00.000Z` : undefined;
}

function dateEndIso(date: string) {
  return date ? `${date}T23:59:59.999Z` : undefined;
}

function listErrorMessage() {
  return "The time entries request failed. Retry, or check that the API is running.";
}

export function TimeEntriesPage() {
  const [filters, setFilters] = useState<TimeEntriesFilterState>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [approveTarget, setApproveTarget] = useState<TimeEntryAdminItem | null>(
    null,
  );
  const [correctTarget, setCorrectTarget] = useState<TimeEntryAdminItem | null>(
    null,
  );

  const query = useMemo(
    () => ({
      status: filters.status || undefined,
      userId: filters.userId || undefined,
      from: dateStartIso(filters.from),
      to: dateEndIso(filters.to),
      page,
      limit: TIME_ENTRIES_PAGE_SIZE,
    }),
    [filters, page],
  );

  const entriesQuery = useTimeEntries(query);
  const employeesQuery = useEmployees();
  const approveMutation = useApproveTimeEntry();
  const correctMutation = useCorrectTimeEntry();

  const filtered = Boolean(
    filters.status || filters.userId || filters.from || filters.to,
  );

  if (entriesQuery.isLoading) {
    return <TimeEntriesSkeleton />;
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Time entries"
        description="Review closed punches. Approve accurate rows, or correct the times with a note."
      />
      <TimeEntriesFilters
        filters={filters}
        employees={employeesQuery.data ?? []}
        employeesLoading={employeesQuery.isLoading}
        onChange={(next) => {
          setFilters(next);
          setPage(1);
        }}
        onClear={() => {
          setFilters(DEFAULT_FILTERS);
          setPage(1);
        }}
      />
      <TimeEntriesTable
        items={entriesQuery.data?.items ?? []}
        total={entriesQuery.data?.total ?? 0}
        page={page}
        sorting={sorting}
        loading={entriesQuery.isFetching && !entriesQuery.data}
        error={entriesQuery.isError ? listErrorMessage() : undefined}
        filtered={filtered}
        onSortingChange={setSorting}
        onPageChange={setPage}
        onRetry={() => {
          void entriesQuery.refetch();
        }}
        onApprove={setApproveTarget}
        onCorrect={setCorrectTarget}
      />
      <ApproveEntryModal
        entry={approveTarget}
        loading={approveMutation.isPending}
        onOpenChange={(open) => {
          if (!open) setApproveTarget(null);
        }}
        onConfirm={() => {
          if (!approveTarget) return;
          approveMutation.mutate(approveTarget.id, {
            onSuccess: () => setApproveTarget(null),
          });
        }}
      />
      <CorrectEntryModal
        key={correctTarget?.id ?? "correct-closed"}
        entry={correctTarget}
        loading={correctMutation.isPending}
        onOpenChange={(open) => {
          if (!open) setCorrectTarget(null);
        }}
        onSubmit={async (payload) => {
          if (!correctTarget) return;
          await correctMutation.mutateAsync({
            id: correctTarget.id,
            body: payload,
          });
          setCorrectTarget(null);
        }}
      />
    </section>
  );
}
