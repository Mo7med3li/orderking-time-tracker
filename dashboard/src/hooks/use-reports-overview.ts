import { useQuery } from "@tanstack/react-query";
import {
  overviewReportApi,
  type ReportsQuery,
} from "@/apis/reports.api";

export const reportsOverviewQueryKey = ["reports", "overview"] as const;

export function reportsOverviewQueryKeyFor(query?: ReportsQuery) {
  return query
    ? ([...reportsOverviewQueryKey, query] as const)
    : reportsOverviewQueryKey;
}

/** Loads overview totals and daily rows. Dashboard omits the window; Reports passes one. */
export function useReportsOverview(query?: ReportsQuery) {
  return useQuery({
    queryKey: reportsOverviewQueryKeyFor(query),
    queryFn: () => overviewReportApi(query),
  });
}
