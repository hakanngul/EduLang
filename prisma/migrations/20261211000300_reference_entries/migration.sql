CREATE TABLE "ReferenceEntry" (
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "example" TEXT NOT NULL,
  "lessonId" TEXT NOT NULL,
  "sourceUrl" TEXT NOT NULL,
  "verifiedAt" TIMESTAMP(3) NOT NULL,
  "keywords" TEXT[] NOT NULL,
  CONSTRAINT "ReferenceEntry_pkey" PRIMARY KEY ("slug")
);
CREATE INDEX "ReferenceEntry_category_idx" ON "ReferenceEntry"("category");
