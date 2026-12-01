CREATE TABLE "public_indexing_settings" (
    "id" INTEGER NOT NULL,
    "enabled" BOOLEAN NOT NULL,
    CONSTRAINT "public_indexing_settings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "public_indexing_settings_single_row" CHECK ("id" = 1)
);
