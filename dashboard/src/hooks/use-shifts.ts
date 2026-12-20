import { useQuery } from "@tanstack/react-query";
import { listShiftsApi, type ShiftsQuery } from "@/apis/shifts.api";

export const shiftsQueryKey = ["shifts"] as const;

export function shiftsListQueryKey(query: ShiftsQuery) {
  return [...shiftsQueryKey, query] as const;
}

/** Loads one admin page of shifts for the current employee and week. */
export function useShifts(query: ShiftsQuery) {
  return useQuery({
    queryKey: shiftsListQueryKey(query),
    queryFn: () => listShiftsApi(query),
  });
}
