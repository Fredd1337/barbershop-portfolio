import { timingSafeEqual } from "node:crypto";
import { createHostingPrisma } from "../../../../lib/hosting-prisma";

const headers = { "Cache-Control": "no-store" };

function authorized(request: Request, token: string) {
  const provided = Buffer.from(request.headers.get("Authorization") ?? "");
  const expected = Buffer.from(`Bearer ${token}`);
  return (
    provided.length === expected.length && timingSafeEqual(provided, expected)
  );
}

export async function POST(request: Request) {
  const token = process.env.HOSTING_DB_CHECK_TOKEN;
  const databaseUrl = process.env.HOSTING_DATABASE_URL;

  if (!token || !databaseUrl || !authorized(request, token)) {
    return Response.json({ error: "Not found" }, { status: 404, headers });
  }

  const prisma = createHostingPrisma(databaseUrl);
  const committedId = crypto.randomUUID();
  const rolledBackId = crypto.randomUUID();
  const rollback = new Error("Intentional rollback");

  try {
    await prisma.$transaction(async (tx) => {
      await tx.hostingProbe.create({ data: { id: committedId } });
      await tx.hostingProbe.findUniqueOrThrow({ where: { id: committedId } });
    });

    try {
      await prisma.$transaction(async (tx) => {
        await tx.hostingProbe.create({ data: { id: rolledBackId } });
        throw rollback;
      });
    } catch (error) {
      if (error !== rollback) throw error;
    }

    const [committed, rolledBack] = await Promise.all([
      prisma.hostingProbe.findUnique({ where: { id: committedId } }),
      prisma.hostingProbe.findUnique({ where: { id: rolledBackId } }),
    ]);
    if (!committed || rolledBack) {
      throw new Error("Unexpected transaction result");
    }

    return Response.json(
      { read: true, write: true, commit: true, rollback: true },
      { headers },
    );
  } catch {
    return Response.json(
      { error: "Database check failed" },
      { status: 503, headers },
    );
  } finally {
    await prisma.$disconnect();
  }
}
