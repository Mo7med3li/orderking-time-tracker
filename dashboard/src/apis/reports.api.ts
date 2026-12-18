import { fetchData } from "@/axios/api-client";

export function summaryReportApi() {
  return fetchData<unknown>("/reports/summary", "GET");
}
