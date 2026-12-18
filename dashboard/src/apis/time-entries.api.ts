import { fetchData } from "@/axios/api-client";

export function listTimeEntriesApi() {
  return fetchData<unknown[]>("/time-entries", "GET");
}
