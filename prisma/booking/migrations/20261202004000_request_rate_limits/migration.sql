CREATE TABLE "request_rate_limits" (
    "bucket" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "attempts" INTEGER NOT NULL,
    CONSTRAINT "request_rate_limits_pkey" PRIMARY KEY ("bucket", "expires_at")
);

CREATE INDEX "request_rate_limits_expires_at_idx" ON "request_rate_limits"("expires_at");
