import type { Prisma } from "../../../../generated/booking/client";
import { bookingDatabase } from "../../../../features/booking/database";

function emptyCounts() {
  return { CONFIRMED: 0, COMPLETED: 0, CANCELLED: 0, NO_SHOW: 0 };
}

export async function overviewSummary(where: Prisma.AppointmentWhereInput) {
  const database = bookingDatabase();
  const groups = await database.appointment.groupBy({
    by: ["barberId", "status"],
    where,
    _count: { _all: true },
  });
  const counts = emptyCounts();
  const byBarber = new Map<number, ReturnType<typeof emptyCounts>>();
  let total = 0;
  for (const { barberId, status, _count } of groups) {
    counts[status] += _count._all;
    total += _count._all;
    const barberCounts = byBarber.get(barberId) ?? emptyCounts();
    barberCounts[status] = _count._all;
    byBarber.set(barberId, barberCounts);
  }
  const barbers = byBarber.size
    ? await database.barber.findMany({
        where: { id: { in: [...byBarber.keys()] } },
        select: { id: true, name: true },
        orderBy: [{ name: "asc" }, { id: "asc" }],
      })
    : [];
  return {
    counts,
    total,
    barbers: barbers.map((barber) => ({
      ...barber,
      counts: byBarber.get(barber.id) ?? emptyCounts(),
    })),
  };
}

export function overviewAppointments(
  where: Prisma.AppointmentWhereInput,
  {
    take,
    skip = 0,
    order,
  }: { take: number; skip?: number; order: "asc" | "desc" },
) {
  return bookingDatabase().appointment.findMany({
    where,
    take,
    skip,
    orderBy: [{ startsAt: order }, { id: order }],
    select: {
      id: true,
      status: true,
      startsAt: true,
      client: { select: { name: true } },
      barber: { select: { name: true } },
      service: { select: { name: true } },
      location: { select: { name: true, timeZone: true } },
    },
  });
}
