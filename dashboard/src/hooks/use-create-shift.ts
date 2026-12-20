import { useMutation } from "@tanstack/react-query";
import { createShiftApi, type CreateShiftPayload } from "@/apis/shifts.api";
import { reportsOverviewQueryKey } from "@/hooks/use-reports-overview";
import { shiftsQueryKey } from "@/hooks/use-shifts";

/** Creates one planned shift and refreshes list + overview caches. */
export function useCreateShift() {
  return useMutation({
    mutationFn: (body: CreateShiftPayload) => createShiftApi(body),
    meta: {
      loadingMessage: "Creating shift…",
      successMessage: "Shift created",
      errorMessage: "Could not create this shift",
      messageKey: "create-shift",
      invalidatesQueries: [shiftsQueryKey, reportsOverviewQueryKey],
    },
  });
}
