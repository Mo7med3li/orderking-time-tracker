import { fetchData } from "@/axios/api-client";

export type ShiftStatus = "planned" | "cancelled";

export type ShiftAdminItem = {
  id: string;
  user_id: string;
  planned_start: string;
  planned_end: string;
  location: string;
  status: ShiftStatus;
  created_at: string;
  updated_at: string;
  employeeName: string;
};

export type ShiftsQuery = {
  userId?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
};

export type ShiftsListResponse = {
  items: ShiftAdminItem[];
  page: number;
  limit: number;
  total: number;
};

export type CreateShiftPayload = {
  userId: string;
  plannedStart: string;
  plannedEnd: string;
  location?: string;
};

export type UpdateShiftPayload = {
  plannedStart?: string;
  plannedEnd?: string;
  location?: string;
  status?: ShiftStatus;
};

function toQueryString(query: ShiftsQuery) {
  const params = new URLSearchParams();
  if (query.userId) params.set("userId", query.userId);
  if (query.from) params.set("from", query.from);
  if (query.to) params.set("to", query.to);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  const encoded = params.toString();
  return encoded ? `?${encoded}` : "";
}

/** Admin paged list. `GET /shifts/my` stays on mobile. */
export function listShiftsApi(query: ShiftsQuery = {}) {
  return fetchData<ShiftsListResponse>(`/shifts${toQueryString(query)}`, "GET");
}

export function createShiftApi(body: CreateShiftPayload) {
  return fetchData<Omit<ShiftAdminItem, "employeeName">>("/shifts", "POST", body);
}

export function updateShiftApi(id: string, body: UpdateShiftPayload) {
  return fetchData<Omit<ShiftAdminItem, "employeeName">>(
    `/shifts/${id}`,
    "PATCH",
    body,
  );
}
