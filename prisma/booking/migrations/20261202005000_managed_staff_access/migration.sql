ALTER TABLE "staff_users"
ADD COLUMN "access_enabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "credential_version" INTEGER NOT NULL DEFAULT 0;
