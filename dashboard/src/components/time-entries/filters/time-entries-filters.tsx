import type { EmployeeOption } from "@/apis/auth.api";
import type { TimeEntryStatus } from "@/apis/time-entries.api";
import { FilterBar } from "@/components/filter-bar";
import { Input } from "@/components/input";
import { Select } from "@/components/select";

export type TimeEntriesFilterState = {
  status: TimeEntryStatus | "";
  userId: string;
  from: string;
  to: string;
};

export function TimeEntriesFilters({
  filters,
  employees,
  employeesLoading,
  onChange,
  onClear,
}: {
  filters: TimeEntriesFilterState;
  employees: EmployeeOption[];
  employeesLoading: boolean;
  onChange: (next: TimeEntriesFilterState) => void;
  onClear: () => void;
}) {
  const hasFilters = Boolean(
    filters.status || filters.userId || filters.from || filters.to,
  );

  return (
    <FilterBar onClear={hasFilters ? onClear : undefined}>
      <Select
        label="Status"
        value={filters.status}
        onChange={(event) =>
          onChange({
            ...filters,
            status: event.target.value as TimeEntryStatus | "",
          })
        }
        options={[
          { value: "", label: "All statuses" },
          { value: "pending", label: "Pending" },
          { value: "approved", label: "Approved" },
          { value: "corrected", label: "Corrected" },
        ]}
      />
      <Select
        label="Employee"
        value={filters.userId}
        disabled={employeesLoading}
        onChange={(event) =>
          onChange({ ...filters, userId: event.target.value })
        }
        options={[
          { value: "", label: "All employees" },
          ...employees.map((employee) => ({
            value: employee.id,
            label: employee.name,
          })),
        ]}
      />
      <Input
        label="From"
        type="date"
        value={filters.from}
        onChange={(event) =>
          onChange({ ...filters, from: event.target.value })
        }
      />
      <Input
        label="To"
        type="date"
        value={filters.to}
        onChange={(event) => onChange({ ...filters, to: event.target.value })}
      />
    </FilterBar>
  );
}
