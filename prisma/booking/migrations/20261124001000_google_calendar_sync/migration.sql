ALTER TABLE "appointments"
    ADD COLUMN "google_calendar_id" TEXT,
    ADD COLUMN "google_event_id" TEXT;

CREATE TABLE "calendar_changes" (
    "event_id" TEXT PRIMARY KEY,
    "calendar_id" TEXT NOT NULL,
    "appointment_id" INTEGER NOT NULL,
    "starts_at" TIMESTAMPTZ(3),
    "ends_at" TIMESTAMPTZ(3),
    "next_attempt_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "calendar_changes_period" CHECK (
        ("starts_at" IS NULL AND "ends_at" IS NULL)
        OR ("starts_at" IS NOT NULL AND "ends_at" > "starts_at" AND "ends_at" IS NOT NULL)
    )
);
CREATE INDEX "calendar_changes_next_attempt_idx" ON "calendar_changes" ("next_attempt_at");
CREATE INDEX "calendar_changes_appointment_idx" ON "calendar_changes" ("appointment_id");
