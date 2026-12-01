CREATE TABLE "public_contacts" (
    "id" INTEGER NOT NULL,
    "address_label" TEXT NOT NULL,
    "map_url" TEXT NOT NULL,
    "phone_label" TEXT NOT NULL,
    "phone_url" TEXT NOT NULL,
    "hours_label" TEXT NOT NULL,
    "instagram_label" TEXT NOT NULL,
    "instagram_url" TEXT NOT NULL,
    CONSTRAINT "public_contacts_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "public_contacts_single_row" CHECK ("id" = 1)
);
