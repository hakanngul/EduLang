CREATE TABLE "GameRepairProgress" (
 "userId" TEXT NOT NULL,
 "challengeId" TEXT NOT NULL,
 "attempts" INTEGER NOT NULL DEFAULT 0,
 "hintsUsed" INTEGER NOT NULL DEFAULT 0,
 "passed" BOOLEAN NOT NULL DEFAULT false,
 "stars" INTEGER NOT NULL DEFAULT 0,
 "completedAt" TIMESTAMP(3),
 CONSTRAINT "GameRepairProgress_pkey" PRIMARY KEY ("userId","challengeId")
);
CREATE INDEX "GameRepairProgress_userId_passed_idx" ON "GameRepairProgress"("userId","passed");
ALTER TABLE "GameRepairProgress" ADD CONSTRAINT "GameRepairProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GameRepairProgress" ADD CONSTRAINT "GameRepairProgress_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "GameChallenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;
