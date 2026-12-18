import type { FastifyInstance } from "fastify";
import { AppError } from "../../utils/response/error.response";

export async function reportsRoutes(app: FastifyInstance) {
  app.get("/summary", async () => {
    throw new AppError(501, "Not Implemented", "GET /reports/summary not wired yet");
  });
}
