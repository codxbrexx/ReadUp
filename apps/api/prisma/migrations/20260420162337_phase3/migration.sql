/*
  Warnings:

  - You are about to drop the column `difficultyTag` on the `Passage` table. All the data in the column will be lost.
  - You are about to drop the column `estimatedReadingTime` on the `Passage` table. All the data in the column will be lost.
  - You are about to drop the column `readingTime` on the `PracticeSession` table. All the data in the column will be lost.
  - You are about to drop the column `speedSetting` on the `PracticeSession` table. All the data in the column will be lost.
  - You are about to drop the column `totalWords` on the `PracticeSession` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Passage" DROP COLUMN "difficultyTag",
DROP COLUMN "estimatedReadingTime",
ADD COLUMN     "difficultyScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "wordCount" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "PracticeSession" DROP COLUMN "readingTime",
DROP COLUMN "speedSetting",
DROP COLUMN "totalWords",
ADD COLUMN     "wordsPerMinute" INTEGER,
ALTER COLUMN "startTime" SET DEFAULT CURRENT_TIMESTAMP;
