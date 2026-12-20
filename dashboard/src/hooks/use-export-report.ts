import { useMutation } from "@tanstack/react-query";
import { exportReportApi, type ReportsQuery } from "@/apis/reports.api";
import { downloadCsv } from "@/components/csv";

/** Fetches the server CSV and saves it. Does not rebuild rows in the browser. */
export function useExportReport() {
  return useMutation({
    mutationFn: async (query: ReportsQuery) => {
      const csv = await exportReportApi(query);
      downloadCsv(csv, "time-entries.csv");
    },
    meta: {
      loadingMessage: "Preparing CSV…",
      successMessage: "CSV downloaded",
      errorMessage: "Could not export this report",
      messageKey: "export-report",
    },
  });
}
