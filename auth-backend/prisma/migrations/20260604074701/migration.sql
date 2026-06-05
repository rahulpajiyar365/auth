/*
  Warnings:

  - You are about to drop the column `expiresAt` on the `VerificationToken` table. All the data in the column will be lost.
  - You are about to drop the column `otp` on the `VerificationToken` table. All the data in the column will be lost.
  - Added the required column `token` to the `VerificationToken` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "VerificationToken" DROP COLUMN "expiresAt",
DROP COLUMN "otp",
ADD COLUMN     "token" TEXT NOT NULL;
