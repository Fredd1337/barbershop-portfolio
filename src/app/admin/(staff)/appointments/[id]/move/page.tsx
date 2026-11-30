import Link from "next/link";
import { notFound } from "next/navigation";
import {
  appointmentScope,
  requireStaff,
} from "../../../../../../features/admin/access";
import { AppointmentEditor } from "../../../../../../features/admin/appointment-editor";
import { bookingId } from "../../../../../../features/booking/availability";
import { bookingDatabase } from "../../../../../../features/booking/database";

export const metadata = { title: "Перенести запис" };

export default async function MoveAppointmentPage({
  params,
  searchParams,
}: PageProps<"/admin/appointments/[id]/move">) {
  const access = await requireStaff();
  const id = bookingId.safeParse((await params).id);
  if (!id.success) notFound();
  const existing = await bookingDatabase().appointment.findFirst({
    where: { id: id.data, ...appointmentScope(access) },
    select: {
      id: true,
      locationId: true,
      serviceId: true,
      barberId: true,
      startsAt: true,
      durationMinutes: true,
      status: true,
      service: { select: { name: true } },
    },
  });
  if (!existing) notFound();
  return (
    <main className="space-y-5">
      <h1 className="text-3xl font-bold">Перенести запис №{existing.id}</h1>
      {existing.status === "CONFIRMED" && existing.startsAt > new Date() ? (
        <AppointmentEditor
          search={await searchParams}
          existing={existing}
          ownerBarberId={access.role === "BARBER" ? access.barberId : undefined}
        />
      ) : (
        <>
          <p>Можна перенести лише майбутній підтверджений запис.</p>
          <Link
            className="inline-flex min-h-11 items-center underline"
            href={`/admin/appointments/${existing.id}`}
          >
            До картки запису
          </Link>
        </>
      )}
    </main>
  );
}
