import { useQuery } from "@tanstack/react-query";
import {
  listTimeEntriesApi,
  type TimeEntriesQuery,
} from "@/apis/time-entries.api";

export const timeEntriesQueryKey = ["time-entries"] as const;

export function timeEntriesListQueryKey(query: TimeEntriesQuery) {
  return [...timeEntriesQueryKey, query] as const;
}

/** Loads one admin page of time entries for the current filters. */
export function useTimeEntries(query: TimeEntriesQuery) {
  return useQuery({
    queryKey: timeEntriesListQueryKey(query),
    queryFn: () => listTimeEntriesApi(query),
  });
}
