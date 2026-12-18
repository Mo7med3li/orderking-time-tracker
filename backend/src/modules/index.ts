import type { FastifyInstance } from "fastify";
import { authRoutes } from "./auth/auth.routes";
import { shiftsRoutes } from "./shifts/shifts.routes";
import { timeEntriesRoutes } from "./time-entries/time-entries.routes";
import { reportsRoutes } from "./reports/reports.routes";

/** Barrel + mount — like social-backend modules/index + app.controller mounts. */
export async function registerModules(app: FastifyInstance) {
  await app.register(authRoutes, { prefix: "/auth" });
  await app.register(shiftsRoutes, { prefix: "/shifts" });
  await app.register(timeEntriesRoutes, { prefix: "/time-entries" });
  await app.register(reportsRoutes, { prefix: "/reports" });
}
