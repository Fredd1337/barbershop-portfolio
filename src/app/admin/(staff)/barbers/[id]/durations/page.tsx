import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../../../features/admin/access";
import {
  saveBarberDuration,
  saveBarberServiceAvailability,
} from "../../../../../../features/admin/catalog-actions";
import { AdminForm } from "../../../../../../features/admin/form";
import { adminField } from "../../../../../../features/admin/styles";
import { bookingId } from "../../../../../../features/booking/availability";
import { bookingDatabase } from "../../../../../../features/booking/database";

export const metadata = { title: "Послуги майстра" };

export default async function BarberDurations({
  params,
}: PageProps<"/admin/barbers/[id]/durations">) {
  await requireAdmin();
  const id = bookingId.safeParse((await params).id);
  if (!id.success) notFound();

  const db = bookingDatabase();
  const barber = await db.barber.findUnique({
    where: { id: id.data },
    select: { id: true, name: true },
  });
  if (!barber) notFound();
  const services = await db.service.findMany({
    orderBy: [{ active: "desc" }, { name: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      active: true,
      durationMinutes: true,
      excludedBarbers: {
        where: { barberId: barber.id },
        select: { barberId: true },
      },
      barberDurations: {
        where: { barberId: barber.id },
        select: { durationMinutes: true },
      },
    },
  });

  return (
    <main className="max-w-3xl space-y-4 wrap-anywhere">
      <Link
        className="inline-flex min-h-11 items-center underline"
        href="/admin/barbers"
      >
        Усі майстри
      </Link>
      <h1 className="text-3xl font-bold">{barber.name} · Тривалість послуг</h1>
      <p>
        Тут можна змінити доступність і тривалість кожної послуги майстра.
        Порожнє поле тривалості відновлює базове значення.
      </p>
      {services.length === 0 ? (
        <Link
          className="inline-flex min-h-11 items-center underline"
          href="/admin/services"
        >
          Створити послугу
        </Link>
      ) : (
        <ul className="grid gap-3">
          {services.map((service) => {
            const minutes = service.barberDurations[0]?.durationMinutes;
            return (
              <li
                key={service.id}
                className="grid min-w-0 gap-3 admin-panel p-4"
              >
                <h2 className="text-xl font-semibold">
                  {service.name}
                  {!service.active && " · Неактивна"}
                </h2>
                <p>Базова тривалість · {service.durationMinutes} хв</p>
                <AdminForm
                  action={saveBarberServiceAvailability.bind(
                    null,
                    barber.id,
                    service.id,
                  )}
                  submit="Зберегти доступність"
                >
                  <label className="flex min-h-11 items-center gap-3">
                    <input
                      key={String(service.excludedBarbers.length)}
                      name="offered"
                      type="checkbox"
                      defaultChecked={!service.excludedBarbers.length}
                      className="size-[1.125rem] shrink-0 accent-[var(--control-focus)]"
                    />
                    Доступна для запису до майстра
                  </label>
                </AdminForm>
                <AdminForm
                  action={saveBarberDuration.bind(null, barber.id, service.id)}
                  submit="Зберегти тривалість"
                >
                  <label className="grid gap-1">
                    Тривалість у цього майстра, хв
                    <input
                      className={adminField}
                      name="duration"
                      type="number"
                      min={1}
                      max={1440}
                      placeholder={String(service.durationMinutes)}
                      key={minutes ?? "default"}
                      defaultValue={minutes}
                    />
                  </label>
                </AdminForm>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
