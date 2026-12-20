import { useMemo } from "react";
import type { SortingState } from "@tanstack/react-table";
import type { TimeEntryAdminItem } from "@/apis/time-entries.api";
import { Badge, type BadgeTone } from "@/components/badge";
import { Button } from "@/components/button";
import {
  DataTable,
  type DataTableColumnDef,
} from "@/components/data-table";

const PAGE_SIZE = 20;

function formatDateTime(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatHours(minutes: number | null) {
  if (minutes == null) return "—";
  const hours = minutes / 60;
  return Number.isInteger(hours) ? String(hours) : hours.toFixed(1);
}

function statusTone(status: TimeEntryAdminItem["status"]): BadgeTone {
  if (status === "approved") return "success";
  if (status === "corrected") return "info";
  return "warning";
}

export function TimeEntriesTable({
  items,
  total,
  page,
  sorting,
  loading,
  error,
  filtered,
  onSortingChange,
  onPageChange,
  onRetry,
  onApprove,
  onCorrect,
}: {
  items: TimeEntryAdminItem[];
  total: number;
  page: number;
  sorting: SortingState;
  loading: boolean;
  error?: string;
  filtered: boolean;
  onSortingChange: (next: SortingState) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onApprove: (entry: TimeEntryAdminItem) => void;
  onCorrect: (entry: TimeEntryAdminItem) => void;
}) {
  const columns = useMemo<DataTableColumnDef<TimeEntryAdminItem>[]>(
    () => [
      { accessorKey: "employeeName", header: "Employee" },
      {
        accessorKey: "clock_in",
        header: "Clock in",
        cell: ({ row }) => formatDateTime(row.original.clock_in),
      },
      {
        accessorKey: "clock_out",
        header: "Clock out",
        cell: ({ row }) =>
          row.original.clock_out
            ? formatDateTime(row.original.clock_out)
            : "Clocked in",
      },
      {
        accessorKey: "break_minutes",
        header: "Break (min)",
      },
      {
        accessorKey: "worked_minutes",
        header: "Hours",
        cell: ({ row }) => formatHours(row.original.worked_minutes),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge tone={statusTone(row.original.status)}>
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: "correction_note",
        header: "Note",
        cell: ({ row }) => row.original.correction_note || "—",
      },
    ],
    [],
  );

  return (
    <DataTable
      data={items}
      columns={columns}
      getRowId={(row) => row.id}
      sorting={sorting}
      onSortingChange={onSortingChange}
      page={page}
      pageSize={PAGE_SIZE}
      total={total}
      onPageChange={onPageChange}
      loading={loading}
      error={error}
      onRetry={onRetry}
      filtered={filtered}
      emptyTitle="No time entries"
      emptyDescription="Closed punches will appear here for review."
      noun="entries"
      rowActions={(row) => {
        const closed = Boolean(row.clock_out);
        return (
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              disabled={!closed || row.status === "approved"}
              onClick={() => onApprove(row)}
            >
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!closed}
              onClick={() => onCorrect(row)}
            >
              Correct
            </Button>
          </div>
        );
      }}
    />
  );
}

export const TIME_ENTRIES_PAGE_SIZE = PAGE_SIZE;
