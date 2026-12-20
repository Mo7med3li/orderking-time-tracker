import { useQuery } from "@tanstack/react-query";
import { listEmployeesApi } from "@/apis/auth.api";

export const employeesQueryKey = ["auth", "employees"] as const;

/** Loads employee names for the time-entries filter. */
export function useEmployees() {
  return useQuery({
    queryKey: employeesQueryKey,
    queryFn: listEmployeesApi,
  });
}
