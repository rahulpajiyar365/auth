import z from "zod";
import {
  loginSchema,
  registerUserSchema,
  resendVerificationLinkSchema,
} from "./auth.schema.js";
import {
  AppError,
  conflict,
  notFound,
  unauthorized,
} from "../../utils/app-error.js";
import { hashPassword, comparePassword } from "../../utils/password.js";
import { otpExpiresAt } from "../../utils/otp.js";

import { FastifyInstance } from "fastify";
import {
  createAccessToken,
  createRefreshTokenJwt,
  createVerificationToken,
  generateRefreshToken,
  hashRefreshToken,
  refreshTokenExpiresAt,
  verifyRefreshTokenJwt,
  verifyVerificationToken,
} from "../../utils/token.js";
import { randomUUID } from "node:crypto";
import { env } from "../../config/env.js";
import { authRepository } from "./auth.repository.js";
import { sendVerificationEmail } from "../../services/email.service.js";

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function createTokenAndMail(
  id: string,
  email: string,
  app: FastifyInstance,
) {
  const newGeneratedOtp = createVerificationToken(id);

  await app.prisma.verificationToken.create({
    data: {
      userId: id,
      token: newGeneratedOtp,
    },
  });

  await sendVerificationEmail(email, newGeneratedOtp);
}

async function handleTokenAndMail(
  id: string,
  email: string,
  app: FastifyInstance,
) {
  try {
    await createTokenAndMail(id, email, app);
  } catch (error) {
    if (error instanceof AppError && error.code === "EMAIL_SEND_FAILED") {
      throw error;
    }
    throw new AppError(
      500,
      "SERVER_ERROR",
      "Something went wrong. Please try again.",
    );
  }
}

async function issueTokenPair(
  user: { id: string; email: string; role: string },
  app: FastifyInstance,
  family?: string,
) {
  const accessTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
  };
  const tokenFamily = family ?? randomUUID();
  const accessToken = createAccessToken(accessTokenPayload);

  const rawRefreshToken = generateRefreshToken();

  await app.prisma.refreshToken.create({
    data: {
      tokenHash: hashRefreshToken(rawRefreshToken),
      family: tokenFamily,
      userId: user.id,
      expiresAt: refreshTokenExpiresAt(),
    },
  });

  const refreshToken = createRefreshTokenJwt(user.id, rawRefreshToken);

  return {
    accessToken,
    refreshToken,
    accessTokenExpiresIn: env.JWT_ACCESS_EXPIRES_IN_SECONDS,
    refreshTokenExpiresIn: env.JWT_REFRESH_EXPIRES_IN_SECONDS,
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const authService = {
  registerUserService: async (
    input: z.infer<typeof registerUserSchema>,
    app: FastifyInstance,
  ) => {
    const email = input.email.toLowerCase();
    const existingUser = await authRepository.findUserByEmail(email, app);

    if (existingUser?.isEmailVerified)
      throw conflict("Email is already registered.");

    if (existingUser && !existingUser.isEmailVerified)
      throw new AppError(
        409,
        "EMAIL_NOT_VERIFIED",
        "Email already registered but not verified. Please verify or resend OTP.",
      );

    // New user
    const hashedPassword = await hashPassword(input.password);

    const newUser = await app.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    try {
      await handleTokenAndMail(newUser.id, email, app);
    } catch (error) {
      if (error instanceof AppError && error.code === "EMAIL_SEND_FAILED") {
        return {
          userId: newUser.id,
          emailSent: false,
          message:
            "Account created but verification email failed to send. Please request a new OTP.",
        };
      }
      throw error; // unexpected error
    }

    return { userId: newUser.id, emailSent: true };
  },

  //resend otp for unverified user
  resendOtpService: async (
    input: z.infer<typeof resendVerificationLinkSchema>,
    app: FastifyInstance,
  ) => {
    const email = input.email.toLowerCase();
    const existingUser = await authRepository.findUserByEmail(email, app);

    if (!existingUser) throw notFound("User");
    if (existingUser.isEmailVerified)
      throw conflict("Email is already verified.");

    await app.prisma.verificationToken.deleteMany({
      where: { userId: existingUser.id },
    });

    await handleTokenAndMail(existingUser?.id, email, app);

    return { userId: existingUser.id };
  },

  //verify email and issue tokens
  verifyEmailService: async (
    verificationToken: string,
    app: FastifyInstance,
  ) => {
    const payload = verifyVerificationToken(verificationToken);

    if (!payload) {
      throw unauthorized("Invalid link");
    }

    const existingVerificationToken =
      await app.prisma.verificationToken.findUnique({
        where: { token: verificationToken, userId: payload.sub },
      });

    if (!existingVerificationToken) {
      throw notFound("Link has been already used");
    }

    const updatedUser = await app.prisma.user.update({
      where: { id: payload.sub },
      data: { isEmailVerified: true },
      select: { id: true, email: true, role: true, isEmailVerified: true },
    });

    await app.prisma.verificationToken.delete({
      where: { token: verificationToken, userId: payload.sub },
    });

    const tokens = await issueTokenPair(updatedUser, app);

    return { updatedUser, ...tokens };
  },

  loginService: async (
    input: z.infer<typeof loginSchema>,
    app: FastifyInstance,
  ) => {
    const email = input.email.toLowerCase();
    const user = await authRepository.findUserByEmail(email, app);

    if (!user) {
      throw unauthorized("Invalid credentials");
    }

    if (!user.isEmailVerified) {
      throw unauthorized("Please verify your email first");
    }

    const isPasswordValid = await comparePassword(
      input.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw unauthorized("Invalid credentials");
    }

    const tokens = await issueTokenPair(
      { id: user.id, email: user.email, role: user.role },
      app,
    );

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  },

  refreshTokenService: async (refreshToken: string, app: FastifyInstance) => {
    const payload = verifyRefreshTokenJwt(refreshToken);

    if (!payload?.jti || !payload.sub) {
      throw unauthorized("Invalid token.");
    }
    const rawToken = payload.jti;
    const hash = hashRefreshToken(rawToken);

    const storedRefreshToken = await authRepository.findRefreshTokenByHash(
      hash,
      app,
    );
    if (!storedRefreshToken) {
      throw unauthorized("No such token found");
    }

    if (storedRefreshToken.isRevoked) {
      // Reuse detected — revoke entire family
      await app.prisma.refreshToken.updateMany({
        where: { family: storedRefreshToken.family, isRevoked: false },
        data: { isRevoked: true },
      });
      throw unauthorized("Session compromised. Please log in again.");
    }

    if (storedRefreshToken.expiresAt < new Date()) {
      await authRepository.revokeRefreshToken(hash, app);
      throw unauthorized("Token has expired");
    }

    // Rotate: revoke old, issue new pair in same family
    await app.prisma.refreshToken.update({
      where: { tokenHash: hash },
      data: { isRevoked: true },
    });

    const tokens = await issueTokenPair(
      storedRefreshToken.user,
      app,
      storedRefreshToken.family,
    );

    return { ...tokens, user: storedRefreshToken.user };
  },

  //logout from single device
  logoutService: async (refreshToken: string, app: FastifyInstance) => {
    const payload = verifyRefreshTokenJwt(refreshToken);

    if (!payload?.jti) {
      return;
    }

    const hash = hashRefreshToken(payload.jti);
    const storedToken = await authRepository.findRefreshTokenByHash(hash, app);

    if (storedToken && !storedToken.isRevoked) {
      await authRepository.revokeRefreshToken(hash, app);
    }
  },

  logoutAllService: async () => {},
};
