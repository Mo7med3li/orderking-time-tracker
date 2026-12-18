import type { FastifyReply, FastifyRequest } from "fastify";
import { AppError } from "../utils/response/error.response";

export type AuthUser = {
  id: string;
  email: string;
  role: "employee" | "admin";
};

declare module "fastify" {
  interface FastifyRequest {
    authUser?: AuthUser;
  }
}

/** Placeholder — JWT verification lands in the auth-middleware commit. */
export async function authMiddleware(
  request: FastifyRequest,
  _reply: FastifyReply,
) {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "Unauthorized", "Missing or invalid Authorization header");
  }

  throw new AppError(501, "Not Implemented", "Auth middleware not connected yet");
}
