import { Temporal } from "@js-temporal/polyfill";
import { z } from "zod";
import { localBookingDate } from "../booking/availability";

const calendarDate = z.iso.date().refine((date) => date >= "0001-01-01");

export function parseCalendarDate(
  value: unknown,
  timeZone: string,
  now = new Date(),
) {
  const input = calendarDate.safeParse(value);
  return input.success
    ? Temporal.PlainDate.from(input.data)
    : localBookingDate(now, timeZone);
}

export const calendarViews = ["week", "month", "day"] as const;
export type CalendarView = (typeof calendarViews)[number];

export function parseCalendarView(value: unknown): CalendarView {
  return value === "month" || value === "day" ? value : "week";
}

export function calendarDates(date: Temporal.PlainDate, view: CalendarView) {
  if (view === "day") return [date];
  const first =
    view === "week"
      ? date.subtract({ days: date.dayOfWeek - 1 })
      : date.with({ day: 1 });
  return Array.from(
    { length: view === "week" ? 7 : date.daysInMonth },
    (_, index) => first.add({ days: index }),
  ).filter((day) => day.year >= 1 && day.year <= 9999);
}

export function offsetCalendarDate(
  date: Temporal.PlainDate,
  view: CalendarView,
  direction: -1 | 1,
) {
  const target = date.add(
    view === "month"
      ? { months: direction }
      : { days: direction * (view === "week" ? 7 : 1) },
  );
  return target.year >= 1 && target.year <= 9999 ? target : null;
}

type Timed<T> = { item: T; start: number; end: number };
type Positioned<T> = Timed<T> & { lane: number; lanes: number };

export function placeCalendarEvents<T>(events: Timed<T>[]): Positioned<T>[] {
  const sorted = [...events].sort((a, b) => a.start - b.start || b.end - a.end);
  const positioned: Positioned<T>[] = [];
  let laneEnds: number[] = [];
  let group: Positioned<T>[] = [];
  for (const event of sorted) {
    if (laneEnds.every((end) => end <= event.start)) {
      for (const entry of group) entry.lanes = laneEnds.length;
      laneEnds = [];
      group = [];
    }
    const available = laneEnds.findIndex((end) => end <= event.start);
    const lane = available === -1 ? laneEnds.length : available;
    laneEnds[lane] = event.end;
    const entry = { ...event, lane, lanes: 0 };
    group.push(entry);
    positioned.push(entry);
  }
  for (const entry of group) entry.lanes = laneEnds.length;
  return positioned;
}

export function calendarMinute(value: Date, timeZone: string) {
  const local = Temporal.Instant.fromEpochMilliseconds(
    value.getTime(),
  ).toZonedDateTimeISO(timeZone);
  return local.hour * 60 + local.minute + local.second / 60;
}
