import type { FastifyInstance } from "fastify";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { AppError } from "../../utils/response/error.response";
import authService from "./services/auth.service";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
} from "./schema/auth.validation";
import type {
  ForgotPasswordBody,
  LoginBody,
  RegisterBody,
} from "./schema/auth.validation";

/**
 * Auth routes with inline Zod parse.
 * Shared validationMiddleware lands in the next commit.
 */
export async function authRoutes(app: FastifyInstance) {
  app.post("/register", async (request) => {
    const body = registerSchema.body.parse(request.body) as RegisterBody;
    return authService.register(body);
  });

  app.post("/login", async (request) => {
    const body = loginSchema.body.parse(request.body) as LoginBody;
    return authService.login(body);
  });

  app.post("/forgot-password", async (request) => {
    const body = forgotPasswordSchema.body.parse(request.body) as ForgotPasswordBody;
    return authService.forgotPassword(body);
  });

  app.get("/me", { preHandler: [authMiddleware] }, async (request) => {
    if (!request.authUser) {
      throw new AppError(401, "Unauthorized", "Authentication required");
    }
    return authService.me(request.authUser);
  });
}
