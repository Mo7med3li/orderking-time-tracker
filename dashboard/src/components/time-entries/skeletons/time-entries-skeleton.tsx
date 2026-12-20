import { Skeleton } from "@/components/skeleton";

/** Placeholder that matches the time-entries header, filters, and table. */
export function TimeEntriesSkeleton() {
  return (
    <section aria-busy="true" className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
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
