/*
  Warnings:

  - You are about to drop the column `applicationId` on the `AIAnalysis` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `AIAnalysis` table. All the data in the column will be lost.
  - Added the required column `resumeId` to the `AIAnalysis` table without a default value. This is not possible if the table is not empty.
  - Made the column `model` on table `AIAnalysis` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "AIAnalysis" DROP CONSTRAINT "AIAnalysis_applicationId_fkey";

-- DropIndex
DROP INDEX "AIAnalysis_applicationId_type_idx";

-- AlterTable
ALTER TABLE "AIAnalysis" DROP COLUMN "applicationId",
DROP COLUMN "type",
ADD COLUMN     "resumeId" TEXT NOT NULL,
ALTER COLUMN "model" SET NOT NULL;

-- DropEnum
DROP TYPE "AnalysisType";

-- CreateIndex
CREATE INDEX "AIAnalysis_resumeId_idx" ON "AIAnalysis"("resumeId");

-- AddForeignKey
ALTER TABLE "AIAnalysis" ADD CONSTRAINT "AIAnalysis_resumeId_fkey" FOREIGN KEY ("resumeId") REFERENCES "Resume"("id") ON DELETE CASCADE ON UPDATE CASCADE;
