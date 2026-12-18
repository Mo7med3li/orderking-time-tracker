import type { FastifyInstance } from "fastify";
import { AppError } from "../../utils/response/error.response";

export async function timeEntriesRoutes(app: FastifyInstance) {
  app.get("/my", async () => {
    throw new AppError(501, "Not Implemented", "GET /time-entries/my not wired yet");
  });
}
