import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "../../../utils/response/error.response";
import { ROLES, type Role } from "../../../common/enums/roles.enum";

export type ProfileRow = {
  id: string;
  name: string;
  role: Role;
  weekly_target_hours: number;
};

export type PublicUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  weeklyTargetHours: number;
};

/**
 * Loads a profiles row or fails closed with 404.
 */
export async function loadProfileOrThrow(
  supabase: SupabaseClient,
  userId: string,
): Promise<ProfileRow> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, role, weekly_target_hours")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new AppError(500, "Internal Server Error", error.message);
  }

  if (!data) {
    throw new AppError(404, "Not Found", "Profile not found for this user");
  }

  return data as ProfileRow;
}

/**
 * Maps a DB profile + email into the API user shape.
 */
export function toPublicUser(profile: ProfileRow, email: string): PublicUser {
  return {
    id: profile.id,
    email,
    name: profile.name,
    role: profile.role,
    weeklyTargetHours: Number(profile.weekly_target_hours),
  };
}

export function isRole(value: string): value is Role {
  return value === ROLES.EMPLOYEE || value === ROLES.ADMIN;
}

/**
 * Batch-loads profile names for an admin list page.
 * Missing profiles stay visible as "Unknown" so one bad row does not hide the list.
 */
export async function attachEmployeeNames<T extends { user_id: string }>(
  supabase: SupabaseClient,
  rows: T[],
): Promise<Array<T & { employeeName: string }>> {
  if (rows.length === 0) {
    return [];
  }

  const userIds = [...new Set(rows.map((row) => row.user_id))];
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name")
    .in("id", userIds);

  if (error) {
    throw new AppError(500, "Internal Server Error", error.message);
  }

  const nameByUser = new Map(
    ((data ?? []) as { id: string; name: string }[]).map((profile) => [
      profile.id,
      profile.name,
    ]),
  );

  return rows.map((row) => ({
    ...row,
    employeeName: nameByUser.get(row.user_id) || "Unknown",
  }));
}
