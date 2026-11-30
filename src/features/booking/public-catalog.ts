import { bookingDatabase } from "./database";
import { formatDuration } from "./duration";

const publicBarber = { active: true, location: { active: true } };

export async function getPublicServices() {
  if (!process.env.DATABASE_URL) return [];

  const db = bookingDatabase();
  const [barberCount, services] = await Promise.all([
    db.barber.count({ where: publicBarber }),
    db.service.findMany({
      where: { active: true },
      orderBy: [{ name: "asc" }, { id: "asc" }],
      select: {
        id: true,
        name: true,
        description: true,
        durationMinutes: true,
        priceMinor: true,
        currency: true,
        barberDurations: {
          where: { barber: publicBarber },
          select: { durationMinutes: true },
        },
      },
    }),
  ]);
  return services.map(({ barberDurations, ...service }) => {
    const minutes = barberDurations.map(
      ({ durationMinutes }) => durationMinutes,
    );
    if (!minutes.length || minutes.length < barberCount)
      minutes.push(service.durationMinutes);
    return {
      ...service,
      durationLabel: formatDuration(Math.min(...minutes), Math.max(...minutes)),
    };
  });
}

export async function getPublicBarbers() {
  if (!process.env.DATABASE_URL) return [];

  return bookingDatabase().barber.findMany({
    where: publicBarber,
    orderBy: [{ name: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      bio: true,
      photo: { select: { updatedAt: true } },
      locationId: true,
      location: { select: { name: true, timeZone: true } },
    },
  });
}

export function formatServicePrice(priceMinor: number, currency: string) {
  const formatter = new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });
  const digits = formatter.resolvedOptions().maximumFractionDigits ?? 2;
  return formatter.format(priceMinor / 10 ** digits);
}
