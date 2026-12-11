CREATE TABLE "EcosystemSource" (
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "verifiedAt" TIMESTAMP(3) NOT NULL,
  "position" INTEGER NOT NULL,
  CONSTRAINT "EcosystemSource_pkey" PRIMARY KEY ("slug")
);
CREATE UNIQUE INDEX "EcosystemSource_position_key" ON "EcosystemSource"("position");
