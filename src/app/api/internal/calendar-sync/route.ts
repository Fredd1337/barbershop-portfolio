import { createHash, timingSafeEqual } from "node:crypto";
import { bookingDatabase } from "../../../../features/booking/database";
import { deliverCalendarChanges } from "../../../../features/calendar/sync";

export const maxDuration = 90;

function hash(value: string) {
  return createHash("sha256").update(value).digest();
}

export async function POST(request: Request) {
  const secret = process.env.GOOGLE_CALENDAR_SYNC_SECRET;
  if (
    !secret ||
    !timingSafeEqual(
      hash(request.headers.get("authorization") ?? ""),
      hash(`Bearer ${secret}`),
    )
  )
    return new Response(null, { status: 401 });

  const result = await deliverCalendarChanges(bookingDatabase());
  return Response.json(result, {
    status: result.deferred ? 503 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
