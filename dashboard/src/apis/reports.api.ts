import { fetchData, fetchText } from "@/axios/api-client";

export type ReportsQuery = {
  from?: string;
  to?: string;
};

export type ReportsSummary = {
  from: string;
  to: string;
  clockedInNow: number;
  hoursThisWeek: number;
  overtimeHours: number;
  lateToday: number;
};

export type ReportsOverviewDay = {
  date: string;
  hours: number;
  overtimeHours: number;
  lateCount: number;
};

export type ReportsStatusCount = {
  status: "pending" | "approved" | "corrected";
  count: number;
};

export type ReportsEmployeeHours = {
  userId: string;
  name: string;
  hours: number;
};

export type ReportsOverview = ReportsSummary & {
  lateThisWeek: number;
  pendingApprovals: number;
  correctedThisWeek: number;
  plannedShifts: number;
  cancelledShifts: number;
  days: ReportsOverviewDay[];
  statusMix: ReportsStatusCount[];
  hoursByEmployee: ReportsEmployeeHours[];
};

function toQueryString(query: ReportsQuery = {}) {
  const params = new URLSearchParams();
  if (query.from) params.set("from", query.from);
  if (query.to) params.set("to", query.to);
  const encoded = params.toString();
  return encoded ? `?${encoded}` : "";
}

export function summaryReportApi() {
  return fetchData<ReportsSummary>("/reports/summary", "GET");
}

export function overviewReportApi(query: ReportsQuery = {}) {
  return fetchData<ReportsOverview>(
    `/reports/overview${toQueryString(query)}`,
    "GET",
  );
}

/** Downloads the server CSV for the same window as overview. */
export async function exportReportApi(query: ReportsQuery = {}) {
  const csv = await fetchText(`/reports/export${toQueryString(query)}`);
  if (!csv.trim() || csv.trim().startsWith("{")) {
    throw new Error("Export did not return CSV");
  }
  return csv;
}
