import { cache } from "react";
import { bookingDatabase } from "../booking/database";

const visible = { status: "APPROVED" } as const;

export const publicReviews = cache(async (limit?: number) => {
  if (!process.env.DATABASE_URL) return [];
  return bookingDatabase().review.findMany({
    where: visible,
    take: limit,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      displayName: true,
      rating: true,
      body: true,
      appointment: { select: { service: { select: { name: true } } } },
    },
  });
});

export async function hasPublicReviews() {
  if (!process.env.DATABASE_URL) return false;
  return Boolean(
    await bookingDatabase().review.findFirst({
      where: visible,
      select: { id: true },
    }),
  );
}
