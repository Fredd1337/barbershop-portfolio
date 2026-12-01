import Link from "next/link";
import { CabinetSelect } from "../../components/ui/cabinet-select";
import { DatePicker } from "../../components/ui/date-picker";
import { addAppointment, moveAppointment } from "./appointment-actions";
import { formatAppointmentTime } from "./appointments";
import { parseCalendarDate } from "./calendar";
import { AdminForm } from "./form";
import { adminButton, adminField } from "./styles";
import {
  bookingDateRange,
  bookingId,
  getAvailability,
} from "../booking/availability";
import { bookingDatabase } from "../booking/database";
import { BookingError } from "../booking/http";
import { formatDuration } from "../booking/duration";

type Search = Record<string, string | string[] | undefined>;
type Existing = {
  id: number;
  locationId: number;
  serviceId: number;
  barberId: number;
  startsAt: Date;
  durationMinutes: number;
  service: { name: string };
};

export async function AppointmentEditor({
  search,
  existing,
  ownerBarberId,
}: {
  search: Search;
  existing?: Existing;
  ownerBarberId?: number;
}) {
  const action = existing
    ? `/admin/appointments/${existing.id}/move`
    : "/admin/appointments/new";
  const db = bookingDatabase();
  const [locations, services] = await Promise.all([
    db.location.findMany({
      where: { active: true, ...(existing && { id: existing.locationId }) },
      orderBy: [{ name: "asc" }, { id: "asc" }],
      select: { id: true, name: true, timeZone: true },
    }),
    existing
      ? [{ id: existing.serviceId, name: existing.service.name }]
      : db.service.findMany({
          where: { active: true },
          orderBy: [{ name: "asc" }, { id: "asc" }],
          select: { id: true, name: true },
        }),
  ]);
  const requestedLocation = bookingId.safeParse(search.locationId).data;
  const location =
    locations.find(({ id }) => id === requestedLocation) ?? locations[0];
  const requestedService = bookingId.safeParse(search.serviceId).data;
  const service =
    services.find(({ id }) => id === requestedService) ?? services[0];
  if (!location || !service)
    return <p>Для запису потрібна активна локація та послуга.</p>;

  const barbers = await db.barber.findMany({
    where: {
      locationId: location.id,
      active: true,
      id: ownerBarberId,
      OR: [
        { disabledServices: { none: { serviceId: service.id } } },
        ...(existing ? [{ id: existing.barberId }] : []),
      ],
    },
    orderBy: [{ name: "asc" }, { id: "asc" }],
    select: { id: true, name: true },
  });
  const requestedBarber =
    search.barberId === undefined
      ? existing?.barberId
      : bookingId.safeParse(search.barberId).data;
  const barberId =
    ownerBarberId ?? barbers.find(({ id }) => id === requestedBarber)?.id;
  const now = new Date();
  const range = bookingDateRange(now, location.timeZone);
  const today = range.minDate.toString();
  const maxDate = range.maxDate.toString();
  const candidate = parseCalendarDate(
    search.date,
    location.timeZone,
    existing?.startsAt ?? now,
  ).toString();
  const date = candidate >= today && candidate <= maxDate ? candidate : today;
  const selection = {
    locationId: location.id,
    serviceId: service.id,
    barberId: ownerBarberId ?? requestedBarber,
    date,
  };

  let slots: Awaited<ReturnType<typeof getAvailability>>["slots"] = [];
  let error: string | undefined;
  try {
    ({ slots } = await getAvailability(db, selection, now, existing));
  } catch (failure) {
    if (!(failure instanceof BookingError)) throw failure;
    error = failure.message;
  }
  const uniqueSlots = new Map<string, (typeof slots)[number]>();
  for (const slot of slots) {
    const key = slot.startsAt.toISOString();
    if (!uniqueSlots.has(key)) uniqueSlots.set(key, slot);
  }
  const time = new Intl.DateTimeFormat("uk-UA", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: location.timeZone,
    timeZoneName: "shortOffset",
  });

  return (
    <div className="max-w-2xl space-y-5">
      {existing && (
        <p>
          Поточний час ·{" "}
          {formatAppointmentTime(existing.startsAt, location.timeZone)}
        </p>
      )}
      <form
        action={action}
        className="grid gap-3 admin-panel p-4 sm:grid-cols-2"
      >
        {existing ? (
          <p className="wrap-anywhere">{location.name}</p>
        ) : (
          <CabinetSelect
            key={`locationId-${location.id}`}
            label="Локація"
            name="locationId"
            defaultValue={String(location.id)}
            options={locations.map(({ id, name }) => ({
              value: String(id),
              label: name,
            }))}
          />
        )}
        {existing ? (
          <p className="wrap-anywhere">
            {service.name} · {existing.durationMinutes} хв
          </p>
        ) : (
          <CabinetSelect
            key={`serviceId-${service.id}`}
            label="Послуга"
            name="serviceId"
            defaultValue={String(service.id)}
            options={services.map(({ id, name }) => ({
              value: String(id),
              label: name,
            }))}
          />
        )}
        {ownerBarberId === undefined ? (
          <CabinetSelect
            key={`barberId-${barberId ?? ""}`}
            label="Майстер"
            name="barberId"
            defaultValue={String(barberId ?? "")}
            options={[
              { value: "", label: "Будь-який вільний" },
              ...barbers.map(({ id, name }) => ({
                value: String(id),
                label: name,
              })),
            ]}
          />
        ) : (
          <p className="wrap-anywhere">{barbers[0]?.name}</p>
        )}
        <DatePicker
          key={date}
          name="date"
          today={today}
          defaultValue={date}
          minDate={today}
          maxDate={maxDate}
        />
        <button type="submit" className={`${adminButton} justify-self-start`}>
          Показати вільний час
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      <h2 className="text-xl font-semibold">Вільний час · {date}</h2>
      {slots.length === 0 ? (
        <p>На цю дату вільних годин немає.</p>
      ) : (
        <div className="admin-panel p-4" key={JSON.stringify(selection)}>
          <AdminForm
            action={
              existing
                ? moveAppointment.bind(null, existing.id, selection)
                : addAppointment.bind(null, selection)
            }
            submit={existing ? "Перенести запис" : "Створити запис"}
          >
            <CabinetSelect
              label="Час"
              name="slot"
              testId="staff-slot"
              defaultValue=""
              placeholder="Обери вільну годину"
              options={[...uniqueSlots].map(([value, slot]) => ({
                value,
                label: `${time.format(slot.startsAt)} · ${slot.barber.name} · ${formatDuration(slot.durationMinutes)}`,
              }))}
            />
            {!existing && (
              <>
                <label className="grid gap-1">
                  Ім’я клієнта
                  <input
                    className={adminField}
                    name="name"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="off"
                  />
                </label>
                <label className="grid gap-1">
                  Телефон клієнта
                  <input
                    className={adminField}
                    name="phone"
                    type="tel"
                    required
                    maxLength={40}
                    autoComplete="off"
                  />
                </label>
              </>
            )}
          </AdminForm>
        </div>
      )}
      <Link
        className="inline-flex min-h-11 items-center underline"
        href={existing ? `/admin/appointments/${existing.id}` : "/admin"}
      >
        {existing ? "До картки запису" : "До календаря"}
      </Link>
    </div>
  );
}
