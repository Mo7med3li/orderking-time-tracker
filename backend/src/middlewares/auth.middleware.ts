import type { FastifyReply, FastifyRequest } from "fastify";
import { getSupabaseAnon, getSupabaseService } from "../lib/supabase";
import { AppError } from "../utils/response/error.response";
import {
  isRole,
  loadProfileOrThrow,
} from "../modules/auth/services/profile.helper";
import type { Role } from "../common/enums/roles.enum";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

declare module "fastify" {
  interface FastifyRequest {
    authUser?: AuthUser;
  }
}

/**
 * Fail closed: missing/invalid Bearer JWT → 401.
 * Verifies the token with Supabase Auth, then loads profiles.role.
 */
export async function authMiddleware(
  request: FastifyRequest,
  _reply: FastifyReply,
) {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "Unauthorized", "Missing or invalid Authorization header");
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    throw new AppError(401, "Unauthorized", "Missing or invalid Authorization header");
  }

  const anon = getSupabaseAnon();
  const { data, error } = await anon.auth.getUser(token);

  if (error || !data.user) {
    throw new AppError(401, "Unauthorized", "Invalid or expired token");
  }

  const service = getSupabaseService();
  const profile = await loadProfileOrThrow(service, data.user.id);

  if (!isRole(profile.role)) {
    throw new AppError(403, "Forbidden", "Profile has an unknown role");
  }

  request.authUser = {
    id: profile.id,
    email: data.user.email ?? "",
    name: profile.name,
    role: profile.role,
  };
}

/**
 * Role allow-list. Run after authMiddleware.
 * Fail closed: missing user → 401; role not allowed → 403.
 */
export const authorizationMiddleware = (allowedRoles: Role[]) => {
  return async (request: FastifyRequest, _reply: FastifyReply) => {
    const user = request.authUser;
    if (!user) {
      throw new AppError(401, "Unauthorized", "Authentication required");
    }
    if (!allowedRoles.includes(user.role)) {
      throw new AppError(
        403,
        "Forbidden",
        "You are not authorized for this action",
      );
    }
  };
};
