import Link from "next/link";
import { CabinetSelect } from "../../../../components/ui/cabinet-select";
import { DatePicker } from "../../../../components/ui/date-picker";
import type { AppointmentStatus } from "../../../../generated/booking/client";
import {
  appointmentScope,
  requireStaff,
  staffLocations,
} from "../../../../features/admin/access";
import { appointmentStatuses } from "../../../../features/admin/appointments";
import {
  calendarDates,
  parseCalendarDate,
} from "../../../../features/admin/calendar";
import {
  adminButton,
  adminSecondaryButton,
} from "../../../../features/admin/styles";
import {
  bookingId,
  localBookingDate,
} from "../../../../features/booking/availability";
import { getBookingDay } from "../../../../features/booking/slots";
import { AppointmentList } from "./appointment-list";
import { overviewAppointments, overviewSummary } from "./data";

export const metadata = { title: "Огляд записів" };

const statuses = Object.keys(appointmentStatuses) as AppointmentStatus[];
const summaryCards = ["all", ...statuses] as const;
const listSize = 20;
const previewSize = 4;

export default async function OverviewPage({
  searchParams,
}: PageProps<"/admin/overview">) {
  const access = await requireStaff();
  const search = await searchParams;
  const locations = await staffLocations(access);
  const showLocationFilter = locations.length > 1;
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
  const fromDate = from.toString();
  const toDate = to.toString();
  const validRange = fromDate <= toDate;
  const selectedLocations = location ? [location] : locations;
  const scope = appointmentScope(access);
  const locationDates = selectedLocations.map(({ id, timeZone }) => ({
    locationId: id,
    startsAt: {
      gte: getBookingDay(from, timeZone).startsAt,
      lt: getBookingDay(to, timeZone).endsAt,
    },
  }));
  const rangeWhere = { ...scope, OR: locationDates };
  const attentionWhere = {
    ...scope,
    locationId: { in: selectedLocations.map(({ id }) => id) },
    status: "CONFIRMED" as const,
    endsAt: { lte: now },
  };
  const appointmentStatus = statuses.find((status) => status === search.status);
  const selected =
    search.status === "all" || search.status === "attention"
      ? search.status
      : appointmentStatus;
  const attentionSelected = selected === "attention";
  const page = bookingId.safeParse(search.page).data ?? 1;
  const skip = (page - 1) * listSize;
  const [summary, attention, details] = await Promise.all([
    validRange ? overviewSummary(rangeWhere) : null,
    attentionSelected
      ? []
      : overviewAppointments(attentionWhere, {
          take: previewSize + 1,
          order: "asc",
        }),
    attentionSelected || (validRange && selected)
      ? overviewAppointments(
          attentionSelected
            ? attentionWhere
            : { ...rangeWhere, status: appointmentStatus },
          {
            take: listSize + 1,
            skip,
            order: attentionSelected ? "asc" : "desc",
          },
        )
      : null,
  ]);

  function overviewHref({
    start = fromDate,
    end = toDate,
    status,
    pageNumber,
    section = "",
  }: {
    start?: string;
    end?: string;
    status?: typeof selected;
    pageNumber?: number;
    section?: string;
  }) {
    const query = new URLSearchParams({ from: start, to: end });
    if (location) query.set("locationId", String(location.id));
    if (status) query.set("status", status);
    if (pageNumber && pageNumber > 1) query.set("page", String(pageNumber));
    return `/admin/overview?${query}${section}`;
  }

  const week = calendarDates(today, "week");
  const quickPeriods = [
    { label: "Сьогодні", start: today.toString(), end: today.toString() },
    {
      label: "Цей тиждень",
      start: week[0].toString(),
      end: week.at(-1)!.toString(),
    },
    {
      label: "Цей місяць",
      start: today.with({ day: 1 }).toString(),
      end: today.with({ day: today.daysInMonth }).toString(),
    },
  ];
  const showLocation = showLocationFilter && !location;
  const attentionItems = attentionSelected
    ? (details ?? []).slice(0, listSize)
    : attention.slice(0, previewSize);
  const detailsTitle = appointmentStatus
    ? appointmentStatuses[appointmentStatus]
    : "Усі записи за період";

  function pagination(section: string) {
    const hasNext = (details?.length ?? 0) > listSize;
    if (page === 1 && !hasNext) return null;
    return (
      <nav
        aria-label="Сторінки записів"
        className="flex flex-wrap items-center gap-2"
      >
        {page > 1 && (
          <Link
            href={overviewHref({
              status: selected,
              pageNumber: page - 1,
              section,
            })}
            prefetch={false}
            className={adminSecondaryButton}
          >
            Попередня
          </Link>
        )}
        <span className="px-2 text-sm text-(--site-muted)">
          Сторінка {page}
        </span>
        {hasNext && (
          <Link
            href={overviewHref({
              status: selected,
              pageNumber: page + 1,
              section,
            })}
            prefetch={false}
            className={adminSecondaryButton}
          >
            Наступна
          </Link>
        )}
      </nav>
    );
  }

  return (
    <main className="space-y-5">
      <h1 className="text-3xl font-bold">Огляд записів</h1>
      <form
        action="/admin/overview"
        aria-label="Фільтр записів за періодом"
        className={`grid items-end gap-3 admin-panel p-4 ${
          showLocationFilter
            ? "md:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto]"
            : "md:grid-cols-[repeat(2,minmax(0,1fr))_auto]"
        }`}
      >
        {selected && <input type="hidden" name="status" value={selected} />}
        <nav
          aria-label="Швидкий вибір періоду"
          className="col-span-full flex flex-wrap gap-2"
        >
          {quickPeriods.map(({ label, start, end }) => {
            const active = fromDate === start && toDate === end;
            return (
              <Link
                key={label}
                href={overviewHref({ start, end, status: selected })}
                prefetch={false}
                aria-current={active ? "true" : undefined}
                className={`${adminSecondaryButton} text-sm aria-[current=true]:ring-1 aria-[current=true]:ring-(--site-accent)`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <DatePicker
          key={`from-${from}`}
          name="from"
          label="Від"
          today={today.toString()}
          defaultValue={from.toString()}
          compact
          overlay
        />
        <DatePicker
          key={`to-${to}`}
          name="to"
          label="До включно"
          today={today.toString()}
          defaultValue={to.toString()}
          compact
          overlay="end"
        />
        {showLocationFilter && (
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
        <button
          className={`${adminButton} h-[var(--form-control-min-height)] min-w-32`}
          type="submit"
        >
          Показати
        </button>
      </form>
      {summary ? (
        <ul
          aria-label="Записи за статусами"
          className="grid grid-cols-2 gap-3 wrap-anywhere sm:grid-cols-3 lg:grid-cols-5"
        >
          {summaryCards.map((status) => (
            <li
              key={status}
              className={
                status === "all" ? "col-span-2 sm:col-span-1" : "min-w-0"
              }
            >
              <Link
                href={overviewHref({ status, section: "#overview-results" })}
                prefetch={false}
                aria-current={selected === status ? "true" : undefined}
                className="relative block h-full admin-panel p-4 pe-8 hover:ring-1 hover:ring-(--site-accent) aria-[current=true]:ring-1 aria-[current=true]:ring-(--site-accent)"
              >
                <span className="block text-sm text-(--site-muted)">
                  {status === "all"
                    ? "Усього записів"
                    : appointmentStatuses[status]}
                </span>
                <span
                  className={`mt-1 block text-3xl font-semibold tabular-nums ${status === "all" ? "text-(--site-accent)" : ""}`}
                >
                  {status === "all" ? summary.total : summary.counts[status]}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute end-3 top-4 text-lg leading-none text-(--site-muted)"
                >
                  ›
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p role="alert">Дата завершення має бути не раніше дати початку.</p>
      )}
      {details && !attentionSelected && (
        <section
          id="overview-results"
          aria-labelledby="overview-results-title"
          className="scroll-mt-4 space-y-3 admin-panel p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <h2 id="overview-results-title" className="text-2xl">
              {detailsTitle}
            </h2>
            <Link
              href={overviewHref({})}
              className="inline-flex min-h-11 items-center underline"
            >
              Закрити список
            </Link>
          </div>
          {details.length ? (
            <AppointmentList
              appointments={details.slice(0, listSize)}
              showLocation={showLocation}
              showStatus={!appointmentStatus}
            />
          ) : (
            <p className="text-(--site-muted)">
              Записів за цим фільтром немає.
            </p>
          )}
          {pagination("#overview-results")}
        </section>
      )}
      <section
        id="overview-attention"
        aria-labelledby="overview-attention-title"
        className="scroll-mt-4 space-y-3 admin-panel p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h2 id="overview-attention-title" className="text-2xl">
            Потребують уваги
          </h2>
          {attentionSelected && (
            <Link
              href={overviewHref({ section: "#overview-attention" })}
              className="inline-flex min-h-11 items-center underline"
            >
              Згорнути список
            </Link>
          )}
        </div>
        <p className="text-sm text-(--site-muted)">
          Підтверджені записи, час яких уже минув, за всі дати.
        </p>
        {attentionItems.length ? (
          <AppointmentList
            appointments={attentionItems}
            showLocation={showLocation}
            showStatus={false}
          />
        ) : (
          <p className="text-(--site-muted)">
            {attentionSelected && page > 1
              ? "На цій сторінці записів немає."
              : "Немає записів, що потребують уваги."}
          </p>
        )}
        {attentionSelected
          ? pagination("#overview-attention")
          : attention.length > previewSize && (
              <Link
                href={overviewHref({
                  status: "attention",
                  section: "#overview-attention",
                })}
                className={adminSecondaryButton}
              >
                Показати всі
              </Link>
            )}
      </section>
      {summary && (
        <section aria-labelledby="overview-barbers-title" className="space-y-3">
          <h2 id="overview-barbers-title" className="text-2xl">
            Підсумок за майстрами
          </h2>
          {summary.barbers.length ? (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {summary.barbers.map(({ id, name, counts }) => (
                <li
                  key={id}
                  className="min-w-0 space-y-3 admin-panel p-4 wrap-anywhere"
                >
                  <h3 className="font-semibold">{name}</h3>
                  <dl className="grid grid-cols-3 gap-2">
                    <div>
                      <dt className="text-sm text-(--site-muted)">Виконано</dt>
                      <dd className="text-xl font-semibold tabular-nums">
                        {counts.COMPLETED}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-(--site-muted)">Скасовано</dt>
                      <dd className="text-xl font-semibold tabular-nums">
                        {counts.CANCELLED}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm text-(--site-muted)">Неявки</dt>
                      <dd className="text-xl font-semibold tabular-nums">
                        {counts.NO_SHOW}
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-(--site-muted)">За цей період записів немає.</p>
          )}
        </section>
      )}
    </main>
  );
}
