import { Link } from "@tanstack/react-router";
import { Button } from "@/components/button";
import { OverviewCharts } from "@/components/dashboard/charts/overview-charts";
import { OverviewSkeleton } from "@/components/dashboard/skeletons/overview-skeleton";
import { OverviewTiles } from "@/components/dashboard/tiles/overview-tiles";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { useReportsOverview } from "@/hooks/use-reports-overview";

function formatWindow(from: string, to: string) {
  const format = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  return `${format.format(new Date(from))} – ${format.format(new Date(to))} UTC`;
}

export function DashboardPage() {
  const overviewQuery = useReportsOverview();

  if (overviewQuery.isLoading) {
    return <OverviewSkeleton />;
  }

  if (overviewQuery.isError || !overviewQuery.data) {
    return (
      <section>
        <PageHeader
          title="Dashboard"
          description="Hours, attendance, approvals, and shifts for this week."
        />
        <EmptyState
          variant="error"
          title="Could not load the dashboard"
          description="The overview request failed. Retry, or check that the API is running."
          action={{
            label: "Retry",
            onClick: () => {
              void overviewQuery.refetch();
            },
          }}
        />
      </section>
    );
  }

  const overview = overviewQuery.data;

  return (
    <section className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={formatWindow(overview.from, overview.to)}
        primaryAction={
          <Link to="/time-entries">
            <Button>Review pending entries</Button>
          </Link>
        }
      />
      <OverviewTiles overview={overview} />
      <OverviewCharts overview={overview} />
    </section>
  );
}
