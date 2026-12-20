import { useMutation } from "@tanstack/react-query";
import {
  correctTimeEntryApi,
  type CorrectTimeEntryPayload,
} from "@/apis/time-entries.api";
import { reportsOverviewQueryKey } from "@/hooks/use-reports-overview";
import { timeEntriesQueryKey } from "@/hooks/use-time-entries";

type CorrectTimeEntryVariables = {
  id: string;
  body: CorrectTimeEntryPayload;
};

/** Corrects one closed time entry and refreshes list + overview caches. */
export function useCorrectTimeEntry() {
  return useMutation({
    mutationFn: ({ id, body }: CorrectTimeEntryVariables) =>
      correctTimeEntryApi(id, body),
    meta: {
      loadingMessage: "Saving correction…",
      successMessage: "Time entry corrected",
      errorMessage: "Could not correct this time entry",
      messageKey: "correct-time-entry",
      invalidatesQueries: [timeEntriesQueryKey, reportsOverviewQueryKey],
    },
  });
}
