import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, renameSync, rmdirSync } from "node:fs";
import { join } from "node:path";

// The old hosting probes pull in a second Prisma client. Keep them available
// for the spike build and leave them out of the preview bundle.
mkdirSync(".wrangler", { recursive: true });
const stash = mkdtempSync(".wrangler/hosting-probes-");
const probes = [
  { route: "src/app/hosting-check", dir: join(stash, "pages") },
  { route: "src/app/api/hosting-check", dir: join(stash, "api") },
];
const moved = [];
try {
  for (const probe of probes) {
    renameSync(probe.route, probe.dir);
    moved.push(probe);
  }
  const result = spawnSync("npm", ["run", "workers:build"], {
    env: { ...process.env, CABINET_CLOUDFLARE_PREVIEW: "1" },
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  for (const probe of moved.reverse()) renameSync(probe.dir, probe.route);
  rmdirSync(stash);
}
