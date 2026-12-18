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
 * Requires authMiddleware first. Fail closed if role is not admin.
 */
export async function requireAdmin(
  request: FastifyRequest,
  _reply: FastifyReply,
) {
  if (!request.authUser) {
    throw new AppError(401, "Unauthorized", "Authentication required");
  }

  if (request.authUser.role !== "admin") {
    throw new AppError(403, "Forbidden", "Admin role required");
  }
}
