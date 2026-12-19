import { apiRequest } from "./client";

export type Shift = {
  id: string;
  user_id: string;
  planned_start: string;
  planned_end: string;
  location: string;
  status: "planned" | "cancelled";
  created_at: string;
  updated_at: string;
};

export type MyShiftsResponse = {
  items: Shift[];
};

/** Employee shifts in the default window (last 7 UTC days → open future). */
export function listMyShiftsApi(token: string) {
  return apiRequest<MyShiftsResponse>("/shifts/my", { token });
}
