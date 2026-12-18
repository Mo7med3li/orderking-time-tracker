import type { FastifyReply, FastifyRequest } from "fastify";
import type { ZodType } from "zod";
import { AppError } from "../utils/response/error.response";

/**
 * Same idea as social-backend validation.middleware:
 * pass `{ body?, params?, query? }` Zod schemas; fail closed with 400.
 */
export type RequestValidationSchema = {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
};

type RequestPart = keyof RequestValidationSchema;

/**
 * Fastify preHandler factory — validates selected request parts with Zod.
 */
export function validationMiddleware(schema: RequestValidationSchema) {
  return async (request: FastifyRequest, _reply: FastifyReply) => {
    const validationErrors: string[] = [];

    for (const key of Object.keys(schema) as RequestPart[]) {
      const zodSchema = schema[key];
      if (!zodSchema) {
        continue;
      }

      const value = readRequestPart(request, key);
      const result = zodSchema.safeParse(value);

      if (!result.success) {
        for (const issue of result.error.issues) {
          const path = issue.path.length > 0 ? issue.path.join(".") : key;
          validationErrors.push(`${issue.message} at ${path}`);
        }
        continue;
      }

      writeRequestPart(request, key, result.data);
    }

    if (validationErrors.length > 0) {
      throw new AppError(
        400,
        "Bad Request",
        validationErrors.join("; ") || "Validation error",
      );
    }
  };
}

function readRequestPart(request: FastifyRequest, key: RequestPart): unknown {
  if (key === "body") {
    return request.body;
  }
  if (key === "params") {
    return request.params;
  }
  return request.query;
}

function writeRequestPart(
  request: FastifyRequest,
  key: RequestPart,
  data: unknown,
): void {
  if (key === "body") {
    request.body = data;
    return;
  }
  if (key === "params") {
    (request as FastifyRequest & { params: unknown }).params = data;
    return;
  }
  (request as FastifyRequest & { query: unknown }).query = data;
}
