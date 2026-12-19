import type { FastifyInstance } from "fastify";
import {
  authMiddleware,
  authorizationMiddleware,
} from "../../middlewares/auth.middleware";
import { validationMiddleware } from "../../middlewares/validation.middleware";
import { AppError } from "../../utils/response/error.response";
import { ROLES } from "../../common/enums/roles.enum";
import {
  adminEntriesQuerySchema,
  correctTimeEntrySchema,
  myEntriesQuerySchema,
  timeEntryIdParamsSchema,
  type AdminEntriesQuery,
  type CorrectTimeEntryBody,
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

  // Static paths before `/:id/...` so Fastify never treats "my" as an id.
  app.get(
    "/",
    {
      preHandler: [
        authMiddleware,
        authorizationMiddleware([ROLES.ADMIN]),
        validationMiddleware(adminEntriesQuerySchema),
      ],
    },
    async (request) => {
      return timeEntriesService.listAll(request.query as AdminEntriesQuery);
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

  app.patch(
    "/:id/approve",
    {
      preHandler: [
        authMiddleware,
        authorizationMiddleware([ROLES.ADMIN]),
        validationMiddleware(timeEntryIdParamsSchema),
      ],
    },
    async (request) => {
      const { id } = request.params as TimeEntryIdParams;
      return timeEntriesService.approve(id);
    },
  );

  app.patch(
    "/:id/correct",
    {
      preHandler: [
        authMiddleware,
        authorizationMiddleware([ROLES.ADMIN]),
        validationMiddleware(correctTimeEntrySchema),
      ],
    },
    async (request) => {
      if (!request.authUser) {
        throw new AppError(401, "Unauthorized", "Authentication required");
      }
      const { id } = request.params as TimeEntryIdParams;
      return timeEntriesService.correct(
        request.authUser,
        id,
        request.body as CorrectTimeEntryBody,
      );
    },
  );
}
