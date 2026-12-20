import type { FastifyInstance } from "fastify";
import {
  authMiddleware,
  authorizationMiddleware,
} from "../../middlewares/auth.middleware";
import { validationMiddleware } from "../../middlewares/validation.middleware";
import { ROLES } from "../../common/enums/roles.enum";
import {
  reportsQuerySchema,
  type ReportsQuery,
} from "./schema/reports.validation";
import reportsService from "./services/reports.service";

export async function reportsRoutes(app: FastifyInstance) {
  const adminGuard = [
    authMiddleware,
    authorizationMiddleware([ROLES.ADMIN]),
    validationMiddleware(reportsQuerySchema),
  ];

  app.get(
    "/summary",
    { preHandler: adminGuard },
    async (request) => {
      return reportsService.summary(request.query as ReportsQuery);
    },
  );

  app.get(
    "/overview",
    { preHandler: adminGuard },
    async (request) => {
      return reportsService.overview(request.query as ReportsQuery);
    },
  );

  app.get(
    "/export",
    { preHandler: adminGuard },
    async (request, reply) => {
      const csv = await reportsService.exportCsv(request.query as ReportsQuery);
      return reply
        .header("Content-Type", "text/csv; charset=utf-8")
        .header(
          "Content-Disposition",
          'attachment; filename="time-entries.csv"',
        )
        .send(csv);
    },
  );
}
