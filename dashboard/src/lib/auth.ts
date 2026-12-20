import { meApi, type PublicUser } from "@/apis/auth.api";
import { getAuthToken, setAuthToken } from "@/axios/api-client";

export { getAuthToken, setAuthToken };

/** True only for the admin role. Employees must not use the dashboard. */
export function isAdmin(user: PublicUser | null | undefined): user is PublicUser {
  return user?.role === "admin";
}

/**
 * Returns the signed-in admin, or null.
 * Missing token, failed /auth/me, or a non-admin role all clear the token.
 */
export async function loadSession(): Promise<PublicUser | null> {
  const token = getAuthToken();
  if (!token) return null;

  try {
    const user = await meApi();
    if (!isAdmin(user)) {
      setAuthToken(null);
      return null;
    }
    return user;
  } catch {
    setAuthToken(null);
    return null;
  }
}
