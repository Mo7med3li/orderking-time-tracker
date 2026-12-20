import type { FastifyInstance } from "fastify";
import {
  authMiddleware,
  authorizationMiddleware,
} from "../../middlewares/auth.middleware";
import { validationMiddleware } from "../../middlewares/validation.middleware";
import { AppError } from "../../utils/response/error.response";
import { ROLES } from "../../common/enums/roles.enum";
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

/** HTTP verbs only — business rules live in auth.service. */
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
      try {
        const result = await authService.forgotPassword(
          request.body as ForgotPasswordBody,
        );
        request.log.info("forgot-password accepted by Supabase");
        return result;
      } catch (err) {
        request.log.error({ err }, "forgot-password email send failed");
        throw err;
      }
    },
  );

  app.get("/me", { preHandler: [authMiddleware] }, async (request) => {
    if (!request.authUser) {
      throw new AppError(401, "Unauthorized", "Authentication required");
    }
    return authService.me(request.authUser);
  });

  app.get(
    "/employees",
    {
      preHandler: [
        authMiddleware,
        authorizationMiddleware([ROLES.ADMIN]),
      ],
    },
    async () => {
      return authService.listEmployees();
    },
  );
}
