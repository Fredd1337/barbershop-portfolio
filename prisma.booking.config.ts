import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/booking/schema.prisma",
  migrations: { path: "prisma/booking/migrations" },
  datasource: { url: process.env.DATABASE_URL },
});
