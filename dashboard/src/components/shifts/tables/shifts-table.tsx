import { useMemo } from "react";
import type { SortingState } from "@tanstack/react-table";
import type { ShiftAdminItem } from "@/apis/shifts.api";
import { Badge, type BadgeTone } from "@/components/badge";
import { Button } from "@/components/button";
import {
  DataTable,
  type DataTableColumnDef,
} from "@/components/data-table";

const PAGE_SIZE = 20;

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function statusTone(status: ShiftAdminItem["status"]): BadgeTone {
  return status === "cancelled" ? "error" : "success";
}

export function ShiftsTable({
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
  onEdit,
  onCancel,
}: {
  items: ShiftAdminItem[];
  total: number;
  page: number;
  sorting: SortingState;
  loading: boolean;
  error?: string;
  filtered: boolean;
  onSortingChange: (next: SortingState) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onEdit: (shift: ShiftAdminItem) => void;
  onCancel: (shift: ShiftAdminItem) => void;
}) {
  const columns = useMemo<DataTableColumnDef<ShiftAdminItem>[]>(
    () => [
      { accessorKey: "employeeName", header: "Employee" },
      {
        accessorKey: "planned_start",
        header: "Start",
        cell: ({ row }) => formatDateTime(row.original.planned_start),
      },
      {
        accessorKey: "planned_end",
        header: "End",
        cell: ({ row }) => formatDateTime(row.original.planned_end),
      },
      { accessorKey: "location", header: "Location" },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge tone={statusTone(row.original.status)}>
            {row.original.status}
          </Badge>
        ),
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
      emptyTitle="No shifts this week"
      emptyDescription="Create a planned shift, or move to another week."
      noun="shifts"
      rowActions={(row) => (
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={row.status === "cancelled"}
            onClick={() => onEdit(row)}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger-outline"
            disabled={row.status === "cancelled"}
            onClick={() => onCancel(row)}
          >
            Cancel
          </Button>
        </div>
      )}
    />
  );
}

export const SHIFTS_PAGE_SIZE = PAGE_SIZE;
