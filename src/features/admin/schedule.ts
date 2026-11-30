import { Temporal } from "@js-temporal/polyfill";

export const weekdays = [
  "Понеділок",
  "Вівторок",
  "Середа",
  "Четвер",
  "П’ятниця",
  "Субота",
  "Неділя",
];

export type WeeklyInterval = {
  isoWeekday: number;
  startMinute: number;
  endMinute: number;
};

export function weekdayHoursKey(hours: WeeklyInterval[], weekday: number) {
  return hours
    .filter(({ isoWeekday }) => isoWeekday === weekday)
    .map(({ startMinute, endMinute }) => `${startMinute}-${endMinute}`)
    .join(",");
}

export function timeLabel(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function normalizeTime(value: string) {
  return /^\d{4}$/.test(value)
    ? `${value.slice(0, 2)}:${value.slice(2)}`
    : value;
}

export function localDateTime(date: Date, timeZone: string) {
  return Temporal.Instant.fromEpochMilliseconds(date.getTime())
    .toZonedDateTimeISO(timeZone)
    .toPlainDateTime()
    .toString({ smallestUnit: "minute" });
}

export function zonedDateTime(value: string, timeZone: string) {
  return new Date(
    Temporal.PlainDateTime.from(value).toZonedDateTime(timeZone, {
      disambiguation: "reject",
    }).epochMilliseconds,
  );
}
