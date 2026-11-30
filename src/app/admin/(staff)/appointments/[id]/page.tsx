import Link from "next/link";
import { notFound } from "next/navigation";
import { CabinetSelect } from "../../../../../components/ui/cabinet-select";
import {
  appointmentScope,
  requireStaff,
} from "../../../../../features/admin/access";
import {
  appointmentStatuses,
  formatAppointmentTime,
  statusChoices,
} from "../../../../../features/admin/appointments";
import { changeAppointmentStatus } from "../../../../../features/admin/appointment-actions";
import { AdminForm } from "../../../../../features/admin/form";
import { bookingId } from "../../../../../features/booking/availability";
import { formatServicePrice } from "../../../../../features/booking/public-catalog";
import { bookingDatabase } from "../../../../../features/booking/database";

import { reviewInvitationUrl } from "../../../../../features/reviews/invitation";
import { ReviewLink } from "./review-link";

export const metadata = { title: "Картка запису" };

export default async function AppointmentPage({
  params,
}: PageProps<"/admin/appointments/[id]">) {
  const access = await requireStaff();
  const id = bookingId.safeParse((await params).id);
  if (!id.success) notFound();
  const appointment = await bookingDatabase().appointment.findFirst({
    where: { id: id.data, ...appointmentScope(access) },
    select: {
      id: true,
      startsAt: true,
      endsAt: true,
      status: true,
      durationMinutes: true,
      contactEmail: access.role === "ADMIN",
      priceMinor: true,
      currency: true,
      service: { select: { name: true } },
      barber: { select: { name: true } },
      location: { select: { name: true, timeZone: true } },
      review: { select: { id: true } },
      client: {
        select: {
          name: true,
          id: access.role === "ADMIN",
          phone: access.role === "ADMIN",
        },
      },
    },
  });
  if (!appointment) notFound();
  const now = new Date();
  const statuses = statusChoices(appointment.status, appointment.endsAt, now);

  const reviewUrl =
    appointment.status === "COMPLETED" && !appointment.review
      ? reviewInvitationUrl(appointment.id)
      : null;

  return (
    <main className="max-w-2xl space-y-4 wrap-anywhere">
      <h1 className="text-3xl font-bold">Запис №{appointment.id}</h1>
      <dl className="grid gap-3 admin-panel p-4 sm:grid-cols-2">
        <div>
          <dt>Клієнт</dt>
          <dd className="font-semibold">
            {access.role === "ADMIN" ? (
              <Link
                className="inline-flex min-h-11 items-center underline"
                href={`/admin/clients/${appointment.client.id}`}
              >
                {appointment.client.name}
              </Link>
            ) : (
              appointment.client.name
            )}
          </dd>
        </div>
        {access.role === "ADMIN" && (
          <div>
            <dt>Телефон</dt>
            <dd>
              <a className="underline" href={`tel:${appointment.client.phone}`}>
                {appointment.client.phone}
              </a>
            </dd>
          </div>
        )}
        {access.role === "ADMIN" && appointment.contactEmail && (
          <div>
            <dt>Електронна пошта</dt>
            <dd>
              <a
                className="underline"
                href={`mailto:${appointment.contactEmail}`}
              >
                {appointment.contactEmail}
              </a>
            </dd>
          </div>
        )}
        <div>
          <dt>Послуга</dt>
          <dd>
            {appointment.service.name} · {appointment.durationMinutes} хв
          </dd>
        </div>
        <div>
          <dt>Ціна</dt>
          <dd>
            {formatServicePrice(appointment.priceMinor, appointment.currency)}
          </dd>
        </div>
        <div>
          <dt>Майстер</dt>
          <dd>{appointment.barber.name}</dd>
        </div>
        <div>
          <dt>Локація</dt>
          <dd>{appointment.location.name}</dd>
        </div>
        <div>
          <dt>Початок</dt>
          <dd>
            <time
              dateTime={appointment.startsAt.toISOString()}
              data-testid="staff-appointment-start"
            >
              {formatAppointmentTime(
                appointment.startsAt,
                appointment.location.timeZone,
              )}
            </time>
          </dd>
        </div>
        <div>
          <dt>Статус</dt>
          <dd data-testid="staff-appointment-status">
            {appointmentStatuses[appointment.status]}
          </dd>
        </div>
      </dl>
      {appointment.status === "CONFIRMED" && appointment.startsAt > now && (
        <Link
          className="inline-flex min-h-11 items-center admin-secondary"
          href={`/admin/appointments/${appointment.id}/move`}
        >
          Перенести запис
        </Link>
      )}
      {reviewUrl && (
        <ReviewLink
          url={reviewUrl}
          email={access.role === "ADMIN" ? appointment.contactEmail : null}
        />
      )}
      {access.role === "ADMIN" && appointment.review && (
        <Link
          className="inline-flex min-h-11 items-center underline"
          href="/admin/reviews"
        >
          Відгук отримано · До модерації
        </Link>
      )}
      {access.role === "BARBER" && statuses.length === 1 && (
        <details className="space-y-3 admin-panel p-4">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">
            Скасувати запис
          </summary>
          <p>Запис залишиться в історії зі статусом «Скасовано».</p>
          <p>Позначити виконання або неявку можна після кінця запису.</p>
          <AdminForm
            action={changeAppointmentStatus.bind(null, appointment.id)}
            submit="Підтвердити скасування"
          >
            <input type="hidden" name="status" value="CANCELLED" />
          </AdminForm>
        </details>
      )}
      {statuses.length > 0 &&
        (access.role === "ADMIN" || statuses.length > 1) && (
          <section className="space-y-3 admin-panel p-4">
            <h2 className="text-xl font-semibold">Зміна статусу</h2>
            {statuses.length === 1 && (
              <p>
                Завершення та неявку можна позначити після запланованого кінця
                запису.
              </p>
            )}
            <AdminForm
              action={changeAppointmentStatus.bind(null, appointment.id)}
              submit="Змінити статус"
            >
              <CabinetSelect
                label="Новий статус"
                name="status"
                testId="staff-status"
                defaultValue=""
                placeholder="Обери статус"
                options={statuses.map((value) => ({
                  value,
                  label: appointmentStatuses[value],
                }))}
              />
            </AdminForm>
          </section>
        )}
    </main>
  );
}
