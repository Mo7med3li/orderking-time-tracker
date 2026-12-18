import { fetchData } from "@/axios/api-client";

export function listShiftsApi() {
  return fetchData<unknown[]>("/shifts", "GET");
}
