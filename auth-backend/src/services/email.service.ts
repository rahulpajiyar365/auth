import nodemailer from "nodemailer"
import { env } from "../config/env.js"
import { AppError } from "../utils/app-error.js"
import { verificationEmailTemplate } from "./verification-email.js"

const transporter = () =>
  nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: env.EMAIL_USER,
      pass: env.EMAIL_PASS,
    },
  })

export const sendVerificationEmail = async (email: string, otp: string): Promise<void> => {
  try {
    // const verificationLink = `${env.CLIENT_URL}/verify-email?token=${otp}`;
    const verificationlLink = `${env.CLIENT_URL}/api/auth/verify-email?token=${otp}`;
    await transporter().sendMail({
      from: env.EMAIL_USER,
      to: email,
      subject: "Verify your email address",
      html: verificationEmailTemplate(verificationlLink)
    })
  } catch (err) {
    throw new AppError(500,'EMAIL_SEND_FAILED',`Failed to send verification email to ${email}: ${(err as Error).message}`)
  }
}