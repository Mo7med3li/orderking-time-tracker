import type { EmployeeOption } from "@/apis/auth.api";
import { Button } from "@/components/button";
import { FilterBar } from "@/components/filter-bar";
import { Select } from "@/components/select";

export type ShiftsFilterState = {
  userId: string;
  weekOffset: number;
};

/** Monday 00:00 UTC of the week containing `date`, then shifted by `weekOffset`. */
export function utcWeekRange(weekOffset: number, now = new Date()) {
  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const weekday = start.getUTCDay();
  const daysFromMonday = weekday === 0 ? 6 : weekday - 1;
  start.setUTCDate(start.getUTCDate() - daysFromMonday + weekOffset * 7);

  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 7);
  end.setUTCMilliseconds(end.getUTCMilliseconds() - 1);

  return {
    from: start.toISOString(),
    to: end.toISOString(),
    start,
    end,
  };
}

function formatWeekLabel(weekOffset: number) {
  const { start, end } = utcWeekRange(weekOffset);
  const format = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const range = `${format.format(start)} – ${format.format(end)} UTC`;
  if (weekOffset === 0) return `This week · ${range}`;
  if (weekOffset === -1) return `Last week · ${range}`;
  if (weekOffset === 1) return `Next week · ${range}`;
  return range;
}

export function ShiftsFilters({
  filters,
  employees,
  employeesLoading,
  onChange,
}: {
  filters: ShiftsFilterState;
  employees: EmployeeOption[];
  employeesLoading: boolean;
  onChange: (next: ShiftsFilterState) => void;
}) {
  return (
    <FilterBar>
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
      <div className="grid gap-2">
        <p className="text-sm font-medium text-foreground">Week</p>
        <p className="text-sm text-muted-foreground">
          {formatWeekLabel(filters.weekOffset)}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({ ...filters, weekOffset: filters.weekOffset - 1 })
            }
          >
            Previous
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={filters.weekOffset === 0}
            onClick={() => onChange({ ...filters, weekOffset: 0 })}
          >
            This week
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              onChange({ ...filters, weekOffset: filters.weekOffset + 1 })
            }
          >
            Next
          </Button>
        </div>
      </div>
    </FilterBar>
  );
}
