import { Temporal } from "@js-temporal/polyfill";
import { describe, expect, it } from "vitest";
import {
  calendarDates,
  offsetCalendarDate,
  parseCalendarView,
  placeCalendarEvents,
} from "./calendar";

describe("admin calendar ranges", () => {
  it("defaults to a Monday–Sunday week across a month boundary", () => {
    const date = Temporal.PlainDate.from("2026-12-01");
    const dates = calendarDates(date, parseCalendarView(undefined));
    expect(dates.map(String)).toEqual([
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ]);
  });

  it("navigates to the correct month and handles leap days", () => {
    const date = Temporal.PlainDate.from("2028-01-31");
    const next = offsetCalendarDate(date, "month", 1)!;
    expect(next.toString()).toBe("2028-02-29");
    expect(calendarDates(next, "month").map(String).at(0)).toBe("2028-02-01");
    expect(calendarDates(next, "month")).toHaveLength(29);
  });

  it("gives overlapping events separate lanes and reuses lanes at their boundary", () => {
    expect(
      placeCalendarEvents([
        { item: "first", start: 600, end: 660 },
        { item: "parallel", start: 615, end: 700 },
        { item: "back-to-back", start: 660, end: 705 },
        { item: "later", start: 705, end: 750 },
      ]).map(({ item, lane, lanes }) => [item, lane, lanes]),
    ).toEqual([
      ["first", 0, 2],
      ["parallel", 1, 2],
      ["back-to-back", 0, 2],
      ["later", 0, 1],
    ]);
  });
});
