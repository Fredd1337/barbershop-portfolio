BEGIN;

INSERT INTO "locations" ("id", "name", "time_zone")
VALUES (101, 'Test studio', 'Europe/Kyiv');

INSERT INTO "barbers" ("id", "location_id", "name")
VALUES (101, 101, 'Test Barber One'), (102, 101, 'Test Barber Two');

INSERT INTO "services" ("id", "name", "duration_minutes", "price_minor", "currency")
VALUES (101, 'Test Haircut', 45, 10000, 'UAH');

INSERT INTO "working_hours" ("barber_id", "iso_weekday", "start_minute", "end_minute")
SELECT barber_id, day, starts, ends
FROM (VALUES (101), (102)) AS barbers(barber_id)
CROSS JOIN generate_series(1, 5) AS day
CROSS JOIN (VALUES (600, 780), (840, 1080)) AS shifts(starts, ends);

INSERT INTO "clients" ("id", "name", "phone")
VALUES (900001, 'Smoke Test Client', '+380000900001');

INSERT INTO "appointments" (
    "id", "location_id", "barber_id", "service_id", "client_id",
    "starts_at", "ends_at", "status", "duration_minutes", "price_minor", "currency", "updated_at"
)
VALUES
    (900001, 101, 101, 101, 900001,
     date_trunc('day', now(), 'UTC') + interval '2 days 6 hours',
     date_trunc('day', now(), 'UTC') + interval '2 days 6 hours 45 minutes',
     'CONFIRMED', 45, 10000, 'UAH', now()),
    (900002, 101, 101, 101, 900001, now() - interval '7 days 45 minutes',
     now() - interval '7 days', 'COMPLETED', 45, 10000, 'UAH', now());

COMMIT;
