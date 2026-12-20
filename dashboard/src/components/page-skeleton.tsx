import { Skeleton } from "./skeleton";
import { cn } from "@/lib/utils";

export type PageSkeletonVariant = "list" | "detail" | "dashboard";

export function PageSkeleton({
  variant = "list",
  className,
}: {
  variant?: PageSkeletonVariant;
  className?: string;
}) {
  return (
    <div aria-busy="true" className={cn("space-y-4", className)}>
      <Skeleton className="h-8 w-48" />
      {variant === "dashboard" ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} className="h-24 rounded-2xl" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-72 rounded-xl lg:col-span-2" />
          </div>
        </>
      ) : null}
      {variant === "detail" ? (
        <Skeleton className="h-40 rounded-xl" />
      ) : null}
      {variant === "list" ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : null}
    </div>
  );
}
