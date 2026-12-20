import {
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";

export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});
import { EmptyState } from "./empty-state";
import { Pagination } from "./pagination";
import { Skeleton } from "./skeleton";
import {
  TableCard,
  TableCell,
  TableHeaderCell,
  TableRow,
  TableRowActions,
  TableToolbar,
} from "./table";

export type DataTableColumnDef<T extends RowData> = ColumnDef<
  typeof dataTableFeatures,
  T
>;

const EMPTY_DATA: never[] = [];

export function DataTable<T extends RowData>({
  data,
  columns,
  getRowId,
  sorting,
  onSortingChange,
  page,
  pageSize,
  onPageChange,
  loading = false,
  error,
  onRetry,
  emptyTitle = "Nothing to show",
  emptyDescription,
  filtered = false,
  rowActions,
  toolbarActions,
  noun = "records",
  total,
}: {
  data: T[];
  columns: DataTableColumnDef<T>[];
  getRowId: (row: T) => string;
  sorting: SortingState;
  onSortingChange: (next: SortingState) => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  filtered?: boolean;
  rowActions?: (row: T) => React.ReactNode;
  toolbarActions?: React.ReactNode;
  noun?: string;
  /** When set, `data` is already one server page and paging uses this total. */
  total?: number;
}) {
  const serverPaged = total !== undefined;
  const table = useTable({
    features: dataTableFeatures,
    data: data.length ? data : (EMPTY_DATA as T[]),
    columns,
    getRowId,
    state: {
      sorting,
      pagination: {
        pageIndex: serverPaged ? 0 : page - 1,
        pageSize: serverPaged ? Math.max(data.length, 1) : pageSize,
      },
    },
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater;
      onSortingChange(next);
    },
  });

  const rows = table.getRowModel().rows;
  const recordCount = serverPaged ? total : data.length;
  const pageCount = Math.max(1, Math.ceil(recordCount / pageSize));

  if (loading) {
    return (
      <TableCard>
        <div className="space-y-2 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      </TableCard>
    );
  }

  if (error) {
    return (
      <EmptyState
        variant="error"
        title="Could not load this list"
        description={error}
        action={onRetry ? { label: "Try again", onClick: onRetry } : undefined}
      />
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        variant={filtered ? "filtered" : "empty"}
        title={filtered ? "No rows match these filters" : emptyTitle}
        description={
          emptyDescription ??
          (filtered
            ? "Clear a filter to see more results."
            : "New records will appear here.")
        }
      />
    );
  }

  return (
    <TableCard>
      <TableToolbar count={recordCount} noun={noun} actions={toolbarActions} />
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  return (
                    <TableHeaderCell
                      key={header.id}
                      sort={sorted}
                      onSort={
                        canSort
                          ? () => {
                              header.column.getToggleSortingHandler()?.({});
                            }
                          : undefined
                      }
                    >
                      {header.isPlaceholder ? null : (
                        <table.FlexRender header={header} />
                      )}
                    </TableHeaderCell>
                  );
                })}
                {rowActions ? <th className="h-11 px-4" /> : null}
              </TableRow>
            ))}
          </thead>
          <tbody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
                {rowActions ? (
                  <TableRowActions>{rowActions(row.original)}</TableRowActions>
                ) : null}
              </TableRow>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        page={page}
        pageCount={pageCount}
        total={recordCount}
        pageSize={pageSize}
        onPageChange={onPageChange}
      />
    </TableCard>
  );
}
