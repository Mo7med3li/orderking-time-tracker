import type { FastifyInstance } from "fastify";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { validationMiddleware } from "../../middlewares/validation.middleware";
import { AppError } from "../../utils/response/error.response";
import {
  breakIdParamsSchema,
  type BreakIdParams,
} from "./schema/time-entries.validation";
import breaksService from "./services/breaks.service";

export async function breaksRoutes(app: FastifyInstance) {
  // Static path before /:id/end so "rules" is not parsed as an id.
  app.get(
    "/rules",
    { preHandler: [authMiddleware] },
    async () => breaksService.getActiveRule(),
  );

  app.patch(
    "/:id/end",
    {
      preHandler: [authMiddleware, validationMiddleware(breakIdParamsSchema)],
    },
    async (request) => {
      if (!request.authUser) {
        throw new AppError(401, "Unauthorized", "Authentication required");
      }
      const { id } = request.params as BreakIdParams;
      return breaksService.endBreak(request.authUser, id);
    },
  );
}
