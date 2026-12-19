import { useMemo, useState } from "react";
import { useForm } from "@tanstack/react-form";
import type { SortingState } from "@tanstack/react-table";
import { z } from "zod";
import { Alert } from "@/components/alert";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { BarChartView, LineChartView } from "@/components/chart";
import { ConfirmModal } from "@/components/confirm-modal";
import {
  DataTable,
  type DataTableColumnDef,
} from "@/components/data-table";
import { EmptyState } from "@/components/empty-state";
import { FilterBar } from "@/components/filter-bar";
import { fieldError } from "@/components/form-field-error";
import { FormModal } from "@/components/form-modal";
import { Input } from "@/components/input";
import { Modal } from "@/components/modal";
import { PageHeader } from "@/components/page-header";
import { PasswordInput } from "@/components/password-input";
import { SearchField } from "@/components/search-field";
import { Select } from "@/components/select";
import { StatTile, StatTileGrid } from "@/components/stat-tile";

type SampleRow = {
  id: string;
  employee: string;
  hours: number;
  status: "pending" | "approved";
};

const SAMPLE_ROWS: SampleRow[] = [
  { id: "1", employee: "Amina", hours: 8, status: "approved" },
  { id: "2", employee: "Omar", hours: 7.5, status: "pending" },
  { id: "3", employee: "Lina", hours: 6, status: "pending" },
  { id: "4", employee: "Youssef", hours: 8, status: "approved" },
  { id: "5", employee: "Nour", hours: 4, status: "pending" },
  { id: "6", employee: "Hassan", hours: 8, status: "approved" },
];

const CHART_ROWS = [
  { day: "Mon", hours: 32, overtime: 2 },
  { day: "Tue", hours: 30, overtime: 1 },
  { day: "Wed", hours: 28, overtime: 0 },
  { day: "Thu", hours: 34, overtime: 4 },
  { day: "Fri", hours: 26, overtime: 1 },
];

const noteSchema = z.object({
  note: z.string().min(3, "Note must be at least 3 characters"),
});

export function DesignSystemPage() {
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [page, setPage] = useState(1);
  const [showError, setShowError] = useState(false);

  const form = useForm({
    defaultValues: { note: "" },
    validators: {
      onChange: noteSchema,
      onSubmit: noteSchema,
    },
    onSubmit: async () => {
      setFormOpen(false);
    },
  });

  const filtered = useMemo(() => {
    return SAMPLE_ROWS.filter((row) => {
      const matchesSearch = row.employee
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesStatus = status ? row.status === status : true;
      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  const columns = useMemo<DataTableColumnDef<SampleRow>[]>(
    () => [
      { accessorKey: "employee", header: "Employee" },
      { accessorKey: "hours", header: "Hours" },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge tone={row.original.status === "approved" ? "success" : "warning"}>
            {row.original.status}
          </Badge>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="Design system"
        description="Generic dashboard components. This route is not in the sidebar."
        primaryAction={
          <Button
            loading={loadingDemo}
            onClick={() => {
              setLoadingDemo(true);
              window.setTimeout(() => setLoadingDemo(false), 800);
            }}
          >
            Loading button
          </Button>
        }
      />

      <StatTileGrid>
        <StatTile tone="brand" label="Clocked in now" value="4" meta="Live later" />
        <StatTile label="Hours this week" value="128" />
        <StatTile tone="warning" label="Overtime" value="6h" />
        <StatTile label="Late arrivals" value="2" />
      </StatTileGrid>

      <Card className="grid gap-4 md:grid-cols-2">
        <Input label="Email" placeholder="admin@orderking.local" />
        <PasswordInput label="Password" />
        <Select
          label="Status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          options={[
            { value: "", label: "All statuses" },
            { value: "pending", label: "Pending" },
            { value: "approved", label: "Approved" },
          ]}
        />
        <SearchField
          label="Employee"
          value={search}
          onValueChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setModalOpen(true)}>
          Open modal
        </Button>
        <Button variant="danger" onClick={() => setConfirmOpen(true)}>
          Open confirm
        </Button>
        <Button variant="secondary" onClick={() => setFormOpen(true)}>
          Open form modal
        </Button>
        <Button variant="ghost" onClick={() => setShowError((value) => !value)}>
          Toggle table error
        </Button>
      </div>

      <Alert tone="info" title="Query errors stay on the page">
        Mutation toasts come from QueryProvider. Failed lists use EmptyState.
      </Alert>

      <FilterBar
        onClear={() => {
          setSearch("");
          setStatus("");
          setPage(1);
        }}
      >
        <SearchField
          label="Filter employee"
          value={search}
          onValueChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
        <Select
          label="Filter status"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          options={[
            { value: "", label: "All statuses" },
            { value: "pending", label: "Pending" },
            { value: "approved", label: "Approved" },
          ]}
        />
      </FilterBar>

      <DataTable
        data={filtered}
        columns={columns}
        getRowId={(row) => row.id}
        sorting={sorting}
        onSortingChange={setSorting}
        page={page}
        pageSize={3}
        onPageChange={setPage}
        error={showError ? "The sample request failed." : undefined}
        onRetry={() => setShowError(false)}
        filtered={Boolean(search || status)}
        noun="entries"
        rowActions={() => (
          <Button size="sm" variant="outline">
            Review
          </Button>
        )}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <BarChartView
            title="Hours by day"
            data={CHART_ROWS}
            xKey="day"
            series={[
              { key: "hours", label: "Hours" },
              { key: "overtime", label: "Overtime" },
            ]}
          />
        </Card>
        <Card>
          <LineChartView
            title="Hours trend"
            data={CHART_ROWS}
            xKey="day"
            series={[{ key: "hours", label: "Hours" }]}
          />
        </Card>
      </div>

      <EmptyState
        variant="filtered"
        title="No rows match these filters"
        description="This is the filtered empty state, separate from a failed fetch."
        action={{ label: "Clear filters", onClick: () => undefined }}
      />

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Sample modal"
        description="Busy state locks Escape and the close button."
        confirmLabel="Done"
        onConfirm={() => setModalOpen(false)}
      >
        <p className="text-sm text-muted-foreground">
          Later this chrome will hold correct-entry and shift forms.
        </p>
      </Modal>

      <ConfirmModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Approve Amina's entry?"
        confirmLabel="Approve entry"
        onConfirm={() => setConfirmOpen(false)}
      >
        This names the record and the verb. Focus starts on Cancel.
      </ConfirmModal>

      <FormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        title="Correction note"
        form={form}
        confirmLabel="Save note"
      >
        <form.Field name="note">
          {(field) => (
            <Input
              label="Note"
              required
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              error={fieldError(field.state.meta)}
            />
          )}
        </form.Field>
      </FormModal>
    </div>
  );
}
