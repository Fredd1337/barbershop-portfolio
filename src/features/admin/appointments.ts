import type { AppointmentStatus } from "../../generated/booking/client";

export const appointmentStatuses = {
  CONFIRMED: "Підтверджено",
  COMPLETED: "Виконано",
  CANCELLED: "Скасовано",
  NO_SHOW: "Не з’явився",
};

export function formatAppointmentTime(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("uk-UA", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(date);
}

export const finalStatuses = ["CANCELLED", "COMPLETED", "NO_SHOW"] as const;

export function statusChoices(
  status: AppointmentStatus,
  endsAt: Date,
  now: Date,
) {
  if (status !== "CONFIRMED") return [];
  return finalStatuses.filter((next) => next === "CANCELLED" || endsAt <= now);
}
