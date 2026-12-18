import type { FastifyInstance } from "fastify";
import authService from "./services/auth.service";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
} from "./schema/auth.validation";

/** HTTP only — validation middleware and real services land in later commits. */
export async function authRoutes(app: FastifyInstance) {
  app.post("/register", async (request) => {
    const body = registerSchema.body.parse(request.body);
    return authService.register(body);
  });

  app.post("/login", async (request) => {
    const body = loginSchema.body.parse(request.body);
    return authService.login(body);
  });

  app.post("/forgot-password", async (request) => {
    const body = forgotPasswordSchema.body.parse(request.body);
    return authService.forgotPassword(body);
  });

  app.get("/me", async () => authService.me());
}
