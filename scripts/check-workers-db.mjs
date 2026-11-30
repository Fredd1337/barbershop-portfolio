import assert from "node:assert/strict";

const origin = process.argv[2] ?? "http://127.0.0.1:8787";
const url = new URL("/api/hosting-check/neon", origin);
const token = process.env.HOSTING_DB_CHECK_TOKEN;
assert.ok(
  token,
  "Set HOSTING_DB_CHECK_TOKEN before running the database check.",
);
assert.ok(
  url.protocol === "https:" ||
    (url.protocol === "http:" && url.hostname === "127.0.0.1"),
  "Use HTTPS for Workers or a local loopback URL.",
);

async function send(authorization) {
  return fetch(url, {
    method: "POST",
    headers: authorization ? { Authorization: authorization } : {},
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
  });
}

assert.equal((await send()).status, 404, "Unauthenticated probe is disabled.");
const result = await send(`Bearer ${token}`);
assert.equal(result.status, 200, "The Worker completed its database probe.");
assert.deepEqual(await result.json(), {
  read: true,
  write: true,
  commit: true,
  rollback: true,
});
console.log("Protected Neon read, write, commit and rollback passed.");
