import type { Temporal } from "@js-temporal/polyfill";
import Link from "next/link";
import { appointmentStatuses } from "../../../features/admin/appointments";
import {
  calendarMinute,
  placeCalendarEvents,
} from "../../../features/admin/calendar";
import type { AppointmentStatus } from "../../../generated/booking/client";
import styles from "./calendar.module.css";

type Barber = { id: number; name: string };
export type CalendarItem = {
  key: string;
  startsAt: Date;
  endsAt: Date;
  barber: Barber;
} & (
  | {
      id: number;
      status: AppointmentStatus;
      client: { name: string };
      service: { name: string };
    }
  | { id?: never }
);
export type CalendarDay = {
  date: Temporal.PlainDate;
  startsAt: Date;
  endsAt: Date;
  items: CalendarItem[];
};
type Settings = {
  dayHref: (date: Temporal.PlainDate) => string;
  today: string;
  timeZone: string;
};

const palette = [
  "#ecb77e",
  "#9dd8bb",
  "#d3b3e6",
  "#95c7ec",
  "#f2a899",
  "#c8d393",
];
const weekdayShort = new Intl.DateTimeFormat("uk-UA", {
  weekday: "short",
  timeZone: "UTC",
});
const fullDate = new Intl.DateTimeFormat("uk-UA", {
  dateStyle: "full",
  timeZone: "UTC",
});

function dateForLabel(date: Temporal.PlainDate) {
  return new Date(`${date}T12:00:00.000Z`);
}

export function calendarDayLabel(day: CalendarDay) {
  return fullDate.format(dateForLabel(day.date));
}

