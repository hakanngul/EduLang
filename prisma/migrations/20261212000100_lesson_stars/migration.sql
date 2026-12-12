CREATE TABLE "LessonStar" (
 "userId" TEXT NOT NULL,
 "lessonId" TEXT NOT NULL,
 "stars" INTEGER NOT NULL DEFAULT 1,
 "firstPassedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "lastReviewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "LessonStar_pkey" PRIMARY KEY ("userId","lessonId")
);
CREATE INDEX "LessonStar_userId_stars_idx" ON "LessonStar"("userId","stars");
ALTER TABLE "LessonStar" ADD CONSTRAINT "LessonStar_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LessonStar" ADD CONSTRAINT "LessonStar_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("slug") ON DELETE CASCADE ON UPDATE CASCADE;
INSERT INTO "LessonStar" ("userId","lessonId","stars","firstPassedAt","lastReviewedAt") SELECT "userId","lessonId",1,"completedAt","completedAt" FROM "LessonProgress";
