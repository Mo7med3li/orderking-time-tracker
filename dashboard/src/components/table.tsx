import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function TableCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-card",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function TableToolbar({
  count,
  noun = "records",
  actions,
}: {
  count?: number;
  noun?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex h-14 items-center justify-between gap-3 border-b border-border px-4">
      <span className="text-sm tabular-nums text-muted-foreground">
        {count === undefined
          ? null
          : `${count.toLocaleString()} ${count === 1 ? noun.replace(/s$/, "") : noun}`}
      </span>
      <div className="flex items-center gap-2">{actions}</div>
    </div>
  );
}

export function TableHeaderCell({
  align = "left",
  sort,
  onSort,
  className,
  children,
}: {
  align?: "left" | "right";
  sort?: "asc" | "desc" | false;
  onSort?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const content = (
    <span
      className={cn(
        "flex items-center gap-1.5",
        align === "right" && "flex-row-reverse",
      )}
    >
      {children}
      {onSort ? (
        sort === "asc" ? (
          <ArrowUp className="size-3.5" />
        ) : sort === "desc" ? (
          <ArrowDown className="size-3.5" />
        ) : (
          <ArrowUpDown className="size-3.5 text-muted-foreground" />
        )
      ) : null}
    </span>
  );

  return (
    <th
      className={cn(
        "h-11 whitespace-nowrap px-4 text-left text-xs font-medium text-muted-foreground",
        align === "right" && "text-right",
        className,
      )}
    >
      {onSort ? (
        <button type="button" className="inline-flex" onClick={onSort}>
          {content}
        </button>
      ) : (
        content
      )}
    </th>
  );
}

export function TableRow({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <tr className={cn("border-b border-border last:border-0", className)}>
      {children}
    </tr>
  );
}

export function TableCell({
  align = "left",
  className,
  children,
}: {
  align?: "left" | "right";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <td
      className={cn(
        "h-[52px] whitespace-nowrap px-4 text-sm text-foreground",
        align === "right" && "text-right tabular-nums",
        className,
      )}
    >
      {children}
    </td>
  );
}

export function TableRowActions({ children }: { children: React.ReactNode }) {
  return (
    <td className="h-[52px] px-4 text-right">
      <div className="flex justify-end gap-1">{children}</div>
    </td>
  );
}
