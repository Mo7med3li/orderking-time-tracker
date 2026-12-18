import type { FastifyInstance } from "fastify";
import { AppError } from "../../utils/response/error.response";

export async function shiftsRoutes(app: FastifyInstance) {
  app.get("/my", async () => {
    throw new AppError(501, "Not Implemented", "GET /shifts/my not wired yet");
  });
}
