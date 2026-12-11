CREATE TABLE "Project" (
 "slug" TEXT NOT NULL,
 "courseId" TEXT NOT NULL,
 "title" TEXT NOT NULL,
 "description" TEXT NOT NULL,
 "archive" TEXT,
 CONSTRAINT "Project_pkey" PRIMARY KEY ("slug")
);
ALTER TABLE "Project" ADD CONSTRAINT "Project_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE TABLE "ProjectStep" (
 "projectSlug" TEXT NOT NULL,
 "lessonId" TEXT NOT NULL,
 "position" INTEGER NOT NULL,
 CONSTRAINT "ProjectStep_pkey" PRIMARY KEY ("projectSlug","lessonId")
);
CREATE UNIQUE INDEX "ProjectStep_projectSlug_position_key" ON "ProjectStep"("projectSlug","position");
ALTER TABLE "ProjectStep" ADD CONSTRAINT "ProjectStep_projectSlug_fkey" FOREIGN KEY ("projectSlug") REFERENCES "Project"("slug") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProjectStep" ADD CONSTRAINT "ProjectStep_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("slug") ON DELETE CASCADE ON UPDATE CASCADE;
