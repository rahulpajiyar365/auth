import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z
    .string()
    .min(32)
    .default("development-jwt-secret-change-before-production"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(32)
    .default("development-refresh-secret-change-before-production"),
  JWT_ACCESS_EXPIRES_IN_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(15 * 60), // 15 minutes
  JWT_REFRESH_EXPIRES_IN_SECONDS: z.coerce
    .number()
    .int()
    .positive()
    .default(60 * 60 * 24 * 7), // 7 days
  FRONTEND_ORIGIN: z.string().default("*"),
  EMAIL_USER: z.string(),
  EMAIL_PASS: z.string().min(16).max(16),
  JWT_VERIFICATION_SECRET: z
    .string()
    .min(32)
    .default("development-jwt-verification-secret-change-before-production"),
  JWT_VERIFICATION_EXPIRES_IN: z.coerce
    .number()
    .int()
    .positive()
    .default(5 * 60), //5 minutes
  CLIENT_URL:z.string(),
  // Only honor X-Forwarded-For / X-Real-IP for rate-limit keying when the
  // server actually sits behind a trusted reverse proxy. Otherwise clients
  // can spoof these headers and bypass per-IP limits.
  TRUST_PROXY: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
});

export const env = envSchema.parse(process.env);

export const isProduction = env.NODE_ENV === "production";
