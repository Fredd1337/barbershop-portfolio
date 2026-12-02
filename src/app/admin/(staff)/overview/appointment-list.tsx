import Link from "next/link";
import {
  appointmentStatuses,
  formatAppointmentTime,
} from "../../../../features/admin/appointments";
import type { overviewAppointments } from "./data";

export function AppointmentList({
  appointments,
  showLocation,
  showStatus,
}: {
  appointments: Awaited<ReturnType<typeof overviewAppointments>>;
  showLocation: boolean;
  showStatus: boolean;
}) {
  return (
    <ul className="divide-y divide-(--site-line)">
      {appointments.map((appointment) => (
        <li key={appointment.id}>
          <Link
            prefetch={false}
            href={`/admin/appointments/${appointment.id}`}
            className="grid min-h-11 gap-x-4 gap-y-1 rounded-sm px-3 py-3 wrap-anywhere hover:bg-(--control-active-background) sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
          >
            <div>
              <p className="font-semibold">{appointment.client.name}</p>
              <p className="text-sm text-(--site-muted)">
                {appointment.service.name} · {appointment.barber.name}
                {showLocation && ` · ${appointment.location.name}`}
              </p>
            </div>
            <div className="text-sm sm:text-end">
              <time dateTime={appointment.startsAt.toISOString()}>
                {formatAppointmentTime(
                  appointment.startsAt,
                  appointment.location.timeZone,
                )}
              </time>
              {showStatus && (
                <p className="text-(--site-muted)">
                  {appointmentStatuses[appointment.status]}
                </p>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
