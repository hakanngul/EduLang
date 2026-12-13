CREATE TABLE "RunnerLease" (
 "key" TEXT NOT NULL,
 "token" TEXT NOT NULL,
 "expires" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "RunnerLease_pkey" PRIMARY KEY ("key")
);
CREATE INDEX "RunnerLease_expires_idx" ON "RunnerLease"("expires");
