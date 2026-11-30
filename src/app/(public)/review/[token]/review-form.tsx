"use client";

import { useActionState } from "react";
import { submitReview } from "../../../../features/reviews/submission";

import { CabinetSelect } from "../../../../components/ui/cabinet-select";
import styles from "../../../../components/ui/cabinet-form-controls.module.css";

export function ReviewForm({ token }: { token: string }) {
  const [result, submit, pending] = useActionState(
    submitReview.bind(null, token),
    {},
  );
  return (
    <form action={submit} className="site-card">
      <fieldset className="grid min-w-0 gap-4" disabled={pending}>
        <label className="grid gap-1">
          Ім’я для публікації
          <input
            className={styles.field}
            name="displayName"
            autoComplete="given-name"
            required
            minLength={2}
            maxLength={60}
          />
        </label>
        <CabinetSelect
          label="Оцінка"
          name="rating"
          defaultValue=""
          placeholder="Обери оцінку"
          options={[5, 4, 3, 2, 1].map((rating) => ({
            value: String(rating),
            label: `${rating} з 5`,
          }))}
        />
        <label className="grid gap-1">
          Відгук
          <textarea
            className={styles.field}
            name="body"
            rows={5}
            required
            minLength={10}
            maxLength={1000}
            aria-describedby="review-guidance"
          />
        </label>
        <p className="site-muted text-sm" id="review-guidance">
          Від 10 до 1000 символів. Уникай телефонів та інших приватних даних.
        </p>
        <label className="flex min-h-11 items-start gap-3">
          <input
            className={`mt-1 ${styles.checkbox}`}
            type="checkbox"
            name="consent"
            required
          />
          Погоджуюсь на публікацію цього імені, оцінки й тексту після модерації.
        </label>
        <button
          type="submit"
          className="site-button justify-self-start disabled:opacity-60"
        >
          {pending ? "Надсилаємо…" : "Надіслати відгук"}
        </button>
      </fieldset>
      {result.error && (
        <p role="alert" className="text-red-200">
          {result.error}
        </p>
      )}
    </form>
  );
}
