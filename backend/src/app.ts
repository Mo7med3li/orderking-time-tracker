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

  // Default @fastify/cors methods are only GET,HEAD,POST — PATCH (end-break)
  // would pass OPTIONS then get blocked in the browser as a "network" failure.
  await app.register(cors, {
    origin: true,
    methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"],
  });
  app.setErrorHandler(errorHandler);

  // Body-less POST/PATCH (clock-in/out) should not 415 when clients omit Content-Type
  app.addHook("onRequest", async (request) => {
    const method = request.method;
    if (
      (method === "POST" || method === "PATCH") &&
      !request.headers["content-type"]
    ) {
      request.headers["content-type"] = "application/json";
    }
  });

  app.addContentTypeParser(
    "application/json",
    { parseAs: "string" },
    (_request, body, done) => {
      if (!body || body.length === 0) {
        done(null, {});
        return;
      }
      try {
        done(null, JSON.parse(body.toString()));
      } catch (error) {
        done(error as Error, undefined);
      }
    },
  );

  app.get("/", async () => ({
    message: `Welcome to ${process.env.APPLICATION_NAME ?? "OrderKing Time Tracker API"}`,
  }));

  await registerModules(app);

  await app.listen({ port, host: "0.0.0.0" });
}
