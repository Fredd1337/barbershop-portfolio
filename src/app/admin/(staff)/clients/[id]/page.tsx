import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../../features/admin/access";
import {
  appointmentStatuses,
  formatAppointmentTime,
} from "../../../../../features/admin/appointments";
import { bookingId } from "../../../../../features/booking/availability";
import { bookingDatabase } from "../../../../../features/booking/database";
import { formatServicePrice } from "../../../../../features/booking/public-catalog";

export const metadata = { title: "Картка клієнта" };

export default async function ClientPage({
  params,
}: PageProps<"/admin/clients/[id]">) {
  await requireAdmin();
  const id = bookingId.safeParse((await params).id);
  if (!id.success) notFound();
  const client = await bookingDatabase().client.findUnique({
    where: { id: id.data },
    select: {
      name: true,
      phone: true,
      appointments: {
        orderBy: [{ startsAt: "desc" }, { id: "desc" }],
        select: {
          id: true,
          startsAt: true,
          status: true,
          priceMinor: true,
          currency: true,
          durationMinutes: true,
          service: { select: { name: true } },
          barber: { select: { name: true } },
          location: { select: { name: true, timeZone: true } },
        },
      },
    },
  });
  if (!client) notFound();

  return (
    <main className="max-w-3xl min-w-0 space-y-5 wrap-anywhere">
      <h1 className="text-3xl font-bold">{client.name}</h1>
      <p>
        Телефон{" "}
        <a
          className="inline-flex min-h-11 items-center underline"
          href={`tel:${client.phone}`}
        >
          {client.phone}
        </a>
      </p>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Історія записів</h2>
        {client.appointments.length === 0 ? (
          <p>Записів поки немає.</p>
        ) : (
          <ul className="grid gap-3">
            {client.appointments.map((appointment) => (
              <li key={appointment.id} className="space-y-1 admin-panel p-4">
                <Link
                  className="inline-flex min-h-11 items-center font-semibold underline"
                  href={`/admin/appointments/${appointment.id}`}
                >
                  <time dateTime={appointment.startsAt.toISOString()}>
                    {formatAppointmentTime(
                      appointment.startsAt,
                      appointment.location.timeZone,
                    )}
                  </time>
                </Link>
                <p>
                  {appointment.service.name} · {appointment.durationMinutes} хв
                  ·{" "}
                  {formatServicePrice(
                    appointment.priceMinor,
                    appointment.currency,
                  )}
                </p>
                <p>
                  {appointment.barber.name} · {appointment.location.name}
                </p>
                <p className="text-stone-300">
                  {appointmentStatuses[appointment.status]}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
