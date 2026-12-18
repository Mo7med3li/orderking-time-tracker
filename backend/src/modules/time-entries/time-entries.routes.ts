import type { FastifyInstance } from "fastify";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { validationMiddleware } from "../../middlewares/validation.middleware";
import { AppError } from "../../utils/response/error.response";
import {
  myEntriesQuerySchema,
  timeEntryIdParamsSchema,
  type MyEntriesQuery,
  type TimeEntryIdParams,
} from "./schema/time-entries.validation";
import timeEntriesService from "./services/time-entries.service";
import breaksService from "./services/breaks.service";

export async function timeEntriesRoutes(app: FastifyInstance) {
  app.post(
    "/clock-in",
    { preHandler: [authMiddleware] },
    async (request) => {
      if (!request.authUser) {
        throw new AppError(401, "Unauthorized", "Authentication required");
      }
      return timeEntriesService.clockIn(request.authUser);
    },
  );

  app.post(
    "/clock-out",
    { preHandler: [authMiddleware] },
    async (request) => {
      if (!request.authUser) {
        throw new AppError(401, "Unauthorized", "Authentication required");
      }
      return timeEntriesService.clockOut(request.authUser);
    },
  );

  app.get(
    "/my",
    {
      preHandler: [
        authMiddleware,
        validationMiddleware(myEntriesQuerySchema),
      ],
    },
    async (request) => {
      if (!request.authUser) {
        throw new AppError(401, "Unauthorized", "Authentication required");
      }
      return timeEntriesService.listMine(
        request.authUser,
        request.query as MyEntriesQuery,
      );
    },
  );

  app.post(
    "/:id/breaks",
    {
      preHandler: [
        authMiddleware,
        validationMiddleware(timeEntryIdParamsSchema),
      ],
    },
    async (request) => {
      if (!request.authUser) {
        throw new AppError(401, "Unauthorized", "Authentication required");
      }
      const { id } = request.params as TimeEntryIdParams;
      return breaksService.startBreak(request.authUser, id);
    },
  );
}
