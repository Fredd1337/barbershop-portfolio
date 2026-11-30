import type { ScheduleException } from "../../../../generated/booking/client";
import Link from "next/link";
import { CabinetSelect } from "../../../../components/ui/cabinet-select";
import { requireStaff } from "../../../../features/admin/access";
import { formatAppointmentTime } from "../../../../features/admin/appointments";
import { AdminForm } from "../../../../features/admin/form";
import {
  localDateTime,
  timeLabel,
  weekdays,
  weekdayHoursKey,
} from "../../../../features/admin/schedule";
import { changeException } from "../../../../features/admin/schedule-actions";
import { adminSecondaryButton } from "../../../../features/admin/styles";
import { bookingId } from "../../../../features/booking/availability";
import { bookingDatabase } from "../../../../features/booking/database";
import { ScheduleDateTime } from "./schedule-date-time";
import { ScheduleBarberSelect } from "./schedule-barber-select";
import { WeeklyDayEditor } from "./weekly-day-editor";
import styles from "./schedule.module.css";

export const metadata = { title: "Графік майстрів" };

const kinds = { BLOCK: "Вихідний або перерва", OPEN: "Додаткові години" };

function ExceptionForm({
  barberId,
  timeZone,
  exception,
}: {
  barberId: number;
  timeZone: string;
  exception?: ScheduleException;
}) {
  const today = localDateTime(new Date(), timeZone).slice(0, 10);
  const start = exception ? localDateTime(exception.startsAt, timeZone) : "";
  const end = exception ? localDateTime(exception.endsAt, timeZone) : "";
  return (
    <AdminForm
      action={changeException.bind(null, barberId, exception?.id ?? null)}
      submit={exception ? "Зберегти виняток" : "Додати виняток"}
    >
      <CabinetSelect
        key={exception?.kind ?? "BLOCK"}
        label="Тип"
        name="kind"
        defaultValue={exception?.kind ?? "BLOCK"}
        options={Object.entries(kinds).map(([value, label]) => ({
          value,
          label,
        }))}
      />
      <ScheduleDateTime
        key={`start-${start}`}
        name="start"
        dateLabel="Дата початку"
        timeLabel="Час початку"
        today={today}
        initialValue={start}
      />
      <ScheduleDateTime
        key={`end-${end}`}
        name="end"
        dateLabel="Дата завершення"
        timeLabel="Час завершення"
        today={today}
        initialValue={end}
      />
    </AdminForm>
  );
}

