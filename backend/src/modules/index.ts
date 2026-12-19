import type { FastifyInstance } from "fastify";
import { authRoutes } from "./auth/auth.routes";
import { shiftsRoutes } from "./shifts/shifts.routes";
import { timeEntriesRoutes } from "./time-entries/time-entries.routes";
import { breaksRoutes } from "./time-entries/breaks.routes";
import { reportsRoutes } from "./reports/reports.routes";

/** Registers feature route plugins under their URL prefixes. */
export async function registerModules(app: FastifyInstance) {
  await app.register(authRoutes, { prefix: "/auth" });
  await app.register(shiftsRoutes, { prefix: "/shifts" });
  await app.register(timeEntriesRoutes, { prefix: "/time-entries" });
  await app.register(breaksRoutes, { prefix: "/breaks" });
  await app.register(reportsRoutes, { prefix: "/reports" });
}
