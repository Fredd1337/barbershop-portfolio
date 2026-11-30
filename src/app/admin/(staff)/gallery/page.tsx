import Image from "next/image";
import { requireAdmin } from "../../../../features/admin/access";
import { AdminForm } from "../../../../features/admin/form";
import { adminField } from "../../../../features/admin/styles";
import { getGalleryPhotos } from "../../../../features/public-site/gallery";
import { galleryPhotoUrl } from "../../../../lib/photos";
import { saveGalleryDescription } from "./actions";
import { GalleryUpload, RemoveGalleryPhoto } from "./gallery-controls";

export const metadata = { title: "Галерея" };

export default async function AdminGalleryPage() {
  await requireAdmin();
  const photos = await getGalleryPhotos();

  return (
    <main className="space-y-5">
      <h1 className="text-3xl font-bold">Галерея</h1>
      <GalleryUpload />
      {photos.length ? (
        <ul className="grid min-w-0 gap-4 sm:grid-cols-2">
          {photos.map((photo) => (
            <li
              key={photo.id}
              className="grid min-w-0 content-start gap-3 admin-panel p-4"
            >
              <Image
                src={galleryPhotoUrl(photo.id)}
                alt={photo.description || "Фото галереї"}
                width={photo.width}
                height={photo.height}
                unoptimized
                className="aspect-[4/3] w-full rounded object-cover"
              />
              <AdminForm
                action={saveGalleryDescription.bind(null, photo.id)}
                submit="Зберегти опис"
              >
                <label className="grid gap-1">
                  Опис фото (необов’язково)
                  <input
                    className={adminField}
                    name="description"
                    maxLength={200}
                    defaultValue={photo.description}
                  />
                </label>
              </AdminForm>
              <RemoveGalleryPhoto id={photo.id} />
            </li>
          ))}
        </ul>
      ) : (
        <p>Фото поки немає.</p>
      )}
    </main>
  );
}
