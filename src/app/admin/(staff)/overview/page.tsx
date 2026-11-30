import { CabinetSelect } from "../../../../components/ui/cabinet-select";
import { DatePicker } from "../../../../components/ui/date-picker";
import type { AppointmentStatus } from "../../../../generated/booking/client";
import {
  appointmentScope,
  requireStaff,
  staffLocations,
} from "../../../../features/admin/access";
import { appointmentStatuses } from "../../../../features/admin/appointments";
import { parseCalendarDate } from "../../../../features/admin/calendar";
import { adminButton } from "../../../../features/admin/styles";
import {
  bookingId,
  localBookingDate,
} from "../../../../features/booking/availability";
import { bookingDatabase } from "../../../../features/booking/database";
import { getBookingDay } from "../../../../features/booking/slots";

export const metadata = { title: "Огляд записів" };

export default async function OverviewPage({
  searchParams,
}: PageProps<"/admin/overview">) {
  const access = await requireStaff();
  const search = await searchParams;
  const locations = await staffLocations(access);
  const locationId = bookingId.safeParse(search.locationId).data;
  const location = locations.find(({ id }) => id === locationId);
  const timeZone =
    location?.timeZone ?? locations[0]?.timeZone ?? "Europe/Kyiv";
  const now = new Date();
  const today = localBookingDate(now, timeZone);
  const from = parseCalendarDate(
    search.from ?? today.with({ day: 1 }).toString(),
    timeZone,
    now,
  );
  const to = parseCalendarDate(search.to, timeZone, now);
  const validRange = from.toString() <= to.toString();
  const locationDates = (location ? [location] : locations).map(
    ({ id, timeZone }) => ({
      locationId: id,
      startsAt: {
        gte: getBookingDay(from, timeZone).startsAt,
        lt: getBookingDay(to, timeZone).endsAt,
      },
    }),
  );
  const results =
    validRange && locationDates.length > 0
      ? await bookingDatabase().appointment.groupBy({
          by: ["status"],
          where: { ...appointmentScope(access), OR: locationDates },
          _count: { _all: true },
        })
      : [];
  const counts = new Map(
    results.map(({ status, _count }) => [status, _count._all]),
  );
  const total = results.reduce(
    (count, result) => count + result._count._all,
    0,
  );

  return (
    <main className="space-y-5">
      <h1 className="text-3xl font-bold">Огляд записів</h1>
      <form
        action="/admin/overview"
        className="grid items-end gap-3 admin-panel p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <DatePicker
          key={`from-${from}`}
          name="from"
          label="Від"
          today={today.toString()}
          defaultValue={from.toString()}
        />
        <DatePicker
          key={`to-${to}`}
          name="to"
          label="До включно"
          today={today.toString()}
          defaultValue={to.toString()}
        />
        {locations.length > 1 && (
          <CabinetSelect
            key={location?.id ?? "all"}
            label="Локація"
            name="locationId"
            defaultValue={String(location?.id ?? "")}
            options={[
              { value: "", label: "Усі локації" },
              ...locations.map(({ id, name }) => ({
                value: String(id),
                label: name,
              })),
            ]}
          />
        )}
        <button className={`${adminButton} justify-self-start`} type="submit">
          Показати
        </button>
      </form>
      {validRange ? (
        <dl className="grid grid-cols-2 gap-3 wrap-anywhere sm:grid-cols-3 lg:grid-cols-5">
          <div className="col-span-2 admin-panel p-4 sm:col-span-1">
            <dt>Усього записів</dt>
            <dd className="mt-1 text-3xl font-semibold">{total}</dd>
          </div>
          {(Object.keys(appointmentStatuses) as AppointmentStatus[]).map(
            (status) => (
              <div className="min-w-0 admin-panel p-4" key={status}>
                <dt>{appointmentStatuses[status]}</dt>
                <dd className="mt-1 text-3xl font-semibold">
                  {counts.get(status) ?? 0}
                </dd>
              </div>
            ),
          )}
        </dl>
      ) : (
        <p role="alert">Дата завершення має бути не раніше дати початку.</p>
      )}
    </main>
  );
}
