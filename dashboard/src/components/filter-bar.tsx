import { Button } from "./button";
import { cn } from "@/lib/utils";

/** Search and filters above a table. Filtering stays with the page. */
export function FilterBar({
  children,
  onClear,
  className,
}: {
  children: React.ReactNode;
  onClear?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-3 flex flex-col gap-3 rounded-xl border border-border bg-card p-3 md:flex-row md:items-end",
        className,
      )}
    >
      <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-2">{children}</div>
      {onClear ? (
        <Button variant="ghost" onClick={onClear}>
          Clear filters
        </Button>
      ) : null}
    </div>
  );
}
