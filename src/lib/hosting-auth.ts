import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { createHostingPrisma } from "./hosting-prisma";

export const hostingAuthPath = "/api/hosting-check/auth";

export async function withHostingAuth<T>(
  operation: (auth: ReturnType<typeof betterAuth>) => Promise<T>,
): Promise<T | null> {
  const baseURL = process.env.HOSTING_AUTH_BASE_URL;
  const secret = process.env.HOSTING_AUTH_SECRET;
  const databaseUrl = process.env.HOSTING_DATABASE_URL;
  if (!baseURL || !secret || !databaseUrl) return null;

  const prisma = createHostingPrisma(databaseUrl);
  try {
    const auth = betterAuth<BetterAuthOptions>({
      appName: "Barbershop hosting check",
      baseURL,
      basePath: hostingAuthPath,
      secret,
      database: prismaAdapter(prisma, { provider: "postgresql" }),
      emailAndPassword: {
        enabled: true,
        disableSignUp: true,
      },
      session: {
        expiresIn: 60 * 60,
        disableSessionRefresh: true,
        cookieCache: { enabled: false },
      },
      advanced: {
        useSecureCookies: true,
        cookiePrefix: "barbershop-spike",
      },
    });
    return await operation(auth);
  } finally {
    await prisma.$disconnect();
  }
}
