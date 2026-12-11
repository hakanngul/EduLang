CREATE TABLE "ReviewQuestion" (
 "id" TEXT NOT NULL,
 "referenceSlug" TEXT NOT NULL,
 "prompt" TEXT NOT NULL,
 "options" TEXT[] NOT NULL,
 "correctIndex" INTEGER NOT NULL,
 "explanation" TEXT NOT NULL,
 "position" INTEGER NOT NULL,
 CONSTRAINT "ReviewQuestion_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ReviewQuestion_referenceSlug_position_idx" ON "ReviewQuestion"("referenceSlug","position");
ALTER TABLE "ReviewQuestion" ADD CONSTRAINT "ReviewQuestion_referenceSlug_fkey" FOREIGN KEY ("referenceSlug") REFERENCES "ReferenceEntry"("slug") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE TABLE "UserReviewCard" (
 "userId" TEXT NOT NULL,
 "referenceSlug" TEXT NOT NULL,
 "dueAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "repetitions" INTEGER NOT NULL DEFAULT 0,
 "correctCount" INTEGER NOT NULL DEFAULT 0,
 "wrongCount" INTEGER NOT NULL DEFAULT 0,
 CONSTRAINT "UserReviewCard_pkey" PRIMARY KEY ("userId","referenceSlug")
);
CREATE INDEX "UserReviewCard_userId_dueAt_idx" ON "UserReviewCard"("userId","dueAt");
ALTER TABLE "UserReviewCard" ADD CONSTRAINT "UserReviewCard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserReviewCard" ADD CONSTRAINT "UserReviewCard_referenceSlug_fkey" FOREIGN KEY ("referenceSlug") REFERENCES "ReferenceEntry"("slug") ON DELETE CASCADE ON UPDATE CASCADE;
