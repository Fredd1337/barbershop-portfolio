CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "appointments"
    ADD CONSTRAINT "appointments_no_confirmed_overlap"
    EXCLUDE USING gist (
        "barber_id" WITH =,
        tstzrange("starts_at", "ends_at", '[)') WITH &&
    ) WHERE ("status" = 'CONFIRMED');
