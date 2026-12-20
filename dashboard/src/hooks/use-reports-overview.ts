import { useQuery } from "@tanstack/react-query";
import { overviewReportApi } from "@/apis/reports.api";

export const reportsOverviewQueryKey = ["reports", "overview"] as const;

/** Loads the admin dashboard overview for the default reports window. */
export function useReportsOverview() {
  return useQuery({
    queryKey: reportsOverviewQueryKey,
    queryFn: overviewReportApi,
  });
}
