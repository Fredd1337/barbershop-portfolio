CREATE TABLE "barber_photos" (
    "barber_id" INTEGER NOT NULL,
    "bytes" BYTEA NOT NULL,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "barber_photos_pkey" PRIMARY KEY ("barber_id"),
    CONSTRAINT "barber_photos_barber_id_fkey" FOREIGN KEY ("barber_id")
        REFERENCES "barbers"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
