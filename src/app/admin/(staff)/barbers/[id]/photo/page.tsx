import Link from "next/link";
import { notFound } from "next/navigation";
import {
  canManageBarberPhoto,
  requireStaff,
} from "../../../../../../features/admin/access";
import { bookingId } from "../../../../../../features/booking/availability";
import { barberPhotoUrl } from "../../../../../../features/booking/barber-photo";
import { bookingDatabase } from "../../../../../../features/booking/database";
import { PhotoForm } from "./photo-form";

export const metadata = { title: "Фото майстра" };

export default async function BarberPhotoPage({
  params,
}: PageProps<"/admin/barbers/[id]/photo">) {
  const access = await requireStaff();
  const id = bookingId.safeParse((await params).id);
  if (!id.success || !canManageBarberPhoto(access, id.data)) notFound();
  const barber = await bookingDatabase().barber.findUnique({
    where: { id: id.data },
    select: { id: true, name: true, photo: { select: { updatedAt: true } } },
  });
  if (!barber) notFound();

  return (
    <main className="max-w-xl min-w-0 space-y-4">
      {access.role === "ADMIN" && (
        <Link
          href="/admin/barbers"
          className="inline-flex min-h-11 items-center underline"
        >
          Усі майстри
        </Link>
      )}
      <h1 className="text-3xl font-bold wrap-anywhere">
        Фото майстра · {barber.name}
      </h1>
      <PhotoForm
        barberId={barber.id}
        name={barber.name}
        preview={
          barber.photo
            ? barberPhotoUrl(barber.id, barber.photo.updatedAt, true)
            : null
        }
      />
    </main>
  );
}
