import { useMutation } from "@tanstack/react-query";
import { updateShiftApi, type UpdateShiftPayload } from "@/apis/shifts.api";
import { reportsOverviewQueryKey } from "@/hooks/use-reports-overview";
import { shiftsQueryKey } from "@/hooks/use-shifts";

type UpdateShiftVariables = {
  id: string;
  body: UpdateShiftPayload;
};

/** Updates times, location, or status and refreshes list + overview caches. */
export function useUpdateShift() {
  return useMutation({
    mutationFn: ({ id, body }: UpdateShiftVariables) =>
      updateShiftApi(id, body),
    meta: {
      loadingMessage: "Saving shift…",
      successMessage: "Shift updated",
      errorMessage: "Could not update this shift",
      messageKey: "update-shift",
      invalidatesQueries: [shiftsQueryKey, reportsOverviewQueryKey],
    },
  });
}

/** Cancels one planned shift via PATCH status. */
export function useCancelShift() {
  return useMutation({
    mutationFn: (id: string) => updateShiftApi(id, { status: "cancelled" }),
    meta: {
      loadingMessage: "Cancelling shift…",
      successMessage: "Shift cancelled",
      errorMessage: "Could not cancel this shift",
      messageKey: "cancel-shift",
      invalidatesQueries: [shiftsQueryKey, reportsOverviewQueryKey],
    },
  });
}
