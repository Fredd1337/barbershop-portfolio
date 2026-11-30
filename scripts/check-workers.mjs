import assert from "node:assert/strict";

const origin = process.argv[2] ?? "http://127.0.0.1:8787";
const pagePath = "/hosting-check";

function request(path, options) {
  return fetch(new URL(path, origin), {
    signal: AbortSignal.timeout(15_000),
    ...options,
  });
}

async function readPage(path) {
  const response = await request(path);
  assert.equal(response.status, 200, path);
  return response.text();
}

function readRenderId(html) {
  const id = html.match(/data-ssr-id="([^"]+)"/)?.[1];
  assert.ok(id, "SSR marker is present");
  return id;
}

async function readRequestId() {
  const response = await request("/api/hosting-check");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const { requestId } = await response.json();
  assert.equal(typeof requestId, "string");
  return requestId;
}

const firstPage = await readPage(pagePath);
const secondPage = await readPage(pagePath);
assert.notEqual(readRenderId(firstPage), readRenderId(secondPage));
assert.notEqual(await readRequestId(), await readRequestId());
console.log("SSR and route handler passed.");

const action = firstPage.match(/name="(\$ACTION_ID_[a-z0-9]+)"/)?.[1];
assert.ok(action, "Server Action form is present");
const form = new FormData();
form.set(action, "");
const submission = await request(pagePath, {
  method: "POST",
  headers: { Origin: new URL(origin).origin },
  body: form,
  redirect: "manual",
});
assert.equal(submission.status, 303);
const location = submission.headers.get("location");
assert.ok(location);
const destination = new URL(location, origin);
assert.equal(
  destination.pathname + destination.search,
  pagePath + "?action=ok",
);
assert.match(await readPage(destination), /Серверна дія виконана/);
console.log("Server Action passed.");

const original = await request("/hosting-check/sample.png");
assert.equal(original.status, 200);
assert.match(original.headers.get("content-type") ?? "", /^image\/png/);
const optimized = await request(
  "/_next/image?url=%2Fhosting-check%2Fsample.png&w=64&q=75",
  { headers: { Accept: "image/webp" } },
);
assert.equal(optimized.status, 200);
assert.match(optimized.headers.get("content-type") ?? "", /^image\/webp/);
const bytes = new Uint8Array(await optimized.arrayBuffer());
assert.equal(Buffer.from(bytes.subarray(8, 12)).toString("ascii"), "WEBP");
console.log("Static PNG and optimized WebP passed.");
