import { FastifyInstance, FastifyPluginOptions } from "fastify";
import {
  loginSchema,
  logoutSchema,
  refreshTokenSchema,
  registerUserSchema,
  resendVerificationLinkSchema,
  verifyEmailSchema,
 
} from "./auth.schema.js";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { authController } from "./auth.controller.js";

const authRoutes = async (
  fastify: FastifyInstance,
  options: FastifyPluginOptions,
) => {
  const app = fastify.withTypeProvider<ZodTypeProvider>();

  app.post(
    "/register",
    { schema: { body: registerUserSchema } },
    authController.registerUser,
  );

  app.post(
    "/resend-verification-link",
    { schema: { body: resendVerificationLinkSchema } },
    authController.resendVerificationLink,
  );

  app.get(
    "/verify-email",
    { schema: { querystring: verifyEmailSchema } },
    authController.verifyEmail,
  );

  app.post("/login", { schema: { body: loginSchema } }, authController.login);

  app.post(
    "/refresh",
    { schema: { body: refreshTokenSchema } },
    authController.refreshToken,
  );

  app.post(
    "/logout",
    { schema: { body: logoutSchema } },
    authController.logout,
  );
};

export default authRoutes;
