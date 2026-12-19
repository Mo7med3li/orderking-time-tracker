import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "./button";
import { useChartTheme, type ChartTheme } from "./chart-theme";
import { EmptyState } from "./empty-state";
import { cn } from "@/lib/utils";

export interface Series {
  key: string;
  label: string;
  color?: string;
  dashed?: boolean;
}

export type ChartRow = Record<string, string | number | null>;

const seriesColor = (entry: Series, index: number, theme: ChartTheme) =>
  entry.color ?? theme.series[index % theme.series.length];

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: readonly { name?: string; value?: number; dataKey?: string | number; color?: string }[];
  label?: React.ReactNode;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="w-[200px] rounded-md border border-border bg-card p-3 shadow-lg"
      role="tooltip"
    >
      <p className="mb-2 text-xs font-medium text-muted-foreground">{label}</p>
      <ul className="space-y-1">
        {payload.map((entry) => (
          <li key={String(entry.dataKey)} className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ background: entry.color }}
            />
            <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
              {entry.name}
            </span>
            <span className="text-xs font-medium tabular-nums text-foreground">
              {entry.value === undefined ? "—" : entry.value.toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DataTableView({
  data,
  xKey,
  series,
}: {
  data: ChartRow[];
  xKey: string;
  series: Series[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="border-b border-border px-3 py-2 text-left text-xs font-medium text-muted-foreground">
              {xKey}
            </th>
            {series.map((entry) => (
              <th
                key={entry.key}
                className="border-b border-border px-3 py-2 text-right text-xs font-medium text-muted-foreground"
              >
                {entry.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={index} className="border-b border-border">
              <td className="px-3 py-2">{row[xKey]}</td>
              {series.map((entry) => (
                <td key={entry.key} className="px-3 py-2 text-right tabular-nums">
                  {row[entry.key] === null || row[entry.key] === undefined
                    ? "—"
                    : Number(row[entry.key]).toLocaleString()}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ChartFrame({
  title,
  data,
  xKey,
  series,
  tableSeries = series,
  height,
  children,
}: {
  title: string;
  data: ChartRow[];
  xKey: string;
  series: Series[];
  tableSeries?: Series[];
  height: number;
  children: React.ReactNode;
}) {
  const [showTable, setShowTable] = React.useState(false);
  const theme = useChartTheme();

  if (data.length === 0) {
    return (
      <EmptyState
        title="No chart data"
        description="This range has no values to plot."
      />
    );
  }

  return (
    <figure className="w-full space-y-3">
      <figcaption className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-foreground">{title}</span>
        <Button
          variant="ghost"
          size="sm"
          aria-pressed={showTable}
          onClick={() => setShowTable((on) => !on)}
        >
          {showTable ? "Show chart" : "Show table"}
        </Button>
      </figcaption>
      {series.length >= 2 ? (
        <ul className="flex flex-wrap items-center gap-5">
          {series.map((entry, index) => (
            <li key={entry.key} className="flex items-center gap-2">
              <span
                aria-hidden
                className={cn(
                  "shrink-0",
                  entry.dashed
                    ? "h-0 w-3 border-t-2 border-dashed"
                    : "size-2.5 rounded-[3px]",
                )}
                style={
                  entry.dashed
                    ? { borderColor: seriesColor(entry, index, theme) }
                    : { background: seriesColor(entry, index, theme) }
                }
              />
              <span className="text-xs text-muted-foreground">{entry.label}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {showTable ? (
        <DataTableView data={data} xKey={xKey} series={tableSeries} />
      ) : (
        <div style={{ height }}>{children}</div>
      )}
    </figure>
  );
}

function axes(theme: ChartTheme, xKey: string) {
  return (
    <>
      <CartesianGrid stroke={theme.grid} vertical={false} />
      <XAxis
        dataKey={xKey}
        stroke={theme.axis}
        tick={{ fill: theme.label, fontSize: 12 }}
        tickLine={false}
      />
      <YAxis
        stroke={theme.axis}
        tick={{ fill: theme.label, fontSize: 12 }}
        tickLine={false}
        axisLine={false}
        domain={[0, "auto"]}
      />
    </>
  );
}

export function LineChartView({
  title,
  data,
  xKey,
  series,
  height = 260,
}: {
  title: string;
  data: ChartRow[];
  xKey: string;
  series: Series[];
  height?: number;
}) {
  const theme = useChartTheme();
  return (
    <ChartFrame title={title} data={data} xKey={xKey} series={series} height={height}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          {axes(theme, xKey)}
          <RechartsTooltip
            content={(props) => (
              <ChartTooltip
                active={props.active}
                payload={props.payload as never}
                label={props.label as React.ReactNode}
              />
            )}
          />
          {series.map((entry, index) => (
            <Line
              key={entry.key}
              type="monotone"
              dataKey={entry.key}
              name={entry.label}
              stroke={seriesColor(entry, index, theme)}
              strokeWidth={2}
              strokeDasharray={entry.dashed ? "4 4" : undefined}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function BarChartView({
  title,
  data,
  xKey,
  series,
  height = 260,
}: {
  title: string;
  data: ChartRow[];
  xKey: string;
  series: Series[];
  height?: number;
}) {
  const theme = useChartTheme();
  return (
    <ChartFrame title={title} data={data} xKey={xKey} series={series} height={height}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          {axes(theme, xKey)}
          <RechartsTooltip
            cursor={{ fill: theme.grid, fillOpacity: 0.4 }}
            content={(props) => (
              <ChartTooltip
                active={props.active}
                payload={props.payload as never}
                label={props.label as React.ReactNode}
              />
            )}
          />
          {series.map((entry, index) => (
            <Bar
              key={entry.key}
              dataKey={entry.key}
              name={entry.label}
              fill={seriesColor(entry, index, theme)}
              maxBarSize={22}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function DonutChartView({
  title,
  data,
  nameKey,
  valueKey,
  height = 260,
}: {
  title: string;
  data: ChartRow[];
  nameKey: string;
  valueKey: string;
  height?: number;
}) {
  const theme = useChartTheme();
  const slices = React.useMemo(() => {
    const sorted = [...data].sort(
      (a, b) => Number(b[valueKey] ?? 0) - Number(a[valueKey] ?? 0),
    );
    if (sorted.length <= 4) return sorted;
    const head = sorted.slice(0, 3);
    const rest = sorted.slice(3);
    const other = rest.reduce((sum, row) => sum + Number(row[valueKey] ?? 0), 0);
    return [...head, { [nameKey]: "Other", [valueKey]: other }];
  }, [data, nameKey, valueKey]);

  const series = slices.map((row) => ({
    key: String(row[nameKey]),
    label: `${row[nameKey]} — ${row[valueKey]}`,
  }));

  return (
    <ChartFrame
      title={title}
      data={slices}
      xKey={nameKey}
      series={series}
      tableSeries={[{ key: valueKey, label: valueKey }]}
      height={height}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={slices}
            dataKey={valueKey}
            nameKey={nameKey}
            innerRadius="62%"
            outerRadius="100%"
            paddingAngle={2}
            stroke="none"
          >
            {slices.map((_, index) => (
              <Cell
                key={index}
                fill={theme.series[index % theme.series.length]}
              />
            ))}
          </Pie>
          <RechartsTooltip
            content={(props) => (
              <ChartTooltip
                active={props.active}
                payload={props.payload as never}
                label={props.label as React.ReactNode}
              />
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function Sparkline({
  data,
  valueKey,
  trend = "flat",
  className,
}: {
  data: ChartRow[];
  valueKey: string;
  trend?: "up" | "down" | "flat";
  className?: string;
}) {
  const theme = useChartTheme();
  const stroke =
    trend === "up"
      ? theme.positive
      : trend === "down"
        ? theme.negative
        : theme.reference;

  if (data.length === 0) return null;

  return (
    <span aria-hidden className={cn("inline-block", className)} style={{ width: 96, height: 32 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
          <Line
            type="monotone"
            dataKey={valueKey}
            stroke={stroke}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </span>
  );
}
