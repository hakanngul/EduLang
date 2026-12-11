ALTER TABLE "User" ADD COLUMN "weeklyGoal" INTEGER NOT NULL DEFAULT 3;
ALTER TABLE "User" ADD COLUMN "leaderboardVisible" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "User" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'USER';
CREATE TABLE "Achievement" (
 "id" TEXT NOT NULL,
 "title" TEXT NOT NULL,
 "description" TEXT NOT NULL,
 "threshold" INTEGER NOT NULL,
 CONSTRAINT "Achievement_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "UserAchievement" (
 "userId" TEXT NOT NULL,
 "achievementId" TEXT NOT NULL,
 "earnedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "UserAchievement_pkey" PRIMARY KEY ("userId","achievementId")
);
CREATE INDEX "UserAchievement_achievementId_earnedAt_idx" ON "UserAchievement"("achievementId","earnedAt");
ALTER TABLE "UserAchievement" ADD CONSTRAINT "UserAchievement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserAchievement" ADD CONSTRAINT "UserAchievement_achievementId_fkey" FOREIGN KEY ("achievementId") REFERENCES "Achievement"("id") ON DELETE CASCADE ON UPDATE CASCADE;
