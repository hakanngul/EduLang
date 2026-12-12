CREATE TABLE "GameChallenge" (
 "id" TEXT NOT NULL,
 "type" TEXT NOT NULL,
 "language" TEXT NOT NULL,
 "difficulty" TEXT NOT NULL,
 "title" TEXT NOT NULL,
 "summary" TEXT NOT NULL,
 "payload" JSONB NOT NULL,
 "answer" JSONB NOT NULL,
 "explanation" TEXT NOT NULL,
 "sourceUrl" TEXT NOT NULL,
 "lessonSlug" TEXT,
 "xp" INTEGER NOT NULL,
 "position" INTEGER NOT NULL,
 "verifiedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "GameChallenge_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GameChallenge_position_key" ON "GameChallenge"("position");
CREATE INDEX "GameChallenge_type_language_idx" ON "GameChallenge"("type","language");
CREATE TABLE "GameAttempt" (
 "userId" TEXT NOT NULL,
 "challengeId" TEXT NOT NULL,
 "response" JSONB NOT NULL,
 "passed" BOOLEAN NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "GameAttempt_pkey" PRIMARY KEY ("userId","challengeId")
);
CREATE INDEX "GameAttempt_userId_passed_idx" ON "GameAttempt"("userId","passed");
ALTER TABLE "GameAttempt" ADD CONSTRAINT "GameAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GameAttempt" ADD CONSTRAINT "GameAttempt_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "GameChallenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;
