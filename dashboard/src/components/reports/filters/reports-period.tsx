import { Button } from "@/components/button";

export type ReportsPeriod = "today" | "week" | "month";

function startOfUtcDay(now: Date) {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
}

function startOfUtcWeekMonday(now: Date) {
  const start = startOfUtcDay(now);
  const weekday = start.getUTCDay();
  const daysFromMonday = weekday === 0 ? 6 : weekday - 1;
  start.setUTCDate(start.getUTCDate() - daysFromMonday);
  return start;
}

function startOfUtcMonth(now: Date) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

/** UTC window for the selected report period, ending at `now`. */
export function reportsPeriodRange(period: ReportsPeriod, now = new Date()) {
  const start =
    period === "today"
      ? startOfUtcDay(now)
      : period === "month"
        ? startOfUtcMonth(now)
        : startOfUtcWeekMonday(now);

  return {
    from: start.toISOString(),
    to: now.toISOString(),
  };
}

export function formatReportsWindow(from: string, to: string) {
  const format = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  return `${format.format(new Date(from))} – ${format.format(new Date(to))} UTC`;
}

const PERIODS: { id: ReportsPeriod; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "month", label: "This month" },
];

export function ReportsPeriodFilter({
  period,
  from,
  to,
  onChange,
}: {
  period: ReportsPeriod;
  from: string;
  to: string;
  onChange: (next: ReportsPeriod) => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <p className="text-sm font-medium text-foreground">Period</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {formatReportsWindow(from, to)}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {PERIODS.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={period === item.id ? "primary" : "outline"}
            onClick={() => onChange(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
