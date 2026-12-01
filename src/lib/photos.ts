export const maxPhotoBytes = 8 * 1024 * 1024;

export function webpResponse(
  bytes: Uint8Array,
  { preview = false, maxAge = 0 } = {},
) {
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
      ...(preview && { "X-Robots-Tag": "noindex, nofollow" }),
      "Cache-Control": preview
        ? "private, no-store"
        : `public, max-age=${maxAge}, must-revalidate`,
    },
  });
}

export function galleryPhotoUrl(id: number) {
  return `/api/gallery/${id}`;
}
