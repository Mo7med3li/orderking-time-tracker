import { fetchData } from "@/axios/api-client";

export type TimeEntryStatus = "pending" | "approved" | "corrected";

export type TimeEntryAdminItem = {
  id: string;
  user_id: string;
  shift_id: string | null;
  clock_in: string;
  clock_out: string | null;
  status: TimeEntryStatus;
  corrected_by: string | null;
  correction_note: string | null;
  created_at: string;
  updated_at: string;
  break_minutes: number;
  worked_minutes: number | null;
  employeeName: string;
};

export type TimeEntriesQuery = {
  userId?: string;
  status?: TimeEntryStatus;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
};

export type TimeEntriesListResponse = {
  items: TimeEntryAdminItem[];
  page: number;
  limit: number;
  total: number;
};

export type TimeEntryRow = Omit<
  TimeEntryAdminItem,
  "break_minutes" | "worked_minutes" | "employeeName"
>;

export type CorrectTimeEntryPayload = {
  correctionNote: string;
  clockIn?: string;
  clockOut?: string;
};

function toQueryString(query: TimeEntriesQuery) {
  const params = new URLSearchParams();
  if (query.userId) params.set("userId", query.userId);
  if (query.status) params.set("status", query.status);
  if (query.from) params.set("from", query.from);
  if (query.to) params.set("to", query.to);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  const encoded = params.toString();
  return encoded ? `?${encoded}` : "";
}

export function listTimeEntriesApi(query: TimeEntriesQuery = {}) {
  return fetchData<TimeEntriesListResponse>(
    `/time-entries${toQueryString(query)}`,
    "GET",
  );
}

export function approveTimeEntryApi(id: string) {
  return fetchData<TimeEntryRow>(`/time-entries/${id}/approve`, "PATCH", {});
}

export function correctTimeEntryApi(id: string, body: CorrectTimeEntryPayload) {
  return fetchData<TimeEntryRow>(`/time-entries/${id}/correct`, "PATCH", body);
}
