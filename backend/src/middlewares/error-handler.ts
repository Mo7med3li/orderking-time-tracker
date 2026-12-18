import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { AppError } from "../utils/response/error.response";

/**
 * OrderKing PDF requires: { statusCode, error, message }
 */
export function errorHandler(
  err: FastifyError | Error,
  _request: FastifyRequest,
  reply: FastifyReply,
) {
  if (err instanceof ZodError) {
    return reply.status(400).send({
      statusCode: 400,
      error: "Bad Request",
      message: err.issues.map((issue) => issue.message).join("; ") || "Validation failed",
    });
  }

  if (err instanceof AppError) {
    return reply.status(err.statusCode).send({
      statusCode: err.statusCode,
      error: err.error,
      message: err.message,
    });
  }

  const statusCode =
    "statusCode" in err && typeof err.statusCode === "number"
      ? err.statusCode
      : 500;

  return reply.status(statusCode).send({
    statusCode,
    error: statusCode === 500 ? "Internal Server Error" : "Error",
    message: err.message || "Something went wrong",
  });
}
