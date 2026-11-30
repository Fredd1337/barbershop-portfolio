import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

const [target, command, ...args] = process.argv.slice(2);
if (!["dev", "test"].includes(target) || !command) {
  throw new Error("Usage: node scripts/booking-local.mjs dev|test command ...");
}

const config = parseEnv(readFileSync(".env.docker", "utf8"));
const suffix = target.toUpperCase();
const password = config[`DB_${suffix}_PASSWORD`];
const port =
  config[`DB_${suffix}_PORT`] ?? (target === "dev" ? "5432" : "5433");
if (
  !password ||
  !/^\d{1,5}$/.test(port) ||
  Number(port) < 1 ||
  Number(port) > 65535
) {
  throw new Error(
    "Set a local database password and valid port in .env.docker.",
  );
}
const database = `barbershop_${target}`;
const url = new URL(`postgresql://${database}@127.0.0.1:${port}/${database}`);
url.password = password;

const authFile = ".env.demo-auth";
const authEnv =
  target === "dev" && existsSync(authFile)
    ? parseEnv(readFileSync(authFile, "utf8"))
    : {};

const child = spawn(command, args, {
  stdio: "inherit",
  env: {
    BOOKING_AUTH_URL: authEnv.BOOKING_AUTH_URL,
    BOOKING_AUTH_SECRET: authEnv.BOOKING_AUTH_SECRET,
    ...process.env,
    DATABASE_URL: url.href,
    BOOKING_INTEGRATION: target === "test" ? "1" : "0",
  },
});
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}
child.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
child.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
