import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync, writeFileSync } from "node:fs";

const [environmentFile] = process.argv.slice(2);
assert.ok(
  environmentFile,
  "Pass an output path for the generated test credentials.",
);
const githubEnvironment = environmentFile === process.env.GITHUB_ENV;
assert.ok(
  githubEnvironment || !existsSync(environmentFile),
  "Choose a new file for the generated test credentials.",
);
const database = new URL(process.env.DATABASE_URL ?? "");
assert.ok(
  database.hostname === "127.0.0.1" && database.pathname === "/barbershop_e2e",
  "E2E fixtures require a fresh local barbershop_e2e database.",
);

const target = new URL(process.env.E2E_BASE_URL ?? "http://localhost:3100");
assert.ok(
  target.protocol === "http:" &&
    ["localhost", "127.0.0.1"].includes(target.hostname) &&
    target.href === target.origin + "/",
  "E2E_BASE_URL must be a local HTTP origin.",
);
const env = {
  E2E_BASE_URL: target.origin,
  BOOKING_AUTH_URL: target.origin,
  BOOKING_AUTH_SECRET: randomBytes(32).toString("hex"),
  BOOKING_DEMO_ADMIN_EMAIL: "demo-admin@example.test",
  BOOKING_DEMO_ADMIN_PASSWORD:
    process.env.BOOKING_DEMO_ADMIN_PASSWORD ?? randomBytes(24).toString("hex"),
  BOOKING_DEMO_BARBER_EMAIL: "demo-barber@example.test",
  BOOKING_DEMO_BARBER_PASSWORD:
    process.env.BOOKING_DEMO_BARBER_PASSWORD ?? randomBytes(24).toString("hex"),
};

function run(args) {
  const result = spawnSync(process.execPath, args, {
    env: { ...process.env, ...env },
    stdio: "inherit",
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, `Failed: ${args.join(" ")}`);
}

const prisma = "node_modules/prisma/build/index.js";
const configArgs = ["--config", "prisma.booking.config.ts"];
run([prisma, "migrate", "deploy", ...configArgs]);
run([
  prisma,
  "db",
  "execute",
  ...configArgs,
  "--file",
  "prisma/booking/fixtures/e2e.sql",
]);
run(["scripts/seed-booking-staff.mjs", "--e2e"]);
run(["scripts/seed-booking-staff.mjs", "barber", "--e2e"]);

const config = Object.entries(env)
  .map(([key, value]) => `${key}=${value}\n`)
  .join("");
if (githubEnvironment) {
  for (const value of [
    env.BOOKING_AUTH_SECRET,
    env.BOOKING_DEMO_ADMIN_PASSWORD,
    env.BOOKING_DEMO_BARBER_PASSWORD,
  ])
    console.log(`::add-mask::${value}`);
  appendFileSync(environmentFile, config);
} else {
  writeFileSync(environmentFile, config, { flag: "wx", mode: 0o600 });
}
