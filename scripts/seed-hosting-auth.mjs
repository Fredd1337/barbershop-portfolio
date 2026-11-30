import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { hashPassword } from "better-auth/crypto";

const databaseUrl = process.env.HOSTING_DATABASE_URL;
const password = process.env.HOSTING_AUTH_DEMO_PASSWORD;
assert.ok(
  databaseUrl,
  "Set HOSTING_DATABASE_URL for the disposable Neon project.",
);
assert.ok(
  password && /^[a-f0-9]{48}$/.test(password),
  "Use a 48-character hex demo password.",
);
const hash = await hashPassword(password);
assert.match(hash, /^[a-f0-9]+:[a-f0-9]+$/i);

const sql = `
BEGIN;
INSERT INTO "hosting_auth_user" ("id", "name", "email", "emailVerified", "updatedAt")
VALUES ('hosting-probe-operator', 'Hosting Demo Operator', 'probe-operator@example.test', true, NOW())
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "hosting_auth_account" ("id", "accountId", "providerId", "userId", "password", "updatedAt")
VALUES ('hosting-probe-credential', 'hosting-probe-operator', 'credential', 'hosting-probe-operator', '${hash}', NOW())
ON CONFLICT ("id") DO UPDATE SET "password" = EXCLUDED."password", "updatedAt" = NOW();
COMMIT;`;

const result = spawnSync(
  process.execPath,
  ["node_modules/prisma/build/index.js", "db", "execute", "--stdin"],
  { input: sql, stdio: ["pipe", "inherit", "inherit"] },
);
assert.ifError(result.error);
assert.equal(result.status, 0, "The demo account could not be provisioned.");