function minuteLabel(minute: number) {
  const hours = String(Math.floor(minute / 60)).padStart(2, "0");
  const minutes = String(Math.floor(minute % 60)).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function interval(item: CalendarItem, day: CalendarDay, timeZone: string) {
  const start =
    item.startsAt <= day.startsAt ? 0 : calendarMinute(item.startsAt, timeZone);
  const end =
    item.endsAt >= day.endsAt ? 1440 : calendarMinute(item.endsAt, timeZone);
  return {
    start,
    end:
      end > start
        ? end
        : Math.min(
            1440,
            start + (item.endsAt.getTime() - item.startsAt.getTime()) / 60_000,
          ),
  };
}

function itemTime(item: CalendarItem, day: CalendarDay, timeZone: string) {
  const { start, end } = interval(item, day, timeZone);
  return start === 0 && end === 1440
    ? "Увесь день"
    : `${minuteLabel(start)}–${minuteLabel(end)}`;
}

function isAllDay(item: CalendarItem, day: CalendarDay) {
  return item.startsAt <= day.startsAt && item.endsAt >= day.endsAt;
}

function ItemCard({
  item,
  day,
  timeZone,
  compact = false,
  timelineMinutes,
}: {
  item: CalendarItem;
  day: CalendarDay;
  timeZone: string;
  compact?: boolean;
  timelineMinutes?: number;
}) {
  const booking = item.id !== undefined ? item : undefined;
  const time = itemTime(item, day, timeZone);
  const title = booking?.client.name ?? "Зайнято в Google Calendar";
  const details = booking
    ? `${booking.service.name} · ${item.barber.name}`
    : item.barber.name;
  const status = booking
    ? appointmentStatuses[booking.status]
    : "Час заблоковано";
  const label = `${time} · ${title} · ${details} · ${status}`;
  const timeline = timelineMinutes !== undefined;
  const short = timeline && timelineMinutes < 30;
  const className = `${styles.event} ${compact ? styles.compact : styles.full}${timeline ? ` ${styles.timelineEvent}` : ""}${short ? ` ${styles.shortEvent}` : ""}`;
  const style = {
    "--event-accent": booking
      ? palette[(item.barber.id - 1) % palette.length]
      : "#b2a393",
  } as React.CSSProperties;
  const content = timeline ? (
    <>
      <span className={styles.eventTime}>{time}</span>
      <span className={styles.eventTitle}>{title}</span>
      {timelineMinutes >= 45 && (
        <span className={styles.eventDetails}>
          {booking ? `${item.barber.name} · ${booking.service.name}` : details}
        </span>
      )}
    </>
  ) : (
    <>
      <span className={styles.eventTitle}>
        {compact ? `${time.split("–")[0]} · ` : ""}
        {title}
      </span>
      <span className={styles.eventDetails}>
        {compact && booking
          ? `${item.barber.name} · ${booking.service.name}`
          : details}
      </span>
      {compact ? null : (
        <span className={styles.eventStatus}>
          {time} · {status}
        </span>
      )}
    </>
  );

  return booking ? (
    <Link
      href={`/admin/appointments/${booking.id}`}
      className={className}
      style={style}
      title={label}
      aria-label={compact ? label : undefined}
      data-status={booking.status}
      data-testid="staff-calendar-appointment"
    >
      {content}
    </Link>
  ) : (
    <div className={className} style={style} title={label} data-status="busy">
      {content}
    </div>
  );
}

export function CalendarAgenda({
  day,
  timeZone,
}: {
  day: CalendarDay;
  timeZone: string;
}) {
  return day.items.length ? (
    <ol className={styles.agenda}>
      {day.items.map((item) => (
        <li key={item.key}>
          <ItemCard item={item} day={day} timeZone={timeZone} />
        </li>
      ))}
    </ol>
  ) : (
    <p className={styles.empty}>Записів на цей день немає.</p>
  );
}

function DayLink({
  day,
  dayHref,
  today,
  short = false,
}: Settings & { day: CalendarDay; short?: boolean }) {
  return (
    <Link
      href={dayHref(day.date)}
      aria-current={day.date.toString() === today ? "date" : undefined}
      aria-label={`${calendarDayLabel(day)} · Подій: ${day.items.length}`}
    >
      {short && <span>{weekdayShort.format(dateForLabel(day.date))}</span>}
      <strong>{day.date.day}</strong>
    </Link>
  );
}

export function WeekCalendar({
  days,
  selected,
  mobileDayHref,
  ...settings
}: Settings & {
  days: CalendarDay[];
  selected: CalendarDay;
  mobileDayHref: Settings["dayHref"];
}) {
  const dayIntervals = days.map((day) =>
    day.items
      .filter((item) => !isAllDay(item, day))
      .map((item) => ({ item, ...interval(item, day, settings.timeZone) })),
  );
  const displayed = dayIntervals.flat();
  const firstHour = Math.floor(
    Math.min(9 * 60, ...displayed.map((item) => item.start)) / 60,
  );
  const lastHour = Math.max(
    21,
    Math.ceil(Math.max(0, ...displayed.map((item) => item.end)) / 60),
  );
  const hours = Array.from(
    { length: lastHour - firstHour },
    (_, index) => firstHour + index,
  );
  const height = hours.length * 60;
  const weekStyle = {
    "--calendar-height": `${height}px`,
    "--calendar-days": days.length,
  } as React.CSSProperties;
  const hasAllDay = days.some((day) =>
    day.items.some((item) => isAllDay(item, day)),
  );

  return (
    <>
      <div
        className={styles.weekViewport}
        style={weekStyle}
        role="region"
        aria-label="Тижнева сітка годин"
        tabIndex={0}
      >
        <div className={styles.weekHeading}>
          <div className={styles.hourHeading}>
            {settings.timeZone.split("/").at(-1)}
          </div>
          {days.map((day) => (
            <div key={day.date.toString()} className={styles.weekHeadingDay}>
              <DayLink day={day} short {...settings} />
              {hasAllDay && (
                <div className={styles.allDay}>
                  {day.items
                    .filter((item) => isAllDay(item, day))
                    .map((item) => (
                      <ItemCard
                        key={item.key}
                        item={item}
                        day={day}
                        timeZone={settings.timeZone}
                        compact
                      />
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className={styles.weekTimeline}>
          <div aria-hidden="true" className={styles.hours}>
            {hours.map((hour) => (
              <div key={hour}>{minuteLabel(hour * 60)}</div>
            ))}
          </div>
          {days.map((day, index) => (
            <div
              className={styles.weekDay}
              key={day.date.toString()}
              role="group"
              aria-label={calendarDayLabel(day)}
              data-today={day.date.toString() === settings.today}
            >
              {placeCalendarEvents(dayIntervals[index]).map(
                ({ item, start, end, lane, lanes }) => (
                  <div
                    key={item.key}
                    className={styles.weekEvent}
                    style={{
                      top: start - firstHour * 60,
                      height: end - start,
                      insetInlineStart: `${(100 * lane) / lanes}%`,
                      width: `${100 / lanes}%`,
                    }}
                  >
                    <ItemCard
                      item={item}
                      day={day}
                      timeZone={settings.timeZone}
                      compact
                      timelineMinutes={end - start}
                    />
                  </div>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.weekMobile}>
        <nav className={styles.mobileDays} aria-label="Дні тижня">
          {days.map((day) => (
            <Link
              key={day.date.toString()}
              href={mobileDayHref(day.date)}
              aria-current={day.date.equals(selected.date) ? "date" : undefined}
              aria-label={`${calendarDayLabel(day)} · Подій: ${day.items.length}`}
            >
              <span>{weekdayShort.format(dateForLabel(day.date))}</span>
              <strong>{day.date.day}</strong>
              <small>{day.items.length || "–"}</small>
            </Link>
          ))}
        </nav>
        <section aria-label={calendarDayLabel(selected)}>
          <h3 className={styles.agendaTitle}>{calendarDayLabel(selected)}</h3>
          <CalendarAgenda day={selected} timeZone={settings.timeZone} />
        </section>
      </div>
    </>
  );
}

const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"];

export function MonthCalendar({
  days,
  ...settings
}: Settings & { days: CalendarDay[] }) {
  return (
    <section className={styles.month} aria-label="Місячна сітка">
      <div className={styles.monthGrid} aria-hidden="true">
        {weekdays.map((weekday) => (
          <div key={weekday} className={styles.monthWeekday}>
            {weekday}
          </div>
        ))}
      </div>
      <div className={styles.monthGrid}>
        {days.map((day, index) => (
          <div
            key={day.date.toString()}
            className={styles.monthDay}
            data-today={day.date.toString() === settings.today}
            style={
              index === 0 ? { gridColumnStart: day.date.dayOfWeek } : undefined
            }
          >
            <div className={styles.monthDate}>
              <DayLink day={day} {...settings} />
              {day.items.length > 0 && (
                <span className={styles.count} aria-hidden="true">
                  {day.items.length}
                </span>
              )}
            </div>
            <div className={styles.monthEvents}>
              {day.items.slice(0, 2).map((item) => (
                <ItemCard
                  key={item.key}
                  item={item}
                  day={day}
                  timeZone={settings.timeZone}
                  compact
                />
              ))}
              {day.items.length > 2 && (
                <Link href={settings.dayHref(day.date)} className={styles.more}>
                  Ще {day.items.length - 2}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
