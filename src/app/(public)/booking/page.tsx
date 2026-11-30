import { bookingDateRange } from "../../../features/booking/availability";
import { bookingDatabase } from "../../../features/booking/database";
import {
  getPublicBarbers,
  getPublicServices,
} from "../../../features/booking/public-catalog";
import { BookingForm } from "./booking-form";
import { publicMetadata } from "../../../features/public-site/seo";
import styles from "./booking-controls.module.css";

export const dynamic = "force-dynamic";
export const metadata = publicMetadata("/booking");

async function loadCatalog(selection: {
  serviceId?: string | string[];
  barberId?: string | string[];
}) {
  if (!process.env.DATABASE_URL) return null;

  const [services, barbers] = await Promise.all([
    getPublicServices(),
    getPublicBarbers(),
  ]);
  if (services.length === 0) return null;

  const selectedBarber = barbers.find(
    ({ id }) => String(id) === selection.barberId,
  );
  const location = selectedBarber
    ? { id: selectedBarber.locationId, ...selectedBarber.location }
    : await bookingDatabase().location.findFirst({
        where: { active: true, barbers: { some: { active: true } } },
        orderBy: [{ name: "asc" }, { id: "asc" }],
        select: { id: true, name: true, timeZone: true },
      });
  if (!location) return null;
  const localBarbers = barbers
    .filter(({ locationId }) => locationId === location.id)
    .map(({ id, name }) => ({ id, name }));
  const barber = selectedBarber ?? localBarbers[0];
  if (!barber) return null;

  const { minDate, maxDate } = bookingDateRange(new Date(), location.timeZone);
  return {
    location: {
      ...location,
      barbers: localBarbers,
    },
    services: services.map(({ id, name }) => ({ id, name })),
    serviceId:
      services.find(({ id }) => String(id) === selection.serviceId)?.id ??
      services[0].id,
    barberId: barber.id,
    minDate: minDate.toString(),
    maxDate: maxDate.toString(),
  };
}

export default async function BookingPage({
  searchParams,
}: PageProps<"/booking">) {
  const catalog = await loadCatalog(await searchParams);

  return (
    <main className={`site-container ${styles.booking} min-w-0 space-y-6`}>
      <h1 className="site-heading">Онлайн-запис</h1>
      {catalog ? (
        <BookingForm
          key={`${catalog.serviceId}:${catalog.barberId}`}
          {...catalog}
        />
      ) : (
        <p>Наразі онлайн-запис недоступний.</p>
      )}
    </main>
  );
}
