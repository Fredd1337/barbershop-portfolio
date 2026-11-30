export function barberPhotoUrl(
  barberId: number,
  updatedAt: Date,
  preview = false,
) {
  const query = new URLSearchParams({ v: updatedAt.getTime().toString() });
  if (preview) query.set("preview", "1");
  return `/api/barbers/${barberId}/photo?${query}`;
}
