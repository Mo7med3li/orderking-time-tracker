import type { ReportsOverview } from "@/apis/reports.api";
import { StatTile, StatTileGrid } from "@/components/stat-tile";

function formatHours(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function OverviewTiles({ overview }: { overview: ReportsOverview }) {
  return (
    <StatTileGrid>
      <StatTile
        tone="brand"
        label="Clocked in now"
        value={overview.clockedInNow}
        meta="Open time entries"
      />
      <StatTile
        label="Hours this week"
        value={formatHours(overview.hoursThisWeek)}
      />
      <StatTile
        tone="warning"
        label="Overtime"
        value={`${formatHours(overview.overtimeHours)}h`}
      />
      <StatTile
        label="Late today"
        value={overview.lateToday}
        meta={`${overview.lateThisWeek} late this week`}
      />
      <StatTile
        tone={overview.pendingApprovals > 0 ? "warning" : "default"}
        label="Pending approvals"
        value={overview.pendingApprovals}
      />
      <StatTile label="Corrected" value={overview.correctedThisWeek} />
      <StatTile label="Planned shifts" value={overview.plannedShifts} />
      <StatTile label="Cancelled shifts" value={overview.cancelledShifts} />
    </StatTileGrid>
  );
}