export default async function SchedulePage({
  searchParams,
}: PageProps<"/admin/schedule">) {
  const access = await requireStaff();
  const db = bookingDatabase();
  const canEdit = access.role === "ADMIN";
  const options = canEdit
    ? await db.barber.findMany({
        orderBy: [{ active: "desc" }, { name: "asc" }, { id: "asc" }],
        select: { id: true, name: true, active: true },
      })
    : [];
  const query = await searchParams;
  const showExceptions = query.tab === "exceptions";
  const requested = bookingId.safeParse(query.barberId).data;
  const selectedId =
    access.role === "BARBER"
      ? access.barberId
      : (options.find(({ id }) => id === requested) ?? options[0])?.id;
  const barber =
    selectedId === undefined
      ? null
      : await db.barber.findUnique({
          where: { id: selectedId },
          select: {
            id: true,
            name: true,
            location: { select: { name: true, timeZone: true } },
            workingHours: {
              orderBy: [
                { isoWeekday: "asc" },
                { startMinute: "asc" },
                { endMinute: "asc" },
              ],
              select: { isoWeekday: true, startMinute: true, endMinute: true },
            },
            exceptions: {
              where: { endsAt: { gt: new Date() } },
              orderBy: { startsAt: "asc" },
            },
          },
        });
  const weeklyHref =
    canEdit && barber
      ? `/admin/schedule?barberId=${barber.id}`
      : "/admin/schedule";
  const exceptionHref =
    weeklyHref + (canEdit && barber ? "&" : "?") + "tab=exceptions";
  const expected = barber
    ? weekdays.map((_, index) =>
        weekdayHoursKey(barber.workingHours, index + 1),
      )
    : [];

  return (
    <main className={`${styles.schedule} max-w-3xl space-y-5`}>
      <h1 className="text-3xl">Графік майстрів</h1>
      {canEdit && barber && (
        <div className="admin-panel p-4 sm:max-w-sm">
          <ScheduleBarberSelect
            selectedId={barber.id}
            exceptions={showExceptions}
            options={options.map(({ id, name, active }) => ({
              value: String(id),
              label: active ? name : `${name} · Неактивний`,
            }))}
          />
        </div>
      )}
      {!barber ? (
        <p>Майстрів поки немає.</p>
      ) : (
        <section
          className="admin-panel grid min-w-0 gap-4 p-4 wrap-anywhere sm:p-5"
          key={barber.id}
        >
          <div>
            <h2 className="text-xl">{barber.name}</h2>
            <p className="mt-1 text-sm text-[var(--site-muted)]">
              {barber.location.name} · {barber.location.timeZone}
            </p>
          </div>
          <nav className={styles.tabs} aria-label="Розділи графіка">
            <Link
              className={adminSecondaryButton}
              aria-current={!showExceptions ? "page" : undefined}
              href={weeklyHref}
              scroll={false}
            >
              Тижневий графік
            </Link>
            <Link
              className={adminSecondaryButton}
              aria-current={showExceptions ? "page" : undefined}
              href={exceptionHref}
              scroll={false}
            >
              Винятки за датами
            </Link>
          </nav>
          {showExceptions ? (
            <div className="grid gap-3">
              {canEdit && (
                <details className={styles.exception}>
                  <summary>Новий виняток</summary>
                  <ExceptionForm
                    barberId={barber.id}
                    timeZone={barber.location.timeZone}
                  />
                </details>
              )}
              {barber.exceptions.length === 0 && (
                <p>Майбутніх винятків немає.</p>
              )}
              {barber.exceptions.map((exception) => {
                const dateRange = `${formatAppointmentTime(exception.startsAt, barber.location.timeZone)} – ${formatAppointmentTime(exception.endsAt, barber.location.timeZone)}`;
                return canEdit ? (
                  <details className={styles.exception} key={exception.id}>
                    <summary>
                      {kinds[exception.kind]}
                      <span>{dateRange}</span>
                    </summary>
                    <ExceptionForm
                      barberId={barber.id}
                      timeZone={barber.location.timeZone}
                      exception={exception}
                    />
                    <div className="mt-3">
                      <AdminForm
                        action={changeException.bind(
                          null,
                          barber.id,
                          exception.id,
                        )}
                        submit="Видалити виняток"
                      >
                        <input type="hidden" name="operation" value="remove" />
                      </AdminForm>
                    </div>
                  </details>
                ) : (
                  <p key={exception.id}>
                    {kinds[exception.kind]} · {dateRange}
                  </p>
                );
              })}
            </div>
          ) : (
            <ul className={styles.week} aria-label="Дні тижня">
              {weekdays.map((day, index) => {
                const weekday = index + 1;
                const hours = barber.workingHours.filter(
                  ({ isoWeekday }) => isoWeekday === weekday,
                );
                const label = (
                  <>
                    <span className={styles.weekday}>{day}</span>
                    <span className={styles.ranges}>
                      {hours.length ? (
                        hours.map(({ startMinute, endMinute }) => (
                          <span key={startMinute}>
                            {timeLabel(startMinute)}–{timeLabel(endMinute)}
                          </span>
                        ))
                      ) : (
                        <span className={styles.dayOff}>Вихідний</span>
                      )}
                    </span>
                  </>
                );
                return (
                  <li key={weekday}>
                    {canEdit ? (
                      <details name="weekly-schedule">
                        <summary className={styles.dayRow}>
                          {label}
                          <span className={styles.edit}>
                            {hours.length ? "Редагувати" : "Додати години"}
                          </span>
                        </summary>
                        <div className={styles.editor}>
                          <WeeklyDayEditor
                            barberId={barber.id}
                            weekday={weekday}
                            hours={hours}
                            expected={expected}
                          />
                        </div>
                      </details>
                    ) : (
                      <div className={styles.dayRow}>{label}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}
