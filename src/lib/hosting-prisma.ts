import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../generated/prisma/client";

export function createHostingPrisma(connectionString: string) {
  return new PrismaClient({
    adapter: new PrismaNeon({ connectionString }),
  });
}
