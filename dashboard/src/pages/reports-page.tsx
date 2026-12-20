import { useMemo, useState } from "react";
import type { SortingState } from "@tanstack/react-table";
import { Button } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import {
  ReportsPeriodFilter,
  reportsPeriodRange,
  type ReportsPeriod,
} from "@/components/reports/filters/reports-period";
import { ReportsSkeleton } from "@/components/reports/skeletons/reports-skeleton";
import {
  ReportsDaysTable,
  reportsDaysAreEmpty,
} from "@/components/reports/tables/reports-days-table";
import { ReportsTiles } from "@/components/reports/tiles/reports-tiles";
import { useExportReport } from "@/hooks/use-export-report";
import { useReportsOverview } from "@/hooks/use-reports-overview";

function listErrorMessage() {
  return "The reports request failed. Retry, or check that the API is running.";
}

export function ReportsPage() {
  const [period, setPeriod] = useState<ReportsPeriod>("week");
  const [page, setPage] = useState(1);
  const [sorting, setSorting] = useState<SortingState>([]);
  const query = useMemo(() => reportsPeriodRange(period), [period]);
  const overviewQuery = useReportsOverview(query);
  const exportMutation = useExportReport();

  if (overviewQuery.isLoading) {
    return <ReportsSkeleton />;
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Reports"
        description="Hours, overtime, and late arrivals for the selected period."
        primaryAction={
          <Button
            disabled={overviewQuery.isError || exportMutation.isPending}
            loading={exportMutation.isPending}
            onClick={() => {
              exportMutation.mutate(query);
            }}
          >
            Export CSV
          </Button>
        }
      />
      <ReportsPeriodFilter
        period={period}
        from={overviewQuery.data?.from ?? query.from}
        to={overviewQuery.data?.to ?? query.to}
        onChange={(next) => {
          setPeriod(next);
          setPage(1);
        }}
      />
      {overviewQuery.isError || !overviewQuery.data ? (
        <EmptyState
          variant="error"
          title="Could not load this report"
          description={listErrorMessage()}
          action={{
            label: "Retry",
            onClick: () => {
              void overviewQuery.refetch();
            },
          }}
        />
      ) : (
        <>
          <ReportsTiles overview={overviewQuery.data} period={period} />
          {reportsDaysAreEmpty(overviewQuery.data.days) ? (
            <EmptyState
              title="No closed punches in this period"
              description="Hours appear here after employees clock out."
            />
          ) : (
            <ReportsDaysTable
              days={overviewQuery.data.days}
              page={page}
              sorting={sorting}
              loading={overviewQuery.isFetching && !overviewQuery.data}
              onSortingChange={setSorting}
              onPageChange={setPage}
              onRetry={() => {
                void overviewQuery.refetch();
              }}
            />
          )}
        </>
      )}
    </section>
  );
}
