import { useMemo } from "react";
import type { SortingState } from "@tanstack/react-table";
import type { ReportsOverviewDay } from "@/apis/reports.api";
import {
  DataTable,
  type DataTableColumnDef,
} from "@/components/data-table";

const PAGE_SIZE = 31;

function formatHours(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function formatDay(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00.000Z`));
}

export function ReportsDaysTable({
  days,
  page,
  sorting,
  loading,
  error,
  onSortingChange,
  onPageChange,
  onRetry,
}: {
  days: ReportsOverviewDay[];
  page: number;
  sorting: SortingState;
  loading: boolean;
  error?: string;
  onSortingChange: (next: SortingState) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
}) {
  const columns = useMemo<DataTableColumnDef<ReportsOverviewDay>[]>(
    () => [
      {
        accessorKey: "date",
        header: "Date",
        cell: ({ row }) => formatDay(row.original.date),
      },
      {
        accessorKey: "hours",
        header: "Hours",
        cell: ({ row }) => formatHours(row.original.hours),
      },
      {
        accessorKey: "overtimeHours",
        header: "Overtime",
        cell: ({ row }) => formatHours(row.original.overtimeHours),
      },
      { accessorKey: "lateCount", header: "Late" },
    ],
    [],
  );

  return (
    <DataTable
      data={days}
      columns={columns}
      getRowId={(row) => row.date}
      sorting={sorting}
      onSortingChange={onSortingChange}
      page={page}
      pageSize={PAGE_SIZE}
      onPageChange={onPageChange}
      loading={loading}
      error={error}
      onRetry={onRetry}
      emptyTitle="No closed punches in this period"
      emptyDescription="Hours appear here after employees clock out."
      noun="days"
      filtered={false}
    />
  );
}

export function reportsDaysAreEmpty(days: ReportsOverviewDay[]) {
  return days.length === 0 || days.every((day) => day.hours === 0 && day.lateCount === 0);
}
