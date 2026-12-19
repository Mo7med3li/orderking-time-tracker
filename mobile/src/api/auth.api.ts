import { apiRequest } from "./client";

export type PublicUser = {
  id: string;
  email: string;
  name: string;
  role: "employee" | "admin";
  weeklyTargetHours: number;
};

export type LoginResult = {
  accessToken: string;
  user: PublicUser;
};

export function loginApi(email: string, password: string) {
  return apiRequest<LoginResult>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export function meApi(token: string) {
  return apiRequest<PublicUser>("/auth/me", { token });
}
