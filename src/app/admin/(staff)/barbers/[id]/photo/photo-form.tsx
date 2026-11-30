"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  adminButton,
  adminField,
} from "../../../../../../features/admin/styles";
import { maxPhotoBytes } from "../../../../../../lib/photos";

export function PhotoForm({
  barberId,
  name,
  preview,
}: {
  barberId: number;
  name: string;
  preview: string | null;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; text: string }>();
  const endpoint = `/api/barbers/${barberId}/photo`;

  async function save(file?: File) {
    setPending(true);
    setFeedback(undefined);
    try {
      const response = await fetch(
        endpoint,
        file
          ? {
              method: "PUT",
              headers: { "Content-Type": "application/octet-stream" },
              body: file,
            }
          : { method: "DELETE" },
      );
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setFeedback({
          error: true,
          text: result?.error ?? "Не вдалося зберегти зміни. Спробуй ще раз.",
        });
        return false;
      }
      setFeedback({
        error: false,
        text: file ? "Фото збережено." : "Фото видалено.",
      });
      router.refresh();
      return true;
    } catch {
      setFeedback({
        error: true,
        text: "Не вдалося зберегти зміни. Спробуй ще раз.",
      });
      return false;
    } finally {
      setPending(false);
    }
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("photo");
    if (!(file instanceof File) || !file.size) {
      setFeedback({ error: true, text: "Вибери фото для завантаження." });
      return;
    }
    if (file.size > maxPhotoBytes) {
      setFeedback({ error: true, text: "Фото має важити не більше 8 МБ." });
      return;
    }
    if (await save(file)) form.reset();
  }

  return (
    <div className="grid gap-4">
      {preview && (
        <Image
          src={preview}
          width={200}
          height={250}
          alt={`Фото майстра ${name}`}
          unoptimized
          className="aspect-[4/5] w-40 admin-panel object-cover"
        />
      )}
      <form onSubmit={upload} className="grid gap-3">
        <fieldset disabled={pending} className="grid min-w-0 gap-3">
          <label className="grid min-w-0 gap-1">
            Фото профілю
            <input
              className={adminField}
              name="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-describedby="barber-photo-formats"
            />
          </label>
          <p className="text-sm text-stone-300" id="barber-photo-formats">
            JPG, PNG або WebP, до 8 МБ.
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={adminButton}>
              {pending ? "Зберігаємо…" : "Завантажити фото"}
            </button>
            {preview && (
              <button
                className="min-h-11 admin-secondary"
                type="button"
                onClick={() => void save()}
              >
                Видалити фото
              </button>
            )}
          </div>
        </fieldset>
      </form>
      {feedback && (
        <p
          role={feedback.error ? "alert" : "status"}
          className={feedback.error ? "text-red-200" : "text-emerald-200"}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
