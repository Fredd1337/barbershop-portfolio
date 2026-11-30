import { bookingDatabase } from "../booking/database";

export async function getGalleryPhotos() {
  if (!process.env.DATABASE_URL) return [];
  return bookingDatabase().galleryPhoto.findMany({
    orderBy: { id: "asc" },
    select: { id: true, description: true, width: true, height: true },
  });
}

export type GalleryPhoto = Awaited<ReturnType<typeof getGalleryPhotos>>[number];
