import type { FastifyInstance } from "fastify";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { validationMiddleware } from "../../middlewares/validation.middleware";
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
 * Same job as social-backend auth.controller.ts — HTTP verbs only; logic in service.
 * Validation runs in preHandler (like social-backend validationMiddleware).
 */
export async function authRoutes(app: FastifyInstance) {
  app.post(
    "/register",
    { preHandler: [validationMiddleware(registerSchema)] },
    async (request) => {
      return authService.register(request.body as RegisterBody);
    },
  );

  app.post(
    "/login",
    { preHandler: [validationMiddleware(loginSchema)] },
    async (request) => {
      return authService.login(request.body as LoginBody);
    },
  );

  app.post(
    "/forgot-password",
    { preHandler: [validationMiddleware(forgotPasswordSchema)] },
    async (request) => {
      return authService.forgotPassword(request.body as ForgotPasswordBody);
    },
  );

  app.get("/me", { preHandler: [authMiddleware] }, async (request) => {
    if (!request.authUser) {
      throw new AppError(401, "Unauthorized", "Authentication required");
    }
    return authService.me(request.authUser);
  });
}
