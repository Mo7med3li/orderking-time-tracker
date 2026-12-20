import { fetchData } from "@/axios/api-client";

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

export function summaryReportApi() {
  return fetchData<ReportsSummary>("/reports/summary", "GET");
}

export function overviewReportApi() {
  return fetchData<ReportsOverview>("/reports/overview", "GET");
}
