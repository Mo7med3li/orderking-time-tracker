import { AlertTriangle, Inbox, Search } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

export type EmptyStateVariant = "empty" | "filtered" | "error";

const variantChrome: Record<
  EmptyStateVariant,
  { icon: React.ReactNode; announce: string }
> = {
  empty: { icon: <Inbox className="size-6" />, announce: "No data available" },
  filtered: {
    icon: <Search className="size-6" />,
    announce: "No results match the current filters",
  },
  error: {
    icon: <AlertTriangle className="size-6" />,
    announce: "An error occurred",
  },
};

export function EmptyState({
  variant = "empty",
  title,
  description,
  action,
  secondaryAction,
  className,
}: {
  variant?: EmptyStateVariant;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  secondaryAction?: { label: string; onClick: () => void };
  className?: string;
}) {
  const chrome = variantChrome[variant];
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-6 py-10 text-center",
        className,
      )}
    >
      <span className="sr-only">{chrome.announce}</span>
      <span
        aria-hidden
        className={cn(
          "flex size-12 items-center justify-center rounded-full",
          variant === "error"
            ? "bg-red-50 text-destructive dark:bg-red-950"
            : "bg-muted text-muted-foreground",
        )}
      >
        {chrome.icon}
      </span>
      <h3 className="text-lg font-medium text-foreground">{title}</h3>
      {description ? (
        <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action || secondaryAction ? (
        <div className="mt-1 flex flex-wrap justify-center gap-3">
          {secondaryAction ? (
            <Button variant="outline" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          ) : null}
          {action ? <Button onClick={action.onClick}>{action.label}</Button> : null}
        </div>
      ) : null}
    </div>
  );
}
