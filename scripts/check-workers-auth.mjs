import assert from "node:assert/strict";

const origin = new URL(process.argv[2]);
const password = process.env.HOSTING_AUTH_DEMO_PASSWORD;
const protectedPath = "/hosting-check/protected";
const signInPath = "/api/hosting-check/auth/sign-in/email";
const signOutPath = "/api/hosting-check/auth/sign-out";

assert.equal(origin.protocol, "https:", "Run the session check over HTTPS.");
assert.ok(password, "Set HOSTING_AUTH_DEMO_PASSWORD before running the check.");

function request(path, { cookie, json, method = "GET" } = {}) {
  const headers = new Headers({ Origin: origin.origin });
  if (cookie) headers.set("Cookie", cookie);
  if (json) headers.set("Content-Type", "application/json");
  return fetch(new URL(path, origin), {
    method,
    headers,
    body: json ? JSON.stringify(json) : undefined,
    redirect: "manual",
    signal: AbortSignal.timeout(20_000),
  });
}

async function checkGuest(cookie) {
  const response = await request(protectedPath, { cookie });
  assert.equal(response.status, 307, "Guest must be redirected.");
  const location = response.headers.get("location");
  assert.ok(location);
  assert.equal(new URL(location, origin).pathname, "/hosting-check");
}

await checkGuest();
const invalid = await request(signInPath, {
  method: "POST",
  json: {
    email: "probe-operator@example.test",
    password: "incorrect-password",
  },
});
assert.equal(invalid.status, 401, "An incorrect password must be rejected.");
assert.equal(invalid.headers.getSetCookie().length, 0);

const login = await request(signInPath, {
  method: "POST",
  json: { email: "probe-operator@example.test", password },
});
assert.equal(
  login.status,
  200,
  "Valid demo credentials must create a session.",
);

const cookieName = "__Secure-barbershop-spike.session_token";
const sessionCookie = login.headers
  .getSetCookie()
  .find((cookie) => cookie.startsWith(cookieName + "="));
assert.ok(sessionCookie, "Cookie for the database session is present.");
for (const flag of [
  /;\s*HttpOnly\b/i,
  /;\s*Secure\b/i,
  /;\s*SameSite=Lax\b/i,
]) {
  assert.match(sessionCookie, flag);
}
assert.doesNotMatch(sessionCookie, /;\s*Domain=/i);
const cookie = sessionCookie.split(";")[0];
const authenticatedPage = await request(protectedPath, { cookie });
assert.equal(authenticatedPage.status, 200);
assert.match(await authenticatedPage.text(), /data-hosting-session="verified"/);

const logout = await request(signOutPath, { method: "POST", json: {}, cookie });
assert.equal(logout.status, 200);
assert.ok(
  logout.headers
    .getSetCookie()
    .some(
      (entry) =>
        entry.startsWith(cookieName + "=") && /;\s*Max-Age=0\b/i.test(entry),
    ),
  "Sign-out expires the original session cookie.",
);
await checkGuest(cookie);
console.log(
  "Guest redirect, valid login, secure cookie and revocation passed.",
);
