import { apiRequest } from "./client";

export type TimeEntry = {
  id: string;
  user_id: string;
  shift_id: string | null;
  clock_in: string;
  clock_out: string | null;
  status: "pending" | "approved" | "corrected";
  corrected_by: string | null;
  correction_note: string | null;
  created_at: string;
  updated_at: string;
  /** Present on list endpoints after backend break summary. */
  break_minutes?: number;
  worked_minutes?: number | null;
};

export type BreakRow = {
  id: string;
  time_entry_id: string;
  start_at: string;
  end_at: string | null;
  created_at: string;
};

export type MyEntriesResponse = {
  items: TimeEntry[];
  page: number;
  limit: number;
  total: number;
};

export type ClockOutResponse = {
  entry: TimeEntry;
  breakRuleWarning: string | null;
};

export function listMyEntriesApi(
  token: string,
  options: { page?: number; limit?: number } = {},
) {
  const page = options.page ?? 1;
  const limit = options.limit ?? 20;
  return apiRequest<MyEntriesResponse>(
    `/time-entries/my?page=${page}&limit=${limit}`,
    { token },
  );
}

export function clockInApi(token: string) {
  return apiRequest<TimeEntry>("/time-entries/clock-in", {
    method: "POST",
    body: {},
    token,
  });
}

export function clockOutApi(token: string) {
  return apiRequest<ClockOutResponse>("/time-entries/clock-out", {
    method: "POST",
    body: {},
    token,
  });
}

export function startBreakApi(token: string, timeEntryId: string) {
  return apiRequest<BreakRow>(`/time-entries/${timeEntryId}/breaks`, {
    method: "POST",
    body: {},
    token,
  });
}

export function endBreakApi(token: string, breakId: string) {
  return apiRequest<BreakRow>(`/breaks/${breakId}/end`, {
    method: "PATCH",
    body: {},
    token,
  });
}
