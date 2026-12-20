import type { ReportsOverview } from "@/apis/reports.api";
import { Card } from "@/components/card";
import {
  BarChartView,
  DonutChartView,
  LineChartView,
} from "@/components/chart";

function weekdayLabel(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00.000Z`));
}

function statusLabel(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function OverviewCharts({ overview }: { overview: ReportsOverview }) {
  const dayRows = overview.days.map((day) => ({
    day: weekdayLabel(day.date),
    hours: day.hours,
    overtime: day.overtimeHours,
    late: day.lateCount,
  }));
  const statusTotal = overview.statusMix.reduce(
    (sum, row) => sum + row.count,
    0,
  );
  const statusRows =
    statusTotal === 0
      ? []
      : overview.statusMix.map((row) => ({
          status: statusLabel(row.status),
          count: row.count,
        }));
  const employeeRows = overview.hoursByEmployee.map((row) => ({
    name: row.name,
    hours: row.hours,
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <BarChartView
          title="Hours by day"
          data={dayRows}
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
          data={dayRows}
          xKey="day"
          series={[{ key: "hours", label: "Hours" }]}
        />
      </Card>
      <Card>
        <LineChartView
          title="Late by day"
          data={dayRows}
          xKey="day"
          series={[{ key: "late", label: "Late arrivals" }]}
        />
      </Card>
      <Card>
        <DonutChartView
          title="Status mix"
          data={statusRows}
          nameKey="status"
          valueKey="count"
        />
      </Card>
      <Card className="lg:col-span-2">
        <BarChartView
          title="Hours by employee"
          data={employeeRows}
          xKey="name"
          series={[{ key: "hours", label: "Hours" }]}
        />
      </Card>
    </div>
  );
}
