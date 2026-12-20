import { cn } from "@/lib/utils";

export type StatTileTone = "brand" | "default" | "warning";

export function StatTile({
  label,
  value,
  meta,
  tone = "default",
  className,
}: {
  label: string;
  value: React.ReactNode;
  meta?: React.ReactNode;
  tone?: StatTileTone;
  className?: string;
}) {
  const brand = tone === "brand";
  return (
    <div
      className={cn(
        "flex min-h-[96px] flex-col justify-center gap-1 rounded-2xl px-4 py-3",
        brand
          ? "bg-primary text-primary-foreground"
          : "border border-border bg-card",
        className,
      )}
    >
      <p
        className={cn(
          "text-xs font-medium",
          brand ? "text-primary-foreground/80" : "text-muted-foreground",
        )}
      >
        {label}
      </p>
      <div
        className={cn(
          "truncate text-2xl font-semibold tabular-nums",
          brand
            ? "text-primary-foreground"
            : tone === "warning"
              ? "text-amber-600 dark:text-amber-400"
              : "text-foreground",
        )}
      >
        {value}
      </div>
      {meta ? (
        <p
          className={cn(
            "truncate text-xs",
            brand ? "text-primary-foreground/80" : "text-muted-foreground",
          )}
        >
          {meta}
        </p>
      ) : null}
    </div>
  );
}

export function StatTileGrid({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 lg:grid-cols-4", className)}>
      {children}
    </div>
  );
}
