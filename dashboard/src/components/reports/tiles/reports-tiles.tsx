import type { ReportsOverview } from "@/apis/reports.api";
import type { ReportsPeriod } from "@/components/reports/filters/reports-period";
import { StatTile, StatTileGrid } from "@/components/stat-tile";

function formatHours(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function hoursLabel(period: ReportsPeriod) {
  if (period === "today") return "Hours today";
  if (period === "month") return "Hours this month";
  return "Hours this week";
}

function lateLabel(period: ReportsPeriod) {
  if (period === "today") return "Late today";
  if (period === "month") return "Late this month";
  return "Late this week";
}

export function ReportsTiles({
  overview,
  period,
}: {
  overview: ReportsOverview;
  period: ReportsPeriod;
}) {
  return (
    <StatTileGrid>
      <StatTile
        tone="brand"
        label={hoursLabel(period)}
        value={formatHours(overview.hoursThisWeek)}
      />
      <StatTile
        tone="warning"
        label="Overtime"
        value={`${formatHours(overview.overtimeHours)}h`}
      />
      <StatTile
        label={lateLabel(period)}
        value={overview.lateThisWeek}
        meta={`${overview.lateToday} late today`}
      />
      <StatTile
        label="Closed entries"
        value={overview.statusMix.reduce((sum, row) => sum + row.count, 0)}
      />
    </StatTileGrid>
  );
}
