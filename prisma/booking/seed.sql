BEGIN;

INSERT INTO "locations" ("id", "name", "time_zone")
VALUES (1, 'cabinet.74', 'Europe/Kyiv')
ON CONFLICT ("id") DO UPDATE SET "name" = EXCLUDED."name"
WHERE "locations"."name" = 'Демо барбершоп';

-- Serialize seeding the demo profiles and services.
SELECT "id" FROM "locations" WHERE "id" = 1 FOR UPDATE;

INSERT INTO "barbers" ("id", "location_id", "name", "bio")
VALUES (1, 1, 'Богдан', 'Демонстраційний профіль майстра, доступного для запису на стрижку.')
ON CONFLICT ("id") DO UPDATE SET
    "name" = CASE WHEN "barbers"."name" = 'Демо майстер' THEN EXCLUDED."name" ELSE "barbers"."name" END,
    "bio" = COALESCE("barbers"."bio", EXCLUDED."bio")
WHERE "barbers"."location_id" = EXCLUDED."location_id"
  AND ("barbers"."name" = 'Демо майстер' OR "barbers"."bio" IS NULL);

INSERT INTO "barbers" ("location_id", "name", "bio")
SELECT 1, 'Макар', 'Демонстраційний профіль майстра, доступного для запису на стрижку.'
WHERE NOT EXISTS (
    SELECT 1 FROM "barbers" WHERE "location_id" = 1 AND "name" = 'Макар'
);

UPDATE "services"
SET "active" = false
WHERE "id" = 1 AND "name" = 'Демо стрижка' AND "active";

INSERT INTO "services" ("name", "duration_minutes", "price_minor", "currency")
SELECT catalog.name, catalog.minutes, catalog.price_uah * 100, 'UAH'
FROM (VALUES
    ('Стрижка', 45, 900),
    ('Комплекс (стрижка + борода)', 75, 1400),
    ('Стрижка машинкою', 30, 600),
    ('Стрижка бороди', 30, 600),
    ('Дитяча стрижка', 45, 800),
    ('Стрижка машинкою + борода', 60, 1100),
    ('Тато + син', 90, 1600),
    ('Подовжена стрижка', 60, 1000),
    ('Укладка волосся (на ваші заходи)', 30, 300),
    ('Віск із носа та вух', 15, 100)
) AS catalog(name, minutes, price_uah)
WHERE NOT EXISTS (
    SELECT 1 FROM "services" WHERE "name" = catalog.name
);

INSERT INTO "working_hours" ("barber_id", "iso_weekday", "start_minute", "end_minute")
SELECT
    barber.id,
    day,
    starts,
    ends
FROM (
    SELECT "id" FROM "barbers" WHERE "id" = 1
    UNION
    (SELECT "id" FROM "barbers" WHERE "location_id" = 1 AND "name" = 'Макар' ORDER BY "id" LIMIT 1)
) AS barber
CROSS JOIN generate_series(1, 5) AS day
CROSS JOIN (VALUES (600, 780), (840, 1080)) AS shifts(starts, ends)
ON CONFLICT ("barber_id", "iso_weekday", "start_minute", "end_minute") DO NOTHING;

COMMIT;
