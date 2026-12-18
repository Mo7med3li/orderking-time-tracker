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
