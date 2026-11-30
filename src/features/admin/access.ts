import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { Prisma } from "../../generated/booking/client";
import { bookingDatabase } from "../booking/database";
import { getStaffSession } from "./auth";

type StaffAccess = { role: "ADMIN" } | { role: "BARBER"; barberId: number };

export const getStaffAccess = cache(async (): Promise<StaffAccess | null> => {
  const session = await getStaffSession();
  if (!session) return null;
  if (session.user.role === "ADMIN") return { role: "ADMIN" };

  const user = await bookingDatabase().user.findUnique({
    where: { id: session.user.id, role: "BARBER" },
    select: { barber: { select: { id: true, active: true } } },
  });
  return user?.barber?.active
    ? { role: "BARBER", barberId: user.barber.id }
    : null;
});

export async function requireStaff() {
  const access = await getStaffAccess();
  if (!access) redirect("/admin/login");
  return access;
}

export async function requireAdmin() {
  if ((await requireStaff()).role !== "ADMIN") notFound();
}

export function appointmentScope(
  access: StaffAccess,
): Prisma.AppointmentWhereInput {
  return access.role === "BARBER" ? { barberId: access.barberId } : {};
}

export function staffLocations(access: StaffAccess) {
  return bookingDatabase().location.findMany({
    where:
      access.role === "BARBER"
        ? { barbers: { some: { id: access.barberId } } }
        : {},
    orderBy: [{ active: "desc" }, { name: "asc" }, { id: "asc" }],
    select: { id: true, name: true, timeZone: true },
  });
}

export function canManageBarberPhoto(
  access: StaffAccess | null,
  barberId: number,
) {
  return (
    access?.role === "ADMIN" ||
    (access?.role === "BARBER" && access.barberId === barberId)
  );
}
