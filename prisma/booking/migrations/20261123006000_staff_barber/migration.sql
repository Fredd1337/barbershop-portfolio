ALTER TABLE "staff_users" ADD COLUMN "barber_id" INTEGER;

CREATE UNIQUE INDEX "staff_users_barber_id_key" ON "staff_users"("barber_id");

ALTER TABLE "staff_users" ADD CONSTRAINT "staff_users_barber_id_fkey"
    FOREIGN KEY ("barber_id") REFERENCES "barbers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
