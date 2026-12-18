import Fastify from "fastify";
import cors from "@fastify/cors";
import { config } from "dotenv";
import { resolve } from "node:path";

import { errorHandler } from "./middlewares/error-handler";
import { registerModules } from "./modules";

config({ path: resolve(process.cwd(), ".env") });

export async function bootstrap() {
  const app = Fastify({ logger: true });
  const port = Number(process.env.PORT) || 3000;

  await app.register(cors, { origin: true });
  app.setErrorHandler(errorHandler);

  app.get("/", async () => ({
    message: `Welcome to ${process.env.APPLICATION_NAME ?? "OrderKing Time Tracker API"}`,
  }));

  await registerModules(app);

  await app.listen({ port, host: "0.0.0.0" });
}
