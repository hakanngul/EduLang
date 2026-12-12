ALTER TABLE "Course" ADD COLUMN "language" TEXT NOT NULL DEFAULT 'rust';
CREATE INDEX "Course_language_idx" ON "Course"("language");
