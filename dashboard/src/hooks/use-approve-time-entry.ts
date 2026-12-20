import { useMutation } from "@tanstack/react-query";
import { approveTimeEntryApi } from "@/apis/time-entries.api";
import { reportsOverviewQueryKey } from "@/hooks/use-reports-overview";
import { timeEntriesQueryKey } from "@/hooks/use-time-entries";

/** Approves one closed time entry and refreshes list + overview caches. */
export function useApproveTimeEntry() {
  return useMutation({
    mutationFn: approveTimeEntryApi,
    meta: {
      loadingMessage: "Approving entry…",
      successMessage: "Time entry approved",
      errorMessage: "Could not approve this time entry",
      messageKey: "approve-time-entry",
      invalidatesQueries: [timeEntriesQueryKey, reportsOverviewQueryKey],
    },
  });
}
