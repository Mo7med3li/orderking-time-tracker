import { fetchData } from "@/axios/api-client";

export type UserRole = "admin" | "employee";

/** Public profile returned by POST /auth/login and GET /auth/me. */
export type PublicUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  weeklyTargetHours: number;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  user: PublicUser;
};

export function loginApi(payload: LoginPayload) {
  return fetchData<LoginResponse>("/auth/login", "POST", payload);
}

export function meApi() {
  return fetchData<PublicUser>("/auth/me", "GET");
}

export type EmployeeOption = {
  id: string;
  name: string;
};

export function listEmployeesApi() {
  return fetchData<EmployeeOption[]>("/auth/employees", "GET");
}
