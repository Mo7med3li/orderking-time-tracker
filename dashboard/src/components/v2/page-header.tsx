import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  primaryAction,
  actions,
  className,
}: {
  title: string;
  description?: string;
  primaryAction?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
    >
      <div>
        <h1 className="truncate text-xl font-semibold text-foreground">{title}</h1>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions || primaryAction ? (
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          {primaryAction}
        </div>
      ) : null}
    </div>
  );
}
