import { existsSync } from "node:fs";

const modes = ["production", "development", "test"];
const envFiles = [
  ".env",
  ".env.local",
  ...modes.flatMap((mode) => [`.env.${mode}`, `.env.${mode}.local`]),
];
const present = envFiles.filter((file) => existsSync(file));

if (present.length > 0) {
  console.error(
    `OpenNext would embed the contents of these files: ${present.join(", ")}. ` +
      "Build without Next.js .env files. Use .env.docker for local PostgreSQL, " +
      ".dev.vars for Worker preview, and Cloudflare secrets for deployment.",
  );
  process.exitCode = 1;
}
