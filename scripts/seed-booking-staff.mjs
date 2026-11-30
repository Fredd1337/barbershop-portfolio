import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { hashPassword } from "better-auth/crypto";

const database = new URL(process.env.DATABASE_URL ?? "");
const e2e = process.argv.includes("--e2e");
const databaseName = e2e ? "barbershop_e2e" : "barbershop_dev";
assert.ok(
  database.hostname === "127.0.0.1" && database.pathname === `/${databaseName}`,
  `Staff seed requires the local ${databaseName} database.`,
);

const barber = process.argv[2] === "barber";
const linkedBarberId = e2e ? 101 : 1;
const role = barber ? "BARBER" : "ADMIN";
const id = barber ? "demo-barber" : "demo-admin";
const name = barber ? "Демо майстер" : "Демо адміністратор";
const email = `${id}@example.test`;
const authFile = barber ? ".env.demo-barber" : ".env.demo-auth";
const emailKey = `BOOKING_DEMO_${role}_EMAIL`;
const passwordKey = `BOOKING_DEMO_${role}_PASSWORD`;
if (!e2e && !existsSync(authFile)) {
  const config = [
    ...(barber
      ? []
      : [
          "BOOKING_AUTH_URL=http://localhost:3000",
          `BOOKING_AUTH_SECRET=${randomBytes(32).toString("hex")}`,
        ]),
    `${emailKey}=${email}`,
    `${passwordKey}=${randomBytes(24).toString("hex")}`,
    "",
  ].join("\n");
  writeFileSync(authFile, config, { flag: "wx", mode: 0o600 });
}

const config = e2e ? process.env : parseEnv(readFileSync(authFile, "utf8"));
const password = config[passwordKey];
assert.equal(config[emailKey], email);
assert.match(password ?? "", /^[a-f0-9]{48}$/);
const hash = await hashPassword(password);
assert.match(hash, /^[a-f0-9]+:[a-f0-9]+$/i);

const sql = `
BEGIN;
INSERT INTO "staff_users" ("id", "name", "email", "emailVerified", "role", "barber_id", "updatedAt")
VALUES ('${id}-user', '${name}', '${email}', true, '${role}', ${barber ? linkedBarberId : "NULL"}, NOW())
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "staff_accounts" ("id", "accountId", "providerId", "userId", "password", "updatedAt")
VALUES ('${id}-credential', '${id}-user', 'credential', '${id}-user', '${hash}', NOW())
ON CONFLICT ("id") DO UPDATE SET "password" = EXCLUDED."password", "updatedAt" = NOW();
COMMIT;`;

const result = spawnSync(
  process.execPath,
  [
    "node_modules/prisma/build/index.js",
    "db",
    "execute",
    "--config",
    "prisma.booking.config.ts",
    "--stdin",
  ],
  { input: sql, stdio: ["pipe", "inherit", "inherit"] },
);
assert.ifError(result.error);
assert.equal(result.status, 0, "The demo account could not be created.");
console.log(
  e2e
    ? `E2E ${role} account is ready.`
    : `Demo ${role} account is ready. Credentials are in ${authFile}.`,
);
