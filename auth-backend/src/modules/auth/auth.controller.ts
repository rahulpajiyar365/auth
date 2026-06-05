import { FastifyReply, FastifyRequest } from "fastify";
import { authService } from "./auth.service.js";
import {
  loginSchema,
  logoutSchema,
  refreshTokenSchema,
  registerUserSchema,
  resendVerificationLinkSchema,
  verifyEmailSchema,
} from "./auth.schema.js";
import z from "zod";

export const authController = {
  registerUser: async (
    request: FastifyRequest<{ Body: z.infer<typeof registerUserSchema> }>,
    reply: FastifyReply,
  ) => {
    const result = await authService.registerUserService(
      request.body,
      request.server,
    );
    return reply.status(201).send({
      success: true,
      ...result,
    });
  },

  resendVerificationLink: async (
    request: FastifyRequest<{ Body: z.infer<typeof resendVerificationLinkSchema> }>,
    reply: FastifyReply,
  ) => {
    const result = await authService.resendOtpService(
      request.body,
      request.server,
    );
    return reply.status(200).send({
      success: true,
      ...result,
    });
  },

  verifyEmail: async (
    request: FastifyRequest<{ Querystring: z.infer<typeof verifyEmailSchema> }>,
    reply: FastifyReply,
  ) => {
    const { token } = request.query;
    const result = await authService.verifyEmailService(token, request.server);
    return reply.status(200).send({
      success: true,
      message: "Account verified successfully.",
      user: result.updatedUser,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      accessTokenExpiresIn: result.accessTokenExpiresIn,
      refreshTokenExpiresIn: result.refreshTokenExpiresIn,
    });
  },

  login: async (
    request: FastifyRequest<{ Body: z.infer<typeof loginSchema> }>,
    reply: FastifyReply,
  ) => {
    const result = await authService.loginService(request.body, request.server);
    return reply.status(200).send({
      success: true,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: result.user,
      accessTokenExpiresIn: result.accessTokenExpiresIn,
      refreshTokenExpiresIn: result.refreshTokenExpiresIn,
    });
  },

  refreshToken: async (
    request: FastifyRequest<{ Body: z.infer<typeof refreshTokenSchema> }>,
    reply: FastifyReply,
  ) => {
    const result = await authService.refreshTokenService(
      request.body.refreshToken,
      request.server,
    );
    return reply.status(200).send({
      success: true,
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      accessTokenExpiresIn: result.accessTokenExpiresIn,
      refreshTokenExpiresIn: result.refreshTokenExpiresIn,
    });
  },

  logout: async (
    request: FastifyRequest<{ Body: z.infer<typeof logoutSchema> }>,
    reply: FastifyReply,
  ) => {
    await authService.logoutService(request.body.refreshToken, request.server);
    return reply.status(200).send({
      success: true,
      message: "Logged out successfully.",
    });
  },
};
