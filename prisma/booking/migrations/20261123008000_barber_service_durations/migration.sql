CREATE TABLE "barber_service_durations" (
    "barber_id" INTEGER NOT NULL,
    "service_id" INTEGER NOT NULL,
    "duration_minutes" INTEGER NOT NULL,
    CONSTRAINT "barber_service_durations_pkey" PRIMARY KEY ("barber_id", "service_id"),
    CONSTRAINT "barber_service_durations_minutes_range" CHECK ("duration_minutes" BETWEEN 1 AND 1440),
    CONSTRAINT "barber_service_durations_barber_id_fkey" FOREIGN KEY ("barber_id")
        REFERENCES "barbers"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "barber_service_durations_service_id_fkey" FOREIGN KEY ("service_id")
        REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "barber_service_durations_service_id_idx" ON "barber_service_durations"("service_id");
