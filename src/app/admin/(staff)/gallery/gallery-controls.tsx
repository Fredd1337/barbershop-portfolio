"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { adminButton, adminField } from "../../../../features/admin/styles";
import { galleryPhotoUrl, maxPhotoBytes } from "../../../../lib/photos";

export function GalleryUpload() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [uploaded, setUploaded] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const files = new FormData(form)
      .getAll("photos")
      .filter(
        (value): value is File => value instanceof File && value.size > 0,
      );
    setUploaded(0);
    if (!files.length) {
      setErrors(["Вибери фото для завантаження."]);
      return;
    }

    setPending(true);
    setErrors([]);
    const failed: string[] = [];
    let count = 0;
    for (const file of files) {
      try {
        if (file.size > maxPhotoBytes) {
          failed.push(`${file.name} · фото має важити не більше 8 МБ.`);
          continue;
        }
        const response = await fetch("/api/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/octet-stream" },
          body: file,
        });
        if (response.ok) count += 1;
        else {
          const result = await response.json().catch(() => null);
          failed.push(
            `${file.name} · ${result?.error ?? "Не вдалося завантажити фото."}`,
          );
        }
      } catch {
        failed.push(
          `${file.name} · Не вдалося завантажити фото. Спробуй ще раз.`,
        );
      }
    }
    form.reset();
    setUploaded(count);
    setErrors(failed);
    setPending(false);
    if (count) router.refresh();
  }

  return (
    <form onSubmit={upload} className="grid gap-3 admin-panel p-4">
      <fieldset className="grid min-w-0 gap-3" disabled={pending}>
        <label className="grid min-w-0 gap-1">
          Фото для галереї
          <input
            name="photos"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className={adminField}
            aria-describedby="gallery-formats"
          />
        </label>
        <p id="gallery-formats" className="text-sm text-stone-300">
          JPG, PNG або WebP до 8 МБ кожне.
        </p>
        <button className={`${adminButton} justify-self-start`} type="submit">
          {pending ? "Завантажуємо…" : "Завантажити фото"}
        </button>
      </fieldset>
      {uploaded > 0 && (
        <p role="status" className="text-emerald-200">
          Завантажено фото: {uploaded}.
        </p>
      )}
      {errors.length > 0 && (
        <ul role="alert" className="grid gap-1 text-red-200 wrap-anywhere">
          {errors.map((error, index) => (
            <li key={index}>{error}</li>
          ))}
        </ul>
      )}
    </form>
  );
}

export function RemoveGalleryPhoto({ id }: { id: number }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function remove() {
    setPending(true);
    setError(false);
    try {
      const response = await fetch(galleryPhotoUrl(id), { method: "DELETE" });
      if (!response.ok) throw new Error();
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-2">
      <button
        type="button"
        disabled={pending}
        className="min-h-11 justify-self-start admin-secondary"
        onClick={remove}
      >
        {pending ? "Видаляємо…" : "Видалити фото"}
      </button>
      {error && (
        <p role="alert" className="text-red-200">
          Не вдалося видалити фото. Спробуй ще раз.
        </p>
      )}
    </div>
  );
}
