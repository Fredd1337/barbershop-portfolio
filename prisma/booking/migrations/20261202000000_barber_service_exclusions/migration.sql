CREATE TABLE "barber_service_exclusions" (
    "barber_id" INTEGER NOT NULL REFERENCES "barbers"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "service_id" INTEGER NOT NULL REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "barber_service_exclusions_pkey" PRIMARY KEY ("barber_id", "service_id")
);

CREATE INDEX "barber_service_exclusions_service_id_idx" ON "barber_service_exclusions"("service_id");
