// plugins/error-handler.ts
import { FastifyInstance } from "fastify";
import { AppError } from "../utils/app-error.js"

export async function errorHandlerPlugin(app: FastifyInstance) {
  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        success: false,
        code: error.code,
        message: error.message,
        details: error.details,
      });
    }

    return reply.status(500).send({
      success: false,
      code: "INTERNAL_SERVER_ERROR",
      message: "Internal Server Error",
    });
  });
}