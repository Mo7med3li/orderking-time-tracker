import { Skeleton } from "@/components/skeleton";

/** Placeholder that matches the shifts header, filters, and table. */
export function ShiftsSkeleton() {
  return (
    <section aria-busy="true" className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-80" />
      </div>
      <Skeleton className="h-28 rounded-xl" />
      <div className="space-y-2 rounded-xl border border-border p-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    </section>
  );
}
